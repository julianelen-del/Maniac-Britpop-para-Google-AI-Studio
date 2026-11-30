import { CutsceneDefinition } from '../engine/cutsceneRunner';
import { AbstractPuzzleAction, WorldBlueprint } from '../engine/puzzleValidator';
import { WorldTriggerRule } from '../engine/triggerEngine';
import { SoundCue } from '../audio/soundEngine';
import { CURRENT_SAVE_FORMAT_VERSION, GameStateData } from '../data/gameStateData';
import {
  ALL_CHARACTER_IDS,
  CHARACTER_A_ID,
  CHARACTER_B_ID,
  CHARACTER_C_ID,
  CharacterId,
  RoomDefinition,
  Vec2,
} from '../greybox/greyboxLogic';
import { CHARACTER_CREATIVE_PROFILES } from '../creative/britpopCatalog';
import { MOVIE_FLAGS, MOVIE_ITEMS, MOVIE_ROOMS, MovieRoomId } from '../creative/movieScriptBlueprint';
import { PROTAGONIST_ROSTER, TraitId, getCharacterTraits, validatePartySelection } from '../party/partyManager';

export const ACT_ONE_ROOM_IDS = [
  'scene_house_empty_2024',
  'scene_house_porch',
  'scene_house_living',
  'scene_house_kitchen',
  'scene_house_attic',
  'scene_house_roof',
  'scene_camden_pub',
] as const;

export type ActOneRoomId = (typeof ACT_ONE_ROOM_IDS)[number];

export const ACT_ONE_WORLD_OWNER = 'act1_world';

export const ACT_ONE_EXTRA_FLAGS = {
  oasisNewsHeard2024: 'a1_oasis_news_heard',
  peelSessionHeard1994: 'a1_peel_session_heard',
  simonTop5Read1994: 'a1_simon_top5_read',
  polaroidPicked1994: 'a1_polaroid_picked',
  barneyTipHeard1994: 'a1_barney_tip_heard',
  patelDuplicateGot1994: 'a1_patel_duplicate_got',
  act1Completed: 'a1_act1_completed',
} as const;

export interface CampaignHotspot {
  id: string;
  roomId: ActOneRoomId;
  label: string;
  pos: Vec2;
  lookText: string;
  useText: string;
  flagToSet?: string;
}

export interface CampaignPickup {
  itemId: string;
  roomId: ActOneRoomId;
  pos: Vec2;
  label: string;
  shortDesc: string;
  inspectText: string;
}

export interface CampaignNpc {
  id: 'npc_patel' | 'npc_barney';
  name: string;
  role: string;
  roomId: ActOneRoomId;
  pos: Vec2;
  inspectText: string;
}

export const ACT_ONE_ROOM_LABELS: Record<ActOneRoomId, string> = {
  scene_house_empty_2024: 'Casa Vacía · 27 Ago 2024',
  scene_house_porch: 'Porche & Quiosco de Mrs. Patel (1994)',
  scene_house_living: 'El Living Caótico (Abril 1994)',
  scene_house_kitchen: 'Cocina y Pizarrón (Abril 1994)',
  scene_house_attic: 'Buhardilla de Cleo (Abril 1994)',
  scene_house_roof: 'Tejado de Camden (Abril 1994)',
  scene_camden_pub: 'Pub The Stag (Abril 1994)',
};

