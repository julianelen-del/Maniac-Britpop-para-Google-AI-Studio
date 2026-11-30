import { SoundCue } from '../audio/soundEngine';
import { CHARACTER_CREATIVE_PROFILES } from '../creative/britpopCatalog';
import {
  MOVIE_CUTSCENES,
  MOVIE_ENDINGS,
  MOVIE_FLAGS,
  MOVIE_ITEMS,
  MOVIE_ROOMS,
  MOVIE_ROOM_IDS,
  MOVIE_WORLD_OWNER,
  MovieRoomId,
} from '../creative/movieScriptBlueprint';
import { CURRENT_SAVE_FORMAT_VERSION, GameStateData } from '../data/gameStateData';
import { CutsceneDefinition } from '../engine/cutsceneRunner';
import { EndingEvaluation, evaluateEndings } from '../engine/endingEngine';
import {
  ALL_CHARACTER_IDS,
  CHARACTER_A_ID,
  CHARACTER_B_ID,
  CHARACTER_C_ID,
  CharacterId,
  RoomDefinition,
  Vec2,
} from '../greybox/greyboxLogic';
import {
  PROTAGONIST_ROSTER,
  TraitId,
  getCharacterTraits,
  validatePartySelection,
} from '../party/partyManager';
import { SupportedLocale } from '../persistence/settingsManager';
import { DOOR_LABELS_EN, ROOM_LABELS_EN, TRAIT_BADGES_EN } from '../i18n/britpopLocale';
import {
  ENDING_CARDS_EN,
  HOTSPOTS_EN,
  NPCS_INSPECT_EN,
  PICKUPS_EN,
  PUZZLE_MESSAGES_EN,
  getCampaignActBadgeEn,
  getCompanionBanterEn,
  getNpcDialogueEn,
  getRoomDynamicVisualsEn,
} from '../i18n/campaignLocaleEn';
import { ACT_ONE_EXTRA_FLAGS, ACT1_ROOF_PACT_CUTSCENE, PROLOGUE_TO_ACT1_CUTSCENE } from './actOnePlayable';

export type CampaignActIndex = 0 | 1 | 2 | 3 | 4;

export const CAMPAIGN_ACT_VAR = 'campaign_act';

export const CAMPAIGN_EXTRA_FLAGS = {
  ...ACT_ONE_EXTRA_FLAGS,
  panasonicChecked1995: 'c_panasonic_checked_1995',
  berwickNoteRead1995: 'c_berwick_note_read_1995',
  mickBreakerTips1995: 'c_mick_breaker_tips_1995',
  traceyGuestlistDeal1995: 'c_tracey_guestlist_deal_1995',
  damianConfessionHeard1995: 'c_damian_confession_heard_1995',
  gidClubChat1995: 'c_gid_club_chat_1995',
  act2Completed: 'c_act2_completed',
  barneyAudenToast1997: 'c_barney_auden_toast_1997',
  act3Completed: 'c_act3_completed',
} as const;

export const CAMPAIGN_ROOM_LABELS: Record<MovieRoomId, string> = {
  scene_house_empty_2024: 'Casa Vacía · 27 Ago 2024',
  scene_house_porch: 'Porche & Quiosco de Mrs. Patel',
  scene_house_living: 'El Living Caótico',
  scene_house_kitchen: 'Cocina y Pizarrón',
  scene_house_studio: 'Estudio Tascam (Sótano)',
  scene_house_attic: 'Buhardilla & Cuarto Oscuro',
  scene_house_roof: 'Tejado sobre Chalk Farm',
  scene_camden_pub: 'Pub The Stag (Camden)',
  scene_camden_records: 'Disquería Vinyl Exchange',
  scene_camden_tube: 'Metro Camden Town',
  scene_camden_club: 'Club The Underworld',
  scene_soho_phonebox: 'Callejón Berwick Street',
  scene_soho_press: 'Redacción Melody Maker / Select',
  scene_soho_label: 'Sello Rainy Day Records',
  scene_primrose_hill: 'Primrose Hill · Amanecer',
};

export function getCampaignRoomLabel(
  roomId: MovieRoomId,
  locale: SupportedLocale = 'es',
): string {
  if (locale === 'en') {
    return ROOM_LABELS_EN[roomId] ?? CAMPAIGN_ROOM_LABELS[roomId] ?? roomId;
  }
  return CAMPAIGN_ROOM_LABELS[roomId] ?? roomId;
}

export interface CampaignStageHotspot {
  id: string;
  roomId: MovieRoomId;
  acts: CampaignActIndex[];
  label: string;
  pos: Vec2;
  lookText: string;
  useText: string;
  puzzleId?:
    | 'puzle_pr_01_abrir_caja_2024'
    | 'puzle_a1_buzon_fianza'
    | 'puzle_a1_descifrar_simon'
    | 'puzle_a2_ventilar_revelado'
    | 'puzle_a2_revelar_glastonbury'
    | 'puzle_a2_rescate_master_nidge'
    | 'puzle_a2_frenar_galera_soho'
    | 'puzle_a2_pase_underworld_y_damian'
    | 'puzle_a2_recuperar_cara_b'
    | 'puzle_a3_velorio_barney_pub'
    | 'puzle_a3_reproducir_cara_b_estudio'
    | 'puzle_a3_amanecer_primrose_hill'
    | 'puzle_ep_regreso_2024';
  flagToSet?: string;
}

export interface CampaignStagePickup {
  itemId: string;
  roomId: MovieRoomId;
  acts: CampaignActIndex[];
  pos: Vec2;
  label: string;
  shortDesc: string;
  inspectText: string;
}

export type CampaignNpcId =
  | 'npc_patel'
  | 'npc_barney'
  | 'npc_nidge'
  | 'npc_gid'
  | 'npc_mick'
  | 'npc_tracey'
  | 'npc_tamsin'
  | 'npc_damian';

export interface CampaignStageNpc {
  id: CampaignNpcId;
  name: string;
  role: string;
  roomId: MovieRoomId;
  acts: CampaignActIndex[];
  pos: Vec2;
  inspectText: string;
}

export interface CampaignDialogueOption {
  id: string;
  label: string;
  action:
    | 'patel_help'
    | 'barney_tip'
    | 'nidge_deliver_master'
    | 'tamsin_stop_galley'
    | 'tamsin_publish_cynical'
    | 'tracey_guestlist'
    | 'mick_breaker_tip'
    | 'gid_talk'
    | 'damian_recover_sideb'
    | 'close';
}

export interface CampaignStageDialogue {
  speakerLabel: string;
  text: string;
  options: CampaignDialogueOption[];
}

export function getCampaignAct(state: GameStateData): CampaignActIndex {
  const raw = state.variables[CAMPAIGN_ACT_VAR];
  if (raw === 0 || raw === 1 || raw === 2 || raw === 3 || raw === 4) {
    return raw;
  }
  if (state.flags[MOVIE_FLAGS.act3PrimroseDawnReached] === true) return 4;
  if (state.flags[MOVIE_FLAGS.act2SideBRecovered] === true) return 3;
  if (state.flags[MOVIE_FLAGS.act1CutscenePactPlayed] === true) return 2;
  if (state.flags[MOVIE_FLAGS.opened2024Box] === true) return 1;
  return 0;
}

export function getCampaignActBadge(
  act: CampaignActIndex,
  locale: SupportedLocale = 'es',
): string {
  if (locale === 'en') {
    return getCampaignActBadgeEn(act);
  }
  switch (act) {
    case 0:
      return "Prólogo · Martes 27 ago 2024 (Anuncio Oasis Live '25)";
    case 1:
      return 'Acto I · Abril de 1994 (Chalcot Road, Camden)';
    case 2:
      return 'Acto II · 11–14 ago 1995 (Blur vs. Oasis & 500 Vinilos)';
    case 3:
      return 'Acto III · Septiembre de 1997 (El Velorio & Primrose Hill)';
    case 4:
      return 'Epílogo · Martes 27 ago 2024 (Última Mudanza en Camden)';
  }
}

