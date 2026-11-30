import { EndingDefinition } from '../engine/endingEngine';
import { CutsceneDefinition } from '../engine/cutsceneRunner';
import { AbstractPuzzleAction, WorldBlueprint } from '../engine/puzzleValidator';
import { WorldTriggerRule } from '../engine/triggerEngine';
import { CURRENT_SAVE_FORMAT_VERSION, GameStateData } from '../data/gameStateData';
import { CharacterId, RoomDefinition } from '../greybox/greyboxLogic';
import { PROTAGONIST_ROSTER, validatePartySelection } from '../party/partyManager';

export type MovieEraId = '1994-04' | '1995-08' | '1997-09' | '2024-08';

export interface EraTimelineSpec {
  id: MovieEraId;
  dateLabel: string;
  chapterTitle: string;
  shareOfRuntimePct: number;
  allowedCulturalRefs: string[];
  forbiddenAnachronisms: string[];
}

export const MOVIE_ERAS: Record<MovieEraId, EraTimelineSpec> = {
  '2024-08': {
    id: '2024-08',
    dateLabel: 'Martes 27 de agosto de 2024',
    chapterTitle: 'Prólogo y Epílogo: El Anuncio del Regreso',
    shareOfRuntimePct: 5,
    allowedCulturalRefs: [
      'Oasis Live 25 reunion announcement',
      'Casas de Camden vacías',
      'Prensado de prueba 7" amarillento de 1995',
    ],
    forbiddenAnachronisms: [],
  },
  '1994-04': {
    id: '1994-04',
    dateLabel: 'Abril de 1994',
    chapterTitle: 'Acto I: La Mudanza, el Empeño y el Ruido Nuevo',
    shareOfRuntimePct: 25,
    allowedCulturalRefs: [
      'Parklife (Blur, 25 abr 1994)',
      'Supersonic single (Oasis, 11 abr 1994)',
      'Duelo tras Kurt Cobain (abr 1994)',
      'Trainspotting (novela de Irvine Welsh, 1993)',
      'Fever Pitch (Nick Hornby, 1992)',
      'Withnail & I (1987)',
      'John Peel Sessions (BBC Radio 1)',
      'Dummy / Blue Lines (Bristol)',
      'The Word / Melody Maker / Select',
    ],
    forbiddenAnachronisms: [
      'Definitely Maybe',
      'Common People',
      'Alta Fidelidad (novela mar 1995)',
      'Morning Glory',
      'Different Class',
      'Trainspotting film (1996)',
      'Father Ted',
      'Euro 96',
      'Knebworth 96',
      'Be Here Now',
    ],
  },
  '1995-08': {
    id: '1995-08',
    dateLabel: 'Viernes 11 al lunes 14 de agosto de 1995',
    chapterTitle: 'Acto II: La Batalla del Britpop y los 500 Vinilos Equivocados',
    shareOfRuntimePct: 50,
    allowedCulturalRefs: [
      'Country House vs Roll With It',
      'Common People (mayo 1995)',
      'Glastonbury 95 (Pulp reemplaza a Stone Roses)',
      'Alta Fidelidad (novela de Nick Hornby, mar 1995)',
      'Cuatro Bodas y un Funeral (1994)',
      'Before Sunrise (1995)',
      'Father Ted T1 (abr 1995)',
      'Desaparición de Richey Edwards (feb 1995)',
      'Top of the Pops',
    ],
    forbiddenAnachronisms: [
      'Morning Glory',
      'Different Class',
      'Trainspotting film (1996)',
      'The Beach (novela 1996)',
      'Euro 96',
      'Knebworth 96',
      'Be Here Now',
      'OK Computer',
    ],
  },
  '1997-09': {
    id: '1997-09',
    dateLabel: 'Septiembre de 1997',
    chapterTitle: 'Acto III: El Velorio, Cool Britannia y Primrose Hill',
    shareOfRuntimePct: 20,
    allowedCulturalRefs: [
      'Be Here Now (ago 1997)',
      'OK Computer (mayo 1997)',
      'Urban Hymns (sep 1997)',
      'La Playa / The Beach (Alex Garland, 1996)',
      'Never Mind the Buzzcocks',
      'Elegía estilo Auden / Cuatro Bodas en The Stag',
      'New Labour',
      'Fin de contrato de alquiler en Camden',
    ],
    forbiddenAnachronisms: ['Spotify', 'WhatsApp', 'Oasis Live 25'],
  },
};

export interface SecondaryNpcSpec {
  id: string;
  name: string;
  role: string;
  homeRoom: MovieRoomId;
  humanFlaw: string;
  dramaticFunction: string;
}

export const MOVIE_ROOM_IDS = [
  'scene_house_empty_2024',
  'scene_house_porch',
  'scene_house_living',
  'scene_house_kitchen',
  'scene_house_studio',
  'scene_house_attic',
  'scene_house_roof',
  'scene_camden_pub',
  'scene_camden_records',
  'scene_camden_tube',
  'scene_camden_club',
  'scene_soho_phonebox',
  'scene_soho_press',
  'scene_soho_label',
  'scene_primrose_hill',
] as const;

export type MovieRoomId = (typeof MOVIE_ROOM_IDS)[number];