function sanitizeDoorTargets(): Record<ActOneRoomId, RoomDefinition<ActOneRoomId>> {
  const result = {} as Record<ActOneRoomId, RoomDefinition<ActOneRoomId>>;
  const actOneSet = new Set<string>(ACT_ONE_ROOM_IDS);

  for (const roomId of ACT_ONE_ROOM_IDS) {
    const base = MOVIE_ROOMS[roomId as MovieRoomId];
    const filteredDoors = base.doors
      .filter((d) => actOneSet.has(d.targetRoom))
      .map((d) => ({
        ...d,
        targetRoom: d.targetRoom as ActOneRoomId,
      }));

    const titleMap: Record<ActOneRoomId, { title: string; subtitle: string; colors: RoomDefinition['colors'] }> = {
      scene_house_empty_2024: {
        title: 'CASA VACÍA DE CAMDEN · MARTES 27 AGOSTO 2024',
        subtitle: 'Anuncio de Oasis Live \'25 en la radio. Abrí la última caja de 1997 para empezar el recuerdo.',
        colors: {
          background: 'rgb(34, 38, 46)',
          floor: 'rgb(64, 62, 60)',
          backWallBand: 'rgb(20, 23, 28)',
          walkArea: 'rgb(78, 75, 72)',
          accentPanel: 'rgb(48, 53, 64)',
        },
      },
      scene_house_porch: {
        title: 'PORCHE Y QUIOSCO DE MRS. PATEL · ABRIL 1994',
        subtitle: 'Llovizna en Chalcot Road. Recuperá el sobre de fianza trabado en el buzón sin romper el vidrio.',
        colors: {
          background: 'rgb(41, 46, 54)',
          floor: 'rgb(69, 64, 58)',
          backWallBand: 'rgb(22, 25, 30)',
          walkArea: 'rgb(84, 77, 70)',
          accentPanel: 'rgb(56, 62, 72)',
        },
      },
      scene_house_living: {
        title: 'EL LIVING CAÓTICO · ABRIL 1994 (PRE-PARKLIFE)',
        subtitle: 'Colchones en el suelo, caldera muerta a lo Withnail & I y Radio 1 pasando John Peel Sessions.',
        colors: {
          background: 'rgb(48, 39, 44)',
          floor: 'rgb(76, 60, 52)',
          backWallBand: 'rgb(25, 20, 24)',
          walkArea: 'rgb(92, 72, 62)',
          accentPanel: 'rgb(64, 51, 58)',
        },
      },
      scene_house_kitchen: {
        title: 'COCINA DE LA CASA · ABRIL 1994',
        subtitle: 'Fever Pitch sobre la mesa y la caja cerrada de Simon Sterling con la llave del sótano.',
        colors: {
          background: 'rgb(38, 49, 45)',
          floor: 'rgb(64, 72, 63)',
          backWallBand: 'rgb(19, 25, 23)',
          walkArea: 'rgb(78, 88, 76)',
          accentPanel: 'rgb(49, 63, 57)',
        },
      },
      scene_house_attic: {
        title: 'BUHARDILLA DE CLEO · ABRIL 1994',
        subtitle: 'Fanzines de Bristol, maquetas de Portishead/PJ Harvey y escalera a la claraboya del tejado.',
        colors: {
          background: 'rgb(45, 36, 52)',
          floor: 'rgb(68, 56, 74)',
          backWallBand: 'rgb(22, 18, 28)',
          walkArea: 'rgb(82, 68, 88)',
          accentPanel: 'rgb(59, 47, 68)',
        },
      },
      scene_house_roof: {
        title: 'TEJADO DE CAMDEN SOBRE CHALK FARM · ABRIL 1994',
        subtitle: 'Antenas bajo la llovizna de abril. Acá nació el pacto que tres años después cuesta soltar.',
        colors: {
          background: 'rgb(29, 36, 54)',
          floor: 'rgb(54, 58, 68)',
          backWallBand: 'rgb(18, 22, 34)',
          walkArea: 'rgb(68, 73, 86)',
          accentPanel: 'rgb(40, 49, 72)',
        },
      },
      scene_camden_pub: {
        title: 'PUB THE STAG · CAMDEN (ABRIL 1994)',
        subtitle: 'Pintas de bitter, rockola con Supersonic y Barney Moss acodado en la barra.',
        colors: {
          background: 'rgb(52, 37, 34)',
          floor: 'rgb(78, 56, 46)',
          backWallBand: 'rgb(28, 19, 18)',
          walkArea: 'rgb(94, 68, 56)',
          accentPanel: 'rgb(68, 47, 42)',
        },
      },
    };

    const meta = titleMap[roomId];
    result[roomId] = {
      ...base,
      id: roomId,
      title: meta.title,
      subtitle: meta.subtitle,
      colors: meta.colors,
      doors: filteredDoors,
    };
  }

  return result;
}

export const ACT_ONE_ROOMS: Record<ActOneRoomId, RoomDefinition<ActOneRoomId>> = sanitizeDoorTargets();

