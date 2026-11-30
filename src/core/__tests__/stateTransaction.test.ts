import { beforeEach, describe, expect, it } from 'vitest';
import {
  CHARACTER_A_ID,
  ITEM_ID,
  NPC_OWNER,
  PUZZLE_FLAG_ID,
  WORLD_OWNER,
  createInitialTechnicalState,
} from '../greybox/greyboxLogic';
import { PayloadIntegrity } from '../persistence/payloadIntegrity';
import { GameStateStore } from '../state/gameStateStore';
import {
  StateTransaction,
  TransactionChange,
  TransactionResultCode,
} from '../state/stateTransaction';
import { FailurePoint, TestExchangeAction } from '../state/testExchangeAction';

describe('StateTransaction & TestExchangeAction', () => {
  let store: GameStateStore;
  let tx: StateTransaction;
  let committedEvents: TransactionChange[][];

  const currentHash = (): string =>
    new PayloadIntegrity().calculateChecksum(
      store.getStateSnapshot().toFlatDict() as unknown as Record<string, unknown>,
    );

  beforeEach(() => {
    store = new GameStateStore();
    const initial = createInitialTechnicalState();
    initial.inventories[WORLD_OWNER] = [];
    initial.inventories[CHARACTER_A_ID] = [ITEM_ID];
    store.replaceWithCandidate(initial);

    tx = new StateTransaction(store);
    committedEvents = [];
    tx.onTransactionCommitted((changes) => committedEvents.push(changes));
  });

  it('confirma transferencia y flag atómicamente y emite un solo evento', () => {
    const res = tx.execute(new TestExchangeAction(FailurePoint.NONE, CHARACTER_A_ID).apply);
    expect(res.success).toBe(true);
    expect(res.code).toBe(TransactionResultCode.OK);
    expect(committedEvents).toHaveLength(1);

    const snap = store.getStateSnapshot();
    expect(snap.inventories[CHARACTER_A_ID]).toEqual([]);
    expect(snap.inventories[NPC_OWNER]).toEqual([ITEM_ID]);
    expect(snap.flags[PUZZLE_FLAG_ID]).toBe(true);
  });

  it.each([
    FailurePoint.BEFORE_CHANGES,
    FailurePoint.AFTER_INVENTORY,
    FailurePoint.AFTER_FLAG,
  ])('preserva el hash SHA-256 intacto ante fallo inyectado (%s)', (fp) => {
    const before = currentHash();
    const res = tx.execute(new TestExchangeAction(fp, CHARACTER_A_ID).apply);
    expect(res.success).toBe(false);
    expect(res.code).toBe(TransactionResultCode.ACTION_REJECTED);
    expect(currentHash()).toBe(before);
    expect(committedEvents).toHaveLength(0);
  });

  it('oculta cambios candidatos antes de commit y rechaza transacciones anidadas', () => {
    const before = currentHash();
    let observedHashDuringAction = '';
    let nestedCode: TransactionResultCode | null = null;

    tx.execute((candidate) => {
      candidate.flags[PUZZLE_FLAG_ID] = true;
      observedHashDuringAction = currentHash();
      nestedCode = tx.execute(new TestExchangeAction(FailurePoint.NONE, CHARACTER_A_ID).apply).code;
      return { success: false, changes: [] };
    });

    expect(observedHashDuringAction).toBe(before);
    expect(nestedCode).toBe(TransactionResultCode.TRANSACTION_IN_PROGRESS);
    expect(currentHash()).toBe(before);
    expect(committedEvents).toHaveLength(0);
  });

  it('rechaza repetir el intercambio una vez resuelto', () => {
    expect(tx.execute(new TestExchangeAction(FailurePoint.NONE, CHARACTER_A_ID).apply).success).toBe(
      true,
    );
    const before = currentHash();
    const second = tx.execute(new TestExchangeAction(FailurePoint.NONE, CHARACTER_A_ID).apply);
    expect(second.success).toBe(false);
    expect(currentHash()).toBe(before);
  });
});
