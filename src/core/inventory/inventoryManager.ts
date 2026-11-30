import { GameStateData } from '../data/gameStateData';
import { GameStateStore, ReplaceResult } from '../state/gameStateStore';

export enum InventoryResultCode {
  OK = 'OK',
  UNKNOWN_ITEM = 'UNKNOWN_ITEM',
  UNKNOWN_OWNER = 'UNKNOWN_OWNER',
  ITEM_NOT_OWNED = 'ITEM_NOT_OWNED',
  ITEM_ALREADY_REGISTERED = 'ITEM_ALREADY_REGISTERED',
  SAME_OWNER = 'SAME_OWNER',
  INVALID_STATE = 'INVALID_STATE',
}

export class InventoryManager {
  private readonly _store: GameStateStore;
  private readonly _knownItems = new Set<string>();
  private readonly _knownOwners = new Set<string>();

  constructor(store: GameStateStore) {
    this._store = store;
  }

  configure(knownItems: string[], knownOwners: string[]): void {
    this._knownItems.clear();
    this._knownOwners.clear();
    for (const itemId of knownItems) {
      this._knownItems.add(itemId);
    }
    for (const ownerId of knownOwners) {
      this._knownOwners.add(ownerId);
    }
  }

  getInventory(ownerId: string): string[] {
    if (!this._knownOwners.has(ownerId)) {
      return [];
    }
    const snapshot = this._store.getStateSnapshot();
    if (!(ownerId in snapshot.inventories)) {
      return [];
    }
    return [...snapshot.inventories[ownerId]];
  }

  hasItem(ownerId: string, itemId: string): boolean {
    if (!this._knownOwners.has(ownerId) || !this._knownItems.has(itemId)) {
      return false;
    }
    return this.getInventory(ownerId).includes(itemId);
  }

  registerItem(ownerId: string, itemId: string): InventoryResultCode {
    if (!this._knownOwnerAndItem(ownerId, itemId)) {
      return !this._knownOwners.has(ownerId)
        ? InventoryResultCode.UNKNOWN_OWNER
        : InventoryResultCode.UNKNOWN_ITEM;
    }

    const snapshot = this._store.getStateSnapshot();
    if (this._findOwner(snapshot, itemId) !== '') {
      return InventoryResultCode.ITEM_ALREADY_REGISTERED;
    }

    if (!(ownerId in snapshot.inventories)) {
      snapshot.inventories[ownerId] = [];
    }
    snapshot.inventories[ownerId].push(itemId);
    return this._commit(snapshot) ? InventoryResultCode.OK : InventoryResultCode.INVALID_STATE;
  }

  transferItem(itemId: string, fromOwner: string, toOwner: string): InventoryResultCode {
    if (!this._knownItems.has(itemId)) {
      return InventoryResultCode.UNKNOWN_ITEM;
    }
    if (!this._knownOwners.has(fromOwner) || !this._knownOwners.has(toOwner)) {
      return InventoryResultCode.UNKNOWN_OWNER;
    }
    if (fromOwner === toOwner) {
      return InventoryResultCode.SAME_OWNER;
    }

    const snapshot = this._store.getStateSnapshot();
    if (!(fromOwner in snapshot.inventories) || !snapshot.inventories[fromOwner].includes(itemId)) {
      return InventoryResultCode.ITEM_NOT_OWNED;
    }
    if (this._findOwner(snapshot, itemId) !== fromOwner) {
      return InventoryResultCode.INVALID_STATE;
    }
    if (!(toOwner in snapshot.inventories)) {
      snapshot.inventories[toOwner] = [];
    }

    const idx = snapshot.inventories[fromOwner].indexOf(itemId);
    snapshot.inventories[fromOwner].splice(idx, 1);
    snapshot.inventories[toOwner].push(itemId);

    return this._commit(snapshot) ? InventoryResultCode.OK : InventoryResultCode.INVALID_STATE;
  }

  validateInventoryState(state: GameStateData): boolean {
    const seen = new Map<string, string>();
    for (const ownerId of Object.keys(state.inventories)) {
      if (!this._knownOwners.has(ownerId)) {
        return false;
      }
      const items = state.inventories[ownerId];
      if (!Array.isArray(items)) {
        return false;
      }
      for (const itemId of items) {
        if (typeof itemId !== 'string' || !this._knownItems.has(itemId) || seen.has(itemId)) {
          return false;
        }
        seen.set(itemId, ownerId);
      }
    }
    return true;
  }

  private _knownOwnerAndItem(ownerId: string, itemId: string): boolean {
    return this._knownOwners.has(ownerId) && this._knownItems.has(itemId);
  }

  private _findOwner(state: GameStateData, itemId: string): string {
    for (const ownerId of Object.keys(state.inventories)) {
      if (state.inventories[ownerId].includes(itemId)) {
        return ownerId;
      }
    }
    return '';
  }

  private _commit(candidate: GameStateData): boolean {
    if (!this.validateInventoryState(candidate)) {
      return false;
    }
    return this._store.replaceWithCandidate(candidate) === ReplaceResult.OK;
  }
}
