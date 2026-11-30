import { SoundCue } from '../audio/soundEngine';
import { GameStateStore } from '../state/gameStateStore';
import { StateTransaction, TransactionResultCode } from '../state/stateTransaction';
import {
  ConditionExpr,
  EffectOp,
  RuleContext,
  applyEffectsTransactionally,
  evaluateCondition,
} from './ruleEngine';

export const ALL_VERBS = [
  'WALK_TO',
  'LOOK_AT',
  'PICK_UP',
  'USE',
  'OPEN',
  'CLOSE',
  'PUSH_PULL',
  'TALK_TO',
  'GIVE',
] as const;

export type VerbId = (typeof ALL_VERBS)[number];

export const VERB_LABELS: Record<VerbId, string> = {
  WALK_TO: 'Caminar',
  LOOK_AT: 'Mirar',
  PICK_UP: 'Recoger',
  USE: 'Usar',
  OPEN: 'Abrir',
  CLOSE: 'Cerrar',
  PUSH_PULL: 'Mover/Empujar',
  TALK_TO: 'Hablar',
  GIVE: 'Dar',
};

export type InteractionTargetKind =
  | 'hotspot'
  | 'world_item'
  | 'door'
  | 'npc'
  | 'companion'
  | 'inventory_item';

export interface InteractionTarget {
  kind: InteractionTargetKind;
  id: string;
  label?: string;
}

export interface InteractionRequest {
  verb: VerbId;
  target: InteractionTarget;
  secondaryItemId?: string;
  actorId?: string;
}

export interface InteractionRule {
  id: string;
  verb: VerbId;
  targetKind: InteractionTargetKind;
  targetId: string;
  secondaryItemId?: string;
  condition?: ConditionExpr;
  effects?: EffectOp[];
  message: string;
  failMessage?: string;
  audioCue?: SoundCue;
  priority?: number;
}

export interface CombineRecipe {
  id: string;
  itemA: string;
  itemB: string;
  resultItemId: string;
  resultPoolOwner: string;
  condition?: ConditionExpr;
  message: string;
  audioCue?: SoundCue;
}

export interface InteractionResolution {
  handled: boolean;
  success: boolean;
  code: 'OK' | 'NO_MATCH' | 'CONDITION_FAILED' | 'TX_FAILED';
  ruleId: string | null;
  message: string;
  audioCue?: SoundCue;
  txCode?: TransactionResultCode;
}

const DEFAULT_FALLBACK_MESSAGES: Record<VerbId, string> = {
  WALK_TO: 'Desplazamiento solicitado.',
  LOOK_AT: 'Inspección técnica: sin anomalías adicionales.',
  PICK_UP: 'No es posible recoger ese elemento.',
  USE: 'No produce ningún efecto en este contexto.',
  OPEN: 'No se puede abrir así.',
  CLOSE: 'No se puede cerrar así.',
  PUSH_PULL: 'No se mueve.',
  TALK_TO: 'No hay respuesta.',
  GIVE: 'No acepta ese intercambio.',
};

export function findMatchingCombineRecipe(
  recipes: CombineRecipe[],
  item1: string,
  item2: string,
): CombineRecipe | null {
  if (item1 === item2) return null;
  for (const recipe of recipes) {
    if (
      (recipe.itemA === item1 && recipe.itemB === item2) ||
      (recipe.itemA === item2 && recipe.itemB === item1)
    ) {
      return recipe;
    }
  }
  return null;
}

