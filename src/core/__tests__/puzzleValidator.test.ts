import { describe, expect, it } from 'vitest';
import {
  auditWorldSolvability,
  buildCurrentGreyboxBlueprint,
} from '../engine/puzzleValidator';
import { ROOM_A_ID, ROOM_C_ID } from '../greybox/greyboxLogic';
import { EXPECTED_TEAM_COMBINATIONS } from '../party/partyManager';

describe('PuzzleValidator (auditoría de solvabilidad 20/20 y detección de softlocks)', () => {
  it('verifica que las 20 combinaciones de equipo 3/6 resuelven el blueprint actual', () => {
    const report = auditWorldSolvability(buildCurrentGreyboxBlueprint());
    expect(report.valid).toBe(true);
    expect(report.itemConservationOk).toBe(true);
    expect(report.roomGraphOk).toBe(true);
    expect(report.totalTeamsTested).toBe(EXPECTED_TEAM_COMBINATIONS);
    expect(report.solvableTeamsCount).toBe(EXPECTED_TEAM_COMBINATIONS);
    expect(report.unsolvableTeams).toHaveLength(0);
  });

  it('detecta equipos bloqueados si un puzle exige un trait exclusivo inalcanzable para ciertas combinaciones', () => {
    const brokenBlueprint = buildCurrentGreyboxBlueprint();
    brokenBlueprint.puzzles.push({
      id: 'exclusive_trait_gate',
      requiredRoom: ROOM_A_ID,
      condition: { type: 'party_has_trait', trait: 'trait_stealth' },
      effects: [{ type: 'set_flag', flagId: 'secret_end', value: true }],
    });
    brokenBlueprint.goalCondition = {
      type: 'and',
      conditions: [
        brokenBlueprint.goalCondition,
        { type: 'flag_equals', flagId: 'secret_end', value: true },
        { type: 'room_visited', roomId: ROOM_C_ID },
      ],
    };

    const report = auditWorldSolvability(brokenBlueprint);
    expect(report.valid).toBe(false);
    // Solo 2 de 6 protagonistas tienen trait_stealth (C y F), por lo que C(4,3)=4 equipos quedan bloqueados
    expect(report.unsolvableTeams).toHaveLength(4);
    expect(report.solvableTeamsCount).toBe(16);
  });
});