export const ACT_ONE_HOTSPOTS: CampaignHotspot[] = [
  {
    id: 'hotspot_radio_2024',
    roomId: 'scene_house_empty_2024',
    label: 'RADIO & MÓVIL (OASIS LIVE \'25)',
    pos: { x: 350, y: 515 },
    lookText:
      'La pantalla marca martes 27 de agosto de 2024: Liam y Noel acaban de anunciar gira juntos después de quince años.',
    useText:
      'Subís la radio entre las cajas embaladas: la noticia del regreso de Oasis vuelve a encender la memoria de Chalcot Road.',
    flagToSet: ACT_ONE_EXTRA_FLAGS.oasisNewsHeard2024,
  },
  {
    id: 'hotspot_sealed_box_2024',
    roomId: 'scene_house_empty_2024',
    label: 'CAJA SELLADA DE 1997',
    pos: { x: 860, y: 530 },
    lookText:
      'Caja de cartón con cinta amarilla de 1997 y un candado pequeño de latón. Adentro suena algo suelto como un casete o un single.',
    useText: 'Intentás abrir el candado de la caja sellada.',
  },
  {
    id: 'hotspot_mailbox_1994',
    roomId: 'scene_house_porch',
    label: 'BUZÓN TRABADO DE CHALCOT RD',
    pos: { x: 470, y: 515 },
    lookText:
      'La boca de latón está oxidada: se ve asomar el sobre rojo del alquiler y un ticket rosado de casa de empeños a nombre de Simon.',
    useText: 'Revisás cómo rescatar el sobre trabado en el buzón sin romper la puerta.',
  },
  {
    id: 'hotspot_peel_deck_1994',
    roomId: 'scene_house_living',
    label: 'CASSETTE JOHN PEEL & LIBRO TRAINSPOTTING',
    pos: { x: 420, y: 515 },
    lookText:
      'Sobre el radiador muerto ("We\'ve gone on holiday by mistake", diría Withnail) descansan la novela Trainspotting (1993) y una TDK grabada de Radio 1.',
    useText:
      'Rebobinás la sesión de John Peel: suena el single recién salido de unos tal Oasis ("Supersonic") y abajo aparece una nota de Jude.',
    flagToSet: ACT_ONE_EXTRA_FLAGS.peelSessionHeard1994,
  },
  {
    id: 'hotspot_simon_top5_1994',
    roomId: 'scene_house_living',
    label: 'LISTA "TOP 5 DE SIMON"',
    pos: { x: 840, y: 520 },
    lookText:
      'Papel arrugado pegado al televisor: "Top 5 cintas que arruinaron mi juventud". Detrás anotó cuatro dígitos borrosos del candado de la cocina.',
    useText:
      'Anotás la pista del código de Simon: "Fecha del doblete del Arsenal en Wembley + año de Spike Island = 1990/93".',
    flagToSet: ACT_ONE_EXTRA_FLAGS.simonTop5Read1994,
  },
  {
    id: 'hotspot_simon_lockbox_1994',
    roomId: 'scene_house_kitchen',
    label: 'MALETÍN DE SIMON Y FEVER PITCH',
    pos: { x: 860, y: 525 },
    lookText:
      'Junto al ejemplar gastado de Fever Pitch (1992) hay una caja metálica de ensayo cerrada con clave de 4 cifras.',
    useText: 'Intentás abrir el maletín de Simon Sterling.',
  },
  {
    id: 'hotspot_attic_fanzines_1994',
    roomId: 'scene_house_attic',
    label: 'MESA DE FANZINES DE BRISTOL',
    pos: { x: 520, y: 525 },
    lookText:
      'Tijeras, pegamento y portadas recortadas de Select, i-D y casetes de Massive Attack y PJ Harvey para resistir el britpop ladrillo.',
    useText:
      'Entre los recortes de Cleo aparece el recibo del taxi que Simon tomó hacia Victoria Station a las 5 AM.',
  },
];

