export interface Position2D {
  x: number;
  y: number;
}

export const CURRENT_SAVE_FORMAT_VERSION = 4;

export interface FlatGameStateDict {
  save_format_version: number;
  active_character_id: string;
  selected_character_ids: string[];
  character_rooms: Record<string, string>;
  character_positions: Record<string, Position2D>;
  flags: Record<string, boolean>;
  world_entities: Record<string, string>;
  inventories: Record<string, string[]>;
  variables: Record<string, number>;
  visited_rooms: string[];
}

export class GameStateData {
  save_format_version: number = CURRENT_SAVE_FORMAT_VERSION;
  active_character_id: string = '';
  selected_character_ids: string[] = [];
  character_rooms: Record<string, string> = {};
  character_positions: Record<string, Position2D> = {};
  flags: Record<string, boolean> = {};
  world_entities: Record<string, string> = {};
  inventories: Record<string, string[]> = {};
  variables: Record<string, number> = {};
  visited_rooms: string[] = [];

  toFlatDict(): FlatGameStateDict {
    const roomsCopy: Record<string, string> = {};
    for (const key of Object.keys(this.character_rooms)) {
      roomsCopy[key] = this.character_rooms[key];
    }

    const positionsCopy: Record<string, Position2D> = {};
    for (const key of Object.keys(this.character_positions)) {
      const pos = this.character_positions[key];
      positionsCopy[key] = { x: pos.x, y: pos.y };
    }

    const flagsCopy: Record<string, boolean> = {};
    for (const key of Object.keys(this.flags)) {
      flagsCopy[key] = this.flags[key];
    }

    const entitiesCopy: Record<string, string> = {};
    for (const key of Object.keys(this.world_entities)) {
      entitiesCopy[key] = this.world_entities[key];
    }

    const inventoriesCopy: Record<string, string[]> = {};
    for (const key of Object.keys(this.inventories)) {
      inventoriesCopy[key] = [...this.inventories[key]];
    }

    const variablesCopy: Record<string, number> = {};
    for (const key of Object.keys(this.variables)) {
      variablesCopy[key] = this.variables[key];
    }

    return {
      save_format_version: this.save_format_version,
      active_character_id: this.active_character_id,
      selected_character_ids: [...this.selected_character_ids],
      character_rooms: roomsCopy,
      character_positions: positionsCopy,
      flags: flagsCopy,
      world_entities: entitiesCopy,
      inventories: inventoriesCopy,
      variables: variablesCopy,
      visited_rooms: [...this.visited_rooms],
    };
  }

  deepCopy(): GameStateData {
    return GameStateData.fromFlatDict(this.toFlatDict()) ?? new GameStateData();
  }

  static fromFlatDict(data: unknown): GameStateData | null {
    if (!GameStateData._isValidFlatDict(data)) {
      return null;
    }

    const dict = data as FlatGameStateDict;
    const state = new GameStateData();
    state.save_format_version = dict.save_format_version;
    state.active_character_id = dict.active_character_id;
    state.selected_character_ids = [...dict.selected_character_ids];

    for (const key of Object.keys(dict.character_rooms)) {
      state.character_rooms[key] = dict.character_rooms[key];
    }

    for (const key of Object.keys(dict.character_positions)) {
      const pos = dict.character_positions[key];
      state.character_positions[key] = { x: pos.x, y: pos.y };
    }

    for (const key of Object.keys(dict.flags)) {
      state.flags[key] = dict.flags[key];
    }

    for (const key of Object.keys(dict.world_entities)) {
      state.world_entities[key] = dict.world_entities[key];
    }

    for (const key of Object.keys(dict.inventories)) {
      state.inventories[key] = [...dict.inventories[key]];
    }

    for (const key of Object.keys(dict.variables)) {
      state.variables[key] = dict.variables[key];
    }

    state.visited_rooms = [...dict.visited_rooms];

    return state;
  }

  private static _isValidFlatDict(data: unknown): data is FlatGameStateDict {
    if (typeof data !== 'object' || data === null || Array.isArray(data)) {
      return false;
    }

    const record = data as Record<string, unknown>;
    const requiredKeys = [
      'save_format_version',
      'active_character_id',
      'selected_character_ids',
      'character_rooms',
      'character_positions',
      'flags',
      'world_entities',
      'inventories',
      'variables',
      'visited_rooms',
    ];

    for (const key of requiredKeys) {
      if (!(key in record)) {
        return false;
      }
    }

    if (typeof record.save_format_version !== 'number' || !Number.isInteger(record.save_format_version)) {
      return false;
    }
    if (typeof record.active_character_id !== 'string') {
      return false;
    }
    if (!Array.isArray(record.selected_character_ids)) {
      return false;
    }
    if (
      typeof record.character_rooms !== 'object' ||
      record.character_rooms === null ||
      Array.isArray(record.character_rooms)
    ) {
      return false;
    }
    if (
      typeof record.character_positions !== 'object' ||
      record.character_positions === null ||
      Array.isArray(record.character_positions)
    ) {
      return false;
    }
    if (typeof record.flags !== 'object' || record.flags === null || Array.isArray(record.flags)) {
      return false;
    }
    if (
      typeof record.world_entities !== 'object' ||
      record.world_entities === null ||
      Array.isArray(record.world_entities)
    ) {
      return false;
    }
    if (
      typeof record.inventories !== 'object' ||
      record.inventories === null ||
      Array.isArray(record.inventories)
    ) {
      return false;
    }
    if (
      typeof record.variables !== 'object' ||
      record.variables === null ||
      Array.isArray(record.variables)
    ) {
      return false;
    }
    if (!Array.isArray(record.visited_rooms)) {
      return false;
    }

    for (const charId of record.selected_character_ids) {
      if (typeof charId !== 'string') {
        return false;
      }
    }

    const roomsObj = record.character_rooms as Record<string, unknown>;
    for (const key of Object.keys(roomsObj)) {
      if (typeof roomsObj[key] !== 'string') {
        return false;
      }
    }

    const posObj = record.character_positions as Record<string, unknown>;
    for (const key of Object.keys(posObj)) {
      const pos = posObj[key];
      if (typeof pos !== 'object' || pos === null || Array.isArray(pos)) {
        return false;
      }
      const p = pos as Record<string, unknown>;
      if (
        typeof p.x !== 'number' ||
        !Number.isFinite(p.x) ||
        typeof p.y !== 'number' ||
        !Number.isFinite(p.y)
      ) {
        return false;
      }
    }

    const flagsObj = record.flags as Record<string, unknown>;
    for (const key of Object.keys(flagsObj)) {
      if (typeof flagsObj[key] !== 'boolean') {
        return false;
      }
    }

    const entitiesObj = record.world_entities as Record<string, unknown>;
    for (const key of Object.keys(entitiesObj)) {
      if (typeof entitiesObj[key] !== 'string') {
        return false;
      }
    }

    const inventoriesObj = record.inventories as Record<string, unknown>;
    for (const key of Object.keys(inventoriesObj)) {
      const items = inventoriesObj[key];
      if (!Array.isArray(items)) {
        return false;
      }
      for (const itemId of items) {
        if (typeof itemId !== 'string') {
          return false;
        }
      }
    }

    const varsObj = record.variables as Record<string, unknown>;
    for (const key of Object.keys(varsObj)) {
      if (typeof varsObj[key] !== 'number' || !Number.isFinite(varsObj[key])) {
        return false;
      }
    }

    for (const roomId of record.visited_rooms) {
      if (typeof roomId !== 'string') {
        return false;
      }
    }

    return true;
  }
}
