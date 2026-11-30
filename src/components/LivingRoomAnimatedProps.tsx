import React, { useEffect, useState } from 'react';
import { CharacterId } from '../core/greybox/greyboxLogic';
import { SupportedLocale } from '../core/persistence/settingsManager';

interface LivingRoomAnimatedProps {
  locale: SupportedLocale;
  activeCharId: CharacterId;
  onTvChannelChange?: (statusText: string) => void;
  onHoverLabel?: (label: string | null) => void;
}

type TvSignalModeId = 'snow_weak' | 'snow_vhs_roll' | 'snow_ghost_totp';

const TV_SIGNALS: {
  id: TvSignalModeId;
  labelEs: string;
  labelEn: string;
  commentByCharEs: Partial<Record<CharacterId, string>>;
  commentByCharEn: Partial<Record<CharacterId, string>>;
}[] = [
  {
    id: 'snow_weak',
    labelEs: 'Antena suelta · Nieve de medianoche',
    labelEn: 'Loose aerial · Late-night static',
    commentByCharEs: {
      character_test_a:
        'Jude golpea la tele: "Sin antena decente nos perdemos el especial de Blur vs. Oasis en BBC News."',
      character_test_b:
        'Pippa ajusta el dial: "Esa lluvia gris en la tele tiene la misma textura que mi carrete Ilford HP5."',
      character_test_c:
        'Declan mueve las orejas de conejo: "En Dublín al menos agarrábamos Channel 4 con papel aluminio."',
      character_test_d:
        'Harriet frunce el ceño: "Si la BBC pronuncia mal nuestro nombre otra vez, les mando una carta al director."',
      character_test_e:
        'Gaz sube apenas el volumen de la estática: "Escuchá ese zumbido en 50 hercios... afina casi igual que mi Telecaster."',
      character_test_f:
        'Cleo inclina la cabeza: "Esa nieve blanca y negra es mucho más honesta que la mitad de los videoclips de este verano."',
    },
    commentByCharEn: {
      character_test_a:
        'Jude taps the casing: "Without proper reception we’ll miss the Blur vs. Oasis item on BBC News."',
      character_test_b:
        'Pippa squints at the static: "That CRT grain has the exact same texture as my pushed Ilford HP5 film."',
      character_test_c:
        'Declan tweaks the rabbit ears: "Back in Dublin we at least fixed Channel 4 with tin foil."',
      character_test_d:
        'Harriet folds her arms: "If BBC News gets our band name wrong again, I’m ringing the desk myself."',
      character_test_e:
        'Gaz listens to the 50-cycle hum: "Funny, that mains buzz sits right in the sweet spot of my Telecaster."',
      character_test_f:
        'Cleo tilts her head: "Pure white-noise grain has more soul than half the shiny pop videos on telly this summer."',
    },
  },
  {
    id: 'snow_vhs_roll',
    labelEs: 'Interferencia VHS · Banda de arrastre',
    labelEn: 'VHS interference · Rolling tracking bar',
    commentByCharEs: {
      character_test_a:
        'Jude mira la barra de arrastre: "Alguien dejó el vídeo pausado encima de una cinta vieja de Glastonbury."',
      character_test_b:
        'Pippa sonríe: "Son las tomas sin editar del concierto de julio... antes de que todo se torciera."',
      character_test_c:
        'Declan señala el led del VHS: "El cabezal necesita limpieza, como medio piso de Chalcot Road."',
      character_test_d:
        'Harriet ajusta el tracking: "Cuidado con grabar encima de la cinta de prensa, que Simon nos la dejó etiquetada al revés."',
      character_test_e:
        'Gaz señala el suelo junto al vídeo: "Creo que en esa E-180 grabamos nuestra primera prueba en el sótano."',
      character_test_f:
        'Cleo sonríe ante las franjas analógicas: "La distorsión de banda queda increíble si la fotografiás directo del tubo."',
    },
    commentByCharEn: {
      character_test_a:
        'Jude watches the tracking roll: "Someone left a chewed Glastonbury VHS cued up underneath."',
      character_test_b:
        'Pippa smiles faintly: "Unedited July gig footage... right before everything went sideways."',
      character_test_c:
        'Declan eyes the VCR beneath: "Heads need cleaning, much like half of Chalcot Road."',
      character_test_d:
        'Harriet nudges the tracking dial: "Don’t wipe the press reel—Simon mislabelled half our tapes."',
      character_test_e:
        'Gaz points by the VCR: "Pretty sure that E-180 still holds our very first basement rehearsal."',
      character_test_f:
        'Cleo admires the analogue bars: "Photographing CRT scanlines off the glass beats glossy sleeve art any day."',
    },
  },
  {
    id: 'snow_ghost_totp',
    labelEs: 'Señal fantasma · Eco de Top of the Pops 95',
    labelEn: 'Ghost signal · Top of the Pops 95 bleed',
    commentByCharEs: {
      character_test_a:
        'Entre la estática se distinguen flashes de Top of the Pops. Jude: "Pura histeria prefabricada... y aun así quiero estar ahí."',
      character_test_b:
        'Entre la nieve titilan focos de BBC1. Pippa: "La prensa ya eligió bando; nosotros solo queremos recuperar nuestra cinta."',
      character_test_c:
        'La estática deja pasar un bajo distante de agosto del 95. Declan: "Si bajamos al sótano hoy, igual sonamos mejor que la mitad de esa lista."',
      character_test_d:
        'Un presentador asoma entre interferencias. Harriet: "Si tocáramos ahí algún día, me niego a hacer playback como nos pidieron en el ensayo."',
      character_test_e:
        'Un riff saturado cruza la lluvia de la pantalla. Gaz: "Qué envidia sana esos equipos de luces... aunque prefiero nuestro Marshall del sótano."',
      character_test_f:
        'Focos rosas y azules bailan bajo la nieve. Cleo: "Todo el país mirando el mismo jueves por la noche mientras Bristol y Camden siguen a lo suyo."',
    },
    commentByCharEn: {
      character_test_a:
        'Faint Top of the Pops strobes bleed through the snow. Jude: "Pure chart hype... and yet I still want in."',
      character_test_b:
        'Faint BBC1 stage beams flicker under static. Pippa: "The press already picked sides; we just need our master tape."',
      character_test_c:
        'Distant August ’95 bass hums through the static. Declan: "Get into that basement tonight and we’ll top half that chart."',
      character_test_d:
        'A studio presenter flickers through snow. Harriet: "If we ever land TOTP, I refuse to mime over a backing track."',
      character_test_e:
        'Overdriven guitars hiss through static. Gaz: "Nice studio rigs, though I still back our scuffed cellar Marshall."',
      character_test_f:
        'Neon studio spots bleed beneath snow. Cleo: "The whole country watching Thursday telly while Bristol and Camden burn the midnight lamp."',
    },
  },
];