export const MOVIE_NPCS: SecondaryNpcSpec[] = [
  {
    id: 'npc_nidge',
    name: 'Nigel "Nidge" Henderson',
    role: 'Dueño de Vinyl Exchange (Camden)',
    homeRoom: 'scene_camden_records',
    humanFlaw: 'Celoso guardián de cintas máster por miedo a otro desastre como el de 1994',
    dramaticFunction: 'Retiene el estudio hasta recuperar el Casete Máster TDK',
  },
  {
    id: 'npc_gid',
    name: 'Gideon "Gid" Shaw',
    role: 'Baterista de gira, pareja de Pippa en Acto II',
    homeRoom: 'scene_camden_club',
    humanFlaw: 'Encantador y despistado (el "Hamish" de Cuatro Bodas); pisa cables sin leer subtextos',
    dramaticFunction: 'Causa sin malicia el borrado del contestador y se retira con elegancia en 1997',
  },
  {
    id: 'npc_tamsin',
    name: 'Tamsin Bellamy',
    role: 'Editora de Melody Maker / Select (Soho)',
    homeRoom: 'scene_soho_press',
    humanFlaw: 'Adicción al cierre de imprenta de los martes y cinismo editorial',
    dramaticFunction: 'Tienta a Jude y Harry con una columna cruel que compromete a la casa',
  },
  {
    id: 'npc_damian',
    name: 'Damian Rook',
    role: 'Fundador del sello indie Rainy Day Records',
    homeRoom: 'scene_soho_label',
    humanFlaw: 'Entusiasmo desbordado a lo Tony Wilson: manda prensar 500 singles antes de revisar qué cinta entró a fábrica',
    dramaticFunction: 'Envía por error la cinta Cara B con la confesión de Jude como lado B de 500 vinilos de 7"',
  },
  {
    id: 'npc_simon',
    name: 'Simon Sterling',
    role: 'Ex-inquilino desaparecido en abril de 1994',
    homeRoom: 'scene_house_kitchen',
    humanFlaw: 'Pánico financiero y de escena: empeñó el ampli compartido y dejó sus discos Top 5 como pista',
    dramaticFunction: 'Dispara el primer enigma de la fianza, el ticket de empeño y la llave del sótano',
  },
  {
    id: 'npc_barney',
    name: 'Barnaby "Barney" Moss',
    role: 'Ex-roadie veterano del pub The Stag',
    homeRoom: 'scene_camden_pub',
    humanFlaw: 'Nostalgia incorregible y corazón cansado',
    dramaticFunction: 'Su muerte entre Acto II y Acto III reúne al grupo en el velorio de 1997',
  },
  {
    id: 'npc_mick',
    name: 'Mick Hargreaves',
    role: 'Técnico veterano del club Camden Palace / Underworld',
    homeRoom: 'scene_camden_club',
    humanFlaw: 'Rigidez de reglamento tras veinte años cuidando equipos',
    dramaticFunction: 'Controla el backstage y la mesa eléctrica del viernes 11 de agosto',
  },
  {
    id: 'npc_tracey',
    name: 'Tracey O’Connor',
    role: 'Jefa de puerta y listas en Camden',
    homeRoom: 'scene_camden_club',
    humanFlaw: 'Agotamiento de medianoche ante colados y prensa arrogante',
    dramaticFunction: 'Exige coartada real o ayuda práctica para abrir el acceso al backstage',
  },
  {
    id: 'npc_patel',
    name: 'Mrs. Patel',
    role: 'Dueña del kiosco y revelado de Mornington Crescent',
    homeRoom: 'scene_house_porch',
    humanFlaw: 'Estricta con recibos y firmas de correo certificado',
    dramaticFunction: 'Custodia una carta de Pippa y el ticket de revelado de 1994/95',
  },
];

export const MOVIE_WORLD_OWNER = 'movie_world';

export const MOVIE_ITEMS = {
  sealedBoxTicket: 'item_ticket_revelado_2024',
  depositEnvelope: 'item_sobre_fianza_1994',
  simonStudioKey: 'item_llave_estudio_1994',
  masterTapeTdk: 'item_casette_master_tdk',
  glastoFilmRoll: 'item_carrete_glastonbury_95',
  galleyProofSoho: 'item_galera_melody_maker',
  sideBConfession: 'item_cinta_cara_b_pippa',
  barneyPick: 'item_pua_barney_1997',
  polaroid1994: 'item_polaroid_tejado_94',
  rainyDaySevenInch: 'item_single_7_rainy_day',
} as const;

export const MOVIE_FLAGS = {
  opened2024Box: 'm_opened_2024_box',
  act1MailboxSolved: 'm_act1_mailbox_solved',
  act1SimonMysterySolved: 'm_act1_simon_solved',
  act1CutscenePactPlayed: 'm_cutscene_1994_pact',
  act2DarkroomVentilated: 'm_act2_darkroom_ventilated',
  act2GlastoPhotosDeveloped: 'm_act2_glasto_developed',
  act2MasterDeliveredToNidge: 'm_act2_master_delivered',
  act2StudioUnlocked: 'm_act2_studio_unlocked',
  act2GalleyStopped: 'm_act2_galley_stopped',
  act2GalleyPublishedCynical: 'm_act2_galley_published',
  act2CutsceneMisunderstandingPlayed: 'm_cutscene_1995_misunderstanding',
  act2BackstageUnlocked: 'm_act2_backstage_unlocked',
  act2DamianFairDeal: 'm_act2_damian_fair_deal',
  act2SideBRecovered: 'm_act2_side_b_recovered',
  act2CutsceneContactSheetPlayed: 'm_cutscene_1995_contact_sheet',
  act3TubeUnlocked: 'm_act3_tube_unlocked',
  act3BarneyWakeHonored: 'm_act3_barney_wake_honored',
  act3SideBPlayedTogether: 'm_act3_side_b_played',
  act3CutsceneGidGoodbyePlayed: 'm_cutscene_1997_gid_goodbye',
  act3PrimroseDawnReached: 'm_act3_primrose_reached',
  epilogue2024Returned: 'm_epilogue_2024_returned',
} as const;

const BASE_BOUNDS = { x: 90, y: 500, width: 1080, height: 75 };
const BASE_COLORS = {
  background: 'rgb(40, 36, 46)',
  floor: 'rgb(70, 58, 54)',
  backWallBand: 'rgb(22, 19, 25)',
  walkArea: 'rgb(84, 69, 64)',
  accentPanel: 'rgb(58, 48, 58)',
};

