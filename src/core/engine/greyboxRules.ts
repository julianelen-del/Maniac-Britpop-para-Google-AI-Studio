import {
  ACCESS_FLAG_ID,
  CHARACTER_A_ID,
  EVIDENCE_FLAG_ID,
  ITEM_2_ID,
  ITEM_ID,
  NPC_OWNER,
  PUZZLE_FLAG_ID,
  ROOM_A_ID,
  ROOM_B_ID,
  ROOM_C_ID,
  VAR_INTERACTIONS_COUNT,
  WORLD_ENTITY_EVIDENCE_ID,
  WORLD_ENTITY_GATE_ID,
} from '../greybox/greyboxLogic';
import { CutsceneDefinition } from './cutsceneRunner';
import { InteractionRule } from './interactionSystem';

export const GREYBOX_INTERACTION_RULES: InteractionRule[] = [
  {
    id: 'look_evidence_a',
    verb: 'LOOK_AT',
    targetKind: 'hotspot',
    targetId: WORLD_ENTITY_EVIDENCE_ID,
    effects: [
      { type: 'set_flag', flagId: EVIDENCE_FLAG_ID, value: true },
      { type: 'set_entity_state', entityId: WORLD_ENTITY_EVIDENCE_ID, state: 'examined' },
      { type: 'increment_variable', varId: VAR_INTERACTIONS_COUNT, delta: 1 },
    ],
    message:
      'Contestador (cinta parpadeando): mensaje cortado del viernes + recorte del Daily Mirror "Blur vs. Oasis" para el lunes 14.',
    audioCue: 'pickup',
    priority: 10,
  },
  {
    id: 'use_evidence_a',
    verb: 'USE',
    targetKind: 'hotspot',
    targetId: WORLD_ENTITY_EVIDENCE_ID,
    effects: [
      { type: 'set_flag', flagId: EVIDENCE_FLAG_ID, value: true },
      { type: 'set_entity_state', entityId: WORLD_ENTITY_EVIDENCE_ID, state: 'examined' },
      { type: 'increment_variable', varId: VAR_INTERACTIONS_COUNT, delta: 1 },
    ],
    message:
      'Reproducís el mensaje cortado del contestador: "...el máster no lo tiene la prensa, está en la casa".',
    audioCue: 'pickup',
    priority: 5,
  },
  {
    id: 'look_item_1',
    verb: 'LOOK_AT',
    targetKind: 'world_item',
    targetId: ITEM_ID,
    message:
      'Casete Máster TDK ("DEMO 95"): grabado en el 4-pistas del sótano. Nidge Henderson bloqueó el estudio hasta recuperarlo.',
    priority: 10,
  },
  {
    id: 'look_item_2',
    verb: 'LOOK_AT',
    targetKind: 'world_item',
    targetId: ITEM_2_ID,
    message:
      'Carrete 35mm ("Glastonbury 95"): fotos del set sorpresa de Pulp en junio con "Common People". Lleva iniciales de Pippa.',
    priority: 10,
  },
  {
    id: 'look_npc_test',
    verb: 'LOOK_AT',
    targetKind: 'npc',
    targetId: NPC_OWNER,
    message:
      'Nigel "Nidge" Henderson: ex-A&R con resaca perpetua y llave del estudio cerrado. Vigila la salida hacia el pub.',
    priority: 10,
  },
  {
    id: 'give_item_1_to_npc_test',
    verb: 'GIVE',
    targetKind: 'npc',
    targetId: NPC_OWNER,
    secondaryItemId: ITEM_ID,
    condition: {
      type: 'and',
      conditions: [
        { type: 'flag_equals', flagId: PUZZLE_FLAG_ID, value: false },
        { type: 'has_item', ownerId: 'ACTIVE', itemId: ITEM_ID },
        { type: 'character_in_room', characterId: 'ACTIVE', roomId: ROOM_B_ID },
      ],
    },
    effects: [
      { type: 'transfer_item', itemId: ITEM_ID, fromOwner: 'ACTIVE', toOwner: NPC_OWNER },
      { type: 'set_flag', flagId: PUZZLE_FLAG_ID, value: true },
      { type: 'set_flag', flagId: ACCESS_FLAG_ID, value: true },
      { type: 'set_entity_state', entityId: WORLD_ENTITY_GATE_ID, state: 'unlocked' },
      { type: 'increment_variable', varId: VAR_INTERACTIONS_COUNT, delta: 1 },
    ],
    message:
      'Entregás el Casete Máster TDK a Nidge Henderson. Suelta la llave: el Estudio (4 Pistas) queda abierto.',
    failMessage:
      'Necesitás estar en la Cocina con Nidge y llevar el Casete Máster TDK ("DEMO 95").',
    audioCue: 'unlock',
    priority: 20,
  },
  {
    id: 'use_item_1_with_npc_test',
    verb: 'USE',
    targetKind: 'npc',
    targetId: NPC_OWNER,
    secondaryItemId: ITEM_ID,
    condition: {
      type: 'and',
      conditions: [
        { type: 'flag_equals', flagId: PUZZLE_FLAG_ID, value: false },
        { type: 'has_item', ownerId: 'ACTIVE', itemId: ITEM_ID },
        { type: 'character_in_room', characterId: 'ACTIVE', roomId: ROOM_B_ID },
      ],
    },
    effects: [
      { type: 'transfer_item', itemId: ITEM_ID, fromOwner: 'ACTIVE', toOwner: NPC_OWNER },
      { type: 'set_flag', flagId: PUZZLE_FLAG_ID, value: true },
      { type: 'set_flag', flagId: ACCESS_FLAG_ID, value: true },
      { type: 'set_entity_state', entityId: WORLD_ENTITY_GATE_ID, state: 'unlocked' },
      { type: 'increment_variable', varId: VAR_INTERACTIONS_COUNT, delta: 1 },
    ],
    message:
      'Le mostrás y entregás el Casete Máster TDK a Nidge. Desbloquea la puerta del Estudio.',
    failMessage: 'No se pudo entregar el Casete Máster TDK a Nidge.',
    audioCue: 'unlock',
    priority: 20,
  },
  {
    id: 'look_gate_bc_locked',
    verb: 'LOOK_AT',
    targetKind: 'door',
    targetId: WORLD_ENTITY_GATE_ID,
    condition: { type: 'flag_equals', flagId: ACCESS_FLAG_ID, value: false },
    message:
      'Puerta del Estudio (cerrada con doble llave): Nidge no la abre hasta tener de vuelta el Casete Máster TDK.',
    priority: 15,
  },
  {
    id: 'look_gate_bc_unlocked',
    verb: 'LOOK_AT',
    targetKind: 'door',
    targetId: WORLD_ENTITY_GATE_ID,
    condition: { type: 'flag_equals', flagId: ACCESS_FLAG_ID, value: true },
    message: `Puerta del Estudio (abierta): acceso libre hacia ${ROOM_C_ID}.`,
    priority: 15,
  },
];

