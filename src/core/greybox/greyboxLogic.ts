import { CURRENT_SAVE_FORMAT_VERSION, GameStateData, Position2D } from '../data/gameStateData';

export type Vec2 = Position2D;

export const ROOM_WIDTH = 1280;
export const ROOM_HEIGHT = 720;

export const CHARACTER_A_ID = 'character_test_a';
export const CHARACTER_B_ID = 'character_test_b';
export const CHARACTER_C_ID = 'character_test_c';
export const CHARACTER_D_ID = 'character_test_d';
export const CHARACTER_E_ID = 'character_test_e';
export const CHARACTER_F_ID = 'character_test_f';

export const CHARACTER_IDS = [CHARACTER_A_ID, CHARACTER_B_ID] as const;
export const ALL_CHARACTER_IDS = [
  CHARACTER_A_ID,
  CHARACTER_B_ID,
  CHARACTER_C_ID,
  CHARACTER_D_ID,
  CHARACTER_E_ID,
  CHARACTER_F_ID,
] as const;
export type CharacterId = (typeof ALL_CHARACTER_IDS)[number];

export const ROOM_A_ID = 'room_grey_a';
export const ROOM_B_ID = 'room_grey_b';
export const ROOM_C_ID = 'room_grey_c';
export const ROOM_IDS = [ROOM_A_ID, ROOM_B_ID, ROOM_C_ID] as const;
export type RoomId = (typeof ROOM_IDS)[number];

export const ITEM_ID = 'item_test_1';
export const ITEM_2_ID = 'item_test_2';
export const KNOWN_ITEMS = [ITEM_ID, ITEM_2_ID] as const;

export const WORLD_OWNER = 'world_scene_test_a';
export const WORLD_B_OWNER = 'world_scene_test_b';
export const NPC_OWNER = 'npc_test';
export const WORLD_CONSUMED_OWNER = 'world_consumed';
export const KNOWN_OWNERS = [
  ...ALL_CHARACTER_IDS,
  WORLD_OWNER,
  WORLD_B_OWNER,
  NPC_OWNER,
  WORLD_CONSUMED_OWNER,
] as const;

export const EVIDENCE_FLAG_ID = 'evidence_a_examined';
export const PUZZLE_FLAG_ID = 'puzzle_test_exchange_solved';
export const ACCESS_FLAG_ID = 'access_bc_unlocked';
export const VAR_INTERACTIONS_COUNT = 'interactions_count';

export const WORLD_ENTITY_EVIDENCE_ID = 'evidence_panel_a';
export const WORLD_ENTITY_GATE_ID = 'access_gate_bc';

export const PICKUP_DISTANCE = 95.0;
export const DOOR_INTERACT_DISTANCE = 105.0;
export const APPROACH_OFFSET: Vec2 = { x: -70.0, y: 0.0 };

export const BODY_HALF_SIZE: Vec2 = { x: 21.0, y: 36.0 };
export const UI_TOP_Y = 620.0;
export const MOVE_SPEED = 260.0;

export interface WalkBounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface DoorDefinition<R extends string = RoomId> {
  id: string;
  label: string;
  lockedLabel?: string;
  requiredFlag?: string;
  rect: { x: number; y: number; width: number; height: number };
  approachPoint: Vec2;
  targetRoom: R;
  spawnPosition: Vec2;
}

export interface RoomDefinition<R extends string = RoomId> {
  id: R;
  title: string;
  subtitle: string;
  walkBounds: WalkBounds;
  obstacles: WalkBounds[];
  colors: {
    background: string;
    floor: string;
    backWallBand: string;
    walkArea: string;
    accentPanel: string;
  };
  doors: DoorDefinition<R>[];
}

export const ROOMS: Record<RoomId, RoomDefinition> = {
  [ROOM_A_ID]: {
    id: ROOM_A_ID,
    title: 'EL LIVING DE BRITPOP MANSION · CAMDEN (12 AGO 1995)',
    subtitle:
      'Revisá el contestador y los recortes de prensa, recogé el Casete Máster TDK y pasá hacia la Cocina.',
    walkBounds: { x: 90.0, y: 500.0, width: 1060.0, height: 75.0 },
    obstacles: [],
    colors: {
      background: 'rgb(44, 37, 46)',
      floor: 'rgb(74, 58, 52)',
      backWallBand: 'rgb(24, 19, 25)',
      walkArea: 'rgb(88, 69, 62)',
      accentPanel: 'rgb(61, 47, 56)',
    },
    doors: [
      {
        id: 'door_ab',
        label: 'COCINA Y PUB →',
        rect: { x: 1170, y: 390, width: 78, height: 155 },
        approachPoint: { x: 1135, y: 540 },
        targetRoom: ROOM_B_ID,
        spawnPosition: { x: 165, y: 540 },
      },
    ],
  },
  [ROOM_B_ID]: {
    id: ROOM_B_ID,
    title: 'COCINA Y SALIDA AL PUB · CAMDEN (12 AGO 1995)',
    subtitle:
      'Hablá con Nidge Henderson, coordiná con tus compañeros para pasarle el Casete Máster TDK y abrí el Estudio.',
    walkBounds: { x: 110.0, y: 495.0, width: 1020.0, height: 80.0 },
    obstacles: [{ x: 560.0, y: 515.0, width: 95.0, height: 32.0 }],
    colors: {
      background: 'rgb(39, 49, 44)',
      floor: 'rgb(64, 72, 63)',
      backWallBand: 'rgb(19, 25, 22)',
      walkArea: 'rgb(77, 88, 76)',
      accentPanel: 'rgb(49, 62, 54)',
    },
    doors: [
      {
        id: 'door_ba',
        label: '← AL LIVING',
        rect: { x: 32, y: 390, width: 78, height: 155 },
        approachPoint: { x: 145, y: 540 },
        targetRoom: ROOM_A_ID,
        spawnPosition: { x: 1100, y: 540 },
      },
      {
        id: WORLD_ENTITY_GATE_ID,
        label: 'ESTUDIO (4 PISTAS) →',
        lockedLabel: 'ESTUDIO (CERRADO)',
        requiredFlag: ACCESS_FLAG_ID,
        rect: { x: 1170, y: 390, width: 78, height: 155 },
        approachPoint: { x: 1110, y: 540 },
        targetRoom: ROOM_C_ID,
        spawnPosition: { x: 175, y: 540 },
      },
    ],
  },
  [ROOM_C_ID]: {
    id: ROOM_C_ID,
    title: 'ESTUDIO CERRADO DE LA CASA · DESBLOQUEADO',
    subtitle:
      'Aquí grabaron el demo de 1995 y quedó el sobre con la verdad entre Jude y Pippa.',
    walkBounds: { x: 110.0, y: 500.0, width: 1020.0, height: 75.0 },
    obstacles: [],
    colors: {
      background: 'rgb(42, 42, 60)',
      floor: 'rgb(66, 65, 84)',
      backWallBand: 'rgb(20, 20, 32)',
      walkArea: 'rgb(81, 80, 102)',
      accentPanel: 'rgb(54, 54, 78)',
    },
    doors: [
      {
        id: 'door_cb',
        label: '← A LA COCINA',
        rect: { x: 32, y: 390, width: 78, height: 155 },
        approachPoint: { x: 145, y: 540 },
        targetRoom: ROOM_B_ID,
        spawnPosition: { x: 1085, y: 540 },
      },
    ],
  },
};

