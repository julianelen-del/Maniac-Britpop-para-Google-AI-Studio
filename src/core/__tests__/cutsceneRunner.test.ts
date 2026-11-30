import { describe, expect, it } from 'vitest';
import { CutsceneRunner } from '../engine/cutsceneRunner';
import { TECHNICAL_DEMO_CUTSCENE } from '../engine/greyboxRules';
import {
  CHARACTER_A_ID,
  EVIDENCE_FLAG_ID,
  VAR_INTERACTIONS_COUNT,
  WORLD_ENTITY_EVIDENCE_ID,
  createInitialTechnicalState,
} from '../greybox/greyboxLogic';
import { GameStateStore } from '../state/gameStateStore';
import { StateTransaction } from '../state/stateTransaction';

describe('CutsceneRunner (secuenciador determinista con skip atómico)', () => {
  it('avanza pasos temporalmente y dispara callbacks hasta completar', () => {
    const store = new GameStateStore();
    store.replaceWithCandidate(createInitialTechnicalState());
    const tx = new StateTransaction(store);
    const runner = new CutsceneRunner();

    const cues: string[] = [];
    const lines: string[] = [];
    let completed = false;

    runner.start(TECHNICAL_DEMO_CUTSCENE);
    expect(runner.isActive()).toBe(true);

    runner.advance(1200, {
      tx,
      context: { activeCharacterId: CHARACTER_A_ID },
      onCue: (c) => cues.push(c),
      onLine: (_spk, txt) => lines.push(txt),
      onCompleted: () => {
        completed = true;
      },
    });
    expect(completed).toBe(false);
    expect(runner.isActive()).toBe(true);

    runner.advance(5000, {
      tx,
      context: { activeCharacterId: CHARACTER_A_ID },
      onCue: (c) => cues.push(c),
      onLine: (_spk, txt) => lines.push(txt),
      onCompleted: () => {
        completed = true;
      },
    });

    expect(completed).toBe(true);
    expect(runner.isActive()).toBe(false);
    expect(cues).toEqual(['step', 'unlock']);
    expect(lines.length).toBe(3);
    expect(store.getStateSnapshot().flags[EVIDENCE_FLAG_ID]).toBe(true);
    expect(store.getStateSnapshot().world_entities[WORLD_ENTITY_EVIDENCE_ID]).toBe('examined');
  });

  it('al hacer skip aplica atómicamente los efectos pendientes sin softlock', () => {
    const store = new GameStateStore();
    store.replaceWithCandidate(createInitialTechnicalState());
    const tx = new StateTransaction(store);
    const runner = new CutsceneRunner();

    let skippedFlag = false;
    runner.start(TECHNICAL_DEMO_CUTSCENE);
    runner.advance(100, { tx });

    const skipped = runner.skip({
      tx,
      context: { activeCharacterId: CHARACTER_A_ID },
      onCompleted: (_id, wasSkipped) => {
        skippedFlag = wasSkipped;
      },
    });

    expect(skipped).toBe(true);
    expect(skippedFlag).toBe(true);
    expect(runner.isActive()).toBe(false);
    const snap = store.getStateSnapshot();
    expect(snap.flags[EVIDENCE_FLAG_ID]).toBe(true);
    expect(snap.world_entities[WORLD_ENTITY_EVIDENCE_ID]).toBe('examined');
    expect(snap.variables[VAR_INTERACTIONS_COUNT]).toBe(1);
  });
});
