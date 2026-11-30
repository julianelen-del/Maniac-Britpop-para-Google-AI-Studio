import { describe, expect, it } from 'vitest';
import { soundEngine } from '../audio/soundEngine';
import { buildRunSummary, evaluateEndings } from '../engine/endingEngine';
import { GREYBOX_INTERACTION_RULES } from '../engine/greyboxRules';
import { createReplayTrace, verifyReplayTrace } from '../engine/replayLog';
import { TextCatalog } from '../engine/textCatalog';
import { WorldTriggerRule, evaluateWorldTriggers } from '../engine/triggerEngine';
import {
  computeCameraOffsetX,
  computeDepthScale,
  sortRenderablesByDepth,
} from '../engine/viewportCamera';
import {
  ACCESS_FLAG_ID,
  CHARACTER_A_ID,
  CHARACTER_B_ID,
  EVIDENCE_FLAG_ID,
  ITEM_ID,
  NPC_OWNER,
  PUZZLE_FLAG_ID,
  ROOM_B_ID,
  WORLD_OWNER,
  createInitialTechnicalState,
} from '../greybox/greyboxLogic';
import {
  SETTINGS_STORAGE_KEY,
  SettingsManager,
  createDefaultSettings,
  isValidAppSettings,
} from '../persistence/settingsManager';
import { GameStateStore } from '../state/gameStateStore';
import { StateTransaction } from '../state/stateTransaction';

