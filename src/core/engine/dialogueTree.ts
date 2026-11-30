import { SoundCue } from '../audio/soundEngine';
import { GameStateData } from '../data/gameStateData';
import { GameStateStore } from '../state/gameStateStore';
import { StateTransaction, TransactionResultCode } from '../state/stateTransaction';
import {
  ConditionExpr,
  EffectOp,
  RuleContext,
  applyEffectsTransactionally,
  evaluateCondition,
} from './ruleEngine';

export interface DialogueTreeChoice {
  id: string;
  label: string;
  condition?: ConditionExpr;
  onceFlag?: string;
  effects?: EffectOp[];
  nextNodeId: string | null;
  audioCue?: SoundCue;
}

export interface DialogueTreeNodeDef {
  id: string;
  speakerLabel: string;
  condition?: ConditionExpr;
  priority?: number;
  text: string | ((state: GameStateData, context: RuleContext) => string);
  choices: DialogueTreeChoice[];
}

export interface DialogueGraphDefinition {
  id: string;
  entryNodeIds: string[];
  nodes: Record<string, DialogueTreeNodeDef>;
}

export interface ResolvedDialogueNode {
  graphId: string;
  nodeId: string;
  speakerLabel: string;
  text: string;
  choices: DialogueTreeChoice[];
}

export interface DialogueChoiceExecutionResult {
  success: boolean;
  txCode?: TransactionResultCode;
  nextNode: ResolvedDialogueNode | null;
  audioCue?: SoundCue;
}

export function resolveDialogueNodeById(
  state: GameStateData,
  graph: DialogueGraphDefinition,
  nodeId: string,
  context: RuleContext = {},
): ResolvedDialogueNode | null {
  const def = graph.nodes[nodeId];
  if (!def) return null;

  const visibleChoices = def.choices.filter((choice) => {
    if (choice.onceFlag && state.flags[choice.onceFlag] === true) {
      return false;
    }
    if (choice.condition && !evaluateCondition(state, choice.condition, context)) {
      return false;
    }
    return true;
  });

  const resolvedText = typeof def.text === 'function' ? def.text(state, context) : def.text;

  return {
    graphId: graph.id,
    nodeId: def.id,
    speakerLabel: def.speakerLabel,
    text: resolvedText,
    choices: visibleChoices,
  };
}

export function resolveDialogueEntry(
  state: GameStateData,
  graph: DialogueGraphDefinition,
  context: RuleContext = {},
): ResolvedDialogueNode | null {
  const candidates = graph.entryNodeIds
    .map((id) => graph.nodes[id])
    .filter((node): node is DialogueTreeNodeDef => Boolean(node))
    .filter((node) => !node.condition || evaluateCondition(state, node.condition, context))
    .sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0));

  if (candidates.length === 0) return null;
  return resolveDialogueNodeById(state, graph, candidates[0].id, context);
}

export function selectDialogueChoice(
  store: GameStateStore,
  tx: StateTransaction,
  graph: DialogueGraphDefinition,
  currentNodeId: string,
  choiceId: string,
  context: RuleContext = {},
): DialogueChoiceExecutionResult {
  const snap = store.getStateSnapshot();
  const resolved = resolveDialogueNodeById(snap, graph, currentNodeId, context);
  if (!resolved) {
    return { success: false, nextNode: null };
  }

  const choice = resolved.choices.find((c) => c.id === choiceId);
  if (!choice) {
    return { success: false, nextNode: resolved };
  }

  const combinedEffects: EffectOp[] = [...(choice.effects ?? [])];
  if (choice.onceFlag) {
    combinedEffects.push({ type: 'set_flag', flagId: choice.onceFlag, value: true });
  }

  if (combinedEffects.length > 0) {
    const txRes = applyEffectsTransactionally(tx, combinedEffects, context, choice.condition);
    if (!txRes.success) {
      return {
        success: false,
        txCode: txRes.code,
        nextNode: resolved,
        audioCue: 'locked',
      };
    }
  }

  if (!choice.nextNodeId) {
    return { success: true, nextNode: null, audioCue: choice.audioCue };
  }

  const afterState = store.getStateSnapshot();
  const nextNode = resolveDialogueNodeById(afterState, graph, choice.nextNodeId, context);
  return {
    success: true,
    nextNode,
    audioCue: choice.audioCue,
  };
}