export function getRoomDynamicVisuals(
  roomId: MovieRoomId,
  act: CampaignActIndex,
  locale: SupportedLocale = 'es',
): { title: string; subtitle: string; colors: RoomDefinition['colors'] } {
  const defaults = MOVIE_ROOMS[roomId];
  const paletteMap: Record<MovieRoomId, RoomDefinition['colors']> = {
    scene_house_empty_2024: {
      background: 'rgb(34, 38, 46)',
      floor: 'rgb(64, 62, 60)',
      backWallBand: 'rgb(20, 23, 28)',
      walkArea: 'rgb(78, 75, 72)',
      accentPanel: 'rgb(48, 53, 64)',
    },
    scene_house_porch: {
      background: 'rgb(41, 46, 54)',
      floor: 'rgb(69, 64, 58)',
      backWallBand: 'rgb(22, 25, 30)',
      walkArea: 'rgb(84, 77, 70)',
      accentPanel: 'rgb(56, 62, 72)',
    },
    scene_house_living: {
      background: 'rgb(48, 39, 44)',
      floor: 'rgb(76, 60, 52)',
      backWallBand: 'rgb(25, 20, 24)',
      walkArea: 'rgb(92, 72, 62)',
      accentPanel: 'rgb(64, 51, 58)',
    },
    scene_house_kitchen: {
      background: 'rgb(38, 49, 45)',
      floor: 'rgb(64, 72, 63)',
      backWallBand: 'rgb(19, 25, 23)',
      walkArea: 'rgb(78, 88, 76)',
      accentPanel: 'rgb(49, 63, 57)',
    },
    scene_house_studio: {
      background: 'rgb(30, 34, 48)',
      floor: 'rgb(52, 54, 66)',
      backWallBand: 'rgb(16, 18, 28)',
      walkArea: 'rgb(66, 68, 82)',
      accentPanel: 'rgb(44, 50, 72)',
    },
    scene_house_attic: {
      background: 'rgb(45, 34, 46)',
      floor: 'rgb(68, 54, 68)',
      backWallBand: 'rgb(22, 16, 24)',
      walkArea: 'rgb(82, 66, 82)',
      accentPanel: 'rgb(68, 42, 60)',
    },
    scene_house_roof: {
      background: 'rgb(29, 36, 54)',
      floor: 'rgb(54, 58, 68)',
      backWallBand: 'rgb(18, 22, 34)',
      walkArea: 'rgb(68, 73, 86)',
      accentPanel: 'rgb(40, 49, 72)',
    },
    scene_camden_pub: {
      background: 'rgb(52, 37, 34)',
      floor: 'rgb(78, 56, 46)',
      backWallBand: 'rgb(28, 19, 18)',
      walkArea: 'rgb(94, 68, 56)',
      accentPanel: 'rgb(68, 47, 42)',
    },
    scene_camden_records: {
      background: 'rgb(44, 42, 34)',
      floor: 'rgb(70, 62, 48)',
      backWallBand: 'rgb(24, 22, 18)',
      walkArea: 'rgb(86, 76, 60)',
      accentPanel: 'rgb(64, 56, 42)',
    },
    scene_camden_tube: {
      background: 'rgb(32, 38, 46)',
      floor: 'rgb(58, 60, 64)',
      backWallBand: 'rgb(18, 22, 28)',
      walkArea: 'rgb(74, 76, 80)',
      accentPanel: 'rgb(46, 56, 68)',
    },
    scene_camden_club: {
      background: 'rgb(38, 28, 44)',
      floor: 'rgb(58, 44, 60)',
      backWallBand: 'rgb(20, 14, 24)',
      walkArea: 'rgb(74, 56, 76)',
      accentPanel: 'rgb(58, 38, 66)',
    },
    scene_soho_phonebox: {
      background: 'rgb(36, 34, 44)',
      floor: 'rgb(60, 56, 62)',
      backWallBand: 'rgb(18, 17, 24)',
      walkArea: 'rgb(76, 70, 78)',
      accentPanel: 'rgb(72, 30, 34)',
    },
    scene_soho_press: {
      background: 'rgb(42, 46, 50)',
      floor: 'rgb(66, 68, 70)',
      backWallBand: 'rgb(22, 24, 28)',
      walkArea: 'rgb(82, 84, 86)',
      accentPanel: 'rgb(54, 62, 68)',
    },
    scene_soho_label: {
      background: 'rgb(46, 38, 32)',
      floor: 'rgb(72, 60, 48)',
      backWallBand: 'rgb(24, 20, 16)',
      walkArea: 'rgb(88, 74, 60)',
      accentPanel: 'rgb(72, 54, 40)',
    },
    scene_primrose_hill: {
      background: 'rgb(48, 44, 66)',
      floor: 'rgb(52, 72, 58)',
      backWallBand: 'rgb(28, 26, 42)',
      walkArea: 'rgb(66, 88, 72)',
      accentPanel: 'rgb(78, 64, 92)',
    },
  };

  if (locale === 'en') {
    const enCopy = getRoomDynamicVisualsEn(roomId, act);
    return {
      title: enCopy.title,
      subtitle: enCopy.subtitle,
      colors: paletteMap[roomId],
    };
  }

  if (roomId === 'scene_house_empty_2024' && act === 4) {
    return {
      title: 'EPÍLOGO · CASA VACÍA DE CAMDEN (27 AGOSTO 2024)',
      subtitle:
        'Todo está embalado otra vez. Poné el single 7" de Rainy Day Records en el tocadiscos portátil.',
      colors: paletteMap[roomId],
    };
  }
  if (roomId === 'scene_camden_pub' && act === 3) {
    return {
      title: 'PUB THE STAG · VELORIO DE BARNEY MOSS (SEPTIEMBRE 1997)',
      subtitle:
        'Pintas llenas sobre el paño verde, Never Mind the Buzzcocks apagado y un poema estilo Auden en la barra.',
      colors: paletteMap[roomId],
    };
  }
  if (roomId === 'scene_house_living' && act === 1) {
    return {
      title: 'EL LIVING CAÓTICO · ABRIL 1994 (PRE-PARKLIFE)',
      subtitle:
        'Colchones en el suelo, caldera muerta a lo Withnail & I y Radio 1 pasando John Peel Sessions.',
      colors: paletteMap[roomId],
    };
  }
  if (roomId === 'scene_house_attic' && act === 2) {
    return {
      title: 'CUARTO OSCURO DE CLEO · AGOSTO 1995',
      subtitle:
        'Luz roja de seguridad y cubetas Ilford cargadas de químicos. Ventilá la claraboya antes de revelar.',
      colors: paletteMap[roomId],
    };
  }

  return {
    title: defaults.title,
    subtitle: defaults.subtitle,
    colors: paletteMap[roomId],
  };
}

export const CAMPAIGN_HOTSPOTS: CampaignStageHotspot[] = [
  // PRÓLOGO (Act 0)
  {
    id: 'hotspot_radio_2024',
    roomId: 'scene_house_empty_2024',
    acts: [0],
    label: "RADIO BBC (OASIS LIVE '25)",
    pos: { x: 350, y: 515 },
    lookText:
      'Martes 27 de agosto de 2024: Liam y Noel acaban de anunciar gira juntos después de quince años.',
    useText:
      'Subís el volumen entre las cajas embaladas: el eco de los noventa vuelve a llenar la sala vacía.',
    flagToSet: CAMPAIGN_EXTRA_FLAGS.oasisNewsHeard2024,
  },
  {
    id: 'hotspot_sealed_box_2024',
    roomId: 'scene_house_empty_2024',
    acts: [0],
    label: 'CAJA SELLADA DE 1997',
    pos: { x: 860, y: 530 },
    lookText:
      'Caja de cartón con cinta amarilla de 1997 y un candado pequeño de latón. Adentro suena algo suelto.',
    useText: 'Intentás abrir el candado de la caja sellada.',
    puzzleId: 'puzle_pr_01_abrir_caja_2024',
  },

  // ACTO I (Abril 1994)
  {
    id: 'hotspot_mailbox_1994',
    roomId: 'scene_house_porch',
    acts: [1],
    label: 'BUZÓN TRABADO DE CHALCOT RD',
    pos: { x: 470, y: 515 },
    lookText:
      'La boca de latón está oxidada: asoma el sobre rojo de fianza y un ticket de empeño de Simon.',
    useText: 'Revisás cómo rescatar el sobre trabado sin romper la puerta.',
    puzzleId: 'puzle_a1_buzon_fianza',
  },
  {
    id: 'hotspot_peel_deck_1994',
    roomId: 'scene_house_living',
    acts: [1],
    label: 'JOHN PEEL & TRAINSPOTTING (1993)',
    pos: { x: 420, y: 515 },
    lookText:
      'Sobre el radiador muerto ("We\'ve gone on holiday by mistake") descansan la novela Trainspotting (1993) y una TDK de Radio 1.',
    useText:
      'Rebobinás Radio 1: suena el single recién salido de unos tal Oasis ("Supersonic") y una nota de Jude.',
    flagToSet: CAMPAIGN_EXTRA_FLAGS.peelSessionHeard1994,
  },
  {
    id: 'hotspot_simon_top5_1994',
    roomId: 'scene_house_living',
    acts: [1],
    label: 'LISTA "TOP 5 DE SIMON"',
    pos: { x: 840, y: 520 },
    lookText:
      'Papel pegado al televisor: "Top 5 cintas que arruinaron mi juventud". Atrás figura una pista del candado.',
    useText:
      'Anotás la clave de Simon: año de Spike Island (1990) + fecha de Wembley en Fever Pitch.',
    flagToSet: CAMPAIGN_EXTRA_FLAGS.simonTop5Read1994,
  },
  {
    id: 'hotspot_simon_lockbox_1994',
    roomId: 'scene_house_kitchen',
    acts: [1],
    label: 'MALETÍN DE SIMON Y FEVER PITCH',
    pos: { x: 860, y: 525 },
    lookText:
      'Junto al ejemplar gastado de Fever Pitch (1992) hay una caja metálica cerrada con clave.',
    useText: 'Intentás abrir el maletín de Simon Sterling.',
    puzzleId: 'puzle_a1_descifrar_simon',
  },
  {
    id: 'hotspot_attic_fanzines_1994',
    roomId: 'scene_house_attic',
    acts: [1],
    label: 'MESA DE FANZINES DE BRISTOL',
    pos: { x: 520, y: 525 },
    lookText:
      'Recortes de Select, tijeras y casetes de Massive Attack y PJ Harvey para equilibrar tanto britpop.',
    useText: 'Entre los recortes aparece el recibo del taxi que Simon tomó a las 5 AM.',
  },

  // ACTO II (Agosto 1995)
  {
    id: 'hotspot_panasonic_1995',
    roomId: 'scene_house_living',
    acts: [2],
    label: 'CONTESTADOR PANASONIC (0 MENSAJES)',
    pos: { x: 430, y: 515 },
    lookText:
      'La luz roja titila "00". El cable pasó justo por donde Gid enchufó su ampli de ensayo.',
    useText:
      'Rebobinás el contestador: solo queda el pitido de un mensaje borrado por accidente sin que nadie lo notara.',
    flagToSet: CAMPAIGN_EXTRA_FLAGS.panasonicChecked1995,
  },
  {
    id: 'hotspot_skylight_vent',
    roomId: 'scene_house_attic',
    acts: [2],
    label: 'CLARABOYA & EXTRACTOR DEL TEJADO',
    pos: { x: 870, y: 515 },
    lookText:
      'La traba de la claraboya está atascada por la pintura vieja; sin abrirla, los químicos de Ilford cargan el aire.',
    useText: 'Intentás abrir la claraboya para ventilar el cuarto oscuro.',
    puzzleId: 'puzle_a2_ventilar_revelado',
  },
  {
    id: 'hotspot_darkroom_trays',
    roomId: 'scene_house_attic',
    acts: [2],
    label: 'CUBETAS ILFORD HP5 (GLASTONBURY)',
    pos: { x: 450, y: 525 },
    lookText:
      'Bandejas de revelador y fijador bajo luz roja. Huelen fuerte si la claraboya sigue cerrada.',
    useText: 'Te acercás a revelar la tira de contactos de Glastonbury \'95.',
    puzzleId: 'puzle_a2_revelar_glastonbury',
  },
  {
    id: 'hotspot_nidge_counter',
    roomId: 'scene_camden_records',
    acts: [2],
    label: 'MOSTRADOR Y LLAVE DEL SÓTANO (NIDGE)',
    pos: { x: 830, y: 520 },
    lookText:
      'Sobre la pizarra dice: "COUNTRY HOUSE vs ROLL WITH IT — NO RESERVAS SIN MÁSTER TDK VERIFICADO".',
    useText: 'Negociás con Nidge la entrega del Casete Máster TDK para recuperar la llave del estudio.',
    puzzleId: 'puzle_a2_rescate_master_nidge',
  },
  {
    id: 'hotspot_club_breaker',
    roomId: 'scene_camden_club',
    acts: [2],
    label: 'PASE BACKSTAGE & TABLERO TRIFÁSICO',
    pos: { x: 890, y: 520 },
    lookText:
      'Panel eléctrico junto a la puerta del backstage. Mick Hargreaves gruñe si meten mano sin aislar la fase.',
    useText: 'Coordinás el tablero y la lista de puerta con Tracey y Mick.',
    puzzleId: 'puzle_a2_pase_underworld_y_damian',
  },
  {
    id: 'hotspot_berwick_contact_note',
    roomId: 'scene_soho_phonebox',
    acts: [2],
    label: 'CABINA BT & AVISO DE BERWICK ST',
    pos: { x: 540, y: 520 },
    lookText:
      'Cabina roja cubierta de flyers de Father Ted T1, Before Sunrise y un número de imprenta anotado con marcador.',
    useText:
      'Confirmás el horario de cierre de rotativas de Melody Maker: Tamsin manda la columna en diez minutos.',
    flagToSet: CAMPAIGN_EXTRA_FLAGS.berwickNoteRead1995,
  },
  {
    id: 'hotspot_tamsin_galley_desk',
    roomId: 'scene_soho_press',
    acts: [2],
    label: 'PRUEBA DE GALERA (CIERRE DE IMPRENTA)',
    pos: { x: 860, y: 525 },
    lookText:
      'La columna ácida de Tamsin sobre el escándalo sentimental de Camden y los 500 vinilos espera firma.',
    useText: 'Intentás frenar y suavizar la prueba de galera antes de que baje a imprenta.',
    puzzleId: 'puzle_a2_frenar_galera_soho',
  },
  {
    id: 'hotspot_pressing_crates',
    roomId: 'scene_soho_label',
    acts: [2],
    label: 'CAJAS DE 500 SINGLES 7" MAL PRENSADOS',
    pos: { x: 760, y: 525 },
    lookText:
      'Diez cajas selladas de "Rainy Day Records #004": la Cara B lleva la confesión íntima de Jude de las 3 AM.',
    useText: 'Ayudás a Damian a rastrear las cajas y rescatar la cinta original de Cara B.',
    puzzleId: 'puzle_a2_recuperar_cara_b',
  },

  // ACTO III (Septiembre 1997)
  {
    id: 'hotspot_barney_wake_1997',
    roomId: 'scene_camden_pub',
    acts: [3],
    label: 'MESA DEL VELORIO DE BARNEY MOSS',
    pos: { x: 760, y: 525 },
    lookText:
      'Una pinta intacta sobre una posavasos de The Stag junto a la vieja chaqueta vaquera y un libro de poemas de Auden.',
    useText: 'Levantás la pinta en honor a Barney Moss y desbloqueás la salida hacia Primrose Hill.',
    puzzleId: 'puzle_a3_velorio_barney_pub',
  },
  {
    id: 'hotspot_tascam_1997',
    roomId: 'scene_house_studio',
    acts: [3],
    label: 'TASCAM 4 PISTAS DESMONTADO',
    pos: { x: 640, y: 520 },
    lookText:
      'Sobre cajas de mudanza y copias de OK Computer y The Beach (1996), la grabadora aún conserva corriente.',
    useText: 'Escuchás la Cinta Cara B sin ironías ni contestadores de por medio.',
    puzzleId: 'puzle_a3_reproducir_cara_b_estudio',
  },
  {
    id: 'hotspot_tube_shutter_1997',
    roomId: 'scene_camden_tube',
    acts: [3],
    label: 'REJA NOCTURNA DE NORTHERN LINE',
    pos: { x: 960, y: 520 },
    lookText:
      'Persiana metálica de salida hacia Chalk Farm y Primrose Hill tras el último tren de septiembre del 97.',
    useText: 'Chequeás cómo destrabar el acceso nocturno hacia Primrose Hill.',
    puzzleId: 'puzle_a3_velorio_barney_pub',
  },
  {
    id: 'hotspot_primrose_bench_1997',
    roomId: 'scene_primrose_hill',
    acts: [3],
    label: 'BANCO DE PRIMROSE HILL AL AMANECER',
    pos: { x: 640, y: 520 },
    lookText:
      'Desde la colina se ve todo el norte de Londres despertando en septiembre de 1997, con el contrato de Chalcot Road en la mano.',
    useText: 'Dejás las llaves del pasado y mirás amanecer sobre Camden para cerrar el ciclo.',
    puzzleId: 'puzle_a3_amanecer_primrose_hill',
  },

  // EPÍLOGO (Act 4 - 27 ago 2024)
  {
    id: 'hotspot_epilogue_turntable_2024',
    roomId: 'scene_house_empty_2024',
    acts: [4],
    label: 'TOCADISCOS PORTÁTIL & PRENSADO 7"',
    pos: { x: 640, y: 525 },
    lookText:
      'Sobre la última caja abierta descansa el tocadiscos portátil. Solo falta apoyar el single 7" de 1995 y bajar la púa.',
    useText: 'Ponés a girar la Cara B del 7" de Rainy Day Records en agosto de 2024.',
    puzzleId: 'puzle_ep_regreso_2024',
  },
];

