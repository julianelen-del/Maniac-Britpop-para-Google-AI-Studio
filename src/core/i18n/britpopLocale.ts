import { MovieRoomId } from '../creative/movieScriptBlueprint';
import { CharacterId } from '../greybox/greyboxLogic';
import { TraitId } from '../party/partyManager';
import { SupportedLocale } from '../persistence/settingsManager';

export interface BilingualText {
  es: string;
  en: string;
}

export function tBi(text: BilingualText, locale: SupportedLocale): string {
  return locale === 'en' ? text.en : text.es;
}

export const UI_COPY = {
  topbar_new_game: { es: 'Nueva Partida', en: 'New Game' },
  topbar_choose_party: { es: 'Elegir Equipo (3/6)', en: 'Choose Trio (3/6)' },
  topbar_close_party: { es: 'Cerrar Equipo', en: 'Close Trio' },
  topbar_save: { es: 'Guardar Partida', en: 'Save Game' },
  topbar_audio_on: { es: 'Audio: ON', en: 'Audio: ON' },
  topbar_audio_off: { es: 'Audio: OFF', en: 'Audio: OFF' },
  topbar_inspector_show: { es: 'Inspector Técnico', en: 'Dev Inspector' },
  topbar_inspector_hide: { es: 'Ocultar Inspector Técnico', en: 'Hide Dev Inspector' },
  topbar_lang_label: { es: 'Idioma: ES', en: 'Lang: EN (UK)' },
  topbar_legacy_scene: { es: 'Escena 2024 → 1995', en: 'Scene 2024 → 1995' },

  ctrl_controlling: { es: 'Controlando a:', en: 'Controlling:' },
  ctrl_obj_short: { es: 'obj', en: 'item' },
  ctrl_in_room: { es: 'En la sala:', en: 'In the room:' },
  ctrl_alone: { es: 'Solo/a', en: 'Alone' },
  ctrl_pocket_of: { es: 'Bolsillo de', en: 'Pocket of' },
  ctrl_empty: { es: 'vacío', en: 'empty' },
  ctrl_in_hand: { es: 'En mano:', en: 'Holding:' },
  ctrl_look_mode: { es: 'Modo Mirar', en: 'Examine Mode' },
  ctrl_looking_target: { es: 'Mirando (clic en objetivo)', en: 'Examining (click target)' },
  ctrl_hints_on: { es: 'Pistas [Tab]: ON', en: 'Hints [Tab]: ON' },
  ctrl_hints_off: { es: 'Pistas [Tab]: OFF', en: 'Hints [Tab]: OFF' },
  ctrl_default_hint: { es: 'Clic izq.: actuar · Clic der.: mirar', en: 'Left-click: act · Right-click: examine' },
  ctrl_stage_footer: {
    es: 'Clic izq.: actuar · Clic der.: mirar · Tab: pistas · Teclas 1/2/3: cambiar protagonista',
    en: 'Left-click: act · Right-click: examine · Tab: hints · Keys 1/2/3: switch character',
  },
  ctrl_pass_prefix: { es: 'Pasar', en: 'Give' },
  ctrl_revive_prefix: { es: 'Reanimar a', en: 'Revive' },
  ctrl_rewind_prefix: { es: 'Rebobinar Checkpoint', en: 'Rewind Checkpoint' },

  act_advance_2: { es: 'Avanzar a Acto II (Ago 1995) →', en: 'Continue to Act II (Aug 1995) →' },
  act_advance_3: { es: 'Avanzar a Acto III (Sep 1997) →', en: 'Cut to Act III (Sep 1997) →' },
  act_advance_4: { es: 'Ir al Epílogo 2024 →', en: 'Go to Epilogue 2024 →' },
  act_keep_exploring: { es: 'Seguir explorando este acto', en: 'Keep exploring this act' },

  banner_act1_title: {
    es: 'ACTO I COMPLETADO · PACTO DE ABRIL DE 1994',
    en: 'ACT I COMPLETE · THE APRIL 1994 ROOFTOP PACT',
  },
  banner_act1_body: {
    es: 'Rescataron la fianza, descifraron la fuga de Simon Sterling y sellaron el pacto en el tejado de Chalk Farm. Dieciséis meses después llega el fin de semana Blur vs. Oasis… y una caja con 500 vinilos mal prensados.',
    en: "You rescued the rent deposit, unpicked Simon Sterling's midnight flit and sealed the pact on the Chalk Farm roof. Sixteen months later comes the Blur vs Oasis weekend… and a box of 500 mispressed 7-inch singles.",
  },
  banner_act1_cta: {
    es: 'Continuar a Acto II · 11–14 de agosto de 1995 →',
    en: 'Continue to Act II · 11–14 August 1995 →',
  },
  banner_act2_title: {
    es: 'ACTO II COMPLETADO · AGOSTO 1995 & LOS 500 VINILOS',
    en: 'ACT II COMPLETE · AUGUST 1995 & THE 500 WRONGLY PRESSED RECORDS',
  },
  banner_act2_body: {
    es: 'Recuperaron la cinta Cara B de entre las cajas de Damian Rook en Soho. Dos años más tarde, en septiembre de 1997, toca reunirse en The Stag para despedir a Barney Moss.',
    en: "You rescued the Side B tape from Damian Rook's crates in Soho. Two years on, in September 1997, everyone gathers at The Stag to raise a pint for Barney Moss.",
  },
  banner_act2_cta: {
    es: 'Cortar a Acto III · Septiembre de 1997 →',
    en: 'Cut to Act III · September 1997 →',
  },
  banner_act3_title: {
    es: 'ACTO III COMPLETADO · AMANECER EN PRIMROSE HILL (1997)',
    en: 'ACT III COMPLETE · DAWN ON PRIMROSE HILL (1997)',
  },
  banner_act3_body: {
    es: 'Devolvieron las llaves de Chalcot Road mirando Londres amanecer en 1997. Ahora vuelve la escena al martes 27 de agosto de 2024 para poner ese single 7" en el tocadiscos.',
    en: "You handed back the Chalcot Road keys watching London wake in 1997. Now we cut back to Tuesday 27 August 2024 to drop the needle on that surviving 7-inch single.",
  },
  banner_act3_cta: {
    es: 'Volver al Epílogo · 27 de agosto de 2024 →',
    en: 'Return to Epilogue · 27 August 2024 →',
  },

  cutscene_badge: { es: 'ESCENA PARALELA · PASO', en: 'MEANWHILE… · STEP' },
  cutscene_loading: { es: 'Cargando escena...', en: 'Loading scene...' },
  cutscene_skip: { es: 'Saltar escena', en: 'Skip scene' },

  fate_badge: {
    es: 'MUERTE REVERSIBLE · EQUIPO INCAPACITADO',
    en: 'REVERSIBLE FATE · WHOLE TRIO INCAPACITATED',
  },
  fate_title: { es: 'Ningún Game Over definitivo', en: 'No permanent Game Over' },
  fate_body: {
    es: 'Todos los miembros del trío quedaron incapacitados. Usá el último checkpoint seguro para rebobinar.',
    en: 'All three flatmates are out of action. Rewind to the latest safe checkpoint to carry on.',
  },
  fate_rewind: { es: 'Rebobinar último Checkpoint seguro', en: 'Rewind to latest safe checkpoint' },

  ending_badge: {
    es: 'FINAL DESBLOQUEADO · BRITPOP MANSION',
    en: 'ENDING UNLOCKED · BRITPOP MANSION',
  },
  ending_tone: { es: 'Tono:', en: 'Tone:' },
  ending_stat_trio: { es: 'Trío:', en: 'Trio:' },
  ending_stat_rooms: { es: 'Escenarios:', en: 'Locations:' },
  ending_stat_flags: { es: 'Hitos:', en: 'Milestones:' },
  ending_stat_decisions: { es: 'Decisiones:', en: 'Choices:' },
  ending_replay_act2: {
    es: 'Rejugar desde Acto II (Explorar otro final)',
    en: 'Replay from Act II (Explore another ending)',
  },
  ending_new_game: { es: 'Nueva Partida (Prólogo 2024)', en: 'New Game (Prologue 2024)' },

  party_title: {
    es: 'ELEGÍ 3 INQUILINOS DE BRITPOP MANSION (CAMDEN · 1994–1997)',
    en: 'PICK 3 CAMDEN FLATMATES FOR BRITPOP MANSION (1994–1997)',
  },
  party_subtitle: {
    es: 'Armá tu trío entre los 6 habitantes de la casa (20 combinaciones válidas). Si incluís a Jude Mercer y Pippa Thorne juntos, vivís el enredo romántico desde adentro.',
    en: 'Build your trio from the 6 housemates (20 valid combinations). Pick Jude Mercer and Pippa Thorne together to experience the romantic tangle from the inside.',
  },
  party_back: { es: 'Volver', en: 'Back' },
  party_listening: { es: 'Suena en su cuarto:', en: 'On their stereo:' },
  party_chosen: { es: 'Trío elegido:', en: 'Selected trio:' },
  party_ready: {
    es: 'Listos para empezar en Chalcot Road',
    en: 'Ready to begin on Chalcot Road',
  },
  party_need_three: {
    es: 'Elegí exactamente 3 protagonistas',
    en: 'Select exactly 3 flatmates',
  },
  party_default_btn: { es: 'Trío Inicial (Jude + Pippa + Declan)', en: 'Default Trio (Jude + Pippa + Declan)' },
  party_start_btn: { es: 'Empezar Historia con Trío (3/6)', en: 'Start Story with Trio (3/6)' },

  recovery_title: { es: 'RECUPERACIÓN DE GUARDADO', en: 'SAVE RECOVERY' },
  recovery_desc: {
    es: 'Aislamiento ante fallo de integridad o corrupción de guardado. El estado activo no se reemplaza hasta validar esquema y SHA-256.',
    en: 'Safe quarantine after integrity or save-file corruption. Active state is never overwritten until schema and SHA-256 checks pass.',
  },
  recovery_exit: { es: 'Volver al Juego', en: 'Return to Game' },
  recovery_diag_title: { es: 'Diagnóstico de Slots', en: 'Slot Diagnostics' },
  recovery_mode_inspect: { es: 'Modo Inspección', en: 'Inspection Mode' },
  recovery_mode_status: { es: 'Estado:', en: 'Status:' },
  recovery_primary: { es: 'Archivo primario', en: 'Primary file' },
  recovery_backup: { es: 'Respaldo (.bak)', en: 'Backup (.bak)' },
  recovery_temp: { es: 'Temporal (.tmp)', en: 'Temp file (.tmp)' },
  recovery_present: { es: 'Presente', en: 'Present' },
  recovery_absent: { es: 'Ausente', en: 'Missing' },
  recovery_temp_dirty: { es: 'Presente (residuo)', en: 'Present (leftover)' },
  recovery_temp_clean: { es: 'Limpio', en: 'Clean' },
  recovery_options_title: { es: 'Opciones de Recuperación Segura', en: 'Safe Recovery Options' },
  recovery_opt_1: {
    es: '1. Reintentar carga / recuperar desde .bak',
    en: '1. Retry load / recover from .bak',
  },
  recovery_opt_2: {
    es: '2. Importar Save JSON externo (verificado SHA-256)',
    en: '2. Import external Save JSON (SHA-256 verified)',
  },
  recovery_opt_3: {
    es: '3. Iniciar nueva partida limpia (sin borrar slots hasta guardar)',
    en: '3. Start clean new game (keeps existing slots until saved)',
  },
} as const;

