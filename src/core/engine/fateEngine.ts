import { GameStateData } from '../data/gameStateData';
import { PayloadIntegrity } from '../persistence/payloadIntegrity';
import { GameStateStore, ReplaceResult } from '../state/gameStateStore';
import { StateTransaction } from '../state/stateTransaction';

export type CharacterStatus = 'active' | 'incapacitated';

const STATUS_ENTITY_PREFIX = 'char_status:';
const CHECKPOINT_REASON_VAR = 'last_fate_checkpoints';

export interface SafeCheckpoint {
  id: string;
  reason: string;
  checksum: string;
  state: GameStateData;
}

export interface FateResult {
  success: boolean;
  incapacitatedCharId: string;
  switchedToCharId: string | null;
  allPartyIncapacitated: boolean;
  checkpointAvailable: boolean;
}

export function getCharacterStatus(state: GameStateData, charId: string): CharacterStatus {
  const raw = state.world_entities[`${STATUS_ENTITY_PREFIX}${charId}`];
  return raw === 'incapacitated' ? 'incapacitated' : 'active';
}

export function getActivePartyMembers(state: GameStateData): string[] {
  return state.selected_character_ids.filter((id) => getCharacterStatus(state, id) === 'active');
}

export function isWholePartyIncapacitated(state: GameStateData): boolean {
  if (state.selected_character_ids.length === 0) return false;
  return getActivePartyMembers(state).length === 0;
}

export class ReversibleFateSystem {
  private readonly _integrity = new PayloadIntegrity();
  private readonly _checkpoints: SafeCheckpoint[] = [];
  private readonly _maxCheckpoints: number;

  constructor(maxCheckpoints = 5) {
    this._maxCheckpoints = maxCheckpoints;
  }

  captureSafeCheckpoint(state: GameStateData, reason: string): SafeCheckpoint {
    const copy = state.deepCopy();
    const checksum = this._integrity.calculateChecksum(
      copy.toFlatDict() as unknown as Record<string, unknown>,
    );
    const checkpoint: SafeCheckpoint = {
      id: `cp_${this._checkpoints.length + 1}`,
      reason,
      checksum,
      state: copy,
    };
    this._checkpoints.push(checkpoint);
    if (this._checkpoints.length > this._maxCheckpoints) {
      this._checkpoints.shift();
    }
    return checkpoint;
  }

  getLatestCheckpoint(): SafeCheckpoint | null {
    if (this._checkpoints.length === 0) return null;
    return this._checkpoints[this._checkpoints.length - 1];
  }

  clearCheckpoints(): void {
    this._checkpoints.length = 0;
  }

  incapacitateCharacter(
    store: GameStateStore,
    tx: StateTransaction,
    charId: string,
    reason: string,
  ): FateResult {
    const before = store.getStateSnapshot();
    if (!before.selected_character_ids.includes(charId)) {
      return {
        success: false,
        incapacitatedCharId: charId,
        switchedToCharId: null,
        allPartyIncapacitated: isWholePartyIncapacitated(before),
        checkpointAvailable: this._checkpoints.length > 0,
      };
    }

    // Siempre guarda un checkpoint seguro previo si el equipo aún tiene miembros activos
    if (!isWholePartyIncapacitated(before)) {
      this.captureSafeCheckpoint(before, reason);
    }

    let switchedToCharId: string | null = null;
    const txRes = tx.execute((candidate) => {
      candidate.world_entities[`${STATUS_ENTITY_PREFIX}${charId}`] = 'incapacitated';
      candidate.variables[CHECKPOINT_REASON_VAR] = (candidate.variables[CHECKPOINT_REASON_VAR] ?? 0) + 1;

      const remainingActive = getActivePartyMembers(candidate);
      if (candidate.active_character_id === charId && remainingActive.length > 0) {
        candidate.active_character_id = remainingActive[0];
        switchedToCharId = remainingActive[0];
      }

      return {
        success: true,
        changes: [
          {
            type: 'character_incapacitated',
            character_id: charId,
            reason,
            switched_to: switchedToCharId,
          },
        ],
      };
    });

    const after = store.getStateSnapshot();
    return {
      success: txRes.success,
      incapacitatedCharId: charId,
      switchedToCharId,
      allPartyIncapacitated: isWholePartyIncapacitated(after),
      checkpointAvailable: this._checkpoints.length > 0,
    };
  }

  reviveCharacter(
    tx: StateTransaction,
    targetCharId: string,
    rescuerCharId?: string,
  ): boolean {
    const res = tx.execute((candidate) => {
      if (!candidate.selected_character_ids.includes(targetCharId)) {
        return { success: false, changes: [] };
      }
      if (getCharacterStatus(candidate, targetCharId) !== 'incapacitated') {
        return { success: false, changes: [] };
      }
      if (rescuerCharId) {
        if (
          rescuerCharId === targetCharId ||
          getCharacterStatus(candidate, rescuerCharId) !== 'active' ||
          candidate.character_rooms[rescuerCharId] !== candidate.character_rooms[targetCharId]
        ) {
          return { success: false, changes: [] };
        }
      }
      candidate.world_entities[`${STATUS_ENTITY_PREFIX}${targetCharId}`] = 'active';
      return {
        success: true,
        changes: [
          {
            type: 'character_revived',
            character_id: targetCharId,
            rescuer_id: rescuerCharId ?? 'system',
          },
        ],
      };
    });
    return res.success;
  }

  rewindToLatestCheckpoint(store: GameStateStore): {
    success: boolean;
    restoredCheckpoint: SafeCheckpoint | null;
  } {
    const latest = this.getLatestCheckpoint();
    if (!latest) {
      return { success: false, restoredCheckpoint: null };
    }
    const check = this._integrity.calculateChecksum(
      latest.state.toFlatDict() as unknown as Record<string, unknown>,
    );
    if (check !== latest.checksum) {
      return { success: false, restoredCheckpoint: null };
    }

    const res = store.replaceWithCandidate(latest.state.deepCopy());
    if (res !== ReplaceResult.OK) {
      return { success: false, restoredCheckpoint: null };
    }
    this._checkpoints.pop();
    return { success: true, restoredCheckpoint: latest };
  }
}
