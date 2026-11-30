import React, { useEffect, useState } from 'react';
import { CHARACTER_META, CharacterId } from '../core/greybox/greyboxLogic';
import { CharacterArtStyleId, getCharacterSpriteSource } from './artStyleAssets';
import { useSpriteAnimationFrames } from './characterSpriteProcessor';
import { CharacterActionKind, CharacterFacing, SitcomRigSprite } from './SitcomRigSprite';

interface CharacterSpriteProps {
  charId: CharacterId;
  x: number;
  y: number;
  scale: number;
  isActive: boolean;
  isIncapacitated: boolean;
  isMoving: boolean;
  isGesturing?: boolean;
  actionKind?: CharacterActionKind | null;
  walkPhase?: number;
  moveSpeedRatio?: number;
  legSwingMaxDeg?: number;
  facing: CharacterFacing;
  useIllustratedSprite: boolean;
  characterArtStyle?: CharacterArtStyleId;
  onClick?: (e: React.MouseEvent) => void;
  onContextMenu?: (e: React.MouseEvent) => void;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
}

const CHAR_IDLE_SEED_MS: Partial<Record<CharacterId, number>> = {
  character_test_a: 2300,
  character_test_b: 3800,
  character_test_c: 1400,
  character_test_d: 2900,
  character_test_e: 4200,
  character_test_f: 1900,
};

const SITCOM_CHAR_HEIGHT_RATIO: Partial<Record<CharacterId, number>> = {
  character_test_a: 1.0,
  character_test_b: 0.935,
  character_test_c: 0.965,
};

export const CharacterSprite: React.FC<CharacterSpriteProps> = (props) => {
  const {
    charId,
    x,
    y,
    scale,
    isActive,
    isIncapacitated,
    isMoving,
    isGesturing = false,
    actionKind = null,
    walkPhase = 0,
    moveSpeedRatio = 0,
    legSwingMaxDeg,
    facing,
    useIllustratedSprite,
    characterArtStyle = 'warm_indie_sitcom',
    onClick,
    onContextMenu,
    onMouseEnter,
    onMouseLeave,
  } = props;

  if (useIllustratedSprite && characterArtStyle === 'warm_indie_sitcom') {
    const meta = CHARACTER_META[charId];
    return (
      <SitcomRigSprite
        charId={charId}
        x={x}
        y={y}
        scale={scale}
        isActive={isActive}
        isIncapacitated={isIncapacitated}
        isMoving={isMoving}
        isGesturing={isGesturing}
        actionKind={actionKind}
        walkPhase={walkPhase}
        moveSpeedRatio={moveSpeedRatio}
        legSwingMaxDeg={legSwingMaxDeg}
        facing={facing}
        label={meta.label}
        labelColor={meta.stroke}
        onClick={onClick}
        onContextMenu={onContextMenu}
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
      />
    );
  }

  return <LegacyCharacterSprite {...props} />;
};

