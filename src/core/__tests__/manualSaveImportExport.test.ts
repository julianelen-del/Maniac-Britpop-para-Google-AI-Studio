import { describe, expect, it } from 'vitest';
import {
  CHARACTER_B_ID,
  ITEM_ID,
  ROOM_B_ID,
  createInitialTechnicalState,
} from '../greybox/greyboxLogic';
import { PayloadIntegrity, canonicalStringifyPretty } from '../persistence/payloadIntegrity';
import { SaveCode, TransactionalSaveManager } from '../persistence/transactionalSaveManager';

describe('Manual Save JSON Export / Import verification', () => {
  it('importa un envelope JSON válido firmado con SHA-256', () => {
    const manager = new TransactionalSaveManager();
    const integrity = new PayloadIntegrity();
    const state = createInitialTechnicalState();
    state.active_character_id = CHARACTER_B_ID;
    state.character_rooms[CHARACTER_B_ID] = ROOM_B_ID;
    state.inventories[CHARACTER_B_ID] = [ITEM_ID];
    state.inventories.world_scene_test_a = [];

    const env = integrity.createEnvelope(state.toFlatDict() as unknown as Record<string, unknown>);
    const jsonText = canonicalStringifyPretty(env);
    const result = manager.importEnvelopeText(jsonText);

    expect(result.success).toBe(true);
    expect(result.code).toBe(SaveCode.OK);
    expect(result.state?.toFlatDict()).toEqual(state.toFlatDict());
  });

  it('rechaza importación manual con JSON truncado, checksum alterado o esquema viejo', () => {
    const manager = new TransactionalSaveManager();
    const integrity = new PayloadIntegrity();
    const state = createInitialTechnicalState();
    const env = integrity.createEnvelope(state.toFlatDict() as unknown as Record<string, unknown>);

    expect(manager.importEnvelopeText('{"algorithm":"sha256"').success).toBe(false);

    const tampered = { ...env, checksum: 'f'.repeat(64) };
    expect(manager.importEnvelopeText(JSON.stringify(tampered)).code).toBe(
      SaveCode.CORRUPTED_SAVE,
    );

    const oldPayload = {
      save_format_version: 1,
      active_character_id: 'character_test_a',
      selected_character_ids: ['character_test_a'],
      flags: {},
      inventories: { character_test_a: [] },
    };
    const oldEnv = integrity.createEnvelope(oldPayload);
    expect(manager.importEnvelopeText(JSON.stringify(oldEnv)).code).toBe(
      SaveCode.CORRUPTED_SAVE,
    );
  });
});