describe('Abstract Engine Pillars: Camera, Settings, TextCatalog, Triggers, Endings & Replay', () => {
  it('ViewportCamera calcula escala Y, offset horizontal clampado y Z-sort determinista', () => {
    const bounds = { x: 100, y: 500, width: 1000, height: 80 };
    expect(computeDepthScale(500, bounds)).toBe(0.88);
    expect(computeDepthScale(580, bounds)).toBe(1.08);

    expect(computeCameraOffsetX(300, 1280, 1280)).toBe(0);
    expect(computeCameraOffsetX(100, 2200, 1280)).toBe(0);
    expect(computeCameraOffsetX(2100, 2200, 1280)).toBe(920);
    expect(computeCameraOffsetX(1100, 2200, 1280)).toBe(460);

    const sorted = sortRenderablesByDepth([
      { id: 'front', position: { x: 10, y: 570 } },
      { id: 'back', position: { x: 10, y: 510 } },
    ]);
    expect(sorted.map((s) => s.id)).toEqual(['back', 'front']);
  });

  it('SettingsManager valida preferencias globales y SoundEngine evita reiniciar música idéntica', () => {
    const mem = new Map<string, string>();
    const mgr = new SettingsManager({
      getItem: (k) => mem.get(k) ?? null,
      setItem: (k, v) => mem.set(k, v),
    });

    const defaults = createDefaultSettings();
    expect(mgr.load()).toEqual(defaults);
    expect(mgr.save({ ...defaults, language: 'en', volumes: { ...defaults.volumes, sfx: 0.4 } })).toBe(true);
    expect(mgr.load().language).toBe('en');
    expect(mgr.load().volumes.sfx).toBe(0.4);

    expect(isValidAppSettings({ ...defaults, volumes: { ...defaults.volumes, sfx: 1.5 } })).toBe(false);
    mem.set(SETTINGS_STORAGE_KEY, '{corrupt');
    expect(mgr.load()).toEqual(defaults);

    expect(soundEngine.setDesiredMusicTrack('track_room_a')).toBe(true);
    expect(soundEngine.setDesiredMusicTrack('track_room_a')).toBe(false);
    expect(soundEngine.setDesiredMusicTrack('track_room_b')).toBe(true);
  });

  it('TextCatalog interpola parámetros y audita claves faltantes por idioma', () => {
    const catalog = new TextCatalog({
      es: { greet: 'Hola {char}', only_es: 'Solo ES' },
      en: { greet: 'Hello {char}' },
    });
    expect(catalog.t('greet', 'en', { char: 'A' })).toBe('Hello A');
    expect(catalog.t('only_es', 'en')).toBe('Solo ES');
    expect(catalog.auditMissingKeys(['greet', 'only_es'])).toEqual({
      es: [],
      en: ['only_es'],
    });
  });

  it('TriggerEngine dispara triggers una única vez de forma atómica y EndingEngine evalúa múltiples finales', () => {
    const store = new GameStateStore();
    store.replaceWithCandidate(createInitialTechnicalState());
    const tx = new StateTransaction(store);

    const triggers: WorldTriggerRule[] = [
      {
        id: 'trig_evidence_bonus',
        onceFlag: 'trig_evidence_bonus_fired',
        condition: { type: 'flag_equals', flagId: EVIDENCE_FLAG_ID, value: true },
        effects: [{ type: 'increment_variable', varId: 'bonus_score', delta: 10 }],
      },
    ];

    expect(evaluateWorldTriggers(store, tx, triggers).firedTriggerIds).toEqual([]);

    tx.execute((c) => {
      c.flags[EVIDENCE_FLAG_ID] = true;
      return { success: true, changes: [] };
    });

    expect(evaluateWorldTriggers(store, tx, triggers).firedTriggerIds).toEqual(['trig_evidence_bonus']);
    expect(evaluateWorldTriggers(store, tx, triggers).firedTriggerIds).toEqual([]);
    expect(store.getStateSnapshot().variables.bonus_score).toBe(10);

    const endings = [
      {
        id: 'ending_standard',
        titleKey: 'end.standard',
        priority: 10,
        condition: { type: 'flag_equals' as const, flagId: PUZZLE_FLAG_ID, value: true },
      },
      {
        id: 'ending_complete',
        titleKey: 'end.complete',
        priority: 50,
        condition: {
          type: 'and' as const,
          conditions: [
            { type: 'flag_equals' as const, flagId: PUZZLE_FLAG_ID, value: true },
            { type: 'flag_equals' as const, flagId: EVIDENCE_FLAG_ID, value: true },
          ],
        },
      },
    ];

    expect(evaluateEndings(store.getStateSnapshot(), endings).reached).toBe(false);
    tx.execute((c) => {
      c.flags[PUZZLE_FLAG_ID] = true;
      return { success: true, changes: [] };
    });

    const evalRes = evaluateEndings(store.getStateSnapshot(), endings);
    expect(evalRes.reached).toBe(true);
    expect(evalRes.ending?.id).toBe('ending_complete');
    expect(buildRunSummary(store.getStateSnapshot()).solvedFlagsCount).toBe(3);
  });

  it('ReplayLog reproduce comandos en orden y produce exactamente el mismo checksum SHA-256 final', () => {
    const store = new GameStateStore();
    const initial = createInitialTechnicalState();
    store.replaceWithCandidate(initial);
    const tx = new StateTransaction(store);

    const commands = [
      {
        seq: 1,
        type: 'run_effects' as const,
        actorId: CHARACTER_A_ID,
        effects: [
          { type: 'transfer_item' as const, itemId: ITEM_ID, fromOwner: WORLD_OWNER, toOwner: CHARACTER_A_ID },
          { type: 'move_character' as const, characterId: CHARACTER_A_ID, roomId: ROOM_B_ID },
        ],
      },
      {
        seq: 2,
        type: 'interact' as const,
        request: {
          verb: 'GIVE' as const,
          target: { kind: 'npc' as const, id: NPC_OWNER },
          secondaryItemId: ITEM_ID,
          actorId: CHARACTER_A_ID,
        },
      },
      {
        seq: 3,
        type: 'switch_character' as const,
        characterId: CHARACTER_B_ID,
      },
    ];

    // Ejecutar sobre store vivo usando los mismos ejecutores del motor
    tx.execute((c) => {
      c.inventories[WORLD_OWNER] = [];
      c.inventories[CHARACTER_A_ID] = [ITEM_ID];
      c.character_rooms[CHARACTER_A_ID] = ROOM_B_ID;
      return { success: true, changes: [] };
    });
    tx.execute((c) => {
      c.inventories[CHARACTER_A_ID] = [];
      c.inventories[NPC_OWNER] = [ITEM_ID];
      c.flags[PUZZLE_FLAG_ID] = true;
      c.flags[ACCESS_FLAG_ID] = true;
      c.world_entities.access_gate_bc = 'unlocked';
      c.variables.interactions_count = 1;
      return { success: true, changes: [] };
    });
    tx.execute((c) => {
      c.active_character_id = CHARACTER_B_ID;
      return { success: true, changes: [] };
    });

    const trace = createReplayTrace(initial, commands, store.getStateSnapshot());
    const verified = verifyReplayTrace(trace, GREYBOX_INTERACTION_RULES);

    expect(verified.matched).toBe(true);
    expect(verified.actualChecksum).toBe(trace.expectedFinalChecksum);
    expect(verified.failedAtSeq).toBeNull();
  });
});