const LegacyCharacterSprite: React.FC<CharacterSpriteProps> = ({
  charId,
  x,
  y,
  scale,
  isActive,
  isIncapacitated,
  isMoving,
  isGesturing = false,
  walkPhase = 0,
  moveSpeedRatio = 0,
  facing: rawFacing,
  useIllustratedSprite,
  characterArtStyle = 'warm_indie_sitcom',
  onClick,
  onContextMenu,
  onMouseEnter,
  onMouseLeave,
}) => {
  const facing: 'left' | 'right' =
    rawFacing === 'left' || rawFacing === 'right' ? rawFacing : 'right';
  const meta = CHARACTER_META[charId];
  const source = useIllustratedSprite
    ? getCharacterSpriteSource(charId, characterArtStyle)
    : { mode: 'walk_strip' as const, rawUrl: null, slotIndex: 0 };

  const frames = useSpriteAnimationFrames(source.rawUrl);
  const actionFrames = useSpriteAnimationFrames(
    source.mode === 'sitcom_anim' ? source.actionSheetUrl ?? null : null,
  );
  const walk6Frames = useSpriteAnimationFrames(
    source.mode === 'sitcom_anim' ? source.walk6SheetUrl ?? null : null,
  );
  const idleFidgetFrames = useSpriteAnimationFrames(
    source.mode === 'sitcom_anim' ? source.idleFidgetSheetUrl ?? null : null,
  );

  const hasSprite = Boolean(
    useIllustratedSprite &&
      (frames.length > 0 || walk6Frames.length > 0 || actionFrames.length > 0),
  );
  const [fallbackStep, setFallbackStep] = useState(0);
  // Day-of-the-Tentacle style autonomous waiting fidget state (null = calm base stance)
  const [idleFidgetIdx, setIdleFidgetIdx] = useState<number | null>(null);
  const [idleCycleCount, setIdleCycleCount] = useState(0);

  useEffect(() => {
    if (!isMoving || walkPhase !== 0) {
      setFallbackStep(0);
      return;
    }
    const id = window.setInterval(() => {
      setFallbackStep((s) => (s + 1) % 4);
    }, 140);
    return () => window.clearInterval(id);
  }, [isMoving, walkPhase]);

  useEffect(() => {
    if (isMoving || isGesturing || isIncapacitated || !hasSprite) {
      setIdleFidgetIdx(null);
      return;
    }

    let timeoutId = 0;
    let activeFidget = false;
    let poseCursor = (charId.charCodeAt(charId.length - 1) + idleCycleCount) % 4;
    const baseSeed = CHAR_IDLE_SEED_MS[charId] ?? 2600;

    const scheduleNext = (delayMs: number) => {
      timeoutId = window.setTimeout(() => {
        activeFidget = !activeFidget;
        if (activeFidget) {
          setIdleFidgetIdx(poseCursor % 4);
          poseCursor = (poseCursor + 1) % 4;
          const holdMs = 1750 + ((poseCursor * 410) % 750);
          scheduleNext(holdMs);
        } else {
          setIdleFidgetIdx(null);
          setIdleCycleCount((c) => c + 1);
          const restMs = 2600 + ((poseCursor * 530 + baseSeed) % 1900);
          scheduleNext(restMs);
        }
      }, delayMs);
    };

    scheduleNext(baseSeed);
    return () => window.clearTimeout(timeoutId);
  }, [charId, hasSprite, isMoving, isGesturing, isIncapacitated]);

  const effectiveSpeed = isMoving ? Math.max(0.2, moveSpeedRatio) : 0;
  const sinVal = Math.sin(walkPhase);
  const absSin = Math.abs(sinVal);

  let activeFrameUrl: string | null = null;
  let naturalFacing: 'left' | 'right' = 'right';
  let frameHeightCompensation = 1;

  if (source.mode === 'sitcom_anim') {
    const idleUrl = frames[source.slotIndex] ?? idleFidgetFrames[0] ?? actionFrames[2] ?? null;
    const gestureUrl = actionFrames[2] ?? idleFidgetFrames[3] ?? idleUrl;
    const heightRatio = SITCOM_CHAR_HEIGHT_RATIO[charId] ?? 1;

    if (isMoving && walk6Frames.length >= 6) {
      // True 6-frame alternating left/right leg walk cycle locked to floor distance
      const twoPi = Math.PI * 2;
      const wrapped = ((walkPhase % twoPi) + twoPi) % twoPi;
      const walkIdx = Math.min(5, Math.floor((wrapped / twoPi) * 6));
      activeFrameUrl = walk6Frames[walkIdx] ?? walk6Frames[0];
      frameHeightCompensation = heightRatio;
      naturalFacing = 'right';
    } else if (isMoving && actionFrames.length >= 2) {
      activeFrameUrl = absSin >= 0.56 ? actionFrames[0] : actionFrames[1];
      frameHeightCompensation = heightRatio;
      naturalFacing = 'right';
    } else if (isGesturing && gestureUrl) {
      activeFrameUrl = gestureUrl;
      frameHeightCompensation = heightRatio;
      naturalFacing = charId === 'character_test_c' ? 'left' : 'right';
    } else if (idleFidgetIdx !== null && idleFidgetFrames.length > 0) {
      const fidgetFrame = idleFidgetFrames[idleFidgetIdx % idleFidgetFrames.length];
      activeFrameUrl = fidgetFrame ?? idleUrl;
      frameHeightCompensation = heightRatio;
      // Jude's 4th fidget pose (explaining gesture) faces left in its source drawing
      if (charId === 'character_test_a' && idleFidgetIdx % 4 === 3) {
        naturalFacing = 'left';
      } else {
        naturalFacing = 'right';
      }
    } else {
      activeFrameUrl = idleUrl;
      naturalFacing = charId === 'character_test_c' ? 'left' : 'right';
    }
  } else if (source.mode === 'trio_slot') {
    activeFrameUrl = frames[source.slotIndex] ?? frames[0] ?? null;
    if (charId === 'character_test_c' || charId === 'character_test_f') {
      naturalFacing = 'left';
    }
  } else {
    activeFrameUrl = frames[0] ?? null;
    if (isMoving && frames.length >= 2) {
      const cycle = Math.floor(walkPhase / (Math.PI * 0.5)) % 4;
      if (frames.length >= 3) {
        const sequence = [1, 0, 2, 0];
        activeFrameUrl = frames[sequence[(cycle >= 0 ? cycle : fallbackStep) % 4]] ?? frames[0];
      } else {
        activeFrameUrl = frames[(cycle >= 0 ? cycle : fallbackStep) % 2] ?? frames[0];
      }
    }
  }

  // Allow subtle curiosity glance flip on second-trio idle wait when no separate fidget sheet exists
  const subtleSecondTrioFidget =
    source.mode === 'trio_slot' && !isMoving && !isGesturing && idleFidgetIdx !== null;
  const effectiveFacing =
    subtleSecondTrioFidget && idleFidgetIdx !== null && idleFidgetIdx % 2 === 1
      ? facing === 'right'
        ? 'left'
        : 'right'
      : facing;
  const flipScaleX = effectiveFacing !== naturalFacing ? -1 : 1;

  const hasDedicatedWalk6 = source.mode === 'sitcom_anim' && walk6Frames.length >= 6;
  // Subtle biomechanical polish synced to ground travel (drawn frames already convey full stride)
  const strideLiftY = isMoving
    ? -absSin * (hasDedicatedWalk6 ? 2.1 : 4.4) * effectiveSpeed
    : 0;
  const dirSign = effectiveFacing === 'right' ? 1 : -1;
  const leanDeg = isMoving
    ? hasDedicatedWalk6
      ? dirSign * (1.3 * effectiveSpeed + Math.cos(walkPhase) * 0.45 * effectiveSpeed)
      : source.mode === 'trio_slot'
        ? dirSign * 2.1 * effectiveSpeed + sinVal * 2.2 * effectiveSpeed
        : dirSign * (2.2 * effectiveSpeed + Math.cos(walkPhase) * 0.75 * effectiveSpeed)
    : subtleSecondTrioFidget
      ? (idleFidgetIdx! % 2 === 0 ? 1.1 : -1.1)
      : 0;
  const impactWeight = isMoving ? Math.pow(1 - absSin, 3) * effectiveSpeed : 0;
  const squashY = 1 - (hasDedicatedWalk6 ? 0.012 : 0.02) * impactWeight;
  const squashX = 1 / squashY;
  const shadowScale = isMoving ? 1 - 0.07 * absSin * effectiveSpeed : 1;

  return (
    <g
      transform={`translate(${x.toFixed(2)}, ${y.toFixed(2)}) scale(${scale.toFixed(3)})`}
      onClick={onClick}
      onContextMenu={onContextMenu}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      style={{
        cursor: isActive ? 'default' : 'pointer',
        opacity: isIncapacitated ? 0.5 : 1,
      }}
    >
      {/* Grounded contact shadow breathing in sync with foot lift */}
      <ellipse
        cx={0}
        cy={hasSprite ? 0 : 34}
        rx={(hasSprite ? 40 : 24) * shadowScale}
        ry={(hasSprite ? 10.5 : 7) * shadowScale}
        fill={`rgba(8, 10, 16, ${(0.48 - 0.08 * absSin * effectiveSpeed).toFixed(2)})`}
        pointerEvents="none"
      />

      {isActive && (
        <ellipse
          cx={0}
          cy={hasSprite ? 0 : 34}
          rx={hasSprite ? 46 : 26}
          ry={hasSprite ? 13 : 9}
          fill="none"
          stroke={isIncapacitated ? 'rgb(255, 118, 118)' : 'rgb(255, 232, 138)'}
          strokeWidth={2.2}
          pointerEvents="none"
        />
      )}

      {hasSprite && activeFrameUrl ? (
        <g>
          <g
            transform={`translate(0, ${strideLiftY.toFixed(2)}) rotate(${leanDeg.toFixed(2)}, 0, -135) scale(${squashX.toFixed(4)}, ${squashY.toFixed(4)})`}
            className={
              !isMoving ? (isGesturing ? 'sprite-gesture' : 'sprite-idle') : undefined
            }
          >
            <g
              transform={`scale(${(flipScaleX * frameHeightCompensation).toFixed(4)}, ${frameHeightCompensation.toFixed(4)})`}
            >
              <image
                href={activeFrameUrl}
                x={-135}
                y={-290}
                width={270}
                height={290}
                preserveAspectRatio="xMidYMax meet"
              />
            </g>
          </g>
          {/* Focused click hitbox around the character's body */}
          <rect x={-44} y={-278} width={88} height={282} fill="transparent" />
          <rect
            x={-56}
            y={-312}
            width={112}
            height={21}
            rx={5}
            fill="rgba(12, 15, 22, 0.8)"
            pointerEvents="none"
          />
          <text
            x={0}
            y={-297}
            textAnchor="middle"
            fill={isIncapacitated ? 'rgb(255, 168, 168)' : meta.stroke}
            fontSize={12}
            fontWeight={700}
            pointerEvents="none"
          >
            {isActive ? `${meta.label} ★` : meta.label}
          </text>
        </g>
      ) : (
        <>
          <rect
            x={-21}
            y={-36}
            width={42}
            height={72}
            rx={4}
            fill={isIncapacitated ? 'rgb(92, 68, 74)' : meta.color}
            stroke={isIncapacitated ? 'rgb(255, 128, 128)' : meta.stroke}
            strokeWidth={isActive ? 2.5 : 1.5}
          />
          <text
            x={0}
            y={-46}
            textAnchor="middle"
            fill={isIncapacitated ? 'rgb(255, 168, 168)' : meta.stroke}
            fontSize={12}
            fontWeight={700}
            pointerEvents="none"
          >
            {isActive ? `${meta.label} ★` : meta.label}
          </text>
        </>
      )}
    </g>
  );
};
