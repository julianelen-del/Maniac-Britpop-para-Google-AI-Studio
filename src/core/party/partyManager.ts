import { CURRENT_SAVE_FORMAT_VERSION, GameStateData } from '../data/gameStateData';
import {
  ACCESS_FLAG_ID,
  ALL_CHARACTER_IDS,
  CHARACTER_A_ID,
  CHARACTER_B_ID,
  CHARACTER_C_ID,
  CHARACTER_D_ID,
  CHARACTER_E_ID,
  CHARACTER_F_ID,
  CharacterId,
  EVIDENCE_FLAG_ID,
  ITEM_2_ID,
  ITEM_ID,
  NPC_OWNER,
  PUZZLE_FLAG_ID,
  ROOM_A_ID,
  ROOM_B_ID,
  VAR_INTERACTIONS_COUNT,
  WORLD_B_OWNER,
  WORLD_ENTITY_EVIDENCE_ID,
  WORLD_ENTITY_GATE_ID,
  WORLD_OWNER,
} from '../greybox/greyboxLogic';

export const REQUIRED_ROSTER_SIZE = 6;
export const REQUIRED_PARTY_SIZE = 3;
export const EXPECTED_TEAM_COMBINATIONS = 20;

export const ALL_ABSTRACT_TRAITS = [
  'trait_technical',
  'trait_social',
  'trait_lockpick',
  'trait_athletic',
  'trait_research',
  'trait_stealth',
] as const;

export type TraitId = (typeof ALL_ABSTRACT_TRAITS)[number];

export interface ProtagonistProfile {
  id: CharacterId;
  label: string;
  slotCode: string;
  roleTag: string;
  traits: TraitId[];
  defaultRoom: string;
  defaultPosition: { x: number; y: number };
}

export const PROTAGONIST_ROSTER: ProtagonistProfile[] = [
  {
    id: CHARACTER_A_ID,
    label: 'Jude Mercer',
    slotCode: 'CHICO · PAREJA A',
    roleTag: 'Redactor Melody Maker / ex-guitarrista (Glasgow)',
    traits: ['trait_technical', 'trait_research'],
    defaultRoom: ROOM_A_ID,
    defaultPosition: { x: 260, y: 540 },
  },
  {
    id: CHARACTER_B_ID,
    label: 'Pippa Thorne',
    slotCode: 'CHICA · PAREJA B',
    roleTag: 'Prensa indie y fotógrafa 35mm (Brighton)',
    traits: ['trait_social', 'trait_lockpick'],
    defaultRoom: ROOM_B_ID,
    defaultPosition: { x: 680, y: 540 },
  },
  {
    id: CHARACTER_C_ID,
    label: 'Declan Doyle',
    slotCode: 'TESTIGO 03',
    roleTag: 'Mensajero en bici, Arsenal y grunge/Blur (Dublín)',
    traits: ['trait_athletic', 'trait_stealth'],
    defaultRoom: ROOM_A_ID,
    defaultPosition: { x: 350, y: 550 },
  },
  {
    id: CHARACTER_D_ID,
    label: 'Harriet Finch',
    slotCode: 'TESTIGO 04',
    roleTag: 'Cronista de Select y The Face (Leeds)',
    traits: ['trait_research', 'trait_social'],
    defaultRoom: ROOM_B_ID,
    defaultPosition: { x: 490, y: 550 },
  },
  {
    id: CHARACTER_E_ID,
    label: 'Gaz Whitaker',
    slotCode: 'TESTIGO 05',
    roleTag: 'Técnico de sonido ex-Haçienda (Mánchester)',
    traits: ['trait_lockpick', 'trait_technical'],
    defaultRoom: ROOM_A_ID,
    defaultPosition: { x: 460, y: 530 },
  },
  {
    id: CHARACTER_F_ID,
    label: 'Cleo Vance',
    slotCode: 'TESTIGO 06',
    roleTag: 'Ilustradora de fanzines en la buhardilla (Bristol)',
    traits: ['trait_stealth', 'trait_athletic'],
    defaultRoom: ROOM_B_ID,
    defaultPosition: { x: 760, y: 535 },
  },
];

export function getCharacterTraits(characterId: string): TraitId[] {
  return PROTAGONIST_ROSTER.find((p) => p.id === characterId)?.traits ?? [];
}

export function getPartyTraits(selectedIds: string[]): Set<TraitId> {
  const result = new Set<TraitId>();
  for (const id of selectedIds) {
    for (const t of getCharacterTraits(id)) {
      result.add(t);
    }
  }
  return result;
}

export interface PartyValidationResult {
  valid: boolean;
  reason: string;
}

export function validatePartySelection(selectedIds: string[]): PartyValidationResult {
  if (selectedIds.length !== REQUIRED_PARTY_SIZE) {
    return {
      valid: false,
      reason: `Se requieren exactamente ${REQUIRED_PARTY_SIZE} protagonistas (recibidos: ${selectedIds.length}).`,
    };
  }

  const seen = new Set<string>();
  for (const id of selectedIds) {
    if (!ALL_CHARACTER_IDS.includes(id as CharacterId)) {
      return { valid: false, reason: `Protagonista desconocido: ${id}` };
    }
    if (seen.has(id)) {
      return { valid: false, reason: `Protagonista duplicado en el equipo: ${id}` };
    }
    seen.add(id);
  }

  return { valid: true, reason: 'OK' };
}

export function generateAllTeamCombinations(): CharacterId[][] {
  const combos: CharacterId[][] = [];
  const ids = [...ALL_CHARACTER_IDS];
  for (let i = 0; i < ids.length; i++) {
    for (let j = i + 1; j < ids.length; j++) {
      for (let k = j + 1; k < ids.length; k++) {
        combos.push([ids[i], ids[j], ids[k]]);
      }
    }
  }
  return combos;
}

export function createPartyTechnicalState(selectedIds: CharacterId[]): GameStateData | null {
  const validation = validatePartySelection(selectedIds);
  if (!validation.valid) {
    return null;
  }

  const state = new GameStateData();
  state.save_format_version = CURRENT_SAVE_FORMAT_VERSION;
  state.active_character_id = selectedIds[0];
  state.selected_character_ids = [...selectedIds];
  state.character_rooms = {};
  state.character_positions = {};
  state.inventories = {
    [WORLD_OWNER]: [ITEM_ID],
    [WORLD_B_OWNER]: [ITEM_2_ID],
    [NPC_OWNER]: [],
  };

  const visited = new Set<string>();
  for (const id of selectedIds) {
    const profile = PROTAGONIST_ROSTER.find((p) => p.id === id)!;
    state.character_rooms[id] = profile.defaultRoom;
    visited.add(profile.defaultRoom);
    state.character_positions[id] = {
      x: profile.defaultPosition.x,
      y: profile.defaultPosition.y,
    };
    state.inventories[id] = [];
  }

  state.flags = {
    [EVIDENCE_FLAG_ID]: false,
    [PUZZLE_FLAG_ID]: false,
    [ACCESS_FLAG_ID]: false,
  };
  state.world_entities = {
    [WORLD_ENTITY_EVIDENCE_ID]: 'unexamined',
    [WORLD_ENTITY_GATE_ID]: 'locked',
  };
  state.variables = {
    [VAR_INTERACTIONS_COUNT]: 0,
  };
  state.visited_rooms = Array.from(visited).sort();

  return state;
}