export const ACT_ONE_PICKUPS: CampaignPickup[] = [
  {
    itemId: MOVIE_ITEMS.sealedBoxTicket,
    roomId: 'scene_house_empty_2024',
    pos: { x: 620, y: 550 },
    label: 'Resguardo de Mrs. Patel (1994)',
    shortDesc: 'Ticket amarillento pegado debajo de una caja de vinilos',
    inspectText:
      'Ticket Nº 0494 de "Patel Newsagents & Photo, Chalcot Road". Al dorso alguien escribió: "No tirar antes de que vuelvan".',
  },
  {
    itemId: MOVIE_ITEMS.depositEnvelope,
    roomId: 'scene_house_porch',
    pos: { x: 535, y: 550 },
    label: 'Sobre de Fianza & Ticket de Empeño',
    shortDesc: 'Sobre rojo del casero con resguardo del ampli empeñado',
    inspectText:
      'Simon empeñó el ampli compartido por £180 en Camden High St y dejó este resguardo para que no los desalojen el primer viernes.',
  },
  {
    itemId: MOVIE_ITEMS.simonStudioKey,
    roomId: 'scene_house_kitchen',
    pos: { x: 390, y: 550 },
    label: 'Cinta Virgen & Llave del Sótano',
    shortDesc: 'Cinta Sony UX-S + llave numerada del sótano de 1994',
    inspectText:
      'La llave original del sótano de ensayo (antes de que Nidge cambie el candado en el 95) atada a una cinta lista para grabar.',
  },
  {
    itemId: MOVIE_ITEMS.polaroid1994,
    roomId: 'scene_house_roof',
    pos: { x: 640, y: 545 },
    label: 'Polaroid del Pacto (Abril 1994)',
    shortDesc: 'Foto instantánea sacada bajo la llovizna en el tejado',
    inspectText:
      'Los seis apretados contra la chimenea de Chalk Farm el primer fin de semana. Pippa sonríe mirando a Jude mientras sostiene el paraguas.',
  },
];

export const ACT_ONE_NPCS: CampaignNpc[] = [
  {
    id: 'npc_patel',
    name: 'Mrs. Patel',
    role: 'Quiosco y Correo de Chalcot Road',
    roomId: 'scene_house_porch',
    pos: { x: 235, y: 525 },
    inspectText:
      'Mrs. Patel ordena los ejemplares del miércoles de Melody Maker y NME con precisión quirúrgica.',
  },
  {
    id: 'npc_barney',
    name: 'Barnaby "Barney" Moss',
    role: 'Ex-roadie veterano en Pub The Stag',
    roomId: 'scene_camden_pub',
    pos: { x: 760, y: 525 },
    inspectText:
      'Barney Moss lleva la misma chaqueta vaquera desde 1979; conoce a cada inquilino que pasó por Chalcot Road.',
  },
];

export const PROLOGUE_TO_ACT1_CUTSCENE: CutsceneDefinition = {
  id: 'cutscene_prologue_2024_to_1994',
  skippable: true,
  steps: [
    { type: 'play_cue', cue: 'unlock' },
    { type: 'camera_focus', roomId: 'scene_house_empty_2024', target: { x: 860, y: 530 } },
    {
      type: 'dialogue_line',
      speakerLabel: '27 DE AGOSTO DE 2024 · CAMDEN',
      text: 'El candado de 1997 cede. Entre recortes de Melody Maker asoma la Polaroid del primer día y una nota: "Abril de 1994: si pagamos este mes, no nos vamos nunca."',
      durationMs: 2500,
    },
    { type: 'play_cue', cue: 'door' },
    {
      type: 'dialogue_line',
      speakerLabel: 'FLASHBACK → ABRIL DE 1994',
      text: 'Treinta años atrás, bajo la llovizna de Chalcot Road, todavía no salió Definitely Maybe y el mayor problema de la casa se llama Simon Sterling.',
      durationMs: 2400,
    },
    {
      type: 'move_character',
      characterId: 'ACTIVE',
      roomId: 'scene_house_porch',
      position: { x: 460, y: 540 },
      durationMs: 400,
    },
  ],
};

