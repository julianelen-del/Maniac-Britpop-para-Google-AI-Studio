import { describe, expect, it } from 'vitest';
import { GREYBOX_INTERACTION_RULES } from '../engine/greyboxRules';
import {
  CombineRecipe,
  resolveInteraction,
  resolveItemCombination,
} from '../engine/interactionSystem';
import {
  ACCESS_FLAG_ID,
  CHARACTER_A_ID,
  CHARACTER_B_ID,
  ITEM_2_ID,
  ITEM_ID,
  NPC_OWNER,
  PUZZLE_FLAG_ID,
  ROOM_B_ID,
  WORLD_B_OWNER,
  WORLD_CONSUMED_OWNER,
  WORLD_OWNER,
  createInitialTechnicalState,
} from '../greybox/greyboxLogic';
import { GameStateStore } from '../state/gameStateStore';
import { StateTransaction } from '../state/stateTransaction';

describe('InteractionSystem (Verbos abstractos y combinación sin duplicación)', () => {
  it('resuelve GIVE item_test_1 a npc_test atómicamente solo si está en room_grey_b y tiene el ítem', () => {
    const store = new GameStateStore();
    store.replaceWithCandidate(createInitialTechnicalState());
    const tx = new StateTransaction(store);

    // Aún en room_grey_a y sin item_test_1
    const denied = resolveInteraction(
      store,
      tx,
      {
        verb: 'GIVE',
        target: { kind: 'npc', id: NPC_OWNER },
        secondaryItemId: ITEM_ID,
        actorId: CHARACTER_A_ID,
      },
      GREYBOX_INTERACTION_RULES,
    );
    expect(denied.success).toBe(false);
    expect(denied.code).toBe('CONDITION_FAILED');

    // A toma item_test_1 y cruza a room_grey_b
    tx.execute((c) => {
      c.inventories[WORLD_OWNER] = [];
      c.inventories[CHARACTER_A_ID] = [ITEM_ID];
      c.character_rooms[CHARACTER_A_ID] = ROOM_B_ID;
      return { success: true, changes: [] };
    });

    const ok = resolveInteraction(
      store,
      tx,
      {
        verb: 'GIVE',
        target: { kind: 'npc', id: NPC_OWNER },
        secondaryItemId: ITEM_ID,
        actorId: CHARACTER_A_ID,
      },
      GREYBOX_INTERACTION_RULES,
    );
    expect(ok.success).toBe(true);
    const snap = store.getStateSnapshot();
    expect(snap.flags[PUZZLE_FLAG_ID]).toBe(true);
    expect(snap.flags[ACCESS_FLAG_ID]).toBe(true);
    expect(snap.inventories[NPC_OWNER]).toEqual([ITEM_ID]);
    expect(snap.inventories[CHARACTER_A_ID]).toEqual([]);
  });

  it('combina dos ítems de forma conmutativa manteniendo conservación global de ítems', () => {
    const store = new GameStateStore();
    const state = createInitialTechnicalState();
    state.inventories[WORLD_OWNER] = [];
    state.inventories[WORLD_B_OWNER] = [];
    state.inventories[CHARACTER_B_ID] = [ITEM_ID, ITEM_2_ID];
    state.inventories.world_craft_pool = ['item_test_crafted'];
    store.replaceWithCandidate(state);
    const tx = new StateTransaction(store);

    const recipes: CombineRecipe[] = [
      {
        id: 'combine_1_2',
        itemA: ITEM_ID,
        itemB: ITEM_2_ID,
        resultItemId: 'item_test_crafted',
        resultPoolOwner: 'world_craft_pool',
        message: 'Combinado OK',
      },
    ];

    const res = resolveItemCombination(
      store,
      tx,
      recipes,
      ITEM_2_ID, // orden inverso
      ITEM_ID,
      CHARACTER_B_ID,
    );
    expect(res.success).toBe(true);
    const after = store.getStateSnapshot();
    expect(after.inventories[CHARACTER_B_ID]).toEqual(['item_test_crafted']);
    expect(after.inventories[WORLD_CONSUMED_OWNER]).toEqual([ITEM_2_ID, ITEM_ID]);
    expect(after.inventories.world_craft_pool).toEqual([]);
  });
});