export const MOVIE_ROOMS: Record<MovieRoomId, RoomDefinition<MovieRoomId>> = {
  scene_house_empty_2024: {
    id: 'scene_house_empty_2024',
    title: 'CASA VACÍA DE CAMDEN · 27 AGOSTO 2024',
    subtitle: 'La radio anuncia el regreso de Oasis mientras aparece la última caja sellada de 1997.',
    walkBounds: BASE_BOUNDS,
    obstacles: [],
    colors: BASE_COLORS,
    doors: [
      {
        id: 'm_door_2024_to_porch',
        label: 'AL PORCHE DE 1994 →',
        requiredFlag: MOVIE_FLAGS.opened2024Box,
        rect: { x: 1160, y: 390, width: 80, height: 155 },
        approachPoint: { x: 1120, y: 540 },
        targetRoom: 'scene_house_porch',
        spawnPosition: { x: 180, y: 540 },
      },
    ],
  },
  scene_house_porch: {
    id: 'scene_house_porch',
    title: 'PORCHE VICTORIANO Y QUIOSCO DE MRS. PATEL · CHALCOT ROAD',
    subtitle: 'Buzón oxidado, correo retenido en la esquina de Mrs. Patel y salida directa a Camden.',
    walkBounds: BASE_BOUNDS,
    obstacles: [],
    colors: BASE_COLORS,
    doors: [
      {
        id: 'm_door_porch_to_2024',
        label: 'EPÍLOGO 2024',
        requiredFlag: MOVIE_FLAGS.act3PrimroseDawnReached,
        rect: { x: 25, y: 390, width: 70, height: 155 },
        approachPoint: { x: 120, y: 540 },
        targetRoom: 'scene_house_empty_2024',
        spawnPosition: { x: 960, y: 540 },
      },
      {
        id: 'm_door_porch_to_living',
        label: 'ENTRAR AL LIVING →',
        rect: { x: 350, y: 390, width: 80, height: 155 },
        approachPoint: { x: 390, y: 540 },
        targetRoom: 'scene_house_living',
        spawnPosition: { x: 160, y: 540 },
      },
      {
        id: 'm_door_porch_to_pub',
        label: 'PUB THE STAG →',
        rect: { x: 640, y: 390, width: 80, height: 155 },
        approachPoint: { x: 680, y: 540 },
        targetRoom: 'scene_camden_pub',
        spawnPosition: { x: 160, y: 540 },
      },
      {
        id: 'm_door_porch_to_records',
        label: 'VINYL EXCHANGE →',
        rect: { x: 900, y: 390, width: 80, height: 155 },
        approachPoint: { x: 940, y: 540 },
        targetRoom: 'scene_camden_records',
        spawnPosition: { x: 160, y: 540 },
      },
      {
        id: 'm_door_porch_to_tube',
        label: 'METRO CAMDEN →',
        rect: { x: 1150, y: 390, width: 80, height: 155 },
        approachPoint: { x: 1110, y: 540 },
        targetRoom: 'scene_camden_tube',
        spawnPosition: { x: 160, y: 540 },
      },
    ],
  },
  scene_house_living: {
    id: 'scene_house_living',
    title: 'EL LIVING DE BRITPOP MANSION',
    subtitle: 'Sofá vencido, contestador Panasonic, pósters de Blur y la memoria compartida de los seis.',
    walkBounds: BASE_BOUNDS,
    obstacles: [],
    colors: BASE_COLORS,
    doors: [
      {
        id: 'm_door_living_to_porch',
        label: '← AL PORCHE',
        rect: { x: 32, y: 390, width: 78, height: 155 },
        approachPoint: { x: 140, y: 540 },
        targetRoom: 'scene_house_porch',
        spawnPosition: { x: 390, y: 540 },
      },
      {
        id: 'm_door_living_to_attic',
        label: 'ESCALERA A BUHARDILLA ↑',
        rect: { x: 560, y: 370, width: 82, height: 165 },
        approachPoint: { x: 600, y: 525 },
        targetRoom: 'scene_house_attic',
        spawnPosition: { x: 200, y: 540 },
      },
      {
        id: 'm_door_living_to_kitchen',
        label: 'A LA COCINA →',
        rect: { x: 1160, y: 390, width: 78, height: 155 },
        approachPoint: { x: 1110, y: 540 },
        targetRoom: 'scene_house_kitchen',
        spawnPosition: { x: 170, y: 540 },
      },
    ],
  },
  scene_house_kitchen: {
    id: 'scene_house_kitchen',
    title: 'COCINA Y PIZARRÓN DE GASTOS',
    subtitle: 'Heladera con entradas viejas, bolso de Simon y bajada al estudio del sótano.',
    walkBounds: BASE_BOUNDS,
    obstacles: [{ x: 560, y: 515, width: 95, height: 32 }],
    colors: BASE_COLORS,
    doors: [
      {
        id: 'm_door_kitchen_to_living',
        label: '← AL LIVING',
        rect: { x: 32, y: 390, width: 78, height: 155 },
        approachPoint: { x: 140, y: 540 },
        targetRoom: 'scene_house_living',
        spawnPosition: { x: 1090, y: 540 },
      },
      {
        id: 'm_door_kitchen_to_studio',
        label: 'ESTUDIO (4 PISTAS) ↓',
        requiredFlag: MOVIE_FLAGS.act2StudioUnlocked,
        rect: { x: 1160, y: 390, width: 78, height: 155 },
        approachPoint: { x: 1110, y: 540 },
        targetRoom: 'scene_house_studio',
        spawnPosition: { x: 180, y: 540 },
      },
    ],
  },
  scene_house_studio: {
    id: 'scene_house_studio',
    title: 'ESTUDIO DEL SÓTANO (TASCAM 4 PISTAS)',
    subtitle: 'Donde se grabó el demo de agosto de 1995 y descansó el sobre para Pippa.',
    walkBounds: BASE_BOUNDS,
    obstacles: [],
    colors: BASE_COLORS,
    doors: [
      {
        id: 'm_door_studio_to_kitchen',
        label: '← SUBIR A LA COCINA',
        rect: { x: 32, y: 390, width: 78, height: 155 },
        approachPoint: { x: 145, y: 540 },
        targetRoom: 'scene_house_kitchen',
        spawnPosition: { x: 1080, y: 540 },
      },
    ],
  },
  scene_house_attic: {
    id: 'scene_house_attic',
    title: 'BUHARDILLA Y CUARTO OSCURO DE CLEO',
    subtitle: 'Luz roja de seguridad, cubetas Ilford y salida a la cornisa del tejado.',
    walkBounds: BASE_BOUNDS,
    obstacles: [],
    colors: BASE_COLORS,
    doors: [
      {
        id: 'm_door_attic_to_living',
        label: '← BAJAR AL LIVING',
        rect: { x: 32, y: 390, width: 78, height: 155 },
        approachPoint: { x: 145, y: 540 },
        targetRoom: 'scene_house_living',
        spawnPosition: { x: 600, y: 540 },
      },
      {
        id: 'm_door_attic_to_roof',
        label: 'SALIR AL TEJADO ↑',
        rect: { x: 1150, y: 370, width: 78, height: 155 },
        approachPoint: { x: 1100, y: 540 },
        targetRoom: 'scene_house_roof',
        spawnPosition: { x: 180, y: 540 },
      },
    ],
  },
  scene_house_roof: {
    id: 'scene_house_roof',
    title: 'TEJADO Y CORNISA SOBRE CHALK FARM',
    subtitle: 'Antena torcida y tejados de pizarra donde nació el pacto de abril de 1994.',
    walkBounds: BASE_BOUNDS,
    obstacles: [],
    colors: BASE_COLORS,
    doors: [
      {
        id: 'm_door_roof_to_attic',
        label: '← ENTRAR A LA BUHARDILLA',
        rect: { x: 32, y: 390, width: 78, height: 155 },
        approachPoint: { x: 145, y: 540 },
        targetRoom: 'scene_house_attic',
        spawnPosition: { x: 1080, y: 540 },
      },
    ],
  },
  scene_camden_pub: {
    id: 'scene_camden_pub',
    title: 'PUB THE STAG (CAMDEN)',
    subtitle: 'Pool y rockola en 1995; brindis fúnebre por Barney Moss en septiembre de 1997.',
    walkBounds: BASE_BOUNDS,
    obstacles: [],
    colors: BASE_COLORS,
    doors: [
      {
        id: 'm_door_pub_to_porch',
        label: '← VOLVER A CHALCOT ROAD',
        rect: { x: 32, y: 390, width: 78, height: 155 },
        approachPoint: { x: 145, y: 540 },
        targetRoom: 'scene_house_porch',
        spawnPosition: { x: 680, y: 540 },
      },
      {
        id: 'm_door_pub_to_club',
        label: 'CLUB THE UNDERWORLD →',
        rect: { x: 1150, y: 390, width: 78, height: 155 },
        approachPoint: { x: 1110, y: 540 },
        targetRoom: 'scene_camden_club',
        spawnPosition: { x: 180, y: 540 },
      },
    ],
  },
  scene_camden_records: {
    id: 'scene_camden_records',
    title: 'DISQUERÍA VINYL EXCHANGE',
    subtitle: 'Bateas de vinilos de 7", precios a lápiz y mostrador de Nidge Henderson.',
    walkBounds: BASE_BOUNDS,
    obstacles: [],
    colors: BASE_COLORS,
    doors: [
      {
        id: 'm_door_records_to_porch',
        label: '← VOLVER A LA CASA',
        rect: { x: 32, y: 390, width: 78, height: 155 },
        approachPoint: { x: 145, y: 540 },
        targetRoom: 'scene_house_porch',
        spawnPosition: { x: 940, y: 540 },
      },
      {
        id: 'm_door_records_to_tube',
        label: 'ESTACIÓN CAMDEN TOWN →',
        rect: { x: 1150, y: 390, width: 78, height: 155 },
        approachPoint: { x: 1110, y: 540 },
        targetRoom: 'scene_camden_tube',
        spawnPosition: { x: 340, y: 540 },
      },
    ],
  },
  scene_camden_tube: {
    id: 'scene_camden_tube',
    title: 'ESTACIÓN CAMDEN TOWN · NORTHERN LINE',
    subtitle: 'Torniquetes, teléfono de monedas BT y transbordo hacia Soho o Primrose Hill.',
    walkBounds: BASE_BOUNDS,
    obstacles: [],
    colors: BASE_COLORS,
    doors: [
      {
        id: 'm_door_tube_to_porch',
        label: '← SUBIR A CHALCOT ROAD',
        rect: { x: 32, y: 390, width: 78, height: 155 },
        approachPoint: { x: 145, y: 540 },
        targetRoom: 'scene_house_porch',
        spawnPosition: { x: 1090, y: 540 },
      },
      {
        id: 'm_door_tube_to_records',
        label: 'SALIDA A VINYL EXCHANGE',
        rect: { x: 320, y: 390, width: 78, height: 155 },
        approachPoint: { x: 360, y: 540 },
        targetRoom: 'scene_camden_records',
        spawnPosition: { x: 1080, y: 540 },
      },
      {
        id: 'm_door_tube_to_soho',
        label: 'ANDÉN SUR → BERWICK ST (SOHO)',
        rect: { x: 760, y: 390, width: 88, height: 155 },
        approachPoint: { x: 800, y: 540 },
        targetRoom: 'scene_soho_phonebox',
        spawnPosition: { x: 170, y: 540 },
      },
      {
        id: 'm_door_tube_to_primrose',
        label: 'CAMINO A PRIMROSE HILL ↑',
        requiredFlag: MOVIE_FLAGS.act3TubeUnlocked,
        rect: { x: 1150, y: 390, width: 78, height: 155 },
        approachPoint: { x: 1110, y: 540 },
        targetRoom: 'scene_primrose_hill',
        spawnPosition: { x: 180, y: 540 },
      },
    ],
  },
  scene_camden_club: {
    id: 'scene_camden_club',
    title: 'CLUB THE UNDERWORLD · BACKSTAGE',
    subtitle: 'Lista de Tracey O’Connor, consola de Mick Hargreaves y noche de agosto del 95.',
    walkBounds: BASE_BOUNDS,
    obstacles: [],
    colors: BASE_COLORS,
    doors: [
      {
        id: 'm_door_club_to_pub',
        label: '← AL PUB THE STAG',
        rect: { x: 32, y: 390, width: 78, height: 155 },
        approachPoint: { x: 145, y: 540 },
        targetRoom: 'scene_camden_pub',
        spawnPosition: { x: 1080, y: 540 },
      },
      {
        id: 'm_door_club_to_label',
        label: 'SELLO RAINY DAY (SOHO) →',
        rect: { x: 1150, y: 390, width: 78, height: 155 },
        approachPoint: { x: 1110, y: 540 },
        targetRoom: 'scene_soho_label',
        spawnPosition: { x: 960, y: 540 },
      },
    ],
  },
  scene_soho_phonebox: {
    id: 'scene_soho_phonebox',
    title: 'CALLEJÓN DE BERWICK STREET · SOHO',
    subtitle: 'Cabina telefónica roja y puerta trasera de las revistas musicales.',
    walkBounds: BASE_BOUNDS,
    obstacles: [],
    colors: BASE_COLORS,
    doors: [
      {
        id: 'm_door_phone_to_tube',
        label: '← METRO HACIA CAMDEN',
        rect: { x: 32, y: 390, width: 78, height: 155 },
        approachPoint: { x: 145, y: 540 },
        targetRoom: 'scene_camden_tube',
        spawnPosition: { x: 800, y: 540 },
      },
      {
        id: 'm_door_phone_to_press',
        label: 'REDACCIÓN MELODY MAKER / SELECT →',
        rect: { x: 1150, y: 390, width: 78, height: 155 },
        approachPoint: { x: 1110, y: 540 },
        targetRoom: 'scene_soho_press',
        spawnPosition: { x: 170, y: 540 },
      },
    ],
  },
  scene_soho_press: {
    id: 'scene_soho_press',
    title: 'REDACCIÓN INDIE EN SOHO',
    subtitle: 'Escritorio de Tamsin Bellamy, máquina de fax y pruebas de galera antes de imprenta.',
    walkBounds: BASE_BOUNDS,
    obstacles: [],
    colors: BASE_COLORS,
    doors: [
      {
        id: 'm_door_press_to_phone',
        label: '← A BERWICK STREET',
        rect: { x: 32, y: 390, width: 78, height: 155 },
        approachPoint: { x: 145, y: 540 },
        targetRoom: 'scene_soho_phonebox',
        spawnPosition: { x: 1080, y: 540 },
      },
      {
        id: 'm_door_press_to_label',
        label: 'OFICINA RAINY DAY RECORDS →',
        rect: { x: 1150, y: 390, width: 78, height: 155 },
        approachPoint: { x: 1110, y: 540 },
        targetRoom: 'scene_soho_label',
        spawnPosition: { x: 170, y: 540 },
      },
    ],
  },
  scene_soho_label: {
    id: 'scene_soho_label',
    title: 'SELLO INDEPENDIENTE RAINY DAY RECORDS',
    subtitle: 'Cajas con 500 singles de 7" mal prensados y entusiasmo caótico de Damian Rook.',
    walkBounds: BASE_BOUNDS,
    obstacles: [],
    colors: BASE_COLORS,
    doors: [
      {
        id: 'm_door_label_to_press',
        label: '← A LA REDACCIÓN',
        rect: { x: 32, y: 390, width: 78, height: 155 },
        approachPoint: { x: 145, y: 540 },
        targetRoom: 'scene_soho_press',
        spawnPosition: { x: 1080, y: 540 },
      },
      {
        id: 'm_door_label_to_club',
        label: 'BAJAR A THE UNDERWORLD →',
        rect: { x: 1150, y: 390, width: 78, height: 155 },
        approachPoint: { x: 1110, y: 540 },
        targetRoom: 'scene_camden_club',
        spawnPosition: { x: 1080, y: 540 },
      },
    ],
  },
  scene_primrose_hill: {
    id: 'scene_primrose_hill',
    title: 'AMANECER EN PRIMROSE HILL · SEPTIEMBRE 1997',
    subtitle: 'Banco de madera sobre Londres donde se dice la verdad antes de devolver las llaves.',
    walkBounds: BASE_BOUNDS,
    obstacles: [],
    colors: BASE_COLORS,
    doors: [
      {
        id: 'm_door_primrose_to_tube',
        label: '← BAJAR A CAMDEN TOWN',
        rect: { x: 32, y: 390, width: 78, height: 155 },
        approachPoint: { x: 145, y: 540 },
        targetRoom: 'scene_camden_tube',
        spawnPosition: { x: 1090, y: 540 },
      },
      {
        id: 'm_door_primrose_to_2024',
        label: 'CORTE A AGOSTO 2024 →',
        requiredFlag: MOVIE_FLAGS.act3PrimroseDawnReached,
        rect: { x: 1150, y: 390, width: 78, height: 155 },
        approachPoint: { x: 1110, y: 540 },
        targetRoom: 'scene_house_empty_2024',
        spawnPosition: { x: 200, y: 540 },
      },
    ],
  },
};