export const ACT1_ROOF_PACT_CUTSCENE: CutsceneDefinition = {
  id: 'cutscene_mm_1994_pacto',
  skippable: true,
  steps: [
    { type: 'camera_focus', roomId: 'scene_house_roof', target: { x: 640, y: 420 } },
    { type: 'play_cue', cue: 'pickup' },
    {
      type: 'dialogue_line',
      speakerLabel: 'MIENTRAS TANTO, EN EL TEJADO (ABRIL 1994)',
      text: 'Pippa ajusta la Polaroid bajo la llovizna sobre Chalk Farm mientras abajo suena "Supersonic" desde la casetera del living.',
      durationMs: 2600,
    },
    {
      type: 'dialogue_line',
      speakerLabel: 'Jude Mercer & Pippa Thorne',
      text: 'Jude intenta una broma sobre la novela Trainspotting para tapar los nervios y termina poniéndole su bufanda a Pippa. Todavía no saben lo difícil que les va a resultar decir las cosas simples.',
      durationMs: 2700,
    },
    {
      type: 'apply_effects',
      effects: [
        { type: 'set_flag', flagId: MOVIE_FLAGS.act1CutscenePactPlayed, value: true },
        { type: 'set_flag', flagId: ACT_ONE_EXTRA_FLAGS.act1Completed, value: true },
      ],
    },
    { type: 'play_cue', cue: 'unlock' },
  ],
};

export const ACT_ONE_CUTSCENE_TRIGGERS: WorldTriggerRule[] = [
  {
    id: 'trg_a1_rooftop_pact',
    onceFlag: MOVIE_FLAGS.act1CutscenePactPlayed,
    condition: {
      type: 'and',
      conditions: [
        { type: 'flag_equals', flagId: MOVIE_FLAGS.act1MailboxSolved, value: true },
        { type: 'flag_equals', flagId: MOVIE_FLAGS.act1SimonMysterySolved, value: true },
      ],
    },
    effects: [{ type: 'set_flag', flagId: ACT_ONE_EXTRA_FLAGS.act1Completed, value: true }],
    priority: 10,
  },
];

export interface ActOnePuzzleOutcome {
  success: boolean;
  message: string;
  cue: SoundCue;
  triggerCutscene?: CutsceneDefinition;
}