export const CAMPAIGN_PICKUPS: CampaignStagePickup[] = [
  {
    itemId: MOVIE_ITEMS.sealedBoxTicket,
    roomId: 'scene_house_empty_2024',
    acts: [0],
    pos: { x: 620, y: 550 },
    label: 'Resguardo de Mrs. Patel (1994)',
    shortDesc: 'Ticket amarillento pegado debajo de una caja de vinilos',
    inspectText:
      'Ticket Nº 0494 de "Patel Newsagents & Photo, Chalcot Road". Al dorso dice: "No tirar antes de que vuelvan".',
  },
  {
    itemId: MOVIE_ITEMS.depositEnvelope,
    roomId: 'scene_house_porch',
    acts: [1],
    pos: { x: 535, y: 550 },
    label: 'Sobre de Fianza & Ticket de Empeño',
    shortDesc: 'Sobre rojo del casero con resguardo del ampli empeñado',
    inspectText:
      'Simon empeñó el ampli compartido por £180 en Camden High St y dejó este resguardo para evitar el desalojo.',
  },
  {
    itemId: MOVIE_ITEMS.simonStudioKey,
    roomId: 'scene_house_kitchen',
    acts: [1],
    pos: { x: 390, y: 550 },
    label: 'Cinta Virgen & Llave del Sótano',
    shortDesc: 'Sony UX-S + llave numerada del sótano de 1994',
    inspectText:
      'La llave original del sótano de ensayo (antes de que Nidge cambie el candado en el 95).',
  },
  {
    itemId: MOVIE_ITEMS.polaroid1994,
    roomId: 'scene_house_roof',
    acts: [1],
    pos: { x: 640, y: 545 },
    label: 'Polaroid del Pacto (Abril 1994)',
    shortDesc: 'Foto sacada bajo la llovizna en el tejado de Chalk Farm',
    inspectText:
      'Los seis apretados contra la chimenea. Pippa sonríe mirando a Jude mientras sostiene el paraguas.',
  },
  {
    itemId: MOVIE_ITEMS.masterTapeTdk,
    roomId: 'scene_house_living',
    acts: [2],
    pos: { x: 610, y: 550 },
    label: 'Casete Máster TDK ("DEMO 95 / CARA B")',
    shortDesc: 'Cinta máster que Nidge exige para abrir el sótano',
    inspectText:
      'TDK SA-90 de agosto del 95. Damian confundió la copia hermana con esta mezcla en la planta de prensado.',
  },
  {
    itemId: MOVIE_ITEMS.glastoFilmRoll,
    roomId: 'scene_camden_pub',
    acts: [2],
    pos: { x: 470, y: 550 },
    label: 'Carrete 35mm ("Glastonbury 95")',
    shortDesc: 'Rollo Ilford HP5 sin revelar del set de Pulp',
    inspectText:
      'Rollo de junio de 1995 cuando Pulp reemplazó a Stone Roses. Guarda la prueba visual que despeja el malentendido.',
  },
  {
    itemId: MOVIE_ITEMS.galleyProofSoho,
    roomId: 'scene_soho_phonebox',
    acts: [2],
    pos: { x: 330, y: 550 },
    label: 'Prueba de Galera (Melody Maker)',
    shortDesc: 'Galerada de Tamsin Bellamy caída junto a la cabina roja',
    inspectText:
      'Titular provisional: "500 corazones rotos en 45 RPM: crónica de la casa más desordenada de Camden".',
  },
  {
    itemId: MOVIE_ITEMS.rainyDaySevenInch,
    roomId: 'scene_camden_club',
    acts: [2, 3, 4],
    pos: { x: 640, y: 550 },
    label: 'Single 7" Rainy Day (#001/500)',
    shortDesc: 'Vinilo mal prensado con la Cara B equivocada de Jude',
    inspectText:
      'Prensado de prueba de Rainy Day Records (agosto 1995). En la etiqueta blanca alguien tachó el título con birome.',
  },
  {
    itemId: MOVIE_ITEMS.sideBConfession,
    roomId: 'scene_soho_label',
    acts: [2, 3],
    pos: { x: 460, y: 550 },
    label: 'Cinta Cara B (Confesión 3 AM)',
    shortDesc: 'Cinta recuperada de las cajas de Damian Rook',
    inspectText:
      'La grabación íntima que Jude dejó a las tres de la madrugada para Pippa y que terminó por error en la matriz del 7".',
  },
  {
    itemId: MOVIE_ITEMS.barneyPick,
    roomId: 'scene_camden_pub',
    acts: [3],
    pos: { x: 480, y: 550 },
    label: 'Púa Plateada de Barney Moss',
    shortDesc: 'Recuerdo dejado sobre la barra de The Stag en 1997',
    inspectText:
      'Púa gastada grabada "THE STAG 79-97". Barney siempre decía que las buenas bandas se miden por cómo cuidan a su gente.',
  },
];

