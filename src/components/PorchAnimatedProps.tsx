import React, { useEffect, useRef } from 'react';
import scenePorchImg from '../assets/images/scene_porch_1995_ink_1795843530947.jpg';

const MIDGROUND_RAIN = [
  { x: 48, y: 120, len: 24, delay: '0.05s', dur: '0.78s' },
  { x: 112, y: 40, len: 22, delay: '0.41s', dur: '0.74s' },
  { x: 195, y: 80, len: 26, delay: '0.19s', dur: '0.82s' },
  { x: 288, y: 20, len: 22, delay: '0.62s', dur: '0.75s' },
  { x: 374, y: 70, len: 24, delay: '0.33s', dur: '0.79s' },
  { x: 446, y: 35, len: 28, delay: '0.09s', dur: '0.72s' },
  { x: 528, y: 110, len: 24, delay: '0.54s', dur: '0.76s' },
  { x: 604, y: 55, len: 26, delay: '0.27s', dur: '0.81s' },
  { x: 682, y: 15, len: 24, delay: '0.71s', dur: '0.73s' },
  { x: 745, y: 95, len: 28, delay: '0.14s', dur: '0.77s' },
  { x: 802, y: 45, len: 25, delay: '0.48s', dur: '0.72s' },
  { x: 856, y: 135, len: 22, delay: '0.22s', dur: '0.80s' },
  { x: 912, y: 28, len: 26, delay: '0.66s', dur: '0.74s' },
  { x: 968, y: 102, len: 24, delay: '0.38s', dur: '0.76s' },
  { x: 1022, y: 52, len: 27, delay: '0.02s', dur: '0.71s' },
  { x: 1078, y: 142, len: 22, delay: '0.57s', dur: '0.79s' },
  { x: 1134, y: 36, len: 25, delay: '0.31s', dur: '0.73s' },
  { x: 1188, y: 98, len: 28, delay: '0.77s', dur: '0.75s' },
  { x: 1244, y: 62, len: 24, delay: '0.17s', dur: '0.78s' },
  { x: 472, y: 255, len: 22, delay: '0.44s', dur: '0.74s' },
  { x: 585, y: 280, len: 24, delay: '0.11s', dur: '0.76s' },
  { x: 710, y: 235, len: 25, delay: '0.59s', dur: '0.72s' },
  { x: 830, y: 275, len: 23, delay: '0.24s', dur: '0.78s' },
  { x: 944, y: 245, len: 26, delay: '0.68s', dur: '0.73s' },
  { x: 1056, y: 290, len: 22, delay: '0.36s', dur: '0.77s' },
  { x: 1166, y: 250, len: 25, delay: '0.07s', dur: '0.75s' },
  { x: 1258, y: 295, len: 24, delay: '0.49s', dur: '0.74s' },
];

const FOREGROUND_RAIN = [
  { x: 85, y: 290, len: 34, delay: '0.12s', dur: '0.56s' },
  { x: 210, y: 330, len: 32, delay: '0.46s', dur: '0.61s' },
  { x: 350, y: 300, len: 36, delay: '0.25s', dur: '0.58s' },
  { x: 495, y: 265, len: 34, delay: '0.61s', dur: '0.55s' },
  { x: 635, y: 315, len: 36, delay: '0.04s', dur: '0.60s' },
  { x: 760, y: 240, len: 38, delay: '0.37s', dur: '0.54s' },
  { x: 880, y: 305, len: 34, delay: '0.52s', dur: '0.59s' },
  { x: 1005, y: 260, len: 36, delay: '0.18s', dur: '0.56s' },
  { x: 1125, y: 310, len: 34, delay: '0.42s', dur: '0.57s' },
  { x: 1235, y: 270, len: 38, delay: '0.29s', dur: '0.55s' },
  { x: 430, y: 110, len: 30, delay: '0.34s', dur: '0.62s' },
  { x: 690, y: 120, len: 32, delay: '0.08s', dur: '0.58s' },
  { x: 940, y: 115, len: 34, delay: '0.49s', dur: '0.57s' },
  { x: 1190, y: 140, len: 36, delay: '0.21s', dur: '0.56s' },
];

const PUDDLE_RIPPLES = [
  { cx: 816, cy: 516, rx: 14, ry: 4.2, delay: '0.05s' },
  { cx: 836, cy: 519, rx: 10, ry: 3.1, delay: '0.62s' },
  { cx: 966, cy: 484, rx: 12, ry: 3.6, delay: '0.34s' },
  { cx: 1205, cy: 584, rx: 16, ry: 4.8, delay: '0.18s' },
  { cx: 1168, cy: 594, rx: 11, ry: 3.3, delay: '0.78s' },
  { cx: 126, cy: 602, rx: 14, ry: 4.1, delay: '0.49s' },
  { cx: 615, cy: 556, rx: 9, ry: 2.8, delay: '0.92s' },
  { cx: 432, cy: 364, rx: 6, ry: 2.0, delay: '0.26s' },
];

function smoothStep(edge0: number, edge1: number, x: number): number {
  const t = Math.min(Math.max((x - edge0) / (edge1 - edge0), 0), 1);
  return t * t * (3 - 2 * t);
}

// Calibrated 1-point perspective matching scene_porch_1995_ink (1280x620)
// Streetlamp 1 (yBase=476, h=425px) -> Streetlamp 2 (yBase=394, h=148px) => horizon ~324-350
const PERSP_Y_VP = 324;
const MIST_Y_START = 386;
const LAMP_PLINTH_Y = 476;

export interface PerspectiveRay {
  xVp: number;
  xNear: number;
  yNear: number;
  scaleNear: number;
  zMin: number;
  zMax: number;
}

export function projectPerspective(
  ray: PerspectiveRay,
  worldZ: number,
  yVp = PERSP_Y_VP,
): { x: number; y: number; scale: number; u: number } {
  const u = ray.zMin / Math.max(ray.zMin, worldZ);
  return {
    x: ray.xVp + (ray.xNear - ray.xVp) * u,
    y: yVp + (ray.yNear - yVp) * u,
    scale: ray.scaleNear * u,
    u,
  };
}

