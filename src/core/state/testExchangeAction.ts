import { GameStateData } from '../data/gameStateData';
import {
  ACCESS_FLAG_ID,
  PUZZLE_FLAG_ID,
  WORLD_ENTITY_GATE_ID,
} from '../greybox/greyboxLogic';
import { TransactionActionResult } from './stateTransaction';

export enum FailurePoint {
  NONE = 'NONE',
  BEFORE_CHANGES = 'BEFORE_CHANGES',
  AFTER_INVENTORY = 'AFTER_INVENTORY',
  AFTER_FLAG = 'AFTER_FLAG',
}

export class TestExchangeAction {
  static readonly ITEM_ID = 'item_test_1';
  static readonly DEFAULT_FROM_OWNER = 'character_test_a';
  static readonly TO_OWNER = 'npc_test';
  static readonly FLAG_ID = PUZZLE_FLAG_ID;
  static readonly ACCESS_FLAG_ID = ACCESS_FLAG_ID;

  failurePoint: FailurePoint;
  fromOwner: string;

  constructor(
    injectedFailure: FailurePoint = FailurePoint.NONE,
    fromOwner: string = TestExchangeAction.DEFAULT_FROM_OWNER,
  ) {
    this.failurePoint = injectedFailure;
    this.fromOwner = fromOwner;
  }

  apply = (candidate: GameStateData): TransactionActionResult => {
    if (this.failurePoint === FailurePoint.BEFORE_CHANGES) {
      return this._failure();
    }
    if (!(this.fromOwner in candidate.inventories)) {
      return this._failure();
    }
    if (!candidate.inventories[this.fromOwner].includes(TestExchangeAction.ITEM_ID)) {
      return this._failure();
    }
    if (candidate.flags[TestExchangeAction.FLAG_ID] === true) {
      return this._failure();
    }

    const source = candidate.inventories[this.fromOwner];
    const idx = source.indexOf(TestExchangeAction.ITEM_ID);
    source.splice(idx, 1);

    if (!(TestExchangeAction.TO_OWNER in candidate.inventories)) {
      candidate.inventories[TestExchangeAction.TO_OWNER] = [];
    }
    candidate.inventories[TestExchangeAction.TO_OWNER].push(TestExchangeAction.ITEM_ID);

    if (this.failurePoint === FailurePoint.AFTER_INVENTORY) {
      return this._failure();
    }

    candidate.flags[TestExchangeAction.FLAG_ID] = true;
    candidate.flags[TestExchangeAction.ACCESS_FLAG_ID] = true;
    candidate.world_entities[WORLD_ENTITY_GATE_ID] = 'unlocked';

    if (this.failurePoint === FailurePoint.AFTER_FLAG) {
      return this._failure();
    }

    return {
      success: true,
      changes: [
        {
          type: 'inventory_transfer',
          item_id: TestExchangeAction.ITEM_ID,
          from_owner: this.fromOwner,
          to_owner: TestExchangeAction.TO_OWNER,
        },
        {
          type: 'flag_changed',
          flag_id: TestExchangeAction.FLAG_ID,
          value: true,
        },
        {
          type: 'flag_changed',
          flag_id: TestExchangeAction.ACCESS_FLAG_ID,
          value: true,
        },
        {
          type: 'world_entity_changed',
          entity_id: WORLD_ENTITY_GATE_ID,
          state: 'unlocked',
        },
      ],
    };
  };

  private _failure(): TransactionActionResult {
    return { success: false, changes: [] };
  }
}
