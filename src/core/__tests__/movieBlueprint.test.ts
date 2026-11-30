import { describe, expect, it } from 'vitest';
import { ACT_ONE_PLAYABLE_BLUEPRINT, PROLOGUE_TO_ACT1_CUTSCENE } from '../campaign/actOnePlayable';
import {
  CAMPAIGN_HOTSPOTS,
  CAMPAIGN_NPCS,
  CAMPAIGN_PICKUPS,
  CAMPAIGN_ROOM_LABELS,
  CampaignActIndex,
  ENDING_STORY_CARDS,
  applyActTransitionToCandidate,
  attemptCampaignPuzzle,
  createMovieCampaignState,
  evaluateCampaignEnding,
  getCampaignActBadge,
  getCampaignCompanionBanter,
  getCampaignNpcDialogue,
  getCampaignRoomLabel,
  getLocalizedDoorLabel,
  getLocalizedEndingCard,
  getLocalizedHotspot,
  getLocalizedNpc,
  getLocalizedPickup,
  getRoomDynamicVisuals,
  getTraitBadgeLabel,
  isDoorAllowedInAct,
} from '../campaign/fullMovieCampaign';
import { DOOR_LABELS_EN, PROTAGONIST_BIOS_EN } from '../i18n/britpopLocale';
import { PUZZLE_MESSAGES_EN, localizeCutscene } from '../i18n/campaignLocaleEn';
import {
  MOVIE_CUTSCENES,
  MOVIE_CUTSCENE_TRIGGERS,
  MOVIE_ENDINGS,
  MOVIE_ERAS,
  MOVIE_FLAGS,
  MOVIE_HAZARDS,
  MOVIE_ITEMS,
  MOVIE_NPCS,
  MOVIE_ROOMS,
  MOVIE_ROOM_IDS,
  MOVIE_WORLD_BLUEPRINT,
  createMovieInitialState,
} from '../creative/movieScriptBlueprint';
import { CutsceneRunner } from '../engine/cutsceneRunner';
import { evaluateEndings } from '../engine/endingEngine';
import { ReversibleFateSystem, getCharacterStatus } from '../engine/fateEngine';
import { auditWorldSolvability } from '../engine/puzzleValidator';
import { evaluateWorldTriggers } from '../engine/triggerEngine';
import {
  CHARACTER_A_ID,
  CHARACTER_B_ID,
  CHARACTER_C_ID,
  CHARACTER_D_ID,
  CHARACTER_E_ID,
  CHARACTER_F_ID,
} from '../greybox/greyboxLogic';
import { EXPECTED_TEAM_COMBINATIONS, PROTAGONIST_ROSTER, TraitId } from '../party/partyManager';
import { GameStateStore } from '../state/gameStateStore';
import { StateTransaction } from '../state/stateTransaction';