export interface PedJointRefs {
  group: SVGGElement | null;
  body: SVGGElement | null;
  backThigh: SVGGElement | null;
  backShin: SVGGElement | null;
  backFoot: SVGGElement | null;
  frontThigh: SVGGElement | null;
  frontShin: SVGGElement | null;
  frontFoot: SVGGElement | null;
  arm: SVGGElement | null;
  coatHem: SVGGElement | null;
  umbrella: SVGGElement | null;
}

export function makeEmptyPedRefs(): PedJointRefs {
  return {
    group: null,
    body: null,
    backThigh: null,
    backShin: null,
    backFoot: null,
    frontThigh: null,
    frontShin: null,
    frontFoot: null,
    arm: null,
    coatHem: null,
    umbrella: null,
  };
}

export function computePedGait(phase: number, swingDir: number) {
  // Continuous 60fps biomechanical stride locked strictly to world distance
  const s = Math.sin(phase) * swingDir;
  const c = Math.cos(phase);
  const backS = -s;
  const backC = -c;

  const frontHipDeg = s * 22;
  const backHipDeg = backS * 22;

  // Knee bends smoothly during swing recovery, stays softly braced during stance
  const frontKneeDeg = Math.max(4, (1 - c) * 19 + Math.max(0, s * swingDir) * 12);
  const backKneeDeg = Math.max(4, (1 - backC) * 19 + Math.max(0, backS * swingDir) * 12);

  // Ankle dorsiflexes at heel strike, plantarflexes on push-off
  const frontFootDeg = -frontHipDeg * 0.48 + (c < 0 ? 12 : -6);
  const backFootDeg = -backHipDeg * 0.48 + (backC < 0 ? 12 : -6);

  const bob = (1 - Math.cos(phase * 2)) * 2.4;
  const leanDeg = 2.6 + Math.sin(phase) * 0.8;
  const armDeg = -s * 18;
  const coatSkew = s * 3.5;
  const umbrellaTilt = Math.sin(phase) * 1.4;

  return {
    frontHipDeg,
    backHipDeg,
    frontKneeDeg,
    backKneeDeg,
    frontFootDeg,
    backFootDeg,
    bob,
    leanDeg,
    armDeg,
    coatSkew,
    umbrellaTilt,
  };
}

export function applyPedPose(
  refs: PedJointRefs,
  visible: boolean,
  x: number,
  y: number,
  scale: number,
  alpha: number,
  gait: ReturnType<typeof computePedGait>,
  flipX = false,
) {
  if (!refs.group) return;
  if (!visible) {
    refs.group.setAttribute('visibility', 'hidden');
    refs.group.setAttribute('opacity', '0');
    return;
  }

  refs.group.setAttribute('visibility', 'visible');
  refs.group.setAttribute('opacity', alpha.toFixed(3));
  const sx = flipX ? -scale : scale;
  refs.group.setAttribute(
    'transform',
    `translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${sx.toFixed(3)}, ${scale.toFixed(3)})`,
  );
  refs.body?.setAttribute(
    'transform',
    `translate(0, ${(-gait.bob).toFixed(2)}) rotate(${gait.leanDeg.toFixed(2)}, 0, -108)`,
  );
  refs.backThigh?.setAttribute('transform', `rotate(${gait.backHipDeg.toFixed(2)}, -6, -98)`);
  refs.backShin?.setAttribute('transform', `rotate(${gait.backKneeDeg.toFixed(2)}, -6, -54)`);
  refs.backFoot?.setAttribute('transform', `rotate(${gait.backFootDeg.toFixed(2)}, -6, -12)`);

  refs.frontThigh?.setAttribute('transform', `rotate(${gait.frontHipDeg.toFixed(2)}, 6, -98)`);
  refs.frontShin?.setAttribute('transform', `rotate(${gait.frontKneeDeg.toFixed(2)}, 6, -54)`);
  refs.frontFoot?.setAttribute('transform', `rotate(${gait.frontFootDeg.toFixed(2)}, 6, -12)`);

  refs.arm?.setAttribute('transform', `rotate(${gait.armDeg.toFixed(2)}, 12, -162)`);
  refs.coatHem?.setAttribute('transform', `skewX(${gait.coatSkew.toFixed(2)})`);
  refs.umbrella?.setAttribute(
    'transform',
    `translate(0, ${(-gait.bob * 0.45).toFixed(2)}) rotate(${gait.umbrellaTilt.toFixed(2)}, -10, -158)`,
  );
}

export interface VehicleRefs {
  group: SVGGElement | null;
  chassis: SVGGElement | null;
  wheelRear: SVGGElement | null;
  wheelFront: SVGGElement | null;
}

export function makeEmptyVehicleRefs(): VehicleRefs {
  return { group: null, chassis: null, wheelRear: null, wheelFront: null };
}

export function applyVehiclePose(
  refs: VehicleRefs,
  visible: boolean,
  x: number,
  y: number,
  scale: number,
  alpha: number,
  bounce: number,
  wheelDeg: number,
) {
  if (!refs.group) return;
  if (!visible) {
    refs.group.setAttribute('visibility', 'hidden');
    refs.group.setAttribute('opacity', '0');
    return;
  }

  refs.group.setAttribute('visibility', 'visible');
  refs.group.setAttribute('opacity', alpha.toFixed(3));
  refs.group.setAttribute(
    'transform',
    `translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${scale.toFixed(3)})`,
  );
  refs.chassis?.setAttribute('transform', `translate(0, ${bounce.toFixed(2)})`);
  refs.wheelRear?.setAttribute('transform', `rotate(${wheelDeg.toFixed(1)})`);
  refs.wheelFront?.setAttribute('transform', `rotate(${wheelDeg.toFixed(1)})`);
}

