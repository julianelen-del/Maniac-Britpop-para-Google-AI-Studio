import { GameStateData } from '../data/gameStateData';
import {
  BODY_HALF_SIZE,
  CharacterId,
  WORLD_CONSUMED_OWNER,
  bodyFitsAboveUI,
} from '../greybox/greyboxLogic';
import { TraitId, getCharacterTraits, getPartyTraits } from '../party/partyManager';
import {
  StateTransaction,
  TransactionChange,
  TransactionResult,
} from '../state/stateTransaction';

export interface RuleContext {
  activeCharacterId?: string;
}

export type CompareOp = 'eq' | 'neq' | 'gt' | 'gte' | 'lt' | 'lte';

export type ConditionExpr =
  | { type: 'always' }
  | { type: 'flag_equals'; flagId: string; value: boolean }
  | { type: 'var_compare'; varId: string; op: CompareOp; value: number }
  | { type: 'entity_state_equals'; entityId: string; state: string }
  | { type: 'has_item'; ownerId: string | 'ACTIVE'; itemId: string }
  | { type: 'party_has_item'; itemId: string }
  | { type: 'character_in_room'; characterId: string | 'ACTIVE'; roomId: string }
  | { type: 'characters_together'; charA: string | 'ACTIVE'; charB: string }
  | { type: 'active_character_is'; characterId: string }
  | { type: 'character_has_trait'; characterId: string | 'ACTIVE'; trait: TraitId }
  | { type: 'party_has_trait'; trait: TraitId }
  | { type: 'room_visited'; roomId: string }
  | { type: 'party_contains_character'; characterId: string }
  | { type: 'and'; conditions: ConditionExpr[] }
  | { type: 'or'; conditions: ConditionExpr[] }
  | { type: 'not'; condition: ConditionExpr };

export type EffectOp =
  | { type: 'set_flag'; flagId: string; value: boolean }
  | { type: 'set_variable'; varId: string; value: number }
  | { type: 'increment_variable'; varId: string; delta: number }
  | { type: 'set_entity_state'; entityId: string; state: string }
  | {
      type: 'transfer_item';
      itemId: string;
      fromOwner: string | 'ACTIVE';
      toOwner: string | 'ACTIVE' | 'CONSUMED';
    }
  | {
      type: 'move_character';
      characterId: string | 'ACTIVE';
      roomId: string;
      position?: { x: number; y: number };
    }
  | { type: 'switch_character'; characterId: string }
  | { type: 'mark_room_visited'; roomId: string };

function resolveOwnerRef(ref: string, state: GameStateData, context: RuleContext): string {
  if (ref === 'ACTIVE') {
    return context.activeCharacterId ?? state.active_character_id;
  }
  if (ref === 'CONSUMED') {
    return WORLD_CONSUMED_OWNER;
  }
  return ref;
}

export function evaluateCondition(
  state: GameStateData,
  expr: ConditionExpr,
  context: RuleContext = {},
): boolean {
  const activeId = context.activeCharacterId ?? state.active_character_id;

  switch (expr.type) {
    case 'always':
      return true;
    case 'flag_equals':
      return (state.flags[expr.flagId] === true) === expr.value;
    case 'var_compare': {
      const current = state.variables[expr.varId] ?? 0;
      switch (expr.op) {
        case 'eq':
          return current === expr.value;
        case 'neq':
          return current !== expr.value;
        case 'gt':
          return current > expr.value;
        case 'gte':
          return current >= expr.value;
        case 'lt':
          return current < expr.value;
        case 'lte':
          return current <= expr.value;
      }
    }
    case 'entity_state_equals':
      return state.world_entities[expr.entityId] === expr.state;
    case 'has_item': {
      const owner = resolveOwnerRef(expr.ownerId, state, context);
      return (state.inventories[owner] ?? []).includes(expr.itemId);
    }
    case 'party_has_item': {
      return state.selected_character_ids.some((charId) =>
        (state.inventories[charId] ?? []).includes(expr.itemId),
      );
    }
    case 'character_in_room': {
      const charId = resolveOwnerRef(expr.characterId, state, context);
      return state.character_rooms[charId] === expr.roomId;
    }
    case 'characters_together': {
      const a = resolveOwnerRef(expr.charA, state, context);
      const b = resolveOwnerRef(expr.charB, state, context);
      if (!a || !b) return false;
      return (
        state.character_rooms[a] !== undefined &&
        state.character_rooms[a] === state.character_rooms[b]
      );
    }
    case 'active_character_is':
      return activeId === expr.characterId;
    case 'character_has_trait': {
      const charId = resolveOwnerRef(expr.characterId, state, context);
      return getCharacterTraits(charId).includes(expr.trait);
    }
    case 'party_has_trait': {
      return getPartyTraits(state.selected_character_ids).has(expr.trait);
    }
    case 'room_visited':
      return state.visited_rooms.includes(expr.roomId);
    case 'party_contains_character':
      return state.selected_character_ids.includes(expr.characterId);
    case 'and':
      return expr.conditions.every((c) => evaluateCondition(state, c, context));
    case 'or':
      return expr.conditions.some((c) => evaluateCondition(state, c, context));
    case 'not':
      return !evaluateCondition(state, expr.condition, context);
  }
}

