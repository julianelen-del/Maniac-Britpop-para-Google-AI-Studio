import React, { useEffect, useRef } from 'react';
import { MovieRoomId } from '../core/creative/movieScriptBlueprint';

interface PaintedHorizonBackdropProps {
  roomId: MovieRoomId;
}

const INK = '#151318';

// Hand-inked + warm gouache illustrated London vistas for outdoor Chalk Farm Roof (1994) & Primrose Hill Dawn (1997)
export const PaintedHorizonBackdrop: React.FC<PaintedHorizonBackdropProps> = ({ roomId }) => {
  const bird1Ref = useRef<SVGGElement | null>(null);
  const bird2Ref = useRef<SVGGElement | null>(null);
  const bird3Ref = useRef<SVGGElement | null>(null);
  const smoke1Ref = useRef<SVGCircleElement | null>(null);
  const smoke2Ref = useRef<SVGCircleElement | null>(null);
  const smoke3Ref = useRef<SVGCircleElement | null>(null);
  const beaconRef = useRef<SVGCircleElement | null>(null);

  useEffect(() => {
    const start = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const t = (now - start) / 1000;

      if (roomId === 'scene_house_roof') {
        const smokes = [smoke1Ref.current, smoke2Ref.current, smoke3Ref.current];
        smokes.forEach((el, idx) => {
          if (!el) return;
          const phase = ((t * 0.24 + idx * 0.33) % 1);
          const x = 918 + phase * 58 + Math.sin(t * 1.4 + idx) * 9;
          const y = 166 - phase * 112;
          const r = 10 + phase * 18;
          const op = Math.sin(phase * Math.PI) * 0.34;
          el.setAttribute('cx', x.toFixed(1));
          el.setAttribute('cy', y.toFixed(1));
          el.setAttribute('r', r.toFixed(1));
          el.setAttribute('opacity', op.toFixed(3));
        });
        if (beaconRef.current) {
          const pulse = 0.28 + 0.72 * Math.max(0, Math.sin(t * 3.1));
          beaconRef.current.setAttribute('opacity', pulse.toFixed(2));
        }
      }

      if (roomId === 'scene_primrose_hill') {
        const birds = [
          { el: bird1Ref.current, speed: 34, yBase: 146, offset: 0, amp: 8, scale: 1.0 },
          { el: bird2Ref.current, speed: 29, yBase: 162, offset: 140, amp: 6, scale: 0.78 },
          { el: bird3Ref.current, speed: 37, yBase: 132, offset: 290, amp: 9, scale: 0.68 },
        ];
        birds.forEach((b, idx) => {
          if (!b.el) return;
          const x = -80 + ((t * b.speed + b.offset) % 1460);
          const y = b.yBase + Math.sin(t * 1.1 + idx) * b.amp;
          const flap = Math.sin(t * 7.2 + idx * 1.7) * 3.8;
          b.el.setAttribute(
            'transform',
            `translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${b.scale})`,
          );
          const wing = b.el.querySelector('path');
          if (wing) {
            wing.setAttribute(
              'd',
              `M -11,${(-flap).toFixed(1)} Q -5,-5 0,0 Q 5,-5 11,${(-flap).toFixed(1)}`,
            );
          }
        });
      }

      raf = window.requestAnimationFrame(tick);
    };

    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [roomId]);

  if (roomId === 'scene_house_roof') {
    return (
      <g pointerEvents="none">
        <defs>
          <linearGradient id="roof-twilight-sky" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#172038" />
            <stop offset="52%" stopColor="#263352" />
            <stop offset="86%" stopColor="#3e4b69" />
            <stop offset="100%" stopColor="#5c5e75" />
          </linearGradient>
          <radialGradient id="roof-horizon-glow" cx="48%" cy="68%" r="48%">
            <stop offset="0%" stopColor="#e8a66b" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#e8a66b" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="roof-trapdoor-beam" x1="0%" y1="100%" x2="80%" y2="0%">
            <stop offset="0%" stopColor="#ffb85c" stopOpacity="0.48" />
            <stop offset="100%" stopColor="#ffb85c" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="roof-slate-walk" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#3c4352" />
            <stop offset="45%" stopColor="#313745" />
            <stop offset="100%" stopColor="#242934" />
          </linearGradient>
          <linearGradient id="roof-brick-grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#6b3b34" />
            <stop offset="55%" stopColor="#5a302b" />
            <stop offset="100%" stopColor="#42221e" />
          </linearGradient>
        </defs>

        {/* Evening London sky + soft cloud bands */}
        <rect x={0} y={0} width={1280} height={415} fill="url(#roof-twilight-sky)" />
        <ellipse cx={580} cy={355} rx={540} ry={120} fill="url(#roof-horizon-glow)" />
        <path
          d="M 0,138 Q 180,118 350,145 Q 520,165 720,132 Q 940,108 1280,142 L 1280,220 L 0,220 Z"
          fill="rgba(22, 28, 48, 0.42)"
        />
        <path
          d="M 0,218 Q 280,192 520,216 Q 790,236 1050,204 Q 1180,192 1280,210 L 1280,295 L 0,295 Z"
          fill="rgba(34, 42, 66, 0.48)"
        />

        {/* Faint early evening stars */}
        {[
          { cx: 185, cy: 64 },
          { cx: 412, cy: 48 },
          { cx: 695, cy: 58 },
          { cx: 1094, cy: 66 },
          { cx: 1185, cy: 98 },
        ].map((st, idx) => (
          <circle
            key={`roof_star_${idx}`}
            cx={st.cx}
            cy={st.cy}
            r={1.7}
            fill="#eef3ff"
            className="lamp-warm-glow"
            style={{ animationDelay: `${idx * 0.4}s` }}
          />
        ))}

        {/* Distant Chalk Farm / Camden terraced gables & chimney pot silhouettes */}
        <path
          d="M 0,382 L 0,308 L 54,282 L 114,308 L 114,292 L 176,268 L 238,292 L 238,312 L 325,312 L 325,278 L 412,256 L 498,278 L 498,318 L 620,318 L 620,288 L 710,264 L 796,288 L 796,315 L 1060,315 L 1060,278 L 1140,254 L 1222,278 L 1222,302 L 1280,294 L 1280,382 Z"
          fill="#202738"
          stroke={INK}
          strokeWidth={2}
        />
        {/* Warm tiny attic/streetlights in distance */}
        {[82, 168, 396, 444, 672, 742, 1118, 1170].map((wx, i) => (
          <rect
            key={`win_${i}`}
            x={wx}
            y={316 + (i % 2) * 14}
            width={11}
            height={16}
            rx={1.5}
            fill={i % 3 === 0 ? '#f6be68' : '#7b8db3'}
            opacity={i % 3 === 0 ? 0.72 : 0.42}
          />
        ))}

        {/* Back roof parapet wall & wet slate roof slope */}
        <path
          d="M 0,382 L 1280,382 L 1280,446 L 0,446 Z"
          fill="#323947"
          stroke={INK}
          strokeWidth={2.4}
        />
        {[60, 140, 220, 300, 380, 460, 540, 620, 700, 780, 1080, 1160, 1230].map((sx) => (
          <line key={`sl_${sx}`} x1={sx} y1={382} x2={sx - 18} y2={446} stroke={INK} strokeWidth={1.6} opacity={0.7} />
        ))}
        <line x1={0} y1={414} x2={1280} y2={414} stroke={INK} strokeWidth={1.7} opacity={0.55} />

        {/* Walkable lead gutter & flat Victorian roof terrace foreground */}
        <rect x={0} y={446} width={1280} height={176} fill="url(#roof-slate-walk)" />
        <line x1={0} y1={446} x2={1280} y2={446} stroke={INK} strokeWidth={2.8} />
        <line x1={0} y1={454} x2={1280} y2={454} stroke="rgba(164, 188, 222, 0.35)" strokeWidth={2} />
        {/* Perspective terrace slab & lead seam ink lines */}
        {[120, 290, 465, 640, 825, 1015, 1190].map((fx, i) => (
          <line
            key={`seam_${i}`}
            x1={fx}
            y1={446}
            x2={fx + (fx - 640) * 0.24}
            y2={620}
            stroke="rgba(14, 16, 24, 0.48)"
            strokeWidth={2}
          />
        ))}
        {[492, 542, 594].map((fy) => (
          <line key={`row_${fy}`} x1={0} y1={fy} x2={1280} y2={fy} stroke="rgba(14, 16, 24, 0.3)" strokeWidth={1.6} />
        ))}
        {/* Rainwater puddle shimmer on wet lead terrace */}
        <ellipse cx={545} cy={538} rx={96} ry={16} fill="rgba(122, 152, 206, 0.22)" />
        <ellipse cx={545} cy={538} rx={36} ry={7} fill="none" stroke="rgba(205, 226, 255, 0.4)" strokeWidth={1.3} className="puddle-ripple" />

        {/* Low brick & iron roof rail ridge along back edge */}
        <rect x={0} y={422} width={1280} height={24} fill="#463332" stroke={INK} strokeWidth={2.2} />

        {/* Left Attic Trapdoor / Skylight Hatch opening down into warm attic light */}
        <g>
          <polygon points="86,448 228,448 242,402 98,402" fill="#2c1d18" stroke={INK} strokeWidth={2.4} />
          <polygon points="94,444 218,444 228,408 104,408" fill="#ffb85c" opacity={0.42} />
          <polygon points="86,448 228,448 310,330 140,330" fill="url(#roof-trapdoor-beam)" />
          {/* Propped wooden hatch cover */}
          <path d="M 86,404 L 68,312 L 208,302 L 228,404 Z" fill="#5e3e2d" stroke={INK} strokeWidth={2.6} strokeLinejoin="round" />
          <path d="M 96,396 L 82,318 L 194,310 L 214,396 Z" fill="#462d21" stroke={INK} strokeWidth={1.7} />
        </g>

        {/* Right Red-Brick Chimney Stack + Terracotta Pots + Wonky TV Aerial */}
        <g>
          {/* Wonky galvanized TV aerial & dipole crossbars */}
          <line x1={942} y1={108} x2={934} y2={240} stroke="#b6c6de" strokeWidth={3.4} strokeLinecap="round" />
          <line x1={942} y1={108} x2={934} y2={240} stroke={INK} strokeWidth={1.1} />
          <line x1={892} y1={134} x2={992} y2={122} stroke="#cbd8eb" strokeWidth={2.8} strokeLinecap="round" />
          <line x1={904} y1={116} x2={902} y2={148} stroke="#cbd8eb" strokeWidth={2.4} strokeLinecap="round" />
          <line x1={978} y1={108} x2={980} y2={138} stroke="#cbd8eb" strokeWidth={2.4} strokeLinecap="round" />
          <circle ref={beaconRef} cx={942} cy={104} r={4.2} fill="#ff4d5a" />

          {/* Rising chimney smoke wisps */}
          <circle ref={smoke1Ref} cx={920} cy={165} r={12} fill="rgba(216, 226, 246, 0.24)" />
          <circle ref={smoke2Ref} cx={936} cy={132} r={16} fill="rgba(216, 226, 246, 0.2)" />
          <circle ref={smoke3Ref} cx={956} cy={104} r={22} fill="rgba(216, 226, 246, 0.14)" />

          {/* Terracotta chimney pots */}
          <path d="M 884,242 L 889,186 L 916,186 L 921,242 Z" fill="#8f4938" stroke={INK} strokeWidth={2.2} />
          <ellipse cx={902.5} cy={186} rx={13.5} ry={4} fill="#5c2d22" stroke={INK} strokeWidth={1.8} />
          <path d="M 956,242 L 961,186 L 988,186 L 993,242 Z" fill="#8f4938" stroke={INK} strokeWidth={2.2} />
          <ellipse cx={974.5} cy={186} rx={13.5} ry={4} fill="#5c2d22" stroke={INK} strokeWidth={1.8} />

          {/* Main weathered brick chimney breast */}
          <rect x={852} y={240} width={174} height={214} fill="url(#roof-brick-grad)" stroke={INK} strokeWidth={2.8} />
          <rect x={844} y={232} width={190} height={18} rx={2} fill="#4d2c28" stroke={INK} strokeWidth={2.4} />
          {/* Hand-inked brick courses */}
          {[268, 294, 320, 346, 372, 398, 424].map((by, rowIdx) => (
            <g key={`brick_${by}`}>
              <line x1={854} y1={by} x2={1024} y2={by} stroke={INK} strokeWidth={1.4} opacity={0.55} />
              {[0, 1, 2].map((c) => {
                const vx = 886 + c * 46 + (rowIdx % 2) * 20;
                return vx < 1020 ? (
                  <line key={`v_${c}`} x1={vx} y1={by - 26} x2={vx} y2={by} stroke={INK} strokeWidth={1.3} opacity={0.5} />
                ) : null;
              })}
            </g>
          ))}
        </g>

        {/* Fine twilight London drizzle */}
        {[140, 290, 450, 620, 790, 1080, 1210].map((rx, i) => (
          <line
            key={`roof_rain_${i}`}
            x1={rx}
            y1={50 + (i % 3) * 44}
            x2={rx - 7}
            y2={84 + (i % 3) * 44}
            stroke="rgba(196, 224, 255, 0.34)"
            strokeWidth={1.3}
            strokeLinecap="round"
            className="rain-pour"
            style={{ animationDelay: `${i * 0.21}s` }}
          />
        ))}
      </g>
    );
  }

  if (roomId === 'scene_primrose_hill') {
    return (
      <g pointerEvents="none">
        <defs>
          <linearGradient id="primrose-sky-grad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#353458" />
            <stop offset="36%" stopColor="#725c7c" />
            <stop offset="70%" stopColor="#d48a66" />
            <stop offset="100%" stopColor="#f6cc86" />
          </linearGradient>
          <radialGradient id="primrose-sun-halo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fff4c4" stopOpacity="0.88" />
            <stop offset="32%" stopColor="#ffd17a" stopOpacity="0.46" />
            <stop offset="100%" stopColor="#f0955a" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="primrose-grass-hill" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#586944" />
            <stop offset="45%" stopColor="#465637" />
            <stop offset="100%" stopColor="#323d29" />
          </linearGradient>
          <linearGradient id="primrose-gravel-path" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#857864" />
            <stop offset="100%" stopColor="#6b604e" />
          </linearGradient>
        </defs>

        {/* Warm golden September 1997 dawn sky & clouds */}
        <rect x={0} y={0} width={1280} height={390} fill="url(#primrose-sky-grad)" />
        <ellipse cx={720} cy={325} rx={240} ry={175} fill="url(#primrose-sun-halo)" className="lamp-warm-glow" />
        <circle cx={720} cy={325} r={34} fill="#fff4cc" opacity={0.85} />
        <path
          d="M 80,145 Q 240,122 410,148 Q 560,166 740,136 Q 940,115 1190,142"
          fill="none"
          stroke="rgba(255, 222, 184, 0.36)"
          strokeWidth={18}
          strokeLinecap="round"
        />

        {/* Animated dawn birds gliding smoothly over Regent's Park */}
        {[bird1Ref, bird2Ref, bird3Ref].map((ref, idx) => (
          <g key={`bird_${idx}`} ref={ref}>
            <path
              d="M -11,-2 Q -5,-5 0,0 Q 5,-5 11,-2"
              fill="none"
              stroke="#2d2638"
              strokeWidth={2.0}
              strokeLinecap="round"
            />
          </g>
        ))}

        {/* Distant ink-outlined London skyline: BT Tower, St Paul's dome & Camden rooftops in sunrise mist */}
        <path
          d="M 0,382 L 0,348 L 85,348 L 85,326 L 146,326 L 146,352 L 265,352 L 265,286 L 281,286 L 281,244 L 291,244 L 291,286 L 306,286 L 306,348 L 470,348 L 470,334 L 545,334 Q 584,284 624,334 L 640,334 L 640,352 L 845,352 L 845,316 L 892,316 L 892,344 L 1030,344 L 1030,312 L 1074,312 L 1074,344 L 1280,338 L 1280,382 Z"
          fill="rgba(76, 62, 82, 0.62)"
          stroke="rgba(34, 28, 44, 0.55)"
          strokeWidth={1.6}
        />

        {/* Drifting morning mist bands over Regent's Park basin */}
        <ellipse cx={360} cy={356} rx={290} ry={22} fill="rgba(255, 232, 198, 0.28)" className="dawn-mist-drift" />
        <ellipse cx={890} cy={362} rx={320} ry={24} fill="rgba(255, 224, 186, 0.24)" className="dawn-mist-drift" />

        {/* Layered Regent's Park treetops along hill brow */}
        <path
          d="M 0,412 Q 54,366 122,388 Q 186,358 260,392 Q 338,370 412,398 Q 492,374 568,402 Q 664,376 742,400 Q 828,364 908,392 Q 992,360 1076,390 Q 1168,366 1280,398 L 1280,446 L 0,446 Z"
          fill="#4a583a"
          stroke={INK}
          strokeWidth={2.2}
        />

        {/* Grass hill terrace & warm morning gravel crest path */}
        <rect x={0} y={432} width={1280} height={190} fill="url(#primrose-grass-hill)" />
        <path
          d="M 0,478 Q 640,462 1280,482 L 1280,612 Q 640,602 0,612 Z"
          fill="url(#primrose-gravel-path)"
          stroke={INK}
          strokeWidth={2.1}
        />
        {/* Golden sunrise rim highlight along path border */}
        <path d="M 0,482 Q 640,466 1280,486" fill="none" stroke="rgba(255, 226, 162, 0.36)" strokeWidth={3} />

        {/* Weathered oak & wrought-iron Primrose Hill park bench (x=540..740, cleanly above walk path) */}
        <g>
          {/* Ground contact shadow */}
          <ellipse cx={640} cy={468} rx={104} ry={11} fill="rgba(22, 24, 18, 0.42)" />
          {/* Cast-iron bench legs */}
          <path d="M 556,422 L 550,468 M 724,422 L 730,468" stroke={INK} strokeWidth={5.5} strokeLinecap="round" />
          <path d="M 556,422 L 550,468 M 724,422 L 730,468" stroke="#363842" strokeWidth={2.8} strokeLinecap="round" />
          {/* Oak backrest slats */}
          {[386, 400, 414].map((by, idx) => (
            <rect
              key={`slat_${idx}`}
              x={544}
              y={by}
              width={192}
              height={10}
              rx={2}
              fill="#7c573c"
              stroke={INK}
              strokeWidth={2.0}
            />
          ))}
          {/* Oak seat slab & wrought-iron armrests */}
          <rect x={538} y={430} width={204} height={13} rx={3} fill="#8c6344" stroke={INK} strokeWidth={2.2} />
          <path d="M 544,412 Q 536,412 538,434 M 736,412 Q 744,412 742,434" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
        </g>

        {/* Soft swaying foreground dew-lit grass tufts */}
        {[92, 248, 418, 862, 1034, 1188].map((gx, i) => (
          <path
            key={`tuft_${i}`}
            d={`M ${gx},614 Q ${gx - 6},594 ${gx - 10},588 M ${gx},614 Q ${gx + 2},592 ${gx + 4},584 M ${gx},614 Q ${gx + 8},596 ${gx + 13},592`}
            fill="none"
            stroke="#596e40"
            strokeWidth={2.2}
            strokeLinecap="round"
            className="sprite-gesture"
            style={{ animationDelay: `${i * 0.35}s` }}
          />
        ))}
      </g>
    );
  }

  return null;
};
