import React, { useEffect, useRef, useState } from 'react';
import phoneboxSceneImg from '../assets/images/scene_phonebox_1995_ink_1796010637883.jpg';
import tubeSceneImg from '../assets/images/scene_tube_1995_ink_1796010635143.jpg';
import { MovieRoomId } from '../core/creative/movieScriptBlueprint';
import {
  BlackCabAwayArt,
  BlackCabNearArt,
  BurgundyCoatWalkerArt,
  OliveTrenchWalkerArt,
  PedJointRefs,
  PerspectiveRay,
  VehicleRefs,
  applyPedPose,
  applyVehiclePose,
  computePedGait,
  makeEmptyPedRefs,
  makeEmptyVehicleRefs,
  projectPerspective,
} from './PorchAnimatedProps';

interface SohoAndCamdenAnimatedPropsProps {
  roomId: MovieRoomId;
}

function smoothStep(edge0: number, edge1: number, x: number): number {
  const t = Math.min(Math.max((x - edge0) / (edge1 - edge0), 0), 1);
  return t * t * (3 - 2 * t);
}

export const SohoAndCamdenAnimatedProps: React.FC<SohoAndCamdenAnimatedPropsProps> = ({
  roomId,
}) => {
  const [tick, setTick] = useState(0);

  // 60fps refs for Camden Tube (train + commuters behind ticket barriers)
  const tubeTrainRef = useRef<SVGGElement | null>(null);
  const tubeCommuter1Ref = useRef<PedJointRefs>(makeEmptyPedRefs());
  const tubeCommuter2Ref = useRef<PedJointRefs>(makeEmptyPedRefs());

  // 60fps refs for Soho Berwick Street (black cabs + rainy pedestrian)
  const sohoCabNearRef = useRef<VehicleRefs>(makeEmptyVehicleRefs());
  const sohoCabAwayRef = useRef<VehicleRefs>(makeEmptyVehicleRefs());
  const sohoPedRef = useRef<PedJointRefs>(makeEmptyPedRefs());

  useEffect(() => {
    const id = window.setInterval(() => {
      setTick((t) => (t + 1) % 360);
    }, 85);
    return () => window.clearInterval(id);
  }, []);

  // Dedicated 60fps requestAnimationFrame loop for moving trains, commuters, and cabs
  useEffect(() => {
    if (roomId !== 'scene_camden_tube' && roomId !== 'scene_soho_phonebox') {
      return;
    }

    const start = performance.now();
    let raf = 0;

    // Tube station barrier corridor commuters
    const tubeP1Ray: PerspectiveRay = {
      xVp: 850,
      xNear: 730,
      yNear: 418,
      scaleNear: 0.62,
      zMin: 1.0,
      zMax: 1.9,
    };

    // Soho Berwick Street vanishing point near alley mist (456, 290)
    const SOHO_Y_VP = 290;
    const sohoCabNearRay: PerspectiveRay = {
      xVp: 462,
      xNear: 748,
      yNear: 575,
      scaleNear: 1.05,
      zMin: 1.0,
      zMax: 4.8,
    };
    const sohoCabAwayRay: PerspectiveRay = {
      xVp: 444,
      xNear: 576,
      yNear: 558,
      scaleNear: 0.96,
      zMin: 1.0,
      zMax: 4.8,
    };
    const sohoPedRay: PerspectiveRay = {
      xVp: 520,
      xNear: 1090,
      yNear: 540,
      scaleNear: 1.18,
      zMin: 1.0,
      zMax: 4.4,
    };

    const frame = (now: number) => {
      const elapsed = (now - start) / 1000;

      if (roomId === 'scene_camden_tube') {
        // 1. 1995 Northern Line Tube train emerging and gliding smoothly through arched tunnel aperture
        if (tubeTrainRef.current) {
          const cycle = elapsed % 14.0;
          if (cycle < 5.6) {
            const p = cycle / 5.6;
            // Approaches from deep left tunnel bend to foreground left platform rim and smoothly pulls forward
            const ease = p < 0.45 ? smoothStep(0, 0.45, p) : 1;
            const z = p < 0.55 ? 3.8 - ease * 2.8 : 1.0 + (p - 0.55) * 4.2;
            const u = 1 / Math.max(0.85, z);
            const tx = 415 - (1 - u) * 72 + (p > 0.55 ? (p - 0.55) * 260 : 0);
            const ty = 325 + u * 112;
            const scale = 0.24 + u * 0.88;
            const op = smoothStep(0, 0.14, p) * (1 - smoothStep(0.84, 1.0, p));
            tubeTrainRef.current.setAttribute('visibility', 'visible');
            tubeTrainRef.current.setAttribute('opacity', op.toFixed(3));
            tubeTrainRef.current.setAttribute(
              'transform',
              `translate(${tx.toFixed(1)}, ${ty.toFixed(1)}) scale(${scale.toFixed(3)})`,
            );
          } else {
            tubeTrainRef.current.setAttribute('visibility', 'hidden');
          }
        }

        // 2. Subtle Tube commuters passing cleanly behind the ticket barrier line
        const c1Cycle = elapsed % 16.0;
        if (c1Cycle < 8.5) {
          const p = c1Cycle / 8.5;
          const x = 670 + p * 355;
          const y = 398 - Math.sin(p * Math.PI) * 6;
          const gait = computePedGait(p * 32, 1);
          const op = smoothStep(0, 0.12, p) * (1 - smoothStep(0.86, 1.0, p));
          applyPedPose(tubeCommuter1Ref.current, true, x, y, 0.56, op, gait);
        } else {
          applyPedPose(tubeCommuter1Ref.current, false, 0, 0, 1, 0, computePedGait(0, 1));
        }

        const c2Cycle = (elapsed + 7.0) % 18.0;
        if (c2Cycle < 9.0) {
          const p = c2Cycle / 9.0;
          const worldZ = tubeP1Ray.zMin + (tubeP1Ray.zMax - tubeP1Ray.zMin) * p;
          const proj = projectPerspective(tubeP1Ray, worldZ, 265);
          const gait = computePedGait(p * 26, -1);
          const op = smoothStep(0, 0.15, p) * (1 - smoothStep(0.82, 1.0, p));
          applyPedPose(tubeCommuter2Ref.current, true, proj.x, proj.y, proj.scale, op, gait, true);
        } else {
          applyPedPose(tubeCommuter2Ref.current, false, 0, 0, 1, 0, computePedGait(0, -1));
        }
      }

      if (roomId === 'scene_soho_phonebox') {
        // 1. Austin FX4 Black Cab coming DOWN Berwick Street toward foreground right
        const cNear = elapsed % 16.0;
        if (cNear < 6.4) {
          const p = cNear / 6.4;
          const worldZ = sohoCabNearRay.zMax - (sohoCabNearRay.zMax - sohoCabNearRay.zMin) * p;
          const dist = sohoCabNearRay.zMax - worldZ;
          const proj = projectPerspective(sohoCabNearRay, worldZ, SOHO_Y_VP);
          const alpha = smoothStep(306, 336, proj.y);
          const bounce = Math.sin(elapsed * 22) * 0.45;
          const wheelDeg = (dist * 420) % 360;
          applyVehiclePose(sohoCabNearRef.current, alpha > 0.01, proj.x, proj.y, proj.scale, alpha, bounce, wheelDeg);
        } else {
          applyVehiclePose(sohoCabNearRef.current, false, 0, 0, 1, 0, 0, 0);
        }

        // 2. Austin FX4 Black Cab driving AWAY up Berwick Street into dusk mist
        const cAway = (elapsed + 8.5) % 18.0;
        if (cAway < 6.6) {
          const p = cAway / 6.6;
          const worldZ = sohoCabAwayRay.zMin + (sohoCabAwayRay.zMax - sohoCabAwayRay.zMin) * p;
          const dist = worldZ - sohoCabAwayRay.zMin;
          const proj = projectPerspective(sohoCabAwayRay, worldZ, SOHO_Y_VP);
          const alpha = smoothStep(306, 336, proj.y);
          const bounce = Math.sin(elapsed * 21 + 1) * 0.45;
          const wheelDeg = -(dist * 420) % 360;
          applyVehiclePose(sohoCabAwayRef.current, alpha > 0.01, proj.x, proj.y, proj.scale, alpha, bounce, wheelDeg);
        } else {
          applyVehiclePose(sohoCabAwayRef.current, false, 0, 0, 1, 0, 0, 0);
        }

        // 3. Articulated rainy Soho pedestrian walking past Vinyl Heaven & Music Exchange
        const pCycle = (elapsed + 2.5) % 19.0;
        if (pCycle < 14.5) {
          const p = pCycle / 14.5;
          const worldZ = sohoPedRay.zMin + (sohoPedRay.zMax - sohoPedRay.zMin) * p;
          const dist = worldZ - sohoPedRay.zMin;
          const proj = projectPerspective(sohoPedRay, worldZ, SOHO_Y_VP);
          const alpha = smoothStep(308, 342, proj.y) * (1 - smoothStep(0.88, 1.0, p));
          const gait = computePedGait(dist * 9.8, 1);
          applyPedPose(sohoPedRef.current, alpha > 0.01, proj.x, proj.y, proj.scale, alpha, gait, true);
        } else {
          applyPedPose(sohoPedRef.current, false, 0, 0, 1, 0, computePedGait(0, 1));
        }
      }

      raf = window.requestAnimationFrame(frame);
    };

    raf = window.requestAnimationFrame(frame);
    return () => window.cancelAnimationFrame(raf);
  }, [roomId]);

  if (roomId === 'scene_house_attic') {
    const safelightSway = Math.sin(tick * 0.08) * 1.6;
    const negSway = Math.sin(tick * 0.1) * 2.1;

    return (
      <g pointerEvents="none">
        <defs>
          <radialGradient id="attic-safelight-halo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ff4c5e" stopOpacity="0.48" />
            <stop offset="55%" stopColor="#d92238" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#d92238" stopOpacity="0" />
          </radialGradient>
          <clipPath id="attic-skylight-clip">
            <polygon points="908,142 1034,76 1172,214 1038,274" />
          </clipPath>
        </defs>

        {/* Swaying crimson darkroom safelight wash at exact hanging bulb (557, 103) */}
        <g transform={`rotate(${safelightSway.toFixed(2)}, 557, 18)`}>
          <circle
            cx={557}
            cy={103}
            r={96}
            fill="url(#attic-safelight-halo)"
            className="safelight-pulse"
            style={{ mixBlendMode: 'screen' }}
          />
        </g>

        {/* Gentle airflow sway on drying 35mm film negatives */}
        {[406, 466, 518, 686, 782].map((nx, idx) => (
          <line
            key={`neg_sway_${idx}`}
            x1={nx}
            y1={154}
            x2={nx + Math.sin(tick * 0.1 + idx) * 2.2}
            y2={212}
            stroke="rgba(255, 118, 134, 0.22)"
            strokeWidth={14}
            strokeLinecap="round"
            transform={`rotate(${(negSway * (idx % 2 === 0 ? 1 : -0.8)).toFixed(2)}, ${nx}, 154)`}
            style={{ mixBlendMode: 'screen' }}
          />
        ))}

        {/* Developer chemical bath liquid reflections inside trays */}
        <ellipse
          cx={366}
          cy={328}
          rx={38}
          ry={5}
          fill="rgba(255, 132, 148, 0.26)"
          className="safelight-pulse"
          style={{ mixBlendMode: 'screen' }}
        />
        <ellipse
          cx={455}
          cy={328}
          rx={38}
          ry={5}
          fill="rgba(255, 198, 136, 0.24)"
          className="safelight-pulse"
          style={{ animationDelay: '0.7s', mixBlendMode: 'screen' }}
        />
        <ellipse
          cx={542}
          cy={328}
          rx={38}
          ry={5}
          fill="rgba(255, 108, 126, 0.28)"
          className="safelight-pulse"
          style={{ animationDelay: '1.3s', mixBlendMode: 'screen' }}
        />

        {/* Camden rain falling strictly outside the opened skylight glass */}
        <g clipPath="url(#attic-skylight-clip)">
          {[938, 972, 1006, 1044, 1082, 1122].map((rx, idx) => (
            <line
              key={`attic_rain_${idx}`}
              x1={rx}
              y1={108 + (idx % 3) * 28}
              x2={rx - 6}
              y2={132 + (idx % 3) * 28}
              stroke="rgba(202, 226, 255, 0.56)"
              strokeWidth={1.4}
              strokeLinecap="round"
              className="rain-streak"
              style={{ animationDelay: `${idx * 0.24}s` }}
            />
          ))}
        </g>
      </g>
    );
  }

  if (roomId === 'scene_camden_tube') {
    const barrierLed = 0.45 + 0.55 * Math.sin(tick * 0.28);

    return (
      <g pointerEvents="none">
        <defs>
          <clipPath id="tube-tunnel-arch-clip">
            <path d="M 192,452 L 194,258 C 202,155 288,118 374,118 C 460,118 538,162 544,264 L 544,452 Z" />
          </clipPath>
          <clipPath id="tube-behind-barriers-clip">
            <rect x={672} y={248} width={356} height={192} />
          </clipPath>
          <clipPath id="tube-barrier-occluder">
            <path d="M 672,334 H 1028 V 498 H 672 Z" />
          </clipPath>
          <radialGradient id="tube-headlight-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fff4bf" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#ffd166" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Passing 1995 Northern Line Tube train gliding inside arched brick tunnel */}
        <g clipPath="url(#tube-tunnel-arch-clip)">
          <g ref={tubeTrainRef} visibility="hidden" opacity={0}>
            {/* Rounded 1973-stock Tube train front cab + carriage flank */}
            <path
              d="M -68,-94 C -54,-118 46,-118 58,-94 L 66,-14 L -74,-14 Z"
              fill="#d9d5cc"
              stroke="#141418"
              strokeWidth={2.5}
              strokeLinejoin="round"
            />
            <path d="M -71,-48 L 62,-48 L 65,-14 L -74,-14 Z" fill="#9e242c" stroke="#141418" strokeWidth={2.2} />
            <path d="M -52,-98 L 42,-98 L 48,-76 L -58,-76 Z" fill="#1e3c78" stroke="#141418" strokeWidth={1.8} />
            {/* Destination blind & warm cab windscreens */}
            <rect x={-48} y={-72} width={38} height={22} rx={3} fill="#253244" stroke="#141418" strokeWidth={1.7} />
            <rect x={4} y={-72} width={38} height={22} rx={3} fill="#253244" stroke="#141418" strokeWidth={1.7} />
            <rect x={-18} y={-92} width={36} height={12} rx={2} fill="#14161e" />
            <text x={0} y={-83} textAnchor="middle" fill="#ffd97a" fontSize={7.5} fontWeight={800}>
              MORDEN
            </text>
            {/* Twin warm train headlights + track glare */}
            <circle cx={-48} cy={-28} r={7.5} fill="#fff5cc" stroke="#141418" strokeWidth={1.5} />
            <circle cx={42} cy={-28} r={7.5} fill="#fff5cc" stroke="#141418" strokeWidth={1.5} />
            <circle cx={-48} cy={-28} r={22} fill="url(#tube-headlight-glow)" style={{ mixBlendMode: 'screen' }} />
            <circle cx={42} cy={-28} r={22} fill="url(#tube-headlight-glow)" style={{ mixBlendMode: 'screen' }} />
            {/* Lit side carriage windows trailing deeper along curve */}
            <path
              d="M -74,-92 L -145,-72 L -145,-26 L -74,-14 Z"
              fill="#b8b4aa"
              stroke="#141418"
              strokeWidth={2}
            />
            <polygon points="-86,-78 -108,-72 -108,-42 -86,-44" fill="#ffe6a6" opacity={0.85} />
            <polygon points="-116,-70 -136,-65 -136,-38 -116,-40" fill="#ffe6a6" opacity={0.85} />
          </g>
        </g>

        {/* Commuters passing cleanly behind the ticket barriers */}
        <g clipPath="url(#tube-behind-barriers-clip)">
          <g ref={(el) => { tubeCommuter1Ref.current.group = el; }} visibility="hidden" opacity={0}>
            <BurgundyCoatWalkerArt joints={tubeCommuter1Ref.current} />
          </g>
          <g ref={(el) => { tubeCommuter2Ref.current.group = el; }} visibility="hidden" opacity={0}>
            <OliveTrenchWalkerArt joints={tubeCommuter2Ref.current} />
          </g>
          {/* Silver ticket barrier foreground occluder slice */}
          <image
            href={tubeSceneImg}
            x={0}
            y={0}
            width={1280}
            height={620}
            preserveAspectRatio="xMidYMid slice"
            clipPath="url(#tube-barrier-occluder)"
          />
        </g>

        {/* Ticket barrier green entry status LEDs */}
        {[726, 774, 822, 870, 922, 976].map((bx, i) => (
          <circle
            key={`bar_led_${i}`}
            cx={bx}
            cy={349}
            r={2.8}
            fill="#4ef285"
            opacity={i % 2 === 0 ? barrierLed : 1 - barrierLed * 0.45}
          />
        ))}
      </g>
    );
  }

  if (roomId === 'scene_camden_club') {
    const beamSwingA = Math.sin(tick * 0.08) * 14;
    const beamSwingB = Math.cos(tick * 0.07) * 16;
    const breakerPulse = 0.42 + 0.58 * Math.sin(tick * 0.35);

    return (
      <g pointerEvents="none">
        <defs>
          <clipPath id="club-stage-arch-clip">
            <path d="M 888,418 L 888,204 C 896,132 956,112 1020,112 C 1084,112 1144,134 1152,206 L 1152,418 Z" />
          </clipPath>
          <radialGradient id="club-amber-spot" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffc864" stopOpacity="0.46" />
            <stop offset="100%" stopColor="#ff8c2e" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Overhead backstage amber ceiling lamps */}
        <circle cx={492} cy={46} r={54} fill="url(#club-amber-spot)" className="lamp-warm-glow" style={{ mixBlendMode: 'screen' }} />
        <circle cx={578} cy={56} r={58} fill="url(#club-amber-spot)" className="lamp-warm-glow" style={{ mixBlendMode: 'screen' }} />
        <circle cx={638} cy={42} r={50} fill="url(#club-amber-spot)" className="lamp-warm-glow" style={{ mixBlendMode: 'screen' }} />

        {/* Sweeping volumetric stage spotlights & distant performer/crowd silhouettes strictly inside stage arch */}
        <g clipPath="url(#club-stage-arch-clip)">
          <g transform={`rotate(${beamSwingA.toFixed(1)}, 960, 145)`}>
            <polygon
              points="952,145 876,415 1032,415"
              fill="rgba(216, 102, 255, 0.22)"
              style={{ mixBlendMode: 'screen' }}
            />
          </g>
          <g transform={`rotate(${beamSwingB.toFixed(1)}, 1094, 152)`}>
            <polygon
              points="1088,152 1002,415 1148,415"
              fill="rgba(96, 232, 255, 0.2)"
              style={{ mixBlendMode: 'screen' }}
            />
          </g>
          {/* Subtle guitarist/crowd silhouette swaying at stage floor */}
          <g
            transform={`translate(${1018 + Math.sin(tick * 0.14) * 5}, ${352 + Math.abs(Math.sin(tick * 0.24)) * 3})`}
            opacity={0.44}
          >
            <circle cx={0} cy={-38} r={6.5} fill="#0e0a16" />
            <path d="M -9,-30 L 9,-30 L 12,0 L -12,0 Z" fill="#0e0a16" />
            <line x1={-8} y1={-18} x2={22} y2={-24} stroke="#140d20" strokeWidth={3.5} />
          </g>
        </g>

        {/* 240V 3-Phase Breaker Box indicator & mixing console LEDs */}
        <circle cx={726} cy={222} r={3.6} fill="#ff9838" opacity={breakerPulse} />
        <circle cx={726} cy={234} r={3.2} fill="#ff4848" opacity={1 - breakerPulse * 0.5} />
        <rect x={744} y={292} width={16} height={4} rx={1} fill="#62e88a" opacity={0.35 + (tick % 4) * 0.18} />
      </g>
    );
  }

  if (roomId === 'scene_soho_phonebox') {
    const k6Warm = 0.24 + 0.06 * Math.sin(tick * 0.14);
    const neonBuzz = 0.26 + 0.16 * Math.sin(tick * 0.42);

    return (
      <g pointerEvents="none">
        <defs>
          <radialGradient id="soho-k6-glow" cx="50%" cy="46%" r="54%">
            <stop offset="0%" stopColor="#ffca72" stopOpacity={k6Warm} />
            <stop offset="100%" stopColor="#ff8c3a" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="soho-neon-pink" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ff74f0" stopOpacity={neonBuzz} />
            <stop offset="100%" stopColor="#c92cd9" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="porch-lamp-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffd77a" stopOpacity="0.46" />
            <stop offset="100%" stopColor="#ffaa42" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="cab-taillight-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ff4757" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#ff2236" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="cab-headlight-beam" x1="0%" y1="0%" x2="100%" y2="85%">
            <stop offset="0%" stopColor="#fff0a6" stopOpacity="0.42" />
            <stop offset="100%" stopColor="#ffd166" stopOpacity="0" />
          </linearGradient>
          {/* Road & sidewalk corridor receding down Berwick Street */}
          <clipPath id="soho-street-corridor">
            <path d="M 358,290 L 580,290 L 1160,360 L 1160,620 L 320,620 Z" />
          </clipPath>
          {/* Red K6 phonebox 2.5D occluder slice */}
          <clipPath id="soho-k6-occluder">
            <rect x={128} y={54} width={246} height={446} />
          </clipPath>
        </defs>

        {/* Warm glowing K6 booth light + Soho neon spill */}
        <ellipse cx={250} cy={268} rx={96} ry={178} fill="url(#soho-k6-glow)" style={{ mixBlendMode: 'screen' }} />
        <ellipse cx={918} cy={88} rx={70} ry={115} fill="url(#soho-neon-pink)" style={{ mixBlendMode: 'screen' }} />
        <ellipse cx={906} cy={274} rx={84} ry={58} fill="url(#soho-neon-pink)" style={{ mixBlendMode: 'screen' }} />

        {/* 60fps Berwick Street cabs & rainy passerby */}
        <g clipPath="url(#soho-street-corridor)">
          <g ref={(el) => { sohoCabAwayRef.current.group = el; }} visibility="hidden" opacity={0}>
            <BlackCabAwayArt vRefs={sohoCabAwayRef.current} />
          </g>
          <g ref={(el) => { sohoCabNearRef.current.group = el; }} visibility="hidden" opacity={0}>
            <BlackCabNearArt vRefs={sohoCabNearRef.current} />
          </g>
          <g ref={(el) => { sohoPedRef.current.group = el; }} visibility="hidden" opacity={0}>
            <OliveTrenchWalkerArt joints={sohoPedRef.current} />
          </g>

          {/* K6 booth occluder slice so passing cabs/walkers never cut through phonebox */}
          <image
            href={phoneboxSceneImg}
            x={0}
            y={0}
            width={1280}
            height={620}
            preserveAspectRatio="xMidYMid slice"
            clipPath="url(#soho-k6-occluder)"
          />
        </g>

        {/* Wet Berwick St puddle ripples & Soho evening drizzle */}
        {[
          { cx: 610, cy: 545, rx: 14, ry: 4 },
          { cx: 880, cy: 554, rx: 16, ry: 4.5 },
          { cx: 486, cy: 492, rx: 10, ry: 3 },
        ].map((p, i) => (
          <ellipse
            key={`soho_puddle_${i}`}
            cx={p.cx}
            cy={p.cy}
            rx={p.rx}
            ry={p.ry}
            fill="none"
            stroke="rgba(218, 236, 255, 0.45)"
            strokeWidth={1.3}
            className="puddle-ripple"
            style={{ animationDelay: `${i * 0.42}s` }}
          />
        ))}
        {[110, 255, 420, 560, 715, 860, 1020, 1175].map((rx, idx) => (
          <line
            key={`soho_rain_${idx}`}
            x1={rx}
            y1={42 + (idx % 3) * 58}
            x2={rx - 6}
            y2={76 + (idx % 3) * 58}
            stroke="rgba(198, 224, 255, 0.36)"
            strokeWidth={1.3}
            strokeLinecap="round"
            className="rain-pour"
            style={{ animationDelay: `${idx * 0.19}s` }}
          />
        ))}
      </g>
    );
  }

  if (roomId === 'scene_soho_press') {
    const cursorOn = tick % 10 < 5;
    const faxPaperOffset = Math.sin(tick * 0.14) * 2.2;

    return (
      <g pointerEvents="none">
        <defs>
          <radialGradient id="press-banker-glow" cx="50%" cy="40%" r="55%">
            <stop offset="0%" stopColor="#ffe59e" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#ffe59e" stopOpacity="0" />
          </radialGradient>
          <clipPath id="press-sash-window">
            <rect x={718} y={24} width={174} height={268} />
          </clipPath>
        </defs>

        {/* Falling rain outside Soho newsroom window */}
        <g clipPath="url(#press-sash-window)">
          {[738, 768, 798, 834, 868].map((rx, idx) => (
            <line
              key={`press_rain_${idx}`}
              x1={rx}
              y1={38 + (idx % 3) * 48}
              x2={rx - 4}
              y2={64 + (idx % 3) * 48}
              stroke="rgba(202, 226, 255, 0.48)"
              strokeWidth={1.3}
              strokeLinecap="round"
              className="rain-streak"
              style={{ animationDelay: `${idx * 0.25}s` }}
            />
          ))}
        </g>

        {/* Green banker's lamp tungsten spill onto galley desk */}
        <ellipse
          cx={436}
          cy={330}
          rx={108}
          ry={56}
          fill="url(#press-banker-glow)"
          className="lamp-warm-glow"
          style={{ mixBlendMode: 'screen' }}
        />

        {/* CRT monitor subtle phosphor raster glow & blinking text cursor */}
        <rect x={576} y={258} width={84} height={58} rx={3} fill="rgba(168, 224, 186, 0.08)" />
        {cursorOn && <rect x={592} y={292} width={6} height={3} fill="#a8f0b8" opacity={0.85} />}

        {/* Chattering fax machine LEDs & gentle paper movement */}
        <circle cx={814} cy={319} r={2.8} fill="#4ef285" className="answerphone-led-blink" />
        <circle cx={824} cy={321} r={2.6} fill="#ffd252" />
        <line
          x1={734}
          y1={362 + faxPaperOffset}
          x2={786}
          y2={357 + faxPaperOffset}
          stroke="rgba(42, 42, 46, 0.35)"
          strokeWidth={1.4}
        />
      </g>
    );
  }

  if (roomId === 'scene_soho_label') {
    const vinylDeg = (tick * 11) % 360;

    return (
      <g pointerEvents="none">
        <defs>
          <radialGradient id="label-pendant-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffe296" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#ffae4a" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Warm pendant light glows & floating golden dust motes */}
        <circle cx={434} cy={112} r={96} fill="url(#label-pendant-glow)" className="lamp-warm-glow" style={{ mixBlendMode: 'screen' }} />
        <circle cx={846} cy={110} r={96} fill="url(#label-pendant-glow)" className="lamp-warm-glow" style={{ mixBlendMode: 'screen' }} />
        <ellipse cx={894} cy={324} rx={72} ry={58} fill="url(#label-pendant-glow)" style={{ mixBlendMode: 'screen' }} />

        {[0, 1, 2, 3, 4].map((m) => (
          <circle
            key={`lbl_mote_${m}`}
            cx={360 + ((m * 112 + tick * 0.4) % 580)}
            cy={165 + m * 24 + Math.sin(tick * 0.08 + m) * 8}
            r={1.5}
            fill="rgba(255, 240, 198, 0.44)"
          />
        ))}

        {/* Ink-matched rotating white-label 7-inch groove & spindle anchored directly onto Damian's deck */}
        <g transform={`translate(724, 317) scale(1, 0.25) rotate(${vinylDeg})`}>
          <circle
            cx={0}
            cy={0}
            r={24}
            fill="none"
            stroke="rgba(32, 26, 20, 0.45)"
            strokeWidth={2}
            strokeDasharray="6 10"
          />
          <circle cx={0} cy={0} r={7.5} fill="rgba(242, 232, 206, 0.78)" stroke="#181515" strokeWidth={1.6} />
          <line x1={3} y1={0} x2={7} y2={0} stroke="#181515" strokeWidth={1.6} strokeLinecap="round" />
          <circle cx={0} cy={0} r={2} fill="#181515" />
        </g>
        <circle cx={686} cy={327} r={2.6} fill="#52e88a" className="answerphone-led-blink" />
      </g>
    );
  }

  return null;
};