export function resolveItemCombination(
  store: GameStateStore,
  tx: StateTransaction,
  recipes: CombineRecipe[],
  item1: string,
  item2: string,
  actorId?: string,
): InteractionResolution {
  const recipe = findMatchingCombineRecipe(recipes, item1, item2);
  if (!recipe) {
    return {
      handled: false,
      success: false,
      code: 'NO_MATCH',
      ruleId: null,
      message: 'Esos dos objetos no se pueden combinar.',
    };
  }

  const snap = store.getStateSnapshot();
  const actor = actorId ?? snap.active_character_id;
  const context: RuleContext = { activeCharacterId: actor };

  const preCondition: ConditionExpr = {
    type: 'and',
    conditions: [
      { type: 'has_item', ownerId: actor, itemId: item1 },
      { type: 'has_item', ownerId: actor, itemId: item2 },
      ...(recipe.condition ? [recipe.condition] : []),
    ],
  };

  if (!evaluateCondition(snap, preCondition, context)) {
    return {
      handled: true,
      success: false,
      code: 'CONDITION_FAILED',
      ruleId: recipe.id,
      message: 'Faltan requisitos o alguno de los objetos ya no está en el inventario.',
      audioCue: 'locked',
    };
  }

  const effects: EffectOp[] = [
    { type: 'transfer_item', itemId: item1, fromOwner: actor, toOwner: 'CONSUMED' },
    { type: 'transfer_item', itemId: item2, fromOwner: actor, toOwner: 'CONSUMED' },
    {
      type: 'transfer_item',
      itemId: recipe.resultItemId,
      fromOwner: recipe.resultPoolOwner,
      toOwner: actor,
    },
    { type: 'increment_variable', varId: 'interactions_count', delta: 1 },
  ];

  const txRes = applyEffectsTransactionally(tx, effects, context, preCondition);
  if (!txRes.success) {
    return {
      handled: true,
      success: false,
      code: 'TX_FAILED',
      ruleId: recipe.id,
      message: 'La combinación fue revertida por integridad de estado.',
      txCode: txRes.code,
      audioCue: 'locked',
    };
  }

  return {
    handled: true,
    success: true,
    code: 'OK',
    ruleId: recipe.id,
    message: recipe.message,
    audioCue: recipe.audioCue ?? 'unlock',
    txCode: txRes.code,
  };
}

export function resolveInteraction(
  store: GameStateStore,
  tx: StateTransaction,
  request: InteractionRequest,
  rules: InteractionRule[],
): InteractionResolution {
  const snap = store.getStateSnapshot();
  const actor = request.actorId ?? snap.active_character_id;
  const context: RuleContext = { activeCharacterId: actor };

  const candidates = rules
    .filter(
      (r) =>
        r.verb === request.verb &&
        r.targetKind === request.target.kind &&
        r.targetId === request.target.id &&
        (r.secondaryItemId === undefined || r.secondaryItemId === request.secondaryItemId),
    )
    .sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0));

  if (candidates.length === 0) {
    return {
      handled: false,
      success: false,
      code: 'NO_MATCH',
      ruleId: null,
      message: DEFAULT_FALLBACK_MESSAGES[request.verb],
    };
  }

  for (const rule of candidates) {
    if (rule.condition && !evaluateCondition(snap, rule.condition, context)) {
      continue;
    }

    if (!rule.effects || rule.effects.length === 0) {
      return {
        handled: true,
        success: true,
        code: 'OK',
        ruleId: rule.id,
        message: rule.message,
        audioCue: rule.audioCue,
      };
    }

    const txRes = applyEffectsTransactionally(tx, rule.effects, context, rule.condition);
    if (!txRes.success) {
      return {
        handled: true,
        success: false,
        code: 'TX_FAILED',
        ruleId: rule.id,
        message: rule.failMessage ?? 'Acción rechazada por transacción atómica.',
        audioCue: 'locked',
        txCode: txRes.code,
      };
    }

    return {
      handled: true,
      success: true,
      code: 'OK',
      ruleId: rule.id,
      message: rule.message,
      audioCue: rule.audioCue,
      txCode: txRes.code,
    };
  }

  const firstFail = candidates.find((c) => c.failMessage)?.failMessage;
  return {
    handled: true,
    success: false,
    code: 'CONDITION_FAILED',
    ruleId: candidates[0].id,
    message: firstFail ?? DEFAULT_FALLBACK_MESSAGES[request.verb],
    audioCue: 'locked',
  };
}