export const PROTAGONIST_BIOS_EN: Record<
  CharacterId,
  { origin: string; role: string; bio: string; musicTaste: string }
> = {
  character_test_a: {
    origin: 'Glasgow / lives in Camden',
    role: 'Freelance music writer (Melody Maker) & ex-guitarist',
    bio: 'Male half of the tangle. Can fix a Tascam portastudio with a paperclip, yet hides behind Top 5 lists and caustic reviews rather than admit he recorded a 3 AM confession on Side B.',
    musicTaste: 'The Smiths, Teenage Fanclub, Suede, Oasis (Supersonic / Definitely Maybe)',
  },
  character_test_b: {
    origin: 'Brighton / lives in Kentish Town',
    role: 'Junior indie press officer & 35mm photographer',
    bio: 'Female half of the tangle. Talks her way past any backstage door in London, yet dates easygoing drummer Gid convinced Jude stood her up on purpose at Glastonbury.',
    musicTaste: 'Pulp (Common People), Elastica, Blur (Parklife), Blondie',
  },
  character_test_c: {
    origin: 'Dublin',
    role: 'Soho bicycle courier & Arsenal obsessive',
    bio: 'Pedals galley proofs across Soho rain or shine, knows every stage-door bouncer by name and reckons someone swapped the master crates at Rainy Day Records.',
    musicTaste: 'Pearl Jam, Soundgarden, Blur, Thin Lizzy',
  },
  character_test_d: {
    origin: 'Leeds',
    role: 'Pop columnist for Select & The Face',
    bio: 'Fastest shorthand on Parkway and quickest wit at closing time, tempted to turn the house’s romantic wreckage into a dazzlingly cruel feature.',
    musicTaste: 'The Cure, New Order, Jarvis Cocker, Echobelly',
  },
  character_test_e: {
    origin: 'Manchester',
    role: 'Post-Madchester sound engineer',
    bio: 'Picks dodgy flat locks with a bass plectrum, rescues smoking mixing desks before encores and still misses Spike Island 1990.',
    musicTaste: 'The Stone Roses, Happy Mondays, Inspiral Carpets',
  },
  character_test_f: {
    origin: 'Bristol',
    role: 'Attic zine illustrator & darkroom printer',
    bio: 'Late-night grounding wire against Britpop swagger. Her Ilford contact sheets hold the alibis nobody else bothered to develop.',
    musicTaste: 'Massive Attack, PJ Harvey, Portishead (Dummy), Joy Division',
  },
};

