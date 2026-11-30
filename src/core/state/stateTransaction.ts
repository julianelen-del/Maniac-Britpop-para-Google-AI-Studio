import { GameStateData } from '../data/gameStateData';
import { PayloadIntegrity } from '../persistence/payloadIntegrity';
import { GameStateStore, ReplaceResult } from './gameStateStore';

export enum TransactionResultCode {
  OK = 'OK',
  TRANSACTION_IN_PROGRESS = 'TRANSACTION_IN_PROGRESS',
  ACTION_REJECTED = 'ACTION_REJECTED',
  INVALID_CANDIDATE = 'INVALID_CANDIDATE',
}

export type TransactionChange = Record<string, unknown>;

export interface TransactionActionResult {
  success: boolean;
  changes: TransactionChange[];
}

export interface TransactionResult {
  success: boolean;
  code: TransactionResultCode;
  changes: TransactionChange[];
  before_hash: string;
  after_hash: string;
}

export type TransactionAction = (candidate: GameStateData) => TransactionActionResult;
export type TransactionListener = (changes: TransactionChange[]) => void;

export class StateTransaction {
  private readonly _store: GameStateStore;
  private _isRunning = false;
  private readonly _listeners = new Set<TransactionListener>();

  constructor(store: GameStateStore) {
    this._store = store;
  }

  isRunning(): boolean {
    return this._isRunning;
  }

  onTransactionCommitted(listener: TransactionListener): () => void {
    this._listeners.add(listener);
    return () => {
      this._listeners.delete(listener);
    };
  }

  execute(action: TransactionAction): TransactionResult {
    if (this._isRunning) {
      return this._result(false, TransactionResultCode.TRANSACTION_IN_PROGRESS, []);
    }
    if (typeof action !== 'function') {
      return this._result(false, TransactionResultCode.ACTION_REJECTED, []);
    }

    this._isRunning = true;
    const candidate = this._store.getStateSnapshot();
    const beforeHash = this._checksum(candidate);
    const actionResult = action(candidate);

    if (!this._isValidActionResult(actionResult)) {
      this._isRunning = false;
      return this._result(false, TransactionResultCode.ACTION_REJECTED, []);
    }

    if (!actionResult.success) {
      this._isRunning = false;
      return this._result(false, TransactionResultCode.ACTION_REJECTED, []);
    }

    const validated = GameStateData.fromFlatDict(candidate.toFlatDict());
    if (validated === null) {
      this._isRunning = false;
      return this._result(false, TransactionResultCode.INVALID_CANDIDATE, []);
    }

    const replacementResult = this._store.replaceWithCandidate(validated);
    if (replacementResult !== ReplaceResult.OK) {
      this._isRunning = false;
      return this._result(false, TransactionResultCode.INVALID_CANDIDATE, []);
    }

    const clonedChanges = JSON.parse(JSON.stringify(actionResult.changes)) as TransactionChange[];
    this._isRunning = false;

    for (const listener of this._listeners) {
      listener(JSON.parse(JSON.stringify(clonedChanges)) as TransactionChange[]);
    }

    const afterHash = this._checksum(this._store.getStateSnapshot());
    return {
      success: true,
      code: TransactionResultCode.OK,
      changes: clonedChanges,
      before_hash: beforeHash,
      after_hash: afterHash,
    };
  }

  private _checksum(state: GameStateData): string {
    return new PayloadIntegrity().calculateChecksum(
      state.toFlatDict() as unknown as Record<string, unknown>,
    );
  }

  private _isValidActionResult(value: unknown): value is TransactionActionResult {
    if (typeof value !== 'object' || value === null || Array.isArray(value)) {
      return false;
    }
    const obj = value as Record<string, unknown>;
    if (!('success' in obj) || !('changes' in obj)) {
      return false;
    }
    if (typeof obj.success !== 'boolean' || !Array.isArray(obj.changes)) {
      return false;
    }
    for (const change of obj.changes) {
      if (typeof change !== 'object' || change === null || Array.isArray(change)) {
        return false;
      }
    }
    return true;
  }

  private _result(
    success: boolean,
    code: TransactionResultCode,
    changes: TransactionChange[],
  ): TransactionResult {
    return {
      success,
      code,
      changes: JSON.parse(JSON.stringify(changes)) as TransactionChange[],
      before_hash: '',
      after_hash: '',
    };
  }
}