export const CAMPAIGN_NPCS: CampaignStageNpc[] = [
  {
    id: 'npc_patel',
    name: 'Mrs. Patel',
    role: 'Quiosco y Correo de Chalcot Road',
    roomId: 'scene_house_porch',
    acts: [1, 2],
    pos: { x: 235, y: 525 },
    inspectText:
      'Mrs. Patel ordena Melody Maker, Select y correo certificado con precisión quirúrgica.',
  },
  {
    id: 'npc_barney',
    name: 'Barnaby "Barney" Moss',
    role: 'Ex-roadie veterano en The Stag',
    roomId: 'scene_camden_pub',
    acts: [1, 2],
    pos: { x: 760, y: 525 },
    inspectText:
      'Barney lleva la misma chaqueta vaquera desde 1979 y escucha con paciencia los enredos de Chalcot Road.',
  },
  {
    id: 'npc_nidge',
    name: 'Nigel "Nidge" Henderson',
    role: 'Dueño de Vinyl Exchange',
    roomId: 'scene_camden_records',
    acts: [2],
    pos: { x: 640, y: 525 },
    inspectText:
      'Nidge custodia el candado del sótano con el rigor de quien perdió un máster entero en 1994.',
  },
  {
    id: 'npc_tracey',
    name: "Tracey O'Connor",
    role: 'Jefa de puerta en The Underworld',
    roomId: 'scene_camden_club',
    acts: [2],
    pos: { x: 270, y: 525 },
    inspectText:
      'Tracey sostiene el portapapeles de listas VIP con gesto imperturbable frente a músicos y periodistas.',
  },
  {
    id: 'npc_mick',
    name: 'Mick Hargreaves',
    role: 'Técnico veterano del club',
    roomId: 'scene_camden_club',
    acts: [2],
    pos: { x: 520, y: 525 },
    inspectText:
      'Mick conoce cada cable de 240V de Camden y odia que toquen su tablero sin avisar.',
  },
  {
    id: 'npc_gid',
    name: 'Gideon "Gid" Shaw',
    role: 'Baterista de gira (pareja de Pippa en Acto II)',
    roomId: 'scene_camden_club',
    acts: [2],
    pos: { x: 720, y: 525 },
    inspectText:
      'Gid es genuinamente simpático, lleva baquetas en el bolsillo y nunca nota la tensión entre Jude y Pippa.',
  },
  {
    id: 'npc_tamsin',
    name: 'Tamsin Bellamy',
    role: 'Editora de Melody Maker / Select',
    roomId: 'scene_soho_press',
    acts: [2],
    pos: { x: 610, y: 525 },
    inspectText:
      'Tamsin vive a base de espresso y cierres de edición los martes; cree que una buena frase ácida vale una amistad.',
  },
  {
    id: 'npc_damian',
    name: 'Damian Rook',
    role: 'Fundador de Rainy Day Records',
    roomId: 'scene_soho_label',
    acts: [2],
    pos: { x: 560, y: 525 },
    inspectText:
      'Damian habla a la velocidad de Tony Wilson y acaba de notar que mandó la cinta equivocada a prensar.',
  },
];

export interface CampaignPuzzleOutcome {
  success: boolean;
  message: string;
  cue: SoundCue;
  triggerCutscene?: CutsceneDefinition;
  triggeredHazardId?: 'hazard_darkroom_fumes' | 'hazard_club_breaker' | 'hazard_tube_shutter';
}

export function getLocalizedHotspot(
  hotspot: CampaignStageHotspot,
  locale: SupportedLocale = 'es',
): CampaignStageHotspot {
  if (locale !== 'en') return hotspot;
  const en = HOTSPOTS_EN[hotspot.id];
  if (!en) return hotspot;
  return {
    ...hotspot,
    label: en.label,
    lookText: en.lookText,
    useText: en.useText,
  };
}

export function getLocalizedPickup(
  pickup: CampaignStagePickup,
  locale: SupportedLocale = 'es',
): CampaignStagePickup {
  if (locale !== 'en') return pickup;
  const en = PICKUPS_EN[pickup.itemId];
  if (!en) return pickup;
  return {
    ...pickup,
    label: en.label,
    shortDesc: en.shortDesc,
    inspectText: en.inspectText,
  };
}

export function getLocalizedPickupLabel(
  itemId: string,
  locale: SupportedLocale = 'es',
): string {
  if (locale === 'en' && PICKUPS_EN[itemId]) {
    return PICKUPS_EN[itemId].label;
  }
  return CAMPAIGN_PICKUPS.find((p) => p.itemId === itemId)?.label ?? itemId;
}

export function getLocalizedPickupInspect(
  itemId: string,
  locale: SupportedLocale = 'es',
): string {
  if (locale === 'en' && PICKUPS_EN[itemId]) {
    return PICKUPS_EN[itemId].inspectText;
  }
  return CAMPAIGN_PICKUPS.find((p) => p.itemId === itemId)?.inspectText ?? itemId;
}

export function getLocalizedNpc(
  npc: CampaignStageNpc,
  locale: SupportedLocale = 'es',
): CampaignStageNpc {
  if (locale !== 'en') return npc;
  const enInspect = NPCS_INSPECT_EN[npc.id];
  if (!enInspect) return npc;
  return {
    ...npc,
    inspectText: enInspect,
  };
}

export function getLocalizedDoorLabel(
  door: { id: string; label: string },
  locale: SupportedLocale = 'es',
): string {
  if (locale === 'en' && DOOR_LABELS_EN[door.id]) {
    return DOOR_LABELS_EN[door.id];
  }
  return door.label;
}

export function attemptCampaignPuzzle(
  puzzleId: NonNullable<CampaignStageHotspot['puzzleId']>,
  state: GameStateData,
  actorId: CharacterId,
  locale: SupportedLocale = 'es',
): { effects?: Array<{ flagId: string; value: boolean }>; outcome: CampaignPuzzleOutcome } {
  const traits = getCharacterTraits(actorId);
  const partyHas = (itemId: string) =>
    state.selected_character_ids.some((cid) => (state.inventories[cid] ?? []).includes(itemId));
  const actorName = PROTAGONIST_ROSTER.find((p) => p.id === actorId)?.label ?? actorId;

  const res = attemptCampaignPuzzleEs(puzzleId, state, actorId, actorName, traits, partyHas);
  if (locale !== 'en') {
    return res;
  }

  const enCopy = PUZZLE_MESSAGES_EN[puzzleId];
  if (!enCopy) return res;

  const fmt = (tpl: string) => tpl.replace(/\{actor\}/g, actorName);
  if (res.outcome.success) {
    return {
      ...res,
      outcome: {
        ...res.outcome,
        message: fmt(enCopy.success),
      },
    };
  }
  if (res.outcome.cue === 'step') {
    return {
      ...res,
      outcome: {
        ...res.outcome,
        message: fmt(enCopy.alreadyDone),
      },
    };
  }

  const missingItemOrderMatters =
    puzzleId === 'puzle_a2_revelar_glastonbury'
      ? state.flags[MOVIE_FLAGS.act2DarkroomVentilated] === true && !partyHas(MOVIE_ITEMS.glastoFilmRoll)
      : puzzleId === 'puzle_a2_recuperar_cara_b'
        ? state.flags[MOVIE_FLAGS.act2BackstageUnlocked] === true && !partyHas(MOVIE_ITEMS.sideBConfession)
        : !partyHas(
            puzzleId === 'puzle_pr_01_abrir_caja_2024'
              ? MOVIE_ITEMS.sealedBoxTicket
              : puzzleId === 'puzle_a1_buzon_fianza'
                ? MOVIE_ITEMS.depositEnvelope
                : puzzleId === 'puzle_a1_descifrar_simon'
                  ? MOVIE_ITEMS.simonStudioKey
                  : puzzleId === 'puzle_a2_rescate_master_nidge'
                    ? MOVIE_ITEMS.masterTapeTdk
                    : puzzleId === 'puzle_a2_frenar_galera_soho'
                      ? MOVIE_ITEMS.galleyProofSoho
                      : puzzleId === 'puzle_a3_velorio_barney_pub'
                        ? MOVIE_ITEMS.barneyPick
                        : puzzleId === 'puzle_a3_reproducir_cara_b_estudio'
                          ? MOVIE_ITEMS.sideBConfession
                          : puzzleId === 'puzle_ep_regreso_2024'
                            ? MOVIE_ITEMS.rainyDaySevenInch
                            : '',
          );

  const enMsg =
    missingItemOrderMatters && enCopy.missingItem ? enCopy.missingItem : enCopy.missingTrait;

  return {
    ...res,
    outcome: {
      ...res.outcome,
      message: fmt(enMsg || res.outcome.message),
    },
  };
}

