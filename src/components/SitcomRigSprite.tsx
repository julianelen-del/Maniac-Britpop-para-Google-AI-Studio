import React, { useEffect, useId, useRef } from 'react';
import { CharacterId } from '../core/greybox/greyboxLogic';
import { PctPoint, SITCOM_RIG_SPECS } from './SitcomRigConfig';
import { NormalizedFootImage, useExtractedSitcomRig } from './sitcomRigExtractor';

export type CharacterFacing = 'front' | 'left' | 'right' | 'back';
export type CharacterActionKind = 'pickup' | 'use' | 'examine' | 'talk';

interface SitcomRigSpriteProps {
  charId: CharacterId;
  x: number;
  y: number;
  scale: number;
  isActive: boolean;
  isIncapacitated: boolean;
  isMoving: boolean;
  isGesturing: boolean;
  actionKind?: CharacterActionKind | null;
  walkPhase: number;
  moveSpeedRatio: number;
  legSwingMaxDeg?: number;
  facing: CharacterFacing;
  label: string;
  labelColor: string;
  onClick?: (e: React.MouseEvent) => void;
  onContextMenu?: (e: React.MouseEvent) => void;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
}

function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

function smoothStep(edge0: number, edge1: number, t: number): number {
  const x = Math.min(Math.max((t - edge0) / (edge1 - edge0), 0), 1);
  return x * x * (3 - 2 * x);
}

interface LegGaitPose {
  hipAngle: number;
  kneeAngle: number;
  ankleAngle: number;
  bottomY: number;
}

function computeSoleBottomY(
  hipY: number,
  thighLen: number,
  shinLen: number,
  foot: NormalizedFootImage,
  hipAngle: number,
  kneeAngle: number,
  ankleAngle: number,
  fwdSign: number,
): number {
  const hipRad = degToRad(hipAngle);
  const kneeRad = degToRad(hipAngle + kneeAngle);
  const footRad = degToRad(hipAngle + kneeAngle + ankleAngle);

  const ankleY = hipY + thighLen * Math.cos(hipRad) + shinLen * Math.cos(kneeRad);
  const minXFactor = fwdSign > 0 ? 0.68 : 0.56;
  const maxXFactor = fwdSign > 0 ? 0.56 : 0.68;
  const soleEdgeA =
    ankleY + foot.soleMinX * minXFactor * Math.sin(footRad) + foot.soleDrop * Math.cos(footRad);
  const soleEdgeB =
    ankleY + foot.soleMaxX * maxXFactor * Math.sin(footRad) + foot.soleDrop * Math.cos(footRad);

  return Math.max(soleEdgeA, soleEdgeB);
}

function evaluateLegGait(
  theta: number,
  fwdSign: number,
  hipY: number,
  thighLen: number,
  shinLen: number,
  foot: NormalizedFootImage,
  strideAmp: number,
  legSwingMaxDeg: number,
): LegGaitPose {
  const s = Math.sin(theta);
  const c = Math.cos(theta);

  const hipAngle = -fwdSign * legSwingMaxDeg * s * strideAmp;

  const swingFold = smoothStep(-0.18, 0.78, Math.cos(theta - 0.3)) * 56.0;
  const stanceCushion = smoothStep(0.55, 0.99, Math.cos(theta - 2.3)) * 10.0;
  const pushFlex = smoothStep(0.45, 0.99, Math.cos(theta - 4.71)) * 15.0;
  const kneeAngle = fwdSign * Math.max(2.0, swingFold + stanceCushion + pushFlex) * strideAmp;

  let ankleAngle: number;
  if (c <= 0.0) {
    const heel = smoothStep(0.84, 0.995, s) * -8.0;
    const push = smoothStep(-0.42, -0.995, s) * 14.0;
    const footWorldDeg = fwdSign * (heel + push) * strideAmp;
    const rawAnkle = footWorldDeg - (hipAngle + kneeAngle);
    ankleAngle = Math.max(-24, Math.min(24, rawAnkle));
  } else {
    const prog = smoothStep(-0.98, 0.98, s);
    const localAnkle = (14.0 * Math.pow(1 - prog, 1.5) - 11.0 * Math.pow(prog, 1.8)) * strideAmp;
    ankleAngle = fwdSign * localAnkle;
  }

  return {
    hipAngle,
    kneeAngle,
    ankleAngle,
    bottomY: computeSoleBottomY(hipY, thighLen, shinLen, foot, hipAngle, kneeAngle, ankleAngle, fwdSign),
  };
}

