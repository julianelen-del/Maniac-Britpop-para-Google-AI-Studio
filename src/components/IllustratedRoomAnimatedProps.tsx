import React, { useEffect, useState } from 'react';
import { MovieRoomId } from '../core/creative/movieScriptBlueprint';

interface IllustratedRoomAnimatedPropsProps {
  roomId: MovieRoomId;
}

const PUB_FAIRY_BULBS: { x: number; y: number; r: number }[] = [
  { x: 178, y: 63, r: 12 },
  { x: 202, y: 68, r: 12 },
  { x: 231, y: 64, r: 12 },
  { x: 254, y: 55, r: 12 },
  { x: 278, y: 39, r: 12 },
  { x: 326, y: 28, r: 13 },
  { x: 357, y: 29, r: 13 },
  { x: 388, y: 24, r: 13 },
  { x: 420, y: 12, r: 12 },
  { x: 697, y: 18, r: 12 },
  { x: 744, y: 40, r: 12 },
  { x: 930, y: 49, r: 11 },
  { x: 958, y: 48, r: 11 },
  { x: 985, y: 45, r: 11 },
  { x: 1018, y: 38, r: 11 },
  { x: 1058, y: 28, r: 11 },
  { x: 1094, y: 33, r: 11 },
  { x: 1135, y: 32, r: 11 },
  { x: 1212, y: 20, r: 11 },
];