export const TRAIT_BADGES_EN: Record<TraitId, string> = {
  trait_technical: 'Tech',
  trait_social: 'Charm',
  trait_lockpick: 'Lockpick',
  trait_athletic: 'Athletic',
  trait_research: 'Research',
  trait_stealth: 'Stealth',
};

export const ROOM_LABELS_EN: Record<MovieRoomId, string> = {
  scene_house_empty_2024: 'Empty Flat · 27 Aug 2024',
  scene_house_porch: "Porch & Mrs Patel's Newsagent's",
  scene_house_living: 'The Chaotic Living Room',
  scene_house_kitchen: 'Kitchen & Chore Board',
  scene_house_studio: 'Cellar Tascam Studio',
  scene_house_attic: 'Attic & Darkroom',
  scene_house_roof: 'Camden Rooftop',
  scene_camden_pub: 'The Stag Pub (Camden)',
  scene_camden_records: 'Vinyl Exchange Record Shop',
  scene_camden_tube: 'Camden Town Tube Station',
  scene_camden_club: 'The Underworld Club',
  scene_soho_phonebox: 'Berwick Street Alley (Soho)',
  scene_soho_press: 'Melody Maker / Select Desk',
  scene_soho_label: 'Rainy Day Records Office',
  scene_primrose_hill: 'Primrose Hill · Dawn',
};

