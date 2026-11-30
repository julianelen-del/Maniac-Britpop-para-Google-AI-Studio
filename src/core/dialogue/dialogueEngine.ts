import { GameStateData } from '../data/gameStateData';
import {
  DialogueGraphDefinition,
  resolveDialogueEntry,
} from '../engine/dialogueTree';
import {
  ACCESS_FLAG_ID,
  CHARACTER_A_ID,
  CharacterId,
  EVIDENCE_FLAG_ID,
  ITEM_2_ID,
  ITEM_ID,
  NPC_OWNER,
  PUZZLE_FLAG_ID,
  WORLD_ENTITY_GATE_ID,
} from '../greybox/greyboxLogic';

export type DialogueActionType = 'deliver_item_test_1' | 'close';

export interface DialogueOption {
  id: string;
  label: string;
  action: DialogueActionType;
}

export interface DialogueNode {
  speakerLabel: string;
  branchId: string;
  text: string;
  options: DialogueOption[];
}

export const NPC_TEST_DIALOGUE_GRAPH: DialogueGraphDefinition = {
  id: 'npc_test_graph',
  entryNodeIds: [
    'post_solved',
    'ready_with_item_1',
    'a_examined_no_item',
    'a_initial',
    'b_has_item_2',
    'b_initial',
  ],
  nodes: {
    post_solved: {
      id: 'post_solved',
      speakerLabel: 'Nidge Henderson',
      priority: 100,
      condition: { type: 'flag_equals', flagId: PUZZLE_FLAG_ID, value: true },
      text: (state) =>
        state.flags[ACCESS_FLAG_ID] === true
          ? 'Nidge: "Tengo el Casete Máster TDK a salvo. La puerta del Estudio queda abierta; arreglen sus líos sentimentales ahí adentro."'
          : 'Nidge: "La cinta ya está bajo llave."',
      choices: [{ id: 'opt_close_solved', label: 'Cerrar conversación', nextNodeId: null }],
    },
    ready_with_item_1: {
      id: 'ready_with_item_1',
      speakerLabel: 'Nidge Henderson',
      priority: 80,
      condition: { type: 'has_item', ownerId: 'ACTIVE', itemId: ITEM_ID },
      text: (state, ctx) => {
        const speakerId = ctx.activeCharacterId ?? state.active_character_id;
        const speakerName =
          speakerId === CHARACTER_A_ID
            ? 'Jude'
            : speakerId === 'character_test_b'
              ? 'Pippa'
              : speakerId;
        const contextNote =
          state.flags[EVIDENCE_FLAG_ID] === true
            ? 'Ya escuchaste ese mensaje cortado en el contestador del living y trajiste el Casete Máster TDK.'
            : 'Tenés el Casete Máster TDK ("DEMO 95") en el bolsillo.';
        return `Nidge (${speakerName}): "${contextNote} Si me lo das antes de que el Daily Mirror publique otra estupidez sobre Blur y Oasis, te abro el Estudio."`;
      },
      choices: [
        {
          id: 'opt_deliver_item_1',
          label: 'Entregar Casete Máster TDK a Nidge (abrir Estudio)',
          condition: { type: 'has_item', ownerId: 'ACTIVE', itemId: ITEM_ID },
          effects: [
            { type: 'transfer_item', itemId: ITEM_ID, fromOwner: 'ACTIVE', toOwner: NPC_OWNER },
            { type: 'set_flag', flagId: PUZZLE_FLAG_ID, value: true },
            { type: 'set_flag', flagId: ACCESS_FLAG_ID, value: true },
            { type: 'set_entity_state', entityId: WORLD_ENTITY_GATE_ID, state: 'unlocked' },
          ],
          nextNodeId: 'post_solved',
          audioCue: 'unlock',
        },
        { id: 'opt_close_later', label: 'Todavía no, Nidge', nextNodeId: null },
      ],
    },
    a_examined_no_item: {
      id: 'a_examined_no_item',
      speakerLabel: 'Nidge Henderson',
      priority: 60,
      condition: {
        type: 'and',
        conditions: [
          { type: 'active_character_is', characterId: CHARACTER_A_ID },
          { type: 'flag_equals', flagId: EVIDENCE_FLAG_ID, value: true },
        ],
      },
      text: 'Nidge (a Jude): "Escuchaste el contestador y viste el recorte del duelo del lunes, ¿no? Pues alguien dejó el Casete Máster TDK tirado en el Living junto a tus vinilos. Traémelo."',
      choices: [{ id: 'opt_close_a_ev', label: 'Voy por él', nextNodeId: null }],
    },
    a_initial: {
      id: 'a_initial',
      speakerLabel: 'Nidge Henderson',
      priority: 50,
      condition: { type: 'active_character_is', characterId: CHARACTER_A_ID },
      text: 'Nidge (a Jude): "La puerta del Estudio sigue cerrada. Revisá el contestador del Living, agarrá el Casete Máster TDK y dejá de mirar a Pippa de reojo."',
      choices: [{ id: 'opt_close_a_init', label: 'Ya veremos', nextNodeId: null }],
    },
    b_has_item_2: {
      id: 'b_has_item_2',
      speakerLabel: 'Nidge Henderson',
      priority: 40,
      condition: { type: 'has_item', ownerId: 'ACTIVE', itemId: ITEM_2_ID },
      text: 'Nidge: "Ese carrete de Glastonbury con Pulp está buenísimo para Select, pero no me abre la puerta. Necesito el Casete Máster TDK que quedó en el Living; hablalo con Jude."',
      choices: [{ id: 'opt_close_b_2', label: 'Entendido', nextNodeId: null }],
    },
    b_initial: {
      id: 'b_initial',
      speakerLabel: 'Nidge Henderson',
      priority: 10,
      condition: { type: 'always' },
      text: 'Nidge: "El Estudio está cerrado bajo llave. Faltan 48 horas para Blur vs. Oasis y desapareció el Casete Máster TDK del Living. Coordinen entre ustedes."',
      choices: [{ id: 'opt_close_b_init', label: 'Cerrar', nextNodeId: null }],
    },
  },
};

export function getNpcDialogue(state: GameStateData, speakerId: CharacterId): DialogueNode {
  const resolved = resolveDialogueEntry(state, NPC_TEST_DIALOGUE_GRAPH, {
    activeCharacterId: speakerId,
  });

  if (!resolved) {
    return {
      speakerLabel: 'Nidge Henderson',
      branchId: 'b_initial',
      text: 'Nidge: "..."',
      options: [{ id: 'opt_close_fallback', label: 'Cerrar', action: 'close' }],
    };
  }

  let branchId = resolved.nodeId;
  if (resolved.nodeId === 'ready_with_item_1') {
    const suffix = speakerId.replace('character_test_', '');
    branchId = `ready_char_${suffix}`;
  }

  return {
    speakerLabel: resolved.speakerLabel,
    branchId,
    text: resolved.text,
    options: resolved.choices.map((c) => ({
      id: c.id,
      label: c.label,
      action: c.id === 'opt_deliver_item_1' ? 'deliver_item_test_1' : 'close',
    })),
  };
}
