import { GameStateData } from '../data/gameStateData';
import { ConditionExpr, evaluateCondition } from './ruleEngine';

export interface EndingDefinition {
  id: string;
  titleKey: string;
  priority: number;
  condition: ConditionExpr;
}

export interface RunSummary {
  activeParty: string[];
  visitedRoomsCount: number;
  solvedFlagsCount: number;
  interactionsCount: number;
}

export interface EndingEvaluation {
  reached: boolean;
  ending: EndingDefinition | null;
  summary: RunSummary;
}

export function buildRunSummary(state: GameStateData): RunSummary {
  return {
    activeParty: [...state.selected_character_ids],
    visitedRoomsCount: state.visited_rooms.length,
    solvedFlagsCount: Object.values(state.flags).filter(Boolean).length,
    interactionsCount: state.variables.interactions_count ?? 0,
  };
}

export function evaluateEndings(
  state: GameStateData,
  endings: EndingDefinition[],
): EndingEvaluation {
  const ordered = [...endings].sort((a, b) => b.priority - a.priority);
  for (const ending of ordered) {
    if (evaluateCondition(state, ending.condition)) {
      return {
        reached: true,
        ending,
        summary: buildRunSummary(state),
      };
    }
  }

  return {
    reached: false,
    ending: null,
    summary: buildRunSummary(state),
  };
}
