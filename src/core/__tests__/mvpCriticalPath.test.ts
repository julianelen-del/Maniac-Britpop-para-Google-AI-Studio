import { describe, expect, it } from 'vitest';
import { getNpcDialogue } from '../dialogue/dialogueEngine';
import {
  ACCESS_FLAG_ID,
  CHARACTER_A_ID,
  CHARACTER_B_ID,
  EVIDENCE_FLAG_ID,
  ITEM_2_ID,
  ITEM_ID,
  NPC_OWNER,
  PUZZLE_FLAG_ID,
  ROOMS,
  ROOM_A_ID,
  ROOM_B_ID,
  ROOM_C_ID,
  WORLD_B_OWNER,
  WORLD_ENTITY_EVIDENCE_ID,
  WORLD_ENTITY_GATE_ID,
  WORLD_OWNER,
  createInitialTechnicalState,
} from '../greybox/greyboxLogic';
import { SaveStorageAdapter, TransactionalSaveManager } from '../persistence/transactionalSaveManager';
import { GameStateStore } from '../state/gameStateStore';
import { StateTransaction } from '../state/stateTransaction';
import { FailurePoint, TestExchangeAction } from '../state/testExchangeAction';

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

describe('MVP Técnico — Recorrido crítico completo de 14 pasos', () => {
  it('ejecuta el recorrido completo desde examinar evidencia hasta guardar, reiniciar y reconstruir', () => {
    const store = new GameStateStore();
    store.replaceWithCandidate(createInitialTechnicalState());
    const tx = new StateTransaction(store);
    const saveManager = new TransactionalSaveManager(new MemorySaveAdapter());
    const slotPath = 'mvp_critical_slot.json';

    // 1. A examina evidencia en room_grey_a
    expect(
      tx.execute((c) => {
        c.flags[EVIDENCE_FLAG_ID] = true;
        c.world_entities[WORLD_ENTITY_EVIDENCE_ID] = 'examined';
        return { success: true, changes: [{ type: 'examine_evidence' }] };
      }).success,
    ).toBe(true);

    // 2. A recoge item_test_1 (y B recoge item_test_2 en room_grey_b)
    expect(
      tx.execute((c) => {
        c.inventories[WORLD_OWNER] = [];
        c.inventories[CHARACTER_A_ID].push(ITEM_ID);
        c.inventories[WORLD_B_OWNER] = [];
        c.inventories[CHARACTER_B_ID].push(ITEM_2_ID);
        return { success: true, changes: [{ type: 'collect_items' }] };
      }).success,
    ).toBe(true);

    // Verifica puerta C bloqueada antes de resolver el puzle
    const gateDoor = ROOMS[ROOM_B_ID].doors.find((d) => d.id === WORLD_ENTITY_GATE_ID)!;
    expect(store.getStateSnapshot().flags[gateDoor.requiredFlag!]).toBe(false);

    // 3-4. A cruza a room_grey_b reuniéndose con B y consulta diálogo condicional
    expect(
      tx.execute((c) => {
        c.character_rooms[CHARACTER_A_ID] = ROOM_B_ID;
        c.character_positions[CHARACTER_A_ID] = { x: 165, y: 540 };
        return { success: true, changes: [{ type: 'enter_b' }] };
      }).success,
    ).toBe(true);
    expect(getNpcDialogue(store.getStateSnapshot(), CHARACTER_A_ID).branchId).toBe('ready_char_a');

    // 5. A transfiere item_test_1 a B estando reunidos
    expect(
      tx.execute((c) => {
        if (c.character_rooms[CHARACTER_A_ID] !== c.character_rooms[CHARACTER_B_ID]) {
          return { success: false, changes: [] };
        }
        c.inventories[CHARACTER_A_ID].splice(c.inventories[CHARACTER_A_ID].indexOf(ITEM_ID), 1);
        c.inventories[CHARACTER_B_ID].push(ITEM_ID);
        return { success: true, changes: [{ type: 'transfer_a_to_b' }] };
      }).success,
    ).toBe(true);

    // 6-8. B entrega item_test_1 a npc_test -> puzle resuelto y acceso desbloqueado
    expect(tx.execute(new TestExchangeAction(FailurePoint.NONE, CHARACTER_B_ID).apply).success).toBe(
      true,
    );
    expect(store.getStateSnapshot().flags[PUZZLE_FLAG_ID]).toBe(true);
    expect(store.getStateSnapshot().flags[ACCESS_FLAG_ID]).toBe(true);
    expect(store.getStateSnapshot().world_entities[WORLD_ENTITY_GATE_ID]).toBe('unlocked');

    // 9. A vuelve a room_grey_a y B cruza el acceso desbloqueado a room_grey_c
    expect(
      tx.execute((c) => {
        c.character_rooms[CHARACTER_A_ID] = ROOM_A_ID;
        c.character_positions[CHARACTER_A_ID] = { x: 310, y: 540 };
        c.active_character_id = CHARACTER_B_ID;
        c.character_rooms[CHARACTER_B_ID] = ROOM_C_ID;
        c.character_positions[CHARACTER_B_ID] = { x: 420, y: 530 };
        return { success: true, changes: [{ type: 'split_rooms_c_and_a' }] };
      }).success,
    ).toBe(true);

    // 10. Guardar y simular cierre total creando un GameStateStore nuevo
    expect(saveManager.saveState(store.getStateSnapshot(), slotPath).success).toBe(true);
    const restartedStore = new GameStateStore();
    expect(restartedStore.getStateSnapshot().active_character_id).toBe('');

    // 11-14. Cargar y validar reconstrucción completa de A, B, NPC, flags y acceso
    const loaded = saveManager.loadState(slotPath);
    expect(loaded.success).toBe(true);
    restartedStore.replaceWithCandidate(loaded.state);

    const restored = restartedStore.getStateSnapshot();
    expect(restored.active_character_id).toBe(CHARACTER_B_ID);
    expect(restored.character_rooms[CHARACTER_B_ID]).toBe(ROOM_C_ID);
    expect(restored.character_positions[CHARACTER_B_ID]).toEqual({ x: 420, y: 530 });
    expect(restored.character_rooms[CHARACTER_A_ID]).toBe(ROOM_A_ID);
    expect(restored.character_positions[CHARACTER_A_ID]).toEqual({ x: 310, y: 540 });
    expect(restored.inventories[NPC_OWNER]).toEqual([ITEM_ID]);
    expect(restored.inventories[CHARACTER_B_ID]).toEqual([ITEM_2_ID]);
    expect(restored.flags[EVIDENCE_FLAG_ID]).toBe(true);
    expect(restored.flags[PUZZLE_FLAG_ID]).toBe(true);
    expect(restored.flags[ACCESS_FLAG_ID]).toBe(true);
    expect(restored.world_entities[WORLD_ENTITY_GATE_ID]).toBe('unlocked');
    expect(getNpcDialogue(restored, CHARACTER_B_ID).branchId).toBe('post_solved');
  });
});