export const DOOR_LABELS_EN: Record<string, string> = {
  m_door_2024_to_porch: 'TO 1994 PORCH →',
  m_door_porch_to_2024: 'EPILOGUE 2024',
  m_door_porch_to_living: 'INTO LIVING ROOM →',
  m_door_porch_to_pub: 'THE STAG PUB →',
  m_door_porch_to_records: 'VINYL EXCHANGE →',
  m_door_porch_to_tube: 'CAMDEN TUBE →',
  m_door_living_to_porch: '← TO PORCH',
  m_door_living_to_attic: 'STAIRS TO ATTIC ↑',
  m_door_living_to_kitchen: 'TO KITCHEN →',
  m_door_kitchen_to_living: '← TO LIVING ROOM',
  m_door_kitchen_to_studio: 'CELLAR STUDIO (4-TRACK) ↓',
  m_door_studio_to_kitchen: '← UP TO KITCHEN',
  m_door_attic_to_living: '← DOWN TO LIVING ROOM',
  m_door_attic_to_roof: 'OUT TO ROOFTOP ↑',
  m_door_roof_to_attic: '← INTO ATTIC',
  m_door_pub_to_porch: '← BACK TO CHALCOT RD',
  m_door_pub_to_club: 'THE UNDERWORLD →',
  m_door_records_to_porch: '← BACK TO FLAT',
  m_door_records_to_tube: 'CAMDEN TOWN TUBE →',
  m_door_tube_to_porch: '← UP TO CHALCOT RD',
  m_door_tube_to_records: 'EXIT TO VINYL EXCHANGE',
  m_door_tube_to_soho: 'SOUTHBOUND → BERWICK ST (SOHO)',
  m_door_tube_to_primrose: 'PATH TO PRIMROSE HILL ↑',
  m_door_club_to_pub: '← TO THE STAG PUB',
  m_door_club_to_label: 'RAINY DAY RECORDS (SOHO) →',
  m_door_phone_to_tube: '← TUBE TO CAMDEN',
  m_door_phone_to_press: 'MELODY MAKER / SELECT DESK →',
  m_door_press_to_phone: '← TO BERWICK STREET',
  m_door_press_to_label: 'RAINY DAY OFFICE →',
  m_door_label_to_press: '← TO PRESS DESK',
  m_door_label_to_club: 'DOWN TO THE UNDERWORLD →',
  m_door_primrose_to_tube: '← DOWN TO CAMDEN TOWN',
  m_door_primrose_to_2024: 'CUT TO AUGUST 2024 →',
};

