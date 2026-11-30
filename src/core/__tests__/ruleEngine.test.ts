import { describe, expect, it } from 'vitest';
import {
  CHARACTER_A_ID,
  CHARACTER_B_ID,
  ITEM_ID,
  NPC_OWNER,
  ROOM_A_ID,
  ROOM_B_ID,
  WORLD_OWNER,
  createInitialTechnicalState,
} from '../greybox/greyboxLogic';
import { createPartyTechnicalState } from '../party/partyManager';
import { GameStateStore } from '../state/gameStateStore';
import { StateTransaction } from '../state/stateTransaction';
import { applyEffectsTransactionally, evaluateCondition } from '../engine/ruleEngine';

describe('RuleEngine (ConditionExpr + EffectOp atómicos)', () => {
  it('evalúa condiciones booleanas, numéricas, inventario, rasgos y reunión', () => {
    const state = createPartyTechnicalState([
      CHARACTER_A_ID,
      CHARACTER_B_ID,
      'character_test_c',
    ])!;
    state.variables.combo_stage = 2;

    expect(
      evaluateCondition(state, {
        type: 'and',
        conditions: [
          { type: 'var_compare', varId: 'combo_stage', op: 'gte', value: 2 },
          { type: 'party_has_trait', trait: 'trait_technical' },
          { type: 'party_has_trait', trait: 'trait_stealth' },
          { type: 'not', condition: { type: 'characters_together', charA: CHARACTER_A_ID, charB: CHARACTER_B_ID } },
          { type: 'characters_together', charA: CHARACTER_A_ID, charB: 'character_test_c' },
        ],
      }),
    ).toBe(true);
  });

  it('hace rollback completo si un EffectOp intermedio falla (conservación de ítems)', () => {
    const store = new GameStateStore();
    const initial = createInitialTechnicalState();
    initial.inventories[WORLD_OWNER] = [];
    initial.inventories[CHARACTER_A_ID] = [ITEM_ID];
    store.replaceWithCandidate(initial);
    const tx = new StateTransaction(store);

    const res = applyEffectsTransactionally(tx, [
      { type: 'set_flag', flagId: 'puzzle_test_exchange_solved', value: true },
      { type: 'increment_variable', varId: 'interactions_count', delta: 5 },
      // Este transferencia falla porque CHARACTER_B_ID no tiene ITEM_ID
      { type: 'transfer_item', itemId: ITEM_ID, fromOwner: CHARACTER_B_ID, toOwner: NPC_OWNER },
    ]);

    expect(res.success).toBe(false);
    const after = store.getStateSnapshot();
    expect(after.flags.puzzle_test_exchange_solved).toBe(false);
    expect(after.variables.interactions_count).toBe(0);
    expect(after.inventories[CHARACTER_A_ID]).toEqual([ITEM_ID]);
  });

  it('rechaza posiciones que invaden la banda de UI (< UI_TOP_Y)', () => {
    const store = new GameStateStore();
    store.replaceWithCandidate(createInitialTechnicalState());
    const tx = new StateTransaction(store);

    const res = applyEffectsTransactionally(tx, [
      {
        type: 'move_character',
        characterId: CHARACTER_A_ID,
        roomId: ROOM_B_ID,
        position: { x: 400, y: 615 }, // 615 + 36 >= 620 -> inválido
      },
    ]);

    expect(res.success).toBe(false);
    expect(store.getStateSnapshot().character_rooms[CHARACTER_A_ID]).toBe(ROOM_A_ID);
  });
});