export function applyEffectsToCandidate(
  candidate: GameStateData,
  effects: EffectOp[],
  context: RuleContext = {},
): { success: boolean; changes: TransactionChange[] } {
  const changes: TransactionChange[] = [];

  for (const op of effects) {
    switch (op.type) {
      case 'set_flag': {
        candidate.flags[op.flagId] = op.value;
        changes.push({ type: 'flag_changed', flag_id: op.flagId, value: op.value });
        break;
      }
      case 'set_variable': {
        if (!Number.isFinite(op.value)) {
          return { success: false, changes: [] };
        }
        candidate.variables[op.varId] = op.value;
        changes.push({ type: 'variable_set', var_id: op.varId, value: op.value });
        break;
      }
      case 'increment_variable': {
        if (!Number.isFinite(op.delta)) {
          return { success: false, changes: [] };
        }
        const nextVal = (candidate.variables[op.varId] ?? 0) + op.delta;
        if (!Number.isFinite(nextVal)) {
          return { success: false, changes: [] };
        }
        candidate.variables[op.varId] = nextVal;
        changes.push({ type: 'variable_incremented', var_id: op.varId, value: nextVal });
        break;
      }
      case 'set_entity_state': {
        candidate.world_entities[op.entityId] = op.state;
        changes.push({
          type: 'world_entity_changed',
          entity_id: op.entityId,
          state: op.state,
        });
        break;
      }
      case 'transfer_item': {
        const fromOwner = resolveOwnerRef(op.fromOwner, candidate, context);
        const toOwner = resolveOwnerRef(op.toOwner, candidate, context);
        if (!fromOwner || !toOwner || fromOwner === toOwner) {
          return { success: false, changes: [] };
        }
        const fromInv = candidate.inventories[fromOwner];
        if (!Array.isArray(fromInv)) {
          return { success: false, changes: [] };
        }
        const idx = fromInv.indexOf(op.itemId);
        if (idx === -1) {
          return { success: false, changes: [] };
        }
        fromInv.splice(idx, 1);
        if (!(toOwner in candidate.inventories)) {
          candidate.inventories[toOwner] = [];
        }
        candidate.inventories[toOwner].push(op.itemId);
        changes.push({
          type: 'inventory_transfer',
          item_id: op.itemId,
          from_owner: fromOwner,
          to_owner: toOwner,
        });
        break;
      }
      case 'move_character': {
        const charId = resolveOwnerRef(op.characterId, candidate, context) as CharacterId;
        if (!charId || !candidate.selected_character_ids.includes(charId)) {
          return { success: false, changes: [] };
        }
        candidate.character_rooms[charId] = op.roomId;
        if (!candidate.visited_rooms.includes(op.roomId)) {
          candidate.visited_rooms.push(op.roomId);
        }
        if (op.position) {
          if (
            !Number.isFinite(op.position.x) ||
            !Number.isFinite(op.position.y) ||
            !bodyFitsAboveUI(op.position)
          ) {
            return { success: false, changes: [] };
          }
          candidate.character_positions[charId] = {
            x: Math.round(op.position.x),
            y: Math.round(op.position.y),
          };
        }
        changes.push({
          type: 'character_moved',
          character_id: charId,
          room_id: op.roomId,
          position: candidate.character_positions[charId],
        });
        break;
      }
      case 'switch_character': {
        if (!candidate.selected_character_ids.includes(op.characterId)) {
          return { success: false, changes: [] };
        }
        candidate.active_character_id = op.characterId;
        changes.push({ type: 'switch_character', active_character_id: op.characterId });
        break;
      }
      case 'mark_room_visited': {
        if (!candidate.visited_rooms.includes(op.roomId)) {
          candidate.visited_rooms.push(op.roomId);
          changes.push({ type: 'room_visited', room_id: op.roomId });
        }
        break;
      }
    }
  }

  // Invariant check: no duplicate items anywhere across all inventories
  const seenItems = new Set<string>();
  for (const owner of Object.keys(candidate.inventories)) {
    for (const itemId of candidate.inventories[owner]) {
      if (seenItems.has(itemId)) {
        return { success: false, changes: [] };
      }
      seenItems.add(itemId);
    }
  }

  // Invariant check: no character overlaps UI band
  for (const charId of Object.keys(candidate.character_positions)) {
    const pos = candidate.character_positions[charId];
    if (pos.y + BODY_HALF_SIZE.y >= 620.0) {
      return { success: false, changes: [] };
    }
  }

  return { success: true, changes };
}

export function applyEffectsTransactionally(
  tx: StateTransaction,
  effects: EffectOp[],
  context: RuleContext = {},
  preCondition?: ConditionExpr,
): TransactionResult {
  return tx.execute((candidate) => {
    if (preCondition && !evaluateCondition(candidate, preCondition, context)) {
      return { success: false, changes: [] };
    }
    return applyEffectsToCandidate(candidate, effects, context);
  });
}
