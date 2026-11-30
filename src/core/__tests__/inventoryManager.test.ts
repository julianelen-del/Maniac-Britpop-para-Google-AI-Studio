import { beforeEach, describe, expect, it } from 'vitest';
import {
  CHARACTER_A_ID,
  CHARACTER_B_ID,
  ITEM_ID,
  NPC_OWNER,
  WORLD_OWNER,
} from '../greybox/greyboxLogic';
import { InventoryManager, InventoryResultCode } from '../inventory/inventoryManager';
import { GameStateStore } from '../state/gameStateStore';

describe('InventoryManager', () => {
  let store: GameStateStore;
  let inventory: InventoryManager;

  beforeEach(() => {
    store = new GameStateStore();
    inventory = new InventoryManager(store);
    inventory.configure([ITEM_ID], [CHARACTER_A_ID, CHARACTER_B_ID, WORLD_OWNER, NPC_OWNER]);
  });

  it('garantiza unicidad del objeto y rechaza duplicados', () => {
    expect(inventory.registerItem(WORLD_OWNER, ITEM_ID)).toBe(InventoryResultCode.OK);
    expect(inventory.registerItem(CHARACTER_A_ID, ITEM_ID)).toBe(
      InventoryResultCode.ITEM_ALREADY_REGISTERED,
    );
    expect(inventory.hasItem(WORLD_OWNER, ITEM_ID)).toBe(true);
    expect(inventory.hasItem(CHARACTER_A_ID, ITEM_ID)).toBe(false);
  });

  it('transfiere el objeto de forma idempotente y rechaza doble transferencia', () => {
    expect(inventory.registerItem(WORLD_OWNER, ITEM_ID)).toBe(InventoryResultCode.OK);
    expect(inventory.transferItem(ITEM_ID, WORLD_OWNER, CHARACTER_A_ID)).toBe(
      InventoryResultCode.OK,
    );
    expect(inventory.transferItem(ITEM_ID, WORLD_OWNER, CHARACTER_A_ID)).toBe(
      InventoryResultCode.ITEM_NOT_OWNED,
    );
    expect(inventory.getInventory(CHARACTER_A_ID)).toEqual([ITEM_ID]);
    expect(inventory.getInventory(WORLD_OWNER)).toEqual([]);
  });

  it('rechaza ítems desconocidos, propietarios desconocidos y mismo propietario', () => {
    expect(inventory.registerItem('unknown_owner', ITEM_ID)).toBe(
      InventoryResultCode.UNKNOWN_OWNER,
    );
    expect(inventory.registerItem(WORLD_OWNER, 'unknown_item')).toBe(
      InventoryResultCode.UNKNOWN_ITEM,
    );
    expect(inventory.registerItem(WORLD_OWNER, ITEM_ID)).toBe(InventoryResultCode.OK);
    expect(inventory.transferItem(ITEM_ID, WORLD_OWNER, WORLD_OWNER)).toBe(
      InventoryResultCode.SAME_OWNER,
    );
  });
});
