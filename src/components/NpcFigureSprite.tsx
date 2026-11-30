import React, { useEffect, useId, useRef } from 'react';
import { CampaignNpcId } from '../core/campaign/fullMovieCampaign';
import { NPC_SPRITE_SPECS } from './artStyleAssets';
import { useExtractedNpcSprite } from './sitcomRigExtractor';

interface NpcFigureSpriteProps {
  npcId: CampaignNpcId;
  name: string;
  x: number;
  y: number;
  scale: number;
  useStylizedFigure: boolean;
  onClick: (e: React.MouseEvent) => void;
  onContextMenu: (e: React.MouseEvent) => void;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
}

interface NpcVisualProfile {
  coat: string;
  coatShade: string;
  coatLight: string;
  shirt: string;
  accent: string;
  trousers: string;
  trousersShade: string;
  shoes: string;
  hair: string;
  hairLight: string;
  skin: string;
  skinShade: string;
  iris: string;
  hasSkirt?: boolean;
  hasGlasses?: boolean;
  hasBeanie?: boolean;
  hasBeard?: boolean;
  hasBun?: boolean;
  hasApron?: boolean;
  holdsPaper?: boolean;
  facing: 'left' | 'right';
}

const NPC_PROFILES: Record<CampaignNpcId, NpcVisualProfile> = {
  npc_patel: {
    coat: '#2e6a5c',
    coatShade: '#1d473e',
    coatLight: '#458a7a',
    shirt: '#f0cc75',
    accent: '#c95c48',
    trousers: '#272c3a',
    trousersShade: '#1a1e29',
    shoes: '#4b3124',
    hair: '#2a2226',
    hairLight: '#6b656e',
    skin: '#ca8e67',
    skinShade: '#a86f4c',
    iris: '#2a1c17',
    hasSkirt: true,
    hasGlasses: true,
    hasBun: true,
    holdsPaper: true,
    facing: 'right',
  },
  npc_barney: {
    coat: '#3b5478',
    coatShade: '#263852',
    coatLight: '#52709b',
    shirt: '#d9ceb8',
    accent: '#b88b50',
    trousers: '#333640',
    trousersShade: '#22242c',
    shoes: '#3f2c22',
    hair: '#878992',
    hairLight: '#b8bac2',
    skin: '#e7b99a',
    skinShade: '#c69374',
    iris: '#334d63',
    hasBeard: true,
    facing: 'left',
  },
  npc_nidge: {
    coat: '#3d3330',
    coatShade: '#261f1d',
    coatLight: '#594b47',
    shirt: '#8c3b32',
    accent: '#d99a4e',
    trousers: '#2b323d',
    trousersShade: '#1c2129',
    shoes: '#241e1c',
    hair: '#322926',
    hairLight: '#524440',
    skin: '#e0ae8f',
    skinShade: '#bd8868',
    iris: '#3b2b22',
    hasBeanie: true,
    facing: 'right',
  },
  npc_tracey: {
    coat: '#352a3f',
    coatShade: '#211929',
    coatLight: '#4e3f5c',
    shirt: '#e6ded6',
    accent: '#c95b84',
    trousers: '#23242e',
    trousersShade: '#16171f',
    shoes: '#2b2024',
    hair: '#5c2633',
    hairLight: '#853c4d',
    skin: '#ecc2a8',
    skinShade: '#cb9b7f',
    iris: '#3c5446',
    hasSkirt: true,
    facing: 'left',
  },
  npc_mick: {
    coat: '#3c4352',
    coatShade: '#252a36',
    coatLight: '#525b6e',
    shirt: '#ebe4d5',
    accent: '#c97438',
    trousers: '#292b33',
    trousersShade: '#1b1d24',
    shoes: '#36261d',
    hair: '#676b73',
    hairLight: '#969ba3',
    skin: '#deb092',
    skinShade: '#ba896b',
    iris: '#354959',
    hasApron: true,
    facing: 'left',
  },
  npc_gid: {
    coat: '#6c4f3b',
    coatShade: '#4a3425',
    coatLight: '#8c6a52',
    shirt: '#6bb092',
    accent: '#e0c679',
    trousers: '#333b45',
    trousersShade: '#222830',
    shoes: '#4d3626',
    hair: '#b87d3f',
    hairLight: '#d99e5b',
    skin: '#ebc0a4',
    skinShade: '#c9997b',
    iris: '#3b5748',
    hasGlasses: true,
    facing: 'right',
  },
  npc_tamsin: {
    coat: '#63283a',
    coatShade: '#421825',
    coatLight: '#853a50',
    shirt: '#ebe2cf',
    accent: '#c49b56',
    trousers: '#23232c',
    trousersShade: '#16161d',
    shoes: '#2d1c22',
    hair: '#1f1a22',
    hairLight: '#42394a',
    skin: '#edd2bd',
    skinShade: '#cca98f',
    iris: '#3b2b3d',
    facing: 'left',
  },
  npc_damian: {
    coat: '#6b472f',
    coatShade: '#472d1c',
    coatLight: '#8a6042',
    shirt: '#d9d5cc',
    accent: '#d6a249',
    trousers: '#2d3138',
    trousersShade: '#1e2126',
    shoes: '#3b271c',
    hair: '#483124',
    hairLight: '#6e4e3c',
    skin: '#e6b798',
    skinShade: '#c49272',
    iris: '#3a4a38',
    facing: 'left',
  },
};