export interface ReversibleHazardSpec {
  id: string;
  act: MovieEraId;
  roomId: MovieRoomId;
  description: string;
  mitigationTraits: string[];
  rescueBehavior: string;
}

export const MOVIE_HAZARDS: ReversibleHazardSpec[] = [
  {
    id: 'hazard_darkroom_fumes',
    act: '1995-08',
    roomId: 'scene_house_attic',
    description: 'Vapores de revelador en la buhardilla sin haber abierto la claraboya hacia el tejado.',
    mitigationTraits: ['trait_technical', 'trait_athletic', 'trait_stealth', 'trait_research'],
    rescueBehavior: 'El compañero en el Living/Tejado abre la claraboya o revives con el checkpoint previo.',
  },
  {
    id: 'hazard_club_breaker',
    act: '1995-08',
    roomId: 'scene_camden_club',
    description: 'Descarga breve en el panel trifásico de Mick Hargreaves al manipular cables sin aislar fase.',
    mitigationTraits: ['trait_technical', 'trait_social', 'trait_athletic', 'trait_lockpick'],
    rescueBehavior: 'ReversibleFateSystem entrega relevo inmediato al otro protagonista activo.',
  },
  {
    id: 'hazard_tube_shutter',
    act: '1997-09',
    roomId: 'scene_camden_tube',
    description: 'Cierre automático de la reja de Camden Town tras el último tren hacia Northern Line.',
    mitigationTraits: ['trait_lockpick', 'trait_athletic', 'trait_stealth', 'trait_research'],
    rescueBehavior: 'Otro compañero destraba la reja desde la cabina exterior o rebobina al turno previo.',
  },
];

