import { GameStateData } from '../data/gameStateData';
import {
  ACCESS_FLAG_ID,
  CharacterId,
  EVIDENCE_FLAG_ID,
  ITEM_2_ID,
  ITEM_ID,
  NPC_OWNER,
  PUZZLE_FLAG_ID,
  ROOMS,
  ROOM_A_ID,
  ROOM_B_ID,
  ROOM_C_ID,
  RoomDefinition,
  WORLD_B_OWNER,
  WORLD_ENTITY_EVIDENCE_ID,
  WORLD_ENTITY_GATE_ID,
  WORLD_OWNER,
} from '../greybox/greyboxLogic';
import {
  EXPECTED_TEAM_COMBINATIONS,
  createPartyTechnicalState,
  generateAllTeamCombinations,
} from '../party/partyManager';
import { getReachableRooms } from './navigationGraph';
import {
  ConditionExpr,
  EffectOp,
  applyEffectsToCandidate,
  evaluateCondition,
} from './ruleEngine';

export interface AbstractPuzzleAction {
  id: string;
  requiredRoom: string;
  condition: ConditionExpr;
  effects: EffectOp[];
}

export interface WorldBlueprint {
  rooms: Record<string, RoomDefinition<string>>;
  worldPickupRooms: Record<string, { itemId: string; ownerId: string; roomId: string }>;
  puzzles: AbstractPuzzleAction[];
  goalCondition: ConditionExpr;
  createInitialState?: (team: CharacterId[]) => GameStateData | null;
  maxIterations?: number;
}

export interface TeamSolvabilityResult {
  team: CharacterId[];
  solvable: boolean;
  stepsExecuted: string[];
  reachableRooms: string[];
  reason?: string;
}

export interface WorldAuditReport {
  valid: boolean;
  itemConservationOk: boolean;
  roomGraphOk: boolean;
  totalTeamsTested: number;
  solvableTeamsCount: number;
  unsolvableTeams: TeamSolvabilityResult[];
  errors: string[];
}

export function buildCurrentGreyboxBlueprint(): WorldBlueprint {
  return {
    rooms: ROOMS,
    worldPickupRooms: {
      pickup_item_1: { itemId: ITEM_ID, ownerId: WORLD_OWNER, roomId: ROOM_A_ID },
      pickup_item_2: { itemId: ITEM_2_ID, ownerId: WORLD_B_OWNER, roomId: ROOM_B_ID },
    },
    puzzles: [
      {
        id: 'examine_evidence_a',
        requiredRoom: ROOM_A_ID,
        condition: { type: 'flag_equals', flagId: EVIDENCE_FLAG_ID, value: false },
        effects: [
          { type: 'set_flag', flagId: EVIDENCE_FLAG_ID, value: true },
          { type: 'set_entity_state', entityId: WORLD_ENTITY_EVIDENCE_ID, state: 'examined' },
        ],
      },
      {
        id: 'deliver_item_1_to_npc_test',
        requiredRoom: ROOM_B_ID,
        condition: {
          type: 'and',
          conditions: [
            { type: 'flag_equals', flagId: PUZZLE_FLAG_ID, value: false },
            { type: 'has_item', ownerId: 'ACTIVE', itemId: ITEM_ID },
          ],
        },
        effects: [
          { type: 'transfer_item', itemId: ITEM_ID, fromOwner: 'ACTIVE', toOwner: NPC_OWNER },
          { type: 'set_flag', flagId: PUZZLE_FLAG_ID, value: true },
          { type: 'set_flag', flagId: ACCESS_FLAG_ID, value: true },
          { type: 'set_entity_state', entityId: WORLD_ENTITY_GATE_ID, state: 'unlocked' },
        ],
      },
    ],
    goalCondition: {
      type: 'and',
      conditions: [
        { type: 'flag_equals', flagId: PUZZLE_FLAG_ID, value: true },
        { type: 'flag_equals', flagId: ACCESS_FLAG_ID, value: true },
        { type: 'room_visited', roomId: ROOM_C_ID },
      ],
    },
  };
}

