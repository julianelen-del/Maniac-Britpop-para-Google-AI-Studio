import { CURRENT_SAVE_FORMAT_VERSION, FlatGameStateDict } from '../data/gameStateData';

interface LegacyV3FlatDict {
  save_format_version: number;
  active_character_id: string;
  selected_character_ids: string[];
  character_rooms: Record<string, string>;
  character_positions: Record<string, { x: number; y: number }>;
  flags: Record<string, boolean>;
  world_entities: Record<string, string>;
  inventories: Record<string, string[]>;
}

function isValidV3FlatDict(data: unknown): data is LegacyV3FlatDict {
  if (typeof data !== 'object' || data === null || Array.isArray(data)) {
    return false;
  }

  const record = data as Record<string, unknown>;
  const v3Keys = [
    'save_format_version',
    'active_character_id',
    'selected_character_ids',
    'character_rooms',
    'character_positions',
    'flags',
    'world_entities',
    'inventories',
  ];
  for (const k of v3Keys) {
    if (!(k in record)) {
      return false;
    }
  }

  if (record.save_format_version !== 3) {
    return false;
  }
  if (typeof record.active_character_id !== 'string' || !Array.isArray(record.selected_character_ids)) {
    return false;
  }
  for (const id of record.selected_character_ids) {
    if (typeof id !== 'string') return false;
  }

  const dictFields = ['character_rooms', 'character_positions', 'flags', 'world_entities', 'inventories'];
  for (const field of dictFields) {
    const val = record[field];
    if (typeof val !== 'object' || val === null || Array.isArray(val)) {
      return false;
    }
  }

  const rooms = record.character_rooms as Record<string, unknown>;
  for (const key of Object.keys(rooms)) {
    if (typeof rooms[key] !== 'string') return false;
  }

  const positions = record.character_positions as Record<string, unknown>;
  for (const key of Object.keys(positions)) {
    const pos = positions[key];
    if (typeof pos !== 'object' || pos === null || Array.isArray(pos)) return false;
    const p = pos as Record<string, unknown>;
    if (typeof p.x !== 'number' || !Number.isFinite(p.x) || typeof p.y !== 'number' || !Number.isFinite(p.y)) {
      return false;
    }
  }

  const flags = record.flags as Record<string, unknown>;
  for (const key of Object.keys(flags)) {
    if (typeof flags[key] !== 'boolean') return false;
  }

  const entities = record.world_entities as Record<string, unknown>;
  for (const key of Object.keys(entities)) {
    if (typeof entities[key] !== 'string') return false;
  }

  const inventories = record.inventories as Record<string, unknown>;
  for (const key of Object.keys(inventories)) {
    const arr = inventories[key];
    if (!Array.isArray(arr)) return false;
    for (const item of arr) {
      if (typeof item !== 'string') return false;
    }
  }

  return true;
}

export class SaveMigrator {
  static migratePayloadToLatest(rawPayload: unknown): FlatGameStateDict | null {
    if (typeof rawPayload !== 'object' || rawPayload === null || Array.isArray(rawPayload)) {
      return null;
    }
    const obj = rawPayload as Record<string, unknown>;
    if (typeof obj.save_format_version !== 'number' || !Number.isInteger(obj.save_format_version)) {
      return null;
    }

    if (obj.save_format_version === 3) {
      if (!isValidV3FlatDict(obj)) {
        return null;
      }
      const uniqueRooms = Array.from(new Set(Object.values(obj.character_rooms))).sort();
      return {
        ...JSON.parse(JSON.stringify(obj)),
        save_format_version: CURRENT_SAVE_FORMAT_VERSION,
        variables: {},
        visited_rooms: uniqueRooms,
      } as FlatGameStateDict;
    }

    if (obj.save_format_version >= CURRENT_SAVE_FORMAT_VERSION) {
      return JSON.parse(JSON.stringify(obj)) as FlatGameStateDict;
    }

    return null;
  }
}
