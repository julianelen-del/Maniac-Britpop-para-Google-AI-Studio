import { describe, expect, it } from 'vitest';
import {
  ReversibleFateSystem,
  getActivePartyMembers,
  getCharacterStatus,
  isWholePartyIncapacitated,
} from '../engine/fateEngine';
import {
  CHARACTER_A_ID,
  CHARACTER_B_ID,
  ROOM_A_ID,
  ROOM_B_ID,
  createInitialTechnicalState,
} from '../greybox/greyboxLogic';
import { GameStateStore } from '../state/gameStateStore';
import { StateTransaction } from '../state/stateTransaction';

describe('ReversibleFateSystem (muerte reversible, rescate y rebobinado seguro)', () => {
  it('incapacita al personaje activo, captura checkpoint previo y cede control al siguiente activo', () => {
    const store = new GameStateStore();
    store.replaceWithCandidate(createInitialTechnicalState());
    const tx = new StateTransaction(store);
    const fate = new ReversibleFateSystem();

    const res = fate.incapacitateCharacter(store, tx, CHARACTER_A_ID, 'hazard_test_a');
    expect(res.success).toBe(true);
    expect(res.switchedToCharId).toBe(CHARACTER_B_ID);
    expect(res.allPartyIncapacitated).toBe(false);
    expect(res.checkpointAvailable).toBe(true);

    const snap = store.getStateSnapshot();
    expect(getCharacterStatus(snap, CHARACTER_A_ID)).toBe('incapacitated');
    expect(snap.active_character_id).toBe(CHARACTER_B_ID);
    expect(getActivePartyMembers(snap)).toEqual([CHARACTER_B_ID]);
  });

  it('permite reanimar a un compañero solo cuando el rescatista está activo y en la misma habitación', () => {
    const store = new GameStateStore();
    store.replaceWithCandidate(createInitialTechnicalState());
    const tx = new StateTransaction(store);
    const fate = new ReversibleFateSystem();

    fate.incapacitateCharacter(store, tx, CHARACTER_A_ID, 'hazard_test_a');

    // B en room_grey_b no puede reanimar a A en room_grey_a
    expect(fate.reviveCharacter(tx, CHARACTER_A_ID, CHARACTER_B_ID)).toBe(false);

    // B se mueve a room_grey_a y reanima a A
    tx.execute((c) => {
      c.character_rooms[CHARACTER_B_ID] = ROOM_A_ID;
      return { success: true, changes: [] };
    });

    expect(fate.reviveCharacter(tx, CHARACTER_A_ID, CHARACTER_B_ID)).toBe(true);
    expect(getCharacterStatus(store.getStateSnapshot(), CHARACTER_A_ID)).toBe('active');
  });

  it('detecta caída total del equipo y rebobina limpiamente al último checkpoint SHA-256 previo', () => {
    const store = new GameStateStore();
    store.replaceWithCandidate(createInitialTechnicalState());
    const tx = new StateTransaction(store);
    const fate = new ReversibleFateSystem();

    fate.incapacitateCharacter(store, tx, CHARACTER_A_ID, 'hazard_1');
    const totalKo = fate.incapacitateCharacter(store, tx, CHARACTER_B_ID, 'hazard_2');

    expect(totalKo.allPartyIncapacitated).toBe(true);
    expect(isWholePartyIncapacitated(store.getStateSnapshot())).toBe(true);

    // Rebobinar restaura el checkpoint inmediatamente anterior a hazard_2 (B vuelve activo en room_grey_b)
    const rewound1 = fate.rewindToLatestCheckpoint(store);
    expect(rewound1.success).toBe(true);
    expect(getCharacterStatus(store.getStateSnapshot(), CHARACTER_B_ID)).toBe('active');
    expect(store.getStateSnapshot().character_rooms[CHARACTER_B_ID]).toBe(ROOM_B_ID);
    expect(isWholePartyIncapacitated(store.getStateSnapshot())).toBe(false);

    // Segundo rebobinado restaura antes de hazard_1 (ambos activos)
    const rewound2 = fate.rewindToLatestCheckpoint(store);
    expect(rewound2.success).toBe(true);
    expect(getActivePartyMembers(store.getStateSnapshot())).toEqual([CHARACTER_A_ID, CHARACTER_B_ID]);
  });
});
