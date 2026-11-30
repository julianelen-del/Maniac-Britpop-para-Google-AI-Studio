import { describe, expect, it } from 'vitest';
import { CURRENT_SAVE_FORMAT_VERSION, GameStateData } from '../data/gameStateData';
import { CHARACTER_A_ID, CHARACTER_B_ID, ROOM_A_ID, ROOM_B_ID, createInitialTechnicalState } from '../greybox/greyboxLogic';
import { PayloadIntegrity, canonicalStringifyPretty } from '../persistence/payloadIntegrity';
import { SaveMigrator } from '../persistence/saveMigrator';
import { STANDARD_SAVE_SLOTS, SaveSlotRegistry } from '../persistence/saveSlotRegistry';
import { SaveStorageAdapter, TransactionalSaveManager } from '../persistence/transactionalSaveManager';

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

describe('SaveMigrator (v3 -> v4) & SaveSlotRegistry (multi-slot)', () => {
  it('migra determinísticamente un sobre firmado v3 válido a v4 verificando primero su SHA-256', () => {
    const integrity = new PayloadIntegrity();
    const mgr = new TransactionalSaveManager(new MemorySaveAdapter());

    const v3Payload = {
      save_format_version: 3,
      active_character_id: CHARACTER_A_ID,
      selected_character_ids: [CHARACTER_A_ID, CHARACTER_B_ID],
      character_rooms: { [CHARACTER_A_ID]: ROOM_A_ID, [CHARACTER_B_ID]: ROOM_B_ID },
      character_positions: {
        [CHARACTER_A_ID]: { x: 260, y: 540 },
        [CHARACTER_B_ID]: { x: 640, y: 540 },
      },
      flags: { evidence_a_examined: true, puzzle_test_exchange_solved: false, access_bc_unlocked: false },
      world_entities: { evidence_panel_a: 'examined', access_gate_bc: 'locked' },
      inventories: { [CHARACTER_A_ID]: [], [CHARACTER_B_ID]: [] },
    };

    const envelope = integrity.createEnvelope(v3Payload);
    const res = mgr.importEnvelopeText(canonicalStringifyPretty(envelope));

    expect(res.success).toBe(true);
    expect(res.state?.save_format_version).toBe(CURRENT_SAVE_FORMAT_VERSION);
    expect(res.state?.variables).toEqual({});
    expect(res.state?.visited_rooms).toEqual([ROOM_A_ID, ROOM_B_ID]);

    // Rechaza v2 directo en SaveMigrator
    expect(SaveMigrator.migratePayloadToLatest({ ...v3Payload, save_format_version: 2 })).toBeNull();
    // Rechaza v3 con campos faltantes en GameStateData directo
    expect(GameStateData.fromFlatDict(v3Payload)).toBeNull();
  });

  it('administra múltiples slots independientes con resumen de metadatos', () => {
    const adapter = new MemorySaveAdapter();
    const mgr = new TransactionalSaveManager(adapter);
    const registry = new SaveSlotRegistry(mgr);

    const s1 = createInitialTechnicalState();
    s1.flags.evidence_a_examined = true;
    const s2 = createInitialTechnicalState();
    s2.active_character_id = CHARACTER_B_ID;
    s2.flags.evidence_a_examined = true;
    s2.flags.puzzle_test_exchange_solved = true;

    expect(registry.saveToSlot(s1, STANDARD_SAVE_SLOTS[1]).success).toBe(true);
    expect(registry.saveToSlot(s2, STANDARD_SAVE_SLOTS[2]).success).toBe(true);

    const summaries = registry.listStandardSlots();
    expect(summaries).toHaveLength(4);
    expect(summaries[0].valid).toBe(false);
    expect(summaries[1].activeCharacterId).toBe(CHARACTER_A_ID);
    expect(summaries[1].solvedFlagsCount).toBe(1);
    expect(summaries[2].activeCharacterId).toBe(CHARACTER_B_ID);
    expect(summaries[2].solvedFlagsCount).toBe(2);
  });
});
