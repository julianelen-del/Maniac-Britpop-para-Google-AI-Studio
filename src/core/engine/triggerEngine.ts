import { GameStateStore } from '../state/gameStateStore';
import { StateTransaction } from '../state/stateTransaction';
import {
  ConditionExpr,
  EffectOp,
  RuleContext,
  applyEffectsTransactionally,
  evaluateCondition,
} from './ruleEngine';

export interface WorldTriggerRule {
  id: string;
  onceFlag: string;
  condition: ConditionExpr;
  effects: EffectOp[];
  priority?: number;
}

export interface TriggerEvaluationResult {
  firedTriggerIds: string[];
}

export function evaluateWorldTriggers(
  store: GameStateStore,
  tx: StateTransaction,
  triggers: WorldTriggerRule[],
  context: RuleContext = {},
): TriggerEvaluationResult {
  const ordered = [...triggers].sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0));
  const firedTriggerIds: string[] = [];

  for (const trigger of ordered) {
    const snap = store.getStateSnapshot();
    if (snap.flags[trigger.onceFlag] === true) {
      continue;
    }

    const fullCondition: ConditionExpr = {
      type: 'and',
      conditions: [
        { type: 'flag_equals', flagId: trigger.onceFlag, value: false },
        trigger.condition,
      ],
    };

    if (!evaluateCondition(snap, fullCondition, context)) {
      continue;
    }

    const res = applyEffectsTransactionally(
      tx,
      [{ type: 'set_flag', flagId: trigger.onceFlag, value: true }, ...trigger.effects],
      context,
      fullCondition,
    );

    if (res.success) {
      firedTriggerIds.push(trigger.id);
    }
  }

  return { firedTriggerIds };
}