export const CHARACTER_META: Record<
  CharacterId,
  { label: string; color: string; stroke: string }
> = {
  [CHARACTER_A_ID]: {
    label: 'Jude Mercer',
    color: 'rgb(48, 140, 219)',
    stroke: 'rgb(176, 222, 255)',
  },
  [CHARACTER_B_ID]: {
    label: 'Pippa Thorne',
    color: 'rgb(214, 92, 118)',
    stroke: 'rgb(255, 204, 216)',
  },
  [CHARACTER_C_ID]: {
    label: 'Declan Doyle',
    color: 'rgb(209, 128, 56)',
    stroke: 'rgb(255, 216, 173)',
  },
  [CHARACTER_D_ID]: {
    label: 'Harriet Finch',
    color: 'rgb(46, 178, 142)',
    stroke: 'rgb(173, 245, 223)',
  },
  [CHARACTER_E_ID]: {
    label: 'Gaz Whitaker',
    color: 'rgb(112, 168, 72)',
    stroke: 'rgb(212, 245, 186)',
  },
  [CHARACTER_F_ID]: {
    label: 'Cleo Vance',
    color: 'rgb(122, 108, 214)',
    stroke: 'rgb(210, 204, 255)',
  },
};

export const EVIDENCE_POSITION: Vec2 = { x: 420.0, y: 515.0 };
export const ITEM_POSITION: Vec2 = { x: 850.0, y: 555.0 };
export const ITEM_2_POSITION: Vec2 = { x: 430.0, y: 555.0 };
export const NPC_POSITION: Vec2 = { x: 930.0, y: 525.0 };

export function clampToWalkBounds(worldPosition: Vec2, bounds: WalkBounds): Vec2 {
  const minX = bounds.x;
  const maxX = bounds.x + bounds.width;
  const minY = bounds.y;
  const maxY = bounds.y + bounds.height;

  return {
    x: Math.min(Math.max(worldPosition.x, minX), maxX),
    y: Math.min(Math.max(worldPosition.y, minY), maxY),
  };
}

export function distanceBetween(a: Vec2, b: Vec2): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export function bodyFitsAboveUI(worldPosition: Vec2): boolean {
  return worldPosition.y + BODY_HALF_SIZE.y < UI_TOP_Y;
}

export function createInitialTechnicalState(): GameStateData {
  const state = new GameStateData();
  state.save_format_version = CURRENT_SAVE_FORMAT_VERSION;
  state.active_character_id = CHARACTER_A_ID;
  state.selected_character_ids = [CHARACTER_A_ID, CHARACTER_B_ID];
  state.character_rooms = {
    [CHARACTER_A_ID]: ROOM_A_ID,
    [CHARACTER_B_ID]: ROOM_B_ID,
  };
  state.character_positions = {
    [CHARACTER_A_ID]: { x: 260.0, y: 540.0 },
    [CHARACTER_B_ID]: { x: 640.0, y: 540.0 },
  };
  state.flags = {
    [EVIDENCE_FLAG_ID]: false,
    [PUZZLE_FLAG_ID]: false,
    [ACCESS_FLAG_ID]: false,
  };
  state.world_entities = {
    [WORLD_ENTITY_EVIDENCE_ID]: 'unexamined',
    [WORLD_ENTITY_GATE_ID]: 'locked',
  };
  state.inventories = {
    [CHARACTER_A_ID]: [],
    [CHARACTER_B_ID]: [],
    [WORLD_OWNER]: [ITEM_ID],
    [WORLD_B_OWNER]: [ITEM_2_ID],
    [NPC_OWNER]: [],
  };
  state.variables = {
    [VAR_INTERACTIONS_COUNT]: 0,
  };
  state.visited_rooms = [ROOM_A_ID, ROOM_B_ID];
  return state;
}