export interface LocalizedCutsceneCopy {
  steps: Array<{ speakerLabel: string; text: string }>;
}

export const CUTSCENES_EN: Record<string, LocalizedCutsceneCopy> = {
  cutscene_prologue_2024_to_1994: {
    steps: [
      {
        speakerLabel: '27 AUGUST 2024 · CAMDEN',
        text: 'The 1997 brass padlock clicks open. Between old Melody Maker clippings sits a damp Polaroid and a note: "April 1994: if we make rent this month, we’re never leaving."',
      },
      {
        speakerLabel: 'FLASHBACK → APRIL 1994',
        text: "Thirty years earlier, under Chalcot Road drizzle, Definitely Maybe isn't even out yet and the flat’s biggest crisis goes by the name of Simon Sterling.",
      },
    ],
  },
  cutscene_mm_1994_pacto: {
    steps: [
      {
        speakerLabel: 'MEANWHILE, ON THE ROOFTOP (APRIL 1994)',
        text: 'Pippa frames the Polaroid in the Chalk Farm drizzle while "Supersonic" drifts up from the living-room tape deck.',
      },
      {
        speakerLabel: 'Jude Mercer & Pippa Thorne',
        text: 'Jude cracks a nervous joke about the Trainspotting novel and ends up draping his scarf round Pippa’s shoulders. Neither knows yet how hard simple sentences will become.',
      },
    ],
  },
  cutscene_mm_1995_malentendido: {
    steps: [
      {
        speakerLabel: 'MEANWHILE, IN THE LIVING ROOM (AUGUST 1995)',
        text: 'Gid trips straight over the Panasonic answerphone flex while unplugging his practice amp.',
      },
      {
        speakerLabel: 'Panasonic Answerphone',
        text: 'One sharp beep wipes Friday’s message clean—and neither Gideon nor Pippa ever clocks what happened.',
      },
    ],
  },
  cutscene_mm_1995_carrete: {
    steps: [
      {
        speakerLabel: 'MEANWHILE, ON BERWICK STREET',
        text: 'Under the sodium glow of the phonebox, the Glastonbury contact sheet reveals Jude standing in the rain with two warm cans.',
      },
    ],
  },
  cutscene_mm_1997_despedida: {
    steps: [
      {
        speakerLabel: 'MEANWHILE, AMONG PACKING CRATES (1997)',
        text: 'Gid sets the silver plectrum on the old Tascam portastudio: "It was never my song, Pippa. Always pointed this way."',
      },
    ],
  },
};