export const MOVIE_CUTSCENES: CutsceneDefinition[] = [
  {
    id: 'cutscene_mm_1994_pacto',
    skippable: true,
    steps: [
      { type: 'camera_focus', roomId: 'scene_house_roof', target: { x: 640, y: 420 } },
      {
        type: 'dialogue_line',
        speakerLabel: 'Mientras tanto, en el tejado (Abril 1994)',
        text: 'Pippa ajusta la Polaroid bajo la llovizna de Camden: "¡Quietos todos antes de que suba el alquiler!"',
        durationMs: 2600,
      },
      {
        type: 'dialogue_line',
        speakerLabel: 'Jude Mercer',
        text: 'Jude atrapa la cinta al vuelo antes de que caiga por la canaleta y cruza la primera sonrisa incómoda con ella.',
        durationMs: 2400,
      },
    ],
  },
  {
    id: 'cutscene_mm_1995_malentendido',
    skippable: true,
    steps: [
      { type: 'camera_focus', roomId: 'scene_house_living', target: { x: 420, y: 515 } },
      {
        type: 'dialogue_line',
        speakerLabel: 'Mientras tanto, en el Living (Agosto 1995)',
        text: 'Gid tropieza con el cable del contestador Panasonic intentando desenchufar su amplificador de práctica.',
        durationMs: 2600,
      },
      {
        type: 'dialogue_line',
        speakerLabel: 'Contestador Panasonic',
        text: 'Un pitido largo borra el mensaje del viernes sin que Gideon ni Pippa se enteren jamás.',
        durationMs: 2400,
      },
    ],
  },
  {
    id: 'cutscene_mm_1995_carrete',
    skippable: true,
    steps: [
      { type: 'camera_focus', roomId: 'scene_soho_phonebox', target: { x: 600, y: 450 } },
      {
        type: 'dialogue_line',
        speakerLabel: 'Mientras tanto, en Berwick Street',
        text: 'Bajo la luz naranja de la cabina, la hoja de contactos de Glastonbury revela la figura de Jude esperando bajo la lluvia.',
        durationMs: 2700,
      },
    ],
  },
  {
    id: 'cutscene_mm_1997_despedida',
    skippable: true,
    steps: [
      { type: 'camera_focus', roomId: 'scene_house_living', target: { x: 640, y: 500 } },
      {
        type: 'dialogue_line',
        speakerLabel: 'Mientras tanto, entre cajas de mudanza (1997)',
        text: 'Gid deja la púa plateada sobre el viejo Tascam: "No era mi canción, Pippa. Siempre estuvo mirando hacia este lado."',
        durationMs: 2800,
      },
    ],
  },
];

export const MOVIE_CUTSCENE_TRIGGERS: WorldTriggerRule[] = [
  {
    id: 'trg_mm_1994_pacto',
    onceFlag: MOVIE_FLAGS.act1CutscenePactPlayed,
    condition: { type: 'flag_equals', flagId: MOVIE_FLAGS.act1SimonMysterySolved, value: true },
    effects: [{ type: 'set_flag', flagId: MOVIE_FLAGS.act1CutscenePactPlayed, value: true }],
    priority: 10,
  },
  {
    id: 'trg_mm_1995_malentendido',
    onceFlag: MOVIE_FLAGS.act2CutsceneMisunderstandingPlayed,
    condition: { type: 'flag_equals', flagId: MOVIE_FLAGS.act2StudioUnlocked, value: true },
    effects: [{ type: 'set_flag', flagId: MOVIE_FLAGS.act2CutsceneMisunderstandingPlayed, value: true }],
    priority: 10,
  },
  {
    id: 'trg_mm_1995_carrete',
    onceFlag: MOVIE_FLAGS.act2CutsceneContactSheetPlayed,
    condition: { type: 'flag_equals', flagId: MOVIE_FLAGS.act2GlastoPhotosDeveloped, value: true },
    effects: [{ type: 'set_flag', flagId: MOVIE_FLAGS.act2CutsceneContactSheetPlayed, value: true }],
    priority: 10,
  },
  {
    id: 'trg_mm_1997_despedida',
    onceFlag: MOVIE_FLAGS.act3CutsceneGidGoodbyePlayed,
    condition: { type: 'flag_equals', flagId: MOVIE_FLAGS.act3SideBPlayedTogether, value: true },
    effects: [{ type: 'set_flag', flagId: MOVIE_FLAGS.act3CutsceneGidGoodbyePlayed, value: true }],
    priority: 10,
  },
];

