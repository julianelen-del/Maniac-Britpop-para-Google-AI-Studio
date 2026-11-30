import { GameStateData } from '../data/gameStateData';

export enum ReplaceResult {
  OK = 'OK',
  INVALID_STATE = 'INVALID_STATE',
}

export class GameStateStore {
  private _state: GameStateData = new GameStateData();

  createNewState(): void {
    this._state = new GameStateData();
  }

  getStateSnapshot(): GameStateData {
    return this._state.deepCopy();
  }

  replaceWithCandidate(candidate: GameStateData | null): ReplaceResult {
    if (candidate === null) {
      return ReplaceResult.INVALID_STATE;
    }

    const flatCandidate = candidate.toFlatDict();
    const validatedCopy = GameStateData.fromFlatDict(flatCandidate);
    if (validatedCopy === null) {
      return ReplaceResult.INVALID_STATE;
    }

    this._state = validatedCopy;
    return ReplaceResult.OK;
  }
}

export const gameState = new GameStateStore();
