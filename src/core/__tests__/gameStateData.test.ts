import { describe, expect, it } from 'vitest';
import { GameStateData } from '../data/gameStateData';
import {
  CHARACTER_A_ID,
  CHARACTER_B_ID,
  ITEM_ID,
  ROOM_A_ID,
  WORLD_ENTITY_GATE_ID,
  WORLD_OWNER,
  createInitialTechnicalState,
} from '../greybox/greyboxLogic';

describe('GameStateData', () => {
  it('crea copias profundas aisladas sin referencias compartidas', () => {
    const original = createInitialTechnicalState();
    const copy = original.deepCopy();

    copy.active_character_id = CHARACTER_B_ID;
    copy.selected_character_ids.push('extra_char');
    copy.character_rooms[CHARACTER_A_ID] = 'room_other';
    copy.character_positions[CHARACTER_A_ID].x = 999;
    copy.flags.puzzle_test_exchange_solved = true;
    copy.world_entities[WORLD_ENTITY_GATE_ID] = 'unlocked';
    copy.inventories[WORLD_OWNER].push('extra_item');

    expect(original.active_character_id).toBe(CHARACTER_A_ID);
    expect(original.selected_character_ids).toEqual([CHARACTER_A_ID, CHARACTER_B_ID]);
    expect(original.character_rooms[CHARACTER_A_ID]).toBe(ROOM_A_ID);
    expect(original.character_positions[CHARACTER_A_ID].x).toBe(260);
    expect(original.flags.puzzle_test_exchange_solved).toBe(false);
    expect(original.world_entities[WORLD_ENTITY_GATE_ID]).toBe('locked');
    expect(original.inventories[WORLD_OWNER]).toEqual([ITEM_ID]);
  });

  it('rechaza diccionarios nulos, arreglos, campos faltantes y tipos inválidos', () => {
    expect(GameStateData.fromFlatDict(null)).toBeNull();
    expect(GameStateData.fromFlatDict([])).toBeNull();
    expect(GameStateData.fromFlatDict({ active_character_id: 'a' })).toBeNull();

    const valid = createInitialTechnicalState().toFlatDict();
    expect(GameStateData.fromFlatDict({ ...valid, save_format_version: 3.5 })).toBeNull();
    expect(GameStateData.fromFlatDict({ ...valid, active_character_id: 123 })).toBeNull();
    expect(GameStateData.fromFlatDict({ ...valid, selected_character_ids: [1, 2] })).toBeNull();
    expect(GameStateData.fromFlatDict({ ...valid, character_rooms: { a: 42 } })).toBeNull();
    expect(
      GameStateData.fromFlatDict({ ...valid, character_positions: { a: { x: NaN, y: 540 } } }),
    ).toBeNull();
    expect(
      GameStateData.fromFlatDict({ ...valid, character_positions: { a: { x: 100, y: Infinity } } }),
    ).toBeNull();
    expect(GameStateData.fromFlatDict({ ...valid, flags: { f: 'true' } })).toBeNull();
    expect(GameStateData.fromFlatDict({ ...valid, world_entities: { gate: 1 } })).toBeNull();
    expect(GameStateData.fromFlatDict({ ...valid, inventories: { a: [99] } })).toBeNull();
  });

  it('rechaza formatos antiguos sin world_entities', () => {
    const oldFormatV2 = {
      save_format_version: 2,
      active_character_id: CHARACTER_A_ID,
      selected_character_ids: [CHARACTER_A_ID],
      character_rooms: { [CHARACTER_A_ID]: ROOM_A_ID },
      character_positions: { [CHARACTER_A_ID]: { x: 260, y: 540 } },
      flags: {},
      inventories: { [CHARACTER_A_ID]: [] },
    };
    expect(GameStateData.fromFlatDict(oldFormatV2)).toBeNull();
  });
});