export function attemptActOnePuzzle(
  puzzleId: 'puzle_pr_01_abrir_caja_2024' | 'puzle_a1_buzon_fianza' | 'puzle_a1_descifrar_simon',
  state: GameStateData,
  actorId: CharacterId,
): { effects?: Array<{ flagId: string; value: boolean }>; outcome: ActOnePuzzleOutcome } {
  const traits = getCharacterTraits(actorId);
  const partyHas = (itemId: string) =>
    state.selected_character_ids.some((cid) => (state.inventories[cid] ?? []).includes(itemId));
  const actorName = PROTAGONIST_ROSTER.find((p) => p.id === actorId)?.label ?? actorId;

  if (puzzleId === 'puzle_pr_01_abrir_caja_2024') {
    if (state.flags[MOVIE_FLAGS.opened2024Box] === true) {
      return {
        outcome: {
          success: false,
          cue: 'step',
          message: 'La caja de 1997 ya está abierta.',
        },
      };
    }

    const canLockOrTech = traits.includes('trait_lockpick') || traits.includes('trait_technical');
    const canResearchOrSocial = traits.includes('trait_research') || traits.includes('trait_social');

    if (!partyHas(MOVIE_ITEMS.sealedBoxTicket)) {
      return {
        outcome: {
          success: false,
          cue: 'locked',
          message: 'Antes de forzar la caja, recogé el Resguardo de Mrs. Patel (1994) tirado junto a las cajas.',
        },
      };
    }

    if (!canLockOrTech && !canResearchOrSocial) {
      return {
        outcome: {
          success: false,
          cue: 'locked',
          message: `${actorName} no tiene herramientas ni paciencia para este candado. Cambiá a un compañero con maña técnica, pesquisa o trato social.`,
        },
      };
    }

    const routeDesc = canLockOrTech
      ? `${actorName} suelta el pasador oxidado de la caja con pulso preciso.`
      : `${actorName} cruza la fecha del ticket de Mrs. Patel ("0494") y abre el candado.`;

    return {
      effects: [{ flagId: MOVIE_FLAGS.opened2024Box, value: true }],
      outcome: {
        success: true,
        cue: 'unlock',
        message: `${routeDesc} La caja se abre y dispara el recuerdo de abril de 1994.`,
        triggerCutscene: PROLOGUE_TO_ACT1_CUTSCENE,
      },
    };
  }

  if (puzzleId === 'puzle_a1_buzon_fianza') {
    if (state.flags[MOVIE_FLAGS.act1MailboxSolved] === true) {
      return {
        outcome: {
          success: false,
          cue: 'step',
          message: 'El sobre rojo de la fianza y el resguardo de empeño ya están resueltos.',
        },
      };
    }

    const canLockOrAth = traits.includes('trait_lockpick') || traits.includes('trait_athletic');
    const canTechOrSoc = traits.includes('trait_technical') || traits.includes('trait_social');
    if (!canLockOrAth && !canTechOrSoc) {
      return {
        outcome: {
          success: false,
          cue: 'locked',
          message: `${actorName} no llega a destrabar el buzón sin romper el vidrio. Probá con otro miembro del trío (o hablá con Mrs. Patel).`,
        },
      };
    }

    if (!partyHas(MOVIE_ITEMS.depositEnvelope)) {
      return {
        outcome: {
          success: false,
          cue: 'locked',
          message: 'Agarrá primero el Sobre de Fianza & Ticket de Empeño que asoma en el porche.',
        },
      };
    }

    const routeMsg = canLockOrAth
      ? `${actorName} destraba el resorte del buzón desde la reja y asegura el resguardo del ampli antes de que llegue el casero.`
      : `${actorName} desmonta la placa trasera / coordina con Mrs. Patel y evita el desalojo del primer viernes.`;

    const readyForCutscene = state.flags[MOVIE_FLAGS.act1SimonMysterySolved] === true;
    return {
      effects: [{ flagId: MOVIE_FLAGS.act1MailboxSolved, value: true }],
      outcome: {
        success: true,
        cue: 'unlock',
        message: routeMsg,
        triggerCutscene: readyForCutscene ? ACT1_ROOF_PACT_CUTSCENE : undefined,
      },
    };
  }

  // puzle_a1_descifrar_simon
  if (state.flags[MOVIE_FLAGS.act1SimonMysterySolved] === true) {
    return {
      outcome: {
        success: false,
        cue: 'step',
        message: 'Ya descifraron la fuga de Simon y salvaron la llave del sótano de 1994.',
      },
    };
  }

  const canResOrStealth = traits.includes('trait_research') || traits.includes('trait_stealth');
  const canSocOrLock = traits.includes('trait_social') || traits.includes('trait_lockpick');
  if (!canResOrStealth && !canSocOrLock) {
    return {
      outcome: {
        success: false,
        cue: 'locked',
        message: `${actorName} necesita ayuda de alguien con ojo investigador, sigilo, trato social o ganzúa para abrir el maletín de Simon.`,
      },
    };
  }

  if (!partyHas(MOVIE_ITEMS.simonStudioKey)) {
    return {
      outcome: {
        success: false,
        cue: 'locked',
        message: 'Recogé primero la Cinta Virgen & Llave del Sótano junto a la mesa de la cocina.',
      },
    };
  }

  const routeMsg = canResOrStealth
    ? `${actorName} cruza el recibo de Victoria Station con la lista "Top 5" de Simon y deduce su paradero.`
    : `${actorName} usa el dato de Barney Moss en The Stag y destraba el maletín con calma.`;

  const readyForCutscene = state.flags[MOVIE_FLAGS.act1MailboxSolved] === true;
  return {
    effects: [{ flagId: MOVIE_FLAGS.act1SimonMysterySolved, value: true }],
    outcome: {
      success: true,
      cue: 'unlock',
      message: `${routeMsg} ¡Pacto de abril de 1994 sellado!`,
      triggerCutscene: readyForCutscene ? ACT1_ROOF_PACT_CUTSCENE : undefined,
    },
  };
}

export interface CampaignDialogueResult {
  speakerLabel: string;
  text: string;
  options: Array<{ id: string; label: string; action: 'patel_help' | 'barney_tip' | 'close' }>;
}