function attemptCampaignPuzzleEs(
  puzzleId: NonNullable<CampaignStageHotspot['puzzleId']>,
  state: GameStateData,
  _actorId: CharacterId,
  actorName: string,
  traits: TraitId[],
  partyHas: (itemId: string) => boolean,
): { effects?: Array<{ flagId: string; value: boolean }>; outcome: CampaignPuzzleOutcome } {

  switch (puzzleId) {
    case 'puzle_pr_01_abrir_caja_2024': {
      if (state.flags[MOVIE_FLAGS.opened2024Box] === true) {
        return { outcome: { success: false, cue: 'step', message: 'La caja de 1997 ya está abierta.' } };
      }
      if (!partyHas(MOVIE_ITEMS.sealedBoxTicket)) {
        return {
          outcome: {
            success: false,
            cue: 'locked',
            message: 'Recogé primero el Resguardo de Mrs. Patel (1994) tirado junto a las cajas.',
          },
        };
      }
      const canLockOrTech = traits.includes('trait_lockpick') || traits.includes('trait_technical');
      const canResearchOrSocial = traits.includes('trait_research') || traits.includes('trait_social');
      if (!canLockOrTech && !canResearchOrSocial) {
        return {
          outcome: {
            success: false,
            cue: 'locked',
            message: `${actorName} necesita ayuda técnica, cerrajera, pesquisa o trato social para abrir la caja.`,
          },
        };
      }
      return {
        effects: [{ flagId: MOVIE_FLAGS.opened2024Box, value: true }],
        outcome: {
          success: true,
          cue: 'unlock',
          message: `${actorName} abre la Caja Sellada de 1997. Arranca el recuerdo de abril de 1994.`,
          triggerCutscene: PROLOGUE_TO_ACT1_CUTSCENE,
        },
      };
    }

    case 'puzle_a1_buzon_fianza': {
      if (state.flags[MOVIE_FLAGS.act1MailboxSolved] === true) {
        return {
          outcome: { success: false, cue: 'step', message: 'El sobre de fianza ya está a salvo.' },
        };
      }
      if (!partyHas(MOVIE_ITEMS.depositEnvelope)) {
        return {
          outcome: {
            success: false,
            cue: 'locked',
            message: 'Agarrá primero el Sobre de Fianza & Ticket de Empeño del porche.',
          },
        };
      }
      const ok =
        traits.includes('trait_lockpick') ||
        traits.includes('trait_athletic') ||
        traits.includes('trait_technical') ||
        traits.includes('trait_social');
      if (!ok) {
        return {
          outcome: {
            success: false,
            cue: 'locked',
            message: `${actorName} no logra destrabar el buzón sin ayuda de otro miembro del grupo.`,
          },
        };
      }
      const readyForPact = state.flags[MOVIE_FLAGS.act1SimonMysterySolved] === true;
      return {
        effects: [{ flagId: MOVIE_FLAGS.act1MailboxSolved, value: true }],
        outcome: {
          success: true,
          cue: 'unlock',
          message: `${actorName} rescata la fianza y evita el desalojo de abril del 94.`,
          triggerCutscene: readyForPact ? ACT1_ROOF_PACT_CUTSCENE : undefined,
        },
      };
    }

    case 'puzle_a1_descifrar_simon': {
      if (state.flags[MOVIE_FLAGS.act1SimonMysterySolved] === true) {
        return {
          outcome: { success: false, cue: 'step', message: 'Ya descifraron la fuga de Simon Sterling.' },
        };
      }
      if (!partyHas(MOVIE_ITEMS.simonStudioKey)) {
        return {
          outcome: {
            success: false,
            cue: 'locked',
            message: 'Recogé primero la Cinta Virgen & Llave del Sótano junto a la mesa.',
          },
        };
      }
      const ok =
        traits.includes('trait_research') ||
        traits.includes('trait_stealth') ||
        traits.includes('trait_social') ||
        traits.includes('trait_lockpick');
      if (!ok) {
        return {
          outcome: {
            success: false,
            cue: 'locked',
            message: `${actorName} necesita pesquisa, sigilo, trato social o cerrajero para el maletín.`,
          },
        };
      }
      const readyForPact = state.flags[MOVIE_FLAGS.act1MailboxSolved] === true;
      return {
        effects: [
          { flagId: MOVIE_FLAGS.act1SimonMysterySolved, value: true },
          ...(readyForPact ? [{ flagId: CAMPAIGN_EXTRA_FLAGS.act1Completed, value: true }] : []),
        ],
        outcome: {
          success: true,
          cue: 'unlock',
          message: `${actorName} abre el maletín de Simon y asegura la llave original del sótano.`,
          triggerCutscene: readyForPact ? ACT1_ROOF_PACT_CUTSCENE : undefined,
        },
      };
    }

    case 'puzle_a2_ventilar_revelado': {
      if (state.flags[MOVIE_FLAGS.act2DarkroomVentilated] === true) {
        return {
          outcome: { success: false, cue: 'step', message: 'La claraboya ya ventila el cuarto oscuro.' },
        };
      }
      const ok =
        traits.includes('trait_technical') ||
        traits.includes('trait_athletic') ||
        traits.includes('trait_stealth') ||
        traits.includes('trait_research');
      if (!ok) {
        return {
          outcome: {
            success: false,
            cue: 'locked',
            message: `${actorName} no alcanza ni destraba el extractor; probá con otro miembro del equipo.`,
          },
        };
      }
      return {
        effects: [{ flagId: MOVIE_FLAGS.act2DarkroomVentilated, value: true }],
        outcome: {
          success: true,
          cue: 'unlock',
          message: `${actorName} abre la claraboya hacia el tejado: el aire del cuarto oscuro ya es seguro.`,
        },
      };
    }

    case 'puzle_a2_revelar_glastonbury': {
      if (state.flags[MOVIE_FLAGS.act2GlastoPhotosDeveloped] === true) {
        return {
          outcome: { success: false, cue: 'step', message: 'La hoja de contactos ya fue revelada.' },
        };
      }
      if (state.flags[MOVIE_FLAGS.act2DarkroomVentilated] !== true) {
        return {
          outcome: {
            success: false,
            cue: 'locked',
            message: `¡Vapores tóxicos de revelador! ${actorName} cayó aturdido por no abrir antes la claraboya.`,
            triggeredHazardId: 'hazard_darkroom_fumes',
          },
        };
      }
      if (!partyHas(MOVIE_ITEMS.glastoFilmRoll)) {
        return {
          outcome: {
            success: false,
            cue: 'locked',
            message: 'Necesitás traer primero el Carrete 35mm ("Glastonbury 95") desde el pub The Stag.',
          },
        };
      }
      return {
        effects: [
          { flagId: MOVIE_FLAGS.act2GlastoPhotosDeveloped, value: true },
          { flagId: MOVIE_FLAGS.act2CutsceneContactSheetPlayed, value: true },
        ],
        outcome: {
          success: true,
          cue: 'pickup',
          message: `${actorName} revela la hoja de contactos: Jude sí fue a esperar a Pippa bajo la lluvia de Glastonbury.`,
          triggerCutscene: MOVIE_CUTSCENES[2],
        },
      };
    }

    case 'puzle_a2_rescate_master_nidge': {
      if (state.flags[MOVIE_FLAGS.act2StudioUnlocked] === true) {
        return {
          outcome: { success: false, cue: 'step', message: 'Nidge ya devolvió el acceso al estudio.' },
        };
      }
      if (!partyHas(MOVIE_ITEMS.masterTapeTdk)) {
        return {
          outcome: {
            success: false,
            cue: 'locked',
            message: 'Traé primero el Casete Máster TDK desde el living de Chalcot Road.',
          },
        };
      }
      const ok =
        traits.includes('trait_social') ||
        traits.includes('trait_technical') ||
        traits.includes('trait_lockpick') ||
        traits.includes('trait_athletic');
      if (!ok) {
        return {
          outcome: {
            success: false,
            cue: 'locked',
            message: `${actorName} no convence a Nidge; enviá a alguien con trato social, técnica, ganzúa o aguante.`,
          },
        };
      }
      return {
        effects: [
          { flagId: MOVIE_FLAGS.act2MasterDeliveredToNidge, value: true },
          { flagId: MOVIE_FLAGS.act2StudioUnlocked, value: true },
          { flagId: MOVIE_FLAGS.act2CutsceneMisunderstandingPlayed, value: true },
        ],
        outcome: {
          success: true,
          cue: 'unlock',
          message: `${actorName} entrega el Máster TDK a Nidge. ¡Estudio del sótano desbloqueado!`,
          triggerCutscene: MOVIE_CUTSCENES[1],
        },
      };
    }

    case 'puzle_a2_pase_underworld_y_damian': {
      if (state.flags[MOVIE_FLAGS.act2BackstageUnlocked] === true) {
        return {
          outcome: { success: false, cue: 'step', message: 'El backstage y el acuerdo ya están resueltos.' },
        };
      }
      const ok =
        traits.includes('trait_social') ||
        traits.includes('trait_research') ||
        traits.includes('trait_athletic') ||
        traits.includes('trait_lockpick');
      if (!ok) {
        return {
          outcome: {
            success: false,
            cue: 'locked',
            message: `¡Descarga en el tablero trifásico! ${actorName} tocó fase viva sin aislar con Mick.`,
            triggeredHazardId: 'hazard_club_breaker',
          },
        };
      }
      return {
        effects: [
          { flagId: MOVIE_FLAGS.act2BackstageUnlocked, value: true },
          { flagId: MOVIE_FLAGS.act2DamianFairDeal, value: true },
        ],
        outcome: {
          success: true,
          cue: 'unlock',
          message: `${actorName} resuelve el pase de The Underworld con Tracey y encarrila un acuerdo limpio para Damian.`,
        },
      };
    }

    case 'puzle_a2_frenar_galera_soho': {
      if (state.flags[MOVIE_FLAGS.act2GalleyStopped] === true) {
        return {
          outcome: { success: false, cue: 'step', message: 'La galera ya fue frenada a tiempo.' },
        };
      }
      if (!partyHas(MOVIE_ITEMS.galleyProofSoho)) {
        return {
          outcome: {
            success: false,
            cue: 'locked',
            message: 'Recogé primero la Prueba de Galera caída junto a la cabina de Berwick Street.',
          },
        };
      }
      const ok =
        traits.includes('trait_social') ||
        traits.includes('trait_stealth') ||
        traits.includes('trait_research') ||
        traits.includes('trait_lockpick');
      if (!ok) {
        return {
          outcome: {
            success: false,
            cue: 'locked',
            message: `${actorName} necesita trato social, sigilo, pesquisa o maña para frenar la rotativa de Tamsin.`,
          },
        };
      }
      return {
        effects: [
          { flagId: MOVIE_FLAGS.act2GalleyStopped, value: true },
          { flagId: MOVIE_FLAGS.act2GalleyPublishedCynical, value: false },
        ],
        outcome: {
          success: true,
          cue: 'unlock',
          message: `${actorName} intercepta la prueba de galera: la columna cínica no humillará a la casa en imprenta.`,
        },
      };
    }

    case 'puzle_a2_recuperar_cara_b': {
      if (state.flags[MOVIE_FLAGS.act2SideBRecovered] === true) {
        return {
          outcome: { success: false, cue: 'step', message: 'Ya rescataron la cinta Cara B de los 500 vinilos.' },
        };
      }
      if (state.flags[MOVIE_FLAGS.act2BackstageUnlocked] !== true) {
        return {
          outcome: {
            success: false,
            cue: 'locked',
            message: 'Damian pide primero ordenar el pase de The Underworld antes de abrir sus cajas.',
          },
        };
      }
      if (!partyHas(MOVIE_ITEMS.sideBConfession)) {
        return {
          outcome: {
            success: false,
            cue: 'locked',
            message: 'Recogé la Cinta Cara B (Confesión 3 AM) que asoma entre las cajas de Rainy Day.',
          },
        };
      }
      return {
        effects: [
          { flagId: MOVIE_FLAGS.act2SideBRecovered, value: true },
          { flagId: CAMPAIGN_EXTRA_FLAGS.act2Completed, value: true },
        ],
        outcome: {
          success: true,
          cue: 'unlock',
          message: `${actorName} separa los 500 singles equivocados y salva el máster de Cara B. ¡Acto II completado!`,
        },
      };
    }

    case 'puzle_a3_velorio_barney_pub': {
      if (state.flags[MOVIE_FLAGS.act3BarneyWakeHonored] === true) {
        return {
          outcome: { success: false, cue: 'step', message: 'El brindis de despedida a Barney ya quedó en pie.' },
        };
      }
      if (!partyHas(MOVIE_ITEMS.barneyPick)) {
        return {
          outcome: {
            success: false,
            cue: 'locked',
            message: 'Recogé primero la Púa Plateada de Barney Moss en The Stag.',
          },
        };
      }
      const ok =
        traits.includes('trait_technical') ||
        traits.includes('trait_social') ||
        traits.includes('trait_stealth') ||
        traits.includes('trait_research');
      if (!ok) {
        return {
          outcome: {
            success: false,
            cue: 'locked',
            message: `¡Reja trabada en Camden Town! ${actorName} quedó encerrado al volver sin llave ni técnica.`,
            triggeredHazardId: 'hazard_tube_shutter',
          },
        };
      }
      return {
        effects: [
          { flagId: MOVIE_FLAGS.act3BarneyWakeHonored, value: true },
          { flagId: MOVIE_FLAGS.act3TubeUnlocked, value: true },
          { flagId: CAMPAIGN_EXTRA_FLAGS.barneyAudenToast1997, value: true },
        ],
        outcome: {
          success: true,
          cue: 'unlock',
          message: `${actorName} lee el brindis por Barney en The Stag. Camino a Primrose Hill abierto.`,
        },
      };
    }

    case 'puzle_a3_reproducir_cara_b_estudio': {
      if (state.flags[MOVIE_FLAGS.act3SideBPlayedTogether] === true) {
        return {
          outcome: { success: false, cue: 'step', message: 'La Cara B ya sonó juntos en el sótano.' },
        };
      }
      if (!partyHas(MOVIE_ITEMS.sideBConfession)) {
        return {
          outcome: {
            success: false,
            cue: 'locked',
            message: 'Falta traer la Cinta Cara B (Confesión 3 AM) hasta el Tascam del sótano.',
          },
        };
      }
      return {
        effects: [
          { flagId: MOVIE_FLAGS.act3SideBPlayedTogether, value: true },
          { flagId: MOVIE_FLAGS.act3CutsceneGidGoodbyePlayed, value: true },
        ],
        outcome: {
          success: true,
          cue: 'pickup',
          message: `Suena la Cara B de agosto del 95 en el sótano desmontado. Gid deja la púa y se despide con altura.`,
          triggerCutscene: MOVIE_CUTSCENES[3],
        },
      };
    }

    case 'puzle_a3_amanecer_primrose_hill': {
      if (state.flags[MOVIE_FLAGS.act3PrimroseDawnReached] === true) {
        return {
          outcome: { success: false, cue: 'step', message: 'Ya vieron el amanecer de septiembre de 1997.' },
        };
      }
      if (state.flags[MOVIE_FLAGS.act3BarneyWakeHonored] !== true) {
        return {
          outcome: {
            success: false,
            cue: 'locked',
            message: 'Honrá primero el velorio de Barney Moss en The Stag antes de subir a Primrose Hill.',
          },
        };
      }
      return {
        effects: [
          { flagId: MOVIE_FLAGS.act3PrimroseDawnReached, value: true },
          { flagId: CAMPAIGN_EXTRA_FLAGS.act3Completed, value: true },
        ],
        outcome: {
          success: true,
          cue: 'unlock',
          message: `${actorName} devuelve las llaves de Chalcot Road mirando Londres amanecer en 1997. Hora del Epílogo 2024.`,
        },
      };
    }

    case 'puzle_ep_regreso_2024': {
      if (state.flags[MOVIE_FLAGS.epilogue2024Returned] === true) {
        return {
          outcome: { success: false, cue: 'step', message: 'La aguja ya está tocando el final de la historia.' },
        };
      }
      if (!partyHas(MOVIE_ITEMS.rainyDaySevenInch)) {
        return {
          outcome: {
            success: false,
            cue: 'locked',
            message: 'Falta apoyar el Single 7" de Rainy Day (#001/500) en el tocadiscos portátil.',
          },
        };
      }
      return {
        effects: [{ flagId: MOVIE_FLAGS.epilogue2024Returned, value: true }],
        outcome: {
          success: true,
          cue: 'unlock',
          message: 'Baja la aguja sobre el 7" amarillento de 1995. El pasado y 2024 se responden al fin.',
        },
      };
    }
  }
}