export function createMovieInitialState(selectedIds: CharacterId[]): GameStateData | null {
  const validation = validatePartySelection(selectedIds);
  if (!validation.valid) {
    return null;
  }

  const state = new GameStateData();
  state.save_format_version = CURRENT_SAVE_FORMAT_VERSION;
  state.active_character_id = selectedIds[0];
  state.selected_character_ids = [...selectedIds];
  state.character_rooms = {};
  state.character_positions = {};

  for (const id of selectedIds) {
    const profile = PROTAGONIST_ROSTER.find((p) => p.id === id)!;
    state.character_rooms[id] = 'scene_house_empty_2024';
    state.character_positions[id] = {
      x: profile.defaultPosition.x,
      y: profile.defaultPosition.y,
    };
    state.inventories[id] = [];
  }

  state.inventories[MOVIE_WORLD_OWNER] = [
    MOVIE_ITEMS.sealedBoxTicket,
    MOVIE_ITEMS.depositEnvelope,
    MOVIE_ITEMS.simonStudioKey,
    MOVIE_ITEMS.polaroid1994,
    MOVIE_ITEMS.masterTapeTdk,
    MOVIE_ITEMS.glastoFilmRoll,
    MOVIE_ITEMS.galleyProofSoho,
    MOVIE_ITEMS.rainyDaySevenInch,
    MOVIE_ITEMS.sideBConfession,
    MOVIE_ITEMS.barneyPick,
  ];

  state.flags = {};
  for (const flagKey of Object.values(MOVIE_FLAGS)) {
    state.flags[flagKey] = false;
  }

  state.world_entities = {};
  state.variables = { interactions_count: 0 };
  state.visited_rooms = ['scene_house_empty_2024'];
  return state;
}

