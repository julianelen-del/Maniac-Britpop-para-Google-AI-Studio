import React, { useEffect, useRef, useState } from 'react';
import { soundEngine } from '../core/audio/soundEngine';
import {
  CAMPAIGN_ACT_VAR,
  CAMPAIGN_EXTRA_FLAGS,
  CAMPAIGN_HOTSPOTS,
  CAMPAIGN_NPCS,
  CAMPAIGN_PICKUPS,
  CampaignActIndex,
  CampaignDialogueOption,
  CampaignStageDialogue,
  CampaignStageHotspot,
  CampaignStageNpc,
  CampaignStagePickup,
  attemptCampaignPuzzle,
  checkValidPartyIds,
  evaluateCampaignEnding,
  getCampaignAct,
  getCampaignCompanionBanter,
  getCampaignNpcDialogue,
  getCampaignRoomLabel,
  getLocalizedDoorLabel,
  getLocalizedEndingCard,
  getLocalizedHotspot,
  getLocalizedNpc,
  getLocalizedPickup,
  getLocalizedPickupInspect,
  getLocalizedPickupLabel,
  getRoomDynamicVisuals,
  isDoorAllowedInAct,
} from '../core/campaign/fullMovieCampaign';
import {
  MOVIE_FLAGS,
  MOVIE_ITEMS,
  MOVIE_ROOMS,
  MOVIE_ROOM_IDS,
  MOVIE_WORLD_OWNER,
  MovieRoomId,
} from '../core/creative/movieScriptBlueprint';
import { CutsceneDefinition, CutsceneSnapshot } from '../core/engine/cutsceneRunner';
import { getCharacterStatus } from '../core/engine/fateEngine';
import { clampToWalkArea, findPathInRoom, hasLineOfSight } from '../core/engine/navigationGraph';
import { computeDepthScale, sortRenderablesByDepth } from '../core/engine/viewportCamera';
import {
  APPROACH_OFFSET,
  CHARACTER_META,
  CharacterId,
  DOOR_INTERACT_DISTANCE,
  DoorDefinition,
  MOVE_SPEED,
  PICKUP_DISTANCE,
  ROOM_HEIGHT,
  ROOM_WIDTH,
  Vec2,
  WalkBounds,
  distanceBetween,
} from '../core/greybox/greyboxLogic';
import { UI_COPY, tBi } from '../core/i18n/britpopLocale';
import { SupportedLocale } from '../core/persistence/settingsManager';
import { gameState } from '../core/state/gameStateStore';
import { StateTransaction } from '../core/state/stateTransaction';
import { CharacterArtStyleId, LivingArtStyleId, getRoomArtImageUrl } from './artStyleAssets';
import { ArchitecturalRoomBackdrop } from './ArchitecturalRoomBackdrop';
import { CharacterSprite } from './CharacterSprite';
import { IllustratedRoomAnimatedProps } from './IllustratedRoomAnimatedProps';
import { KitchenAnimatedProps } from './KitchenAnimatedProps';
import { LivingRoomAnimatedProps } from './LivingRoomAnimatedProps';
import { NpcFigureSprite } from './NpcFigureSprite';
import { PaintedHorizonBackdrop } from './PaintedHorizonBackdrop';
import { PorchAnimatedProps } from './PorchAnimatedProps';
import {
  buildArchitecturalDoors,
  getRoomStageLayout,
} from './RoomStageConfig';
import { CharacterActionKind, CharacterFacing } from './SitcomRigSprite';
import { SohoAndCamdenAnimatedProps } from './SohoAndCamdenAnimatedProps';

function resolveTrajectoryFacing(
  dx: number,
  dy: number,
  prevFacing?: CharacterFacing,
): CharacterFacing | null {
  if (Math.hypot(dx, dy) < 2.0) return null;
  const adx = Math.abs(dx);
  const backRatio = prevFacing === 'back' ? 0.85 : 1.15;
  const frontRatio = prevFacing === 'front' ? 1.05 : 1.42;
  if (dy < -adx * backRatio) return 'back';
  if (dy > adx * frontRatio) return 'front';
  return dx < 0 ? 'left' : 'right';
}

function resolveDirectionalFacing(fromPos: Vec2, targetPos: Vec2): CharacterFacing {
  const dx = targetPos.x - fromPos.x;
  const dy = targetPos.y - fromPos.y;
  if (dy < -36 && Math.abs(dx) < 165) return 'back';
  if (dy >= 16 && Math.abs(dx) < 55) return 'front';
  return dx < 0 ? 'left' : 'right';
}


interface CampaignStageViewProps {
  locale: SupportedLocale;
  version: number;
  transaction: StateTransaction;
  statusMessage: string;
  onStatusChange: (message: string) => void;
  onStateMutated: () => void;
  livePositionRef: React.MutableRefObject<{ charId: CharacterId; pos: Vec2 } | null>;
  cutsceneSnapshot?: CutsceneSnapshot;
  onTriggerCutscene: (cutscene: CutsceneDefinition) => void;
  onSkipCutscene?: () => void;
  allIncapacitated?: boolean;
  onRewindCheckpoint?: () => void;
  onTriggerHazard?: (
    hazardId: 'hazard_darkroom_fumes' | 'hazard_club_breaker' | 'hazard_tube_shutter',
  ) => void;
  onAdvanceToAct: (targetAct: CampaignActIndex) => void;
  onStartNewGame: () => void;
  livingArtStyle?: LivingArtStyleId;
  characterArtStyle?: CharacterArtStyleId;
}

