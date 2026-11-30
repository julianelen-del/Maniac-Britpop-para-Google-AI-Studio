import React, { useEffect, useRef, useState } from 'react';
import { soundEngine } from '../core/audio/soundEngine';
import {
  ITEM_CREATIVE_META,
  ROOM_HOTSPOT_LABELS,
  getCompanionBanter,
} from '../core/creative/britpopCatalog';
import { DialogueNode, getNpcDialogue } from '../core/dialogue/dialogueEngine';
import { CutsceneSnapshot } from '../core/engine/cutsceneRunner';
import { getCharacterStatus } from '../core/engine/fateEngine';
import { GREYBOX_INTERACTION_RULES } from '../core/engine/greyboxRules';
import { VerbId, resolveInteraction } from '../core/engine/interactionSystem';
import { clampToWalkArea, findPathInRoom } from '../core/engine/navigationGraph';
import { computeDepthScale, sortRenderablesByDepth } from '../core/engine/viewportCamera';
import {
  ACCESS_FLAG_ID,
  ALL_CHARACTER_IDS,
  APPROACH_OFFSET,
  CHARACTER_META,
  CharacterId,
  DOOR_INTERACT_DISTANCE,
  DoorDefinition,
  EVIDENCE_FLAG_ID,
  EVIDENCE_POSITION,
  ITEM_2_ID,
  ITEM_2_POSITION,
  ITEM_ID,
  ITEM_POSITION,
  MOVE_SPEED,
  NPC_OWNER,
  NPC_POSITION,
  PICKUP_DISTANCE,
  ROOMS,
  ROOM_A_ID,
  ROOM_B_ID,
  ROOM_C_ID,
  ROOM_HEIGHT,
  ROOM_IDS,
  ROOM_WIDTH,
  RoomId,
  Vec2,
  WORLD_B_OWNER,
  WORLD_ENTITY_EVIDENCE_ID,
  WORLD_ENTITY_GATE_ID,
  WORLD_OWNER,
  distanceBetween,
} from '../core/greybox/greyboxLogic';
import { gameState } from '../core/state/gameStateStore';
import { StateTransaction } from '../core/state/stateTransaction';
import { FailurePoint, TestExchangeAction } from '../core/state/testExchangeAction';

interface GreyboxRoomViewProps {
  version: number;
  transaction: StateTransaction;
  statusMessage: string;
  onStatusChange: (message: string) => void;
  onStateMutated: () => void;
  livePositionRef: React.MutableRefObject<{ charId: CharacterId; pos: Vec2 } | null>;
  cutsceneSnapshot?: CutsceneSnapshot;
  onSkipCutscene?: () => void;
  allIncapacitated?: boolean;
  onRewindCheckpoint?: () => void;
}

