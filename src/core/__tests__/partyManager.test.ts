import { describe, expect, it } from 'vitest';
import { getNpcDialogue } from '../dialogue/dialogueEngine';
import {
  ALL_CHARACTER_IDS,
  CHARACTER_A_ID,
  CHARACTER_B_ID,
  CHARACTER_C_ID,
  ITEM_ID,
  WORLD_OWNER,
} from '../greybox/greyboxLogic';
import {
  EXPECTED_TEAM_COMBINATIONS,
  PROTAGONIST_ROSTER,
  REQUIRED_PARTY_SIZE,
  REQUIRED_ROSTER_SIZE,
  createPartyTechnicalState,
  generateAllTeamCombinations,
  validatePartySelection,
} from '../party/partyManager';
import { GameStateData } from '../data/gameStateData';
import { PayloadIntegrity } from '../persistence/payloadIntegrity';

describe('PartyManager (ADR-0003: 6 disponibles, 3 por partida, 20 combinaciones)', () => {
  it('registra exactamente 6 protagonistas y genera 20 combinaciones únicas de 3', () => {
    expect(PROTAGONIST_ROSTER).toHaveLength(REQUIRED_ROSTER_SIZE);
    expect(ALL_CHARACTER_IDS).toHaveLength(REQUIRED_ROSTER_SIZE);

    const combos = generateAllTeamCombinations();
    expect(combos).toHaveLength(EXPECTED_TEAM_COMBINATIONS);

    const uniqueKeys = new Set(combos.map((team) => [...team].sort().join('|')));
    expect(uniqueKeys.size).toBe(EXPECTED_TEAM_COMBINATIONS);
  });

  it('rechaza equipos de tamaño distinto a 3, duplicados o IDs desconocidos', () => {
    expect(validatePartySelection([CHARACTER_A_ID, CHARACTER_B_ID]).valid).toBe(false);
    expect(
      validatePartySelection([CHARACTER_A_ID, CHARACTER_B_ID, CHARACTER_B_ID]).valid,
    ).toBe(false);
    expect(
      validatePartySelection([CHARACTER_A_ID, CHARACTER_B_ID, 'unknown_char']).valid,
    ).toBe(false);
    expect(createPartyTechnicalState([CHARACTER_A_ID, CHARACTER_B_ID])).toBeNull();
  });

  it('las 20 combinaciones posibles producen estados GameStateData y SHA-256 válidos', () => {
    const combos = generateAllTeamCombinations();
    const integrity = new PayloadIntegrity();

    for (const team of combos) {
      const state = createPartyTechnicalState(team);
      expect(state).not.toBeNull();
      expect(state!.selected_character_ids).toHaveLength(REQUIRED_PARTY_SIZE);
      expect(team).toContain(state!.active_character_id);

      const roundtrip = GameStateData.fromFlatDict(state!.toFlatDict());
      expect(roundtrip).not.toBeNull();
      expect(roundtrip!.toFlatDict()).toEqual(state!.toFlatDict());

      const env = integrity.createEnvelope(
        state!.toFlatDict() as unknown as Record<string, unknown>,
      );
      expect(integrity.verifyEnvelope(env)).toBe(true);
    }
  });

  it('soporta diálogo condicional de entrega para cualquiera de los 6 protagonistas', () => {
    const state = createPartyTechnicalState([CHARACTER_A_ID, CHARACTER_B_ID, CHARACTER_C_ID])!;
    state.inventories[WORLD_OWNER] = [];
    state.inventories[CHARACTER_C_ID] = [ITEM_ID];

    const node = getNpcDialogue(state, CHARACTER_C_ID);
    expect(node.branchId).toBe('ready_char_c');
    expect(node.options.some((o) => o.action === 'deliver_item_test_1')).toBe(true);
  });
});