export const SitcomRigSprite: React.FC<SitcomRigSpriteProps> = ({
  charId,
  x,
  y,
  scale,
  isActive,
  isIncapacitated,
  isMoving,
  isGesturing,
  actionKind = null,
  walkPhase,
  moveSpeedRatio,
  legSwingMaxDeg = 21,
  facing,
  label,
  labelColor,
  onClick,
  onContextMenu,
  onMouseEnter,
  onMouseLeave,
}) => {
  const spec = SITCOM_RIG_SPECS[charId];
  const rig = useExtractedSitcomRig(charId);
  const rawUid = useId();
  const uid = rawUid.replace(/:/g, '');

  const liveStateRef = useRef({
    isActive,
    isMoving,
    isGesturing,
    actionKind,
    walkPhase,
    moveSpeedRatio,
    legSwingMaxDeg,
    isIncapacitated,
    facing,
  });
  liveStateRef.current = {
    isActive,
    isMoving,
    isGesturing,
    actionKind,
    walkPhase,
    moveSpeedRatio,
    legSwingMaxDeg,
    isIncapacitated,
    facing,
  };

  // Layer crossfade groups
  const idleLayerRef = useRef<SVGGElement | null>(null);
  const backLayerRef = useRef<SVGGElement | null>(null);
  const walkLayerRef = useRef<SVGGElement | null>(null);

  // Idle / Front-facing pose refs (split legs + upper body/skirt/bag + head + blinks)
  const idleLeftLegRef = useRef<SVGGElement | null>(null);
  const idleRightLegRef = useRef<SVGGElement | null>(null);
  const idleBreathRef = useRef<SVGGElement | null>(null);
  const idleHeadRef = useRef<SVGGElement | null>(null);
  const idleLeftLidRef = useRef<SVGGElement | null>(null);
  const idleRightLidRef = useRef<SVGGElement | null>(null);

  // Back-facing pose refs (split rear legs + upper body + head)
  const backLeftLegRef = useRef<SVGGElement | null>(null);
  const backRightLegRef = useRef<SVGGElement | null>(null);
  const backBreathRef = useRef<SVGGElement | null>(null);
  const backHeadRef = useRef<SVGGElement | null>(null);

  // Walk / action rig skeletal refs (normalized local-pivot 0° limbs)
  const walkBodyShiftRef = useRef<SVGGElement | null>(null);
  const walkBackArmTorsoSyncRef = useRef<SVGGElement | null>(null);
  const walkUpperBodyRef = useRef<SVGGElement | null>(null);
  const walkHeadRef = useRef<SVGGElement | null>(null);
  const walkFrontArmRef = useRef<SVGGElement | null>(null);
  const walkFrontElbowRef = useRef<SVGGElement | null>(null);
  const walkBackArmRef = useRef<SVGGElement | null>(null);
  const walkBackElbowRef = useRef<SVGGElement | null>(null);
  const walkFrontHipRef = useRef<SVGGElement | null>(null);
  const walkFrontKneeRef = useRef<SVGGElement | null>(null);
  const walkFrontAnkleRef = useRef<SVGGElement | null>(null);
  const walkBackHipRef = useRef<SVGGElement | null>(null);
  const walkBackKneeRef = useRef<SVGGElement | null>(null);
  const walkBackAnkleRef = useRef<SVGGElement | null>(null);

  const shadowRef = useRef<SVGEllipseElement | null>(null);

  const idleSpec = spec.idle;
  const backSpec = spec.back;
  const walkSpec = spec.walk;
  const idleH = idleSpec.rigHeight;
  const idleW = rig ? idleH * rig.idle.aspect : idleH * 0.35;
  const backH = backSpec.rigHeight;
  const backW = rig ? backH * rig.back.aspect : backH * 0.36;
  const walkH = walkSpec.rigHeight;
  const walkW = rig ? walkH * rig.walk.aspect : walkH * 0.44;
  const idleSpineX = (idleSpec.headPivot[0] / 100) * idleW;
  const backSpineX = (backSpec.headPivot[0] / 100) * backW;
  const walkSpineX = (walkSpec.headPivot[0] / 100) * walkW;

  useEffect(() => {
    if (!rig) return;

    const toIdleU = (p: PctPoint): { x: number; y: number } => ({
      x: (p[0] / 100) * idleW,
      y: (p[1] / 100) * idleH,
    });
    const toBackU = (p: PctPoint): { x: number; y: number } => ({
      x: (p[0] / 100) * backW,
      y: (p[1] / 100) * backH,
    });
    const toWalkU = (p: PctPoint): { x: number; y: number } => ({
      x: (p[0] / 100) * walkW,
      y: (p[1] / 100) * walkH,
    });

    const idleHeadP = toIdleU(idleSpec.headPivot);
    const backHeadP = toBackU(backSpec.headPivot);
    const torsoP = toWalkU(walkSpec.torsoPivot);
    const walkHeadP = toWalkU(walkSpec.headPivot);
    const fArmP = toWalkU(walkSpec.frontArmPivot);
    const bArmP = toWalkU(walkSpec.backArmPivot);
    const fHipP = toWalkU(walkSpec.frontHipTarget);
    const bHipP = toWalkU(walkSpec.backHipTarget);

    const fwdSign = walkSpec.naturalFacing === 'right' ? 1 : -1;
    const charSeed = (charId.charCodeAt(charId.length - 1) % 7) * 1.91;

    const isInitProfile =
      liveStateRef.current.facing === 'left' || liveStateRef.current.facing === 'right';
    let walkBlend = liveStateRef.current.isMoving && isInitProfile ? 1 : 0;
    let frontWalkBlend =
      liveStateRef.current.isMoving && liveStateRef.current.facing === 'front' ? 1 : 0;
    let backWalkBlend =
      liveStateRef.current.isMoving && liveStateRef.current.facing === 'back' ? 1 : 0;
    let backBlend = liveStateRef.current.facing === 'back' ? 1 : 0;
    let actionBlend = liveStateRef.current.isGesturing && isInitProfile ? 1 : 0;
    let portraitActionBlend =
      liveStateRef.current.isGesturing && !isInitProfile ? 1 : 0;
    let heldAction: CharacterActionKind = liveStateRef.current.actionKind ?? 'examine';

    let headTarget = 0;
    let headCur = 0;
    let nextGlanceAt = 5.0 + (charSeed % 4.5);
    let glanceReturnAt = -1;

    let nextBlinkAt = 2.4 + (charSeed % 3.2);
    let blinkEndAt = -1;

    let lastNow = performance.now();
    const startTime = lastNow;
    let rafId = 0;

    const tick = (now: number) => {
      const dt = Math.min((now - lastNow) / 1000, 0.05);
      lastNow = now;
      const t = (now - startTime) / 1000 + charSeed;
      const st = liveStateRef.current;

      if (st.actionKind) {
        heldAction = st.actionKind;
      }

      const isBackFacing = st.facing === 'back';
      const isFrontFacing = st.facing === 'front';
      const isProfileFacing = st.facing === 'left' || st.facing === 'right';
      const isFrontWalk = st.isMoving && isFrontFacing;
      const isBackWalk = st.isMoving && isBackFacing;
      const isProfileWalk = st.isMoving && isProfileFacing;
      const isActiveSkeletalAction = st.isGesturing && !st.isMoving && isProfileFacing;
      const isPortraitAction = st.isGesturing && !st.isMoving && !isProfileFacing;

      const targetBack = isBackFacing ? 1 : 0;
      backBlend += (targetBack - backBlend) * Math.min(1, dt * 12);

      const targetAction = isActiveSkeletalAction ? 1 : 0;
      actionBlend += (targetAction - actionBlend) * Math.min(1, dt * (targetAction > actionBlend ? 12 : 8));

      const targetPortraitAction = isPortraitAction ? 1 : 0;
      portraitActionBlend +=
        (targetPortraitAction - portraitActionBlend) *
        Math.min(1, dt * (targetPortraitAction > portraitActionBlend ? 12 : 8));

      const targetWalk = isProfileWalk ? 1 : 0;
      walkBlend += (targetWalk - walkBlend) * Math.min(1, dt * (targetWalk > walkBlend ? 12 : 9));

      const targetFrontWalk = isFrontWalk ? 1 : 0;
      frontWalkBlend +=
        (targetFrontWalk - frontWalkBlend) *
        Math.min(1, dt * (targetFrontWalk > frontWalkBlend ? 12 : 9));

      const targetBackWalk = isBackWalk ? 1 : 0;
      backWalkBlend +=
        (targetBackWalk - backWalkBlend) *
        Math.min(1, dt * (targetBackWalk > backWalkBlend ? 12 : 9));

      if (st.isActive && !st.isMoving && !st.isGesturing && !st.isIncapacitated) {
        if (glanceReturnAt < 0 && t >= nextGlanceAt) {
          const angles = [2.4, -2.2, 1.8, -2.5];
          headTarget = angles[Math.floor((t * 1.7 + charSeed) % angles.length)];
          glanceReturnAt = t + 1.8 + ((t * 0.7) % 0.9);
          nextGlanceAt = t + 9.5 + ((t * 2.3) % 6.0);
        } else if (glanceReturnAt >= 0 && t >= glanceReturnAt) {
          headTarget = 0;
          glanceReturnAt = -1;
        }
      } else {
        headTarget = 0;
        glanceReturnAt = -1;
      }

      headCur += (headTarget - headCur) * Math.min(1, dt * 3.0);

      let blinkScale = 0;
      if (!st.isIncapacitated) {
        if (t >= nextBlinkAt && blinkEndAt < 0) {
          blinkEndAt = t + 0.13;
          const isDouble = st.isActive && Math.sin(t * 7.3) > 0.58;
          const basePause = st.isActive ? 3.5 + ((t * 1.7) % 3.0) : 6.5 + ((t * 2.1) % 4.5);
          nextBlinkAt = t + (isDouble ? 0.25 : basePause);
        }
        if (blinkEndAt > 0) {
          if (t <= blinkEndAt) {
            const p = 1 - (blinkEndAt - t) / 0.13;
            blinkScale = Math.sin(p * Math.PI);
          } else {
            blinkEndAt = -1;
          }
        }
      }

      // Compute opacity across the 3 mutually exclusive presentation layers:
      // Back -> Rear split-leg gait/action, WalkLayer -> 2-bone profile walk/action, Idle -> Front split-leg gait/action
      const skeletalShow = Math.max(walkBlend, actionBlend);
      const backOpacity = Math.max(0, Math.min(1, backBlend));
      const nonBack = 1 - backOpacity;
      const walkOpacity = Math.max(0, Math.min(1, nonBack * skeletalShow));
      const idleOpacity = Math.max(0, Math.min(1, nonBack * (1 - skeletalShow)));

      if (idleLayerRef.current) {
        idleLayerRef.current.setAttribute('opacity', idleOpacity.toFixed(3));
        idleLayerRef.current.setAttribute('visibility', idleOpacity > 0.01 ? 'visible' : 'hidden');
      }
      if (backLayerRef.current) {
        backLayerRef.current.setAttribute('opacity', backOpacity.toFixed(3));
        backLayerRef.current.setAttribute('visibility', backOpacity > 0.01 ? 'visible' : 'hidden');
      }
      if (walkLayerRef.current) {
        walkLayerRef.current.setAttribute('opacity', walkOpacity.toFixed(3));
        walkLayerRef.current.setAttribute('visibility', walkOpacity > 0.01 ? 'visible' : 'hidden');
      }

      const legSwingScale = st.legSwingMaxDeg / 21;

      const computePortraitActionPose = (actBlend: number) => {
        if (actBlend <= 0.01) {
          return { crouchY: 0, flareDeg: 0, torsoTilt: 0, torsoScaleY: 1, headAngle: 0, hipX: 0 };
        }
        const b = smoothStep(0.05, 0.85, actBlend);
        if (heldAction === 'pickup') {
          const reachWave = 0.5 + 0.5 * Math.sin(t * 5.0);
          return {
            crouchY: (22 + reachWave * 3.5) * b,
            flareDeg: 5.5 * b,
            torsoTilt: (4.2 + reachWave * 2.2) * b,
            torsoScaleY: 1 - 0.035 * b,
            headAngle: (8.5 + reachWave * 2.0) * b,
            hipX: 2.0 * b,
          };
        }
        if (heldAction === 'use') {
          const pressWave = Math.sin(t * 6.8);
          return {
            crouchY: 5.5 * b,
            flareDeg: 1.8 * b,
            torsoTilt: (3.2 + pressWave * 2.6) * b,
            torsoScaleY: 1 - 0.01 * b,
            headAngle: (3.2 + pressWave * 1.4) * b,
            hipX: pressWave * 1.6 * b,
          };
        }
        if (heldAction === 'examine') {
          const gazeWave = Math.sin(t * 2.6);
          return {
            crouchY: 0,
            flareDeg: 0,
            torsoTilt: (2.0 + gazeWave * 1.1) * b,
            torsoScaleY: 1,
            headAngle: (-4.2 + gazeWave * 3.0) * b,
            hipX: gazeWave * 1.2 * b,
          };
        }
        // 'talk'
        const talkWave = Math.sin(t * 5.4);
        const talkWave2 = Math.cos(t * 5.4);
        return {
          crouchY: Math.abs(talkWave) * 1.8 * b,
          flareDeg: 0,
          torsoTilt: talkWave * 2.5 * b,
          torsoScaleY: 1 + 0.005 * talkWave2 * b,
          headAngle: (talkWave2 * 3.8) * b,
          hipX: -talkWave * 1.8 * b,
        };
      };

      const computePortraitWalkGait = (
        strideBlend: number,
        rigW: number,
        rigH: number,
        legSplit: NonNullable<typeof idleSpec.legSplit>,
      ) => {
        const strideAmp = smoothStep(0.04, 0.88, strideBlend);
        const phase = st.walkPhase;
        const sL = Math.sin(phase);
        const sR = Math.sin(phase + Math.PI);
        const swingL = Math.pow(Math.max(0, sL), 0.82) * strideAmp;
        const swingR = Math.pow(Math.max(0, sR), 0.82) * strideAmp;

        const hipY = (legSplit.hipY / 100) * rigH;
        const lHipX = (legSplit.leftHipX / 100) * rigW;
        const rHipX = (legSplit.rightHipX / 100) * rigW;
        const legLen = Math.max(20, rigH - hipY);

        // Pelvis sits slightly lower during double support (sin=0) and rises onto planted leg at mid-stance
        const doubleSupportDrop = (1 - Math.abs(sL)) * 3.6 * strideAmp;
        const stanceLegScale = Math.max(0.85, (legLen - doubleSupportDrop) / legLen);

        const liftScaleL = Math.max(
          0.74,
          stanceLegScale - swingL * 0.13 * Math.min(1.35, legSwingScale),
        );
        const liftScaleR = Math.max(
          0.74,
          stanceLegScale - swingR * 0.13 * Math.min(1.35, legSwingScale),
        );

        const swingRotL = sL * 5.4 * legSwingScale * strideAmp;
        const swingRotR = sR * 5.4 * legSwingScale * strideAmp;
        const weightShiftX = -sL * 3.2 * legSwingScale * strideAmp;
        const hipRock = sL * 2.8 * legSwingScale * strideAmp;

        return {
          strideAmp,
          hipY,
          lHipX,
          rHipX,
          legLen,
          pelvisY: doubleSupportDrop,
          weightShiftX,
          hipRock,
          swingL,
          swingR,
          liftScaleL,
          liftScaleR,
          swingRotL,
          swingRotR,
          headBob: -Math.abs(sL) * 1.4 * strideAmp,
          headRock: -hipRock * 0.65,
        };
      };

      // === 1. IDLE / FRONT-WALK LAYER ===
      if (idleOpacity > 0.01) {
        const breath = st.isActive && !st.isIncapacitated ? Math.sin(t * 1.6) : 0;
        const actPose = computePortraitActionPose(portraitActionBlend);
        const frontLegSplit = idleSpec.legSplit;

        if (frontLegSplit) {
          const gait = computePortraitWalkGait(frontWalkBlend, idleW, idleH, frontLegSplit);
          const totalDropY = gait.pelvisY + actPose.crouchY;
          const totalShiftX = gait.weightShiftX + actPose.hipX;
          const crouchFactor = Math.max(0.7, (gait.legLen - actPose.crouchY) / gait.legLen);

          const lScaleY = gait.liftScaleL * crouchFactor;
          const rScaleY = gait.liftScaleR * crouchFactor;
          const lRot = gait.swingRotL - actPose.flareDeg;
          const rRot = gait.swingRotR + actPose.flareDeg;

          if (idleLeftLegRef.current) {
            idleLeftLegRef.current.setAttribute(
              'transform',
              `translate(${(totalShiftX + gait.lHipX).toFixed(2)}, ${(totalDropY + gait.hipY).toFixed(2)}) rotate(${lRot.toFixed(2)}) scale(${(1 + gait.swingL * 0.03).toFixed(4)}, ${lScaleY.toFixed(4)}) translate(${(-gait.lHipX).toFixed(2)}, ${(-gait.hipY).toFixed(2)})`,
            );
          }
          if (idleRightLegRef.current) {
            idleRightLegRef.current.setAttribute(
              'transform',
              `translate(${(totalShiftX + gait.rHipX).toFixed(2)}, ${(totalDropY + gait.hipY).toFixed(2)}) rotate(${rRot.toFixed(2)}) scale(${(1 + gait.swingR * 0.03).toFixed(4)}, ${rScaleY.toFixed(4)}) translate(${(-gait.rHipX).toFixed(2)}, ${(-gait.hipY).toFixed(2)})`,
            );
          }
          if (idleBreathRef.current) {
            const chestScaleY = (1 + 0.003 * breath) * actPose.torsoScaleY;
            const bodyRock = gait.hipRock + actPose.torsoTilt;
            idleBreathRef.current.setAttribute(
              'transform',
              `translate(${totalShiftX.toFixed(2)}, ${totalDropY.toFixed(2)}) rotate(${bodyRock.toFixed(2)}, ${idleSpineX.toFixed(1)}, ${gait.hipY.toFixed(1)}) scale(1, ${chestScaleY.toFixed(4)})`,
            );
          }
          if (idleHeadRef.current) {
            const nodAngle = headCur + actPose.headAngle + gait.headRock;
            idleHeadRef.current.setAttribute(
              'transform',
              `translate(0, ${gait.headBob.toFixed(2)}) rotate(${nodAngle.toFixed(2)}, ${idleHeadP.x.toFixed(1)}, ${idleHeadP.y.toFixed(1)})`,
            );
          }
        } else {
          const chestScaleY = (1 + 0.003 * breath) * actPose.torsoScaleY;
          if (idleBreathRef.current) {
            idleBreathRef.current.setAttribute(
              'transform',
              `translate(${actPose.hipX.toFixed(2)}, ${actPose.crouchY.toFixed(2)}) rotate(${actPose.torsoTilt.toFixed(2)}, ${idleSpineX.toFixed(1)}, ${(idleH * 0.55).toFixed(1)}) scale(1, ${chestScaleY.toFixed(4)})`,
            );
          }
          if (idleHeadRef.current) {
            idleHeadRef.current.setAttribute(
              'transform',
              `rotate(${(headCur + actPose.headAngle).toFixed(2)}, ${idleHeadP.x.toFixed(1)}, ${idleHeadP.y.toFixed(1)})`,
            );
          }
        }

        const lidOpacity = blinkScale > 0.08 ? 1 : 0;
        const lidScaleY = Math.max(0.05, blinkScale);
        if (idleLeftLidRef.current) {
          idleLeftLidRef.current.setAttribute('opacity', lidOpacity.toString());
          const ex = (idleSpec.eyes[0].cx / 100) * idleW;
          const ey = (idleSpec.eyes[0].cy / 100) * idleH;
          idleLeftLidRef.current.setAttribute(
            'transform',
            `translate(${ex.toFixed(1)}, ${ey.toFixed(1)}) scale(1, ${lidScaleY.toFixed(3)})`,
          );
        }
        if (idleRightLidRef.current) {
          idleRightLidRef.current.setAttribute('opacity', lidOpacity.toString());
          const ex = (idleSpec.eyes[1].cx / 100) * idleW;
          const ey = (idleSpec.eyes[1].cy / 100) * idleH;
          idleRightLidRef.current.setAttribute(
            'transform',
            `translate(${ex.toFixed(1)}, ${ey.toFixed(1)}) scale(1, ${lidScaleY.toFixed(3)})`,
          );
        }
      }

      // === 2. BACK LAYER (rear view walking upstage or inspecting/crouching/talking) ===
      if (backOpacity > 0.01) {
        const breath = st.isActive && !st.isIncapacitated ? Math.sin(t * 1.6) * 0.003 : 0;
        const actPose = computePortraitActionPose(portraitActionBlend);
        const backLegSplit = backSpec.legSplit;

        if (backLegSplit) {
          const gait = computePortraitWalkGait(backWalkBlend, backW, backH, backLegSplit);
          const totalDropY = gait.pelvisY + actPose.crouchY;
          const totalShiftX = gait.weightShiftX + actPose.hipX;
          const crouchFactor = Math.max(0.7, (gait.legLen - actPose.crouchY) / gait.legLen);

          const lScaleY = gait.liftScaleL * crouchFactor;
          const rScaleY = gait.liftScaleR * crouchFactor;
          const lRot = gait.swingRotL - actPose.flareDeg;
          const rRot = gait.swingRotR + actPose.flareDeg;

          if (backLeftLegRef.current) {
            backLeftLegRef.current.setAttribute(
              'transform',
              `translate(${(totalShiftX + gait.lHipX).toFixed(2)}, ${(totalDropY + gait.hipY).toFixed(2)}) rotate(${lRot.toFixed(2)}) scale(${(1 + gait.swingL * 0.025).toFixed(4)}, ${lScaleY.toFixed(4)}) translate(${(-gait.lHipX).toFixed(2)}, ${(-gait.hipY).toFixed(2)})`,
            );
          }
          if (backRightLegRef.current) {
            backRightLegRef.current.setAttribute(
              'transform',
              `translate(${(totalShiftX + gait.rHipX).toFixed(2)}, ${(totalDropY + gait.hipY).toFixed(2)}) rotate(${rRot.toFixed(2)}) scale(${(1 + gait.swingR * 0.025).toFixed(4)}, ${rScaleY.toFixed(4)}) translate(${(-gait.rHipX).toFixed(2)}, ${(-gait.hipY).toFixed(2)})`,
            );
          }
          if (backBreathRef.current) {
            const scaleY = (1 + breath) * actPose.torsoScaleY;
            const bodyRock = gait.hipRock + actPose.torsoTilt;
            backBreathRef.current.setAttribute(
              'transform',
              `translate(${totalShiftX.toFixed(2)}, ${totalDropY.toFixed(2)}) rotate(${bodyRock.toFixed(2)}, ${backSpineX.toFixed(1)}, ${gait.hipY.toFixed(1)}) scale(1, ${scaleY.toFixed(4)})`,
            );
          }
          if (backHeadRef.current) {
            const headAngle = gait.headRock + actPose.headAngle + (backWalkBlend < 0.05 && portraitActionBlend < 0.05 ? Math.sin(t * 1.1) * 0.8 : 0);
            backHeadRef.current.setAttribute(
              'transform',
              `translate(0, ${gait.headBob.toFixed(2)}) rotate(${headAngle.toFixed(2)}, ${backHeadP.x.toFixed(1)}, ${backHeadP.y.toFixed(1)})`,
            );
          }
        } else {
          if (backBreathRef.current) {
            backBreathRef.current.setAttribute(
              'transform',
              `translate(${actPose.hipX.toFixed(2)}, ${actPose.crouchY.toFixed(2)}) rotate(${actPose.torsoTilt.toFixed(2)}, ${backSpineX.toFixed(1)}, ${(backH * 0.72).toFixed(1)}) scale(1, ${((1 + breath) * actPose.torsoScaleY).toFixed(4)})`,
            );
          }
          if (backHeadRef.current) {
            backHeadRef.current.setAttribute(
              'transform',
              `rotate(${(actPose.headAngle + Math.sin(t * 1.1) * 0.8).toFixed(2)}, ${backHeadP.x.toFixed(1)}, ${backHeadP.y.toFixed(1)})`,
            );
          }
        }
      }

      // === 3. SKELETAL WALK / ACTION LAYER ===
      if (walkOpacity > 0.01) {
        const phase = st.walkPhase;
        const walkFactor = smoothStep(0.05, 0.85, walkBlend);
        const actFactor = smoothStep(0.05, 0.85, actionBlend) * (1 - walkFactor);
        const maxLegDeg = st.legSwingMaxDeg;

        let frontLeg = evaluateLegGait(
          phase,
          fwdSign,
          fHipP.y,
          rig.walk.frontThigh.length,
          rig.walk.frontShin.length,
          rig.walk.frontFoot,
          walkFactor,
          maxLegDeg,
        );
        let backLeg = evaluateLegGait(
          phase + Math.PI,
          fwdSign,
          bHipP.y,
          rig.walk.backThigh.length,
          rig.walk.backShin.length,
          rig.walk.backFoot,
          walkFactor,
          maxLegDeg,
        );

        const armSin = Math.sin(phase - 0.16);
        const forearmWave = Math.sin(phase - 0.42);
        let frontArmAngle = fwdSign * (maxLegDeg * 1.22) * armSin * walkFactor;
        let backArmAngle = -fwdSign * (maxLegDeg * 1.12) * armSin * walkFactor;
        let frontElbowAngle =
          -fwdSign * (4 + 32 * Math.pow(0.5 - 0.5 * forearmWave, 1.15)) * walkFactor;
        let backElbowAngle =
          -fwdSign * (4 + 30 * Math.pow(0.5 + 0.5 * forearmWave, 1.15)) * walkFactor;

        const attachedExtra = walkSpec.armsAttached ? 1.25 : 1.0;
        let shoulderBobY =
          4.6 * attachedExtra * (0.5 - 0.5 * Math.cos((phase - 0.18) * 2)) * walkFactor;
        let torsoSurgeX = fwdSign * 1.5 * Math.sin(phase * 2) * walkFactor;
        let torsoLean =
          fwdSign * (3.6 + 2.4 * attachedExtra * Math.cos((phase - 0.22) * 2)) * walkFactor;
        let headBobY = 2.4 * Math.cos((phase - 0.46) * 2) * walkFactor;
        let headNod =
          -fwdSign *
          (2.6 * Math.cos((phase - 0.42) * 2) + 1.4 * Math.sin(phase)) *
          walkFactor;

        if (actFactor > 0.01) {
          let actFHip = 0;
          let actFKnee = 4;
          let actBHip = 0;
          let actBKnee = 4;
          let actTorsoLean = 0;
          let actShoulderY = 0;
          let actHeadNod = 0;
          let actFArm = 0;
          let actFElbow = 0;
          let actBArm = 0;
          let actBElbow = 0;

          if (heldAction === 'pickup') {
            const reachWave = 0.5 + 0.5 * Math.sin(t * 4.8);
            actFHip = -22 * fwdSign;
            actFKnee = 40 * fwdSign;
            actBHip = -16 * fwdSign;
            actBKnee = 44 * fwdSign;
            actTorsoLean = (18 + reachWave * 6) * fwdSign;
            actShoulderY = 3.5;
            actHeadNod = 11 * fwdSign;
            actFArm = (-38 - reachWave * 14) * fwdSign;
            actFElbow = (-14 - reachWave * 8) * fwdSign;
            actBArm = 16 * fwdSign;
            actBElbow = -18 * fwdSign;
          } else if (heldAction === 'use') {
            const pressWave = Math.sin(t * 7.0);
            actFHip = -5 * fwdSign;
            actFKnee = 10 * fwdSign;
            actBHip = 4 * fwdSign;
            actBKnee = 4 * fwdSign;
            actTorsoLean = 8.5 * fwdSign;
            actShoulderY = 1.5;
            actHeadNod = 3.5 * fwdSign;
            actFArm = (-62 + pressWave * 7) * fwdSign;
            actFElbow = (-36 + pressWave * 12) * fwdSign;
            actBArm = 10 * fwdSign;
            actBElbow = -14 * fwdSign;
          } else if (heldAction === 'examine') {
            const gazeWave = Math.sin(t * 2.6);
            actFHip = -2 * fwdSign;
            actFKnee = 5 * fwdSign;
            actBHip = 2 * fwdSign;
            actBKnee = 3 * fwdSign;
            actTorsoLean = 4.5 * fwdSign;
            actHeadNod = (-5.5 + gazeWave * 2.6) * fwdSign;
            actFArm = -44 * fwdSign;
            actFElbow = (-74 + gazeWave * 4) * fwdSign;
            actBArm = 8 * fwdSign;
            actBElbow = -12 * fwdSign;
          } else {
            // 'talk'
            const talkWave = Math.sin(t * 5.6);
            const talkWave2 = Math.cos(t * 5.6);
            actFHip = -2 * fwdSign;
            actFKnee = 5 * fwdSign;
            actBHip = 2 * fwdSign;
            actBKnee = 3 * fwdSign;
            actTorsoLean = (2.5 + talkWave * 2.4) * fwdSign;
            actShoulderY = Math.abs(talkWave) * 1.4;
            actHeadNod = (-2.0 + talkWave2 * 3.8) * fwdSign;
            actFArm = (-28 + talkWave * 16) * fwdSign;
            actFElbow = (-52 + talkWave2 * 14) * fwdSign;
            actBArm = (-14 - talkWave * 10) * fwdSign;
            actBElbow = (-38 - talkWave2 * 10) * fwdSign;
          }

          const actFAnkle = -(actFHip + actFKnee) * 0.92;
          const actBAnkle = -(actBHip + actBKnee) * 0.92;

          const fH = frontLeg.hipAngle + actFHip * actFactor;
          const fK = frontLeg.kneeAngle + actFKnee * actFactor;
          const fA = frontLeg.ankleAngle + actFAnkle * actFactor;
          frontLeg = {
            hipAngle: fH,
            kneeAngle: fK,
            ankleAngle: fA,
            bottomY: computeSoleBottomY(
              fHipP.y,
              rig.walk.frontThigh.length,
              rig.walk.frontShin.length,
              rig.walk.frontFoot,
              fH,
              fK,
              fA,
              fwdSign,
            ),
          };

          const bH = backLeg.hipAngle + actBHip * actFactor;
          const bK = backLeg.kneeAngle + actBKnee * actFactor;
          const bA = backLeg.ankleAngle + actBAnkle * actFactor;
          backLeg = {
            hipAngle: bH,
            kneeAngle: bK,
            ankleAngle: bA,
            bottomY: computeSoleBottomY(
              bHipP.y,
              rig.walk.backThigh.length,
              rig.walk.backShin.length,
              rig.walk.backFoot,
              bH,
              bK,
              bA,
              fwdSign,
            ),
          };

          frontArmAngle += actFArm * actFactor;
          frontElbowAngle += actFElbow * actFactor;
          backArmAngle += actBArm * actFactor;
          backElbowAngle += actBElbow * actFactor;
          torsoLean += actTorsoLean * actFactor;
          shoulderBobY += actShoulderY * actFactor;
          headNod += actHeadNod * actFactor;
          torsoSurgeX += 0;
          headBobY += 0;
        }

        const floorPinY = walkH - Math.max(frontLeg.bottomY, backLeg.bottomY);

        if (walkBodyShiftRef.current) {
          walkBodyShiftRef.current.setAttribute('transform', `translate(0, ${floorPinY.toFixed(2)})`);
        }
        const torsoXform = `translate(${torsoSurgeX.toFixed(2)}, ${shoulderBobY.toFixed(2)}) rotate(${torsoLean.toFixed(2)}, ${torsoP.x.toFixed(1)}, ${torsoP.y.toFixed(1)})`;
        if (walkBackArmTorsoSyncRef.current) {
          walkBackArmTorsoSyncRef.current.setAttribute('transform', torsoXform);
        }
        if (walkUpperBodyRef.current) {
          walkUpperBodyRef.current.setAttribute('transform', torsoXform);
        }
        if (walkHeadRef.current) {
          walkHeadRef.current.setAttribute(
            'transform',
            `translate(0, ${headBobY.toFixed(2)}) rotate(${headNod.toFixed(2)}, ${walkHeadP.x.toFixed(1)}, ${walkHeadP.y.toFixed(1)})`,
          );
        }

        if (walkFrontArmRef.current) {
          walkFrontArmRef.current.setAttribute(
            'transform',
            `translate(${fArmP.x.toFixed(1)}, ${fArmP.y.toFixed(1)}) rotate(${frontArmAngle.toFixed(2)})`,
          );
        }
        if (walkFrontElbowRef.current && rig.walk.frontUpperArm) {
          walkFrontElbowRef.current.setAttribute(
            'transform',
            `translate(0, ${rig.walk.frontUpperArm.length.toFixed(1)}) rotate(${frontElbowAngle.toFixed(2)})`,
          );
        }
        if (walkBackArmRef.current) {
          walkBackArmRef.current.setAttribute(
            'transform',
            `translate(${bArmP.x.toFixed(1)}, ${bArmP.y.toFixed(1)}) rotate(${backArmAngle.toFixed(2)})`,
          );
        }
        if (walkBackElbowRef.current && rig.walk.backUpperArm) {
          walkBackElbowRef.current.setAttribute(
            'transform',
            `translate(0, ${rig.walk.backUpperArm.length.toFixed(1)}) rotate(${backElbowAngle.toFixed(2)})`,
          );
        }

        if (walkFrontHipRef.current) {
          walkFrontHipRef.current.setAttribute(
            'transform',
            `translate(${fHipP.x.toFixed(1)}, ${fHipP.y.toFixed(1)}) rotate(${frontLeg.hipAngle.toFixed(2)})`,
          );
        }
        if (walkFrontKneeRef.current) {
          walkFrontKneeRef.current.setAttribute(
            'transform',
            `translate(0, ${rig.walk.frontThigh.length.toFixed(1)}) rotate(${frontLeg.kneeAngle.toFixed(2)})`,
          );
        }
        if (walkFrontAnkleRef.current) {
          walkFrontAnkleRef.current.setAttribute(
            'transform',
            `translate(0, ${rig.walk.frontShin.length.toFixed(1)}) rotate(${frontLeg.ankleAngle.toFixed(2)})`,
          );
        }

        if (walkBackHipRef.current) {
          walkBackHipRef.current.setAttribute(
            'transform',
            `translate(${bHipP.x.toFixed(1)}, ${bHipP.y.toFixed(1)}) rotate(${backLeg.hipAngle.toFixed(2)})`,
          );
        }
        if (walkBackKneeRef.current) {
          walkBackKneeRef.current.setAttribute(
            'transform',
            `translate(0, ${rig.walk.backThigh.length.toFixed(1)}) rotate(${backLeg.kneeAngle.toFixed(2)})`,
          );
        }
        if (walkBackAnkleRef.current) {
          walkBackAnkleRef.current.setAttribute(
            'transform',
            `translate(0, ${rig.walk.backShin.length.toFixed(1)}) rotate(${backLeg.ankleAngle.toFixed(2)})`,
          );
        }

        if (shadowRef.current) {
          const strideSpread = Math.abs(Math.sin(phase)) * walkBlend;
          shadowRef.current.setAttribute('rx', (37 + strideSpread * 7).toFixed(1));
          shadowRef.current.setAttribute('ry', (9.8 - strideSpread * 0.7).toFixed(1));
        }
      } else if (shadowRef.current) {
        const portraitStride =
          Math.abs(Math.sin(st.walkPhase)) * Math.max(frontWalkBlend, backWalkBlend);
        shadowRef.current.setAttribute('rx', (37 + portraitStride * 3.5).toFixed(1));
        shadowRef.current.setAttribute('ry', (9.8 + portraitStride * 0.6).toFixed(1));
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [backH, backSpec, backSpineX, backW, charId, idleH, idleSpec, idleSpineX, idleW, rig, walkH, walkSpec, walkW]);

  const effectiveSideFacing: 'left' | 'right' =
    facing === 'left' || facing === 'right' ? facing : idleSpec.naturalFacing;
  const idleFlipX = effectiveSideFacing !== idleSpec.naturalFacing ? -1 : 1;
  const walkFlipX = effectiveSideFacing !== walkSpec.naturalFacing ? -1 : 1;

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
      {/* Grounded contact shadow */}
      <ellipse
        ref={shadowRef}
        cx={0}
        cy={0}
        rx={37}
        ry={9.8}
        fill="rgba(8, 10, 16, 0.48)"
        pointerEvents="none"
      />

      {isActive && (
        <ellipse
          cx={0}
          cy={0}
          rx={44}
          ry={12.4}
          fill="none"
          stroke={isIncapacitated ? 'rgb(255, 118, 118)' : 'rgb(255, 232, 138)'}
          strokeWidth={2.2}
          pointerEvents="none"
        />
      )}

      {rig ? (
        <>
          {/* LAYER A: Authentic Sitcom Indie Cálida front portrait with split articulated legs */}
          <g ref={idleLayerRef} transform={`scale(${idleFlipX}, 1)`}>
            <g transform={`translate(${(-idleSpineX).toFixed(2)}, ${(-idleH).toFixed(2)})`}>
              {rig.idle.leftLegUrl && (
                <g ref={idleLeftLegRef}>
                  <image
                    href={rig.idle.leftLegUrl}
                    x={0}
                    y={0}
                    width={idleW}
                    height={idleH}
                  />
                </g>
              )}
              {rig.idle.rightLegUrl && (
                <g ref={idleRightLegRef}>
                  <image
                    href={rig.idle.rightLegUrl}
                    x={0}
                    y={0}
                    width={idleW}
                    height={idleH}
                  />
                </g>
              )}
              <g ref={idleBreathRef}>
                <image
                  href={rig.idle.bodyUrl}
                  x={0}
                  y={0}
                  width={idleW}
                  height={idleH}
                />
                <g ref={idleHeadRef}>
                  <image
                    href={rig.idle.headUrl}
                    x={0}
                    y={0}
                    width={idleW}
                    height={idleH}
                  />
                  {/* Natural eye blinks aligned to exact portrait eye coordinates */}
                  <g ref={idleLeftLidRef} opacity={0} pointerEvents="none">
                    <ellipse
                      cx={0}
                      cy={0}
                      rx={(idleSpec.eyes[0].rx / 100) * idleW}
                      ry={(idleSpec.eyes[0].ry / 100) * idleH}
                      fill={idleSpec.skinColor}
                    />
                    <path
                      d={`M ${((-idleSpec.eyes[0].rx / 100) * idleW).toFixed(1)},0.4 Q 0,${((idleSpec.eyes[0].ry / 100) * idleH * 0.7).toFixed(1)} ${((idleSpec.eyes[0].rx / 100) * idleW).toFixed(1)},0.4`}
                      fill="none"
                      stroke={idleSpec.lashColor}
                      strokeWidth={1.5}
                      strokeLinecap="round"
                    />
                  </g>
                  <g ref={idleRightLidRef} opacity={0} pointerEvents="none">
                    <ellipse
                      cx={0}
                      cy={0}
                      rx={(idleSpec.eyes[1].rx / 100) * idleW}
                      ry={(idleSpec.eyes[1].ry / 100) * idleH}
                      fill={idleSpec.skinColor}
                    />
                    <path
                      d={`M ${((-idleSpec.eyes[1].rx / 100) * idleW).toFixed(1)},0.4 Q 0,${((idleSpec.eyes[1].ry / 100) * idleH * 0.7).toFixed(1)} ${((idleSpec.eyes[1].rx / 100) * idleW).toFixed(1)},0.4`}
                      fill="none"
                      stroke={idleSpec.lashColor}
                      strokeWidth={1.5}
                      strokeLinecap="round"
                    />
                  </g>
                </g>
              </g>
            </g>
          </g>

          {/* LAYER C: Authentic Rear / Back-view sprite with split articulated legs */}
          <g ref={backLayerRef} opacity={0} visibility="hidden">
            <g transform={`translate(${(-backSpineX).toFixed(2)}, ${(-backH).toFixed(2)})`}>
              {rig.back.leftLegUrl && (
                <g ref={backLeftLegRef}>
                  <image
                    href={rig.back.leftLegUrl}
                    x={0}
                    y={0}
                    width={backW}
                    height={backH}
                  />
                </g>
              )}
              {rig.back.rightLegUrl && (
                <g ref={backRightLegRef}>
                  <image
                    href={rig.back.rightLegUrl}
                    x={0}
                    y={0}
                    width={backW}
                    height={backH}
                  />
                </g>
              )}
              <g ref={backBreathRef}>
                <image
                  href={rig.back.bodyUrl}
                  x={0}
                  y={0}
                  width={backW}
                  height={backH}
                />
                <g ref={backHeadRef}>
                  <image
                    href={rig.back.headUrl}
                    x={0}
                    y={0}
                    width={backW}
                    height={backH}
                  />
                </g>
              </g>
            </g>
          </g>

          {/* LAYER B: Symmetric 0°-normalized 2-bone arm + flat-floor-locked leg WALK & ACTION rig */}
          <g ref={walkLayerRef} opacity={0} visibility="hidden" transform={`scale(${walkFlipX}, 1)`}>
            <g transform={`translate(${(-walkSpineX).toFixed(2)}, ${(-walkH).toFixed(2)})`}>
              <g ref={walkBodyShiftRef}>
                {/* 1. Back arm (synced to torso lean, tucked behind body & legs) */}
                {rig.walk.backUpperArm && (
                  <g ref={walkBackArmTorsoSyncRef}>
                    <g ref={walkBackArmRef}>
                      {rig.walk.backForearm && (
                        <g ref={walkBackElbowRef}>
                          <image
                            href={rig.walk.backForearm.url}
                            x={-rig.walk.backForearm.anchorX}
                            y={-rig.walk.backForearm.anchorY}
                            width={rig.walk.backForearm.width}
                            height={rig.walk.backForearm.height}
                          />
                        </g>
                      )}
                      <image
                        href={rig.walk.backUpperArm.url}
                        x={-rig.walk.backUpperArm.anchorX}
                        y={-rig.walk.backUpperArm.anchorY}
                        width={rig.walk.backUpperArm.width}
                        height={rig.walk.backUpperArm.height}
                      />
                    </g>
                  </g>
                )}

                {/* 2. Back leg (identical straight geometry, subtle depth shading) */}
                <g ref={walkBackHipRef}>
                  <g ref={walkBackKneeRef}>
                    <g ref={walkBackAnkleRef}>
                      <image
                        href={rig.walk.backFoot.url}
                        x={-rig.walk.backFoot.anchorX}
                        y={-rig.walk.backFoot.anchorY}
                        width={rig.walk.backFoot.width}
                        height={rig.walk.backFoot.height}
                      />
                    </g>
                    <image
                      href={rig.walk.backShin.url}
                      x={-rig.walk.backShin.anchorX}
                      y={-rig.walk.backShin.anchorY}
                      width={rig.walk.backShin.width}
                      height={rig.walk.backShin.height}
                    />
                  </g>
                  <image
                    href={rig.walk.backThigh.url}
                    x={-rig.walk.backThigh.anchorX}
                    y={-rig.walk.backThigh.anchorY}
                    width={rig.walk.backThigh.width}
                    height={rig.walk.backThigh.height}
                  />
                </g>

                {/* 3. Front leg (tucked cleanly under torso jacket/skirt hem) */}
                <g ref={walkFrontHipRef}>
                  <g ref={walkFrontKneeRef}>
                    <g ref={walkFrontAnkleRef}>
                      <image
                        href={rig.walk.frontFoot.url}
                        x={-rig.walk.frontFoot.anchorX}
                        y={-rig.walk.frontFoot.anchorY}
                        width={rig.walk.frontFoot.width}
                        height={rig.walk.frontFoot.height}
                      />
                    </g>
                    <image
                      href={rig.walk.frontShin.url}
                      x={-rig.walk.frontShin.anchorX}
                      y={-rig.walk.frontShin.anchorY}
                      width={rig.walk.frontShin.width}
                      height={rig.walk.frontShin.height}
                    />
                  </g>
                  <image
                    href={rig.walk.frontThigh.url}
                    x={-rig.walk.frontThigh.anchorX}
                    y={-rig.walk.frontThigh.anchorY}
                    width={rig.walk.frontThigh.width}
                    height={rig.walk.frontThigh.height}
                  />
                </g>

                {/* 4. Upper torso + head + front arm */}
                <g ref={walkUpperBodyRef}>
                  <image href={rig.walk.torsoUrl} x={0} y={0} width={walkW} height={walkH} />
                  <g ref={walkHeadRef}>
                    <image href={rig.walk.headUrl} x={0} y={0} width={walkW} height={walkH} />
                  </g>
                  {rig.walk.frontUpperArm && (
                    <g ref={walkFrontArmRef}>
                      {rig.walk.frontForearm && (
                        <g ref={walkFrontElbowRef}>
                          <image
                            href={rig.walk.frontForearm.url}
                            x={-rig.walk.frontForearm.anchorX}
                            y={-rig.walk.frontForearm.anchorY}
                            width={rig.walk.frontForearm.width}
                            height={rig.walk.frontForearm.height}
                          />
                        </g>
                      )}
                      <image
                        href={rig.walk.frontUpperArm.url}
                        x={-rig.walk.frontUpperArm.anchorX}
                        y={-rig.walk.frontUpperArm.anchorY}
                        width={rig.walk.frontUpperArm.width}
                        height={rig.walk.frontUpperArm.height}
                      />
                    </g>
                  )}
                </g>
              </g>
            </g>
          </g>
        </>
      ) : null}

      {/* Hitbox + floating nameplate (never mirrored!) */}
      <rect x={-42} y={-278} width={84} height={282} fill="transparent" data-uid={uid} />
      <rect
        x={-56}
        y={-305}
        width={112}
        height={21}
        rx={5}
        fill="rgba(12, 15, 22, 0.82)"
        pointerEvents="none"
      />
      <text
        x={0}
        y={-290}
        textAnchor="middle"
        fill={isIncapacitated ? 'rgb(255, 168, 168)' : labelColor}
        fontSize={12}
        fontWeight={700}
        pointerEvents="none"
      >
        {isActive ? `${label} ★` : label}
      </text>
    </g>
  );
};