export function getCampaignNpcDialogue(
  npcId: CampaignNpcId,
  state: GameStateData,
  actorId: CharacterId,
  locale: SupportedLocale = 'es',
): CampaignStageDialogue {
  const actorName = CHARACTER_CREATIVE_PROFILES[actorId]?.shortName ?? 'Chicos';
  const act = getCampaignAct(state);

  if (locale === 'en') {
    return getNpcDialogueEn(npcId, state.flags, actorId, act) as CampaignStageDialogue;
  }

  switch (npcId) {
    case 'npc_patel': {
      if (act >= 2) {
        return {
          speakerLabel: 'Mrs. Patel · Quiosco Chalcot Road (1995)',
          text: `Mrs. Patel: "Qué fin de semana tienen, ${actorName}. Todo el barrio compra Country House y Roll With It como si fuera una final en Wembley. Aquí guardo una carta certificada para Pippa si pasan por Soho."`,
          options: [{ id: 'patel_close_95', label: 'Gracias, Mrs. Patel', action: 'close' }],
        };
      }
      const solvedMailbox = state.flags[MOVIE_FLAGS.act1MailboxSolved] === true;
      const gotDuplicate = state.flags[CAMPAIGN_EXTRA_FLAGS.patelDuplicateGot1994] === true;
      return {
        speakerLabel: 'Mrs. Patel · Quiosco Chalcot Road',
        text: solvedMailbox
          ? `Mrs. Patel: "Bien hecho, ${actorName}. Ya le dije al casero que el lunes se cubre el alquiler."`
          : gotDuplicate
            ? `Mrs. Patel: "El tal Simon salió corriendo a las seis menos cuarto cargando un ampli. Dejó ese resguardo asomando en el buzón."`
            : `Mrs. Patel: "Buenos días, ${actorName}. Tengo correspondencia certificada y el recibo Nº 0494. Sin documento o un trato amable no entrego nada."`,
        options: [
          ...(!gotDuplicate
            ? [
                {
                  id: 'opt_patel_help',
                  label: 'Preguntar por la fuga de Simon y pedir pista del correo',
                  action: 'patel_help' as const,
                },
              ]
            : []),
          { id: 'opt_patel_close', label: 'Gracias, Mrs. Patel', action: 'close' },
        ],
      };
    }

    case 'npc_barney': {
      if (act >= 2) {
        return {
          speakerLabel: 'Barnaby "Barney" Moss · The Stag (Agosto 1995)',
          text: `Barney Moss: "En junio en Glastonbury vi a Pulp salvar el festival por Stone Roses, ${actorName}, y vi a Jude esperando dos horas bajo la lluvia con ese carrete que quedó en la mesa. Cuídense entre ustedes antes de que pase el año."`,
          options: [{ id: 'barney_close_95', label: 'Brindar con Barney', action: 'close' }],
        };
      }
      const gotTip = state.flags[CAMPAIGN_EXTRA_FLAGS.barneyTipHeard1994] === true;
      return {
        speakerLabel: 'Barnaby "Barney" Moss · Pub The Stag (Abril 1994)',
        text: gotTip
          ? `Barney Moss: "Simon empeñó el ampli en High Street y gritó algo sobre irse a Bristol. Revisen la cocina y las notas junto al televisor."`
          : `Barney Moss: "Siéntense, ${actorName}. La rockola anda con Supersonic. ¿Buscan al chico que salió corriendo esta madrugada?"`,
        options: [
          ...(!gotTip
            ? [
                {
                  id: 'opt_barney_tip',
                  label: 'Invitarle media pinta y preguntar qué dijo Simon',
                  action: 'barney_tip' as const,
                },
              ]
            : []),
          { id: 'opt_barney_close', label: 'Brindar y seguir', action: 'close' },
        ],
      };
    }

    case 'npc_nidge': {
      const unlocked = state.flags[MOVIE_FLAGS.act2StudioUnlocked] === true;
      return {
        speakerLabel: 'Nigel "Nidge" Henderson · Vinyl Exchange',
        text: unlocked
          ? `Nidge: "Máster TDK recibido y verificado, ${actorName}. La llave del sótano ya es de ustedes otra vez."`
          : `Nidge: "Sin ese Casete Máster TDK en mano no suelto la llave del estudio, ${actorName}. Todavía me acuerdo del incendio de abril del 94. Traémelo o negociá en el mostrador."`,
        options: [
          ...(!unlocked
            ? [
                {
                  id: 'opt_nidge_deliver',
                  label: 'Entregar el Casete Máster TDK para liberar el estudio',
                  action: 'nidge_deliver_master' as const,
                },
              ]
            : []),
          { id: 'opt_nidge_close', label: 'Cerrar', action: 'close' },
        ],
      };
    }

    case 'npc_tamsin': {
      const stopped = state.flags[MOVIE_FLAGS.act2GalleyStopped] === true;
      const published = state.flags[MOVIE_FLAGS.act2GalleyPublishedCynical] === true;
      return {
        speakerLabel: 'Tamsin Bellamy · Redacción Melody Maker / Select',
        text: stopped
          ? `Tamsin: "Bien, ${actorName}, frenamos los nombres propios en imprenta. Igual perdí el mejor chisme del martes."`
          : published
            ? `Tamsin: "Ya bajó a rotativas, ${actorName}. Mañana todo Soho se ríe de los 500 vinilos de amor no correspondido. Brutal, pero vende ejemplares."`
            : `Tamsin: "Tengo espacio de cierre para la columna cínica sobre los 500 singles equivocados de Rainy Day. ¿Me frenan la galera con argumentos o la dejan salir así de ácida?"`,
        options: [
          ...(!stopped && !published
            ? [
                {
                  id: 'opt_tamsin_stop',
                  label: 'Frenar y suavizar la columna con Tamsin (requiere prueba de galera)',
                  action: 'tamsin_stop_galley' as const,
                },
                {
                  id: 'opt_tamsin_publish',
                  label: 'Dejar publicar la crónica cínica tal cual (impacta en el final)',
                  action: 'tamsin_publish_cynical' as const,
                },
              ]
            : []),
          { id: 'opt_tamsin_close', label: 'Salir de redacción', action: 'close' },
        ],
      };
    }

    case 'npc_tracey': {
      const deal = state.flags[CAMPAIGN_EXTRA_FLAGS.traceyGuestlistDeal1995] === true;
      return {
        speakerLabel: "Tracey O'Connor · Puerta de The Underworld",
        text: deal
          ? `Tracey: "Ya están en lista, ${actorName}. Si Mick deja de quejarse por el trifásico, tienen pista libre con Damian."`
          : `Tracey: "Noche imposible, ${actorName}: media prensa de Blur y Oasis quiere entrar gratis. Si me dan una mano con el pase técnico, los dejo pasar."`,
        options: [
          ...(!deal
            ? [
                {
                  id: 'opt_tracey_deal',
                  label: 'Confirmar coartada y ordenar la lista VIP',
                  action: 'tracey_guestlist' as const,
                },
              ]
            : []),
          { id: 'opt_tracey_close', label: 'Gracias, Tracey', action: 'close' },
        ],
      };
    }

    case 'npc_mick': {
      const tip = state.flags[CAMPAIGN_EXTRA_FLAGS.mickBreakerTips1995] === true;
      return {
        speakerLabel: 'Mick Hargreaves · Consola de The Underworld',
        text: tip
          ? `Mick: "Aislá la fase derecha del tablero y usá maña técnica o atlética, ${actorName}. Nada de meter mano a ciegas."`
          : `Mick: "Veinte años cuidando consolas en Camden, ${actorName}. Si tocan ese panel trifásico sin criterio, van a saltar como un fusible."`,
        options: [
          ...(!tip
            ? [
                {
                  id: 'opt_mick_tip',
                  label: 'Pedir esquema de seguridad del tablero',
                  action: 'mick_breaker_tip' as const,
                },
              ]
            : []),
          { id: 'opt_mick_close', label: 'Entendido, Mick', action: 'close' },
        ],
      };
    }

    case 'npc_gid': {
      return {
        speakerLabel: 'Gideon "Gid" Shaw · Backstage de Camden',
        text: `Gid: "¡${actorName}! Qué locura el fin de semana. Estuve cargando mi ampli en el living de ustedes ayer y creo que pisé un cable sin querer. Por cierto, Pippa estuvo increíble sacando fotos."`,
        options: [
          {
            id: 'opt_gid_talk',
            label: 'Charlar sobre el contestador y el show',
            action: 'gid_talk' as const,
          },
          { id: 'opt_gid_close', label: 'Seguir camino', action: 'close' },
        ],
      };
    }

    case 'npc_damian': {
      const recovered = state.flags[MOVIE_FLAGS.act2SideBRecovered] === true;
      return {
        speakerLabel: 'Damian Rook · Rainy Day Records (Soho)',
        text: recovered
          ? `Damian: "Respiramos, ${actorName}. Las cajas de los 500 vinilos quedan acá guardadas y nadie sale lastimado… salvo mi presupuesto del trimestre."`
          : `Damian: "¡${actorName}, qué triunfo histórico y qué catástrofe! Mandé prensar 500 singles de 7 pulgadas con entusiasmo total y acabo de descubrir que en la Cara B va la declaración nocturna de Jude para Pippa!"`,
        options: [
          ...(!recovered
            ? [
                {
                  id: 'opt_damian_recover',
                  label: 'Ordenar las cajas de prensado y recuperar la Cara B',
                  action: 'damian_recover_sideb' as const,
                },
              ]
            : []),
          { id: 'opt_damian_close', label: 'Cerrar', action: 'close' },
        ],
      };
    }
  }
}

