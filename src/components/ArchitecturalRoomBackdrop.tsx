import React from 'react';
import { CampaignActIndex } from '../core/campaign/fullMovieCampaign';
import { MovieRoomId } from '../core/creative/movieScriptBlueprint';
import { RoomDefinition } from '../core/greybox/greyboxLogic';
import { SupportedLocale } from '../core/persistence/settingsManager';

interface ArchitecturalRoomBackdropProps {
  roomId: MovieRoomId;
  currentAct: CampaignActIndex;
  locale: SupportedLocale;
  colors: RoomDefinition['colors'];
  walkArea: { x: number; y: number; width: number; height: number };
}

export const ArchitecturalRoomBackdrop: React.FC<ArchitecturalRoomBackdropProps> = ({
  roomId,
  currentAct,
  locale,
  colors,
  walkArea,
}) => {
  return (
    <g pointerEvents="none">
      {/* Upper painted wall & expressive ink wainscoting */}
      <rect x={0} y={0} width={1280} height={436} fill={colors.background} />
      <rect x={0} y={348} width={1280} height={88} fill={colors.accentPanel} opacity={0.42} />
      <line x1={0} y1={348} x2={1280} y2={348} stroke="rgba(16, 18, 26, 0.72)" strokeWidth={3} />
      <rect x={0} y={422} width={1280} height={22} fill={colors.backWallBand} />

      {/* Floor plane & walkable floorboard/pavement texture */}
      <rect x={0} y={442} width={1280} height={180} fill={colors.floor} />
      <rect
        x={walkArea.x}
        y={walkArea.y}
        width={walkArea.width}
        height={walkArea.height}
        fill={colors.walkArea}
        rx={4}
        opacity={0.78}
      />
      {[478, 514, 550, 586].map((fy) => (
        <line
          key={`fl_${fy}`}
          x1={0}
          y1={fy}
          x2={1280}
          y2={fy}
          stroke="rgba(14, 16, 24, 0.22)"
          strokeWidth={1.5}
        />
      ))}

      {/* Room-specific expressive ink architecture & living ambience */}
      {roomId === 'scene_house_empty_2024' && (
        <g>
          {/* Rainy 2024 sash window & Oasis radio silhouette */}
          <rect
            x={230}
            y={128}
            width={230}
            height={176}
            fill="rgb(24, 30, 42)"
            stroke="rgb(92, 108, 134)"
            strokeWidth={3}
          />
          <line x1={345} y1={128} x2={345} y2={304} stroke="rgb(72, 84, 106)" strokeWidth={3} />
          <line x1={230} y1={216} x2={460} y2={216} stroke="rgb(72, 84, 106)" strokeWidth={3} />
          <text x={345} y={182} textAnchor="middle" fill="#a8d8ff" fontSize={14} fontWeight={700}>
            OASIS LIVE &apos;25
          </text>
          <text x={345} y={248} textAnchor="middle" fill="#7da4c4" fontSize={11}>
            {locale === 'en' ? 'TUE 27 AUG 2024 · BBC NEWS' : 'MARTES 27 AGO 2024 · BBC NEWS'}
          </text>
          {/* Removal crates */}
          <rect
            x={760}
            y={332}
            width={175}
            height={112}
            fill="rgb(104, 82, 56)"
            stroke="rgb(24, 20, 16)"
            strokeWidth={2.5}
          />
          <rect x={776} y={272} width={118} height={60} fill="rgb(118, 94, 64)" stroke="rgb(24, 20, 16)" strokeWidth={2} />
          <text x={847} y={392} textAnchor="middle" fill="#f5deb3" fontSize={12} fontWeight={700}>
            {currentAct === 4
              ? locale === 'en'
                ? 'PORTABLE TURNTABLE'
                : 'TOCADISCOS PORTÁTIL'
              : locale === 'en'
                ? "'97 REMOVAL CRATES"
                : "CAJAS MUDANZA '97"}
          </text>
        </g>
      )}

      {roomId === 'scene_house_porch' && (
        <g>
          <rect x={140} y={140} width={220} height={220} fill="rgb(32, 54, 48)" stroke="rgb(108, 152, 134)" strokeWidth={2} />
          <text x={250} y={175} textAnchor="middle" fill="#d9f2df" fontSize={13} fontWeight={700}>
            PATEL NEWSAGENTS
          </text>
          <rect x={580} y={130} width={240} height={250} fill="rgb(58, 38, 38)" stroke="rgb(138, 96, 86)" strokeWidth={2} />
          <text x={700} y={210} textAnchor="middle" fill="#f0c8ba" fontSize={13} fontWeight={700}>
            42 CHALCOT ROAD
          </text>
        </g>
      )}

      {roomId === 'scene_house_living' && (
        <g>
          <rect x={220} y={145} width={150} height={145} fill="rgb(46, 62, 82)" stroke="rgb(122, 148, 182)" strokeWidth={2} />
          <text x={295} y={208} textAnchor="middle" fill="#c9e0ff" fontSize={12} fontWeight={700}>
            {currentAct === 1 ? 'PARKLIFE' : locale === 'en' ? 'HIGH FIDELITY' : 'ALTA FIDELIDAD'}
          </text>
          <rect x={755} y={215} width={170} height={115} rx={6} fill="rgb(28, 30, 36)" stroke="rgb(108, 108, 124)" strokeWidth={2} />
          <text x={840} y={268} textAnchor="middle" fill="#ffd999" fontSize={12} fontWeight={700}>
            {currentAct === 1 ? (locale === 'en' ? "SIMON'S TOP 5" : 'TOP 5 DE SIMON') : 'BLUR VS. OASIS'}
          </text>
        </g>
      )}

      {roomId === 'scene_house_kitchen' && (
        <g>
          <rect x={280} y={140} width={290} height={160} fill={colors.accentPanel} stroke="rgb(104, 122, 112)" strokeWidth={2} />
          <text x={425} y={212} textAnchor="middle" fill="#cde6d8" fontSize={13} fontWeight={700}>
            FEVER PITCH · ARSENAL
          </text>
        </g>
      )}

      {roomId === 'scene_house_studio' && (
        <g>
          {/* Acoustic egg-carton wall & Tascam 4-track console */}
          <rect x={260} y={115} width={760} height={195} fill="rgb(22, 26, 42)" stroke="rgb(98, 114, 164)" strokeWidth={3} />
          <text x={640} y={185} textAnchor="middle" fill="#cad8ff" fontSize={15} fontWeight={700}>
            {locale === 'en'
              ? 'CELLAR TASCAM 4-TRACK · PORTASTUDIO CASSETTE'
              : 'SÓTANO TASCAM 4 PISTAS · CASSETTE PORTASTUDIO'}
          </text>
          <text x={640} y={212} textAnchor="middle" fill="#90a2d4" fontSize={11.5}>
            {currentAct === 3
              ? locale === 'en'
                ? 'Gear packed in crates · OK Computer & The Beach (1997)'
                : 'Equipos embalados · OK Computer & The Beach (1997)'
              : locale === 'en'
                ? 'Egg-box baffling · Camden Demo August 1995'
                : 'Hueveras acústicas · Demo Camden Agosto 1995'}
          </text>
          {/* Console desk */}
          <rect x={430} y={356} width={410} height={92} fill="rgb(44, 48, 68)" stroke="rgb(16, 18, 26)" strokeWidth={2.5} />
          <circle cx={495} cy={386} r={10} fill="#e84a5f" className="answerphone-led-blink" />
          <rect x={540} y={372} width={180} height={26} fill="rgb(22, 24, 34)" stroke="rgb(112, 128, 178)" strokeWidth={1.5} />
        </g>
      )}

      {roomId === 'scene_house_attic' && (
        <g>
          {/* Glowing red darkroom safelight, hanging film negatives & chemical tray shimmer */}
          <polygon points="0,0 1280,0 1280,96 0,96" fill="rgb(24, 16, 26)" />
          <circle cx={450} cy={125} r={88} fill="rgba(255, 56, 82, 0.24)" className="safelight-pulse" />
          <circle cx={450} cy={125} r={14} fill="#ff3b56" className="safelight-pulse" />
          {/* Clothesline & gently swaying Ilford negative strips */}
          <path d="M 150,96 Q 640,122 1130,96" fill="none" stroke="rgba(210, 140, 164, 0.45)" strokeWidth={1.6} />
          {[220, 278, 860, 920].map((nx, i) => (
            <g
              key={`neg_${i}`}
              transform={`translate(${nx}, 105)`}
              className="sprite-gesture"
              style={{ animationDelay: `${i * 0.28}s` }}
            >
              <rect x={-10} y={0} width={20} height={66} rx={1.5} fill="rgba(34, 20, 32, 0.9)" stroke="#cf7896" strokeWidth={1.2} />
              <rect x={-6} y={7} width={12} height={14} fill="rgba(255, 168, 190, 0.22)" />
              <rect x={-6} y={26} width={12} height={14} fill="rgba(255, 168, 190, 0.22)" />
              <rect x={-6} y={45} width={12} height={14} fill="rgba(255, 168, 190, 0.22)" />
            </g>
          ))}
          <rect x={315} y={148} width={650} height={152} fill="rgb(52, 26, 44)" stroke="rgb(196, 102, 134)" strokeWidth={2.5} />
          <text x={640} y={212} textAnchor="middle" fill="#ffc4d6" fontSize={14} fontWeight={700}>
            {currentAct === 2
              ? locale === 'en'
                ? 'ILFORD DARKROOM (RED SAFELIGHT)'
                : 'CUARTO OSCURO ILFORD (LUZ ROJA)'
              : locale === 'en'
                ? "CLEO'S FANZINES (BRISTOL)"
                : 'FANZINES DE CLEO (BRISTOL)'}
          </text>
          <text x={640} y={236} textAnchor="middle" fill="#cf90a6" fontSize={11.5}>
            {currentAct === 2
              ? locale === 'en'
                ? 'ACTIVE DEVELOPER · OPEN ROOF SKYLIGHT FIRST'
                : 'REVELADOR ACTIVO · VENTILAR CLARABOYA PRIMERO'
              : 'MASSIVE ATTACK · PJ HARVEY · PORTISHEAD'}
          </text>
          {/* Developer tray table + liquid surface shimmer */}
          <rect x={320} y={368} width={250} height={82} fill="rgb(68, 42, 54)" stroke="rgb(22, 16, 22)" strokeWidth={2.5} />
          <rect x={346} y={360} width={66} height={10} rx={2} fill="#ff6680" opacity={0.45} className="safelight-pulse" />
          <rect x={442} y={360} width={66} height={10} rx={2} fill="#ff6680" opacity={0.35} className="safelight-pulse" />
        </g>
      )}

      {roomId === 'scene_house_roof' && (
        <g>
          {/* Night/twilight London sky, distant stars, chimney smoke wisps & drizzle */}
          <rect x={0} y={0} width={1280} height={442} fill="rgb(20, 27, 46)" />
          {[
            { cx: 140, cy: 76 },
            { cx: 295, cy: 52 },
            { cx: 510, cy: 64 },
            { cx: 790, cy: 48 },
            { cx: 1090, cy: 74 },
          ].map((s, idx) => (
            <circle
              key={`star_${idx}`}
              cx={s.cx}
              cy={s.cy}
              r={1.8}
              fill="#e4eeff"
              className="lamp-warm-glow"
              style={{ animationDelay: `${idx * 0.45}s` }}
            />
          ))}
          <rect x={160} y={120} width={960} height={210} fill="rgb(26, 36, 62)" stroke="rgb(84, 104, 148)" strokeWidth={2} />
          <text x={640} y={208} textAnchor="middle" fill="#d0e0ff" fontSize={16} fontWeight={700}>
            {locale === 'en' ? 'CHALK FARM SKYLINE' : 'HORIZONTE DE CHALK FARM'}
          </text>
          <text x={640} y={234} textAnchor="middle" fill="#8ca4d4" fontSize={12}>
            {locale === 'en'
              ? 'Wonky TV aerial · Slate chimney stacks over Camden'
              : 'Antena comunitaria · Chimeneas de pizarra sobre Camden'}
          </text>
          {/* Rising chimney smoke wisps */}
          {[0, 1, 2].map((w) => (
            <circle
              key={`smoke_${w}`}
              cx={872 + w * 14}
              cy={246}
              r={14}
              fill="rgba(210, 224, 248, 0.25)"
              className="smoke-wisp-rise"
              style={{ animationDelay: `${w * 1.35}s` }}
            />
          ))}
          {/* Chimney stack + red aircraft beacon */}
          <rect x={830} y={265} width={190} height={180} fill="rgb(68, 48, 44)" stroke="rgb(20, 18, 22)" strokeWidth={2.5} />
          <line x1={925} y1={130} x2={925} y2={265} stroke="#9fb4d8" strokeWidth={3} />
          <line x1={888} y1={165} x2={962} y2={155} stroke="#9fb4d8" strokeWidth={2.5} />
          <circle cx={925} cy={128} r={3.5} fill="#ff5252" className="answerphone-led-blink" />
        </g>
      )}

      {roomId === 'scene_camden_pub' && (
        <g>
          {/* Warm hanging pub lamp cones + green-baize pool table + jukebox */}
          <ellipse cx={410} cy={385} rx={195} ry={65} fill="rgba(255, 210, 120, 0.14)" className="lamp-warm-glow" />
          <rect x={250} y={136} width={320} height={160} fill="rgb(44, 72, 48)" stroke="rgb(138, 112, 74)" strokeWidth={3} />
          <text x={410} y={214} textAnchor="middle" fill="#d8f5dc" fontSize={14} fontWeight={700}>
            {locale === 'en' ? 'POOL TABLE · THE STAG' : 'MESA DE POOL · THE STAG'}
          </text>
          <rect x={670} y={136} width={310} height={160} fill="rgb(74, 42, 36)" stroke="rgb(172, 116, 86)" strokeWidth={2.5} />
          <text x={825} y={214} textAnchor="middle" fill="#ffd9b3" fontSize={14} fontWeight={700}>
            {currentAct === 3
              ? locale === 'en'
                ? "BARNEY MOSS'S WAKE (1997)"
                : 'VELORIO DE BARNEY MOSS (1997)'
              : currentAct === 2
                ? locale === 'en'
                  ? 'COMMON PEOPLE · JUKEBOX 95'
                  : 'COMMON PEOPLE · ROCKOLA 95'
                : locale === 'en'
                  ? 'SUPERSONIC · JUKEBOX 94'
                  : 'SUPERSONIC · ROCKOLA 94'}
          </text>
          {/* Foreground pool table silhouette */}
          <rect x={250} y={362} width={320} height={90} rx={6} fill="rgb(34, 88, 52)" stroke="rgb(92, 54, 34)" strokeWidth={5} />
        </g>
      )}

      {roomId === 'scene_camden_records' && (
        <g>
          <rect x={210} y={136} width={860} height={170} fill="rgb(34, 31, 24)" stroke="rgb(176, 152, 92)" strokeWidth={2.5} />
          <text x={640} y={205} textAnchor="middle" fill="#ffe6a3" fontSize={15} fontWeight={700}>
            VINYL EXCHANGE · CAMDEN HIGH ST
          </text>
          <text x={640} y={230} textAnchor="middle" fill="#c7b585" fontSize={11.5}>
            {locale === 'en'
              ? 'COUNTRY HOUSE (BLUR) vs ROLL WITH IT (OASIS) · 7" RACKS'
              : 'COUNTRY HOUSE (BLUR) vs ROLL WITH IT (OASIS) · BATEAS 7"'}
          </text>
          {/* Record browser racks */}
          <rect x={230} y={360} width={350} height={90} fill="rgb(74, 58, 42)" stroke="rgb(24, 20, 16)" strokeWidth={2.5} />
          <rect x={246} y={342} width={54} height={24} fill="#ffd98a" />
          <rect x={312} y={342} width={54} height={24} fill="#8cc4ff" />
          <rect x={378} y={342} width={54} height={24} fill="#ff8f8f" />
        </g>
      )}

      {roomId === 'scene_camden_tube' && (
        <g>
          <defs>
            <clipPath id="tube-tunnel-aperture">
              <rect x={0} y={286} width={1280} height={66} />
            </clipPath>
          </defs>
          {/* Passing Northern Line train silhouette clipped strictly inside background tunnel strip */}
          <rect x={0} y={286} width={1280} height={66} fill="rgb(14, 18, 26)" />
          <g clipPath="url(#tube-tunnel-aperture)">
            <g className="tube-train-pass">
              <rect x={0} y={294} width={340} height={50} rx={8} fill="#8a282e" stroke="#181b22" strokeWidth={2} />
              <rect x={24} y={302} width={56} height={22} rx={3} fill="#ffe5a3" opacity={0.85} />
              <rect x={96} y={302} width={56} height={22} rx={3} fill="#ffe5a3" opacity={0.85} />
              <rect x={168} y={302} width={56} height={22} rx={3} fill="#ffe5a3" opacity={0.85} />
              <rect x={240} y={302} width={56} height={22} rx={3} fill="#ffe5a3" opacity={0.85} />
              <circle cx={326} cy={326} r={5} fill="#fff3b0" />
            </g>
          </g>
          {/* Tube tiled station wall & Camden Town roundel + barriers */}
          <circle cx={640} cy={205} r={74} fill="rgb(184, 44, 44)" stroke="#ffffff" strokeWidth={5} />
          <rect x={545} y={187} width={190} height={36} fill="rgb(24, 52, 128)" />
          <text x={640} y={210} textAnchor="middle" fill="#ffffff" fontSize={13} fontWeight={800}>
            CAMDEN TOWN
          </text>
          {/* Ticket barriers */}
          <rect x={525} y={368} width={220} height={82} fill="rgb(78, 86, 96)" stroke="rgb(22, 26, 32)" strokeWidth={2.5} />
          <circle cx={560} cy={386} r={5} fill="#52e078" className="answerphone-led-blink" />
          <circle cx={710} cy={386} r={5} fill="#52e078" className="answerphone-led-blink" />
        </g>
      )}

      {roomId === 'scene_camden_club' && (
        <g>
          {/* Sweeping Underworld concert stage lights & speaker haze */}
          <polygon
            points="320,0 210,360 440,360"
            fill="rgba(196, 98, 255, 0.16)"
            className="club-spot-sweep"
            style={{ transformOrigin: '320px 0px' }}
          />
          <polygon
            points="960,0 840,360 1070,360"
            fill="rgba(98, 198, 255, 0.14)"
            className="club-spot-sweep"
            style={{ transformOrigin: '960px 0px', animationDelay: '1.6s' }}
          />
          <ellipse cx={640} cy={220} rx={360} ry={110} fill="rgba(182, 84, 232, 0.16)" className="lamp-warm-glow" />
          <rect x={220} y={135} width={840} height={175} fill="rgb(28, 18, 36)" stroke="rgb(178, 96, 198)" strokeWidth={2.5} />
          <text x={640} y={205} textAnchor="middle" fill="#f0c4ff" fontSize={15} fontWeight={700}>
            THE UNDERWORLD · CAMDEN BACKSTAGE
          </text>
          <text x={640} y={230} textAnchor="middle" fill="#be8fd1" fontSize={11.5}>
            {locale === 'en'
              ? "TRACEY'S LIST · MICK'S RIG · 240V 3-PHASE BREAKER"
              : 'LISTA DE TRACEY · CONSOLA DE MICK · TABLERO TRIFÁSICO 240V'}
          </text>
          <rect x={350} y={366} width={280} height={82} fill="rgb(44, 34, 54)" stroke="rgb(18, 14, 24)" strokeWidth={2.5} />
          <circle cx={604} cy={388} r={4.5} fill="#ffaa3b" className="answerphone-led-blink" />
        </g>
      )}

      {roomId === 'scene_soho_phonebox' && (
        <g>
          {/* Glowing Soho Berwick Street neon reflection + subtle passing cab sweep + red K6 phonebox */}
          <ellipse cx={810} cy={205} rx={165} ry={48} fill="rgba(255, 84, 134, 0.16)" className="lamp-warm-glow" />
          <ellipse cx={640} cy={520} rx={360} ry={42} fill="rgba(255, 224, 152, 0.12)" className="dawn-mist-drift" />
          <rect x={465} y={118} width={140} height={330} rx={6} fill="rgb(146, 26, 32)" stroke="rgb(22, 16, 18)" strokeWidth={3} />
          <rect
            x={483}
            y={156}
            width={104}
            height={160}
            fill="rgba(255, 224, 152, 0.25)"
            stroke="#ffd6d6"
            strokeWidth={1.5}
            className="lamp-warm-glow"
          />
          <text x={535} y={142} textAnchor="middle" fill="#ffe2e2" fontSize={12} fontWeight={800}>
            TELEPHONE
          </text>
          <text x={810} y={210} textAnchor="middle" fill="#ffd2e2" fontSize={15} fontWeight={700}>
            BERWICK STREET · SOHO
          </text>
          {[140, 260, 390, 660, 790, 930, 1080].map((rx, idx) => (
            <line
              key={`soho_rain_${idx}`}
              x1={rx}
              y1={75 + (idx % 3) * 42}
              x2={rx - 6}
              y2={106 + (idx % 3) * 42}
              stroke="rgba(198, 224, 255, 0.36)"
              strokeWidth={1.3}
              className="rain-pour"
              style={{ animationDelay: `${idx * 0.17}s` }}
            />
          ))}
        </g>
      )}

      {roomId === 'scene_soho_press' && (
        <g>
          <rect x={240} y={136} width={800} height={172} fill="rgb(32, 38, 42)" stroke="rgb(138, 158, 168)" strokeWidth={2.5} />
          <text x={640} y={205} textAnchor="middle" fill="#e0f0f8" fontSize={15} fontWeight={700}>
            {locale === 'en' ? 'MELODY MAKER / SELECT DESK · SOHO' : 'REDACCIÓN MELODY MAKER / SELECT · SOHO'}
          </text>
          <text x={640} y={230} textAnchor="middle" fill="#9fb6c2" fontSize={11.5}>
            {locale === 'en'
              ? "TAMSIN BELLAMY'S DEADLINE DESK · GALLEY PROOFS"
              : 'MESA DE CIERRE DE TAMSIN BELLAMY · PRUEBAS DE GALERA'}
          </text>
          {/* Warm desk lamp glow & active fax deadline indicator */}
          <ellipse cx={480} cy={360} rx={120} ry={44} fill="rgba(255, 226, 156, 0.16)" className="lamp-warm-glow" />
          <rect x={370} y={366} width={220} height={82} fill="rgb(54, 62, 68)" stroke="rgb(20, 24, 28)" strokeWidth={2.5} />
          <circle cx={402} cy={384} r={4.5} fill="#52e078" className="answerphone-led-blink" />
          <circle cx={418} cy={384} r={4.5} fill="#ffd252" className="answerphone-led-blink" />
        </g>
      )}

      {roomId === 'scene_soho_label' && (
        <g>
          <ellipse cx={640} cy={220} rx={280} ry={95} fill="rgba(255, 200, 128, 0.14)" className="lamp-warm-glow" />
          <rect x={220} y={136} width={840} height={172} fill="rgb(38, 30, 24)" stroke="rgb(186, 142, 92)" strokeWidth={2.5} />
          <text x={640} y={205} textAnchor="middle" fill="#ffe0b8" fontSize={15} fontWeight={700}>
            RAINY DAY RECORDS · DAMIAN ROOK
          </text>
          <text x={640} y={230} textAnchor="middle" fill="#cfa97e" fontSize={11.5}>
            {locale === 'en'
              ? '10 CRATES · 500 MISPRESSED 7" SINGLES (WRONG B-SIDE)'
              : '10 CAJAS · 500 VINILOS DE 7" CON LA CARA B EQUIVOCADA'}
          </text>
          <rect x={280} y={366} width={175} height={82} fill="rgb(88, 66, 46)" stroke="rgb(24, 18, 14)" strokeWidth={2.5} />
        </g>
      )}

      {roomId === 'scene_primrose_hill' && (
        <g>
          {/* Golden London sunrise horizon + St Paul's / BT Tower silhouette + drifting morning mist */}
          <defs>
            <linearGradient id="primrose-dawn-sky" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#282848" />
              <stop offset="65%" stopColor="#5e4a72" />
              <stop offset="100%" stopColor="#d89668" />
            </linearGradient>
          </defs>
          <rect x={0} y={0} width={1280} height={442} fill="url(#primrose-dawn-sky)" />
          <circle cx={640} cy={380} r={140} fill="rgba(255, 210, 145, 0.25)" className="lamp-warm-glow" />
          {/* London skyline silhouette */}
          <path
            d="M 120,442 L 120,395 L 185,395 L 185,412 L 320,412 L 320,350 L 340,350 L 340,320 L 352,320 L 352,350 L 365,350 L 365,412 L 605,412 Q 640,362 675,412 L 880,412 L 880,375 L 930,375 L 930,442 Z"
            fill="rgba(34, 28, 48, 0.65)"
          />
          <ellipse cx={420} cy={412} rx={260} ry={22} fill="rgba(255, 224, 194, 0.16)" className="dawn-mist-drift" />
          <ellipse cx={880} cy={418} rx={290} ry={24} fill="rgba(255, 224, 194, 0.14)" className="dawn-mist-drift" />
          <text x={640} y={196} textAnchor="middle" fill="#ffe3bd" fontSize={16} fontWeight={700}>
            {locale === 'en'
              ? 'DAWN OVER LONDON · PRIMROSE HILL (SEPTEMBER 1997)'
              : 'AMANECER SOBRE LONDRES · PRIMROSE HILL (SEPTIEMBRE 1997)'}
          </text>
          <text x={640} y={222} textAnchor="middle" fill="#f0d9ff" fontSize={12}>
            {locale === 'en'
              ? 'Post-Cool Britannia · Last Chalcot Road flat keys'
              : 'Post-Cool Britannia · Últimas llaves de Chalcot Road'}
          </text>
          {/* Wooden park bench */}
          <rect x={540} y={376} width={200} height={70} rx={4} fill="rgb(88, 62, 44)" stroke="rgb(24, 18, 16)" strokeWidth={2.5} />
        </g>
      )}
    </g>
  );
};