describe('Britpop Mansion Full Movie Story & Puzzle Blueprint', () => {
  it('defines 15 connected rooms, 6 protagonists, 9 human NPCs, 4 eras, and 5 endings', () => {
    expect(MOVIE_ROOM_IDS).toHaveLength(15);
    expect(Object.keys(MOVIE_ROOMS)).toHaveLength(15);
    expect(PROTAGONIST_ROSTER).toHaveLength(6);
    expect(MOVIE_NPCS).toHaveLength(9);
    expect(PROTAGONIST_ROSTER.length + MOVIE_NPCS.length).toBe(15);
    expect(Object.keys(MOVIE_ERAS)).toHaveLength(4);
    expect(MOVIE_ENDINGS).toHaveLength(5);
    expect(MOVIE_HAZARDS).toHaveLength(3);
  });

  it('guarantees 20/20 party combinations can solve the entire 3-act + epilogue movie blueprint', () => {
    const report = auditWorldSolvability(MOVIE_WORLD_BLUEPRINT);
    expect(report.errors).toEqual([]);
    expect(report.roomGraphOk).toBe(true);
    expect(report.itemConservationOk).toBe(true);
    expect(report.totalTeamsTested).toBe(EXPECTED_TEAM_COMBINATIONS);
    expect(report.solvableTeamsCount).toBe(EXPECTED_TEAM_COMBINATIONS);
    expect(report.valid).toBe(true);
  });

  it('contains zero real-time playtime clock fields in initial movie state', () => {
    const state = createMovieInitialState([CHARACTER_A_ID, CHARACTER_B_ID, CHARACTER_D_ID])!;
    expect(state).not.toBeNull();
    expect('play_time_seconds' in state).toBe(false);
    expect(Object.keys(state.variables)).toEqual(['interactions_count']);
  });

  it('keeps strict anti-anachronism boundaries across 1994, 1995, and 1997 eras', () => {
    const act1 = MOVIE_ERAS['1994-04'];
    const act2 = MOVIE_ERAS['1995-08'];
    const act3 = MOVIE_ERAS['1997-09'];

    expect(act1.allowedCulturalRefs.join(' ')).toContain('Parklife');
    expect(act1.allowedCulturalRefs.join(' ')).toContain('Trainspotting (novela de Irvine Welsh, 1993)');
    expect(act1.forbiddenAnachronisms).toContain('Definitely Maybe');
    expect(act1.forbiddenAnachronisms).toContain('Common People');
    expect(act1.forbiddenAnachronisms).toContain('Trainspotting film (1996)');

    expect(act2.allowedCulturalRefs.join(' ')).toContain('Country House vs Roll With It');
    expect(act2.allowedCulturalRefs.join(' ')).toContain('Alta Fidelidad');
    expect(act2.forbiddenAnachronisms).toContain('Morning Glory');
    expect(act2.forbiddenAnachronisms).toContain('Be Here Now');
    expect(act2.forbiddenAnachronisms).toContain('Knebworth 96');
    expect(act2.forbiddenAnachronisms).toContain('Trainspotting film (1996)');

    expect(act3.allowedCulturalRefs.join(' ')).toContain('Be Here Now');
    expect(act3.allowedCulturalRefs.join(' ')).toContain('The Beach');
    expect(act3.forbiddenAnachronisms).toContain('Oasis Live 25');
  });

  it('triggers and plays all 4 Maniac Mansion parallel cutscenes cleanly', () => {
    const state = createMovieInitialState([CHARACTER_C_ID, CHARACTER_E_ID, CHARACTER_F_ID])!;
    state.flags[MOVIE_FLAGS.act1SimonMysterySolved] = true;
    state.flags[MOVIE_FLAGS.act2StudioUnlocked] = true;
    state.flags[MOVIE_FLAGS.act2GlastoPhotosDeveloped] = true;
    state.flags[MOVIE_FLAGS.act3SideBPlayedTogether] = true;

    const store = new GameStateStore();
    store.replaceWithCandidate(state);
    const tx = new StateTransaction(store);
    const res = evaluateWorldTriggers(store, tx, MOVIE_CUTSCENE_TRIGGERS);
    expect(res.firedTriggerIds).toEqual([
      'trg_mm_1994_pacto',
      'trg_mm_1995_malentendido',
      'trg_mm_1995_carrete',
      'trg_mm_1997_despedida',
    ]);

    const runner = new CutsceneRunner();
    for (const def of MOVIE_CUTSCENES) {
      runner.start(def);
      expect(runner.isActive()).toBe(true);
      const completed = runner.skip({ tx });
      expect(completed).toBe(true);
      expect(runner.isActive()).toBe(false);
    }
  });

  it('evaluates each of the 5 multi-ending branches deterministically', () => {
    const base = createMovieInitialState([CHARACTER_A_ID, CHARACTER_B_ID, CHARACTER_E_ID])!;
    base.flags[MOVIE_FLAGS.epilogue2024Returned] = true;

    const s1 = structuredClone(base);
    s1.flags[MOVIE_FLAGS.act3SideBPlayedTogether] = true;
    s1.flags[MOVIE_FLAGS.act2GlastoPhotosDeveloped] = true;
    s1.flags[MOVIE_FLAGS.act2GalleyStopped] = true;
    expect(evaluateEndings(s1, MOVIE_ENDINGS).ending?.id).toBe('ending_there_is_a_light');

    const s2 = structuredClone(base);
    s2.flags[MOVIE_FLAGS.act2DamianFairDeal] = true;
    s2.flags[MOVIE_FLAGS.act3BarneyWakeHonored] = true;
    expect(evaluateEndings(s2, MOVIE_ENDINGS).ending?.id).toBe('ending_common_people');

    const s3 = structuredClone(base);
    s3.flags[MOVIE_FLAGS.act3BarneyWakeHonored] = true;
    s3.flags[MOVIE_FLAGS.act2GalleyPublishedCynical] = true;
    expect(evaluateEndings(s3, MOVIE_ENDINGS).ending?.id).toBe('ending_end_of_a_century');

    const s4 = structuredClone(base);
    s4.flags[MOVIE_FLAGS.act2GalleyStopped] = true;
    s4.flags[MOVIE_FLAGS.act2GlastoPhotosDeveloped] = true;
    expect(evaluateEndings(s4, MOVIE_ENDINGS).ending?.id).toBe('ending_for_tomorrow');

    const s5 = structuredClone(base);
    expect(evaluateEndings(s5, MOVIE_ENDINGS).ending?.id).toBe('ending_stay_young');

    for (const ending of MOVIE_ENDINGS) {
      expect(ENDING_STORY_CARDS[ending.id]).toBeDefined();
    }
  });

  it('guarantees 20/20 party combinations can complete the playable Prólogo 2024 + Acto I 1994 slice', () => {
    const report = auditWorldSolvability(ACT_ONE_PLAYABLE_BLUEPRINT);
    expect(report.errors).toEqual([]);
    expect(report.roomGraphOk).toBe(true);
    expect(report.itemConservationOk).toBe(true);
    expect(report.solvableTeamsCount).toBe(EXPECTED_TEAM_COMBINATIONS);
    expect(report.valid).toBe(true);
  });

  it('runs runtime Acts 0-4 cleanly with era locks, darkroom hazard rescue, Tamsin choice, and epilogue ending', () => {
    const state = createMovieCampaignState([CHARACTER_A_ID, CHARACTER_B_ID, CHARACTER_C_ID], 0);
    expect(CAMPAIGN_PICKUPS).toHaveLength(10);
    expect(CAMPAIGN_NPCS).toHaveLength(8);
    expect(CAMPAIGN_HOTSPOTS.length).toBeGreaterThanOrEqual(16);

    // Act 1 blocks Act 2 Camden Records
    expect(isDoorAllowedInAct('scene_house_porch', 'scene_camden_records', 1, state).allowed).toBe(
      false,
    );
    expect(isDoorAllowedInAct('scene_house_porch', 'scene_house_living', 1, state).allowed).toBe(
      true,
    );

    // Jump to Act 2 and verify darkroom fumes reversible hazard triggers before skylight ventilation
    applyActTransitionToCandidate(state, 2);
    const hazardRes = attemptCampaignPuzzle('puzle_a2_revelar_glastonbury', state, CHARACTER_A_ID);
    expect(hazardRes.outcome.success).toBe(false);
    expect(hazardRes.outcome.triggeredHazardId).toBe('hazard_darkroom_fumes');

    const store = new GameStateStore();
    store.replaceWithCandidate(state);
    const tx = new StateTransaction(store);
    const fate = new ReversibleFateSystem();
    const fateRes = fate.incapacitateCharacter(store, tx, CHARACTER_A_ID, 'hazard_darkroom_fumes');
    expect(fateRes.success).toBe(true);
    expect(fateRes.switchedToCharId).toBe(CHARACTER_B_ID);
    expect(getCharacterStatus(store.getStateSnapshot(), CHARACTER_A_ID)).toBe('incapacitated');
    expect(fate.reviveCharacter(tx, CHARACTER_A_ID, CHARACTER_B_ID)).toBe(true);
    expect(getCharacterStatus(store.getStateSnapshot(), CHARACTER_A_ID)).toBe('active');

    // Tamsin dialogue offers both stop-galley and cynical-publish options
    const tamsinDlg = getCampaignNpcDialogue('npc_tamsin', store.getStateSnapshot(), CHARACTER_A_ID);
    expect(tamsinDlg.options.map((o) => o.action)).toContain('tamsin_stop_galley');
    expect(tamsinDlg.options.map((o) => o.action)).toContain('tamsin_publish_cynical');

    // Transition to Epilogue (Act 4) automatically equips surviving 7" single and solves Epilogue puzzle
    const epState = store.getStateSnapshot();
    applyActTransitionToCandidate(epState, 4);
    expect(epState.inventories[epState.active_character_id]).toContain(MOVIE_ITEMS.rainyDaySevenInch);
    const epRes = attemptCampaignPuzzle('puzle_ep_regreso_2024', epState, CHARACTER_A_ID);
    expect(epRes.outcome.success).toBe(true);
    epState.flags[MOVIE_FLAGS.epilogue2024Returned] = true;
    const endingEval = evaluateCampaignEnding(epState);
    expect(endingEval.reached).toBe(true);
    expect(endingEval.ending).not.toBeNull();
  });

  it('provides complete Castellano (es) and British English (en) parity across rooms, doors, hotspots, items, NPCs, puzzles, cutscenes, and endings', () => {
    const collectedEnStrings: string[] = [];

    for (const act of [0, 1, 2, 3, 4] as CampaignActIndex[]) {
      const badgeEs = getCampaignActBadge(act, 'es');
      const badgeEn = getCampaignActBadge(act, 'en');
      expect(badgeEn.length).toBeGreaterThan(5);
      expect(badgeEn).not.toEqual(badgeEs);
      collectedEnStrings.push(badgeEn);
    }

    for (const roomId of MOVIE_ROOM_IDS) {
      const esLabel = CAMPAIGN_ROOM_LABELS[roomId];
      const enLabel = getCampaignRoomLabel(roomId, 'en');
      expect(enLabel.length).toBeGreaterThan(3);
      expect(enLabel).not.toEqual(esLabel);
      collectedEnStrings.push(enLabel);

      const dynEn = getRoomDynamicVisuals(roomId, 2, 'en');
      expect(dynEn.title.length).toBeGreaterThan(3);
      expect(dynEn.subtitle.length).toBeGreaterThan(5);
      collectedEnStrings.push(dynEn.title, dynEn.subtitle);

      for (const door of MOVIE_ROOMS[roomId].doors) {
        expect(DOOR_LABELS_EN[door.id]).toBeDefined();
        const doorEn = getLocalizedDoorLabel(door, 'en');
        expect(doorEn.length).toBeGreaterThan(3);
        collectedEnStrings.push(doorEn);
      }
    }

    for (const hotspot of CAMPAIGN_HOTSPOTS) {
      const hEn = getLocalizedHotspot(hotspot, 'en');
      expect(hEn.label).not.toEqual(hotspot.label);
      expect(hEn.lookText).not.toEqual(hotspot.lookText);
      expect(hEn.useText).not.toEqual(hotspot.useText);
      collectedEnStrings.push(hEn.label, hEn.lookText, hEn.useText);
    }

    for (const pickup of CAMPAIGN_PICKUPS) {
      const pEn = getLocalizedPickup(pickup, 'en');
      expect(pEn.label).not.toEqual(pickup.label);
      expect(pEn.inspectText).not.toEqual(pickup.inspectText);
      collectedEnStrings.push(pEn.label, pEn.shortDesc, pEn.inspectText);
    }

    const baseState = createMovieCampaignState([CHARACTER_A_ID, CHARACTER_B_ID, CHARACTER_C_ID], 2);
    for (const npc of CAMPAIGN_NPCS) {
      const nEn = getLocalizedNpc(npc, 'en');
      expect(nEn.inspectText).not.toEqual(npc.inspectText);
      const dlgEs = getCampaignNpcDialogue(npc.id, baseState, CHARACTER_A_ID, 'es');
      const dlgEn = getCampaignNpcDialogue(npc.id, baseState, CHARACTER_A_ID, 'en');
      expect(dlgEn.text).not.toEqual(dlgEs.text);
      expect(dlgEn.options.length).toBeGreaterThan(0);
      collectedEnStrings.push(
        nEn.inspectText,
        dlgEn.speakerLabel,
        dlgEn.text,
        ...dlgEn.options.map((o) => o.label),
      );
    }

    // All 13 puzzles have English runtime messages
    expect(Object.keys(PUZZLE_MESSAGES_EN)).toHaveLength(13);
    const act0State = createMovieCampaignState([CHARACTER_A_ID, CHARACTER_B_ID, CHARACTER_C_ID], 0);
    const puzzleResEn = attemptCampaignPuzzle('puzle_pr_01_abrir_caja_2024', act0State, CHARACTER_A_ID, 'en');
    expect(puzzleResEn.outcome.message).toContain('Patel');
    const puzzleAct2En = attemptCampaignPuzzle('puzle_a2_revelar_glastonbury', baseState, CHARACTER_A_ID, 'en');
    expect(puzzleAct2En.outcome.message).toContain('skylight');

    // Cutscenes (Prologue + 4 parallel cutscenes) localize cleanly
    for (const cs of [PROLOGUE_TO_ACT1_CUTSCENE, ...MOVIE_CUTSCENES]) {
      const csEn = localizeCutscene(cs, 'en');
      const firstOrigLine = cs.steps.find((s) => s.type === 'dialogue_line');
      const firstEnLine = csEn.steps.find((s) => s.type === 'dialogue_line');
      if (firstOrigLine?.type === 'dialogue_line' && firstEnLine?.type === 'dialogue_line') {
        expect(firstEnLine.text).not.toEqual(firstOrigLine.text);
        collectedEnStrings.push(firstEnLine.speakerLabel ?? '', firstEnLine.text ?? '');
      }
    }

    // All 5 endings localize cleanly
    for (const ending of MOVIE_ENDINGS) {
      const cardEs = getLocalizedEndingCard(ending.id, 'es')!;
      const cardEn = getLocalizedEndingCard(ending.id, 'en')!;
      expect(cardEn.epilogueText).not.toEqual(cardEs.epilogueText);
      collectedEnStrings.push(cardEn.title, cardEn.songMotif, cardEn.tone, cardEn.epilogueText);
    }

    // Protagonist bios & trait badges
    for (const profile of PROTAGONIST_ROSTER) {
      expect(PROTAGONIST_BIOS_EN[profile.id].bio.length).toBeGreaterThan(20);
      collectedEnStrings.push(PROTAGONIST_BIOS_EN[profile.id].bio);
    }
    const traits: TraitId[] = [
      'trait_technical',
      'trait_social',
      'trait_lockpick',
      'trait_athletic',
      'trait_research',
      'trait_stealth',
    ];
    for (const tr of traits) {
      expect(getTraitBadgeLabel(tr, 'en')).toBeTruthy();
    }
    expect(getCampaignCompanionBanter(CHARACTER_A_ID, CHARACTER_B_ID, 'en')).toContain('Top 5');

    // Ensure UK English spelling / no accidental USisms in localized copy
    const joined = collectedEnStrings.join('\n');
    expect(joined).not.toMatch(/\b(apartment|sidewalk|trash|color|favor|honored|answering machine\b)/i);
  });
});

