import { beforeEach, describe, expect, it } from 'vitest';
import {
  CHARACTER_A_ID,
  CHARACTER_B_ID,
  ITEM_ID,
  ROOM_A_ID,
  ROOM_B_ID,
  WORLD_OWNER,
  createInitialTechnicalState,
} from '../greybox/greyboxLogic';
import { GameStateStore } from '../state/gameStateStore';
import { StateTransaction, TransactionResultCode } from '../state/stateTransaction';

describe('Separación de protagonistas, cambio de control y transferencia reunida', () => {
  let store: GameStateStore;
  let tx: StateTransaction;

  beforeEach(() => {
    store = new GameStateStore();
    store.replaceWithCandidate(createInitialTechnicalState());
    tx = new StateTransaction(store);
  });

  it('mantiene a A en room_grey_a y B en room_grey_b sin teletransportar al cambiar de control', () => {
    const moveARes = tx.execute((candidate) => {
      candidate.character_positions[CHARACTER_A_ID] = { x: 410, y: 530 };
      return { success: true, changes: [{ type: 'move' }] };
    });
    expect(moveARes.success).toBe(true);

    const switchRes = tx.execute((candidate) => {
      candidate.active_character_id = CHARACTER_B_ID;
      return { success: true, changes: [{ type: 'switch', active: CHARACTER_B_ID }] };
    });
    expect(switchRes.success).toBe(true);

    const snap = store.getStateSnapshot();
    expect(snap.active_character_id).toBe(CHARACTER_B_ID);
    expect(snap.character_rooms[CHARACTER_A_ID]).toBe(ROOM_A_ID);
    expect(snap.character_positions[CHARACTER_A_ID]).toEqual({ x: 410, y: 530 });
    expect(snap.character_rooms[CHARACTER_B_ID]).toBe(ROOM_B_ID);
    expect(snap.character_positions[CHARACTER_B_ID]).toEqual({ x: 640, y: 540 });
  });

  it('rechaza transferir objetos a distancia cuando están en habitaciones distintas', () => {
    tx.execute((candidate) => {
      candidate.inventories[WORLD_OWNER] = [];
      candidate.inventories[CHARACTER_A_ID] = [ITEM_ID];
      return { success: true, changes: [{ type: 'seed_item' }] };
    });

    const remoteTransfer = tx.execute((candidate) => {
      if (candidate.character_rooms[CHARACTER_A_ID] !== candidate.character_rooms[CHARACTER_B_ID]) {
        return { success: false, changes: [] };
      }
      return { success: true, changes: [] };
    });

    expect(remoteTransfer.success).toBe(false);
    expect(remoteTransfer.code).toBe(TransactionResultCode.ACTION_REJECTED);
    expect(store.getStateSnapshot().inventories[CHARACTER_A_ID]).toEqual([ITEM_ID]);
    expect(store.getStateSnapshot().inventories[CHARACTER_B_ID]).toEqual([]);
  });

  it('habilita transferencia atómica tras cruzar puerta y reunir protagonistas en room_grey_b', () => {
    tx.execute((candidate) => {
      candidate.inventories[WORLD_OWNER] = [];
      candidate.inventories[CHARACTER_A_ID] = [ITEM_ID];
      candidate.character_rooms[CHARACTER_A_ID] = ROOM_B_ID;
      candidate.character_positions[CHARACTER_A_ID] = { x: 165, y: 540 };
      return { success: true, changes: [{ type: 'reunite' }] };
    });

    const transfer = tx.execute((candidate) => {
      if (candidate.character_rooms[CHARACTER_A_ID] !== candidate.character_rooms[CHARACTER_B_ID]) {
        return { success: false, changes: [] };
      }
      const fromInv = candidate.inventories[CHARACTER_A_ID];
      const idx = fromInv.indexOf(ITEM_ID);
      if (idx === -1) return { success: false, changes: [] };
      fromInv.splice(idx, 1);
      candidate.inventories[CHARACTER_B_ID].push(ITEM_ID);
      return {
        success: true,
        changes: [{ type: 'transfer', item_id: ITEM_ID, from: CHARACTER_A_ID, to: CHARACTER_B_ID }],
      };
    });

    expect(transfer.success).toBe(true);
    const snap = store.getStateSnapshot();
    expect(snap.inventories[CHARACTER_A_ID]).toEqual([]);
    expect(snap.inventories[CHARACTER_B_ID]).toEqual([ITEM_ID]);
  });
});
