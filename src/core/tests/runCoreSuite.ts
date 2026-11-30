import { GameStateData } from '../data/gameStateData';
import { getNpcDialogue } from '../dialogue/dialogueEngine';
import { CutsceneRunner } from '../engine/cutsceneRunner';
import {
  ReversibleFateSystem,
  getActivePartyMembers,
  getCharacterStatus,
  isWholePartyIncapacitated,
} from '../engine/fateEngine';
import { GREYBOX_INTERACTION_RULES, TECHNICAL_DEMO_CUTSCENE } from '../engine/greyboxRules';
import { resolveInteraction } from '../engine/interactionSystem';
import { findPathInRoom, findShortestRoomPath, isPointWalkable } from '../engine/navigationGraph';
import { auditWorldSolvability, buildCurrentGreyboxBlueprint } from '../engine/puzzleValidator';
import { applyEffectsTransactionally, evaluateCondition } from '../engine/ruleEngine';
import {
  BODY_HALF_SIZE,
  CHARACTER_A_ID,
  CHARACTER_B_ID,
  ITEM_ID,
  NPC_OWNER,
  ROOMS,
  ROOM_A_ID,
  ROOM_B_ID,
  ROOM_C_ID,
  UI_TOP_Y,
  WORLD_OWNER,
  bodyFitsAboveUI,
  clampToWalkBounds,
  createInitialTechnicalState,
} from '../greybox/greyboxLogic';
import { InventoryManager, InventoryResultCode } from '../inventory/inventoryManager';
import {
  EXPECTED_TEAM_COMBINATIONS,
  PROTAGONIST_ROSTER,
  createPartyTechnicalState,
  generateAllTeamCombinations,
  validatePartySelection,
} from '../party/partyManager';
import { JsonSaveFormat } from '../persistence/jsonSaveFormat';
import { PayloadIntegrity } from '../persistence/payloadIntegrity';
import {
  SaveCode,
  SaveStorageAdapter,
  TransactionalSaveManager,
} from '../persistence/transactionalSaveManager';
import { GameStateStore, ReplaceResult } from '../state/gameStateStore';
import { StateTransaction, TransactionResultCode } from '../state/stateTransaction';
import { FailurePoint, TestExchangeAction } from '../state/testExchangeAction';

export interface SuiteCheckResult {
  name: string;
  passed: boolean;
  detail: string;
}

class MemorySaveAdapter implements SaveStorageAdapter {
  private readonly files = new Map<string, string>();

  fileExists(path: string): boolean {
    return this.files.has(path);
  }
  readText(path: string): string | null {
    return this.files.get(path) ?? null;
  }
  writeText(path: string, text: string): boolean {
    this.files.set(path, text);
    return true;
  }
  removeFile(path: string): void {
    this.files.delete(path);
  }
  renameFile(fromPath: string, toPath: string): boolean {
    const val = this.files.get(fromPath);
    if (val === undefined) return false;
    this.files.set(toPath, val);
    this.files.delete(fromPath);
    return true;
  }
}

function assert(cond: boolean, msg: string): void {
  if (!cond) throw new Error(msg);
}