const PUZZLE_ACTIONS: AbstractPuzzleAction[] = [
  // PRÓLOGO (2024-08)
  {
    id: 'puzle_pr_01_abrir_caja_2024',
    requiredRoom: 'scene_house_empty_2024',
    condition: {
      type: 'and',
      conditions: [
        { type: 'flag_equals', flagId: MOVIE_FLAGS.opened2024Box, value: false },
        { type: 'party_has_item', itemId: MOVIE_ITEMS.sealedBoxTicket },
        {
          type: 'or',
          conditions: [
            { type: 'character_has_trait', characterId: 'ACTIVE', trait: 'trait_lockpick' },
            { type: 'character_has_trait', characterId: 'ACTIVE', trait: 'trait_technical' },
            { type: 'character_has_trait', characterId: 'ACTIVE', trait: 'trait_research' },
            { type: 'character_has_trait', characterId: 'ACTIVE', trait: 'trait_social' },
          ],
        },
      ],
    },
    effects: [{ type: 'set_flag', flagId: MOVIE_FLAGS.opened2024Box, value: true }],
  },

  // ACTO I (1994-04) — Cada puzle obligatorio cubre >= 4 protagonistas (20/20 teams guaranteed)
  {
    id: 'puzle_a1_buzon_fianza',
    requiredRoom: 'scene_house_porch',
    condition: {
      type: 'and',
      conditions: [
        { type: 'flag_equals', flagId: MOVIE_FLAGS.opened2024Box, value: true },
        { type: 'flag_equals', flagId: MOVIE_FLAGS.act1MailboxSolved, value: false },
        { type: 'party_has_item', itemId: MOVIE_ITEMS.depositEnvelope },
        {
          type: 'or',
          conditions: [
            { type: 'character_has_trait', characterId: 'ACTIVE', trait: 'trait_lockpick' },
            { type: 'character_has_trait', characterId: 'ACTIVE', trait: 'trait_athletic' },
            { type: 'character_has_trait', characterId: 'ACTIVE', trait: 'trait_technical' },
            { type: 'character_has_trait', characterId: 'ACTIVE', trait: 'trait_social' },
          ],
        },
      ],
    },
    effects: [{ type: 'set_flag', flagId: MOVIE_FLAGS.act1MailboxSolved, value: true }],
  },
  {
    id: 'puzle_a1_descifrar_simon',
    requiredRoom: 'scene_house_kitchen',
    condition: {
      type: 'and',
      conditions: [
        { type: 'flag_equals', flagId: MOVIE_FLAGS.act1MailboxSolved, value: true },
        { type: 'flag_equals', flagId: MOVIE_FLAGS.act1SimonMysterySolved, value: false },
        { type: 'party_has_item', itemId: MOVIE_ITEMS.simonStudioKey },
        {
          type: 'or',
          conditions: [
            { type: 'character_has_trait', characterId: 'ACTIVE', trait: 'trait_research' },
            { type: 'character_has_trait', characterId: 'ACTIVE', trait: 'trait_stealth' },
            { type: 'character_has_trait', characterId: 'ACTIVE', trait: 'trait_social' },
            { type: 'character_has_trait', characterId: 'ACTIVE', trait: 'trait_lockpick' },
          ],
        },
      ],
    },
    effects: [{ type: 'set_flag', flagId: MOVIE_FLAGS.act1SimonMysterySolved, value: true }],
  },

  // ACTO II (1995-08)
  {
    id: 'puzle_a2_ventilar_revelado',
    requiredRoom: 'scene_house_attic',
    condition: {
      type: 'and',
      conditions: [
        { type: 'flag_equals', flagId: MOVIE_FLAGS.act1SimonMysterySolved, value: true },
        { type: 'flag_equals', flagId: MOVIE_FLAGS.act2DarkroomVentilated, value: false },
        {
          type: 'or',
          conditions: [
            { type: 'character_has_trait', characterId: 'ACTIVE', trait: 'trait_technical' },
            { type: 'character_has_trait', characterId: 'ACTIVE', trait: 'trait_athletic' },
            { type: 'character_has_trait', characterId: 'ACTIVE', trait: 'trait_stealth' },
            { type: 'character_has_trait', characterId: 'ACTIVE', trait: 'trait_research' },
          ],
        },
      ],
    },
    effects: [{ type: 'set_flag', flagId: MOVIE_FLAGS.act2DarkroomVentilated, value: true }],
  },
  {
    id: 'puzle_a2_revelar_glastonbury',
    requiredRoom: 'scene_house_attic',
    condition: {
      type: 'and',
      conditions: [
        { type: 'flag_equals', flagId: MOVIE_FLAGS.act2DarkroomVentilated, value: true },
        { type: 'flag_equals', flagId: MOVIE_FLAGS.act2GlastoPhotosDeveloped, value: false },
        { type: 'party_has_item', itemId: MOVIE_ITEMS.glastoFilmRoll },
      ],
    },
    effects: [{ type: 'set_flag', flagId: MOVIE_FLAGS.act2GlastoPhotosDeveloped, value: true }],
  },
  {
    id: 'puzle_a2_rescate_master_nidge',
    requiredRoom: 'scene_camden_records',
    condition: {
      type: 'and',
      conditions: [
        { type: 'flag_equals', flagId: MOVIE_FLAGS.act1SimonMysterySolved, value: true },
        { type: 'flag_equals', flagId: MOVIE_FLAGS.act2StudioUnlocked, value: false },
        { type: 'party_has_item', itemId: MOVIE_ITEMS.masterTapeTdk },
        {
          type: 'or',
          conditions: [
            { type: 'character_has_trait', characterId: 'ACTIVE', trait: 'trait_social' },
            { type: 'character_has_trait', characterId: 'ACTIVE', trait: 'trait_technical' },
            { type: 'character_has_trait', characterId: 'ACTIVE', trait: 'trait_lockpick' },
            { type: 'character_has_trait', characterId: 'ACTIVE', trait: 'trait_athletic' },
          ],
        },
      ],
    },
    effects: [
      { type: 'set_flag', flagId: MOVIE_FLAGS.act2MasterDeliveredToNidge, value: true },
      { type: 'set_flag', flagId: MOVIE_FLAGS.act2StudioUnlocked, value: true },
    ],
  },
  {
    id: 'puzle_a2_frenar_galera_soho',
    requiredRoom: 'scene_soho_press',
    condition: {
      type: 'and',
      conditions: [
        { type: 'flag_equals', flagId: MOVIE_FLAGS.act2StudioUnlocked, value: true },
        { type: 'flag_equals', flagId: MOVIE_FLAGS.act2GalleyStopped, value: false },
        { type: 'party_has_item', itemId: MOVIE_ITEMS.galleyProofSoho },
        {
          type: 'or',
          conditions: [
            { type: 'character_has_trait', characterId: 'ACTIVE', trait: 'trait_social' },
            { type: 'character_has_trait', characterId: 'ACTIVE', trait: 'trait_stealth' },
            { type: 'character_has_trait', characterId: 'ACTIVE', trait: 'trait_research' },
            { type: 'character_has_trait', characterId: 'ACTIVE', trait: 'trait_lockpick' },
          ],
        },
      ],
    },
    effects: [{ type: 'set_flag', flagId: MOVIE_FLAGS.act2GalleyStopped, value: true }],
  },
  {
    id: 'puzle_a2_pase_underworld_y_damian',
    requiredRoom: 'scene_camden_club',
    condition: {
      type: 'and',
      conditions: [
        { type: 'flag_equals', flagId: MOVIE_FLAGS.act2StudioUnlocked, value: true },
        { type: 'flag_equals', flagId: MOVIE_FLAGS.act2BackstageUnlocked, value: false },
        {
          type: 'or',
          conditions: [
            { type: 'character_has_trait', characterId: 'ACTIVE', trait: 'trait_social' },
            { type: 'character_has_trait', characterId: 'ACTIVE', trait: 'trait_research' },
            { type: 'character_has_trait', characterId: 'ACTIVE', trait: 'trait_athletic' },
            { type: 'character_has_trait', characterId: 'ACTIVE', trait: 'trait_lockpick' },
          ],
        },
      ],
    },
    effects: [
      { type: 'set_flag', flagId: MOVIE_FLAGS.act2BackstageUnlocked, value: true },
      { type: 'set_flag', flagId: MOVIE_FLAGS.act2DamianFairDeal, value: true },
    ],
  },
  {
    id: 'puzle_a2_recuperar_cara_b',
    requiredRoom: 'scene_soho_label',
    condition: {
      type: 'and',
      conditions: [
        { type: 'flag_equals', flagId: MOVIE_FLAGS.act2BackstageUnlocked, value: true },
        { type: 'flag_equals', flagId: MOVIE_FLAGS.act2SideBRecovered, value: false },
        { type: 'party_has_item', itemId: MOVIE_ITEMS.sideBConfession },
      ],
    },
    effects: [{ type: 'set_flag', flagId: MOVIE_FLAGS.act2SideBRecovered, value: true }],
  },

  // ACTO III (1997-09)
  {
    id: 'puzle_a3_velorio_barney_pub',
    requiredRoom: 'scene_camden_pub',
    condition: {
      type: 'and',
      conditions: [
        { type: 'flag_equals', flagId: MOVIE_FLAGS.act2SideBRecovered, value: true },
        { type: 'flag_equals', flagId: MOVIE_FLAGS.act3BarneyWakeHonored, value: false },
        { type: 'party_has_item', itemId: MOVIE_ITEMS.barneyPick },
        {
          type: 'or',
          conditions: [
            { type: 'character_has_trait', characterId: 'ACTIVE', trait: 'trait_technical' },
            { type: 'character_has_trait', characterId: 'ACTIVE', trait: 'trait_social' },
            { type: 'character_has_trait', characterId: 'ACTIVE', trait: 'trait_stealth' },
            { type: 'character_has_trait', characterId: 'ACTIVE', trait: 'trait_research' },
          ],
        },
      ],
    },
    effects: [
      { type: 'set_flag', flagId: MOVIE_FLAGS.act3BarneyWakeHonored, value: true },
      { type: 'set_flag', flagId: MOVIE_FLAGS.act3TubeUnlocked, value: true },
    ],
  },
  {
    id: 'puzle_a3_reproducir_cara_b_estudio',
    requiredRoom: 'scene_house_studio',
    condition: {
      type: 'and',
      conditions: [
        { type: 'flag_equals', flagId: MOVIE_FLAGS.act3BarneyWakeHonored, value: true },
        { type: 'flag_equals', flagId: MOVIE_FLAGS.act3SideBPlayedTogether, value: false },
        { type: 'party_has_item', itemId: MOVIE_ITEMS.sideBConfession },
      ],
    },
    effects: [{ type: 'set_flag', flagId: MOVIE_FLAGS.act3SideBPlayedTogether, value: true }],
  },
  {
    id: 'puzle_a3_amanecer_primrose_hill',
    requiredRoom: 'scene_primrose_hill',
    condition: {
      type: 'and',
      conditions: [
        { type: 'flag_equals', flagId: MOVIE_FLAGS.act3SideBPlayedTogether, value: true },
        { type: 'flag_equals', flagId: MOVIE_FLAGS.act3PrimroseDawnReached, value: false },
      ],
    },
    effects: [{ type: 'set_flag', flagId: MOVIE_FLAGS.act3PrimroseDawnReached, value: true }],
  },

  // EPÍLOGO (2024-08): poner el prensado 7" / TDK sobreviviente en el tocadiscos portátil sobre las cajas
  {
    id: 'puzle_ep_regreso_2024',
    requiredRoom: 'scene_house_empty_2024',
    condition: {
      type: 'and',
      conditions: [
        { type: 'flag_equals', flagId: MOVIE_FLAGS.act3PrimroseDawnReached, value: true },
        { type: 'flag_equals', flagId: MOVIE_FLAGS.epilogue2024Returned, value: false },
        { type: 'party_has_item', itemId: MOVIE_ITEMS.rainyDaySevenInch },
      ],
    },
    effects: [{ type: 'set_flag', flagId: MOVIE_FLAGS.epilogue2024Returned, value: true }],
  },
];