export interface EndingStoryCard {
  id: string;
  title: string;
  songMotif: string;
  tone: string;
  epilogueText: string;
}

export const ENDING_STORY_CARDS: Record<string, EndingStoryCard> = {
  ending_there_is_a_light: {
    id: 'ending_there_is_a_light',
    title: 'There Is a Light That Never Goes Out',
    songMotif: 'Final Romántico Pleno · Cuatro Bodas & Alta Fidelidad',
    tone: 'Luminoso, humano y reconciliado',
    epilogueText:
      'En el piso vacío de agosto de 2024 suena aquel prensado 7" amarillento sin malentendidos ni columnas crueles. Las fotos de Glastonbury demostraron que Jude sí había ido; la Cara B sonó completa en el sótano y, veintinueve años después, las entradas para Oasis Live \'25 encuentran a Pippa y Jude compartiendo la misma broma otra vez.',
  },
  ending_common_people: {
    id: 'ending_common_people',
    title: 'Common People',
    songMotif: 'Comedia Coral e Indie Label · 24 Hour Party People',
    tone: 'Divertido, caótico y entrañable',
    epilogueText:
      'Rainy Day Records salvó los muebles, Barney tuvo su brindis en The Stag y aquellos 500 vinilos equivocados terminaron convirtiéndose en joya de culto en Camden Lock. Nunca revelaron a tiempo el carrete de Glastonbury, pero el grupo entero conservó el humor intacto hasta 2024.',
  },
  ending_end_of_a_century: {
    id: 'ending_end_of_a_century',
    title: 'End of a Century',
    songMotif: 'Final Agridulce · Reencuentro Tardío en 2024',
    tone: 'Emotivo, honesto e imperfecto',
    epilogueText:
      'La columna cínica de Soho dejó cicatrices en septiembre del 97 y el silencio duró demasiado, pero el brindis por Barney en The Stag mantuvo vivo el hilo. Hoy, con el anuncio de 2024 en la radio y la aguja girando en el 7", al menos saben exactamente qué pasó en la Cara B.',
  },
  ending_for_tomorrow: {
    id: 'ending_for_tomorrow',
    title: 'For Tomorrow',
    songMotif: 'Crónica Periodística de Época',
    tone: 'Lúcido y melancólico',
    epilogueText:
      'Detuvieron la prensa amarilla de Soho y revelaron la verdad de Glastonbury, aunque nunca se animaron a poner juntos la cinta Cara B en el estudio desmontado de 1997. En 2024 queda la crónica limpia de una época irrepetible entre Camden y Berwick Street.',
  },
  ending_stay_young: {
    id: 'ending_stay_young',
    title: 'Stay Young',
    songMotif: 'Nostalgia Abierta en Chalcot Road',
    tone: 'Abierto e evocador',
    epilogueText:
      'Quedaron cabos sueltos entre cajas de mudanza y cintas TDK sin etiquetar, pero cuando el prensado 7" gira bajo el anuncio de agosto de 2024, Chalcot Road vuelve a sonar por última vez como aquella primavera de 1994.',
  },
};

export function getLocalizedEndingCard(
  endingId: string,
  locale: SupportedLocale = 'es',
): EndingStoryCard | null {
  const base = ENDING_STORY_CARDS[endingId];
  if (!base) return null;
  if (locale === 'en' && ENDING_CARDS_EN[endingId]) {
    return {
      id: endingId,
      ...ENDING_CARDS_EN[endingId],
    };
  }
  return base;
}

export function evaluateCampaignEnding(state: GameStateData): EndingEvaluation {
  return evaluateEndings(state, MOVIE_ENDINGS);
}

export function createMovieCampaignState(
  selectedIds?: CharacterId[],
  startingAct: CampaignActIndex = 0,
): GameStateData {
  const defaultTeam: CharacterId[] = [CHARACTER_A_ID, CHARACTER_B_ID, CHARACTER_C_ID];
  const validParty =
    selectedIds && validatePartySelection(selectedIds).valid ? selectedIds : defaultTeam;

  const state = new GameStateData();
  state.save_format_version = CURRENT_SAVE_FORMAT_VERSION;
  state.active_character_id = validParty[0];
  state.selected_character_ids = [...validParty];
  state.character_rooms = {};
  state.character_positions = {};

  const spawnRoom: MovieRoomId =
    startingAct === 0
      ? 'scene_house_empty_2024'
      : startingAct === 1
        ? 'scene_house_porch'
        : startingAct === 2
          ? 'scene_house_living'
          : startingAct === 3
            ? 'scene_camden_pub'
            : 'scene_house_empty_2024';

  validParty.forEach((id, idx) => {
    state.character_rooms[id] = spawnRoom;
    state.character_positions[id] = { x: 240 + idx * 140, y: 540 };
    state.inventories[id] = [];
  });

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
  for (const flagKey of Object.values(CAMPAIGN_EXTRA_FLAGS)) {
    state.flags[flagKey] = false;
  }

  state.world_entities = {};
  state.variables = {
    interactions_count: 0,
    [CAMPAIGN_ACT_VAR]: startingAct,
  };
  state.visited_rooms = [spawnRoom];

  if (startingAct >= 1) {
    state.flags[MOVIE_FLAGS.opened2024Box] = true;
  }
  if (startingAct >= 2) {
    state.flags[MOVIE_FLAGS.act1MailboxSolved] = true;
    state.flags[MOVIE_FLAGS.act1SimonMysterySolved] = true;
    state.flags[MOVIE_FLAGS.act1CutscenePactPlayed] = true;
    state.flags[CAMPAIGN_EXTRA_FLAGS.act1Completed] = true;
  }
  if (startingAct >= 3) {
    state.flags[MOVIE_FLAGS.act2StudioUnlocked] = true;
    state.flags[MOVIE_FLAGS.act2MasterDeliveredToNidge] = true;
    state.flags[MOVIE_FLAGS.act2BackstageUnlocked] = true;
    state.flags[MOVIE_FLAGS.act2DamianFairDeal] = true;
    state.flags[MOVIE_FLAGS.act2SideBRecovered] = true;
    state.flags[CAMPAIGN_EXTRA_FLAGS.act2Completed] = true;
  }
  if (startingAct >= 4) {
    state.flags[MOVIE_FLAGS.act3BarneyWakeHonored] = true;
    state.flags[MOVIE_FLAGS.act3TubeUnlocked] = true;
    state.flags[MOVIE_FLAGS.act3PrimroseDawnReached] = true;
    state.flags[CAMPAIGN_EXTRA_FLAGS.act3Completed] = true;
    // Guarantee the player carries the 7" single into Epilogue if jumping directly
    const worldInv = state.inventories[MOVIE_WORLD_OWNER] ?? [];
    if (worldInv.includes(MOVIE_ITEMS.rainyDaySevenInch)) {
      worldInv.splice(worldInv.indexOf(MOVIE_ITEMS.rainyDaySevenInch), 1);
      state.inventories[validParty[0]].push(MOVIE_ITEMS.rainyDaySevenInch);
    }
  }

  return state;
}