export const IllustratedRoomAnimatedProps: React.FC<IllustratedRoomAnimatedPropsProps> = ({
  roomId,
}) => {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setTick((t) => (t + 1) % 360);
    }, 80);
    return () => window.clearInterval(id);
  }, []);

  if (roomId === 'scene_house_empty_2024') {
    return (
      <g pointerEvents="none">
        <defs>
          <clipPath id="empty-2024-window-clip">
            <rect x={288} y={48} width={206} height={138} />
            <rect x={288} y={200} width={206} height={136} />
          </clipPath>
          <linearGradient id="empty-2024-lightbeam" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#d7e8ff" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#d7e8ff" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="empty-radio-dial-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffd788" stopOpacity="0.44" />
            <stop offset="65%" stopColor="#f5a94c" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#f5a94c" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="empty-radio-led-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ff745c" stopOpacity="0.82" />
            <stop offset="100%" stopColor="#ff4c38" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Rainy August 2024 London downpour strictly inside Georgian sash panes */}
        <g clipPath="url(#empty-2024-window-clip)">
          {[
            { x: 302, y: 60, delay: '0.05s' },
            { x: 332, y: 92, delay: '0.32s' },
            { x: 366, y: 68, delay: '0.54s' },
            { x: 398, y: 104, delay: '0.18s' },
            { x: 432, y: 62, delay: '0.44s' },
            { x: 468, y: 88, delay: '0.71s' },
            { x: 312, y: 210, delay: '0.26s' },
            { x: 348, y: 238, delay: '0.62s' },
            { x: 382, y: 214, delay: '0.12s' },
            { x: 416, y: 244, delay: '0.48s' },
            { x: 452, y: 218, delay: '0.37s' },
            { x: 480, y: 234, delay: '0.09s' },
          ].map((drop, i) => (
            <line
              key={`empty_rain_${i}`}
              x1={drop.x}
              y1={drop.y}
              x2={drop.x - 4.5}
              y2={drop.y + 22}
              stroke="rgba(196, 224, 255, 0.54)"
              strokeWidth={1.35}
              strokeLinecap="round"
              className="rain-streak"
              style={{ animationDelay: drop.delay }}
            />
          ))}
        </g>

        {/* Soft window light shaft & drifting dust motes */}
        <polygon points="288,58 494,82 750,478 288,464" fill="url(#empty-2024-lightbeam)" />
        {[0, 1, 2, 3, 4, 5].map((m) => {
          const mx = 340 + ((m * 58 + tick * 0.45) % 260);
          const my = 175 + m * 36 + Math.sin(tick * 0.08 + m) * 10;
          return (
            <circle
              key={`mote_${m}`}
              cx={mx}
              cy={my}
              r={1.5}
              fill="rgba(255, 244, 214, 0.4)"
            />
          );
        })}

        {/* Organic soft dial glow & power indicator nestled onto the painted BBC radio */}
        <ellipse
          cx={706}
          cy={342}
          rx={14}
          ry={6}
          fill="url(#empty-radio-dial-glow)"
          className="lamp-warm-glow"
          style={{ mixBlendMode: 'screen' }}
        />
        <circle
          cx={676}
          cy={336}
          r={4.5}
          fill="url(#empty-radio-led-glow)"
          className="answerphone-led-blink"
          style={{ mixBlendMode: 'screen' }}
        />
      </g>
    );
  }

  if (roomId === 'scene_house_studio') {
    const vuA = -16 + Math.sin(tick * 0.35) * 14 + Math.cos(tick * 0.8) * 5;
    const vuB = -12 + Math.cos(tick * 0.42) * 15 + Math.sin(tick * 0.7) * 5;
    const reelDeg = (tick * 11) % 360;
    const bulbSway = Math.sin(tick * 0.06) * 1.6;

    return (
      <g pointerEvents="none">
        <defs>
          <radialGradient id="studio-bulb-halo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffdc7a" stopOpacity="0.4" />
            <stop offset="60%" stopColor="#ff9e3d" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#ff9e3d" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="studio-jewel-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ff5e3a" stopOpacity="0.82" />
            <stop offset="100%" stopColor="#ff3b1f" stopOpacity="0" />
          </radialGradient>
          <clipPath id="tascam-vu-left-clip">
            <rect x={786} y={378} width={54} height={36} rx={3} />
          </clipPath>
          <clipPath id="tascam-vu-right-clip">
            <rect x={852} y={382} width={54} height={36} rx={3} />
          </clipPath>
        </defs>

        {/* Warm hanging tungsten bulbs swaying gently at exact bulb positions */}
        <g transform={`rotate(${bulbSway.toFixed(2)}, 465, 0)`}>
          <circle
            cx={465}
            cy={67}
            r={74}
            fill="url(#studio-bulb-halo)"
            className="lamp-warm-glow"
            style={{ mixBlendMode: 'screen' }}
          />
        </g>
        <g transform={`rotate(${(-bulbSway * 0.8).toFixed(2)}, 918, 0)`}>
          <circle
            cx={918}
            cy={80}
            r={82}
            fill="url(#studio-bulb-halo)"
            className="lamp-warm-glow"
            style={{ mixBlendMode: 'screen' }}
          />
        </g>

        {/* Feathered amber-red power switch on Marshall head */}
        <circle
          cx={610}
          cy={197}
          r={6.5}
          fill="url(#studio-jewel-glow)"
          className="answerphone-led-blink"
          style={{ mixBlendMode: 'screen' }}
        />

        {/* Ink-matched Tascam VU meter needles clipped strictly inside meter glass */}
        <g clipPath="url(#tascam-vu-left-clip)">
          <g transform="translate(818, 412) rotate(-10)">
            <line
              x1={0}
              y1={0}
              x2={0}
              y2={-22}
              stroke="rgba(26, 20, 16, 0.88)"
              strokeWidth={1.45}
              strokeLinecap="round"
              transform={`rotate(${vuA.toFixed(1)})`}
            />
          </g>
        </g>
        <g clipPath="url(#tascam-vu-right-clip)">
          <g transform="translate(879, 415) rotate(-10)">
            <line
              x1={0}
              y1={0}
              x2={0}
              y2={-22}
              stroke="rgba(26, 20, 16, 0.88)"
              strokeWidth={1.45}
              strokeLinecap="round"
              transform={`rotate(${vuB.toFixed(1)})`}
            />
          </g>
        </g>

        {/* Subtle dark ink cassette capstan ticks spinning inside Tascam well */}
        <g transform={`translate(955, 424) scale(1, 0.65) rotate(${reelDeg})`}>
          <circle
            cx={0}
            cy={0}
            r={4.2}
            fill="none"
            stroke="rgba(24, 18, 15, 0.55)"
            strokeWidth={1.4}
            strokeDasharray="2.5 3.5"
          />
        </g>
        <g transform={`translate(987, 420) scale(1, 0.65) rotate(${reelDeg})`}>
          <circle
            cx={0}
            cy={0}
            r={4.2}
            fill="none"
            stroke="rgba(24, 18, 15, 0.55)"
            strokeWidth={1.4}
            strokeDasharray="2.5 3.5"
          />
        </g>
      </g>
    );
  }

  if (roomId === 'scene_camden_pub') {
    const jukePulse = 0.22 + 0.14 * Math.sin(tick * 0.16);
    const barAmber = 0.08 + 0.04 * Math.sin(tick * 0.22);
    const passerProg = (tick % 160) / 160;
    const passerVisible = passerProg < 0.38;
    const passerP = passerVisible ? passerProg / 0.38 : 0;
    const passerX = 240 + passerP * 280;
    const passerAlpha = passerVisible ? Math.sin(passerP * Math.PI) * 0.2 : 0;

    return (
      <g pointerEvents="none">
        <defs>
          <radialGradient id="pub-juke-upper" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffd27d" stopOpacity={jukePulse} />
            <stop offset="55%" stopColor="#ff6b6b" stopOpacity={jukePulse * 0.42} />
            <stop offset="100%" stopColor="#ff4d6d" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="pub-juke-grille" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffba5a" stopOpacity={jukePulse * 0.85} />
            <stop offset="70%" stopColor="#e85a4f" stopOpacity={jukePulse * 0.32} />
            <stop offset="100%" stopColor="#e85a4f" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="pub-fairy-halo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffe79e" stopOpacity="0.82" />
            <stop offset="45%" stopColor="#ffb85c" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#ffb85c" stopOpacity="0" />
          </radialGradient>
          <clipPath id="pub-stained-glass-clip">
            <rect x={236} y={162} width={66} height={138} rx={30} />
            <rect x={338} y={154} width={72} height={144} rx={34} />
          </clipPath>
        </defs>

        {/* Subtle silhouette of a passerby drifting outside the stained-glass window */}
        <g clipPath="url(#pub-stained-glass-clip)">
          {passerVisible && (
            <ellipse
              cx={passerX}
              cy={246}
              rx={20}
              ry={44}
              fill={`rgba(24, 14, 12, ${passerAlpha.toFixed(3)})`}
            />
          )}
        </g>

        {/* Soft organic glowing jukebox aura & floor bounce aligned strictly to painted jukebox */}
        <ellipse
          cx={984}
          cy={332}
          rx={86}
          ry={74}
          fill="url(#pub-juke-upper)"
          style={{ mixBlendMode: 'screen' }}
        />
        <ellipse
          cx={980}
          cy={416}
          rx={68}
          ry={80}
          fill="url(#pub-juke-grille)"
          style={{ mixBlendMode: 'screen' }}
        />
        <ellipse
          cx={976}
          cy={504}
          rx={92}
          ry={24}
          fill={`rgba(255, 194, 102, ${(0.08 + jukePulse * 0.14).toFixed(3)})`}
          style={{ mixBlendMode: 'screen' }}
        />

        {/* Twinkling feathered halos aligned directly over the painted bar canopy & wall bulbs */}
        {PUB_FAIRY_BULBS.map((bulb, idx) => {
          const b = 0.42 + 0.5 * Math.sin(tick * 0.16 + idx * 1.15);
          return (
            <circle
              key={`fairy_${idx}`}
              cx={bulb.x}
              cy={bulb.y}
              r={bulb.r}
              fill="url(#pub-fairy-halo)"
              opacity={Math.max(0.25, b)}
              style={{ mixBlendMode: 'screen' }}
            />
          );
        })}

        {/* Warm back-bar amber bottle shimmer */}
        <ellipse
          cx={502}
          cy={235}
          rx={145}
          ry={75}
          fill={`rgba(255, 198, 96, ${barAmber.toFixed(3)})`}
          style={{ mixBlendMode: 'screen' }}
        />
        <ellipse
          cx={668}
          cy={260}
          rx={108}
          ry={52}
          fill={`rgba(255, 206, 108, ${(barAmber * 0.9).toFixed(3)})`}
          style={{ mixBlendMode: 'screen' }}
        />
      </g>
    );
  }

  if (roomId === 'scene_camden_records') {
    const vinylDeg = (tick * 12) % 360;
    const ledPulse = 0.38 + 0.42 * Math.sin(tick * 0.38);
    const strobeOn = 0.48 + 0.42 * Math.sin(tick * 0.6);

    return (
      <g pointerEvents="none">
        <defs>
          <radialGradient id="records-lamp-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffe08c" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#ffe08c" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="records-aiwa-meter" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#72f09a" stopOpacity={ledPulse * 0.72} />
            <stop offset="100%" stopColor="#42b872" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="records-aiwa-peak" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ff884d" stopOpacity={Math.max(0.22, ledPulse)} />
            <stop offset="100%" stopColor="#ff683b" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Warm pendant shop lamp glows aligned to exact bulb centers */}
        <circle
          cx={337}
          cy={71}
          r={84}
          fill="url(#records-lamp-glow)"
          className="lamp-warm-glow"
          style={{ mixBlendMode: 'screen' }}
        />
        <circle
          cx={640}
          cy={66}
          r={80}
          fill="url(#records-lamp-glow)"
          className="lamp-warm-glow"
          style={{ mixBlendMode: 'screen' }}
        />
        <circle
          cx={1060}
          cy={62}
          r={84}
          fill="url(#records-lamp-glow)"
          className="lamp-warm-glow"
          style={{ mixBlendMode: 'screen' }}
        />

        {/* Crisp ink-matched center label mark & quartz strobe strictly on the painted Technics platter (zero translucent ghost oval) */}
        <g transform={`translate(1100, 372) scale(1, 0.21) rotate(${vinylDeg})`}>
          <circle
            cx={0}
            cy={0}
            r={28}
            fill="none"
            stroke="rgba(34, 28, 22, 0.55)"
            strokeWidth={2.2}
            strokeDasharray="6 11"
          />
          <circle cx={0} cy={0} r={9} fill="rgba(218, 178, 98, 0.72)" stroke="#161414" strokeWidth={1.6} />
          <line x1={3.5} y1={0} x2={8.5} y2={0} stroke="#161414" strokeWidth={1.8} strokeLinecap="round" />
          <circle cx={0} cy={0} r={2.2} fill="#e8e0cf" stroke="#161414" strokeWidth={0.9} />
        </g>
        <circle
          cx={1054}
          cy={381}
          r={3.2}
          fill="url(#records-aiwa-peak)"
          opacity={strobeOn}
          style={{ mixBlendMode: 'screen' }}
        />

        {/* Subtle micro-LEDs strictly inside the painted Aiwa AD-F810 display slit */}
        <ellipse
          cx={944}
          cy={364}
          rx={10}
          ry={2.4}
          fill="url(#records-aiwa-meter)"
          style={{ mixBlendMode: 'screen' }}
        />
        <ellipse
          cx={972}
          cy={365}
          rx={6}
          ry={2.4}
          fill="url(#records-aiwa-peak)"
          style={{ mixBlendMode: 'screen' }}
        />
      </g>
    );
  }

  return null;
};
