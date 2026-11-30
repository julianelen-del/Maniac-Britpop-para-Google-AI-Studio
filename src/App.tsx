import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArtStylePreviewModal } from './components/ArtStylePreviewModal';
import { CharacterArtStyleId, LivingArtStyleId } from './components/artStyleAssets';
import { CampaignStageView } from './components/CampaignStageView';
import { GreyboxRoomView } from './components/GreyboxRoomView';
import { PartySelectorModal } from './components/PartySelectorModal';
import { RecoveryScene } from './components/RecoveryScene';
import { soundEngine } from './core/audio/soundEngine';
import {
  CampaignActIndex,
  applyActTransitionToCandidate,
  createMovieCampaignState,
  getCampaignAct,
  getCampaignActBadge,
  getCampaignRoomLabel,
  getLocalizedPickupLabel,
  getTraitBadgeLabel,
  isMovieCampaignState,
} from './core/campaign/fullMovieCampaign';
import {
  CREATIVE_TIMELINE,
  ITEM_CREATIVE_META,
  ROOM_HOTSPOT_LABELS,
} from './core/creative/britpopCatalog';
import { MOVIE_WORLD_BLUEPRINT, MovieRoomId } from './core/creative/movieScriptBlueprint';
import { CutsceneDefinition, CutsceneRunner, CutsceneSnapshot } from './core/engine/cutsceneRunner';
import {
  ReversibleFateSystem,
  getCharacterStatus,
  isWholePartyIncapacitated,
} from './core/engine/fateEngine';
import { TECHNICAL_DEMO_CUTSCENE } from './core/engine/greyboxRules';
import {
  auditWorldSolvability,
  buildCurrentGreyboxBlueprint,
} from './core/engine/puzzleValidator';
import { textCatalog } from './core/engine/textCatalog';
import {
  ACCESS_FLAG_ID,
  ALL_CHARACTER_IDS,
  CHARACTER_A_ID,
  CHARACTER_IDS,
  CHARACTER_META,
  CharacterId,
  EVIDENCE_FLAG_ID,
  ITEM_ID,
  NPC_OWNER,
  PUZZLE_FLAG_ID,
  ROOM_B_ID,
  RoomId,
  Vec2,
  WORLD_B_OWNER,
  WORLD_ENTITY_GATE_ID,
  WORLD_OWNER,
  createInitialTechnicalState,
} from './core/greybox/greyboxLogic';
import { UI_COPY, tBi } from './core/i18n/britpopLocale';
import { localizeCutscene } from './core/i18n/campaignLocaleEn';
import { createPartyTechnicalState, getCharacterTraits } from './core/party/partyManager';
import { JsonSaveFormat } from './core/persistence/jsonSaveFormat';
import { PayloadIntegrity, canonicalStringifyPretty } from './core/persistence/payloadIntegrity';
import { STANDARD_SAVE_SLOTS, SaveSlotRegistry } from './core/persistence/saveSlotRegistry';
import { SettingsManager, SupportedLocale } from './core/persistence/settingsManager';
import { SaveCode, TransactionalSaveManager } from './core/persistence/transactionalSaveManager';
import { gameState } from './core/state/gameStateStore';
import { StateTransaction } from './core/state/stateTransaction';
import { FailurePoint, TestExchangeAction } from './core/state/testExchangeAction';
import { SuiteCheckResult, runCoreSuite } from './core/tests/runCoreSuite';

const DEFAULT_SAVE_SLOT = STANDARD_SAVE_SLOTS[0];

function bootstrapInitialState(initialLocale: SupportedLocale): {
  initialStatus: string;
  initialSaveLog: string;
  bootRecovery: { active: boolean; errorCode: SaveCode | null; diagnostic: string };
} {
  const manager = new TransactionalSaveManager();
  const loaded = manager.loadState(DEFAULT_SAVE_SLOT);

  if (loaded.success && loaded.state) {
    gameState.replaceWithCandidate(loaded.state);
    const msg = loaded.recovered_from_backup
      ? initialLocale === 'en'
        ? 'Session automatically restored from .bak backup.'
        : 'Sesión restaurada automáticamente desde respaldo .bak.'
      : initialLocale === 'en'
        ? 'Session automatically restored from latest valid save.'
        : 'Sesión restaurada automáticamente desde el último guardado válido.';
    return {
      initialStatus: msg,
      initialSaveLog: msg,
      bootRecovery: { active: false, errorCode: null, diagnostic: msg },
    };
  }

  if (loaded.code === SaveCode.CORRUPTED_SAVE) {
    gameState.replaceWithCandidate(createMovieCampaignState());
    const diag =
      initialLocale === 'en'
        ? 'A corrupted or incompatible save was detected on startup (CORRUPTED_SAVE). Pick a recovery option or start fresh.'
        : 'Se detectó un guardado corrupto o incompatible al iniciar (CORRUPTED_SAVE). Elegí recuperación o estado limpio.';
    return {
      initialStatus:
        initialLocale === 'en'
          ? 'Corrupted previous save detected.'
          : 'Guardado previo corrupto detectado.',
      initialSaveLog: diag,
      bootRecovery: { active: true, errorCode: SaveCode.CORRUPTED_SAVE, diagnostic: diag },
    };
  }

  gameState.replaceWithCandidate(createMovieCampaignState(undefined, 2));

  return {
    initialStatus:
      initialLocale === 'en'
        ? 'Camden House 1995 (Sitcom Indie + Expressive Ink): walk around objects, inspect props, or take the doors to the Porch and Kitchen.'
        : 'Casa de Camden 1995 (Sitcom Indie + Tinta Expresiva): rodeá los muebles, inspeccioná objetos con historia o cruzá las puertas al Porche y la Cocina.',
    initialSaveLog:
      initialLocale === 'en' ? 'No previous save operations.' : 'Sin operaciones de guardado previas.',
    bootRecovery: {
      active: false,
      errorCode: null,
      diagnostic:
        initialLocale === 'en' ? 'Manual recovery inspection.' : 'Inspección manual de recuperación.',
    },
  };
}

const INITIAL_BOOT_LOCALE: SupportedLocale = new SettingsManager().load().language;
const BOOTSTRAP_RESULT = bootstrapInitialState(INITIAL_BOOT_LOCALE);