// Exact curved barrel CRT screen silhouette matching living_1995_cartoon_ink (1280x620 stage)
const CRT_GLASS_PATH =
  'M 780,221 Q 818,217 855,224 Q 859,261 856,299 Q 818,296 780,288 Q 777,254 780,221 Z';

const SNOW_SPECKS = [
  { x: 10, y: 12, w: 6, h: 2 },
  { x: 34, y: 18, w: 8, h: 1.8 },
  { x: 58, y: 9, w: 5, h: 2 },
  { x: 22, y: 31, w: 9, h: 1.6 },
  { x: 48, y: 27, w: 7, h: 2 },
  { x: 67, y: 36, w: 6, h: 1.8 },
  { x: 14, y: 49, w: 10, h: 1.8 },
  { x: 40, y: 54, w: 7, h: 2 },
  { x: 62, y: 45, w: 8, h: 1.7 },
  { x: 27, y: 63, w: 9, h: 2 },
  { x: 52, y: 67, w: 6, h: 1.8 },
  { x: 12, y: 21, w: 4, h: 1.6 },
  { x: 44, y: 41, w: 11, h: 1.8 },
  { x: 68, y: 58, w: 7, h: 2 },
];

export const LivingRoomAnimatedProps: React.FC<LivingRoomAnimatedProps> = ({
  locale,
  activeCharId,
  onTvChannelChange,
  onHoverLabel,
}) => {
  const [signalIdx, setSignalIdx] = useState(0);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setTick((t) => (t + 1) % 120);
    }, 95);
    return () => window.clearInterval(id);
  }, []);

  const signal = TV_SIGNALS[signalIdx];
  const rollBarY = (tick * 2.4) % 86;
  const scanOffset = (tick * 1.4) % 5;
  const shimmerOpacity = 0.08 + ((tick % 5) * 0.025);

  const handleCycleSignal = (e: React.MouseEvent) => {
    e.stopPropagation();
    const nextIdx = (signalIdx + 1) % TV_SIGNALS.length;
    setSignalIdx(nextIdx);
    const next = TV_SIGNALS[nextIdx];
    const comment =
      locale === 'en'
        ? next.commentByCharEn[activeCharId] ?? next.labelEn
        : next.commentByCharEs[activeCharId] ?? next.labelEs;
    onTvChannelChange?.(comment);
  };

  return (
    <g>
      <defs>
        {/* Strict dual-pane clip inside the wooden Georgian window sash */}
        <clipPath id="living-95-rain-window">
          <rect x={748} y={90} width={54} height={50} />
          <rect x={748} y={154} width={54} height={60} />
        </clipPath>
        <clipPath id="living-95-crt-screen">
          <path d={CRT_GLASS_PATH} />
        </clipPath>
        <radialGradient id="living-95-crt-spill" cx="50%" cy="40%" r="60%">
          <stop
            offset="0%"
            stopColor={signal.id === 'snow_ghost_totp' ? '#9ed8ff' : '#c6daff'}
            stopOpacity="0.34"
          />
          <stop offset="100%" stopColor="#141824" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Animated rain streaks strictly inside both Georgian sash window panes */}
      <g clipPath="url(#living-95-rain-window)" pointerEvents="none">
        {[
          { x: 753, y: 95, delay: '0s' },
          { x: 764, y: 108, delay: '0.32s' },
          { x: 776, y: 97, delay: '0.61s' },
          { x: 787, y: 112, delay: '0.18s' },
          { x: 798, y: 102, delay: '0.49s' },
          { x: 756, y: 162, delay: '0.47s' },
          { x: 768, y: 174, delay: '0.12s' },
          { x: 781, y: 160, delay: '0.73s' },
          { x: 794, y: 168, delay: '0.26s' },
        ].map((drop, i) => (
          <line
            key={`rain_${i}`}
            x1={drop.x}
            y1={drop.y}
            x2={drop.x - 3.5}
            y2={drop.y + 17}
            stroke="rgba(196, 228, 255, 0.64)"
            strokeWidth={1.35}
            strokeLinecap="round"
            className="rain-streak"
            style={{ animationDelay: drop.delay }}
          />
        ))}
      </g>

      {/* Ambient TV phosphor glow spill onto wood stand */}
      <ellipse
        cx={818}
        cy={338}
        rx={82}
        ry={36}
        fill="url(#living-95-crt-spill)"
        className="crt-glow-pulse"
        pointerEvents="none"
      />

      {/* Live animated overlay preserving the original drawn CRT snow texture */}
      <g
        onClick={handleCycleSignal}
        onMouseEnter={() =>
          onHoverLabel?.(
            locale === 'en'
              ? `TV Static (${signal.labelEn})`
              : `Televisor CRT (${signal.labelEs})`,
          )
        }
        onMouseLeave={() => onHoverLabel?.(null)}
        style={{ cursor: 'pointer' }}
      >
        <g clipPath="url(#living-95-crt-screen)">
          <g transform="translate(777, 217) skewY(5.2)">
            {/* Subtle phosphor brightness flicker over original painted snow */}
            <rect
              x={0}
              y={0}
              width={86}
              height={86}
              fill={`rgba(182, 216, 255, ${shimmerOpacity.toFixed(3)})`}
              pointerEvents="none"
            />

            {/* Optional subtle ghost tint when tuning Top of the Pops bleed */}
            {signal.id === 'snow_ghost_totp' && (
              <g pointerEvents="none">
                <polygon
                  points={`${36 + Math.sin(tick * 0.35) * 14},0 ${16 + Math.sin(tick * 0.35) * 14},82 ${56 + Math.sin(tick * 0.35) * 14},82`}
                  fill="rgba(96, 210, 255, 0.16)"
                />
                <rect x={0} y={5} width={86} height={8} fill="rgba(220, 62, 102, 0.22)" />
              </g>
            )}

            {/* Animated flickering CRT snow grain & static streaks */}
            {SNOW_SPECKS.map((s, idx) => {
              const jx = ((tick * (idx + 3) * 11) % 74);
              const jy = ((s.y + tick * 7 + idx * 13) % 74);
              const isDark = (tick + idx) % 3 === 0;
              return (
                <rect
                  key={`snow_${idx}`}
                  x={jx}
                  y={jy}
                  width={s.w}
                  height={s.h}
                  fill={isDark ? 'rgba(18, 24, 38, 0.38)' : 'rgba(235, 246, 255, 0.56)'}
                  pointerEvents="none"
                />
              );
            })}

            {/* Moving horizontal VHS / antenna interference bar */}
            <rect
              x={-2}
              y={rollBarY - 6}
              width={88}
              height={signal.id === 'snow_vhs_roll' ? 11 : 6}
              fill={
                signal.id === 'snow_vhs_roll'
                  ? 'rgba(220, 238, 255, 0.34)'
                  : 'rgba(210, 232, 255, 0.2)'
              }
              pointerEvents="none"
            />
            <rect
              x={-2}
              y={(rollBarY + 34) % 86}
              width={88}
              height={2.5}
              fill="rgba(12, 16, 28, 0.36)"
              pointerEvents="none"
            />

            {/* Perspective-matched drifting CRT raster scanlines */}
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15].map((row) => (
              <line
                key={`scan_${row}`}
                x1={-2}
                y1={row * 5 + scanOffset}
                x2={88}
                y2={row * 5 + scanOffset}
                stroke="rgba(10, 14, 24, 0.24)"
                strokeWidth={1}
                pointerEvents="none"
              />
            ))}
          </g>

          {/* Subtle curved glass sheen */}
          <polygon
            points="780,221 810,223 787,264 778,256"
            fill="rgba(255, 255, 255, 0.1)"
            pointerEvents="none"
          />
          <path
            d={CRT_GLASS_PATH}
            fill="none"
            stroke="rgba(10, 12, 18, 0.45)"
            strokeWidth={2.5}
            pointerEvents="none"
          />
        </g>
      </g>

      {/* Blinking red answerphone LED */}
      <circle
        cx={1013}
        cy={229}
        r={3.0}
        fill="#ff2b3d"
        className="answerphone-led-blink"
        pointerEvents="none"
      />
      <circle
        cx={1013}
        cy={229}
        r={8.0}
        fill="rgba(255, 42, 60, 0.28)"
        className="answerphone-led-blink"
        pointerEvents="none"
      />
    </g>
  );
};