// 1995 Pedestrian walking UP Chalcot Road pavement into mist (3/4 rear-side ink & gouache)
export const OliveTrenchWalkerArt: React.FC<{ joints: PedJointRefs }> = ({ joints }) => (
  <>
    <ellipse cx={0} cy={-2} rx={28} ry={7} fill="rgba(8, 10, 16, 0.34)" />

    {/* Back leg (darker shading for depth) */}
    <g ref={(el) => { joints.backThigh = el; }}>
      <path
        d="M -13,-102 L -14,-54 L -2,-54 L 0,-102 Z"
        fill="#272c32"
        stroke="#141318"
        strokeWidth={2.2}
        strokeLinejoin="round"
      />
      <g ref={(el) => { joints.backShin = el; }}>
        <path
          d="M -13,-54 L -12,-12 L -3,-12 L -2,-54 Z"
          fill="#22272d"
          stroke="#141318"
          strokeWidth={2.2}
          strokeLinejoin="round"
        />
        <g ref={(el) => { joints.backFoot = el; }}>
          <path
            d="M -15,-12 L -2,-12 L 4,-3 L -18,-3 Z"
            fill="#1f1a18"
            stroke="#141318"
            strokeWidth={2.1}
            strokeLinejoin="round"
          />
        </g>
      </g>
    </g>

    {/* Front leg */}
    <g ref={(el) => { joints.frontThigh = el; }}>
      <path
        d="M -1,-102 L 0,-54 L 12,-54 L 13,-102 Z"
        fill="#353b42"
        stroke="#141318"
        strokeWidth={2.2}
        strokeLinejoin="round"
      />
      <g ref={(el) => { joints.frontShin = el; }}>
        <path
          d="M 0,-54 L 2,-12 L 11,-12 L 12,-54 Z"
          fill="#2e343a"
          stroke="#141318"
          strokeWidth={2.2}
          strokeLinejoin="round"
        />
        <g ref={(el) => { joints.frontFoot = el; }}>
          <path
            d="M 0,-12 L 13,-12 L 19,-2 L -3,-2 Z"
            fill="#28201d"
            stroke="#141318"
            strokeWidth={2.1}
            strokeLinejoin="round"
          />
        </g>
      </g>
    </g>

    {/* Torso, trenchcoat, leather satchel, head & umbrella */}
    <g ref={(el) => { joints.body = el; }}>
      {/* Lower trenchcoat skirt with animated hem sway */}
      <g ref={(el) => { joints.coatHem = el; }}>
        <path
          d="M -20,-138 L -24,-78 C -10,-74 12,-74 23,-80 L 18,-138 Z"
          fill="#555b42"
          stroke="#141318"
          strokeWidth={2.3}
          strokeLinejoin="round"
        />
        <path d="M -2,-126 L -3,-77" stroke="#141318" strokeWidth={1.6} strokeLinecap="round" />
        <path d="M 9,-118 L 12,-82" stroke="#3b402c" strokeWidth={1.4} strokeLinecap="round" />
      </g>

      {/* Upper trenchcoat shoulders & collar */}
      <path
        d="M -19,-166 C -8,-172 10,-172 19,-164 L 20,-134 L -20,-134 Z"
        fill="#62684c"
        stroke="#141318"
        strokeWidth={2.3}
        strokeLinejoin="round"
      />
      {/* Satchel strap & bag */}
      <path d="M 10,-167 L -16,-116" stroke="#2c2019" strokeWidth={3.6} strokeLinecap="round" />
      <rect
        x={-26}
        y={-122}
        width={18}
        height={22}
        rx={3}
        fill="#5a3b27"
        stroke="#141318"
        strokeWidth={2.0}
      />

      {/* Swinging right arm */}
      <g ref={(el) => { joints.arm = el; }}>
        <path
          d="M 12,-162 L 19,-128 L 16,-110"
          fill="none"
          stroke="#141318"
          strokeWidth={11}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M 12,-162 L 19,-128 L 16,-110"
          fill="none"
          stroke="#5c6247"
          strokeWidth={7}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx={16} cy={-107} r={4.5} fill="#d7a886" stroke="#141318" strokeWidth={1.8} />
      </g>

      {/* Rear-profile head & hair */}
      <path
        d="M -11,-176 C -11,-192 9,-194 11,-176 C 11,-167 7,-164 0,-164 C -8,-164 -11,-168 -11,-176 Z"
        fill="#2b211c"
        stroke="#141318"
        strokeWidth={2.2}
      />
      <path
        d="M -13,-168 L 13,-168 L 10,-174 L -10,-174 Z"
        fill="#4a4e39"
        stroke="#141318"
        strokeWidth={1.8}
      />

      {/* Umbrella held upright-tilted into rain */}
      <g ref={(el) => { joints.umbrella = el; }}>
        <line x1={-15} y1={-148} x2={-8} y2={-218} stroke="#1a1818" strokeWidth={2.4} strokeLinecap="round" />
        <path
          d="M -46,-196 C -34,-222 14,-224 30,-196 Q 10,-200 -8,-197 Q -26,-200 -46,-196 Z"
          fill="#25313b"
          stroke="#141318"
          strokeWidth={2.3}
          strokeLinejoin="round"
        />
        <path
          d="M -32,-206 C -18,-216 2,-216 14,-208"
          fill="none"
          stroke="rgba(182, 206, 232, 0.45)"
          strokeWidth={1.8}
          strokeLinecap="round"
        />
      </g>
    </g>
  </>
);