export const CampaignStageView: React.FC<CampaignStageViewProps> = ({
  locale,
  version,
  transaction,
  statusMessage,
  onStatusChange,
  onStateMutated,
  livePositionRef,
  cutsceneSnapshot,
  onTriggerCutscene,
  onSkipCutscene,
  allIncapacitated = false,
  onRewindCheckpoint,
  onTriggerHazard,
  onAdvanceToAct,
  onStartNewGame,
  livingArtStyle = 'cartoon_ink',
  characterArtStyle = 'warm_indie_sitcom',
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);

  const snapshot = gameState.getStateSnapshot();
  const currentAct = getCampaignAct(snapshot);
  const validParty = checkValidPartyIds(snapshot.selected_character_ids);
  const partyIds: CharacterId[] =
    validParty.length > 0 ? validParty : ['character_test_a', 'character_test_b', 'character_test_c'];

  const activeCharId: CharacterId = partyIds.includes(snapshot.active_character_id as CharacterId)
    ? (snapshot.active_character_id as CharacterId)
    : partyIds[0];

  const storedRoomId: MovieRoomId = MOVIE_ROOM_IDS.includes(
    snapshot.character_rooms[activeCharId] as MovieRoomId,
  )
    ? (snapshot.character_rooms[activeCharId] as MovieRoomId)
    : 'scene_house_empty_2024';

  const activeRoomId: MovieRoomId =
    cutsceneSnapshot?.active &&
    cutsceneSnapshot.focusRoomId &&
    MOVIE_ROOM_IDS.includes(cutsceneSnapshot.focusRoomId as MovieRoomId)
      ? (cutsceneSnapshot.focusRoomId as MovieRoomId)
      : storedRoomId;

  const baseRoom = MOVIE_ROOMS[activeRoomId];
  const roomVisuals = getRoomDynamicVisuals(activeRoomId, currentAct, locale);
  const roomArtUrl = getRoomArtImageUrl(activeRoomId, livingArtStyle);
  const isPaintedHorizon =
    livingArtStyle !== 'greybox' &&
    (activeRoomId === 'scene_house_roof' || activeRoomId === 'scene_primrose_hill');
  const isPaintedScene = Boolean(roomArtUrl) || isPaintedHorizon;
  const stageLayout = getRoomStageLayout(activeRoomId, livingArtStyle, isPaintedScene);

  const activeWalkBounds = stageLayout ? stageLayout.walkBounds : baseRoom.walkBounds;
  const activeObstacles = stageLayout ? stageLayout.obstacles : baseRoom.obstacles;

  const initialStoredPos = clampToWalkArea(
    activeWalkBounds,
    activeObstacles,
    snapshot.character_positions[activeCharId] ?? { x: 260, y: 540 },
  );

  const [activePos, setActivePos] = useState<Vec2>(initialStoredPos);
  const [waypointsView, setWaypointsView] = useState<Vec2[]>([]);
  const [targetIndicator, setTargetIndicator] = useState<Vec2 | null>(null);
  const [npcDialogue, setNpcDialogue] = useState<{
    npcId: CampaignStageNpc['id'];
    node: CampaignStageDialogue;
  } | null>(null);
  const [inspectMode, setInspectMode] = useState(false);
  const [selectedItem, setSelectedItem] = useState<string | null>(null);
  const [showHotspots, setShowHotspots] = useState(false);
  const [hoverLabel, setHoverLabel] = useState<string | null>(null);
  const [hoveredEntityId, setHoveredEntityId] = useState<string | null>(null);
  const [isActiveMoving, setIsActiveMoving] = useState(false);
  const [walkVisual, setWalkVisual] = useState<{ phase: number; speedRatio: number }>({
    phase: 0,
    speedRatio: 0,
  });
  const [gesturingCharId, setGesturingCharId] = useState<CharacterId | null>(null);
  const [charActionKinds, setCharActionKinds] = useState<Partial<Record<CharacterId, CharacterActionKind>>>({});
  const [charFacings, setCharFacings] = useState<Partial<Record<CharacterId, CharacterFacing>>>({
    character_test_a: 'front',
    character_test_b: 'front',
    character_test_c: 'front',
    character_test_d: 'front',
    character_test_e: 'front',
    character_test_f: 'front',
  });
  const charFacingsRef = useRef<Partial<Record<CharacterId, CharacterFacing>>>(charFacings);
  charFacingsRef.current = charFacings;
  const [dismissedBannerAct, setDismissedBannerAct] = useState<number | null>(null);
  const [debugWalkSpeed, setDebugWalkSpeed] = useState(1.0);
  const [debugLegAngle, setDebugLegAngle] = useState(21);
  const [showWalkTuners, setShowWalkTuners] = useState(true);

  const walkSpeedMultRef = useRef(debugWalkSpeed);
  walkSpeedMultRef.current = debugWalkSpeed;
  const activePosRef = useRef<Vec2>(initialStoredPos);
  const waypointsRef = useRef<Vec2[]>([]);
  const movingRef = useRef(false);
  const currentSpeedRef = useRef(0);
  const walkPhaseRef = useRef(0);
  const pendingDoorRef = useRef<DoorDefinition<MovieRoomId> | null>(null);
  const pendingActionRef = useRef<(() => void) | null>(null);
  const activeCharRef = useRef<CharacterId>(activeCharId);
  const activeRoomRef = useRef<MovieRoomId>(storedRoomId);
  const activeWalkBoundsRef = useRef<WalkBounds>(activeWalkBounds);
  const activeObstaclesRef = useRef<WalkBounds[]>(activeObstacles);
  activeWalkBoundsRef.current = activeWalkBounds;
  activeObstaclesRef.current = activeObstacles;
  const stageDepthScaleRef = useRef<{ minScale: number; maxScale: number }>(
    stageLayout?.depthScale ?? { minScale: 0.88, maxScale: 1.08 },
  );
  stageDepthScaleRef.current = stageLayout?.depthScale ?? { minScale: 0.88, maxScale: 1.08 };
  const livingArtStyleRef = useRef<LivingArtStyleId>(livingArtStyle);
  livingArtStyleRef.current = livingArtStyle;
  const hasRoomArtRef = useRef<boolean>(isPaintedScene);
  hasRoomArtRef.current = isPaintedScene;
  const gestureTimerRef = useRef<number | null>(null);
  const localeRef = useRef<SupportedLocale>(locale);
  localeRef.current = locale;

  const onStatusChangeRef = useRef(onStatusChange);
  const onStateMutatedRef = useRef(onStateMutated);
  const transactionRef = useRef(transaction);
  onStatusChangeRef.current = onStatusChange;
  onStateMutatedRef.current = onStateMutated;
  transactionRef.current = transaction;

  const triggerGesture = (
    charId: CharacterId,
    target?: number | Vec2,
    durationMs = 1550,
    actionKind: CharacterActionKind = 'examine',
  ) => {
    if (typeof target === 'number') {
      if (Math.abs(target - activePosRef.current.x) > 8) {
        const lookDir: CharacterFacing = target < activePosRef.current.x ? 'left' : 'right';
        setCharFacings((prev) => ({ ...prev, [charId]: lookDir }));
      }
    } else if (target) {
      const lookDir = resolveDirectionalFacing(activePosRef.current, target);
      setCharFacings((prev) => ({ ...prev, [charId]: lookDir }));
    }
    setCharActionKinds((prev) => ({ ...prev, [charId]: actionKind }));
    if (gestureTimerRef.current !== null) {
      window.clearTimeout(gestureTimerRef.current);
    }
    setGesturingCharId(charId);
    gestureTimerRef.current = window.setTimeout(() => {
      setGesturingCharId(null);
      gestureTimerRef.current = null;
    }, durationMs);
  };

  useEffect(() => {
    return () => {
      if (gestureTimerRef.current !== null) {
        window.clearTimeout(gestureTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const snap = gameState.getStateSnapshot();
    const party = checkValidPartyIds(snap.selected_character_ids);
    const charId: CharacterId =
      party.includes(snap.active_character_id as CharacterId)
        ? (snap.active_character_id as CharacterId)
        : party[0] ?? 'character_test_a';

    const roomId: MovieRoomId = MOVIE_ROOM_IDS.includes(snap.character_rooms[charId] as MovieRoomId)
      ? (snap.character_rooms[charId] as MovieRoomId)
      : 'scene_house_empty_2024';

    const targetRoom = MOVIE_ROOMS[roomId];
    const targetArtUrl = getRoomArtImageUrl(roomId, livingArtStyleRef.current);
    const targetIsPainted =
      Boolean(targetArtUrl) ||
      (livingArtStyleRef.current !== 'greybox' &&
        (roomId === 'scene_house_roof' || roomId === 'scene_primrose_hill'));
    const targetLayout = getRoomStageLayout(
      roomId,
      livingArtStyleRef.current,
      targetIsPainted,
    );
    const pos = clampToWalkArea(
      targetLayout ? targetLayout.walkBounds : targetRoom.walkBounds,
      targetLayout ? targetLayout.obstacles : targetRoom.obstacles,
      snap.character_positions[charId] ?? { x: 260, y: 540 },
    );

    const sameContext =
      activeCharRef.current === charId &&
      activeRoomRef.current === roomId &&
      !movingRef.current &&
      Math.hypot(pos.x - activePosRef.current.x, pos.y - activePosRef.current.y) <= 2;

    if (!sameContext) {
      activeCharRef.current = charId;
      activeRoomRef.current = roomId;
      activePosRef.current = pos;
      waypointsRef.current = [];
      movingRef.current = false;
      currentSpeedRef.current = 0;
      pendingDoorRef.current = null;
      pendingActionRef.current = null;
      livePositionRef.current = { charId, pos };
      setActivePos(pos);
      setIsActiveMoving(false);
      setWalkVisual({ phase: walkPhaseRef.current, speedRatio: 0 });
      setGesturingCharId(null);
      setWaypointsView([]);
      setTargetIndicator(null);
    }
    setNpcDialogue(null);
    setHoverLabel(null);
    setSelectedItem((prev) =>
      prev && (snap.inventories[charId] ?? []).includes(prev) ? prev : null,
    );
  }, [version, activeCharId, storedRoomId, livingArtStyle, livePositionRef]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) {
        return;
      }
      if (e.key === 'Tab') {
        e.preventDefault();
        setShowHotspots((prev) => !prev);
      } else if (e.key === 'Escape') {
        pendingDoorRef.current = null;
        pendingActionRef.current = null;
        setNpcDialogue(null);
        setInspectMode(false);
        setSelectedItem(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const commitCharacterPosition = (charId: CharacterId, pos: Vec2) => {
    const res = transactionRef.current.execute((candidate) => {
      candidate.character_positions[charId] = { x: Math.round(pos.x), y: Math.round(pos.y) };
      return {
        success: true,
        changes: [
          {
            type: 'character_moved',
            character_id: charId,
            position: candidate.character_positions[charId],
          },
        ],
      };
    });
    if (res.success) {
      onStateMutatedRef.current();
    }
  };

  const executeDoorTransition = (
    charId: CharacterId,
    fromRoomId: MovieRoomId,
    door: DoorDefinition<MovieRoomId>,
  ) => {
    const loc = localeRef.current;
    const snap = gameState.getStateSnapshot();
    const act = getCampaignAct(snap);
    const gate = isDoorAllowedInAct(fromRoomId, door.targetRoom, act, snap, loc);
    if (!gate.allowed) {
      soundEngine.play('locked');
      onStatusChangeRef.current(
        gate.lockReason ??
          (loc === 'en' ? 'Locked in this scene.' : 'Acceso cerrado en este momento.'),
      );
      return;
    }

    const targetRoomObj = MOVIE_ROOMS[door.targetRoom];
    const targetArtUrl = getRoomArtImageUrl(door.targetRoom, livingArtStyleRef.current);
    const targetIsPainted =
      Boolean(targetArtUrl) ||
      (livingArtStyleRef.current !== 'greybox' &&
        (door.targetRoom === 'scene_house_roof' || door.targetRoom === 'scene_primrose_hill'));
    const targetLayout = getRoomStageLayout(
      door.targetRoom,
      livingArtStyleRef.current,
      targetIsPainted,
    );
    const rawSpawn =
      targetLayout?.spawnOverrides?.[door.id] ??
      targetLayout?.defaultSpawn ??
      door.spawnPosition;
    const resolvedSpawn = clampToWalkArea(
      targetLayout ? targetLayout.walkBounds : targetRoomObj.walkBounds,
      targetLayout ? targetLayout.obstacles : targetRoomObj.obstacles,
      rawSpawn,
    );

    const res = transactionRef.current.execute((candidate) => {
      candidate.character_rooms[charId] = door.targetRoom;
      candidate.character_positions[charId] = {
        x: Math.round(resolvedSpawn.x),
        y: Math.round(resolvedSpawn.y),
      };
      if (fromRoomId === 'scene_house_empty_2024' && door.targetRoom === 'scene_house_porch') {
        candidate.variables[CAMPAIGN_ACT_VAR] = 1;
      }
      if (!candidate.visited_rooms.includes(door.targetRoom)) {
        candidate.visited_rooms.push(door.targetRoom);
      }
      return {
        success: true,
        changes: [
          {
            type: 'room_changed',
            character_id: charId,
            from_room: fromRoomId,
            to_room: door.targetRoom,
          },
        ],
      };
    });

    if (res.success) {
      setCharFacings((prev) => ({ ...prev, [charId]: 'front' }));
      soundEngine.play('door');
      const targetLabel = getCampaignRoomLabel(door.targetRoom, loc);
      onStatusChangeRef.current(
        loc === 'en'
          ? `${CHARACTER_META[charId].label} moved to ${targetLabel}.`
          : `${CHARACTER_META[charId].label} pasó a ${targetLabel}.`,
      );
      onStateMutatedRef.current();
    }
  };

  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const delta = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (movingRef.current && waypointsRef.current.length > 0) {
        const current = activePosRef.current;
        const currentChar = activeCharRef.current;

        // Advance smoothly across intermediate corners only when line-of-sight is clear
        while (waypointsRef.current.length > 1) {
          const dCorner = Math.hypot(
            waypointsRef.current[0].x - current.x,
            waypointsRef.current[0].y - current.y,
          );
          if (
            dCorner <= 14 &&
            hasLineOfSight(
              activeWalkBoundsRef.current,
              activeObstaclesRef.current,
              current,
              waypointsRef.current[1],
            )
          ) {
            waypointsRef.current.shift();
            setWaypointsView([...waypointsRef.current]);
          } else {
            break;
          }
        }

        const nextWaypoint = waypointsRef.current[0];
        const dx = nextWaypoint.x - current.x;
        const dy = nextWaypoint.y - current.y;
        const dist = Math.hypot(dx, dy);

        // Compute total remaining polyline distance so deceleration only occurs near final stop
        let totalRemaining = dist;
        for (let i = 0; i < waypointsRef.current.length - 1; i++) {
          totalRemaining += Math.hypot(
            waypointsRef.current[i + 1].x - waypointsRef.current[i].x,
            waypointsRef.current[i + 1].y - waypointsRef.current[i].y,
          );
        }

        const depthCfg = stageDepthScaleRef.current;
        const localScale = computeDepthScale(
          current.y,
          activeWalkBoundsRef.current,
          depthCfg.minScale,
          depthCfg.maxScale,
        );
        const perspectiveMaxSpeed =
          MOVE_SPEED * (0.38 + 0.38 * localScale) * walkSpeedMultRef.current;
        const decelFactor = totalRemaining < 44 ? Math.max(0.24, totalRemaining / 44) : 1;
        const desiredSpeed = perspectiveMaxSpeed * decelFactor;
        const accelRate = totalRemaining < 44 ? 1300 : 880;

        if (currentSpeedRef.current < desiredSpeed) {
          currentSpeedRef.current = Math.min(
            desiredSpeed,
            currentSpeedRef.current + accelRate * delta,
          );
        } else {
          currentSpeedRef.current = Math.max(
            desiredSpeed,
            currentSpeedRef.current - accelRate * delta,
          );
        }

        const stepDist = Math.min(Math.max(currentSpeedRef.current, 45) * delta, dist);

        if (waypointsRef.current.length === 1 && dist <= 4.5) {
          activePosRef.current = nextWaypoint;
          waypointsRef.current = [];
          movingRef.current = false;
          currentSpeedRef.current = 0;
          livePositionRef.current = { charId: currentChar, pos: nextWaypoint };
          setActivePos(nextWaypoint);
          setIsActiveMoving(false);
          setWalkVisual({ phase: walkPhaseRef.current, speedRatio: 0 });
          setWaypointsView([]);
          setTargetIndicator(null);

          const pendingDoor = pendingDoorRef.current;
          const pendingAction = pendingActionRef.current;
          if (pendingDoor) {
            pendingDoorRef.current = null;
            pendingActionRef.current = null;
            executeDoorTransition(currentChar, activeRoomRef.current, pendingDoor);
          } else if (pendingAction) {
            pendingActionRef.current = null;
            commitCharacterPosition(currentChar, nextWaypoint);
            pendingAction();
          } else {
            commitCharacterPosition(currentChar, nextWaypoint);
          }
        } else {
          const stepFacing = resolveTrajectoryFacing(dx, dy, charFacingsRef.current[currentChar]);
          if (stepFacing && charFacingsRef.current[currentChar] !== stepFacing) {
            charFacingsRef.current = { ...charFacingsRef.current, [currentChar]: stepFacing };
            setCharFacings((prev) =>
              prev[currentChar] === stepFacing ? prev : { ...prev, [currentChar]: stepFacing },
            );
          }

          const rawNext = {
            x: current.x + (dx / Math.max(dist, 0.001)) * stepDist,
            y: current.y + (dy / Math.max(dist, 0.001)) * stepDist,
          };
          const next = clampToWalkArea(
            activeWalkBoundsRef.current,
            activeObstaclesRef.current,
            rawNext,
          );
          const actualMoved = Math.hypot(next.x - current.x, next.y - current.y);
          const strideFloorPx = Math.max(58, 76 * localScale);
          walkPhaseRef.current += (actualMoved / strideFloorPx) * Math.PI;

          activePosRef.current = next;
          livePositionRef.current = { charId: currentChar, pos: next };
          setActivePos(next);
          setWalkVisual({
            phase: walkPhaseRef.current,
            speedRatio: Math.min(1, currentSpeedRef.current / Math.max(perspectiveMaxSpeed, 1)),
          });

          if (dist - stepDist <= 4.5 && waypointsRef.current.length > 1) {
            waypointsRef.current.shift();
            setWaypointsView([...waypointsRef.current]);
          }
        }
      }

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [livePositionRef]);

  const moveTo = (
    worldPosition: Vec2,
    doorToEnter: DoorDefinition<MovieRoomId> | null = null,
    onArriveAction: (() => void) | null = null,
  ) => {
    const path = findPathInRoom(
      activeWalkBounds,
      activeObstacles,
      activePosRef.current,
      worldPosition,
      stageLayout ? 12 : 20,
    );
    waypointsRef.current = path;
    const willMove = path.length > 0;
    movingRef.current = willMove;
    setIsActiveMoving(willMove);
    if (willMove) {
      setGesturingCharId(null);
      const nextFacing = resolveTrajectoryFacing(
        path[0].x - activePosRef.current.x,
        path[0].y - activePosRef.current.y,
        charFacingsRef.current[activeCharId],
      );
      if (nextFacing) {
        charFacingsRef.current = { ...charFacingsRef.current, [activeCharId]: nextFacing };
        setCharFacings((prev) => ({ ...prev, [activeCharId]: nextFacing }));
      }
    }
    pendingDoorRef.current = doorToEnter;
    pendingActionRef.current = onArriveAction;
    setWaypointsView([...path]);
    setTargetIndicator(path[path.length - 1] ?? null);
  };

  const handleStageClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (cutsceneSnapshot?.active || allIncapacitated) return;
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const worldX = ((e.clientX - rect.left) * ROOM_WIDTH) / rect.width;
    const worldY = ((e.clientY - rect.top) * ROOM_HEIGHT) / rect.height;
    setNpcDialogue(null);
    soundEngine.play('step');
    if (selectedItem) {
      setSelectedItem(null);
      onStatusChange(
        locale === 'en'
          ? 'Item tucked back into pocket.'
          : 'Objeto guardado de vuelta en el bolsillo.',
      );
      return;
    }
    moveTo({ x: worldX, y: worldY }, null);
  };

  const runPuzzleId = (puzzleId: NonNullable<CampaignStageHotspot['puzzleId']>) => {
    const snap = gameState.getStateSnapshot();
    const { effects, outcome } = attemptCampaignPuzzle(puzzleId, snap, activeCharId, locale);
    soundEngine.play(outcome.cue);

    if (outcome.triggeredHazardId && onTriggerHazard) {
      onTriggerHazard(outcome.triggeredHazardId);
      onStatusChange(outcome.message);
      return;
    }

    if (outcome.success && effects) {
      const res = transaction.execute((candidate) => {
        for (const ef of effects) {
          candidate.flags[ef.flagId] = ef.value;
        }
        if (puzzleId === 'puzle_pr_01_abrir_caja_2024') {
          candidate.variables[CAMPAIGN_ACT_VAR] = 1;
        }
        candidate.variables.interactions_count = (candidate.variables.interactions_count ?? 0) + 1;
        return { success: true, changes: [{ type: 'puzzle_solved', puzzle_id: puzzleId }] };
      });
      if (res.success) {
        setSelectedItem(null);
        onStatusChange(outcome.message);
        onStateMutated();
        if (outcome.triggerCutscene) {
          onTriggerCutscene(outcome.triggerCutscene);
        }
      }
    } else {
      onStatusChange(outcome.message);
    }
  };

  const executeHotspotAction = (hotspot: CampaignStageHotspot) => {
    const localized = getLocalizedHotspot(hotspot, locale);
    triggerGesture(activeCharId, localized.pos, 1550, 'use');
    if (localized.puzzleId) {
      runPuzzleId(localized.puzzleId);
      return;
    }

    if (localized.flagToSet) {
      transaction.execute((candidate) => {
        candidate.flags[localized.flagToSet!] = true;
        candidate.variables.interactions_count = (candidate.variables.interactions_count ?? 0) + 1;
        return { success: true, changes: [{ type: 'flag_changed', flag_id: localized.flagToSet }] };
      });
      onStateMutated();
    }
    soundEngine.play('pickup');
    onStatusChange(localized.useText);
  };

  const handleHotspotClick = (
    hotspot: CampaignStageHotspot,
    e: React.MouseEvent,
    forceInspect = false,
  ) => {
    e.stopPropagation();
    if (cutsceneSnapshot?.active || allIncapacitated) return;
    const localized = getLocalizedHotspot(hotspot, locale);

    if (forceInspect || inspectMode) {
      setInspectMode(false);
      triggerGesture(activeCharId, localized.pos, 1450, 'examine');
      onStatusChange(localized.lookText);
      return;
    }

    const walkTarget = clampToWalkArea(activeWalkBounds, activeObstacles, {
      x: localized.pos.x,
      y: localized.pos.y + 20,
    });

    if (distanceBetween(activePosRef.current, walkTarget) > PICKUP_DISTANCE + 15) {
      onStatusChange(
        locale === 'en'
          ? `Walking over to ${localized.label}...`
          : `Acercándose a ${localized.label}...`,
      );
      moveTo(walkTarget, null, () => {
        executeHotspotAction(localized);
      });
      return;
    }

    executeHotspotAction(localized);
  };

  const executePickup = (pickup: CampaignStagePickup) => {
    const localized = getLocalizedPickup(pickup, locale);
    const res = transaction.execute((candidate) => {
      const worldInv = candidate.inventories[MOVIE_WORLD_OWNER] ?? [];
      if (!worldInv.includes(localized.itemId)) {
        return { success: false, changes: [] };
      }
      worldInv.splice(worldInv.indexOf(localized.itemId), 1);
      if (!(activeCharId in candidate.inventories)) {
        candidate.inventories[activeCharId] = [];
      }
      candidate.inventories[activeCharId].push(localized.itemId);
      if (localized.itemId === MOVIE_ITEMS.polaroid1994) {
        candidate.flags[CAMPAIGN_EXTRA_FLAGS.polaroidPicked1994] = true;
      }
      candidate.variables.interactions_count = (candidate.variables.interactions_count ?? 0) + 1;
      return {
        success: true,
        changes: [
          {
            type: 'inventory_transfer',
            item_id: localized.itemId,
            from_owner: MOVIE_WORLD_OWNER,
            to_owner: activeCharId,
          },
        ],
      };
    });

    if (res.success) {
      soundEngine.play('pickup');
      onStatusChange(
        locale === 'en'
          ? `${CHARACTER_META[activeCharId].label} pocketed: ${localized.label}.`
          : `${CHARACTER_META[activeCharId].label} guardó: ${localized.label}.`,
      );
      onStateMutated();
    } else {
      onStatusChange(
        locale === 'en'
          ? 'The trio already has that item.'
          : 'Ese objeto ya lo lleva el grupo.',
      );
    }
  };

  const handlePickupClick = (
    pickup: CampaignStagePickup,
    e: React.MouseEvent,
    forceInspect = false,
  ) => {
    e.stopPropagation();
    if (cutsceneSnapshot?.active || allIncapacitated) return;
    const localized = getLocalizedPickup(pickup, locale);

    if (forceInspect || inspectMode) {
      setInspectMode(false);
      triggerGesture(activeCharId, localized.pos, 1450, 'examine');
      onStatusChange(localized.inspectText);
      return;
    }

    const walkTarget = clampToWalkArea(activeWalkBounds, activeObstacles, {
      x: localized.pos.x + (isPaintedScene ? 0 : APPROACH_OFFSET.x),
      y: localized.pos.y + (isPaintedScene ? 68 : APPROACH_OFFSET.y),
    });

    if (distanceBetween(activePosRef.current, walkTarget) > PICKUP_DISTANCE) {
      onStatusChange(
        locale === 'en'
          ? `Heading to ${localized.label}...`
          : `Acercándose a ${localized.label}...`,
      );
      moveTo(walkTarget, null, () => {
        triggerGesture(activeCharId, localized.pos, 1450, 'pickup');
        executePickup(localized);
      });
      return;
    }

    triggerGesture(activeCharId, localized.pos, 1450, 'pickup');
    executePickup(localized);
  };

  const handleDoorClick = (
    door: DoorDefinition<MovieRoomId>,
    e: React.MouseEvent,
    forceInspect = false,
  ) => {
    e.stopPropagation();
    if (cutsceneSnapshot?.active || allIncapacitated) return;
    setNpcDialogue(null);
    const targetRoomLabel = getCampaignRoomLabel(door.targetRoom, locale);

    if (forceInspect || inspectMode) {
      setInspectMode(false);
      onStatusChange(
        locale === 'en' ? `Route towards ${targetRoomLabel}.` : `Camino hacia ${targetRoomLabel}.`,
      );
      return;
    }

    const snap = gameState.getStateSnapshot();
    const gate = isDoorAllowedInAct(
      activeRoomId,
      door.targetRoom,
      getCampaignAct(snap),
      snap,
      locale,
    );
    if (!gate.allowed) {
      soundEngine.play('locked');
      onStatusChange(
        gate.lockReason ??
          (locale === 'en' ? 'Access locked in this scene.' : 'Acceso cerrado en este escena.'),
      );
      return;
    }

    const walkTarget = clampToWalkArea(activeWalkBounds, activeObstacles, door.approachPoint);

    if (distanceBetween(activePosRef.current, walkTarget) <= DOOR_INTERACT_DISTANCE) {
      executeDoorTransition(activeCharId, activeRoomId, door);
    } else {
      onStatusChange(
        locale === 'en'
          ? `Walking towards ${targetRoomLabel}...`
          : `Caminando hacia ${targetRoomLabel}...`,
      );
      moveTo(walkTarget, door);
    }
  };

  const handleNpcClick = (npc: CampaignStageNpc, e: React.MouseEvent, forceInspect = false) => {
    e.stopPropagation();
    if (cutsceneSnapshot?.active || allIncapacitated) return;
    const localized = getLocalizedNpc(npc, locale);

    if (forceInspect || inspectMode) {
      setInspectMode(false);
      triggerGesture(activeCharId, localized.pos, 1450, 'examine');
      onStatusChange(localized.inspectText);
      return;
    }

    const openDialogue = () => {
      const snap = gameState.getStateSnapshot();
      triggerGesture(activeCharId, localized.pos, 2200, 'talk');
      setNpcDialogue({
        npcId: localized.id,
        node: getCampaignNpcDialogue(localized.id, snap, activeCharId, locale),
      });
      onStatusChange(
        locale === 'en' ? `Speaking with ${localized.name}.` : `Hablando con ${localized.name}.`,
      );
    };

    const npcTarget = clampToWalkArea(activeWalkBounds, activeObstacles, {
      x: localized.pos.x + (activePosRef.current.x < localized.pos.x ? -58 : 58),
      y: localized.pos.y + 8,
    });

    if (distanceBetween(activePosRef.current, localized.pos) > PICKUP_DISTANCE + 25) {
      onStatusChange(
        locale === 'en'
          ? `Walking over to ${localized.name}...`
          : `Acercándose a ${localized.name}...`,
      );
      moveTo(npcTarget, null, openDialogue);
      return;
    }

    openDialogue();
  };

  const handleNpcOption = (action: CampaignDialogueOption['action']) => {
    if (!npcDialogue || action === 'close') {
      setNpcDialogue(null);
      return;
    }

    if (action === 'nidge_deliver_master') {
      setNpcDialogue(null);
      runPuzzleId('puzle_a2_rescate_master_nidge');
      return;
    }

    if (action === 'tamsin_stop_galley') {
      setNpcDialogue(null);
      runPuzzleId('puzle_a2_frenar_galera_soho');
      return;
    }

    if (action === 'damian_recover_sideb') {
      setNpcDialogue(null);
      runPuzzleId('puzle_a2_recuperar_cara_b');
      return;
    }

    const flagMap: Record<string, string> = {
      patel_help: CAMPAIGN_EXTRA_FLAGS.patelDuplicateGot1994,
      barney_tip: CAMPAIGN_EXTRA_FLAGS.barneyTipHeard1994,
      tamsin_publish_cynical: MOVIE_FLAGS.act2GalleyPublishedCynical,
      tracey_guestlist: CAMPAIGN_EXTRA_FLAGS.traceyGuestlistDeal1995,
      mick_breaker_tip: CAMPAIGN_EXTRA_FLAGS.mickBreakerTips1995,
      gid_talk: CAMPAIGN_EXTRA_FLAGS.gidClubChat1995,
    };

    const flagToSet = flagMap[action];
    if (!flagToSet) {
      setNpcDialogue(null);
      return;
    }

    const res = transaction.execute((candidate) => {
      candidate.flags[flagToSet] = true;
      if (action === 'tamsin_publish_cynical') {
        candidate.flags[MOVIE_FLAGS.act2GalleyStopped] = false;
      }
      candidate.variables.interactions_count = (candidate.variables.interactions_count ?? 0) + 1;
      return { success: true, changes: [{ type: 'flag_changed', flag_id: flagToSet }] };
    });

    if (res.success) {
      soundEngine.play(action === 'tamsin_publish_cynical' ? 'locked' : 'pickup');
      const updated = gameState.getStateSnapshot();
      setNpcDialogue({
        npcId: npcDialogue.npcId,
        node: getCampaignNpcDialogue(npcDialogue.npcId, updated, activeCharId, locale),
      });
      if (action === 'tamsin_publish_cynical') {
        onStatusChange(
          locale === 'en'
            ? 'Tamsin sent the cynical column to press. That scar will weigh on 1997.'
            : 'Tamsin mandó la crónica cínica a imprenta. Esa cicatriz pesará en 1997.',
        );
      }
      onStateMutated();
    }
  };

  const handleCompanionClick = (
    otherCharId: CharacterId,
    e: React.MouseEvent,
    forceInspect = false,
  ) => {
    e.stopPropagation();
    if (cutsceneSnapshot?.active || allIncapacitated) return;
    const snap = gameState.getStateSnapshot();
    if (getCharacterStatus(snap, otherCharId) === 'incapacitated') {
      onStatusChange(
        locale === 'en'
          ? `${CHARACTER_META[otherCharId].label} is out cold. Revive them from the top bar.`
          : `${CHARACTER_META[otherCharId].label} está incapacitado. Reanimalo desde la barra superior.`,
      );
      return;
    }

    const companionPos = snapshot.character_positions[otherCharId];
    if (forceInspect || inspectMode) {
      setInspectMode(false);
      triggerGesture(activeCharId, companionPos, 1750, 'talk');
      onStatusChange(getCampaignCompanionBanter(activeCharId, otherCharId, locale));
      return;
    }

    const activeInv = snap.inventories[activeCharId] ?? [];
    if (activeInv.length === 0) {
      triggerGesture(activeCharId, companionPos, 1750, 'talk');
      onStatusChange(getCampaignCompanionBanter(activeCharId, otherCharId, locale));
      return;
    }

    const itemToTransfer =
      selectedItem && activeInv.includes(selectedItem) ? selectedItem : activeInv[0];

    const res = transaction.execute((candidate) => {
      if (candidate.character_rooms[activeCharId] !== candidate.character_rooms[otherCharId]) {
        return { success: false, changes: [] };
      }
      const fromInv = candidate.inventories[activeCharId] ?? [];
      const idx = fromInv.indexOf(itemToTransfer);
      if (idx === -1) return { success: false, changes: [] };
      fromInv.splice(idx, 1);
      if (!(otherCharId in candidate.inventories)) candidate.inventories[otherCharId] = [];
      candidate.inventories[otherCharId].push(itemToTransfer);
      return {
        success: true,
        changes: [
          {
            type: 'inventory_transfer',
            item_id: itemToTransfer,
            from_owner: activeCharId,
            to_owner: otherCharId,
          },
        ],
      };
    });

    if (res.success) {
      triggerGesture(activeCharId, companionPos, 1450, 'use');
      soundEngine.play('transfer');
      setSelectedItem(null);
      const itemLabel = getLocalizedPickupLabel(itemToTransfer, locale);
      onStatusChange(
        locale === 'en'
          ? `${CHARACTER_META[activeCharId].label} handed "${itemLabel}" to ${CHARACTER_META[otherCharId].label}.`
          : `${CHARACTER_META[activeCharId].label} pasó "${itemLabel}" a ${CHARACTER_META[otherCharId].label}.`,
      );
      onStateMutated();
    }
  };

  const rawRoomHotspots = CAMPAIGN_HOTSPOTS.filter(
    (h) => h.roomId === activeRoomId && h.acts.includes(currentAct),
  ).map((h) => getLocalizedHotspot(h, locale));
  const roomHotspots = rawRoomHotspots.map((h) => {
    const override = stageLayout?.hotspotOverrides?.[h.id];
    return override ? { ...h, pos: override } : h;
  });

  const worldOwnedItems = snapshot.inventories[MOVIE_WORLD_OWNER] ?? [];
  const rawRoomPickups = CAMPAIGN_PICKUPS.filter(
    (p) =>
      p.roomId === activeRoomId &&
      p.acts.includes(currentAct) &&
      worldOwnedItems.includes(p.itemId),
  ).map((p) => getLocalizedPickup(p, locale));
  const roomPickups = rawRoomPickups.map((p) => {
    const override = stageLayout?.pickupOverrides?.[p.itemId];
    return override ? { ...p, pos: override } : p;
  });

  const effectiveDoors = stageLayout?.doorOverrides
    ? baseRoom.doors.map((door) => {
        const override = stageLayout.doorOverrides?.[door.id];
        return override
          ? { ...door, rect: override.rect, approachPoint: override.approachPoint }
          : door;
      })
    : livingArtStyle !== 'greybox'
      ? buildArchitecturalDoors(baseRoom.doors)
      : baseRoom.doors;

  const rawRoomNpcs = CAMPAIGN_NPCS.filter(
    (n) => n.roomId === activeRoomId && n.acts.includes(currentAct),
  ).map((n) => getLocalizedNpc(n, locale));
  const roomNpcs = rawRoomNpcs.map((n) => {
    const override = stageLayout?.npcOverrides?.[n.id];
    return override ? { ...n, pos: override } : n;
  });
  const activeItems = snapshot.inventories[activeCharId] ?? [];
  const visibleCharacters = partyIds.filter(
    (charId) => snapshot.character_rooms[charId] === activeRoomId,
  );

  const act1Completed =
    currentAct === 1 && snapshot.flags[CAMPAIGN_EXTRA_FLAGS.act1Completed] === true;
  const act2Completed =
    currentAct === 2 && snapshot.flags[CAMPAIGN_EXTRA_FLAGS.act2Completed] === true;
  const act3Completed =
    currentAct === 3 && snapshot.flags[CAMPAIGN_EXTRA_FLAGS.act3Completed] === true;
  const epilogueFinished =
    currentAct === 4 && snapshot.flags[MOVIE_FLAGS.epilogue2024Returned] === true;

  const endingEval = epilogueFinished ? evaluateCampaignEnding(snapshot) : null;
  const endingCard = endingEval?.ending?.id
    ? getLocalizedEndingCard(endingEval.ending.id, locale)
    : null;

  const canAdvanceAct =
    (act1Completed && 2) || (act2Completed && 3) || (act3Completed && 4) || null;
  const showActBanner =
    canAdvanceAct !== null &&
    dismissedBannerAct !== currentAct &&
    !cutsceneSnapshot?.active &&
    !npcDialogue &&
    !allIncapacitated;

  const pathPolylinePoints =
    waypointsView.length > 0
      ? [activePos, ...waypointsView].map((p) => `${Math.round(p.x)},${Math.round(p.y)}`).join(' ')
      : '';

  const armedItemLabel = selectedItem ? getLocalizedPickupLabel(selectedItem, locale) : null;

  return (
    <div className="stage-wrapper">
      <div className="control-strip" aria-label={tBi(UI_COPY.ctrl_pocket_of, locale)}>
        <div className="control-group">
          <span className="meta-line">
            <strong>
              {tBi(UI_COPY.ctrl_pocket_of, locale)} {CHARACTER_META[activeCharId].label}:
            </strong>
          </span>
          {activeItems.length === 0 ? (
            <span className="meta-line">{tBi(UI_COPY.ctrl_empty, locale)}</span>
          ) : (
            activeItems.map((itemId) => {
              const itemLabel = getLocalizedPickupLabel(itemId, locale);
              const itemInspect = getLocalizedPickupInspect(itemId, locale);
              const isArmed = selectedItem === itemId;
              return (
                <button
                  key={itemId}
                  type="button"
                  className={`btn ${isArmed ? 'btn-primary' : ''}`}
                  onClick={() => {
                    setInspectMode(false);
                    setSelectedItem((prev) => (prev === itemId ? null : itemId));
                  }}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    onStatusChange(itemInspect);
                  }}
                  title={tBi(UI_COPY.ctrl_default_hint, locale)}
                >
                  {isArmed ? `${tBi(UI_COPY.ctrl_in_hand, locale)} ${itemLabel}` : itemLabel}
                </button>
              );
            })
          )}
        </div>
        <div className="control-group">
          <span className="meta-line">
            {hoverLabel
              ? `${locale === 'en' ? 'Action' : 'Acción'}: ${hoverLabel}`
              : armedItemLabel
                ? locale === 'en'
                  ? `Click a flatmate in the room to hand over "${armedItemLabel}"`
                  : `Hacé clic en un compañero de sala para pasar "${armedItemLabel}"`
                : tBi(UI_COPY.ctrl_default_hint, locale)}
          </span>
          {canAdvanceAct && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setDismissedBannerAct(null);
                onAdvanceToAct(canAdvanceAct as CampaignActIndex);
              }}
            >
              {canAdvanceAct === 2
                ? tBi(UI_COPY.act_advance_2, locale)
                : canAdvanceAct === 3
                  ? tBi(UI_COPY.act_advance_3, locale)
                  : tBi(UI_COPY.act_advance_4, locale)}
            </button>
          )}
          <button
            type="button"
            className={`btn ${inspectMode ? 'btn-primary' : ''}`}
            onClick={() => {
              setSelectedItem(null);
              setInspectMode((prev) => !prev);
            }}
          >
            {inspectMode
              ? tBi(UI_COPY.ctrl_looking_target, locale)
              : tBi(UI_COPY.ctrl_look_mode, locale)}
          </button>
          <button
            type="button"
            className={`btn ${showHotspots ? 'btn-primary' : ''}`}
            onClick={() => setShowHotspots((prev) => !prev)}
          >
            {showHotspots ? tBi(UI_COPY.ctrl_hints_on, locale) : tBi(UI_COPY.ctrl_hints_off, locale)}
          </button>
        </div>
      </div>

      <div className="stage-frame">
        <svg
          ref={svgRef}
          className="stage-svg"
          viewBox={`0 0 ${ROOM_WIDTH} ${ROOM_HEIGHT}`}
          onClick={handleStageClick}
          onContextMenu={(e) => e.preventDefault()}
          role="img"
          aria-label={roomVisuals.title}
        >
          <rect x={0} y={0} width={1280} height={720} fill={roomVisuals.colors.background} />

          {roomArtUrl && (
            <image
              href={roomArtUrl}
              x={0}
              y={0}
              width={1280}
              height={620}
              preserveAspectRatio="xMidYMid slice"
            />
          )}

          {activeRoomId === 'scene_house_living' && livingArtStyle === 'cartoon_ink' && (
            <LivingRoomAnimatedProps
              locale={locale}
              activeCharId={activeCharId}
              onTvChannelChange={(comment) => {
                triggerGesture(activeCharId, { x: 818, y: 260 }, 1550, 'use');
                onStatusChange(comment);
              }}
              onHoverLabel={setHoverLabel}
            />
          )}

          {activeRoomId === 'scene_house_porch' && livingArtStyle === 'cartoon_ink' && (
            <PorchAnimatedProps />
          )}

          {activeRoomId === 'scene_house_kitchen' && livingArtStyle === 'cartoon_ink' && (
            <KitchenAnimatedProps />
          )}

          {livingArtStyle === 'cartoon_ink' && roomArtUrl && (
            <>
              <IllustratedRoomAnimatedProps roomId={activeRoomId} />
              <SohoAndCamdenAnimatedProps roomId={activeRoomId} />
            </>
          )}

          {/* Hand-inked & warm gouache London vistas for Roof & Primrose Hill */}
          {!roomArtUrl && isPaintedHorizon && (
            <PaintedHorizonBackdrop roomId={activeRoomId} />
          )}

          {/* Fallback architectural backdrop only for greybox / alt legacy styles */}
          {!isPaintedScene && (
            <ArchitecturalRoomBackdrop
              roomId={activeRoomId}
              currentAct={currentAct}
              locale={locale}
              colors={roomVisuals.colors}
              walkArea={activeWalkBounds}
            />
          )}

          {/* Demarcated furniture / wall obstacles */}
          {activeObstacles.map((obs, idx) => {
            const labelPair = stageLayout?.obstacleLabels?.[idx];
            const obsLabel = labelPair
              ? locale === 'en'
                ? labelPair.en
                : labelPair.es
              : locale === 'en'
                ? 'FURNITURE'
                : 'MOBILIARIO';
            const showObsVisual = !isPaintedScene || showHotspots;

            return (
              <g key={`obs_${idx}`} pointerEvents="none">
                <rect
                  x={obs.x}
                  y={obs.y}
                  width={obs.width}
                  height={obs.height}
                  fill={isPaintedScene ? 'transparent' : 'rgba(42, 32, 28, 0.72)'}
                  stroke={
                    isPaintedScene
                      ? showHotspots
                        ? 'rgba(255, 216, 107, 0.48)'
                        : 'transparent'
                      : 'rgb(168, 138, 102)'
                  }
                  strokeDasharray={isPaintedScene ? '4 4' : undefined}
                  strokeWidth={2}
                />
                {showObsVisual && (
                  <text
                    x={obs.x + obs.width / 2}
                    y={obs.y + obs.height / 2 + 4}
                    textAnchor="middle"
                    fill="rgb(224, 198, 166)"
                    fontSize={10}
                    fontWeight={700}
                  >
                    {obsLabel}
                  </text>
                )}
              </g>
            );
          })}

          {isPaintedScene && (
            <rect
              x={20}
              y={18}
              width={860}
              height={74}
              rx={8}
              fill="rgba(12, 15, 22, 0.72)"
              pointerEvents="none"
            />
          )}

          <text x={32} y={50} fill="rgb(224, 218, 236)" fontSize={22} fontWeight={700}>
            {roomVisuals.title}
          </text>
          <text x={32} y={80} fill="rgb(185, 182, 199)" fontSize={14}>
            {roomVisuals.subtitle}
          </text>

          {/* Doors */}
          {effectiveDoors.map((door) => {
            const gate = isDoorAllowedInAct(activeRoomId, door.targetRoom, currentAct, snapshot, locale);
            const isLocked = !gate.allowed;
            const doorLabel = getLocalizedDoorLabel(door, locale);
            const targetRoomLabel = getCampaignRoomLabel(door.targetRoom, locale);
            const isHighlighted = showHotspots || hoveredEntityId === door.id;
            const strokeColor = isLocked
              ? 'rgb(219, 102, 102)'
              : door.requiredFlag
                ? 'rgb(126, 231, 135)'
                : 'rgb(138, 162, 196)';
            const textColor = isLocked
              ? 'rgb(255, 168, 168)'
              : door.requiredFlag
                ? 'rgb(154, 245, 168)'
                : 'rgb(192, 214, 245)';

            return (
              <g
                key={door.id}
                onClick={(e) => handleDoorClick(door, e, false)}
                onContextMenu={(e) => {
                  e.preventDefault();
                  handleDoorClick(door, e, true);
                }}
                onMouseEnter={() => {
                  setHoveredEntityId(door.id);
                  setHoverLabel(
                    isLocked
                      ? `${doorLabel} (${locale === 'en' ? 'locked in this act' : 'cerrado en este acto'})`
                      : `${locale === 'en' ? 'Go to' : 'Ir a'} ${targetRoomLabel}`,
                  );
                }}
                onMouseLeave={() => {
                  setHoveredEntityId(null);
                  setHoverLabel(null);
                }}
                style={{ cursor: isLocked ? 'not-allowed' : 'pointer' }}
              >
                <rect
                  x={door.rect.x}
                  y={door.rect.y}
                  width={door.rect.width}
                  height={door.rect.height}
                  rx={isPaintedScene ? 0 : 4}
                  fill={
                    isPaintedScene
                      ? isHighlighted
                        ? 'rgba(20, 26, 38, 0.28)'
                        : 'rgba(20, 26, 38, 0.05)'
                      : isLocked
                        ? 'rgb(48, 28, 32)'
                        : 'rgb(34, 40, 52)'
                  }
                  stroke={
                    isPaintedScene
                      ? isHighlighted
                        ? strokeColor
                        : 'rgba(220, 234, 255, 0.28)'
                      : strokeColor
                  }
                  strokeDasharray={isPaintedScene ? '6 4' : undefined}
                  strokeWidth={isPaintedScene ? 2 : 2.5}
                />
                {!isPaintedScene && (
                  <>
                    <rect
                      x={door.rect.x + 8}
                      y={door.rect.y + 12}
                      width={Math.max(12, door.rect.width - 16)}
                      height={Math.max(20, door.rect.height - 24)}
                      fill="none"
                      stroke="rgba(255, 255, 255, 0.14)"
                      strokeWidth={1.5}
                      pointerEvents="none"
                    />
                    <circle
                      cx={door.rect.x + door.rect.width - 14}
                      cy={door.rect.y + door.rect.height * 0.54}
                      r={4}
                      fill="#e5c16c"
                      pointerEvents="none"
                    />
                  </>
                )}
                {(!isPaintedScene || isHighlighted) && (
                  <>
                    {isPaintedScene && (
                      <rect
                        x={door.rect.x + door.rect.width / 2 - 90}
                        y={door.rect.y - 28}
                        width={180}
                        height={22}
                        rx={5}
                        fill="rgba(12, 15, 22, 0.85)"
                        pointerEvents="none"
                      />
                    )}
                    <text
                      x={door.rect.x + door.rect.width / 2}
                      y={door.rect.y - 12}
                      textAnchor="middle"
                      fill={textColor}
                      fontSize={11.5}
                      fontWeight={700}
                    >
                      {doorLabel}
                    </text>
                  </>
                )}
              </g>
            );
          })}

          {pathPolylinePoints && (
            <polyline
              points={pathPolylinePoints}
              fill="none"
              stroke="rgba(160, 205, 255, 0.55)"
              strokeWidth={2}
              strokeDasharray="5 5"
              pointerEvents="none"
            />
          )}

          {targetIndicator && (
            <g transform={`translate(${targetIndicator.x}, ${targetIndicator.y})`} pointerEvents="none">
              <circle r={6} fill="none" stroke="rgba(160, 205, 255, 0.8)" strokeWidth={2} />
            </g>
          )}

          {/* Hotspots */}
          {roomHotspots.map((hotspot) => {
            const isHighlighted = showHotspots || hoveredEntityId === hotspot.id;
            return (
              <g
                key={hotspot.id}
                transform={`translate(${hotspot.pos.x}, ${hotspot.pos.y})`}
                onClick={(e) => handleHotspotClick(hotspot, e, false)}
                onContextMenu={(e) => {
                  e.preventDefault();
                  handleHotspotClick(hotspot, e, true);
                }}
                onMouseEnter={() => {
                  setHoveredEntityId(hotspot.id);
                  setHoverLabel(
                    `${locale === 'en' ? 'Examine / Use' : 'Examinar / Actuar en'} ${hotspot.label}`,
                  );
                }}
                onMouseLeave={() => {
                  setHoveredEntityId(null);
                  setHoverLabel(null);
                }}
                style={{ cursor: 'pointer' }}
              >
                <rect
                  x={-34}
                  y={-86}
                  width={68}
                  height={52}
                  rx={5}
                  fill={
                    isPaintedScene
                      ? isHighlighted
                        ? 'rgba(20, 26, 38, 0.34)'
                        : 'rgba(20, 26, 38, 0.06)'
                      : 'rgb(68, 76, 94)'
                  }
                  stroke={
                    isPaintedScene
                      ? isHighlighted
                        ? '#ffd86b'
                        : 'rgba(218, 232, 255, 0.32)'
                      : 'rgb(184, 202, 232)'
                  }
                  strokeDasharray={isPaintedScene ? '5 4' : undefined}
                  strokeWidth={2}
                />
                {(!isPaintedScene || isHighlighted) && (
                  <>
                    {isPaintedScene && (
                      <rect
                        x={-90}
                        y={-112}
                        width={180}
                        height={22}
                        rx={5}
                        fill="rgba(12, 15, 22, 0.85)"
                        pointerEvents="none"
                      />
                    )}
                    <text
                      x={0}
                      y={-96}
                      textAnchor="middle"
                      fill="rgb(218, 232, 255)"
                      fontSize={11}
                      fontWeight={700}
                      pointerEvents="none"
                    >
                      {hotspot.label}
                    </text>
                  </>
                )}
              </g>
            );
          })}

          {/* Rich narrative / era prop hotspots across ALL rooms */}
          {stageLayout &&
            stageLayout.narrativeProps.map((prop) => {
              const propLabel = locale === 'en' ? prop.labelEn : prop.labelEs;
              const isHighlighted = showHotspots || hoveredEntityId === prop.id;
              const speakPropComment = () => {
                triggerGesture(
                  activeCharId,
                  {
                    x: prop.rect.x + prop.rect.width / 2,
                    y: prop.rect.y + prop.rect.height / 2,
                  },
                  1550,
                  'examine',
                );
                const line =
                  locale === 'en'
                    ? prop.commentsEn[activeCharId] ?? prop.commentsEn.default
                    : prop.commentsEs[activeCharId] ?? prop.commentsEs.default;
                soundEngine.play('pickup');
                onStatusChange(line);
              };

              return (
                <g
                  key={prop.id}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (cutsceneSnapshot?.active || allIncapacitated) return;
                    if (inspectMode) {
                      setInspectMode(false);
                      speakPropComment();
                      return;
                    }
                    const target = clampToWalkArea(activeWalkBounds, activeObstacles, prop.walkTo);
                    if (distanceBetween(activePosRef.current, target) > PICKUP_DISTANCE + 20) {
                      onStatusChange(
                        locale === 'en'
                          ? `Walking over to ${propLabel}...`
                          : `Acercándose a ${propLabel}...`,
                      );
                      moveTo(target, null, speakPropComment);
                    } else {
                      speakPropComment();
                    }
                  }}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    if (cutsceneSnapshot?.active || allIncapacitated) return;
                    speakPropComment();
                  }}
                  onMouseEnter={() => {
                    setHoveredEntityId(prop.id);
                    setHoverLabel(
                      locale === 'en' ? `Inspect ${propLabel}` : `Observar: ${propLabel}`,
                    );
                  }}
                  onMouseLeave={() => {
                    setHoveredEntityId(null);
                    setHoverLabel(null);
                  }}
                  style={{ cursor: 'pointer' }}
                >
                  <rect
                    x={prop.rect.x}
                    y={prop.rect.y}
                    width={prop.rect.width}
                    height={prop.rect.height}
                    rx={6}
                    fill={isHighlighted ? 'rgba(255, 224, 138, 0.14)' : 'transparent'}
                    stroke={isHighlighted ? 'rgba(255, 224, 138, 0.65)' : 'transparent'}
                    strokeDasharray="5 4"
                    strokeWidth={1.8}
                  />
                  {isHighlighted && (
                    <>
                      <rect
                        x={prop.rect.x + prop.rect.width / 2 - 110}
                        y={prop.rect.y - 26}
                        width={220}
                        height={21}
                        rx={5}
                        fill="rgba(12, 15, 22, 0.88)"
                        pointerEvents="none"
                      />
                      <text
                        x={prop.rect.x + prop.rect.width / 2}
                        y={prop.rect.y - 11}
                        textAnchor="middle"
                        fill="#ffe29a"
                        fontSize={11}
                        fontWeight={700}
                        pointerEvents="none"
                      >
                        {propLabel}
                      </text>
                    </>
                  )}
                </g>
              );
            })}

          {/* Pickups */}
          {roomPickups.map((pickup) => (
            <g
              key={pickup.itemId}
              transform={`translate(${pickup.pos.x}, ${pickup.pos.y})`}
              onClick={(e) => handlePickupClick(pickup, e, false)}
              onContextMenu={(e) => {
                e.preventDefault();
                handlePickupClick(pickup, e, true);
              }}
              onMouseEnter={() => {
                setHoveredEntityId(pickup.itemId);
                setHoverLabel(`${locale === 'en' ? 'Pick up' : 'Recoger'} ${pickup.label}`);
              }}
              onMouseLeave={() => {
                setHoveredEntityId(null);
                setHoverLabel(null);
              }}
              style={{ cursor: 'pointer' }}
            >
              {isPaintedScene ? (
                <>
                  <circle
                    cx={0}
                    cy={0}
                    r={18}
                    fill="rgba(255, 216, 107, 0.14)"
                    stroke={
                      showHotspots || hoveredEntityId === pickup.itemId
                        ? '#ffd86b'
                        : 'rgba(255, 216, 107, 0.5)'
                    }
                    strokeDasharray="4 3"
                    strokeWidth={1.8}
                  />
                  {(showHotspots || hoveredEntityId === pickup.itemId) && (
                    <>
                      <rect
                        x={-96}
                        y={-42}
                        width={192}
                        height={21}
                        rx={5}
                        fill="rgba(12, 15, 22, 0.88)"
                        pointerEvents="none"
                      />
                      <text
                        x={0}
                        y={-27}
                        textAnchor="middle"
                        fill="rgb(255, 224, 140)"
                        fontSize={11.5}
                        fontWeight={700}
                        pointerEvents="none"
                      >
                        {pickup.label}
                      </text>
                    </>
                  )}
                </>
              ) : (
                <>
                  <rect
                    x={-20}
                    y={-14}
                    width={40}
                    height={28}
                    rx={4}
                    fill="rgb(235, 173, 46)"
                    stroke="#fff1c2"
                    strokeWidth={1.5}
                  />
                  <text
                    x={0}
                    y={-22}
                    textAnchor="middle"
                    fill="rgb(255, 224, 140)"
                    fontSize={12}
                    fontWeight={700}
                    pointerEvents="none"
                  >
                    {pickup.label}
                  </text>
                </>
              )}
            </g>
          ))}

          {/* NPCs */}
          {roomNpcs.map((npc) => {
            const npcScale = stageLayout
              ? computeDepthScale(
                  npc.pos.y,
                  activeWalkBounds,
                  stageLayout.depthScale.minScale,
                  stageLayout.depthScale.maxScale,
                )
              : 0.8;

            return (
              <NpcFigureSprite
                key={npc.id}
                npcId={npc.id}
                name={npc.name}
                x={npc.pos.x}
                y={npc.pos.y}
                scale={npcScale}
                useStylizedFigure={livingArtStyle !== 'greybox'}
                onClick={(e) => handleNpcClick(npc, e, false)}
                onContextMenu={(e) => {
                  e.preventDefault();
                  handleNpcClick(npc, e, true);
                }}
                onMouseEnter={() =>
                  setHoverLabel(`${locale === 'en' ? 'Talk to' : 'Hablar con'} ${npc.name}`)
                }
                onMouseLeave={() => setHoverLabel(null)}
              />
            );
          })}

          {/* Depth-sorted characters + foreground Table depth occlusion (Living & Kitchen) */}
          {(() => {
            const sortedChars = sortRenderablesByDepth(
              visibleCharacters.map((charId) => {
                const rawPos =
                  charId === activeCharId
                    ? activePos
                    : snapshot.character_positions[charId] ?? { x: 260, y: 540 };
                const clamped = clampToWalkArea(activeWalkBounds, activeObstacles, rawPos);
                return { id: charId, position: clamped };
              }),
            );

            const minScale = stageLayout ? stageLayout.depthScale.minScale : 0.88;
            const maxScale = stageLayout ? stageLayout.depthScale.maxScale : 1.08;
            const useSitcomSprites = livingArtStyle !== 'greybox';

            const renderChar = ({ id: charId, position: charPos }: { id: CharacterId; position: Vec2 }) => {
              const isActive = charId === activeCharId;
              const isIncapacitated = getCharacterStatus(snapshot, charId) === 'incapacitated';
              const meta = CHARACTER_META[charId];
              const scale = computeDepthScale(charPos.y, activeWalkBounds, minScale, maxScale);

              return (
                <CharacterSprite
                  key={charId}
                  charId={charId}
                  x={charPos.x}
                  y={charPos.y}
                  scale={scale}
                  isActive={isActive}
                  isIncapacitated={isIncapacitated}
                  isMoving={isActive && isActiveMoving}
                  isGesturing={gesturingCharId === charId && !(isActive && isActiveMoving)}
                  actionKind={
                    gesturingCharId === charId ? (charActionKinds[charId] ?? 'examine') : null
                  }
                  walkPhase={isActive ? walkVisual.phase : 0}
                  moveSpeedRatio={isActive ? walkVisual.speedRatio : 0}
                  facing={charFacings[charId] ?? 'front'}
                  legSwingMaxDeg={debugLegAngle}
                  useIllustratedSprite={useSitcomSprites}
                  characterArtStyle={characterArtStyle}
                  onClick={isActive ? undefined : (e) => handleCompanionClick(charId, e, false)}
                  onContextMenu={
                    isActive
                      ? undefined
                      : (e) => {
                          e.preventDefault();
                          handleCompanionClick(charId, e, true);
                        }
                  }
                  onMouseEnter={
                    isActive
                      ? undefined
                      : () =>
                          setHoverLabel(
                            armedItemLabel
                              ? locale === 'en'
                                ? `Give "${armedItemLabel}" to ${meta.label}`
                                : `Dar "${armedItemLabel}" a ${meta.label}`
                              : locale === 'en'
                                ? `Chat with ${meta.label}`
                                : `Charlar con ${meta.label}`,
                          )
                  }
                  onMouseLeave={isActive ? undefined : () => setHoverLabel(null)}
                />
              );
            };

            const occlusion =
              livingArtStyle === 'cartoon_ink' && roomArtUrl ? stageLayout?.occlusion : undefined;

            if (!occlusion || !roomArtUrl) {
              return sortedChars.map(renderChar);
            }

            const behindForeground = sortedChars.filter((c) => occlusion.isBehind(c.position));
            const inFrontForeground = sortedChars.filter((c) => !occlusion.isBehind(c.position));

            return (
              <>
                {behindForeground.map(renderChar)}
                <defs>
                  <clipPath id={occlusion.clipId}>
                    <path d={occlusion.clipPath} />
                  </clipPath>
                </defs>
                <image
                  href={roomArtUrl}
                  x={0}
                  y={0}
                  width={1280}
                  height={620}
                  preserveAspectRatio="xMidYMid slice"
                  clipPath={`url(#${occlusion.clipId})`}
                  pointerEvents="none"
                />
                {inFrontForeground.map(renderChar)}
              </>
            );
          })()}

          {showHotspots && (
            <g pointerEvents="none">
              {roomHotspots.map((h) => (
                <circle key={`ov_${h.id}`} cx={h.pos.x} cy={h.pos.y - 60} r={44} fill="none" stroke="#ffd86b" strokeDasharray="4 4" strokeWidth={2} />
              ))}
              {roomPickups.map((p) => (
                <circle key={`ov_${p.itemId}`} cx={p.pos.x} cy={p.pos.y} r={34} fill="none" stroke="#ffd86b" strokeDasharray="4 4" strokeWidth={2} />
              ))}
            </g>
          )}

          <rect x={0} y={620} width={1280} height={100} fill="rgb(17, 19, 25)" />
          <line x1={0} y1={620} x2={1280} y2={620} stroke="rgb(52, 58, 74)" strokeWidth={2} />
          <text x={32} y={664} fill="rgb(220, 224, 235)" fontSize={15} fontWeight={600}>
            {statusMessage}
          </text>
          <text x={32} y={696} fill="rgb(138, 146, 166)" fontSize={12.5}>
            {tBi(UI_COPY.ctrl_stage_footer, locale)}
          </text>
        </svg>

        {npcDialogue && (
          <div className="dialogue-overlay" role="dialog" aria-label={npcDialogue.node.speakerLabel}>
            <div className="dialogue-box">
              <div className="dialogue-speaker">{npcDialogue.node.speakerLabel}</div>
              <p className="dialogue-text">{npcDialogue.node.text}</p>
              <div className="dialogue-options">
                {npcDialogue.node.options.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    className={`btn ${opt.action !== 'close' ? 'btn-primary' : ''}`}
                    onClick={() => handleNpcOption(opt.action)}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {showActBanner && canAdvanceAct && (
          <div className="dialogue-overlay" role="status" aria-label={tBi(UI_COPY.banner_act1_title, locale)}>
            <div className="dialogue-box">
              <div className="dialogue-speaker">
                {canAdvanceAct === 2
                  ? tBi(UI_COPY.banner_act1_title, locale)
                  : canAdvanceAct === 3
                    ? tBi(UI_COPY.banner_act2_title, locale)
                    : tBi(UI_COPY.banner_act3_title, locale)}
              </div>
              <p className="dialogue-text">
                {canAdvanceAct === 2
                  ? tBi(UI_COPY.banner_act1_body, locale)
                  : canAdvanceAct === 3
                    ? tBi(UI_COPY.banner_act2_body, locale)
                    : tBi(UI_COPY.banner_act3_body, locale)}
              </p>
              <div className="dialogue-options">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    setDismissedBannerAct(null);
                    onAdvanceToAct(canAdvanceAct as CampaignActIndex);
                  }}
                >
                  {canAdvanceAct === 2
                    ? tBi(UI_COPY.banner_act1_cta, locale)
                    : canAdvanceAct === 3
                      ? tBi(UI_COPY.banner_act2_cta, locale)
                      : tBi(UI_COPY.banner_act3_cta, locale)}
                </button>
                <button
                  type="button"
                  className="btn"
                  onClick={() => setDismissedBannerAct(currentAct)}
                >
                  {tBi(UI_COPY.act_keep_exploring, locale)}
                </button>
              </div>
            </div>
          </div>
        )}

        {endingCard && endingEval && !cutsceneSnapshot?.active && !npcDialogue && (
          <div className="cutscene-overlay" role="dialog" aria-label={endingCard.title}>
            <div className="cutscene-box">
              <div className="cutscene-badge">{tBi(UI_COPY.ending_badge, locale)}</div>
              <div className="dialogue-speaker">{endingCard.title}</div>
              <div className="meta-line">
                <strong>{endingCard.songMotif}</strong> · {tBi(UI_COPY.ending_tone, locale)}{' '}
                {endingCard.tone}
              </div>
              <p className="dialogue-text">{endingCard.epilogueText}</p>
              <div className="ending-stats">
                <div>
                  <strong>{tBi(UI_COPY.ending_stat_trio, locale)}</strong>{' '}
                  {endingEval.summary.activeParty
                    .map((id) => CHARACTER_META[id as CharacterId]?.label ?? id)
                    .join(', ')}
                </div>
                <div>
                  <strong>{tBi(UI_COPY.ending_stat_rooms, locale)}</strong>{' '}
                  {endingEval.summary.visitedRoomsCount}/15
                </div>
                <div>
                  <strong>{tBi(UI_COPY.ending_stat_flags, locale)}</strong>{' '}
                  {endingEval.summary.solvedFlagsCount}
                </div>
                <div>
                  <strong>{tBi(UI_COPY.ending_stat_decisions, locale)}</strong>{' '}
                  {endingEval.summary.interactionsCount}
                </div>
              </div>
              <div className="dialogue-options">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => onAdvanceToAct(2)}
                >
                  {tBi(UI_COPY.ending_replay_act2, locale)}
                </button>
                <button type="button" className="btn" onClick={onStartNewGame}>
                  {tBi(UI_COPY.ending_new_game, locale)}
                </button>
              </div>
            </div>
          </div>
        )}

        {cutsceneSnapshot?.active && (
          <div className="cutscene-overlay" role="dialog" aria-label={tBi(UI_COPY.cutscene_badge, locale)}>
            <div className="cutscene-box">
              <div className="cutscene-badge">
                {tBi(UI_COPY.cutscene_badge, locale)}{' '}
                {Math.min(cutsceneSnapshot.stepIndex + 1, cutsceneSnapshot.totalSteps)}/
                {cutsceneSnapshot.totalSteps}
              </div>
              <div className="dialogue-speaker">
                {cutsceneSnapshot.currentLine?.speakerLabel ?? 'BRITPOP MANSION'}
              </div>
              <p className="dialogue-text">
                {cutsceneSnapshot.currentLine?.text ?? tBi(UI_COPY.cutscene_loading, locale)}
              </p>
              {cutsceneSnapshot.skippable && onSkipCutscene && (
                <div className="dialogue-options">
                  <button type="button" className="btn btn-primary" onClick={onSkipCutscene}>
                    {tBi(UI_COPY.cutscene_skip, locale)}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {allIncapacitated && (
          <div className="cutscene-overlay" role="alertdialog" aria-label={tBi(UI_COPY.fate_badge, locale)}>
            <div className="cutscene-box">
              <div className="cutscene-badge" style={{ color: '#ffb3b3' }}>
                {tBi(UI_COPY.fate_badge, locale)}
              </div>
              <div className="dialogue-speaker">{tBi(UI_COPY.fate_title, locale)}</div>
              <p className="dialogue-text">{tBi(UI_COPY.fate_body, locale)}</p>
              {onRewindCheckpoint && (
                <div className="dialogue-options">
                  <button type="button" className="btn btn-warn" onClick={onRewindCheckpoint}>
                    {tBi(UI_COPY.fate_rewind, locale)}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        <div
          className={`walk-tuner-card ${showWalkTuners ? '' : 'walk-tuner-card--collapsed'}`}
          onClick={(e) => e.stopPropagation()}
        >
          {showWalkTuners ? (
            <>
              <div className="walk-tuner-header">
                <span>
                  {locale === 'en' ? 'Walk Tuner (temp)' : 'Caminata (temporal)'}
                </span>
                <button
                  type="button"
                  className="walk-tuner-btn"
                  onClick={() => setShowWalkTuners(false)}
                >
                  {locale === 'en' ? 'Hide' : 'Ocultar'}
                </button>
              </div>
              <label className="walk-tuner-row">
                <span className="walk-tuner-label">
                  <span>{locale === 'en' ? 'Speed' : 'Velocidad'}</span>
                  <strong>{debugWalkSpeed.toFixed(2)}x</strong>
                </span>
                <input
                  type="range"
                  className="walk-tuner-range"
                  min={0.5}
                  max={2.0}
                  step={0.05}
                  value={debugWalkSpeed}
                  onChange={(e) => setDebugWalkSpeed(Number(e.target.value))}
                />
              </label>
              <label className="walk-tuner-row">
                <span className="walk-tuner-label">
                  <span>{locale === 'en' ? 'Leg angle' : 'Ángulo piernas'}</span>
                  <strong>{debugLegAngle}°</strong>
                </span>
                <input
                  type="range"
                  className="walk-tuner-range"
                  min={10}
                  max={34}
                  step={1}
                  value={debugLegAngle}
                  onChange={(e) => setDebugLegAngle(Number(e.target.value))}
                />
              </label>
              <div className="walk-tuner-actions">
                <button
                  type="button"
                  className="walk-tuner-btn"
                  onClick={() => {
                    setDebugWalkSpeed(1.0);
                    setDebugLegAngle(21);
                  }}
                >
                  {locale === 'en' ? 'Reset (1.0x / 21°)' : 'Reset (1.0x / 21°)'}
                </button>
              </div>
            </>
          ) : (
            <button
              type="button"
              className="walk-tuner-btn"
              onClick={() => setShowWalkTuners(true)}
            >
              {locale === 'en' ? 'Walk Tuner' : 'Ajustar caminata'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
