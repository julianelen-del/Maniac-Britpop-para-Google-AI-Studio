import { beforeEach, describe, expect, it } from 'vitest';
import { GameStateData } from '../data/gameStateData';
import { CHARACTER_A_ID, createInitialTechnicalState } from '../greybox/greyboxLogic';
import { GameStateStore, ReplaceResult } from '../state/gameStateStore';

describe('GameStateStore', () => {
  let store: GameStateStore;

  beforeEach(() => {
    store = new GameStateStore();
  });

  it('rechaza candidatos nulos o inválidos conservando el estado previo', () => {
    const initial = createInitialTechnicalState();
    expect(store.replaceWithCandidate(initial)).toBe(ReplaceResult.OK);
    expect(store.replaceWithCandidate(null)).toBe(ReplaceResult.INVALID_STATE);

    const bad = new GameStateData();
    (bad as unknown as Record<string, unknown>).save_format_version = 'corrupt';
    expect(store.replaceWithCandidate(bad)).toBe(ReplaceResult.INVALID_STATE);
    expect(store.getStateSnapshot().active_character_id).toBe(CHARACTER_A_ID);
  });

  it('aísla snapshots retornados y candidatos recibidos de mutaciones posteriores', () => {
    const candidate = createInitialTechnicalState();
    expect(store.replaceWithCandidate(candidate)).toBe(ReplaceResult.OK);

    candidate.flags.puzzle_test_exchange_solved = true;
    const snap = store.getStateSnapshot();
    expect(snap.flags.puzzle_test_exchange_solved).toBe(false);

    snap.active_character_id = 'mutated_outside';
    snap.inventories[CHARACTER_A_ID].push('tampered');
    expect(store.getStateSnapshot().active_character_id).toBe(CHARACTER_A_ID);
    expect(store.getStateSnapshot().inventories[CHARACTER_A_ID]).toEqual([]);
  });
});