export const MOVIE_WORLD_BLUEPRINT: WorldBlueprint = {
  rooms: MOVIE_ROOMS,
  worldPickupRooms: {
    pk_ticket_2024: {
      itemId: MOVIE_ITEMS.sealedBoxTicket,
      ownerId: MOVIE_WORLD_OWNER,
      roomId: 'scene_house_empty_2024',
    },
    pk_deposit_1994: {
      itemId: MOVIE_ITEMS.depositEnvelope,
      ownerId: MOVIE_WORLD_OWNER,
      roomId: 'scene_house_porch',
    },
    pk_simon_key: {
      itemId: MOVIE_ITEMS.simonStudioKey,
      ownerId: MOVIE_WORLD_OWNER,
      roomId: 'scene_house_kitchen',
    },
    pk_polaroid_94: {
      itemId: MOVIE_ITEMS.polaroid1994,
      ownerId: MOVIE_WORLD_OWNER,
      roomId: 'scene_house_roof',
    },
    pk_master_tdk: {
      itemId: MOVIE_ITEMS.masterTapeTdk,
      ownerId: MOVIE_WORLD_OWNER,
      roomId: 'scene_house_living',
    },
    pk_glasto_roll: {
      itemId: MOVIE_ITEMS.glastoFilmRoll,
      ownerId: MOVIE_WORLD_OWNER,
      roomId: 'scene_camden_pub',
    },
    pk_soho_galley: {
      itemId: MOVIE_ITEMS.galleyProofSoho,
      ownerId: MOVIE_WORLD_OWNER,
      roomId: 'scene_soho_phonebox',
    },
    pk_rainy_single: {
      itemId: MOVIE_ITEMS.rainyDaySevenInch,
      ownerId: MOVIE_WORLD_OWNER,
      roomId: 'scene_camden_club',
    },
    pk_side_b: {
      itemId: MOVIE_ITEMS.sideBConfession,
      ownerId: MOVIE_WORLD_OWNER,
      roomId: 'scene_soho_label',
    },
    pk_barney_pick: {
      itemId: MOVIE_ITEMS.barneyPick,
      ownerId: MOVIE_WORLD_OWNER,
      roomId: 'scene_camden_pub',
    },
  },
  puzzles: PUZZLE_ACTIONS,
  createInitialState: createMovieInitialState,
  maxIterations: 48,
  goalCondition: {
    type: 'and',
    conditions: [
      { type: 'flag_equals', flagId: MOVIE_FLAGS.act3PrimroseDawnReached, value: true },
      { type: 'flag_equals', flagId: MOVIE_FLAGS.epilogue2024Returned, value: true },
      { type: 'room_visited', roomId: 'scene_primrose_hill' },
    ],
  },
};

export const MOVIE_ENDINGS: EndingDefinition[] = [
  {
    id: 'ending_there_is_a_light',
    titleKey: 'There Is a Light That Never Goes Out (Final Romántico Pleno)',
    priority: 100,
    condition: {
      type: 'and',
      conditions: [
        { type: 'flag_equals', flagId: MOVIE_FLAGS.epilogue2024Returned, value: true },
        { type: 'flag_equals', flagId: MOVIE_FLAGS.act3SideBPlayedTogether, value: true },
        { type: 'flag_equals', flagId: MOVIE_FLAGS.act2GlastoPhotosDeveloped, value: true },
        { type: 'flag_equals', flagId: MOVIE_FLAGS.act2GalleyStopped, value: true },
        { type: 'flag_equals', flagId: MOVIE_FLAGS.act2GalleyPublishedCynical, value: false },
      ],
    },
  },
  {
    id: 'ending_common_people',
    titleKey: 'Common People (Comedia Coral y Sello Independiente)',
    priority: 80,
    condition: {
      type: 'and',
      conditions: [
        { type: 'flag_equals', flagId: MOVIE_FLAGS.epilogue2024Returned, value: true },
        { type: 'flag_equals', flagId: MOVIE_FLAGS.act2DamianFairDeal, value: true },
        { type: 'flag_equals', flagId: MOVIE_FLAGS.act3BarneyWakeHonored, value: true },
        { type: 'flag_equals', flagId: MOVIE_FLAGS.act2GlastoPhotosDeveloped, value: false },
      ],
    },
  },
  {
    id: 'ending_end_of_a_century',
    titleKey: 'End of a Century (Agridulce — Reencuentro Tardío en 2024)',
    priority: 65,
    condition: {
      type: 'and',
      conditions: [
        { type: 'flag_equals', flagId: MOVIE_FLAGS.epilogue2024Returned, value: true },
        { type: 'flag_equals', flagId: MOVIE_FLAGS.act3BarneyWakeHonored, value: true },
        {
          type: 'or',
          conditions: [
            { type: 'flag_equals', flagId: MOVIE_FLAGS.act2GalleyPublishedCynical, value: true },
            { type: 'flag_equals', flagId: MOVIE_FLAGS.act2GalleyStopped, value: false },
          ],
        },
      ],
    },
  },
  {
    id: 'ending_for_tomorrow',
    titleKey: 'For Tomorrow (Crónica Periodística de Época)',
    priority: 50,
    condition: {
      type: 'and',
      conditions: [
        { type: 'flag_equals', flagId: MOVIE_FLAGS.epilogue2024Returned, value: true },
        { type: 'flag_equals', flagId: MOVIE_FLAGS.act2GalleyStopped, value: true },
        { type: 'flag_equals', flagId: MOVIE_FLAGS.act2GlastoPhotosDeveloped, value: true },
        { type: 'flag_equals', flagId: MOVIE_FLAGS.act3SideBPlayedTogether, value: false },
      ],
    },
  },
  {
    id: 'ending_stay_young',
    titleKey: 'Stay Young (Nostalgia Abierta en la Casa de Camden)',
    priority: 10,
    condition: {
      type: 'flag_equals',
      flagId: MOVIE_FLAGS.epilogue2024Returned,
      value: true,
    },
  },
];