export function applyActTransitionToCandidate(
  candidate: GameStateData,
  targetAct: CampaignActIndex,
): void {
  candidate.variables[CAMPAIGN_ACT_VAR] = targetAct;

  let targetRoom: MovieRoomId = 'scene_house_empty_2024';
  if (targetAct === 1) {
    candidate.flags[MOVIE_FLAGS.opened2024Box] = true;
    targetRoom = 'scene_house_porch';
  } else if (targetAct === 2) {
    candidate.flags[MOVIE_FLAGS.opened2024Box] = true;
    candidate.flags[MOVIE_FLAGS.act1MailboxSolved] = true;
    candidate.flags[MOVIE_FLAGS.act1SimonMysterySolved] = true;
    candidate.flags[MOVIE_FLAGS.act1CutscenePactPlayed] = true;
    candidate.flags[CAMPAIGN_EXTRA_FLAGS.act1Completed] = true;
    targetRoom = 'scene_house_living';
  } else if (targetAct === 3) {
    candidate.flags[MOVIE_FLAGS.opened2024Box] = true;
    candidate.flags[MOVIE_FLAGS.act1MailboxSolved] = true;
    candidate.flags[MOVIE_FLAGS.act1SimonMysterySolved] = true;
    candidate.flags[MOVIE_FLAGS.act2StudioUnlocked] = true;
    candidate.flags[MOVIE_FLAGS.act2BackstageUnlocked] = true;
    candidate.flags[MOVIE_FLAGS.act2DamianFairDeal] = true;
    candidate.flags[MOVIE_FLAGS.act2SideBRecovered] = true;
    candidate.flags[CAMPAIGN_EXTRA_FLAGS.act2Completed] = true;
    targetRoom = 'scene_camden_pub';
    const worldInv = candidate.inventories[MOVIE_WORLD_OWNER] ?? [];
    const partyOwnsSideB = candidate.selected_character_ids.some((cid) =>
      (candidate.inventories[cid] ?? []).includes(MOVIE_ITEMS.sideBConfession),
    );
    if (!partyOwnsSideB && worldInv.includes(MOVIE_ITEMS.sideBConfession)) {
      worldInv.splice(worldInv.indexOf(MOVIE_ITEMS.sideBConfession), 1);
      if (!(candidate.active_character_id in candidate.inventories)) {
        candidate.inventories[candidate.active_character_id] = [];
      }
      candidate.inventories[candidate.active_character_id].push(MOVIE_ITEMS.sideBConfession);
    }
  } else if (targetAct === 4) {
    candidate.flags[MOVIE_FLAGS.opened2024Box] = true;
    candidate.flags[MOVIE_FLAGS.act3BarneyWakeHonored] = true;
    candidate.flags[MOVIE_FLAGS.act3TubeUnlocked] = true;
    candidate.flags[MOVIE_FLAGS.act3PrimroseDawnReached] = true;
    candidate.flags[CAMPAIGN_EXTRA_FLAGS.act3Completed] = true;
    targetRoom = 'scene_house_empty_2024';
    // Ensure surviving 7" is held by active protagonist if still uncollected
    const worldInv = candidate.inventories[MOVIE_WORLD_OWNER] ?? [];
    const partyOwnsSevenInch = candidate.selected_character_ids.some((cid) =>
      (candidate.inventories[cid] ?? []).includes(MOVIE_ITEMS.rainyDaySevenInch),
    );
    if (!partyOwnsSevenInch && worldInv.includes(MOVIE_ITEMS.rainyDaySevenInch)) {
      worldInv.splice(worldInv.indexOf(MOVIE_ITEMS.rainyDaySevenInch), 1);
      if (!(candidate.active_character_id in candidate.inventories)) {
        candidate.inventories[candidate.active_character_id] = [];
      }
      candidate.inventories[candidate.active_character_id].push(MOVIE_ITEMS.rainyDaySevenInch);
    }
  }

  candidate.selected_character_ids.forEach((cid, idx) => {
    candidate.character_rooms[cid] = targetRoom;
    candidate.character_positions[cid] = { x: 240 + idx * 140, y: 540 };
  });
  if (!candidate.visited_rooms.includes(targetRoom)) {
    candidate.visited_rooms.push(targetRoom);
  }
}

export function isDoorAllowedInAct(
  fromRoomId: MovieRoomId,
  targetRoomId: MovieRoomId,
  act: CampaignActIndex,
  state: GameStateData,
  locale: SupportedLocale = 'es',
): { allowed: boolean; lockReason?: string } {
  if (fromRoomId === 'scene_house_empty_2024' && targetRoomId === 'scene_house_porch' && act <= 1) {
    if (state.flags[MOVIE_FLAGS.opened2024Box] === true) return { allowed: true };
    return {
      allowed: false,
      lockReason:
        locale === 'en'
          ? 'Open the Sealed 1997 Box first to step into the April 1994 memory.'
          : 'Abrí primero la Caja Sellada de 1997 para entrar al recuerdo de abril de 1994.',
    };
  }

  if (act === 0) {
    return {
      allowed: false,
      lockReason:
        locale === 'en'
          ? 'Open the Sealed 1997 Box first.'
          : 'Abrí primero la Caja Sellada de 1997.',
    };
  }

  if (act === 1) {
    const act1Rooms = new Set<MovieRoomId>([
      'scene_house_porch',
      'scene_house_living',
      'scene_house_kitchen',
      'scene_house_attic',
      'scene_house_roof',
      'scene_camden_pub',
    ]);
    if (!act1Rooms.has(targetRoomId)) {
      return {
        allowed: false,
        lockReason:
          locale === 'en'
            ? 'April 1994: that part of town opens in August 1995. Sort the flat and seal the rooftop pact first.'
            : 'Abril de 1994: ese rincón pertenece al salto de agosto de 1995. Resolvé primero la casa y el pacto del tejado.',
      };
    }
    return { allowed: true };
  }

  if (act === 2) {
    if (targetRoomId === 'scene_primrose_hill' || targetRoomId === 'scene_house_empty_2024') {
      return {
        allowed: false,
        lockReason:
          locale === 'en'
            ? 'Primrose Hill and the return to 2024 arrive in Act III (September 1997), once Soho and the 500 singles are sorted.'
            : 'Primrose Hill y el regreso a 2024 llegan recién en el Acto III (septiembre de 1997), tras resolver los 500 vinilos en Soho.',
      };
    }
    if (targetRoomId === 'scene_house_studio' && state.flags[MOVIE_FLAGS.act2StudioUnlocked] !== true) {
      return {
        allowed: false,
        lockReason:
          locale === 'en'
            ? "Nidge Henderson's padlock: hand over the TDK Master Tape at Vinyl Exchange."
            : 'Candado de Nidge Henderson: entregale el Casete Máster TDK en Vinyl Exchange.',
      };
    }
    return { allowed: true };
  }

  if (act === 3) {
    if (targetRoomId === 'scene_primrose_hill' && state.flags[MOVIE_FLAGS.act3TubeUnlocked] !== true) {
      return {
        allowed: false,
        lockReason:
          locale === 'en'
            ? "Hill path locked until you honour Barney Moss's wake at The Stag (September 1997)."
            : 'Subida cerrada hasta honrar el velorio de Barney Moss en The Stag (Septiembre de 1997).',
      };
    }
    if (
      targetRoomId === 'scene_house_empty_2024' &&
      state.flags[MOVIE_FLAGS.act3PrimroseDawnReached] !== true
    ) {
      return {
        allowed: false,
        lockReason:
          locale === 'en'
            ? 'Climb Primrose Hill at dawn first to bring September 1997 to a close.'
            : 'Primero subí a Primrose Hill al amanecer para cerrar septiembre de 1997.',
      };
    }
    return { allowed: true };
  }

  // Epilogue (act 4) stays inside scene_house_empty_2024
  if (act === 4 && targetRoomId !== 'scene_house_empty_2024') {
    return {
      allowed: false,
      lockReason:
        locale === 'en'
          ? 'Epilogue 2024: drop the 7-inch single onto the portable turntable to see your ending.'
          : 'Epílogo 2024: poné el single 7" en el tocadiscos portátil para ver tu final.',
    };
  }

  return { allowed: true };
}

export function isMovieCampaignState(state: GameStateData): boolean {
  const activeRoom = state.character_rooms[state.active_character_id];
  return MOVIE_ROOM_IDS.includes(activeRoom as MovieRoomId);
}

export function getCampaignCompanionBanter(
  actorId: CharacterId,
  targetId: CharacterId,
  locale: SupportedLocale = 'es',
): string {
  if (locale === 'en') {
    return getCompanionBanterEn(actorId, targetId);
  }
  const pair = new Set([actorId, targetId]);
  if (pair.has(CHARACTER_A_ID) && pair.has(CHARACTER_B_ID)) {
    return 'Jude y Pippa cruzan miradas incómodas: "Antes de discutir tu Top 5 de excusas, resolvamos este embrollo sin arruinar el fin de semana."';
  }
  const actor = CHARACTER_CREATIVE_PROFILES[actorId]?.shortName ?? actorId;
  const target = CHARACTER_CREATIVE_PROFILES[targetId]?.shortName ?? targetId;
  return `${actor} y ${target} comparan notas entre recortes de Melody Maker, entradas viejas y cintas TDK.`;
}

export function getTraitBadgeLabel(
  trait: TraitId,
  locale: SupportedLocale = 'es',
): string {
  if (locale === 'en') {
    return TRAIT_BADGES_EN[trait] ?? trait;
  }
  const map: Record<TraitId, string> = {
    trait_technical: 'Técnica',
    trait_social: 'Trato Social',
    trait_lockpick: 'Cerrajero',
    trait_athletic: 'Atlético',
    trait_research: 'Pesquisa',
    trait_stealth: 'Sigilo',
  };
  return map[trait];
}

export function checkValidPartyIds(ids: string[]): CharacterId[] {
  return ids.filter((id): id is CharacterId => ALL_CHARACTER_IDS.includes(id as CharacterId));
}