const INK = '#1c1618';

export const NpcFigureSprite: React.FC<NpcFigureSpriteProps> = ({
  npcId,
  name,
  x,
  y,
  scale,
  useStylizedFigure,
  onClick,
  onContextMenu,
  onMouseEnter,
  onMouseLeave,
}) => {
  const pal = NPC_PROFILES[npcId];
  const npcSpec = NPC_SPRITE_SPECS[npcId];
  const extractedNpc = useExtractedNpcSprite(
    npcId,
    useStylizedFigure ? npcSpec.sourceUrl : null,
    npcSpec.slotIndex,
    npcSpec.headClip,
    npcSpec.headPivot,
  );
  const rawUid = useId();
  const uid = rawUid.replace(/:/g, '');

  const bodyRef = useRef<SVGGElement | null>(null);
  const headRef = useRef<SVGGElement | null>(null);
  const frontArmRef = useRef<SVGGElement | null>(null);
  const backArmRef = useRef<SVGGElement | null>(null);
  const leftLidRef = useRef<SVGGElement | null>(null);
  const rightLidRef = useRef<SVGGElement | null>(null);

  const npcRigH = npcSpec.rigHeight;
  const npcRigW = extractedNpc ? npcRigH * extractedNpc.aspect : npcRigH * 0.36;
  const npcHeadPx = (npcSpec.headPivot[0] / 100) * npcRigW;
  const npcHeadPy = (npcSpec.headPivot[1] / 100) * npcRigH;

  useEffect(() => {
    if (!useStylizedFigure) return;
    const seed = (npcId.charCodeAt(npcId.length - 1) % 7) * 1.73;
    let lastNow = performance.now();
    const startTime = lastNow;
    let rafId = 0;

    let headTarget = 0;
    let headCur = 0;
    let nextGlanceAt = 3.2 + (seed % 3.5);
    let glanceReturnAt = -1;

    let nextBlinkAt = 2.1 + (seed % 2.8);
    let blinkEndAt = -1;

    const tick = (now: number) => {
      const dt = Math.min((now - lastNow) / 1000, 0.05);
      lastNow = now;
      const t = (now - startTime) / 1000 + seed;

      // Calm breathing & gentle weight shift
      const breath = Math.sin(t * 1.55);
      const sway = Math.sin(t * 0.72) * 0.65;
      const chestScaleY = 1 + 0.004 * breath;

      if (bodyRef.current) {
        if (extractedNpc) {
          bodyRef.current.setAttribute(
            'transform',
            `rotate(${sway.toFixed(2)}, ${npcHeadPx.toFixed(1)}, ${(npcRigH * 0.56).toFixed(1)}) scale(1, ${chestScaleY.toFixed(4)})`,
          );
        } else {
          bodyRef.current.setAttribute(
            'transform',
            `rotate(${sway.toFixed(2)}, 0, -96) scale(1, ${chestScaleY.toFixed(4)})`,
          );
        }
      }

      // Organic head glance & friendly nod
      if (glanceReturnAt < 0 && t >= nextGlanceAt) {
        const angles = [3.2, -2.6, 2.2, -2.9];
        headTarget = angles[Math.floor((t * 1.9 + seed) % angles.length)];
        glanceReturnAt = t + 2.1 + ((t * 0.6) % 1.0);
        nextGlanceAt = t + 5.4 + ((t * 2.3) % 4.2);
      } else if (glanceReturnAt >= 0 && t >= glanceReturnAt) {
        headTarget = 0;
        glanceReturnAt = -1;
      }
      headCur += (headTarget - headCur) * Math.min(1, dt * 3.2);

      if (headRef.current) {
        const idleHeadBob = Math.sin(t * 1.55 - 0.5) * 0.75;
        if (extractedNpc) {
          headRef.current.setAttribute(
            'transform',
            `rotate(${(headCur + idleHeadBob).toFixed(2)}, ${npcHeadPx.toFixed(1)}, ${npcHeadPy.toFixed(1)})`,
          );
        } else {
          headRef.current.setAttribute(
            'transform',
            `rotate(${(headCur + idleHeadBob).toFixed(2)}, 0, -206)`,
          );
        }
      }

      // Subtle living arm / hand gesture (checking paper / gentle pose)
      const armWave = Math.sin(t * 1.15) * 2.2 + (glanceReturnAt >= 0 ? -3.4 : 0);
      if (frontArmRef.current) {
        frontArmRef.current.setAttribute('transform', `rotate(${armWave.toFixed(2)}, -24, -184)`);
      }
      if (backArmRef.current) {
        backArmRef.current.setAttribute(
          'transform',
          `rotate(${(-armWave * 0.55).toFixed(2)}, 22, -184)`,
        );
      }

      // Natural eye blinks
      let blinkScale = 0;
      if (t >= nextBlinkAt && blinkEndAt < 0) {
        blinkEndAt = t + 0.14;
        const isDouble = Math.sin(t * 6.9) > 0.62;
        nextBlinkAt = t + (isDouble ? 0.27 : 3.6 + ((t * 1.7) % 3.4));
      }
      if (blinkEndAt > 0) {
        if (t <= blinkEndAt) {
          blinkScale = Math.sin((1 - (blinkEndAt - t) / 0.14) * Math.PI);
        } else {
          blinkEndAt = -1;
        }
      }

      const lidOpacity = blinkScale > 0.08 ? '1' : '0';
      const lidSy = Math.max(0.05, blinkScale).toFixed(3);
      if (leftLidRef.current) {
        leftLidRef.current.setAttribute('opacity', lidOpacity);
        leftLidRef.current.setAttribute('transform', `translate(-3.8, -234.5) scale(1, ${lidSy})`);
      }
      if (rightLidRef.current) {
        rightLidRef.current.setAttribute('opacity', lidOpacity);
        rightLidRef.current.setAttribute('transform', `translate(9.6, -234.5) scale(1, ${lidSy})`);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [npcId, useStylizedFigure, extractedNpc, npcHeadPx, npcHeadPy, npcRigH]);

  if (!useStylizedFigure) {
    return (
      <g
        transform={`translate(${x}, ${y})`}
        onClick={onClick}
        onContextMenu={onContextMenu}
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
        style={{ cursor: 'pointer' }}
      >
        <rect
          x={-21}
          y={-36}
          width={42}
          height={72}
          rx={4}
          fill="rgb(142, 92, 186)"
          stroke="rgb(218, 192, 247)"
          strokeWidth={2}
        />
        <text
          x={0}
          y={-46}
          textAnchor="middle"
          fill="rgb(225, 200, 255)"
          fontSize={12}
          fontWeight={700}
          pointerEvents="none"
        >
          {name.toUpperCase()}
        </text>
      </g>
    );
  }

  const flipX = pal.facing === 'left' ? -1 : 1;
  const rasterFlipX =
    npcId === 'npc_nidge' || npcId === 'npc_tracey' || npcId === 'npc_gid' ? -1 : 1;

  return (
    <g
      transform={`translate(${x}, ${y}) scale(${scale.toFixed(3)})`}
      onClick={onClick}
      onContextMenu={onContextMenu}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      style={{ cursor: 'pointer' }}
    >
      <defs>
        <linearGradient id={`npc_coat_${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={pal.coatLight} />
          <stop offset="55%" stopColor={pal.coat} />
          <stop offset="100%" stopColor={pal.coatShade} />
        </linearGradient>
        <linearGradient id={`npc_skin_${uid}`} x1="15%" y1="0%" x2="90%" y2="100%">
          <stop offset="0%" stopColor={pal.skin} />
          <stop offset="72%" stopColor={pal.skin} />
          <stop offset="100%" stopColor={pal.skinShade} />
        </linearGradient>
      </defs>

      {/* Grounded warm contact shadow matching protagonists */}
      <ellipse cx={0} cy={0} rx={36} ry={9.8} fill="rgba(8, 10, 16, 0.48)" pointerEvents="none" />

      {extractedNpc ? (
        <g transform={`scale(${rasterFlipX}, 1)`}>
          <g transform={`translate(${(-npcHeadPx).toFixed(2)}, ${(-npcRigH).toFixed(2)})`}>
            <g ref={bodyRef}>
              <image
                href={extractedNpc.bodyUrl}
                x={0}
                y={0}
                width={npcRigW}
                height={npcRigH}
              />
              <g ref={headRef}>
                <image
                  href={extractedNpc.headUrl}
                  x={0}
                  y={0}
                  width={npcRigW}
                  height={npcRigH}
                />
              </g>
            </g>
          </g>
        </g>
      ) : (
        <g transform={`scale(${flipX}, 1)`}>
          {/* Legs & footwear planted steadily at y=0 (3/4 stance matching sitcom protagonists) */}
        <g>
          {/* Back leg (subtle depth shading) */}
          <path
            d="M 2,-104 L 18,-104 L 19,-56 L 17,-14 L 5,-14 L 4,-56 Z"
            fill={pal.trousersShade}
            stroke={INK}
            strokeWidth={2}
            strokeLinejoin="round"
          />
          <path
            d="M 4,-16 L 18,-16 L 26,-6 Q 28,-1 22,0 L 3,0 L 3,-10 Z"
            fill={pal.shoes}
            stroke={INK}
            strokeWidth={2}
            strokeLinejoin="round"
          />

          {/* Front leg */}
          <path
            d="M -18,-104 L 3,-104 L 2,-56 L -1,-13 L -15,-13 L -17,-56 Z"
            fill={pal.trousers}
            stroke={INK}
            strokeWidth={2.1}
            strokeLinejoin="round"
          />
          <path
            d="M -16,-15 L -1,-15 L 8,-5 Q 11,0 4,1 L -17,1 L -17,-9 Z"
            fill={pal.shoes}
            stroke={INK}
            strokeWidth={2.1}
            strokeLinejoin="round"
          />
          {/* Subtle shoe sole & highlight */}
          <path
            d="M -16,-1 L 5,0"
            stroke="rgba(18, 12, 10, 0.7)"
            strokeWidth={2.2}
            strokeLinecap="round"
          />
        </g>

        {/* Breathing / swaying upper torso + arms + head */}
        <g ref={bodyRef}>
          {/* Back arm tucked naturally behind coat edge */}
          <g ref={backArmRef}>
            <path
              d="M 21,-188 Q 33,-156 30,-118 L 19,-118 Q 20,-152 14,-182 Z"
              fill={pal.coatShade}
              stroke={INK}
              strokeWidth={2}
              strokeLinejoin="round"
            />
            <path
              d="M 20,-119 Q 24,-108 29,-110 Q 32,-113 28,-120 Z"
              fill={pal.skinShade}
              stroke={INK}
              strokeWidth={1.8}
            />
          </g>

          {/* Optional pleated skirt silhouette (Mrs. Patel / Tracey) */}
          {pal.hasSkirt && (
            <g>
              <path
                d="M -22,-112 L 22,-112 L 29,-54 Q 0,-48 -28,-54 Z"
                fill={pal.trousers}
                stroke={INK}
                strokeWidth={2.1}
                strokeLinejoin="round"
              />
              <path
                d="M -12,-110 L -15,-54 M 0,-110 L 0,-52 M 12,-110 L 15,-54"
                stroke={pal.trousersShade}
                strokeWidth={1.5}
                strokeLinecap="round"
              />
            </g>
          )}

          {/* Cardigan / Jacket torso with 3/4 waist & lapel fold */}
          <path
            d="M -25,-195 Q -30,-150 -24,-100 Q 0,-96 24,-100 Q 29,-150 23,-195 Q 10,-203 0,-203 Q -12,-203 -25,-195 Z"
            fill={`url(#npc_coat_${uid})`}
            stroke={INK}
            strokeWidth={2.2}
            strokeLinejoin="round"
          />

          {/* Inner blouse / patterned shirt */}
          <path
            d="M -9,-202 L -4,-138 L 7,-138 L 11,-202 Z"
            fill={pal.shirt}
            stroke={INK}
            strokeWidth={1.8}
            strokeLinejoin="round"
          />
          {/* Collar / scarf accent */}
          <path
            d="M -11,-201 Q 0,-188 12,-201 L 7,-189 L -4,-189 Z"
            fill={pal.accent}
            stroke={INK}
            strokeWidth={1.6}
            strokeLinejoin="round"
          />
          {/* Cardigan placket & buttons */}
          <line x1={-4} y1={-138} x2={-3} y2={-100} stroke={INK} strokeWidth={1.7} />
          <circle cx={0} cy={-130} r={1.8} fill={pal.coatShade} stroke={INK} strokeWidth={1} />
          <circle cx={0} cy={-117} r={1.8} fill={pal.coatShade} stroke={INK} strokeWidth={1} />
          <circle cx={0} cy={-105} r={1.8} fill={pal.coatShade} stroke={INK} strokeWidth={1} />

          {/* Pocket detail & subtle cloth crease */}
          <path
            d="M -20,-130 L -9,-130 L -9,-115 Q -14.5,-113 -20,-115 Z"
            fill={pal.coatShade}
            stroke={INK}
            strokeWidth={1.5}
            opacity={0.75}
          />
          <path
            d="M 10,-156 Q 16,-140 12,-120"
            fill="none"
            stroke={pal.coatShade}
            strokeWidth={1.5}
            strokeLinecap="round"
          />

          {/* Optional pub apron (Mick) */}
          {pal.hasApron && (
            <path
              d="M -22,-138 L 22,-138 L 24,-74 L -24,-74 Z"
              fill="#ebe7de"
              stroke={INK}
              strokeWidth={1.9}
              strokeLinejoin="round"
            />
          )}

          {/* Front arm + optional folded newspaper */}
          <g ref={frontArmRef}>
            <path
              d="M -24,-189 Q -34,-154 -28,-122 L -16,-122 Q -21,-152 -15,-182 Z"
              fill={pal.coat}
              stroke={INK}
              strokeWidth={2.1}
              strokeLinejoin="round"
            />
            {/* Cuff */}
            <path
              d="M -28,-125 L -16,-125 L -16,-119 L -28,-119 Z"
              fill={pal.coatLight}
              stroke={INK}
              strokeWidth={1.6}
            />
            {pal.holdsPaper && (
              <g transform="translate(-26, -121) rotate(-14)">
                <rect
                  x={-3}
                  y={-2}
                  width={21}
                  height={13}
                  rx={1.5}
                  fill="#eae2cf"
                  stroke={INK}
                  strokeWidth={1.5}
                />
                <line x1={1} y1={2} x2={14} y2={2} stroke="#5a5650" strokeWidth={1.3} />
                <line x1={1} y1={6} x2={11} y2={6} stroke="#78726a" strokeWidth={1.1} />
              </g>
            )}
            {/* Hand */}
            <path
              d="M -27,-119 Q -29,-106 -22,-105 Q -15,-106 -16,-119 Z"
              fill={`url(#npc_skin_${uid})`}
              stroke={INK}
              strokeWidth={1.8}
            />
          </g>

          {/* Neck & articulated head */}
          <g ref={headRef}>
            {/* Neck + collar shadow */}
            <path
              d="M -7,-218 L 7,-218 L 8,-200 Q 0,-196 -8,-200 Z"
              fill={`url(#npc_skin_${uid})`}
              stroke={INK}
              strokeWidth={1.9}
            />
            <path
              d="M -6,-212 Q 0,-206 7,-212 L 7,-218 L -6,-218 Z"
              fill={pal.skinShade}
              opacity={0.45}
            />

            {/* Back hair bun (Mrs. Patel) */}
            {pal.hasBun && (
              <circle
                cx={-17}
                cy={-236}
                r={9}
                fill={pal.hair}
                stroke={INK}
                strokeWidth={2}
              />
            )}

            {/* Back ear */}
            <ellipse
              cx={-17.5}
              cy={-232}
              rx={4.2}
              ry={6}
              fill={pal.skinShade}
              stroke={INK}
              strokeWidth={1.8}
            />

            {/* Head silhouette (warm indie sitcom jaw & cheekbone) */}
            <path
              d="M -17,-242 Q -17,-262 1,-262 Q 18,-262 18,-240 Q 19,-222 10,-214 Q 2,-210 -6,-213 Q -17,-220 -17,-242 Z"
              fill={`url(#npc_skin_${uid})`}
              stroke={INK}
              strokeWidth={2.1}
              strokeLinejoin="round"
            />

            {/* Warm cheek & nose shading */}
            <ellipse cx={-7} cy={-227} rx={4.5} ry={2.4} fill="#d47260" opacity={0.22} />
            <ellipse cx={12.5} cy={-227} rx={3.6} ry={2.1} fill="#d47260" opacity={0.22} />
            <path
              d="M 3.5,-237 Q 6.2,-230 3.2,-227.5"
              fill="none"
              stroke={INK}
              strokeWidth={1.6}
              strokeLinecap="round"
            />

            {/* Expressive whites-of-eyes + colored irises + highlights */}
            <g>
              <ellipse
                cx={-3.8}
                cy={-234.5}
                rx={3.6}
                ry={2.8}
                fill="#f8f5f0"
                stroke={INK}
                strokeWidth={1.2}
              />
              <circle cx={-3.1} cy={-234.4} r={1.85} fill={pal.iris} />
              <circle cx={-2.5} cy={-235.1} r={0.65} fill="#ffffff" />

              <ellipse
                cx={9.6}
                cy={-234.5}
                rx={3.3}
                ry={2.7}
                fill="#f8f5f0"
                stroke={INK}
                strokeWidth={1.2}
              />
              <circle cx={10.1} cy={-234.4} r={1.75} fill={pal.iris} />
              <circle cx={10.6} cy={-235.1} r={0.6} fill="#ffffff" />
            </g>

            {/* Animated natural eyelids */}
            <g ref={leftLidRef} opacity={0} pointerEvents="none">
              <ellipse cx={0} cy={0} rx={3.8} ry={3.0} fill={pal.skin} />
              <path
                d="M -3.5,0.4 Q 0,2.2 3.5,0.4"
                fill="none"
                stroke={INK}
                strokeWidth={1.5}
                strokeLinecap="round"
              />
            </g>
            <g ref={rightLidRef} opacity={0} pointerEvents="none">
              <ellipse cx={0} cy={0} rx={3.5} ry={2.9} fill={pal.skin} />
              <path
                d="M -3.2,0.4 Q 0,2.2 3.2,0.4"
                fill="none"
                stroke={INK}
                strokeWidth={1.5}
                strokeLinecap="round"
              />
            </g>

            {/* Expressive eyebrows */}
            <path
              d="M -8.2,-240.5 Q -3.5,-243 0.2,-240.5"
              fill="none"
              stroke={pal.hair}
              strokeWidth={1.9}
              strokeLinecap="round"
            />
            <path
              d="M 5.8,-240.5 Q 9.8,-243 13.6,-240.2"
              fill="none"
              stroke={pal.hair}
              strokeWidth={1.9}
              strokeLinecap="round"
            />

            {/* Optional spectacles (Mrs. Patel / Gid) */}
            {pal.hasGlasses && (
              <g fill="none" stroke="#2c2420" strokeWidth={1.35}>
                <circle cx={-3.8} cy={-234.2} r={5.0} />
                <circle cx={9.6} cy={-234.2} r={4.7} />
                <line x1={1.2} y1={-234.6} x2={4.9} y2={-234.6} />
                <line x1={-14} y1={-235} x2={-8.8} y2={-234.5} />
              </g>
            )}

            {/* Optional beard/stubble (Barney) */}
            {pal.hasBeard && (
              <path
                d="M -13,-225 Q -2,-209 13,-222 Q 12,-212 1,-211 Q -11,-212 -13,-225 Z"
                fill={pal.hair}
                opacity={0.78}
              />
            )}

            {/* Warm friendly smile */}
            <path
              d="M -2.5,-221 Q 3,-217.5 8.5,-221.5"
              fill="none"
              stroke={INK}
              strokeWidth={1.7}
              strokeLinecap="round"
            />

            {/* Layered hair top & bangs + warm highlight */}
            <path
              d="M -19,-235 Q -22,-260 -2,-266 Q 19,-266 20,-244 Q 14,-252 4,-250 Q -5,-248 -11,-238 Q -15,-233 -19,-235 Z"
              fill={pal.hair}
              stroke={INK}
              strokeWidth={2.0}
              strokeLinejoin="round"
            />
            {/* Hair sheen streak */}
            <path
              d="M -10,-257 Q 2,-261 12,-254"
              fill="none"
              stroke={pal.hairLight}
              strokeWidth={2.1}
              strokeLinecap="round"
              opacity={0.7}
            />

            {/* Optional knit beanie (Nidge) */}
            {pal.hasBeanie && (
              <path
                d="M -19,-247 Q -18,-270 1,-270 Q 19,-270 19,-247 Q 0,-251 -19,-247 Z"
                fill="#5e312c"
                stroke={INK}
                strokeWidth={2}
              />
            )}
          </g>
        </g>
      </g>
      )}

      {/* Hitbox */}
      <rect x={-38} y={-268} width={76} height={272} fill="transparent" />

      {/* Warm NPC nameplate matching protagonist tag styling */}
      <rect
        x={-68}
        y={-298}
        width={136}
        height={21}
        rx={5}
        fill="rgba(16, 19, 28, 0.86)"
        stroke="rgba(218, 192, 247, 0.45)"
        strokeWidth={1}
        pointerEvents="none"
      />
      <text
        x={0}
        y={-283}
        textAnchor="middle"
        fill="rgb(232, 212, 255)"
        fontSize={11.5}
        fontWeight={700}
        pointerEvents="none"
      >
        {name}
      </text>
    </g>
  );
};