// 1995 Pedestrian walking DOWN Chalcot Road toward camera (3/4 front-side ink & gouache)
export const BurgundyCoatWalkerArt: React.FC<{ joints: PedJointRefs }> = ({ joints }) => (
  <>
    <ellipse cx={0} cy={-2} rx={27} ry={7} fill="rgba(8, 10, 16, 0.36)" />

    {/* Back leg (tights + ankle boot) */}
    <g ref={(el) => { joints.backThigh = el; }}>
      <path
        d="M -11,-100 L -12,-54 L -2,-54 L -1,-100 Z"
        fill="#21222a"
        stroke="#141318"
        strokeWidth={2.1}
        strokeLinejoin="round"
      />
      <g ref={(el) => { joints.backShin = el; }}>
        <path
          d="M -11,-54 L -10,-12 L -2,-12 L -2,-54 Z"
          fill="#1b1c24"
          stroke="#141318"
          strokeWidth={2.1}
          strokeLinejoin="round"
        />
        <g ref={(el) => { joints.backFoot = el; }}>
          <path
            d="M -13,-12 L -1,-12 L 4,-3 L -15,-3 Z"
            fill="#1f1719"
            stroke="#141318"
            strokeWidth={2.0}
            strokeLinejoin="round"
          />
        </g>
      </g>
    </g>

    {/* Front leg */}
    <g ref={(el) => { joints.frontThigh = el; }}>
      <path
        d="M 1,-100 L 1,-54 L 11,-54 L 12,-100 Z"
        fill="#2c2e38"
        stroke="#141318"
        strokeWidth={2.1}
        strokeLinejoin="round"
      />
      <g ref={(el) => { joints.frontShin = el; }}>
        <path
          d="M 1,-54 L 2,-12 L 10,-12 L 11,-54 Z"
          fill="#262832"
          stroke="#141318"
          strokeWidth={2.1}
          strokeLinejoin="round"
        />
        <g ref={(el) => { joints.frontFoot = el; }}>
          <path
            d="M 0,-12 L 12,-12 L 17,-2 L -2,-2 Z"
            fill="#271b1d"
            stroke="#141318"
            strokeWidth={2.0}
            strokeLinejoin="round"
          />
        </g>
      </g>
    </g>

    {/* Burgundy wool coat, tartan scarf, handbag, face & plum umbrella */}
    <g ref={(el) => { joints.body = el; }}>
      {/* Lower flared wool coat */}
      <g ref={(el) => { joints.coatHem = el; }}>
        <path
          d="M -18,-135 L -22,-74 C -8,-70 10,-70 21,-75 L 16,-135 Z"
          fill="#762b34"
          stroke="#141318"
          strokeWidth={2.3}
          strokeLinejoin="round"
        />
        <line x1={2} y1={-132} x2={3} y2={-74} stroke="#4e1a20" strokeWidth={1.6} />
      </g>

      {/* Upper coat bodice */}
      <path
        d="M -17,-164 C -6,-170 8,-170 17,-162 L 18,-132 L -18,-132 Z"
        fill="#84333d"
        stroke="#141318"
        strokeWidth={2.3}
        strokeLinejoin="round"
      />

      {/* Tartan scarf wrapped at neck */}
      <path
        d="M -12,-169 C -4,-162 7,-162 12,-169 L 11,-158 C 4,-154 -5,-154 -11,-159 Z"
        fill="#c4823d"
        stroke="#141318"
        strokeWidth={1.9}
      />
      <path
        d="M 1,-159 L 6,-136 L -2,-136 L -4,-158 Z"
        fill="#b67332"
        stroke="#141318"
        strokeWidth={1.7}
      />

      {/* Swinging left arm + leather handbag */}
      <g ref={(el) => { joints.arm = el; }}>
        <path
          d="M 12,-160 L 18,-128 L 15,-111"
          fill="none"
          stroke="#141318"
          strokeWidth={10.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M 12,-160 L 18,-128 L 15,-111"
          fill="none"
          stroke="#80313b"
          strokeWidth={6.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx={15} cy={-108} r={4.2} fill="#e2b494" stroke="#141318" strokeWidth={1.8} />
        <rect
          x={9}
          y={-104}
          width={16}
          height={15}
          rx={3}
          fill="#4a3123"
          stroke="#141318"
          strokeWidth={1.9}
        />
      </g>

      {/* 3/4 Front head, bob hair & warm gouache face */}
      <ellipse cx={0} cy={-177} rx={9.5} ry={11} fill="#e5b898" stroke="#141318" strokeWidth={2.0} />
      <path
        d="M -11,-176 C -12,-192 9,-194 11,-177 C 12,-170 10,-167 7,-168 C 6,-177 2,-182 -5,-181 C -9,-179 -10,-171 -11,-176 Z"
        fill="#3b261e"
        stroke="#141318"
        strokeWidth={2.0}
      />
      <circle cx={2.5} cy={-178} r={1.1} fill="#141318" />
      <circle cx={7.2} cy={-178} r={1.1} fill="#141318" />

      {/* Plum umbrella over shoulder */}
      <g ref={(el) => { joints.umbrella = el; }}>
        <line x1={-14} y1={-144} x2={-9} y2={-216} stroke="#1a1818" strokeWidth={2.3} strokeLinecap="round" />
        <path
          d="M -48,-194 C -33,-222 14,-224 30,-194 Q 10,-198 -9,-195 Q -28,-198 -48,-194 Z"
          fill="#553042"
          stroke="#141318"
          strokeWidth={2.3}
          strokeLinejoin="round"
        />
        <path
          d="M -33,-204 C -18,-214 2,-214 14,-206"
          fill="none"
          stroke="rgba(225, 198, 224, 0.42)"
          strokeWidth={1.7}
          strokeLinecap="round"
        />
      </g>
    </g>
  </>
);

// Lane-aligned 1995 Austin FX4 London Black Cab driving AWAY up Chalcot Road (rear 7/8ths view)
export const BlackCabAwayArt: React.FC<{ vRefs: VehicleRefs }> = ({ vRefs }) => (
  <>
    {/* Wet road puddle reflection underneath rear axle */}
    <ellipse cx={-6} cy={4} rx={72} ry={15} fill="rgba(6, 8, 14, 0.5)" />
    <ellipse cx={-48} cy={14} rx={18} ry={6} fill="rgba(255, 65, 80, 0.2)" />
    <ellipse cx={30} cy={12} rx={16} ry={5} fill="rgba(255, 65, 80, 0.18)" />

    <g ref={(el) => { vRefs.chassis = el; }}>
      {/* Far-left shadow wheels */}
      <ellipse cx={-56} cy={-12} rx={9} ry={18} fill="#16181e" stroke="#101014" strokeWidth={2} />

      {/* Main glossy black cab rear & receding right flank pointing straight toward horizon VP */}
      <path
        d="M -68,-26 L -64,-72 L -46,-116 C -20,-122 20,-122 44,-114 L 58,-72 L 62,-24 L 46,-16 L -54,-18 Z"
        fill="#22252d"
        stroke="#121216"
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
      {/* Receding right side panel + cab doors (foreshortened cleanly up the lane) */}
      <path
        d="M 44,-114 L 78,-102 L 88,-66 L 90,-28 L 62,-22 L 58,-72 Z"
        fill="#1b1e25"
        stroke="#121216"
        strokeWidth={2.3}
        strokeLinejoin="round"
      />
      {/* Rear split window & right side windows reflecting London streetlamps */}
      <path
        d="M -42,-110 L 38,-109 L 47,-76 L -52,-76 Z"
        fill="#39495c"
        stroke="#121216"
        strokeWidth={2.0}
      />
      <path d="M -30,-106 L -12,-79" stroke="rgba(255, 224, 152, 0.36)" strokeWidth={4} strokeLinecap="round" />
      <path
        d="M 48,-108 L 74,-98 L 82,-69 L 55,-74 Z"
        fill="#2e3b4a"
        stroke="#121216"
        strokeWidth={1.8}
      />

      {/* Glowing TAXI roof light box */}
      <rect
        x={-18}
        y={-128}
        width={32}
        height={10}
        rx={2.5}
        fill="#ffbb55"
        stroke="#121216"
        strokeWidth={1.9}
      />
      {/* Chrome rear bumper & UK yellow rear plate */}
      <rect
        x={-62}
        y={-28}
        width={122}
        height={10}
        rx={3}
        fill="#8f98a6"
        stroke="#121216"
        strokeWidth={2.0}
      />
      <rect
        x={-24}
        y={-52}
        width={42}
        height={13}
        rx={2}
        fill="#e3b63a"
        stroke="#121216"
        strokeWidth={1.8}
      />

      {/* Ruby red taillights & soft wet-air halos */}
      <rect x={-56} y={-56} width={13} height={16} rx={2.5} fill="#e83645" stroke="#121216" strokeWidth={1.7} />
      <rect x={36} y={-55} width={13} height={16} rx={2.5} fill="#e83645" stroke="#121216" strokeWidth={1.7} />
      <circle cx={-49} cy={-48} r={14} fill="url(#cab-taillight-glow)" style={{ mixBlendMode: 'screen' }} />
      <circle cx={42} cy={-47} r={14} fill="url(#cab-taillight-glow)" style={{ mixBlendMode: 'screen' }} />

      {/* Spinning right-rear & right-front wheels in perspective */}
      <g transform="translate(66, -20) scale(0.56, 1)">
        <circle cx={0} cy={0} r={19} fill="#181a20" stroke="#0d0d10" strokeWidth={3.2} />
        <g ref={(el) => { vRefs.wheelRear = el; }}>
          <circle cx={0} cy={0} r={11} fill="#8a929e" stroke="#121216" strokeWidth={2.2} />
          <line x1={-10} y1={0} x2={10} y2={0} stroke="#2a2e36" strokeWidth={2.2} />
          <line x1={0} y1={-10} x2={0} y2={10} stroke="#2a2e36" strokeWidth={2.2} />
          <circle cx={0} cy={0} r={3.5} fill="#d2d7df" stroke="#121216" strokeWidth={1.5} />
        </g>
      </g>
      <g transform="translate(86, -34) scale(0.44, 0.84)">
        <circle cx={0} cy={0} r={16} fill="#181a20" stroke="#0d0d10" strokeWidth={3.0} />
        <g ref={(el) => { vRefs.wheelFront = el; }}>
          <circle cx={0} cy={0} r={9} fill="#7d8490" stroke="#121216" strokeWidth={2.0} />
          <line x1={-8} y1={0} x2={8} y2={0} stroke="#2a2e36" strokeWidth={2.0} />
          <line x1={0} y1={-8} x2={0} y2={8} stroke="#2a2e36" strokeWidth={2.0} />
        </g>
      </g>
    </g>
  </>
);

// Lane-aligned 1995 Austin FX4 / Rover sedan driving TOWARD camera on Chalcot Road tarmac (front 7/8ths)
export const BlackCabNearArt: React.FC<{ vRefs: VehicleRefs }> = ({ vRefs }) => (
  <>
    {/* Warm dual headlight wash across wet asphalt */}
    <polygon
      points="-48,-36 72,38 22,52 -78,-14"
      fill="url(#cab-headlight-beam)"
      style={{ mixBlendMode: 'screen' }}
    />
    <polygon
      points="34,-34 156,36 106,50 6,-12"
      fill="url(#cab-headlight-beam)"
      style={{ mixBlendMode: 'screen' }}
    />
    <ellipse cx={6} cy={4} rx={76} ry={16} fill="rgba(6, 8, 14, 0.5)" />

    <g ref={(el) => { vRefs.chassis = el; }}>
      {/* Far-left receding side flank & rear wheel */}
      <path
        d="M -68,-26 L -82,-64 L -70,-106 L -38,-116 L -48,-70 L -56,-20 Z"
        fill="#1c2228"
        stroke="#121216"
        strokeWidth={2.3}
        strokeLinejoin="round"
      />
      <g transform="translate(-74, -30) scale(0.45, 0.85)">
        <circle cx={0} cy={0} r={16} fill="#181a20" stroke="#0d0d10" strokeWidth={3.0} />
        <g ref={(el) => { vRefs.wheelRear = el; }}>
          <circle cx={0} cy={0} r={9} fill="#838b96" stroke="#121216" strokeWidth={2.0} />
          <line x1={-8} y1={0} x2={8} y2={0} stroke="#2a2e36" strokeWidth={2.0} />
          <line x1={0} y1={-8} x2={0} y2={8} stroke="#2a2e36" strokeWidth={2.0} />
        </g>
      </g>

      {/* Main bonnet, curved wings, roof & windscreen pointing forward-right */}
      <path
        d="M -56,-22 L -52,-68 L -38,-116 C -12,-124 26,-122 46,-114 L 56,-68 L 62,-22 L 42,-16 L -42,-16 Z"
        fill="#252931"
        stroke="#121216"
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
      {/* Windscreen with rain glare */}
      <path
        d="M -33,-110 L 38,-108 L 46,-74 L -44,-74 Z"
        fill="#394a5e"
        stroke="#121216"
        strokeWidth={2.0}
      />
      <path d="M -24,-104 L -6,-78" stroke="rgba(218, 236, 255, 0.35)" strokeWidth={4.5} strokeLinecap="round" />

      {/* Austin FX4 upright chrome grille & headlights */}
      <rect
        x={-10}
        y={-66}
        width={24}
        height={36}
        rx={4}
        fill="#8e97a6"
        stroke="#121216"
        strokeWidth={2.0}
      />
      <line x1={2} y1={-65} x2={2} y2={-31} stroke="#2c313a" strokeWidth={1.6} />
      <rect x={-16} y={-127} width={34} height={10} rx={2.5} fill="#ffbf59" stroke="#121216" strokeWidth={1.9} />

      <circle cx={-34} cy={-46} r={9} fill="#fff3be" stroke="#121216" strokeWidth={2.0} />
      <circle cx={38} cy={-45} r={9} fill="#fff3be" stroke="#121216" strokeWidth={2.0} />
      <circle cx={-34} cy={-46} r={17} fill="url(#porch-lamp-glow)" style={{ mixBlendMode: 'screen' }} />
      <circle cx={38} cy={-45} r={17} fill="url(#porch-lamp-glow)" style={{ mixBlendMode: 'screen' }} />

      {/* Chrome front bumper */}
      <rect x={-52} y={-27} width={108} height={9} rx={3} fill="#969fad" stroke="#121216" strokeWidth={2.0} />

      {/* Spinning nearside front wheel */}
      <g transform="translate(-58, -18) scale(0.56, 1)">
        <circle cx={0} cy={0} r={19} fill="#181a20" stroke="#0d0d10" strokeWidth={3.2} />
        <g ref={(el) => { vRefs.wheelFront = el; }}>
          <circle cx={0} cy={0} r={11} fill="#8a929e" stroke="#121216" strokeWidth={2.2} />
          <line x1={-10} y1={0} x2={10} y2={0} stroke="#2a2e36" strokeWidth={2.2} />
          <line x1={0} y1={-10} x2={0} y2={10} stroke="#2a2e36" strokeWidth={2.2} />
          <circle cx={0} cy={0} r={3.5} fill="#d2d7df" stroke="#121216" strokeWidth={1.5} />
        </g>
      </g>
    </g>
  </>
);

export const PorchAnimatedProps: React.FC = () => {
  const pedAwayBehind = useRef<PedJointRefs>(makeEmptyPedRefs());
  const pedAwayFront = useRef<PedJointRefs>(makeEmptyPedRefs());
  const pedNearBehind = useRef<PedJointRefs>(makeEmptyPedRefs());
  const pedNearFront = useRef<PedJointRefs>(makeEmptyPedRefs());

  const cabAwayBehind = useRef<VehicleRefs>(makeEmptyVehicleRefs());
  const cabAwayFront = useRef<VehicleRefs>(makeEmptyVehicleRefs());
  const cabNearBehind = useRef<VehicleRefs>(makeEmptyVehicleRefs());
  const cabNearFront = useRef<VehicleRefs>(makeEmptyVehicleRefs());

  useEffect(() => {
    // Pedestrian rays strictly along Chalcot Road sidewalk flagstones (left of streetlamp x=1174, right of railings)
    const pedAwayRay: PerspectiveRay = {
      xVp: 1034,
      xNear: 1110,
      yNear: 625,
      scaleNear: 1.38,
      zMin: 1.0,
      zMax: 4.9,
    };

    const pedNearRay: PerspectiveRay = {
      xVp: 1054,
      xNear: 1152,
      yNear: 650,
      scaleNear: 1.48,
      zMin: 1.0,
      zMax: 5.2,
    };

    // Vehicle rays strictly on wet road tarmac RIGHT of the curb line (1105,386) -> (1188,476) -> (1280,540)
    const cabAwayRay: PerspectiveRay = {
      xVp: 1126,
      xNear: 1326,
      yNear: 538,
      scaleNear: 1.02,
      zMin: 1.0,
      zMax: 4.5,
    };

    const cabNearRay: PerspectiveRay = {
      xVp: 1148,
      xNear: 1388,
      yNear: 525,
      scaleNear: 0.98,
      zMin: 1.0,
      zMax: 4.6,
    };

    const t0 = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = (now - t0) / 1000;

      // 1. 60fps Olive trenchcoat walker heading UP Chalcot Road pavement into mist
      {
        const cycleDur = 18.0;
        const activeDur = 14.5;
        const tLocal = elapsed % cycleDur;
        if (tLocal < activeDur) {
          const p = tLocal / activeDur;
          const worldZ = pedAwayRay.zMin + (pedAwayRay.zMax - pedAwayRay.zMin) * p;
          const distWorld = worldZ - pedAwayRay.zMin;
          const proj = projectPerspective(pedAwayRay, worldZ);
          const alpha = smoothStep(MIST_Y_START, 408, proj.y);
          const gait = computePedGait(distWorld * 9.8, 1);
          const behind = proj.y < LAMP_PLINTH_Y;
          applyPedPose(pedAwayBehind.current, alpha > 0.01 && behind, proj.x, proj.y, proj.scale, alpha, gait, true);
          applyPedPose(pedAwayFront.current, alpha > 0.01 && !behind, proj.x, proj.y, proj.scale, alpha, gait, true);
        } else {
          applyPedPose(pedAwayBehind.current, false, 0, 0, 1, 0, computePedGait(0, 1));
          applyPedPose(pedAwayFront.current, false, 0, 0, 1, 0, computePedGait(0, 1));
        }
      }

      // 2. 60fps Burgundy coat woman walking DOWN Chalcot Road pavement toward bottom-right
      {
        const cycleDur = 20.0;
        const activeDur = 15.6;
        const tLocal = (elapsed + 7.2) % cycleDur;
        if (tLocal < activeDur) {
          const p = tLocal / activeDur;
          const worldZ = pedNearRay.zMax - (pedNearRay.zMax - pedNearRay.zMin) * p;
          const distWorld = pedNearRay.zMax - worldZ;
          const proj = projectPerspective(pedNearRay, worldZ);
          const alpha = smoothStep(MIST_Y_START, 412, proj.y);
          const gait = computePedGait(distWorld * 9.8, -1);
          const behind = proj.y < LAMP_PLINTH_Y;
          applyPedPose(pedNearBehind.current, alpha > 0.01 && behind, proj.x, proj.y, proj.scale, alpha, gait);
          applyPedPose(pedNearFront.current, alpha > 0.01 && !behind, proj.x, proj.y, proj.scale, alpha, gait);
        } else {
          applyPedPose(pedNearBehind.current, false, 0, 0, 1, 0, computePedGait(0, -1));
          applyPedPose(pedNearFront.current, false, 0, 0, 1, 0, computePedGait(0, -1));
        }
      }

      // 3. 60fps Austin FX4 Black Cab driving AWAY up the wet asphalt lane
      {
        const cycleDur = 16.5;
        const activeDur = 6.2;
        const tLocal = (elapsed + 1.8) % cycleDur;
        if (tLocal < activeDur) {
          const p = tLocal / activeDur;
          const worldZ = cabAwayRay.zMin + (cabAwayRay.zMax - cabAwayRay.zMin) * p;
          const distWorld = worldZ - cabAwayRay.zMin;
          const proj = projectPerspective(cabAwayRay, worldZ);
          const alpha = smoothStep(MIST_Y_START, 408, proj.y);
          const bounce = Math.sin(elapsed * 22) * 0.45;
          const wheelDeg = -(distWorld * 420) % 360;
          const behind = proj.y < LAMP_PLINTH_Y;
          applyVehiclePose(cabAwayBehind.current, alpha > 0.01 && behind, proj.x, proj.y, proj.scale, alpha, bounce, wheelDeg);
          applyVehiclePose(cabAwayFront.current, alpha > 0.01 && !behind, proj.x, proj.y, proj.scale, alpha, bounce, wheelDeg);
        } else {
          applyVehiclePose(cabAwayBehind.current, false, 0, 0, 1, 0, 0, 0);
          applyVehiclePose(cabAwayFront.current, false, 0, 0, 1, 0, 0, 0);
        }
      }

      // 4. 60fps Austin FX4 Black Cab driving TOWARD camera on right tarmac lane
      {
        const cycleDur = 16.5;
        const activeDur = 6.0;
        const tLocal = (elapsed + 9.8) % cycleDur;
        if (tLocal < activeDur) {
          const p = tLocal / activeDur;
          const worldZ = cabNearRay.zMax - (cabNearRay.zMax - cabNearRay.zMin) * p;
          const distWorld = cabNearRay.zMax - worldZ;
          const proj = projectPerspective(cabNearRay, worldZ);
          const alpha = smoothStep(MIST_Y_START, 408, proj.y);
          const bounce = Math.sin(elapsed * 23 + 1.2) * 0.45;
          const wheelDeg = (distWorld * 420) % 360;
          const behind = proj.y < LAMP_PLINTH_Y;
          applyVehiclePose(cabNearBehind.current, alpha > 0.01 && behind, proj.x, proj.y, proj.scale, alpha, bounce, wheelDeg);
          applyVehiclePose(cabNearFront.current, alpha > 0.01 && !behind, proj.x, proj.y, proj.scale, alpha, bounce, wheelDeg);
        } else {
          applyVehiclePose(cabNearBehind.current, false, 0, 0, 1, 0, 0, 0);
          applyVehiclePose(cabNearFront.current, false, 0, 0, 1, 0, 0, 0);
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  return (
    <g pointerEvents="none">
      <defs>
        <radialGradient id="porch-lamp-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffd77a" stopOpacity="0.46" />
          <stop offset="55%" stopColor="#ffaa42" stopOpacity="0.15" />
          <stop offset="100%" stopColor="#ffaa42" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="porch-shop-spill" cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#ffe18c" stopOpacity="0.24" />
          <stop offset="100%" stopColor="#ffe18c" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="cab-taillight-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ff4757" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#ff2236" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="cab-headlight-beam" x1="0%" y1="0%" x2="100%" y2="85%">
          <stop offset="0%" stopColor="#fff0a6" stopOpacity="0.42" />
          <stop offset="100%" stopColor="#ffd166" stopOpacity="0" />
        </linearGradient>
        {/* Exclude inside the dry newsagent shop window panes while covering outdoor street */}
        <clipPath id="porch-outdoor-rain-clip">
          <path d="M 0,0 H 1280 V 620 H 0 Z M 65,68 H 405 V 395 H 65 Z" clipRule="evenodd" />
        </clipPath>
        {/* Clean building-wall & iron-railings mask opening onto Chalcot Road sidewalk + tarmac */}
        <clipPath id="porch-traffic-clip">
          <path d="M 1015,190 L 1022,380 L 1002,442 L 908,492 L 900,620 L 1280,620 L 1280,175 Z" />
        </clipPath>
        {/* Tight Victorian streetlamp silhouette for 2.5D depth sorting (traffic y < 476 passes behind it) */}
        <clipPath id="porch-lamp-occluder">
          <path d="M 1134,26 H 1212 V 160 H 1185 V 435 H 1200 V 484 H 1146 V 435 H 1158 V 160 H 1134 Z" />
        </clipPath>
      </defs>

      {/* Warm breathing halo around Victorian streetlamp */}
      <circle
        cx={1174}
        cy={51}
        r={96}
        fill="url(#porch-lamp-glow)"
        className="lamp-warm-glow"
        style={{ mixBlendMode: 'screen' }}
      />
      {/* Distant streetlamps glow down Chalcot Road */}
      <circle
        cx={1100}
        cy={246}
        r={38}
        fill="url(#porch-lamp-glow)"
        className="lamp-warm-glow"
        style={{ mixBlendMode: 'screen' }}
      />
      <circle
        cx={1216}
        cy={264}
        r={26}
        fill="url(#porch-lamp-glow)"
        className="lamp-warm-glow"
        style={{ mixBlendMode: 'screen' }}
      />

      {/* Warm shop window glow spilling onto wet cobblestones */}
      <ellipse
        cx={250}
        cy={530}
        rx={210}
        ry={44}
        fill="url(#porch-shop-spill)"
        className="lamp-warm-glow"
        style={{ mixBlendMode: 'screen' }}
      />

      {/* 2.5D Depth-sorted Chalcot Road 60fps traffic & pedestrians */}
      <g clipPath="url(#porch-traffic-clip)">
        {/* LAYER 1: Entities strictly behind Victorian streetlamp (y < 476) */}
        <g ref={(el) => { cabAwayBehind.current.group = el; }} opacity={0} visibility="hidden">
          <BlackCabAwayArt vRefs={cabAwayBehind.current} />
        </g>
        <g ref={(el) => { cabNearBehind.current.group = el; }} opacity={0} visibility="hidden">
          <BlackCabNearArt vRefs={cabNearBehind.current} />
        </g>
        <g ref={(el) => { pedAwayBehind.current.group = el; }} opacity={0} visibility="hidden">
          <OliveTrenchWalkerArt joints={pedAwayBehind.current} />
        </g>
        <g ref={(el) => { pedNearBehind.current.group = el; }} opacity={0} visibility="hidden">
          <BurgundyCoatWalkerArt joints={pedNearBehind.current} />
        </g>

        {/* LAYER 2: Victorian streetlamp silhouette occluder */}
        <image
          href={scenePorchImg}
          x={0}
          y={0}
          width={1280}
          height={620}
          preserveAspectRatio="xMidYMid slice"
          clipPath="url(#porch-lamp-occluder)"
        />

        {/* LAYER 3: Foreground entities strictly in front of streetlamp (y >= 476) */}
        <g ref={(el) => { pedAwayFront.current.group = el; }} opacity={0} visibility="hidden">
          <OliveTrenchWalkerArt joints={pedAwayFront.current} />
        </g>
        <g ref={(el) => { pedNearFront.current.group = el; }} opacity={0} visibility="hidden">
          <BurgundyCoatWalkerArt joints={pedNearFront.current} />
        </g>
        <g ref={(el) => { cabAwayFront.current.group = el; }} opacity={0} visibility="hidden">
          <BlackCabAwayArt vRefs={cabAwayFront.current} />
        </g>
        <g ref={(el) => { cabNearFront.current.group = el; }} opacity={0} visibility="hidden">
          <BlackCabNearArt vRefs={cabNearFront.current} />
        </g>
      </g>

      {/* Animated puddle ripples & raindrop crown splashes on wet Chalcot Road flagstones */}
      <g>
        {PUDDLE_RIPPLES.map((p, idx) => (
          <g key={`puddle_${idx}`} transform={`translate(${p.cx}, ${p.cy})`}>
            <ellipse
              cx={0}
              cy={0}
              rx={p.rx}
              ry={p.ry}
              fill="none"
              stroke="rgba(212, 234, 255, 0.56)"
              strokeWidth={1.3}
              className="puddle-ripple"
              style={{ animationDelay: p.delay }}
            />
            <path
              d="M -3,0 L -5,-4 M 0,-1 L 0,-5 M 3,0 L 5,-4"
              fill="none"
              stroke="rgba(220, 240, 255, 0.65)"
              strokeWidth={1.1}
              strokeLinecap="round"
              className="puddle-splash"
              style={{ animationDelay: p.delay }}
            />
          </g>
        ))}
      </g>

      {/* Full layered London downpour outside across Chalcot Road */}
      <g clipPath="url(#porch-outdoor-rain-clip)">
        {MIDGROUND_RAIN.map((drop, i) => (
          <line
            key={`porch_mid_${i}`}
            x1={drop.x}
            y1={drop.y}
            x2={drop.x - drop.len * 0.14}
            y2={drop.y + drop.len}
            stroke="rgba(188, 220, 255, 0.34)"
            strokeWidth={1.15}
            strokeLinecap="round"
            className="rain-pour"
            style={{ animationDelay: drop.delay, animationDuration: drop.dur }}
          />
        ))}
        {FOREGROUND_RAIN.map((drop, i) => (
          <line
            key={`porch_fg_${i}`}
            x1={drop.x}
            y1={drop.y}
            x2={drop.x - drop.len * 0.14}
            y2={drop.y + drop.len}
            stroke="rgba(214, 236, 255, 0.5)"
            strokeWidth={1.45}
            strokeLinecap="round"
            className="rain-pour"
            style={{ animationDelay: drop.delay, animationDuration: drop.dur }}
          />
        ))}
      </g>
    </g>
  );
};