export function getActOneNpcDialogue(
  npcId: 'npc_patel' | 'npc_barney',
  state: GameStateData,
  actorId: CharacterId,
): CampaignDialogueResult {
  const actorName = CHARACTER_CREATIVE_PROFILES[actorId]?.shortName ?? 'Chicos';

  if (npcId === 'npc_patel') {
    const solvedMailbox = state.flags[MOVIE_FLAGS.act1MailboxSolved] === true;
    const gotDuplicate = state.flags[ACT_ONE_EXTRA_FLAGS.patelDuplicateGot1994] === true;
    return {
      speakerLabel: 'Mrs. Patel · Quiosco Chalcot Road',
      text: solvedMailbox
        ? `Mrs. Patel: "Bien hecho, ${actorName}. Ya le dije al casero que el alquiler del lunes se cubre. Si quieren leer Melody Maker antes de que cierre, pásense mañana."`
        : gotDuplicate
          ? `Mrs. Patel: "El tal Simon pasó a las seis menos cuarto cargando un ampli demasiado pesado. Dejó ese resguardo asomando en el buzón oxidado."`
          : `Mrs. Patel: "Buenos días, ${actorName}. Tengo correspondencia certificada de su casa y el recibo Nº 0494 que nadie reclamó. Sin documento o un trato amable no entrego nada al tuntún."`,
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

  const gotTip = state.flags[ACT_ONE_EXTRA_FLAGS.barneyTipHeard1994] === true;
  return {
    speakerLabel: 'Barnaby "Barney" Moss · Pub The Stag',
    text: gotTip
      ? `Barney Moss: "Simon empeñó el ampli en High Street y gritó algo sobre irse a Bristol antes de que Nirvana o Blur le arruinaran el peinado. Revisen la cocina y las notas del televisor."`
      : `Barney Moss: "¿Otro inquilino nuevo de Chalcot Road? Siéntense, ${actorName}. La rockola anda con el single nuevo de unos chavales de Mánchester llamado Supersonic. ¿Buscan al chico que salió corriendo esta madrugada?"`,
    options: [
      ...(!gotTip
        ? [
            {
              id: 'opt_barney_tip',
              label: 'Invitarle media pinta y preguntar qué dijo Simon antes de irse',
              action: 'barney_tip' as const,
            },
          ]
        : []),
      { id: 'opt_barney_close', label: 'Brindar y seguir', action: 'close' },
    ],
  };
}

export function getActOneCompanionBanter(actorId: CharacterId, targetId: CharacterId): string {
  const pair = new Set([actorId, targetId]);
  if (pair.has(CHARACTER_A_ID) && pair.has(CHARACTER_B_ID)) {
    return 'Jude y Pippa discuten si el disco nuevo de Blur va a envejecer bien: ella dice que "Parklife" es pop perfecto; él cita la novela Trainspotting para parecer profundo.';
  }
  if (pair.has(CHARACTER_C_ID)) {
    return 'Declan chequea la hora para el partido del Arsenal en su libro Fever Pitch: "Si no arreglamos el alquiler antes del viernes, dormimos en Highbury."';
  }
  const actor = CHARACTER_CREATIVE_PROFILES[actorId]?.shortName ?? actorId;
  const target = CHARACTER_CREATIVE_PROFILES[targetId]?.shortName ?? targetId;
  return `${actor} y ${target} revisan las cajas de mudanza buscando qué quedó del equipo de Simon Sterling.`;
}

export function createActOneCampaignState(selectedIds?: CharacterId[]): GameStateData {
  const defaultTeam: CharacterId[] = [CHARACTER_A_ID, CHARACTER_B_ID, CHARACTER_C_ID];
  const validParty =
    selectedIds && validatePartySelection(selectedIds).valid ? selectedIds : defaultTeam;

  const state = new GameStateData();
  state.save_format_version = CURRENT_SAVE_FORMAT_VERSION;
  state.active_character_id = validParty[0];
  state.selected_character_ids = [...validParty];
  state.character_rooms = {};
  state.character_positions = {};

  validParty.forEach((id, idx) => {
    state.character_rooms[id] = 'scene_house_empty_2024';
    state.character_positions[id] = { x: 240 + idx * 140, y: 540 };
    state.inventories[id] = [];
  });

  state.inventories[ACT_ONE_WORLD_OWNER] = [
    MOVIE_ITEMS.sealedBoxTicket,
    MOVIE_ITEMS.depositEnvelope,
    MOVIE_ITEMS.simonStudioKey,
    MOVIE_ITEMS.polaroid1994,
  ];

  state.flags = {
    [MOVIE_FLAGS.opened2024Box]: false,
    [MOVIE_FLAGS.act1MailboxSolved]: false,
    [MOVIE_FLAGS.act1SimonMysterySolved]: false,
    [MOVIE_FLAGS.act1CutscenePactPlayed]: false,
    [ACT_ONE_EXTRA_FLAGS.oasisNewsHeard2024]: false,
    [ACT_ONE_EXTRA_FLAGS.peelSessionHeard1994]: false,
    [ACT_ONE_EXTRA_FLAGS.simonTop5Read1994]: false,
    [ACT_ONE_EXTRA_FLAGS.polaroidPicked1994]: false,
    [ACT_ONE_EXTRA_FLAGS.barneyTipHeard1994]: false,
    [ACT_ONE_EXTRA_FLAGS.patelDuplicateGot1994]: false,
    [ACT_ONE_EXTRA_FLAGS.act1Completed]: false,
  };

  state.world_entities = {};
  state.variables = { interactions_count: 0 };
  state.visited_rooms = ['scene_house_empty_2024'];
  return state;
}

export function isActOneCampaignState(state: GameStateData): boolean {
  const activeRoom = state.character_rooms[state.active_character_id];
  return ACT_ONE_ROOM_IDS.includes(activeRoom as ActOneRoomId);
}

export function getTraitBadgeLabel(trait: TraitId): string {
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

// Abstract WorldBlueprint specifically for Prólogo + Acto I so we verify 20/20 teams in Vitest
const ACT_ONE_ABSTRACT_PUZZLES: AbstractPuzzleAction[] = [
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
    effects: [
      { type: 'set_flag', flagId: MOVIE_FLAGS.act1SimonMysterySolved, value: true },
      { type: 'set_flag', flagId: ACT_ONE_EXTRA_FLAGS.act1Completed, value: true },
    ],
  },
];

export const ACT_ONE_PLAYABLE_BLUEPRINT: WorldBlueprint = {
  rooms: ACT_ONE_ROOMS,
  worldPickupRooms: {
    pk_a1_ticket: {
      itemId: MOVIE_ITEMS.sealedBoxTicket,
      ownerId: ACT_ONE_WORLD_OWNER,
      roomId: 'scene_house_empty_2024',
    },
    pk_a1_deposit: {
      itemId: MOVIE_ITEMS.depositEnvelope,
      ownerId: ACT_ONE_WORLD_OWNER,
      roomId: 'scene_house_porch',
    },
    pk_a1_simon_key: {
      itemId: MOVIE_ITEMS.simonStudioKey,
      ownerId: ACT_ONE_WORLD_OWNER,
      roomId: 'scene_house_kitchen',
    },
    pk_a1_polaroid: {
      itemId: MOVIE_ITEMS.polaroid1994,
      ownerId: ACT_ONE_WORLD_OWNER,
      roomId: 'scene_house_roof',
    },
  },
  puzzles: ACT_ONE_ABSTRACT_PUZZLES,
  createInitialState: (team) => createActOneCampaignState(team),
  maxIterations: 24,
  goalCondition: {
    type: 'and',
    conditions: [
      { type: 'flag_equals', flagId: MOVIE_FLAGS.opened2024Box, value: true },
      { type: 'flag_equals', flagId: MOVIE_FLAGS.act1MailboxSolved, value: true },
      { type: 'flag_equals', flagId: MOVIE_FLAGS.act1SimonMysterySolved, value: true },
      { type: 'flag_equals', flagId: ACT_ONE_EXTRA_FLAGS.act1Completed, value: true },
      { type: 'room_visited', roomId: 'scene_house_roof' },
      { type: 'room_visited', roomId: 'scene_camden_pub' },
    ],
  },
};

export function checkAllPartyCharsValid(ids: string[]): CharacterId[] {
  return ids.filter((id): id is CharacterId =>
    ALL_CHARACTER_IDS.includes(id as CharacterId),
  );
}
