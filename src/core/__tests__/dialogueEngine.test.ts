import { describe, expect, it } from 'vitest';
import { getNpcDialogue } from '../dialogue/dialogueEngine';
import {
  ACCESS_FLAG_ID,
  CHARACTER_A_ID,
  CHARACTER_B_ID,
  EVIDENCE_FLAG_ID,
  ITEM_2_ID,
  ITEM_ID,
  PUZZLE_FLAG_ID,
  WORLD_B_OWNER,
  WORLD_OWNER,
  createInitialTechnicalState,
} from '../greybox/greyboxLogic';

describe('DialogueEngine (diálogo condicional derivado del estado)', () => {
  it('cambia rama para character_test_a según evidence_a_examined', () => {
    const state = createInitialTechnicalState();
    expect(getNpcDialogue(state, CHARACTER_A_ID).branchId).toBe('a_initial');

    state.flags[EVIDENCE_FLAG_ID] = true;
    const afterEvidence = getNpcDialogue(state, CHARACTER_A_ID);
    expect(afterEvidence.branchId).toBe('a_examined_no_item');
    expect(afterEvidence.options.some((o) => o.action === 'deliver_item_test_1')).toBe(false);
  });

  it('cambia rama para character_test_b cuando tiene item_test_2 pero falta item_test_1', () => {
    const state = createInitialTechnicalState();
    expect(getNpcDialogue(state, CHARACTER_B_ID).branchId).toBe('b_initial');

    state.inventories[WORLD_B_OWNER] = [];
    state.inventories[CHARACTER_B_ID] = [ITEM_2_ID];
    expect(getNpcDialogue(state, CHARACTER_B_ID).branchId).toBe('b_has_item_2');
  });

  it('habilita opción de entrega cuando el hablante posee item_test_1', () => {
    const state = createInitialTechnicalState();
    state.inventories[WORLD_OWNER] = [];
    state.inventories[CHARACTER_B_ID] = [ITEM_ID];
    const node = getNpcDialogue(state, CHARACTER_B_ID);
    expect(node.branchId).toBe('ready_char_b');
    expect(node.options.some((o) => o.action === 'deliver_item_test_1')).toBe(true);
  });

  it('muestra rama post_solved sin repetir recompensa ni entrega tras resolver el puzle', () => {
    const state = createInitialTechnicalState();
    state.flags[PUZZLE_FLAG_ID] = true;
    state.flags[ACCESS_FLAG_ID] = true;
    const nodeA = getNpcDialogue(state, CHARACTER_A_ID);
    const nodeB = getNpcDialogue(state, CHARACTER_B_ID);

    expect(nodeA.branchId).toBe('post_solved');
    expect(nodeB.branchId).toBe('post_solved');
    expect(nodeA.options.some((o) => o.action === 'deliver_item_test_1')).toBe(false);
    expect(nodeB.options.some((o) => o.action === 'deliver_item_test_1')).toBe(false);
  });
});