export const GreyboxRoomView: React.FC<GreyboxRoomViewProps> = ({
  version,
  transaction,
  statusMessage,
  onStatusChange,
  onStateMutated,
  livePositionRef,
  cutsceneSnapshot,
  onSkipCutscene,
  allIncapacitated = false,
  onRewindCheckpoint,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);

  const snapshot = gameState.getStateSnapshot();
  const partyIds = (
    snapshot.selected_character_ids.length > 0
      ? snapshot.selected_character_ids.filter((id) =>
          ALL_CHARACTER_IDS.includes(id as CharacterId),
        )
      : [ALL_CHARACTER_IDS[0], ALL_CHARACTER_IDS[1]]
  ) as CharacterId[];

  const activeCharId = (
    partyIds.includes(snapshot.active_character_id as CharacterId)
      ? snapshot.active_character_id
      : partyIds[0]
  ) as CharacterId;

  const storedRoomId = (
    ROOM_IDS.includes(snapshot.character_rooms[activeCharId] as RoomId)
      ? snapshot.character_rooms[activeCharId]
      : ROOM_A_ID
  ) as RoomId;

  const activeRoomId = (
    cutsceneSnapshot?.active &&
    cutsceneSnapshot.focusRoomId &&
    ROOM_IDS.includes(cutsceneSnapshot.focusRoomId as RoomId)
      ? cutsceneSnapshot.focusRoomId
      : storedRoomId
  ) as RoomId;

  const room = ROOMS[activeRoomId];
  const initialStoredPos = clampToWalkArea(
    room.walkBounds,
    room.obstacles,
    snapshot.character_positions[activeCharId] ?? { x: 260, y: 540 },
  );

  const [activePos, setActivePos] = useState<Vec2>(initialStoredPos);
  const [waypointsView, setWaypointsView] = useState<Vec2[]>([]);
  const [targetIndicator, setTargetIndicator] = useState<Vec2 | null>(null);
  const [dialogueNode, setDialogueNode] = useState<DialogueNode | null>(null);
  const [inspectMode, setInspectMode] = useState<boolean>(false);
  const [selectedItem, setSelectedItem] = useState<string | null>(null);
  const [showHotspots, setShowHotspots] = useState<boolean>(false);
  const [hoverLabel, setHoverLabel] = useState<string | null>(null);

  const activePosRef = useRef<Vec2>(initialStoredPos);
  const waypointsRef = useRef<Vec2[]>([]);
  const movingRef = useRef<boolean>(false);
  const pendingDoorRef = useRef<DoorDefinition | null>(null);
  const pendingActionRef = useRef<(() => void) | null>(null);
  const activeCharRef = useRef<CharacterId>(activeCharId);
  const activeRoomRef = useRef<RoomId>(storedRoomId);

  const onStatusChangeRef = useRef(onStatusChange);
  const onStateMutatedRef = useRef(onStateMutated);
  const transactionRef = useRef(transaction);
  onStatusChangeRef.current = onStatusChange;
  onStateMutatedRef.current = onStateMutated;
  transactionRef.current = transaction;

  useEffect(() => {
    const snap = gameState.getStateSnapshot();
    const party = (
      snap.selected_character_ids.length > 0
        ? snap.selected_character_ids.filter((id) =>
            ALL_CHARACTER_IDS.includes(id as CharacterId),
          )
        : [ALL_CHARACTER_IDS[0], ALL_CHARACTER_IDS[1]]
    ) as CharacterId[];
    const charId = (
      party.includes(snap.active_character_id as CharacterId)
        ? snap.active_character_id
        : party[0]
    ) as CharacterId;
    const roomId = (
      ROOM_IDS.includes(snap.character_rooms[charId] as RoomId)
        ? snap.character_rooms[charId]
        : ROOM_A_ID
    ) as RoomId;
    const targetRoom = ROOMS[roomId];
    const pos = clampToWalkArea(
      targetRoom.walkBounds,
      targetRoom.obstacles,
      snap.character_positions[charId] ?? { x: 260, y: 540 },
    );

    activeCharRef.current = charId;
    activeRoomRef.current = roomId;
    activePosRef.current = pos;
    waypointsRef.current = [];
    movingRef.current = false;
    pendingDoorRef.current = null;
    pendingActionRef.current = null;
    livePositionRef.current = { charId, pos };
    setActivePos(pos);
    setWaypointsView([]);
    setTargetIndicator(null);
    setDialogueNode(null);
    setHoverLabel(null);
    setSelectedItem((prev) =>
      prev && (snap.inventories[charId] ?? []).includes(prev) ? prev : null,
    );
  }, [version, activeCharId, storedRoomId, livePositionRef]);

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
        setDialogueNode(null);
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

  const executeDoorTransition = (charId: CharacterId, fromRoomId: RoomId, door: DoorDefinition) => {
    const snap = gameState.getStateSnapshot();
    if (door.requiredFlag && snap.flags[door.requiredFlag] !== true) {
      soundEngine.play('locked');
      onStatusChangeRef.current(
        'La puerta del Estudio sigue cerrada: dale el Casete Máster TDK a Nidge Henderson.',
      );
      return;
    }

    const res = transactionRef.current.execute((candidate) => {
      if (door.requiredFlag && candidate.flags[door.requiredFlag] !== true) {
        return { success: false, changes: [] };
      }
      candidate.character_rooms[charId] = door.targetRoom;
      candidate.character_positions[charId] = {
        x: door.spawnPosition.x,
        y: door.spawnPosition.y,
      };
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
      soundEngine.play('door');
      onStatusChangeRef.current(
        `${CHARACTER_META[charId].label} pasó a ${ROOM_HOTSPOT_LABELS[door.targetRoom]}.`,
      );
      onStateMutatedRef.current();
    }
  };

  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const delta = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      if (movingRef.current && waypointsRef.current.length > 0) {
        const current = activePosRef.current;
        const nextWaypoint = waypointsRef.current[0];
        const currentRoom = ROOMS[activeRoomRef.current];
        const currentChar = activeCharRef.current;
        const dx = nextWaypoint.x - current.x;
        const dy = nextWaypoint.y - current.y;
        const dist = Math.hypot(dx, dy);

        if (dist <= 6.0) {
          activePosRef.current = nextWaypoint;
          waypointsRef.current.shift();
          livePositionRef.current = { charId: currentChar, pos: nextWaypoint };
          setActivePos(nextWaypoint);
          setWaypointsView([...waypointsRef.current]);

          if (waypointsRef.current.length === 0) {
            movingRef.current = false;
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
          }
        } else {
          const stepDist = Math.min(MOVE_SPEED * delta, dist);
          const next = clampToWalkArea(currentRoom.walkBounds, currentRoom.obstacles, {
            x: current.x + (dx / dist) * stepDist,
            y: current.y + (dy / dist) * stepDist,
          });
          activePosRef.current = next;
          livePositionRef.current = { charId: currentChar, pos: next };
          setActivePos(next);
        }
      }

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [livePositionRef]);

  const moveTo = (
    worldPosition: Vec2,
    doorToEnter: DoorDefinition | null = null,
    onArriveAction: (() => void) | null = null,
  ) => {
    const path = findPathInRoom(
      room.walkBounds,
      room.obstacles,
      activePosRef.current,
      worldPosition,
    );
    waypointsRef.current = path;
    movingRef.current = path.length > 0;
    pendingDoorRef.current = doorToEnter;
    pendingActionRef.current = onArriveAction;
    setWaypointsView([...path]);
    setTargetIndicator(path[path.length - 1] ?? null);
  };

  const tryVerbRule = (
    verb: VerbId,
    kind: 'hotspot' | 'world_item' | 'door' | 'npc',
    targetId: string,
    secondaryItemId?: string,
  ): boolean => {
    const resolution = resolveInteraction(
      gameState,
      transaction,
      {
        verb,
        target: { kind, id: targetId },
        secondaryItemId,
        actorId: activeCharId,
      },
      GREYBOX_INTERACTION_RULES,
    );

    if (resolution.handled) {
      if (resolution.audioCue) {
        soundEngine.play(resolution.audioCue);
      }
      onStatusChange(resolution.message);
      if (resolution.success) {
        setSelectedItem(null);
        onStateMutated();
      }
      return true;
    }

    if (verb !== 'WALK_TO' && verb !== 'PICK_UP' && verb !== 'TALK_TO') {
      onStatusChange(resolution.message);
      return true;
    }
    return false;
  };

  const handleStageClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (cutsceneSnapshot?.active || allIncapacitated) return;
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const worldX = ((e.clientX - rect.left) * ROOM_WIDTH) / rect.width;
    const worldY = ((e.clientY - rect.top) * ROOM_HEIGHT) / rect.height;
    setDialogueNode(null);
    soundEngine.play('step');
    if (selectedItem) {
      setSelectedItem(null);
      onStatusChange('Objeto guardado de vuelta en el bolsillo.');
      return;
    }
    moveTo({ x: worldX, y: worldY }, null);
  };

  const executeEvidenceInteraction = (examineOnly: boolean) => {
    const snap = gameState.getStateSnapshot();
    if (!examineOnly && snap.flags[EVIDENCE_FLAG_ID] === true) {
      onStatusChange(
        'Contestador y recorte del Daily Mirror ("Blur vs. Oasis" el lunes 14): ya escuchaste la pista.',
      );
      return;
    }
    tryVerbRule(examineOnly ? 'LOOK_AT' : 'USE', 'hotspot', WORLD_ENTITY_EVIDENCE_ID);
  };

  const handleEvidenceClick = (e: React.MouseEvent, forceInspect = false) => {
    e.stopPropagation();
    if (cutsceneSnapshot?.active || allIncapacitated || activeRoomId !== ROOM_A_ID) return;

    const shouldInspect = forceInspect || inspectMode;
    if (shouldInspect) {
      setInspectMode(false);
      executeEvidenceInteraction(true);
      return;
    }

    const currentPos = activePosRef.current;
    if (distanceBetween(currentPos, EVIDENCE_POSITION) > PICKUP_DISTANCE) {
      onStatusChange('Acercándose al contestador y los recortes...');
      moveTo({ x: EVIDENCE_POSITION.x, y: EVIDENCE_POSITION.y + 20 }, null, () => {
        executeEvidenceInteraction(false);
      });
      return;
    }

    executeEvidenceInteraction(false);
  };

  const executeCollectWorldItem = (itemId: string, worldOwner: string) => {
    const currentPos = activePosRef.current;
    const res = transaction.execute((candidate) => {
      const worldInv = candidate.inventories[worldOwner] ?? [];
      if (!worldInv.includes(itemId)) {
        return { success: false, changes: [] };
      }
      worldInv.splice(worldInv.indexOf(itemId), 1);
      if (!(activeCharId in candidate.inventories)) {
        candidate.inventories[activeCharId] = [];
      }
      candidate.inventories[activeCharId].push(itemId);
      candidate.character_positions[activeCharId] = {
        x: Math.round(currentPos.x),
        y: Math.round(currentPos.y),
      };
      return {
        success: true,
        changes: [
          {
            type: 'inventory_transfer',
            item_id: itemId,
            from_owner: worldOwner,
            to_owner: activeCharId,
          },
        ],
      };
    });

    if (res.success) {
      soundEngine.play('pickup');
      const label = ITEM_CREATIVE_META[itemId]?.label ?? itemId;
      onStatusChange(`${CHARACTER_META[activeCharId].label} guardó ${label}.`);
      onStateMutated();
    } else {
      onStatusChange('No se pudo recoger el objeto.');
    }
  };

  const handleCollectWorldItem = (
    itemId: string,
    worldOwner: string,
    itemPos: Vec2,
    e: React.MouseEvent,
    forceInspect = false,
  ) => {
    e.stopPropagation();
    if (cutsceneSnapshot?.active || allIncapacitated) return;

    if (forceInspect || inspectMode) {
      setInspectMode(false);
      tryVerbRule('LOOK_AT', 'world_item', itemId);
      return;
    }

    const snap = gameState.getStateSnapshot();
    const inWorld = (snap.inventories[worldOwner] ?? []).includes(itemId);
    if (!inWorld) return;

    const currentPos = activePosRef.current;
    if (distanceBetween(currentPos, itemPos) > PICKUP_DISTANCE) {
      const label = ITEM_CREATIVE_META[itemId]?.label ?? itemId;
      onStatusChange(`Acercándose a ${label}...`);
      moveTo(
        {
          x: itemPos.x + APPROACH_OFFSET.x,
          y: itemPos.y + APPROACH_OFFSET.y,
        },
        null,
        () => executeCollectWorldItem(itemId, worldOwner),
      );
      return;
    }

    executeCollectWorldItem(itemId, worldOwner);
  };

  const handleDoorClick = (door: DoorDefinition, e: React.MouseEvent, forceInspect = false) => {
    e.stopPropagation();
    if (cutsceneSnapshot?.active || allIncapacitated) return;
    setDialogueNode(null);

    if (forceInspect || inspectMode) {
      setInspectMode(false);
      if (door.id === WORLD_ENTITY_GATE_ID) {
        tryVerbRule('LOOK_AT', 'door', door.id);
      } else {
        onStatusChange(`Puerta hacia ${ROOM_HOTSPOT_LABELS[door.targetRoom]}.`);
      }
      return;
    }

    const snap = gameState.getStateSnapshot();
    if (door.requiredFlag && snap.flags[door.requiredFlag] !== true) {
      soundEngine.play('locked');
      onStatusChange(
        'Estudio cerrado con doble llave: entregale el Casete Máster TDK a Nidge Henderson.',
      );
      return;
    }

    const currentPos = activePosRef.current;
    if (distanceBetween(currentPos, door.approachPoint) <= DOOR_INTERACT_DISTANCE) {
      executeDoorTransition(activeCharId, activeRoomId, door);
    } else {
      onStatusChange(`Caminando hacia ${ROOM_HOTSPOT_LABELS[door.targetRoom]}...`);
      moveTo(door.approachPoint, door);
    }
  };

  const executeNpcInteraction = (itemSnap: string | null) => {
    if (itemSnap) {
      const handled = tryVerbRule('GIVE', 'npc', NPC_OWNER, itemSnap);
      if (handled) return;
    }
    const snap = gameState.getStateSnapshot();
    const node = getNpcDialogue(snap, activeCharId);
    setDialogueNode(node);
    onStatusChange('Hablando con Nigel "Nidge" Henderson.');
  };

  const handleNpcClick = (e: React.MouseEvent, forceInspect = false) => {
    e.stopPropagation();
    if (cutsceneSnapshot?.active || allIncapacitated) return;

    if (forceInspect || inspectMode) {
      setInspectMode(false);
      tryVerbRule('LOOK_AT', 'npc', NPC_OWNER);
      return;
    }

    const itemSnap = selectedItem;
    const currentPos = activePosRef.current;
    if (distanceBetween(currentPos, NPC_POSITION) > PICKUP_DISTANCE + 25) {
      onStatusChange('Acercándose a Nidge Henderson...');
      moveTo({ x: NPC_POSITION.x + APPROACH_OFFSET.x, y: NPC_POSITION.y }, null, () => {
        executeNpcInteraction(itemSnap);
      });
      return;
    }

    executeNpcInteraction(itemSnap);
  };

  const handleDialogueOption = (actionType: 'deliver_item_test_1' | 'close') => {
    if (actionType === 'close') {
      setDialogueNode(null);
      onStatusChange('Conversación cerrada.');
      return;
    }

    const action = new TestExchangeAction(FailurePoint.NONE, activeCharId);
    const res = transaction.execute(action.apply);
    if (res.success) {
      soundEngine.play('unlock');
      const updatedSnap = gameState.getStateSnapshot();
      setDialogueNode(getNpcDialogue(updatedSnap, activeCharId));
      onStatusChange(
        `${CHARACTER_META[activeCharId].label} entregó el Casete Máster TDK a Nidge. ¡Estudio desbloqueado!`,
      );
      onStateMutated();
    } else {
      setDialogueNode(null);
      onStatusChange('No se pudo entregar el casete.');
    }
  };

  const handleOtherCharacterClick = (
    otherCharId: CharacterId,
    e: React.MouseEvent,
    forceInspect = false,
  ) => {
    e.stopPropagation();
    if (cutsceneSnapshot?.active || allIncapacitated) return;
    const snap = gameState.getStateSnapshot();
    if (getCharacterStatus(snap, otherCharId) === 'incapacitated') {
      onStatusChange(
        `${CHARACTER_META[otherCharId].label} está incapacitado (estado reversible). Usá "Reanimar" en la barra superior.`,
      );
      return;
    }

    if (forceInspect || inspectMode) {
      setInspectMode(false);
      onStatusChange(getCompanionBanter(activeCharId, otherCharId));
      return;
    }

    const activeInv = snap.inventories[activeCharId] ?? [];
    if (activeInv.length === 0) {
      onStatusChange(getCompanionBanter(activeCharId, otherCharId));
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
      if (idx === -1) {
        return { success: false, changes: [] };
      }
      fromInv.splice(idx, 1);
      if (!(otherCharId in candidate.inventories)) {
        candidate.inventories[otherCharId] = [];
      }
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
      soundEngine.play('transfer');
      setSelectedItem(null);
      const itemLabel = ITEM_CREATIVE_META[itemToTransfer]?.label ?? itemToTransfer;
      onStatusChange(
        `${CHARACTER_META[activeCharId].label} pasó ${itemLabel} a ${CHARACTER_META[otherCharId].label}.`,
      );
      onStateMutated();
    }
  };

  const handleStudioNoteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (cutsceneSnapshot?.active || allIncapacitated || activeRoomId !== ROOM_C_ID) return;
    soundEngine.play('unlock');
    onStatusChange(
      'Sobre encontrado junto al 4-pistas: "Pippa, si el lunes gana Blur o gana Oasis da igual; el casete era el mixtape con There Is a Light That Never Goes Out." — Jude (12 ago 1995).',
    );
  };

  const item1VisibleInA =
    activeRoomId === ROOM_A_ID && (snapshot.inventories[WORLD_OWNER] ?? []).includes(ITEM_ID);
  const item2VisibleInB =
    activeRoomId === ROOM_B_ID && (snapshot.inventories[WORLD_B_OWNER] ?? []).includes(ITEM_2_ID);
  const evidenceExamined = snapshot.flags[EVIDENCE_FLAG_ID] === true;
  const activeItems = snapshot.inventories[activeCharId] ?? [];
  const visibleCharacters = partyIds.filter(
    (charId) => snapshot.character_rooms[charId] === activeRoomId,
  );

  const pathPolylinePoints =
    waypointsView.length > 0
      ? [activePos, ...waypointsView].map((p) => `${Math.round(p.x)},${Math.round(p.y)}`).join(' ')
      : '';

  const armedItemLabel = selectedItem
    ? ITEM_CREATIVE_META[selectedItem]?.label ?? selectedItem
    : null;

  return (
    <div className="stage-wrapper">
      <div className="control-strip" aria-label="Bolsillo e interacción inteligente">
        <div className="control-group">
          <span className="meta-line">
            <strong>Bolsillo de {CHARACTER_META[activeCharId].label}:</strong>
          </span>
          {activeItems.length === 0 ? (
            <span className="meta-line">vacío</span>
          ) : (
            activeItems.map((itemId) => {
              const itemMeta = ITEM_CREATIVE_META[itemId];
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
                    onStatusChange(itemMeta?.inspectText ?? itemId);
                  }}
                  title="Clic izq.: usar/entregar · Clic der.: examinar"
                >
                  {isArmed ? `En mano: ${itemMeta?.label ?? itemId}` : itemMeta?.label ?? itemId}
                </button>
              );
            })
          )}
        </div>
        <div className="control-group">
          <span className="meta-line">
            {hoverLabel
              ? `Acción: ${hoverLabel}`
              : armedItemLabel
                ? `Hacé clic en Nidge o en un compañero para dar "${armedItemLabel}"`
                : 'Clic izq.: actuar · Clic der.: mirar'}
          </span>
          <button
            type="button"
            className={`btn ${inspectMode ? 'btn-primary' : ''}`}
            onClick={() => {
              setSelectedItem(null);
              setInspectMode((prev) => !prev);
            }}
            title="También podés usar clic derecho en cualquier objeto"
          >
            {inspectMode ? 'Mirando (clic en objetivo)' : 'Modo Mirar'}
          </button>
          <button
            type="button"
            className={`btn ${showHotspots ? 'btn-primary' : ''}`}
            onClick={() => setShowHotspots((prev) => !prev)}
            title="Atajo de teclado: Tab"
          >
            Pistas [Tab]: {showHotspots ? 'ON' : 'OFF'}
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
          aria-label={room.title}
        >
          {/* Background */}
          <rect x={0} y={0} width={1280} height={720} fill={room.colors.background} />

          {/* Architectural silhouette & 1995 props per room */}
          {activeRoomId === ROOM_A_ID && (
            <g pointerEvents="none">
              {/* Pósteres musicales en la pared del living */}
              <rect
                x={210}
                y={135}
                width={110}
                height={145}
                fill="rgb(38, 66, 98)"
                stroke="rgb(132, 166, 204)"
                strokeWidth={2}
              />
              <text x={265} y={204} textAnchor="middle" fill="#b7d7f7" fontSize={12} fontWeight={700}>
                PARKLIFE
              </text>
              <text x={265} y={222} textAnchor="middle" fill="#8fb3d9" fontSize={10}>
                1994 · BLUR
              </text>

              <rect
                x={345}
                y={145}
                width={100}
                height={135}
                fill="rgb(72, 46, 52)"
                stroke="rgb(184, 134, 144)"
                strokeWidth={2}
              />
              <text x={395} y={208} textAnchor="middle" fill="#f0c4cc" fontSize={11} fontWeight={700}>
                DEFINITELY
              </text>
              <text x={395} y={224} textAnchor="middle" fill="#d99ea8" fontSize={10}>
                MAYBE · '94
              </text>

              {/* Ventana al cielo nocturno de Camden */}
              <rect
                x={495}
                y={130}
                width={290}
                height={185}
                fill="rgb(24, 29, 44)"
                stroke="rgb(112, 96, 108)"
                strokeWidth={3}
              />
              <line x1={640} y1={130} x2={640} y2={315} stroke="rgb(112, 96, 108)" strokeWidth={2} />
              <line x1={495} y1={222} x2={785} y2={222} stroke="rgb(112, 96, 108)" strokeWidth={2} />

              {/* TV CRT con Top of the Pops */}
              <rect
                x={840}
                y={220}
                width={150}
                height={110}
                rx={8}
                fill="rgb(28, 30, 36)"
                stroke="rgb(104, 106, 120)"
                strokeWidth={2}
              />
              <rect x={854} y={234} width={104} height={82} rx={4} fill="rgb(44, 72, 86)" />
              <text x={906} y={272} textAnchor="middle" fill="#b9ecff" fontSize={12} fontWeight={700}>
                TOTP '95
              </text>
              <text x={906} y={290} textAnchor="middle" fill="#8bc7de" fontSize={10}>
                BBC · CAMDEN
              </text>
            </g>
          )}
          {activeRoomId === ROOM_B_ID && (
            <g pointerEvents="none">
              <rect
                x={240}
                y={135}
                width={320}
                height={175}
                fill={room.colors.accentPanel}
                stroke="rgb(100, 115, 102)"
                strokeWidth={2}
              />
              <rect
                x={680}
                y={135}
                width={360}
                height={175}
                fill={room.colors.accentPanel}
                stroke="rgb(100, 115, 102)"
                strokeWidth={2}
              />
              {/* Pizarrón de cuentas del alquiler en la cocina */}
              <rect
                x={710}
                y={155}
                width={300}
                height={125}
                fill="rgb(24, 34, 29)"
                stroke="rgb(138, 120, 88)"
                strokeWidth={3}
              />
              <text x={860} y={185} textAnchor="middle" fill="#d9e6d8" fontSize={13} fontWeight={700}>
                CUENTAS DE LA CASA · AGO 95
              </text>
              <text x={860} y={212} textAnchor="middle" fill="#a8bfa9" fontSize={11}>
                Gas: vencido · NME / Select: Jude
              </text>
              <text x={860} y={234} textAnchor="middle" fill="#f0c47a" fontSize={11}>
                Lunes 14: Country House vs Roll With It
              </text>
              <line x1={400} y1={135} x2={400} y2={310} stroke="rgb(100, 115, 102)" strokeWidth={2} />
            </g>
          )}
          {activeRoomId === ROOM_C_ID && (
            <g pointerEvents="none">
              <rect
                x={360}
                y={140}
                width={560}
                height={165}
                fill={room.colors.accentPanel}
                stroke="rgb(138, 122, 165)"
                strokeWidth={2}
              />
              <text
                x={640}
                y={204}
                textAnchor="middle"
                fill="rgb(218, 206, 245)"
                fontSize={17}
                fontWeight={700}
              >
                ESTUDIO CASERO · TASCAM 4 PISTAS
              </text>
              <text
                x={640}
                y={234}
                textAnchor="middle"
                fill="rgb(168, 162, 204)"
                fontSize={13}
              >
                Cajas de vinilos · Ampli VOX · Negativos revelados
              </text>
            </g>
          )}

          {/* Floor */}
          <rect x={0} y={410} width={1280} height={310} fill={room.colors.floor} />

          {/* BackWallBand */}
          <rect x={0} y={390} width={1280} height={25} fill={room.colors.backWallBand} />

          {/* WalkBounds */}
          <rect
            x={room.walkBounds.x}
            y={room.walkBounds.y}
            width={room.walkBounds.width}
            height={room.walkBounds.height}
            fill={room.colors.walkArea}
          />

          {/* Obstacles inside WalkBounds */}
          {room.obstacles.map((obs, idx) => (
            <g key={`obs_${idx}`} pointerEvents="none">
              <rect
                x={obs.x}
                y={obs.y}
                width={obs.width}
                height={obs.height}
                fill="rgb(48, 36, 30)"
                stroke="rgb(156, 128, 96)"
                strokeWidth={2}
              />
              <text
                x={obs.x + obs.width / 2}
                y={obs.y + obs.height / 2 + 4}
                textAnchor="middle"
                fill="rgb(220, 192, 158)"
                fontSize={10}
                fontWeight={700}
              >
                MESA DE ROBLE
              </text>
            </g>
          ))}

          {/* Title & Subtitle */}
          <text x={32} y={50} fill="rgb(224, 218, 236)" fontSize={22} fontWeight={700}>
            {room.title}
          </text>
          <text x={32} y={80} fill="rgb(185, 182, 199)" fontSize={14}>
            {room.subtitle}
          </text>

          {/* Doors */}
          {room.doors.map((door) => {
            const isLocked = Boolean(door.requiredFlag && snapshot.flags[door.requiredFlag] !== true);
            const label = isLocked && door.lockedLabel ? door.lockedLabel : door.label;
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
                onMouseEnter={() =>
                  setHoverLabel(
                    isLocked
                      ? `${label} (examinar por qué está cerrada)`
                      : `Entrar a ${ROOM_HOTSPOT_LABELS[door.targetRoom]}`,
                  )
                }
                onMouseLeave={() => setHoverLabel(null)}
                style={{ cursor: isLocked ? 'not-allowed' : 'pointer' }}
                data-testid={`door-${door.id}`}
              >
                <rect
                  x={door.rect.x}
                  y={door.rect.y}
                  width={door.rect.width}
                  height={door.rect.height}
                  fill={isLocked ? 'rgb(48, 28, 32)' : 'rgb(32, 37, 46)'}
                  stroke={strokeColor}
                  strokeWidth={2.5}
                />
                <text
                  x={door.rect.x + door.rect.width / 2}
                  y={door.rect.y - 12}
                  textAnchor="middle"
                  fill={textColor}
                  fontSize={12}
                  fontWeight={700}
                >
                  {label}
                </text>
              </g>
            );
          })}

          {/* Pathfinding waypoints polyline */}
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

          {/* Walk target indicator */}
          {targetIndicator && (
            <g transform={`translate(${targetIndicator.x}, ${targetIndicator.y})`} pointerEvents="none">
              <circle r={6} fill="none" stroke="rgba(160, 205, 255, 0.8)" strokeWidth={2} />
            </g>
          )}

          {/* Answering machine & press clippings in Room A */}
          {activeRoomId === ROOM_A_ID && (
            <g
              transform={`translate(${EVIDENCE_POSITION.x}, ${EVIDENCE_POSITION.y})`}
              onClick={(e) => handleEvidenceClick(e, false)}
              onContextMenu={(e) => {
                e.preventDefault();
                handleEvidenceClick(e, true);
              }}
              onMouseEnter={() =>
                setHoverLabel(
                  evidenceExamined
                    ? 'Volver a mirar Contestador y Recortes'
                    : 'Escuchar Contestador y ver Recortes del Daily Mirror',
                )
              }
              onMouseLeave={() => setHoverLabel(null)}
              style={{ cursor: 'pointer' }}
              data-testid="room-evidence-a"
            >
              <rect
                x={-32}
                y={-95}
                width={64}
                height={52}
                rx={4}
                fill={evidenceExamined ? 'rgb(52, 86, 68)' : 'rgb(68, 76, 94)'}
                stroke={evidenceExamined ? 'rgb(126, 231, 135)' : 'rgb(166, 184, 214)'}
                strokeWidth={2}
              />
              <circle
                cx={18}
                cy={-82}
                r={4.5}
                fill={evidenceExamined ? '#7ee787' : '#ff6b6b'}
              />
              <text
                x={0}
                y={-106}
                textAnchor="middle"
                fill={evidenceExamined ? 'rgb(154, 245, 168)' : 'rgb(206, 220, 245)'}
                fontSize={12}
                fontWeight={700}
                pointerEvents="none"
              >
                {evidenceExamined ? 'CONTESTADOR (ESCUCHADO)' : 'CONTESTADOR Y RECORTES'}
              </text>
            </g>
          )}

          {/* Item 1 (Casete Máster TDK) in Room A */}
          {item1VisibleInA && (
            <g
              transform={`translate(${ITEM_POSITION.x}, ${ITEM_POSITION.y})`}
              onClick={(e) => handleCollectWorldItem(ITEM_ID, WORLD_OWNER, ITEM_POSITION, e, false)}
              onContextMenu={(e) => {
                e.preventDefault();
                handleCollectWorldItem(ITEM_ID, WORLD_OWNER, ITEM_POSITION, e, true);
              }}
              onMouseEnter={() => setHoverLabel('Recoger Casete Máster TDK ("DEMO 95")')}
              onMouseLeave={() => setHoverLabel(null)}
              style={{ cursor: 'pointer' }}
              data-testid="room-item-1"
            >
              <circle
                cx={0}
                cy={0}
                r={PICKUP_DISTANCE}
                fill="none"
                stroke="rgba(235, 173, 46, 0.2)"
                strokeDasharray="6 6"
                strokeWidth={1.5}
                pointerEvents="none"
              />
              <rect x={-23} y={-14} width={46} height={28} rx={3} fill="rgb(235, 173, 46)" />
              <circle cx={-9} cy={0} r={4} fill="rgb(32, 30, 26)" pointerEvents="none" />
              <circle cx={9} cy={0} r={4} fill="rgb(32, 30, 26)" pointerEvents="none" />
              <text
                x={0}
                y={-24}
                textAnchor="middle"
                fill="rgb(255, 219, 122)"
                fontSize={13}
                fontWeight={700}
                pointerEvents="none"
              >
                CASETE MÁSTER TDK
              </text>
            </g>
          )}

          {/* Item 2 (Carrete 35mm Glastonbury '95) in Room B */}
          {item2VisibleInB && (
            <g
              transform={`translate(${ITEM_2_POSITION.x}, ${ITEM_2_POSITION.y})`}
              onClick={(e) =>
                handleCollectWorldItem(ITEM_2_ID, WORLD_B_OWNER, ITEM_2_POSITION, e, false)
              }
              onContextMenu={(e) => {
                e.preventDefault();
                handleCollectWorldItem(ITEM_2_ID, WORLD_B_OWNER, ITEM_2_POSITION, e, true);
              }}
              onMouseEnter={() => setHoverLabel('Recoger Carrete 35mm ("Glastonbury 95")')}
              onMouseLeave={() => setHoverLabel(null)}
              style={{ cursor: 'pointer' }}
              data-testid="room-item-2"
            >
              <circle
                cx={0}
                cy={0}
                r={PICKUP_DISTANCE}
                fill="none"
                stroke="rgba(128, 212, 235, 0.2)"
                strokeDasharray="6 6"
                strokeWidth={1.5}
                pointerEvents="none"
              />
              <rect x={-16} y={-16} width={32} height={32} rx={4} fill="rgb(104, 198, 224)" />
              <text
                x={0}
                y={-24}
                textAnchor="middle"
                fill="rgb(179, 236, 252)"
                fontSize={13}
                fontWeight={700}
                pointerEvents="none"
              >
                CARRETE 35MM
              </text>
            </g>
          )}

          {/* Envelope revelation hotspot inside Room C (Estudio Desbloqueado) */}
          {activeRoomId === ROOM_C_ID && (
            <g
              transform="translate(640, 520)"
              onClick={handleStudioNoteClick}
              onMouseEnter={() => setHoverLabel('Leer nota escondida junto al 4-pistas')}
              onMouseLeave={() => setHoverLabel(null)}
              style={{ cursor: 'pointer' }}
              data-testid="room-revelation-c"
            >
              <rect
                x={-26}
                y={-18}
                width={52}
                height={34}
                rx={3}
                fill="rgb(232, 218, 178)"
                stroke="rgb(184, 140, 86)"
                strokeWidth={2}
              />
              <polyline
                points="-26,-18 0,2 26,-18"
                fill="none"
                stroke="rgb(164, 120, 72)"
                strokeWidth={2}
              />
              <text
                x={0}
                y={-28}
                textAnchor="middle"
                fill="#ffe5a3"
                fontSize={13}
                fontWeight={700}
                pointerEvents="none"
              >
                SOBRE: "PARA PIPPA · AGO 95"
              </text>
            </g>
          )}

          {/* Nigel "Nidge" Henderson in Room B */}
          {activeRoomId === ROOM_B_ID && (
            <g
              transform={`translate(${NPC_POSITION.x}, ${NPC_POSITION.y})`}
              onClick={(e) => handleNpcClick(e, false)}
              onContextMenu={(e) => {
                e.preventDefault();
                handleNpcClick(e, true);
              }}
              onMouseEnter={() =>
                setHoverLabel(
                  armedItemLabel
                    ? `Dar "${armedItemLabel}" a Nidge Henderson`
                    : 'Hablar con Nidge Henderson',
                )
              }
              onMouseLeave={() => setHoverLabel(null)}
              style={{ cursor: 'pointer' }}
              data-testid="room-npc"
            >
              <rect
                x={-21}
                y={-36}
                width={42}
                height={72}
                rx={4}
                fill="rgb(142, 92, 186)"
                stroke={
                  snapshot.flags[ACCESS_FLAG_ID] ? 'rgb(126, 231, 135)' : 'rgb(208, 176, 240)'
                }
                strokeWidth={2}
              />
              <text
                x={0}
                y={-48}
                textAnchor="middle"
                fill="rgb(225, 200, 250)"
                fontSize={13}
                fontWeight={700}
                pointerEvents="none"
              >
                NIDGE HENDERSON
              </text>
            </g>
          )}

          {/* Visible Protagonists (Y-depth sorted + scaled) */}
          {sortRenderablesByDepth(
            visibleCharacters.map((charId) => {
              const isActive = charId === activeCharId;
              const position = isActive
                ? activePos
                : clampToWalkArea(
                    room.walkBounds,
                    room.obstacles,
                    snapshot.character_positions[charId] ?? { x: 640, y: 540 },
                  );
              return { charId, isActive, position };
            }),
          ).map(({ charId, isActive, position: pos }) => {
            const meta = CHARACTER_META[charId];
            const depthScale = computeDepthScale(pos.y, room.walkBounds);
            const isIncapacitated = getCharacterStatus(snapshot, charId) === 'incapacitated';
            return (
              <g
                key={charId}
                transform={`translate(${pos.x}, ${pos.y}) scale(${depthScale})`}
                onClick={isActive ? undefined : (e) => handleOtherCharacterClick(charId, e, false)}
                onContextMenu={
                  isActive
                    ? undefined
                    : (e) => {
                        e.preventDefault();
                        handleOtherCharacterClick(charId, e, true);
                      }
                }
                onMouseEnter={() => {
                  if (!isActive) {
                    setHoverLabel(
                      armedItemLabel
                        ? `Pasar "${armedItemLabel}" a ${meta.label}`
                        : `Charlar / pasar objeto a ${meta.label}`,
                    );
                  }
                }}
                onMouseLeave={() => setHoverLabel(null)}
                style={{ cursor: isActive ? 'default' : 'pointer', opacity: isIncapacitated ? 0.45 : 1 }}
                pointerEvents={isActive ? 'none' : 'auto'}
              >
                <rect
                  x={-21}
                  y={-36}
                  width={42}
                  height={72}
                  rx={4}
                  fill={meta.color}
                  stroke={isIncapacitated ? '#ff7b72' : isActive ? '#ffffff' : meta.stroke}
                  strokeDasharray={isIncapacitated ? '5 3' : undefined}
                  strokeWidth={isActive || isIncapacitated ? 2.5 : 1}
                />
                <text
                  x={0}
                  y={-48}
                  textAnchor="middle"
                  fill={isIncapacitated ? '#ffb8c0' : meta.stroke}
                  fontSize={14}
                  fontWeight={700}
                  pointerEvents="none"
                >
                  {meta.label}
                  {isIncapacitated ? ' [KO / REVERSIBLE]' : isActive ? ' (ACTIVO)' : ''}
                </text>
              </g>
            );
          })}

          {/* Hotspot Highlighter Overlay (Tab) */}
          {showHotspots && (
            <g pointerEvents="none">
              {room.doors.map((door) => (
                <rect
                  key={`hs_${door.id}`}
                  x={door.rect.x - 4}
                  y={door.rect.y - 4}
                  width={door.rect.width + 8}
                  height={door.rect.height + 8}
                  fill="none"
                  stroke="#7ee787"
                  strokeWidth={2}
                  strokeDasharray="6 4"
                />
              ))}
              {activeRoomId === ROOM_A_ID && (
                <rect
                  x={EVIDENCE_POSITION.x - 38}
                  y={EVIDENCE_POSITION.y - 101}
                  width={76}
                  height={64}
                  fill="none"
                  stroke="#ffdf8a"
                  strokeWidth={2}
                  strokeDasharray="6 4"
                />
              )}
              {item1VisibleInA && (
                <circle
                  cx={ITEM_POSITION.x}
                  cy={ITEM_POSITION.y}
                  r={30}
                  fill="none"
                  stroke="#ffdf8a"
                  strokeWidth={2.5}
                  strokeDasharray="6 4"
                />
              )}
              {item2VisibleInB && (
                <circle
                  cx={ITEM_2_POSITION.x}
                  cy={ITEM_2_POSITION.y}
                  r={30}
                  fill="none"
                  stroke="#7ad7f0"
                  strokeWidth={2.5}
                  strokeDasharray="6 4"
                />
              )}
              {activeRoomId === ROOM_B_ID && (
                <rect
                  x={NPC_POSITION.x - 28}
                  y={NPC_POSITION.y - 42}
                  width={56}
                  height={84}
                  fill="none"
                  stroke="#e1c8fa"
                  strokeWidth={2}
                  strokeDasharray="6 4"
                />
              )}
              {activeRoomId === ROOM_C_ID && (
                <rect
                  x={610}
                  y={498}
                  width={60}
                  height={42}
                  fill="none"
                  stroke="#ffe5a3"
                  strokeWidth={2}
                  strokeDasharray="6 4"
                />
              )}
            </g>
          )}

          {/* Bottom Narrative HUD: (28, 620) to (1252, 700) */}
          <g pointerEvents="none">
            <rect
              x={28}
              y={620}
              width={1224}
              height={80}
              rx={8}
              ry={8}
              fill="rgba(20, 23, 31, 0.94)"
              stroke="rgb(89, 102, 122)"
              strokeWidth={2}
            />
            <text x={48} y={652} fill="rgb(176, 212, 255)" fontSize={14} fontWeight={700}>
              {CHARACTER_META[activeCharId].label} · {ROOM_HOTSPOT_LABELS[activeRoomId]}
            </text>
            <text x={48} y={680} fill="rgb(206, 214, 229)" fontSize={14}>
              Bolsillo:{' '}
              {activeItems.length > 0
                ? activeItems.map((id) => ITEM_CREATIVE_META[id]?.label ?? id).join(' · ')
                : 'vacío'}
            </text>
            <text x={470} y={666} fill="rgb(235, 240, 250)" fontSize={15}>
              {statusMessage.length > 78 ? `${statusMessage.slice(0, 75)}…` : statusMessage}
            </text>
          </g>
        </svg>
      </div>

      {/* Reversible Fate Full-Party KO Banner */}
      {allIncapacitated && (
        <div className="dialogue-box" role="alert" aria-label="Incapacitación total del equipo">
          <div className="dialogue-header">
            <strong>MUERTE REVERSIBLE · EQUIPO INCAPACITADO</strong>
            {onRewindCheckpoint && (
              <button type="button" className="btn btn-warn" onClick={onRewindCheckpoint}>
                Rebobinar al Último Checkpoint Seguro (SHA-256)
              </button>
            )}
          </div>
          <p className="dialogue-text">
            No queda ningún protagonista activo en esta escena. No hay Game Over definitivo: podés
            rebobinar exactamente al instante previo al riesgo conservando la integridad del estado.
          </p>
        </div>
      )}

      {/* Prologue / Flashback Cutscene Overlay */}
      {cutsceneSnapshot?.active && (
        <div className="dialogue-box" role="region" aria-label="Secuencia narrativa">
          <div className="dialogue-header">
            <strong>
              FLASHBACK ({Math.min(cutsceneSnapshot.stepIndex + 1, cutsceneSnapshot.totalSteps)}/
              {cutsceneSnapshot.totalSteps})
            </strong>
            {cutsceneSnapshot.skippable && onSkipCutscene && (
              <button type="button" className="btn btn-warn" onClick={onSkipCutscene}>
                Saltar escena
              </button>
            )}
          </div>
          <p className="dialogue-text">
            {cutsceneSnapshot.currentLine
              ? `${cutsceneSnapshot.currentLine.speakerLabel}: "${cutsceneSnapshot.currentLine.text}"`
              : `Cambiando foco a ${ROOM_HOTSPOT_LABELS[(cutsceneSnapshot.focusRoomId as RoomId) ?? activeRoomId]}...`}
          </p>
        </div>
      )}

      {/* Conditional Dialogue Overlay Panel */}
      {dialogueNode && (
        <div className="dialogue-box" role="dialog" aria-label="Diálogo con Nidge Henderson">
          <div className="dialogue-header">
            <strong>{dialogueNode.speakerLabel}</strong>
            <span className="meta-line">Camden · 12 ago 1995</span>
          </div>
          <p className="dialogue-text">{dialogueNode.text}</p>
          <div className="control-row">
            {dialogueNode.options.map((opt) => (
              <button
                key={opt.id}
                type="button"
                className={`btn ${opt.action === 'deliver_item_test_1' ? 'btn-primary' : ''}`}
                onClick={() => handleDialogueOption(opt.action)}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