export const TECHNICAL_DEMO_CUTSCENE: CutsceneDefinition = {
  id: 'cutscene_tech_overview',
  skippable: true,
  steps: [
    { type: 'play_cue', cue: 'step' },
    { type: 'camera_focus', roomId: ROOM_A_ID, target: { x: 420, y: 515 } },
    {
      type: 'dialogue_line',
      speakerLabel: '27 AGO 2024 → FLASHBACK 12 AGO 1995',
      text: 'El anuncio de la reunión de Oasis despierta la memoria de aquel sábado en Camden, entre revistas Melody Maker y discos de Suede y Parklife.',
      durationMs: 1400,
    },
    { type: 'camera_focus', roomId: ROOM_B_ID, target: { x: 930, y: 525 } },
    {
      type: 'dialogue_line',
      speakerLabel: 'NIDGE HENDERSON',
      text: 'Si no aparece el Casete Máster TDK antes de que salga el duelo Blur vs. Oasis el lunes, nadie entra al estudio.',
      durationMs: 1400,
    },
    {
      type: 'apply_effects',
      effects: [
        { type: 'set_flag', flagId: EVIDENCE_FLAG_ID, value: true },
        { type: 'set_entity_state', entityId: WORLD_ENTITY_EVIDENCE_ID, state: 'examined' },
        { type: 'increment_variable', varId: VAR_INTERACTIONS_COUNT, delta: 1 },
      ],
    },
    { type: 'play_cue', cue: 'unlock' },
    {
      type: 'dialogue_line',
      speakerLabel: 'FLASHBACK ACTIVO',
      text: `El contestador automático ya guarda la primera pista para ${CHARACTER_A_ID === 'character_test_a' ? 'Jude y sus compañeros' : 'el equipo'}.`,
      durationMs: 1100,
    },
  ],
};
