import { FlatGameStateDict, GameStateData } from '../data/gameStateData';
import { PayloadIntegrity } from '../persistence/payloadIntegrity';
import { GameStateStore, ReplaceResult } from '../state/gameStateStore';
import { StateTransaction } from '../state/stateTransaction';
import { InteractionRequest, InteractionRule, resolveInteraction } from './interactionSystem';
import { EffectOp, applyEffectsTransactionally } from './ruleEngine';

export type ReplayCommand =
  | { seq: number; type: 'switch_character'; characterId: string }
  | { seq: number; type: 'run_effects'; effects: EffectOp[]; actorId?: string }
  | { seq: number; type: 'interact'; request: InteractionRequest };

export interface ReplayTrace {
  version: 1;
  initialState: FlatGameStateDict;
  commands: ReplayCommand[];
  expectedFinalChecksum: string;
}

export interface ReplayVerificationResult {
  matched: boolean;
  actualChecksum: string;
  expectedChecksum: string;
  failedAtSeq: number | null;
  finalState: GameStateData | null;
}

export function createReplayTrace(
  initialState: GameStateData,
  commands: ReplayCommand[],
  finalState: GameStateData,
): ReplayTrace {
  const integrity = new PayloadIntegrity();
  return {
    version: 1,
    initialState: initialState.toFlatDict(),
    commands: JSON.parse(JSON.stringify(commands)) as ReplayCommand[],
    expectedFinalChecksum: integrity.calculateChecksum(
      finalState.toFlatDict() as unknown as Record<string, unknown>,
    ),
  };
}

export function verifyReplayTrace(
  trace: ReplayTrace,
  rules: InteractionRule[],
): ReplayVerificationResult {
  const initial = GameStateData.fromFlatDict(trace.initialState);
  if (!initial) {
    return {
      matched: false,
      actualChecksum: '',
      expectedChecksum: trace.expectedFinalChecksum,
      failedAtSeq: -1,
      finalState: null,
    };
  }

  const store = new GameStateStore();
  if (store.replaceWithCandidate(initial) !== ReplaceResult.OK) {
    return {
      matched: false,
      actualChecksum: '',
      expectedChecksum: trace.expectedFinalChecksum,
      failedAtSeq: -1,
      finalState: null,
    };
  }

  const tx = new StateTransaction(store);

  for (const cmd of trace.commands) {
    let ok = false;
    if (cmd.type === 'switch_character') {
      ok = tx.execute((candidate) => {
        if (!candidate.selected_character_ids.includes(cmd.characterId)) {
          return { success: false, changes: [] };
        }
        candidate.active_character_id = cmd.characterId;
        return { success: true, changes: [{ type: 'switch_character', characterId: cmd.characterId }] };
      }).success;
    } else if (cmd.type === 'run_effects') {
      ok = applyEffectsTransactionally(tx, cmd.effects, { activeCharacterId: cmd.actorId }).success;
    } else if (cmd.type === 'interact') {
      ok = resolveInteraction(store, tx, cmd.request, rules).success;
    }

    if (!ok) {
      const snap = store.getStateSnapshot();
      const checksum = new PayloadIntegrity().calculateChecksum(
        snap.toFlatDict() as unknown as Record<string, unknown>,
      );
      return {
        matched: false,
        actualChecksum: checksum,
        expectedChecksum: trace.expectedFinalChecksum,
        failedAtSeq: cmd.seq,
        finalState: snap,
      };
    }
  }

  const finalSnap = store.getStateSnapshot();
  const actualChecksum = new PayloadIntegrity().calculateChecksum(
    finalSnap.toFlatDict() as unknown as Record<string, unknown>,
  );

  return {
    matched: actualChecksum === trace.expectedFinalChecksum,
    actualChecksum,
    expectedChecksum: trace.expectedFinalChecksum,
    failedAtSeq: null,
    finalState: finalSnap,
  };
}