export const App: React.FC = () => {
  const saveManager = useMemo(() => new TransactionalSaveManager(), []);
  const slotRegistry = useMemo(() => new SaveSlotRegistry(saveManager), [saveManager]);
  const settingsManager = useMemo(() => new SettingsManager(), []);
  const integrity = useMemo(() => new PayloadIntegrity(), []);
  const jsonCodec = useMemo(() => new JsonSaveFormat(), []);
  const transaction = useMemo(() => new StateTransaction(gameState), []);
  const cutsceneRunner = useMemo(() => new CutsceneRunner(), []);
  const fateSystem = useMemo(() => new ReversibleFateSystem(), []);
  const worldAudit = useMemo(() => auditWorldSolvability(buildCurrentGreyboxBlueprint()), []);
  const movieAudit = useMemo(() => auditWorldSolvability(MOVIE_WORLD_BLUEPRINT), []);

  const livePositionRef = useRef<{ charId: CharacterId; pos: Vec2 } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [stateVersion, setStateVersion] = useState(0);
  const [selectedSlotKey, setSelectedSlotKey] = useState<string>(DEFAULT_SAVE_SLOT);
  const [statusMessage, setStatusMessage] = useState(BOOTSTRAP_RESULT.initialStatus);
  const [failurePoint, setFailurePoint] = useState<FailurePoint>(FailurePoint.NONE);
  const [txLog, setTxLog] = useState<string>('Sin transacciones ejecutadas.');
  const [saveLog, setSaveLog] = useState<string>(BOOTSTRAP_RESULT.initialSaveLog);
  const [suiteResults, setSuiteResults] = useState<SuiteCheckResult[] | null>(null);
  const [showInspector, setShowInspector] = useState(false);
  const [showPartySelector, setShowPartySelector] = useState(false);
  const [livingArtStyle, setLivingArtStyle] = useState<LivingArtStyleId>('cartoon_ink');
  const [characterArtStyle, setCharacterArtStyle] = useState<CharacterArtStyleId>('warm_indie_sitcom');
  const [showArtPreview, setShowArtPreview] = useState<boolean>(false);
  const [audioEnabled, setAudioEnabled] = useState(() => soundEngine.isEnabled());
  const [locale, setLocale] = useState<SupportedLocale>(() => settingsManager.load().language);
  const [recoveryMode, setRecoveryMode] = useState(BOOTSTRAP_RESULT.bootRecovery);
  const [cutsceneSnapshot, setCutsceneSnapshot] = useState<CutsceneSnapshot>(() =>
    cutsceneRunner.getSnapshot(),
  );

  const snapshot = gameState.getStateSnapshot();
  const partyIds = (
    snapshot.selected_character_ids.length > 0
      ? snapshot.selected_character_ids.filter((id) =>
          ALL_CHARACTER_IDS.includes(id as CharacterId),
        )
      : [...CHARACTER_IDS]
  ) as CharacterId[];

  const activeCharId = (
    partyIds.includes(snapshot.active_character_id as CharacterId)
      ? snapshot.active_character_id
      : partyIds[0]
  ) as CharacterId;

  const activeRoomId = snapshot.character_rooms[activeCharId];
  const sameRoomCompanions = partyIds.filter(
    (id) => id !== activeCharId && snapshot.character_rooms[id] === activeRoomId,
  );
  const sameRoomIncapacitated = sameRoomCompanions.filter(
    (id) => getCharacterStatus(snapshot, id) === 'incapacitated',
  );
  const allIncapacitated = isWholePartyIncapacitated(snapshot);
  const latestCheckpoint = fateSystem.getLatestCheckpoint();
  const activeItems = snapshot.inventories[activeCharId] ?? [];
  const activeHasItem1 = activeItems.includes(ITEM_ID);
  const canDeliverToNpc =
    !allIncapacitated &&
    activeRoomId === ROOM_B_ID &&
    activeHasItem1 &&
    !snapshot.flags[PUZZLE_FLAG_ID];

  const encodedState = jsonCodec.encode(snapshot);
  const currentChecksum = integrity.calculateChecksum(
    snapshot.toFlatDict() as unknown as Record<string, unknown>,
  );
  const slotSummary = slotRegistry.inspectSlot(selectedSlotKey);

  const bumpState = () => setStateVersion((v) => v + 1);

  const syncPrologueToActOneParty = (id: string) => {
    if (id !== 'cutscene_prologue_2024_to_1994') return;
    transaction.execute((candidate) => {
      let moved = false;
      candidate.selected_character_ids.forEach((cid, idx) => {
        if (candidate.character_rooms[cid] === 'scene_house_empty_2024') {
          candidate.character_rooms[cid] = 'scene_house_porch';
          candidate.character_positions[cid] = { x: 240 + idx * 140, y: 540 };
          moved = true;
        }
      });
      if (!candidate.visited_rooms.includes('scene_house_porch')) {
        candidate.visited_rooms.push('scene_house_porch');
      }
      candidate.variables.campaign_act = 1;
      return {
        success: true,
        changes: moved ? [{ type: 'party_sync_act1', target_room: 'scene_house_porch' }] : [],
      };
    });
    bumpState();
  };

  const localeRef = useRef<SupportedLocale>(locale);
  localeRef.current = locale;

  useEffect(() => {
    if (!cutsceneSnapshot.active) return;

    const timer = window.setInterval(() => {
      cutsceneRunner.advance(100, {
        tx: transaction,
        context: { activeCharacterId: activeCharId },
        onCue: (cue) => soundEngine.play(cue),
        onStateMutated: () => bumpState(),
        onCompleted: (id, skipped) => {
          syncPrologueToActOneParty(id);
          const loc = localeRef.current;
          setStatusMessage(
            loc === 'en'
              ? skipped
                ? `Cutscene ${id} skipped with progress saved.`
                : `Cutscene ${id} finished.`
              : skipped
                ? `Escena ${id} saltada conservando el progreso.`
                : `Escena ${id} completada.`,
          );
        },
      });
      setCutsceneSnapshot(cutsceneRunner.getSnapshot());
    }, 100);

    return () => window.clearInterval(timer);
  }, [cutsceneSnapshot.active, cutsceneRunner, transaction, activeCharId]);

  const isMovieCampaign = isMovieCampaignState(snapshot);
  const currentCampaignAct = getCampaignAct(snapshot);

  const handleTriggerCutscene = (cutscene: CutsceneDefinition) => {
    setShowPartySelector(false);
    setShowArtPreview(false);
    setRecoveryMode((prev) => ({ ...prev, active: false }));
    cutsceneRunner.start(localizeCutscene(cutscene, locale));
    cutsceneRunner.advance(0, {
      tx: transaction,
      context: { activeCharacterId: activeCharId },
      onCue: (cue) => soundEngine.play(cue),
      onStateMutated: () => bumpState(),
    });
    setCutsceneSnapshot(cutsceneRunner.getSnapshot());
  };

  const handleStartTechnicalCutscene = () => {
    handleTriggerCutscene(TECHNICAL_DEMO_CUTSCENE);
    setStatusMessage(locale === 'en' ? 'Playing sequence...' : 'Reproduciendo secuencia...');
  };

  const handleSkipCutscene = () => {
    cutsceneRunner.skip({
      tx: transaction,
      context: { activeCharacterId: activeCharId },
      onCue: (cue) => soundEngine.play(cue),
      onStateMutated: () => bumpState(),
      onCompleted: (id) => {
        syncPrologueToActOneParty(id);
        setStatusMessage(
          locale === 'en'
            ? `Cutscene ${id} skipped with progress saved.`
            : `Escena ${id} saltada conservando el progreso.`,
        );
      },
    });
    setCutsceneSnapshot(cutsceneRunner.getSnapshot());
  };

  const flushLivePosition = () => {
    const live = livePositionRef.current;
    if (!live) return;
    const currentSnap = gameState.getStateSnapshot();
    const stored = currentSnap.character_positions[live.charId];
    if (
      !stored ||
      Math.round(stored.x) !== Math.round(live.pos.x) ||
      Math.round(stored.y) !== Math.round(live.pos.y)
    ) {
      transaction.execute((candidate) => {
        candidate.character_positions[live.charId] = {
          x: Math.round(live.pos.x),
          y: Math.round(live.pos.y),
        };
        return {
          success: true,
          changes: [
            {
              type: 'flush_position',
              character_id: live.charId,
              position: candidate.character_positions[live.charId],
            },
          ],
        };
      });
    }
  };

  const handleToggleAudio = () => {
    const next = !audioEnabled;
    soundEngine.setEnabled(next);
    setAudioEnabled(next);
    if (next) {
      soundEngine.play('step');
    }
  };

  const handleToggleLocale = () => {
    const nextLocale: SupportedLocale = locale === 'es' ? 'en' : 'es';
    const currentSettings = settingsManager.load();
    settingsManager.save({ ...currentSettings, language: nextLocale });
    setLocale(nextLocale);
    setStatusMessage(
      nextLocale === 'en'
        ? 'Language switched to British English (UK).'
        : 'Idioma cambiado a Castellano.',
    );
  };

  const handleSwitchCharacter = (nextCharId: CharacterId) => {
    if (nextCharId === activeCharId) return;
    if (getCharacterStatus(gameState.getStateSnapshot(), nextCharId) === 'incapacitated') {
      setStatusMessage(
        locale === 'en'
          ? `${CHARACTER_META[nextCharId].label} is out cold; revive them in the same room or rewind to checkpoint.`
          : `${CHARACTER_META[nextCharId].label} está incapacitado; reanimalo en la misma sala o rebobiná al checkpoint.`,
      );
      return;
    }
    flushLivePosition();
    const res = transaction.execute((candidate) => {
      candidate.active_character_id = nextCharId;
      return {
        success: true,
        changes: [{ type: 'switch_character', active_character_id: nextCharId }],
      };
    });
    if (res.success) {
      const targetRoom = gameState.getStateSnapshot().character_rooms[nextCharId];
      const roomName = isMovieCampaign
        ? getCampaignRoomLabel(targetRoom as MovieRoomId, locale)
        : targetRoom;
      setStatusMessage(
        textCatalog.t('ui.switched_char', locale, {
          char: CHARACTER_META[nextCharId].label,
          room: roomName,
        }),
      );
      bumpState();
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) {
        return;
      }
      if (e.key === '1' || e.key === '2' || e.key === '3') {
        const index = Number(e.key) - 1;
        const targetChar = partyIds[index];
        if (targetChar && targetChar !== activeCharId) {
          handleSwitchCharacter(targetChar);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const handleTestIncapacitate = () => {
    flushLivePosition();
    const res = fateSystem.incapacitateCharacter(
      gameState,
      transaction,
      activeCharId,
      'hazard_test',
    );
    if (!res.success) return;
    soundEngine.play('locked');
    if (res.allPartyIncapacitated) {
      setStatusMessage(
        locale === 'en'
          ? 'Whole trio incapacitated (reversible fate). Rewind to the safe checkpoint.'
          : 'Todo el equipo quedó incapacitado (muerte reversible). Rebobiná al checkpoint seguro.',
      );
      setTxLog(`FATE: ${activeCharId} KO -> caída total del equipo; checkpoint SHA-256 listo.`);
    } else if (res.switchedToCharId) {
      setStatusMessage(
        locale === 'en'
          ? `${CHARACTER_META[activeCharId].label} passed out. Control handed to ${CHARACTER_META[res.switchedToCharId as CharacterId].label}.`
          : `${CHARACTER_META[activeCharId].label} quedó incapacitado. Control transferido a ${CHARACTER_META[res.switchedToCharId as CharacterId].label}.`,
      );
      setTxLog(
        `FATE: ${activeCharId} incapacitado -> control cedido a ${res.switchedToCharId} (checkpoint previo guardado).`,
      );
    }
    bumpState();
  };

  const handleReviveCompanion = (targetCharId: CharacterId) => {
    const ok = fateSystem.reviveCharacter(transaction, targetCharId, activeCharId);
    if (ok) {
      soundEngine.play('unlock');
      const roomLabel = isMovieCampaign
        ? getCampaignRoomLabel(activeRoomId as MovieRoomId, locale)
        : activeRoomId;
      setStatusMessage(
        locale === 'en'
          ? `${CHARACTER_META[activeCharId].label} revived ${CHARACTER_META[targetCharId].label} in ${roomLabel}.`
          : `${CHARACTER_META[activeCharId].label} reanimó a ${CHARACTER_META[targetCharId].label} en ${roomLabel}.`,
      );
      setTxLog(`FATE: ${targetCharId} reanimado por ${activeCharId} en ${activeRoomId}.`);
      bumpState();
    }
  };

  const handleRewindCheckpoint = () => {
    const res = fateSystem.rewindToLatestCheckpoint(gameState);
    if (res.success && res.restoredCheckpoint) {
      soundEngine.play('save');
      setStatusMessage(
        locale === 'en'
          ? `Safe rewind complete (checkpoint ${res.restoredCheckpoint.id}, reason: ${res.restoredCheckpoint.reason}).`
          : `Rebobinado seguro completado (checkpoint ${res.restoredCheckpoint.id}, razón: ${res.restoredCheckpoint.reason}).`,
      );
      setTxLog(
        `FATE REWIND: restaurado ${res.restoredCheckpoint.id} (SHA-256 ${res.restoredCheckpoint.checksum.slice(0, 12)}…).`,
      );
      bumpState();
    } else {
      setStatusMessage(
        locale === 'en'
          ? 'No safe checkpoints available to rewind.'
          : 'No hay checkpoints seguros disponibles para rebobinar.',
      );
    }
  };

  const handleTransferItemToCompanion = (itemId: string, targetCharId: CharacterId) => {
    flushLivePosition();
    const res = transaction.execute((candidate) => {
      if (candidate.character_rooms[activeCharId] !== candidate.character_rooms[targetCharId]) {
        return { success: false, changes: [] };
      }
      const fromInv = candidate.inventories[activeCharId] ?? [];
      const idx = fromInv.indexOf(itemId);
      if (idx === -1) {
        return { success: false, changes: [] };
      }
      fromInv.splice(idx, 1);
      if (!(targetCharId in candidate.inventories)) {
        candidate.inventories[targetCharId] = [];
      }
      candidate.inventories[targetCharId].push(itemId);
      return {
        success: true,
        changes: [
          {
            type: 'inventory_transfer',
            item_id: itemId,
            from_owner: activeCharId,
            to_owner: targetCharId,
          },
        ],
      };
    });

    if (res.success) {
      soundEngine.play('transfer');
      const itemLabel = isMovieCampaign
        ? getLocalizedPickupLabel(itemId, locale)
        : ITEM_CREATIVE_META[itemId]?.label ?? itemId;
      setStatusMessage(
        locale === 'en'
          ? `Handed ${itemLabel} from ${CHARACTER_META[activeCharId].label} to ${CHARACTER_META[targetCharId].label}.`
          : `Transferido ${itemLabel} de ${CHARACTER_META[activeCharId].label} a ${CHARACTER_META[targetCharId].label}.`,
      );
      setTxLog(`OK | Transferencia entre protagonistas reunidos | changes=${JSON.stringify(res.changes)}`);
      bumpState();
    } else {
      setStatusMessage(
        locale === 'en'
          ? 'Could not pass item: both flatmates must be in the same room.'
          : 'No se pudo transferir: ambos deben estar reunidos y poseer el objeto.',
      );
    }
  };

  const handleTriggerHazard = (
    hazardId: 'hazard_darkroom_fumes' | 'hazard_club_breaker' | 'hazard_tube_shutter',
  ) => {
    flushLivePosition();
    const res = fateSystem.incapacitateCharacter(gameState, transaction, activeCharId, hazardId);
    if (!res.success) return;
    soundEngine.play('locked');
    if (res.allPartyIncapacitated) {
      setStatusMessage(
        locale === 'en'
          ? 'Whole trio incapacitated (reversible fate). Rewind to the safe checkpoint.'
          : 'Todo el equipo quedó incapacitado (muerte reversible). Rebobiná al checkpoint seguro.',
      );
    } else if (res.switchedToCharId) {
      setStatusMessage(
        locale === 'en'
          ? `${CHARACTER_META[activeCharId].label} passed out (${hazardId}). Control passed to ${CHARACTER_META[res.switchedToCharId as CharacterId].label}.`
          : `${CHARACTER_META[activeCharId].label} quedó aturdido/a (${hazardId}). Control transferido a ${CHARACTER_META[res.switchedToCharId as CharacterId].label}.`,
      );
    }
    bumpState();
  };

  const handleConfirmPartySelection = (selectedIds: CharacterId[]) => {
    const nextState = createMovieCampaignState(selectedIds, 0);
    fateSystem.clearCheckpoints();
    gameState.replaceWithCandidate(nextState);
    setShowPartySelector(false);
    setShowArtPreview(false);
    setRecoveryMode((prev) => ({ ...prev, active: false }));
    setStatusMessage(
      locale === 'en'
        ? `Britpop Mansion started with: ${selectedIds.map((id) => CHARACTER_META[id].label).join(', ')}.`
        : `Campaña Britpop Mansion iniciada con: ${selectedIds.map((id) => CHARACTER_META[id].label).join(', ')}.`,
    );
    setTxLog(`Campaña completa inicializada (${selectedIds.join(', ')}).`);
    bumpState();
  };

  const handleAdvanceToAct = (targetAct: CampaignActIndex) => {
    flushLivePosition();
    const res = transaction.execute((candidate) => {
      applyActTransitionToCandidate(candidate, targetAct);
      return {
        success: true,
        changes: [{ type: 'campaign_act_changed', target_act: targetAct }],
      };
    });
    if (res.success) {
      soundEngine.play('door');
      fateSystem.clearCheckpoints();
      setShowPartySelector(false);
      setShowArtPreview(false);
      setRecoveryMode((prev) => ({ ...prev, active: false }));
      setStatusMessage(getCampaignActBadge(targetAct, locale));
      setTxLog(`Transición narrativa a Acto ${targetAct}.`);
      bumpState();
    }
  };

  const handleSelectAndPlayArtStyle = (styleId: LivingArtStyleId) => {
    setLivingArtStyle(styleId);
    setShowArtPreview(false);
    setShowPartySelector(false);
    setRecoveryMode((prev) => ({ ...prev, active: false }));

    if (!isMovieCampaign) {
      const nextState = createMovieCampaignState(partyIds.length === 3 ? partyIds : undefined, 2);
      gameState.replaceWithCandidate(nextState);
      soundEngine.play('door');
      bumpState();
    } else if (currentCampaignAct !== 2 || activeRoomId !== 'scene_house_living') {
      flushLivePosition();
      const res = transaction.execute((candidate) => {
        if (currentCampaignAct !== 2) {
          applyActTransitionToCandidate(candidate, 2);
        } else {
          candidate.character_rooms[activeCharId] = 'scene_house_living';
          candidate.character_positions[activeCharId] = { x: 260, y: 540 };
          if (!candidate.visited_rooms.includes('scene_house_living')) {
            candidate.visited_rooms.push('scene_house_living');
          }
        }
        return {
          success: true,
          changes: [{ type: 'art_preview_room', target_room: 'scene_house_living', style_id: styleId }],
        };
      });
      if (res.success) {
        soundEngine.play('door');
        bumpState();
      }
    }

    const styleLabelMap: Record<LivingArtStyleId, { es: string; en: string }> = {
      greybox: { es: 'Maqueta Base (Greybox)', en: 'Greybox Prototype' },
      cartoon_ink: { es: '1. Dibujo Animado con Tinta Expresiva', en: '1. Expressive Ink Cartoon' },
      painted_comic: { es: '2. Cómic Europeo / Acuarela Pintada', en: '2. European Comic / Watercolour' },
      pixel_svga: { es: '3. Pixel Art SVGA Clásico', en: '3. Classic 90s SVGA Pixel Art' },
    };
    setStatusMessage(
      locale === 'en'
        ? `Living Room 1995 art preview active: ${styleLabelMap[styleId].en}.`
        : `Vista previa de arte activa en Living 1995: ${styleLabelMap[styleId].es}.`,
    );
  };

  const handleSelectCharacterStyle = (charStyleId: CharacterArtStyleId) => {
    setCharacterArtStyle(charStyleId);
    if (livingArtStyle === 'greybox') {
      setLivingArtStyle('cartoon_ink');
    }
    setShowArtPreview(false);
    setShowPartySelector(false);
    setRecoveryMode((prev) => ({ ...prev, active: false }));
    soundEngine.play('pickup');

    const charStyleLabelMap: Record<CharacterArtStyleId, { es: string; en: string }> = {
      warm_indie_sitcom: {
        es: 'Oficial · Sitcom Indie Cálida (Tira animada)',
        en: 'Official · Heartfelt 90s Indie Sitcom (Animated)',
      },
      brit_romcom: {
        es: 'Alternativa · Comedia Romántica Británica (Cálida)',
        en: 'Alternative · Warm British Rom-Com Ensemble',
      },
      hewlett_britpop: {
        es: 'Alternativa · Cómic Underground Britpop 90s (Jamie Hewlett)',
        en: 'Alternative · 90s Britpop Underground (Jamie Hewlett)',
      },
      european_comic: {
        es: 'Alternativa · Cómic Europeo / Ligne Claire (Broken Sword)',
        en: 'Alternative · European Comic (Broken Sword)',
      },
      dott_retro: {
        es: 'Alternativa · Cartoon Retro LucasArts 93 (Day of the Tentacle)',
        en: 'Alternative · 1993 LucasArts Cartoon (Day of the Tentacle)',
      },
      deponia_strip: {
        es: 'Anterior · Caricatura Ilustrada con tira de caminata',
        en: 'Previous · Illustrated Caricature walk strip',
      },
    };
    setStatusMessage(
      locale === 'en'
        ? `Character aesthetic active: ${charStyleLabelMap[charStyleId].en}.`
        : `Estética de personajes activa: ${charStyleLabelMap[charStyleId].es}.`,
    );
  };

  const handleResetTechnicalState = () => {
    fateSystem.clearCheckpoints();
    gameState.replaceWithCandidate(createMovieCampaignState(partyIds.length === 3 ? partyIds : undefined, 0));
    setShowPartySelector(false);
    setShowArtPreview(false);
    setRecoveryMode((prev) => ({ ...prev, active: false }));
    setStatusMessage(
      locale === 'en'
        ? "New game started: 27 Aug 2024 (Oasis Live '25) → April 1994."
        : 'Nueva partida iniciada: 27 ago 2024 (Anuncio Oasis) → Abril 1994.',
    );
    setTxLog('Campaña reiniciada al Prólogo 2024.');
    bumpState();
  };

  const handleStartLegacyGreybox = () => {
    const validThree = partyIds.length === 3 ? partyIds : null;
    const nextState = validThree
      ? createPartyTechnicalState(validThree) ?? createInitialTechnicalState()
      : createInitialTechnicalState();
    fateSystem.clearCheckpoints();
    gameState.replaceWithCandidate(nextState);
    setShowPartySelector(false);
    setShowArtPreview(false);
    setRecoveryMode((prev) => ({ ...prev, active: false }));
    setStatusMessage(
      locale === 'en'
        ? 'Classic 3-room prototype mode (isolated Act II).'
        : 'Modo prototipo clásico 3 salas (Acto II aislado).',
    );
    bumpState();
  };

  const handleRunExchangeTransaction = () => {
    flushLivePosition();
    const holder =
      (snapshot.inventories[activeCharId] ?? []).includes(ITEM_ID)
        ? activeCharId
        : CHARACTER_A_ID;
    const action = new TestExchangeAction(failurePoint, holder);
    const result = transaction.execute(action.apply);
    if (result.success) {
      soundEngine.play('unlock');
      setStatusMessage(
        `Transacción confirmada: ${holder} entregó ${ITEM_ID} a npc_test. PUERTA C abierta.`,
      );
      setTxLog(
        `OK | before=${result.before_hash.slice(0, 12)}… -> after=${result.after_hash.slice(0, 12)}… | changes=${JSON.stringify(result.changes)}`,
      );
      bumpState();
    } else {
      soundEngine.play('locked');
      setStatusMessage(`Transacción abortada (${result.code}): estado preservado.`);
      setTxLog(`REJECTED (${result.code}) | failurePoint=${failurePoint} | rollback intacto.`);
    }
  };

  const handleSave = () => {
    flushLivePosition();
    const res = slotRegistry.saveToSlot(gameState.getStateSnapshot(), selectedSlotKey);
    if (res.success) {
      soundEngine.play('save');
      setSaveLog(`Guardado verificado OK en "${res.path}" (SHA-256).`);
      setStatusMessage(
        locale === 'en'
          ? `Game saved to ${slotRegistry.getSlotLabel(selectedSlotKey)}.`
          : `Partida guardada en ${slotRegistry.getSlotLabel(selectedSlotKey)}.`,
      );
    } else {
      setSaveLog(`Error al guardar: ${res.code}`);
      setStatusMessage(
        locale === 'en' ? `Save failed (${res.code}).` : `Error al guardar (${res.code}).`,
      );
    }
    bumpState();
  };

  const handleLoad = () => {
    const res = slotRegistry.loadFromSlot(selectedSlotKey);
    if (res.success && res.state) {
      gameState.replaceWithCandidate(res.state);
      const mode = res.recovered_from_backup
        ? 'Recuperado automáticamente desde .bak'
        : 'Cargado desde archivo primario';
      setSaveLog(`${mode} (${res.path}).`);
      setStatusMessage(
        locale === 'en'
          ? res.recovered_from_backup
            ? 'Restored from .bak backup.'
            : 'Game loaded.'
          : res.recovered_from_backup
            ? 'Recuperado desde respaldo .bak.'
            : 'Partida cargada.',
      );
      setRecoveryMode({ active: false, errorCode: null, diagnostic: mode });
      setShowPartySelector(false);
      bumpState();
    } else {
      const msg =
        res.code === SaveCode.NO_VALID_SAVE
          ? locale === 'en'
            ? `No previous save found in ${selectedSlotKey}.`
            : `No existe ningún guardado previo en ${selectedSlotKey}.`
          : locale === 'en'
            ? `Corrupted save (${res.code}): primary and backup failed SHA-256/schema verification.`
            : `Guardado corrupto (${res.code}): primario y respaldo fallaron verificación SHA-256/esquema.`;
      setSaveLog(msg);
      setStatusMessage(msg);
      if (res.code === SaveCode.CORRUPTED_SAVE) {
        setRecoveryMode({
          active: true,
          errorCode: res.code,
          diagnostic: msg,
        });
      }
    }
  };

  const handleDownloadSaveEnvelope = () => {
    flushLivePosition();
    const snap = gameState.getStateSnapshot();
    const env = integrity.createEnvelope(snap.toFlatDict() as unknown as Record<string, unknown>);
    const content = canonicalStringifyPretty(env);
    const blob = new Blob([content], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'britpop_mansion_save_v4.json';
    link.click();
    URL.revokeObjectURL(url);
    setSaveLog('Envelope JSON firmado con SHA-256 exportado.');
  };

  const handleImportSaveFileObject = async (file: File) => {
    try {
      const text = await file.text();
      const res = saveManager.importEnvelopeText(text);
      if (res.success && res.state) {
        gameState.replaceWithCandidate(res.state);
        soundEngine.play('save');
        setSaveLog(`Save "${file.name}" verificado (SHA-256 OK) e importado.`);
        setStatusMessage(`Save "${file.name}" importado correctamente.`);
        setRecoveryMode({ active: false, errorCode: null, diagnostic: 'Importado OK.' });
        setShowPartySelector(false);
        bumpState();
      } else {
        soundEngine.play('locked');
        const msg = `Importación rechazada (${res.code}): "${file.name}" inválido o SHA-256 no coincide.`;
        setSaveLog(msg);
        setStatusMessage(`Error al importar "${file.name}" (${res.code}).`);
        setRecoveryMode((prev) => ({ ...prev, errorCode: res.code, diagnostic: msg }));
      }
    } catch {
      setSaveLog(`No se pudo leer el archivo "${file.name}".`);
      setStatusMessage('Error al leer archivo de guardado.');
    }
  };

  const handleImportSaveFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    await handleImportSaveFileObject(file);
  };

  const handleCorruptPrimary = () => {
    if (!saveManager.hasSlot(selectedSlotKey)) {
      setSaveLog('Primero guardá una partida (dos veces para generar .bak).');
      return;
    }
    saveManager.writeRawSlot(selectedSlotKey, 'CORRUPTED_PAYLOAD_BYTES');
    setSaveLog(`Slot "${selectedSlotKey}" corrompido intencionalmente. Probá "Cargar".`);
    bumpState();
  };

  const handleTamperChecksum = () => {
    const raw = saveManager.readRawSlot(selectedSlotKey);
    if (!raw) {
      setSaveLog('Primero guardá una partida en este slot.');
      return;
    }
    try {
      const env = JSON.parse(raw) as Record<string, unknown>;
      env.checksum = '0'.repeat(64);
      saveManager.writeRawSlot(selectedSlotKey, JSON.stringify(env, null, 2));
      setSaveLog(`Checksum SHA-256 de "${selectedSlotKey}" adulterado. Probá "Cargar".`);
      bumpState();
    } catch {
      setSaveLog('El primario ya está ilegible.');
    }
  };

  const handleClearSaves = () => {
    slotRegistry.clearSlot(selectedSlotKey);
    setSaveLog(`Slots (.json, .tmp, .bak) de "${selectedSlotKey}" eliminados.`);
    bumpState();
  };

  const handleRunSuite = () => {
    setSuiteResults(runCoreSuite());
  };

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="topbar-title">
          <h1>BRITPOP MANSION</h1>
          <span className="topbar-badge">
            {isMovieCampaign
              ? getCampaignActBadge(currentCampaignAct, locale)
              : `${CREATIVE_TIMELINE.presentDate} ↺ Prototipo 3 Salas`}
          </span>
        </div>
        <div className="topbar-actions">
          <button
            type="button"
            className={`btn ${showArtPreview ? 'btn-warn' : 'btn-primary'}`}
            onClick={() => {
              setShowPartySelector(false);
              setRecoveryMode((prev) => ({ ...prev, active: false }));
              setShowArtPreview((prev) => !prev);
            }}
          >
            {showArtPreview
              ? locale === 'en'
                ? 'Back to Living 95'
                : 'Volver al Living 95'
              : locale === 'en'
                ? 'Art & Characters Gallery'
                : 'Galería Arte y Personajes'}
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setShowArtPreview(false);
              setRecoveryMode((prev) => ({ ...prev, active: false }));
              setShowPartySelector((prev) => !prev);
            }}
          >
            {showPartySelector
              ? tBi(UI_COPY.topbar_close_party, locale)
              : tBi(UI_COPY.topbar_choose_party, locale)}
          </button>
          <button type="button" className="btn" onClick={handleResetTechnicalState}>
            {tBi(UI_COPY.topbar_new_game, locale)}
          </button>
          {!isMovieCampaign && (
            <button
              type="button"
              className="btn"
              onClick={handleStartTechnicalCutscene}
              disabled={cutsceneSnapshot.active}
            >
              {tBi(UI_COPY.topbar_legacy_scene, locale)}
            </button>
          )}
          <button type="button" className="btn" onClick={handleSave}>
            {tBi(UI_COPY.topbar_save, locale)}
          </button>
          <button type="button" className="btn" onClick={handleToggleAudio}>
            {audioEnabled
              ? tBi(UI_COPY.topbar_audio_on, locale)
              : tBi(UI_COPY.topbar_audio_off, locale)}
          </button>
          <button
            type="button"
            className="btn"
            onClick={handleToggleLocale}
            title={
              locale === 'es'
                ? 'Switch to British English (UK)'
                : 'Cambiar a Castellano'
            }
          >
            {tBi(UI_COPY.topbar_lang_label, locale)}
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => setShowInspector((prev) => !prev)}
          >
            {showInspector
              ? tBi(UI_COPY.topbar_inspector_hide, locale)
              : tBi(UI_COPY.topbar_inspector_show, locale)}
          </button>
        </div>
      </header>

      <section className="control-strip" aria-label={tBi(UI_COPY.ctrl_controlling, locale)}>
        <div className="control-group">
          <span className="meta-line">
            <strong>{tBi(UI_COPY.ctrl_controlling, locale)}</strong>
          </span>
          {partyIds.map((charId) => {
            const isActive = charId === activeCharId;
            const isIncapacitated = getCharacterStatus(snapshot, charId) === 'incapacitated';
            const charRoom = snapshot.character_rooms[charId];
            const charInv = snapshot.inventories[charId] ?? [];
            const traits = getCharacterTraits(charId).map((t) => getTraitBadgeLabel(t, locale));
            const roomLabel = isMovieCampaign
              ? getCampaignRoomLabel(charRoom as MovieRoomId, locale)
              : ROOM_HOTSPOT_LABELS[charRoom as RoomId] ?? charRoom;
            return (
              <button
                key={charId}
                type="button"
                className={`btn ${isIncapacitated ? 'btn-danger' : isActive ? 'btn-primary' : ''}`}
                disabled={isIncapacitated}
                onClick={() => handleSwitchCharacter(charId)}
                title={`${locale === 'en' ? 'Traits' : 'Rasgos'}: ${traits.join(', ')}`}
              >
                {CHARACTER_META[charId].label}
                {isIncapacitated ? ' [KO]' : ''} ({roomLabel}
                {charInv.length > 0 ? ` · ${charInv.length} ${tBi(UI_COPY.ctrl_obj_short, locale)}` : ''})
              </button>
            );
          })}
        </div>

        <div className="control-group">
          {activeItems.length > 0 &&
            sameRoomCompanions.length > 0 &&
            activeItems.flatMap((itemId) =>
              sameRoomCompanions.map((targetId) => {
                const itemLabel = isMovieCampaign
                  ? getLocalizedPickupLabel(itemId, locale)
                  : ITEM_CREATIVE_META[itemId]?.label ?? itemId;
                return (
                  <button
                    key={`${itemId}->${targetId}`}
                    type="button"
                    className="btn btn-primary"
                    onClick={() => handleTransferItemToCompanion(itemId, targetId)}
                  >
                    {tBi(UI_COPY.ctrl_pass_prefix, locale)} {itemLabel} →{' '}
                    {CHARACTER_META[targetId].label}
                  </button>
                );
              }),
            )}
          {canDeliverToNpc && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleRunExchangeTransaction}
            >
              {locale === 'en' ? 'Hand Tape to Nidge' : 'Entregar Casete a Nidge'}
            </button>
          )}
          {sameRoomIncapacitated.map((targetId) => (
            <button
              key={`revive_${targetId}`}
              type="button"
              className="btn btn-primary"
              onClick={() => handleReviveCompanion(targetId)}
            >
              {tBi(UI_COPY.ctrl_revive_prefix, locale)} {CHARACTER_META[targetId].label}
            </button>
          ))}
          {latestCheckpoint && (
            <button
              type="button"
              className="btn btn-warn"
              onClick={handleRewindCheckpoint}
              title={`Checkpoint ${latestCheckpoint.id} (${latestCheckpoint.checksum.slice(0, 10)}…)`}
            >
              {tBi(UI_COPY.ctrl_rewind_prefix, locale)} ({latestCheckpoint.id})
            </button>
          )}
          <span className="meta-line">
            {tBi(UI_COPY.ctrl_in_room, locale)}{' '}
            <strong>
              {sameRoomCompanions.length > 0
                ? sameRoomCompanions.map((id) => CHARACTER_META[id].label).join(', ')
                : tBi(UI_COPY.ctrl_alone, locale)}
            </strong>
          </span>
        </div>
      </section>

      {showArtPreview ? (
        <ArtStylePreviewModal
          locale={locale}
          selectedStyle={livingArtStyle}
          selectedCharacterStyle={characterArtStyle}
          onSelectAndPlayStyle={handleSelectAndPlayArtStyle}
          onSelectCharacterStyle={handleSelectCharacterStyle}
          onClose={() => setShowArtPreview(false)}
        />
      ) : showPartySelector ? (
        <PartySelectorModal
          locale={locale}
          initialSelected={
            partyIds.length === 3
              ? partyIds
              : [ALL_CHARACTER_IDS[0], ALL_CHARACTER_IDS[1], ALL_CHARACTER_IDS[2]]
          }
          onConfirmParty={handleConfirmPartySelection}
          onStartMvpTwoMode={handleResetTechnicalState}
          onCancel={() => setShowPartySelector(false)}
        />
      ) : recoveryMode.active ? (
        <RecoveryScene
          locale={locale}
          saveManager={saveManager}
          slotKey={selectedSlotKey}
          lastErrorCode={recoveryMode.errorCode}
          diagnosticMessage={recoveryMode.diagnostic}
          onRetryLoad={handleLoad}
          onImportFile={handleImportSaveFileObject}
          onResetCleanState={handleResetTechnicalState}
          onExitRecovery={() => setRecoveryMode((prev) => ({ ...prev, active: false }))}
        />
      ) : isMovieCampaign ? (
        <CampaignStageView
          locale={locale}
          version={stateVersion}
          transaction={transaction}
          statusMessage={statusMessage}
          onStatusChange={setStatusMessage}
          onStateMutated={bumpState}
          livePositionRef={livePositionRef}
          cutsceneSnapshot={cutsceneSnapshot}
          onTriggerCutscene={handleTriggerCutscene}
          onSkipCutscene={handleSkipCutscene}
          allIncapacitated={allIncapacitated}
          onRewindCheckpoint={latestCheckpoint ? handleRewindCheckpoint : undefined}
          onTriggerHazard={handleTriggerHazard}
          onAdvanceToAct={handleAdvanceToAct}
          onStartNewGame={handleResetTechnicalState}
          livingArtStyle={livingArtStyle}
          characterArtStyle={characterArtStyle}
        />
      ) : (
        <GreyboxRoomView
          version={stateVersion}
          transaction={transaction}
          statusMessage={statusMessage}
          onStatusChange={setStatusMessage}
          onStateMutated={bumpState}
          livePositionRef={livePositionRef}
          cutsceneSnapshot={cutsceneSnapshot}
          onSkipCutscene={handleSkipCutscene}
          allIncapacitated={allIncapacitated}
          onRewindCheckpoint={latestCheckpoint ? handleRewindCheckpoint : undefined}
        />
      )}

      {showInspector && (
        <section className="inspector-grid" aria-label="Panel de depuración">
          <div className="panel">
            <div className="panel-header">
              <h2>Depuración · GameStateData v4 (Fuente Única)</h2>
              <span className="meta-line">
                SHA-256: <strong>{currentChecksum.slice(0, 16)}…</strong>
              </span>
            </div>
            <div className="control-row">
              <button type="button" className="btn" onClick={handleRunSuite}>
                Ejecutar Pruebas Core
              </button>
              <button
                type="button"
                className="btn btn-warn"
                disabled={allIncapacitated}
                onClick={handleTestIncapacitate}
              >
                Probar Muerte Reversible
              </button>
              <button type="button" className="btn" onClick={handleToggleLocale}>
                Idioma: {locale.toUpperCase()}
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => {
                  setShowPartySelector(false);
                  setRecoveryMode((prev) => ({
                    active: !prev.active,
                    errorCode: prev.errorCode,
                    diagnostic: saveLog,
                  }));
                }}
              >
                {recoveryMode.active ? 'Cerrar Recuperación' : 'Escena Recuperación'}
              </button>
            </div>
            <div className="meta-line">
              Flags: evidencia=<strong>{String(snapshot.flags[EVIDENCE_FLAG_ID] === true)}</strong> ·
              puzle=<strong>{String(snapshot.flags[PUZZLE_FLAG_ID] === true)}</strong> ·
              acceso=<strong>{String(snapshot.flags[ACCESS_FLAG_ID] === true)}</strong> ·
              entidad(<strong>{WORLD_ENTITY_GATE_ID}</strong>)=
              <strong>{snapshot.world_entities[WORLD_ENTITY_GATE_ID] ?? 'locked'}</strong>
            </div>
            <div className="meta-line">
              Variables: <strong>{JSON.stringify(snapshot.variables)}</strong> · Visitadas:{' '}
              <strong>{snapshot.visited_rooms.join(', ')}</strong>
            </div>
            <div className="control-row">
              <span className="meta-line">
                <strong>Saltar Capítulo:</strong>
              </span>
              {([0, 1, 2, 3, 4] as CampaignActIndex[]).map((actNum) => (
                <button
                  key={`jump_act_${actNum}`}
                  type="button"
                  className={`btn ${isMovieCampaign && currentCampaignAct === actNum ? 'btn-primary' : ''}`}
                  onClick={() => {
                    if (!isMovieCampaign) {
                      gameState.replaceWithCandidate(createMovieCampaignState(partyIds.length === 3 ? partyIds : undefined, actNum));
                      bumpState();
                    } else {
                      handleAdvanceToAct(actNum);
                    }
                  }}
                >
                  {actNum === 0
                    ? 'Prólogo 24'
                    : actNum === 1
                      ? 'Acto I (94)'
                      : actNum === 2
                        ? 'Acto II (95)'
                        : actNum === 3
                          ? 'Acto III (97)'
                          : 'Epílogo 24'}
                </button>
              ))}
              <button type="button" className="btn" onClick={handleStartLegacyGreybox}>
                Modo Prototipo 3 Salas
              </button>
            </div>
            <div className="meta-line">
              Auditoría Película Completa:{' '}
              <strong>
                {movieAudit.valid
                  ? `PASS (${movieAudit.solvableTeamsCount}/${movieAudit.totalTeamsTested} equipos · 15 salas)`
                  : `FAIL (${movieAudit.errors.join('; ')})`}
              </strong>{' '}
              · Prototipo Legacy:{' '}
              <strong>
                {worldAudit.valid
                  ? `PASS (${worldAudit.solvableTeamsCount}/${worldAudit.totalTeamsTested})`
                  : `FAIL (${worldAudit.errors.join('; ')})`}
              </strong>
            </div>
            <div className="meta-line">
              {WORLD_OWNER}: [{(snapshot.inventories[WORLD_OWNER] ?? []).join(', ')}] ·{' '}
              {WORLD_B_OWNER}: [{(snapshot.inventories[WORLD_B_OWNER] ?? []).join(', ')}] ·{' '}
              {NPC_OWNER}: [{(snapshot.inventories[NPC_OWNER] ?? []).join(', ')}]
            </div>
            <pre className="mono-box">{encodedState}</pre>
          </div>

          <div className="panel">
            <div className="panel-header">
              <h2>Transacciones Atómicas & Persistencia Multi-Slot</h2>
            </div>

            <div className="control-row">
              <label htmlFor="failure-select" className="meta-line">
                Inyección de fallo:
              </label>
              <select
                id="failure-select"
                className="select-input"
                value={failurePoint}
                onChange={(e) => setFailurePoint(e.target.value as FailurePoint)}
              >
                <option value={FailurePoint.NONE}>FailurePoint.NONE (Éxito)</option>
                <option value={FailurePoint.BEFORE_CHANGES}>BEFORE_CHANGES (Rollback)</option>
                <option value={FailurePoint.AFTER_INVENTORY}>AFTER_INVENTORY (Rollback)</option>
                <option value={FailurePoint.AFTER_FLAG}>AFTER_FLAG (Rollback)</option>
              </select>
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleRunExchangeTransaction}
              >
                Probar TestExchangeAction
              </button>
            </div>
            <pre className="mono-box">{txLog}</pre>

            <div className="control-row">
              <label htmlFor="slot-select" className="meta-line">
                Slot activo:
              </label>
              <select
                id="slot-select"
                className="select-input"
                value={selectedSlotKey}
                onChange={(e) => setSelectedSlotKey(e.target.value)}
              >
                {STANDARD_SAVE_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slotRegistry.getSlotLabel(slot)}
                  </option>
                ))}
              </select>
              <span className="meta-line">
                Estado:{' '}
                <strong>
                  {slotSummary.valid
                    ? `Válido (${slotSummary.activeCharacterId} @ ${slotSummary.activeRoomId}, flags=${slotSummary.solvedFlagsCount})`
                    : slotSummary.corrupted
                      ? 'CORRUPTO'
                      : 'Vacío'}
                </strong>
              </span>
            </div>

            <div className="control-row">
              <button type="button" className="btn btn-primary" onClick={handleSave}>
                Guardar (.tmp → .bak → primary)
              </button>
              <button type="button" className="btn" onClick={handleLoad}>
                Cargar / Recuperar
              </button>
              <button type="button" className="btn" onClick={handleDownloadSaveEnvelope}>
                Exportar Save JSON
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => fileInputRef.current?.click()}
              >
                Importar Save JSON
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                style={{ display: 'none' }}
                onChange={handleImportSaveFile}
              />
              <button type="button" className="btn btn-warn" onClick={handleCorruptPrimary}>
                Corromper Primario
              </button>
              <button type="button" className="btn btn-warn" onClick={handleTamperChecksum}>
                Adulterar SHA-256
              </button>
              <button type="button" className="btn btn-danger" onClick={handleClearSaves}>
                Limpiar Slots
              </button>
            </div>
            <div className="meta-line">
              Primario: <strong>{saveManager.hasSlot(selectedSlotKey) ? 'Presente' : 'Ausente'}</strong>{' '}
              | Respaldo (.bak):{' '}
              <strong>{saveManager.hasSlot(`${selectedSlotKey}.bak`) ? 'Presente' : 'Ausente'}</strong>
            </div>
            <pre className="mono-box">{saveLog}</pre>
          </div>

          {suiteResults && (
            <div className="panel" style={{ gridColumn: '1 / -1' }}>
              <div className="panel-header">
                <h2>
                  Suite de Verificación Core (
                  {suiteResults.filter((r) => r.passed).length}/{suiteResults.length} aprobadas)
                </h2>
              </div>
              <div className="suite-list">
                {suiteResults.map((item) => (
                  <div key={item.name} className="suite-item">
                    <span>{item.name}</span>
                    <span className={item.passed ? 'suite-pass' : 'suite-fail'}>
                      {item.passed ? 'PASS' : `FAIL: ${item.detail}`}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}
    </main>
  );
};