export function runCoreSuite(): SuiteCheckResult[] {
  const checks: Array<{ name: string; fn: () => void }> = [
    {
      name: 'GameStateData v4: validación estricta, variables, habitaciones y deepCopy inmutable',
      fn: () => {
        const s = createInitialTechnicalState();
        const copy = s.deepCopy();
        copy.inventories[WORLD_OWNER].push('tampered');
        copy.character_positions[CHARACTER_A_ID].x = 999;
        copy.variables.interactions_count = 77;
        copy.visited_rooms.push(ROOM_C_ID);
        assert(s.inventories[WORLD_OWNER].length === 1, 'deepCopy filtró mutación de inventario');
        assert(s.character_positions[CHARACTER_A_ID].x === 260, 'deepCopy filtró mutación de posición');
        assert(s.variables.interactions_count === 0, 'deepCopy filtró mutación de variables');
        assert(!s.visited_rooms.includes(ROOM_C_ID), 'deepCopy filtró mutación de visited_rooms');
        assert(GameStateData.fromFlatDict({ bad: true }) === null, 'Dict inválido aceptado');
      },
    },
    {
      name: 'GameStateStore: replaceWithCandidate rechaza null y aísla snapshots',
      fn: () => {
        const store = new GameStateStore();
        assert(store.replaceWithCandidate(null) === ReplaceResult.INVALID_STATE, 'null aceptado');
        const snap = store.getStateSnapshot();
        snap.active_character_id = 'mutated';
        assert(store.getStateSnapshot().active_character_id === '', 'snapshot mutó store');
      },
    },
    {
      name: 'InventoryManager: unicidad de objeto y rechazo de duplicados',
      fn: () => {
        const store = new GameStateStore();
        const inv = new InventoryManager(store);
        inv.configure([ITEM_ID], [CHARACTER_A_ID, CHARACTER_B_ID, WORLD_OWNER, NPC_OWNER]);
        assert(inv.registerItem(WORLD_OWNER, ITEM_ID) === InventoryResultCode.OK, 'registro falló');
        assert(
          inv.registerItem(CHARACTER_A_ID, ITEM_ID) === InventoryResultCode.ITEM_ALREADY_REGISTERED,
          'duplicado permitido',
        );
        assert(
          inv.transferItem(ITEM_ID, WORLD_OWNER, CHARACTER_A_ID) === InventoryResultCode.OK,
          'transferencia falló',
        );
        assert(!inv.hasItem(WORLD_OWNER, ITEM_ID), 'world aún posee el ítem');
        assert(inv.hasItem(CHARACTER_A_ID, ITEM_ID), 'personaje A no posee el ítem');
      },
    },
    {
      name: 'Separación y cambio de protagonista sin teletransporte',
      fn: () => {
        const store = new GameStateStore();
        store.replaceWithCandidate(createInitialTechnicalState());
        const tx = new StateTransaction(store);

        const res = tx.execute((candidate) => {
          candidate.active_character_id = CHARACTER_B_ID;
          return {
            success: true,
            changes: [{ type: 'switch_character', active: CHARACTER_B_ID }],
          };
        });
        assert(res.success, 'cambio de personaje falló');
        const snap = store.getStateSnapshot();
        assert(snap.active_character_id === CHARACTER_B_ID, 'no activó B');
        assert(snap.character_rooms[CHARACTER_A_ID] === ROOM_A_ID, 'A se teletransportó de habitación');
        assert(snap.character_rooms[CHARACTER_B_ID] === ROOM_B_ID, 'B no conservó habitación B');
        assert(snap.character_positions[CHARACTER_A_ID].x === 260, 'A perdió su coordenada X');
      },
    },
    {
      name: 'Reunión en misma habitación habilita transferencia atómica',
      fn: () => {
        const store = new GameStateStore();
        const state = createInitialTechnicalState();
        state.inventories[WORLD_OWNER] = [];
        state.inventories[CHARACTER_A_ID] = [ITEM_ID];
        store.replaceWithCandidate(state);

        const tx = new StateTransaction(store);
        const blocked = tx.execute((candidate) => {
          if (candidate.character_rooms[CHARACTER_A_ID] !== candidate.character_rooms[CHARACTER_B_ID]) {
            return { success: false, changes: [] };
          }
          return { success: true, changes: [] };
        });
        assert(!blocked.success, 'permitió transferir en habitaciones separadas');

        tx.execute((candidate) => {
          candidate.character_rooms[CHARACTER_A_ID] = ROOM_B_ID;
          return { success: true, changes: [{ type: 'move_room', char: CHARACTER_A_ID, room: ROOM_B_ID }] };
        });

        const transferred = tx.execute((candidate) => {
          if (candidate.character_rooms[CHARACTER_A_ID] !== candidate.character_rooms[CHARACTER_B_ID]) {
            return { success: false, changes: [] };
          }
          const idx = candidate.inventories[CHARACTER_A_ID].indexOf(ITEM_ID);
          if (idx === -1) return { success: false, changes: [] };
          candidate.inventories[CHARACTER_A_ID].splice(idx, 1);
          candidate.inventories[CHARACTER_B_ID].push(ITEM_ID);
          return {
            success: true,
            changes: [{ type: 'transfer', item_id: ITEM_ID, from: CHARACTER_A_ID, to: CHARACTER_B_ID }],
          };
        });
        assert(transferred.success, 'transferencia reunida falló');
        const snap = store.getStateSnapshot();
        assert(!snap.inventories[CHARACTER_A_ID].includes(ITEM_ID), 'A aún tiene ítem');
        assert(snap.inventories[CHARACTER_B_ID].includes(ITEM_ID), 'B no recibió ítem');
      },
    },
    {
      name: 'StateTransaction: rollback atómico ante fallos y bloqueo anidado',
      fn: () => {
        const store = new GameStateStore();
        const initial = createInitialTechnicalState();
        initial.inventories[WORLD_OWNER] = [];
        initial.inventories[CHARACTER_A_ID] = [ITEM_ID];
        store.replaceWithCandidate(initial);

        const tx = new StateTransaction(store);
        const integrity = new PayloadIntegrity();
        const hashBefore = integrity.calculateChecksum(
          store.getStateSnapshot().toFlatDict() as unknown as Record<string, unknown>,
        );

        for (const fp of [FailurePoint.BEFORE_CHANGES, FailurePoint.AFTER_INVENTORY, FailurePoint.AFTER_FLAG]) {
          const res = tx.execute(new TestExchangeAction(fp).apply);
          assert(!res.success, `Fallo ${fp} no rechazado`);
          const hashNow = integrity.calculateChecksum(
            store.getStateSnapshot().toFlatDict() as unknown as Record<string, unknown>,
          );
          assert(hashNow === hashBefore, `Hash mutó tras fallo ${fp}`);
        }

        let nestedCode: TransactionResultCode | null = null;
        tx.execute(() => {
          nestedCode = tx.execute(new TestExchangeAction(FailurePoint.NONE).apply).code;
          return { success: false, changes: [] };
        });
        assert(nestedCode === TransactionResultCode.TRANSACTION_IN_PROGRESS, 'transacción anidada no bloqueada');

        const okRes = tx.execute(new TestExchangeAction(FailurePoint.NONE).apply);
        assert(okRes.success, 'transacción válida falló');
        const snap = store.getStateSnapshot();
        assert(snap.flags.puzzle_test_exchange_solved === true, 'flag puzle no actualizado');
        assert(snap.flags.access_bc_unlocked === true, 'flag acceso no actualizado');
        assert(snap.world_entities.access_gate_bc === 'unlocked', 'entidad de acceso no desbloqueada');
      },
    },
    {
      name: 'TransactionalSaveManager + PayloadIntegrity: .bak y recuperación',
      fn: () => {
        const adapter = new MemorySaveAdapter();
        const mgr = new TransactionalSaveManager(adapter);
        const codec = new JsonSaveFormat();
        const path = 'slot_test.json';

        const s1 = createInitialTechnicalState();
        const s2 = createInitialTechnicalState();
        s2.active_character_id = CHARACTER_B_ID;

        assert(codec.decode(codec.encode(s1)) !== null, 'JSON codec falló');
        assert(mgr.saveState(s1, path).success, 'primer guardado falló');
        assert(!adapter.fileExists(path + '.tmp'), '.tmp quedó presente');
        assert(mgr.saveState(s2, path).success, 'segundo guardado falló');
        assert(adapter.fileExists(path + '.bak'), '.bak no creado');

        adapter.writeText(path, 'corrupted_json');
        const recovered = mgr.loadState(path);
        assert(recovered.success && recovered.recovered_from_backup, 'recuperación desde .bak falló');
        assert(recovered.state?.active_character_id === CHARACTER_A_ID, 'estado recuperado incorrecto');

        adapter.writeText(path + '.bak', 'corrupted_bak');
        const failed = mgr.loadState(path);
        assert(!failed.success && failed.code === SaveCode.CORRUPTED_SAVE, 'doble corrupción no detectada');
      },
    },
    {
      name: 'Greybox Rooms A, B y C: límites de walk_bounds y despeje sobre UI',
      fn: () => {
        for (const roomId of [ROOM_A_ID, ROOM_B_ID, ROOM_C_ID] as const) {
          const bounds = ROOMS[roomId].walkBounds;
          const minClamped = clampToWalkBounds({ x: -500, y: 20 }, bounds);
          assert(minClamped.x === bounds.x && minClamped.y === bounds.y, `clamp min ${roomId}`);
          const maxClamped = clampToWalkBounds({ x: 1800, y: 900 }, bounds);
          assert(
            maxClamped.x === bounds.x + bounds.width && maxClamped.y === bounds.y + bounds.height,
            `clamp max ${roomId}`,
          );
          assert(bodyFitsAboveUI(maxClamped), `personaje solapa UI en ${roomId}`);
          assert(maxClamped.y + BODY_HALF_SIZE.y < UI_TOP_Y, 'UI_TOP_Y inválido');
        }
      },
    },
    {
      name: 'PartyManager (ADR-0003): 6 protagonistas, 20 combinaciones de 3/6 válidas',
      fn: () => {
        assert(PROTAGONIST_ROSTER.length === 6, 'roster distinto de 6');
        const combos = generateAllTeamCombinations();
        assert(combos.length === EXPECTED_TEAM_COMBINATIONS, 'combinaciones != 20');
        assert(!validatePartySelection([CHARACTER_A_ID, CHARACTER_B_ID]).valid, 'aceptó <3');
        assert(
          !validatePartySelection([CHARACTER_A_ID, CHARACTER_A_ID, CHARACTER_B_ID]).valid,
          'aceptó duplicados',
        );
        for (const team of combos) {
          const state = createPartyTechnicalState(team);
          assert(state !== null, `estado nulo para ${team.join(',')}`);
          assert(state!.selected_character_ids.length === 3, 'equipo != 3');
          assert(GameStateData.fromFlatDict(state!.toFlatDict()) !== null, 'validación falló');
        }
      },
    },
    {
      name: 'DialogueEngine: ramas condicionales según inventario y flag de puzle',
      fn: () => {
        const s = createInitialTechnicalState();
        assert(getNpcDialogue(s, CHARACTER_A_ID).branchId === 'a_initial', 'rama inicial errónea');
        s.inventories[WORLD_OWNER] = [];
        s.inventories[CHARACTER_B_ID] = [ITEM_ID];
        assert(getNpcDialogue(s, CHARACTER_B_ID).branchId === 'ready_char_b', 'rama entrega errónea');
        s.flags.puzzle_test_exchange_solved = true;
        assert(getNpcDialogue(s, CHARACTER_B_ID).branchId === 'post_solved', 'rama resuelta errónea');
      },
    },
    {
      name: 'RuleEngine, InteractionSystem & CutsceneRunner: reglas atómicas y skip seguro',
      fn: () => {
        const store = new GameStateStore();
        store.replaceWithCandidate(createInitialTechnicalState());
        const tx = new StateTransaction(store);

        assert(
          evaluateCondition(store.getStateSnapshot(), {
            type: 'flag_equals',
            flagId: 'evidence_a_examined',
            value: false,
          }),
          'condición inicial falsa',
        );

        const giveRes = resolveInteraction(
          store,
          tx,
          {
            verb: 'GIVE',
            target: { kind: 'npc', id: NPC_OWNER },
            secondaryItemId: ITEM_ID,
            actorId: CHARACTER_B_ID,
          },
          GREYBOX_INTERACTION_RULES,
        );
        assert(!giveRes.success, 'permitió entregar item_test_1 sin poseerlo');

        const runner = new CutsceneRunner();
        runner.start(TECHNICAL_DEMO_CUTSCENE);
        runner.skip({ tx, context: { activeCharacterId: CHARACTER_A_ID } });
        assert(store.getStateSnapshot().flags.evidence_a_examined === true, 'skip no aplicó efectos');

        const txRes = applyEffectsTransactionally(tx, [
          { type: 'increment_variable', varId: 'interactions_count', delta: 2 },
        ]);
        assert(txRes.success && store.getStateSnapshot().variables.interactions_count === 3, 'increment_variable falló');
      },
    },
    {
      name: 'NavigationGraph & PuzzleValidator: evasión de obstáculos y solvabilidad 20/20',
      fn: () => {
        const roomB = ROOMS[ROOM_B_ID];
        const path = findPathInRoom(
          roomB.walkBounds,
          roomB.obstacles,
          { x: 480, y: 530 },
          { x: 740, y: 530 },
        );
        assert(path.length >= 2, 'path debería rodear obstáculo en room_grey_b');
        for (const wp of path) {
          assert(isPointWalkable(roomB.walkBounds, roomB.obstacles, wp), 'waypoint dentro de obstáculo');
        }

        const state = createInitialTechnicalState();
        assert(!findShortestRoomPath(state, ROOM_A_ID, ROOM_C_ID, ROOMS).reachable, 'C accesible bloqueada');
        state.flags.access_bc_unlocked = true;
        assert(findShortestRoomPath(state, ROOM_A_ID, ROOM_C_ID, ROOMS).reachable, 'C inaccesible tras desbloqueo');

        const audit = auditWorldSolvability(buildCurrentGreyboxBlueprint());
        assert(audit.valid && audit.solvableTeamsCount === EXPECTED_TEAM_COMBINATIONS, 'auditoría 20/20 falló');
      },
    },
    {
      name: 'ReversibleFateSystem: muerte reversible, rescate en sala y rebobinado SHA-256',
      fn: () => {
        const store = new GameStateStore();
        store.replaceWithCandidate(createInitialTechnicalState());
        const tx = new StateTransaction(store);
        const fate = new ReversibleFateSystem();

        const koA = fate.incapacitateCharacter(store, tx, CHARACTER_A_ID, 'hazard_suite_a');
        assert(koA.success && koA.switchedToCharId === CHARACTER_B_ID, 'no transfirió control a B');
        assert(!fate.reviveCharacter(tx, CHARACTER_A_ID, CHARACTER_B_ID), 'reanimó desde otra sala');

        const koB = fate.incapacitateCharacter(store, tx, CHARACTER_B_ID, 'hazard_suite_b');
        assert(koB.allPartyIncapacitated && isWholePartyIncapacitated(store.getStateSnapshot()), 'no detectó KO total');

        const rewound = fate.rewindToLatestCheckpoint(store);
        assert(rewound.success, 'rebobinado falló');
        assert(getCharacterStatus(store.getStateSnapshot(), CHARACTER_B_ID) === 'active', 'B no volvió activo');
        assert(getActivePartyMembers(store.getStateSnapshot()).length === 1, 'conteo de activos erróneo');
      },
    },
  ];

  return checks.map((c) => {
    try {
      c.fn();
      return { name: c.name, passed: true, detail: 'OK' };
    } catch (err) {
      return {
        name: c.name,
        passed: false,
        detail: err instanceof Error ? err.message : String(err),
      };
    }
  });
}