function simulateTeamSolve(
  team: CharacterId[],
  blueprint: WorldBlueprint,
): TeamSolvabilityResult {
  const maxIterations = blueprint.maxIterations ?? 24;
  const state = blueprint.createInitialState
    ? blueprint.createInitialState(team)
    : createPartyTechnicalState(team);
  if (!state) {
    return {
      team,
      solvable: false,
      stepsExecuted: [],
      reachableRooms: [],
      reason: 'Equipo inválido',
    };
  }

  const stepsExecuted: string[] = [];

  for (let iter = 0; iter < maxIterations; iter++) {
    if (evaluateCondition(state, blueprint.goalCondition)) {
      return {
        team,
        solvable: true,
        stepsExecuted,
        reachableRooms: computeTeamReachableRooms(state, blueprint.rooms),
      };
    }

    let progressed = false;

    // 1. Mark any reachable room as visited by moving the first team member able to reach it
    for (const actorId of team) {
      const startRoom = state.character_rooms[actorId];
      const reachable = getReachableRooms(state, startRoom, blueprint.rooms);
      for (const roomId of reachable) {
        if (!state.visited_rooms.includes(roomId)) {
          state.character_rooms[actorId] = roomId;
          state.visited_rooms.push(roomId);
          stepsExecuted.push(`visit:${actorId}->${roomId}`);
          progressed = true;
        }
      }
    }

    // 2. Collect any reachable world items
    for (const pickupKey of Object.keys(blueprint.worldPickupRooms)) {
      const pickup = blueprint.worldPickupRooms[pickupKey];
      if (!(state.inventories[pickup.ownerId] ?? []).includes(pickup.itemId)) continue;

      for (const actorId of team) {
        const reachable = getReachableRooms(
          state,
          state.character_rooms[actorId],
          blueprint.rooms,
        );
        if (reachable.includes(pickup.roomId)) {
          const applied = applyEffectsToCandidate(
            state,
            [
              { type: 'move_character', characterId: actorId, roomId: pickup.roomId },
              {
                type: 'transfer_item',
                itemId: pickup.itemId,
                fromOwner: pickup.ownerId,
                toOwner: actorId,
              },
            ],
            { activeCharacterId: actorId },
          );
          if (applied.success) {
            stepsExecuted.push(`pickup:${actorId}:${pickup.itemId}`);
            progressed = true;
            break;
          }
        }
      }
    }

    // 3. Execute any satisfiable puzzle action by any team member able to reach requiredRoom
    for (const puzzle of blueprint.puzzles) {
      for (const actorId of team) {
        const reachable = getReachableRooms(
          state,
          state.character_rooms[actorId],
          blueprint.rooms,
        );
        if (!reachable.includes(puzzle.requiredRoom)) continue;

        const savedRoom = state.character_rooms[actorId];
        state.character_rooms[actorId] = puzzle.requiredRoom;
        if (!state.visited_rooms.includes(puzzle.requiredRoom)) {
          state.visited_rooms.push(puzzle.requiredRoom);
        }

        const ctx = { activeCharacterId: actorId };
        if (evaluateCondition(state, puzzle.condition, ctx)) {
          const applied = applyEffectsToCandidate(state, puzzle.effects, ctx);
          if (applied.success) {
            stepsExecuted.push(`puzzle:${actorId}:${puzzle.id}`);
            progressed = true;
            break;
          }
        }
        state.character_rooms[actorId] = savedRoom;
      }
    }

    if (evaluateCondition(state, blueprint.goalCondition)) {
      return {
        team,
        solvable: true,
        stepsExecuted,
        reachableRooms: computeTeamReachableRooms(state, blueprint.rooms),
      };
    }

    if (!progressed) {
      break;
    }
  }

  return {
    team,
    solvable: false,
    stepsExecuted,
    reachableRooms: computeTeamReachableRooms(state, blueprint.rooms),
    reason: 'No se alcanzó goalCondition tras saturación de acciones alcanzables.',
  };
}

function computeTeamReachableRooms(
  state: GameStateData,
  rooms: Record<string, RoomDefinition<string>>,
): string[] {
  const all = new Set<string>();
  for (const charId of state.selected_character_ids) {
    const start = state.character_rooms[charId];
    for (const r of getReachableRooms(state, start, rooms)) {
      all.add(r);
    }
  }
  return Array.from(all);
}

export function auditWorldSolvability(blueprint: WorldBlueprint): WorldAuditReport {
  const errors: string[] = [];

  // 1. Validate room graph door targets
  let roomGraphOk = true;
  for (const roomId of Object.keys(blueprint.rooms)) {
    for (const door of blueprint.rooms[roomId].doors) {
      if (!blueprint.rooms[door.targetRoom]) {
        roomGraphOk = false;
        errors.push(`Puerta ${door.id} en ${roomId} apunta a habitación inexistente: ${door.targetRoom}`);
      }
    }
  }

  // 2. Validate initial item conservation across blueprint
  let itemConservationOk = true;
  const seenItems = new Set<string>();
  for (const key of Object.keys(blueprint.worldPickupRooms)) {
    const entry = blueprint.worldPickupRooms[key];
    if (seenItems.has(entry.itemId)) {
      itemConservationOk = false;
      errors.push(`Ítem duplicado en blueprint inicial: ${entry.itemId}`);
    }
    seenItems.add(entry.itemId);
  }

  // 3. Audit all 20 party combinations
  const combos = generateAllTeamCombinations();
  if (combos.length !== EXPECTED_TEAM_COMBINATIONS) {
    errors.push(`Se esperaban ${EXPECTED_TEAM_COMBINATIONS} combinaciones, encontradas: ${combos.length}`);
  }

  const unsolvableTeams: TeamSolvabilityResult[] = [];
  let solvableTeamsCount = 0;

  for (const team of combos) {
    const res = simulateTeamSolve(team, blueprint);
    if (res.solvable) {
      solvableTeamsCount += 1;
    } else {
      unsolvableTeams.push(res);
      errors.push(`Equipo bloqueado (${team.join(',')}): ${res.reason ?? 'sin detalle'}`);
    }
  }

  return {
    valid: roomGraphOk && itemConservationOk && unsolvableTeams.length === 0 && errors.length === 0,
    itemConservationOk,
    roomGraphOk,
    totalTeamsTested: combos.length,
    solvableTeamsCount,
    unsolvableTeams,
    errors,
  };
}
