import { SoundCue } from '../audio/soundEngine';
import { StateTransaction } from '../state/stateTransaction';
import { EffectOp, RuleContext, applyEffectsTransactionally } from './ruleEngine';

export type CutsceneStep =
  | { type: 'wait'; durationMs: number }
  | { type: 'dialogue_line'; speakerLabel: string; text: string; durationMs: number }
  | { type: 'play_cue'; cue: SoundCue }
  | { type: 'camera_focus'; roomId: string; target?: { x: number; y: number } }
  | {
      type: 'move_character';
      characterId: string | 'ACTIVE';
      roomId: string;
      position?: { x: number; y: number };
      durationMs: number;
    }
  | { type: 'apply_effects'; effects: EffectOp[] };

export interface CutsceneDefinition {
  id: string;
  skippable: boolean;
  steps: CutsceneStep[];
}

export interface CutscenePlaybackCallbacks {
  tx: StateTransaction;
  context?: RuleContext;
  onLine?: (speakerLabel: string, text: string) => void;
  onCue?: (cue: SoundCue) => void;
  onCameraFocus?: (roomId: string, target?: { x: number; y: number }) => void;
  onStateMutated?: () => void;
  onCompleted?: (cutsceneId: string, skipped: boolean) => void;
}

export interface CutsceneSnapshot {
  active: boolean;
  cutsceneId: string | null;
  stepIndex: number;
  totalSteps: number;
  skippable: boolean;
  currentLine: { speakerLabel: string; text: string } | null;
  focusRoomId: string | null;
}

export class CutsceneRunner {
  private _definition: CutsceneDefinition | null = null;
  private _stepIndex = 0;
  private _elapsedInStepMs = 0;
  private _currentLine: { speakerLabel: string; text: string } | null = null;
  private _focusRoomId: string | null = null;

  start(definition: CutsceneDefinition): void {
    this._definition = definition;
    this._stepIndex = 0;
    this._elapsedInStepMs = 0;
    this._currentLine = null;
    this._focusRoomId = null;
  }

  isActive(): boolean {
    return this._definition !== null;
  }

  getSnapshot(): CutsceneSnapshot {
    return {
      active: this._definition !== null,
      cutsceneId: this._definition?.id ?? null,
      stepIndex: this._stepIndex,
      totalSteps: this._definition?.steps.length ?? 0,
      skippable: this._definition?.skippable ?? false,
      currentLine: this._currentLine ? { ...this._currentLine } : null,
      focusRoomId: this._focusRoomId,
    };
  }

  advance(deltaMs: number, callbacks: CutscenePlaybackCallbacks): boolean {
    if (!this._definition) return false;
    let remainingMs = Math.max(0, deltaMs);

    while (this._definition && this._stepIndex < this._definition.steps.length) {
      const step = this._definition.steps[this._stepIndex];

      if (step.type === 'play_cue') {
        callbacks.onCue?.(step.cue);
        this._stepIndex += 1;
        this._elapsedInStepMs = 0;
        continue;
      }

      if (step.type === 'camera_focus') {
        this._focusRoomId = step.roomId;
        callbacks.onCameraFocus?.(step.roomId, step.target);
        this._stepIndex += 1;
        this._elapsedInStepMs = 0;
        continue;
      }

      if (step.type === 'apply_effects') {
        const res = applyEffectsTransactionally(
          callbacks.tx,
          step.effects,
          callbacks.context ?? {},
        );
        if (res.success) {
          callbacks.onStateMutated?.();
        }
        this._stepIndex += 1;
        this._elapsedInStepMs = 0;
        continue;
      }

      if (step.type === 'move_character') {
        if (this._elapsedInStepMs === 0) {
          const res = applyEffectsTransactionally(
            callbacks.tx,
            [
              {
                type: 'move_character',
                characterId: step.characterId,
                roomId: step.roomId,
                position: step.position,
              },
            ],
            callbacks.context ?? {},
          );
          if (res.success) {
            callbacks.onStateMutated?.();
          }
        }
      }

      if (step.type === 'dialogue_line' && this._elapsedInStepMs === 0) {
        this._currentLine = { speakerLabel: step.speakerLabel, text: step.text };
        callbacks.onLine?.(step.speakerLabel, step.text);
      }

      const duration = step.durationMs;
      const needed = duration - this._elapsedInStepMs;
      if (remainingMs >= needed) {
        remainingMs -= needed;
        this._stepIndex += 1;
        this._elapsedInStepMs = 0;
        if (step.type === 'dialogue_line') {
          this._currentLine = null;
        }
      } else {
        this._elapsedInStepMs += remainingMs;
        remainingMs = 0;
        break;
      }
    }

    if (this._definition && this._stepIndex >= this._definition.steps.length) {
      const finishedId = this._definition.id;
      this._reset();
      callbacks.onCompleted?.(finishedId, false);
      return false;
    }

    return true;
  }

  skip(callbacks: CutscenePlaybackCallbacks): boolean {
    if (!this._definition || !this._definition.skippable) {
      return false;
    }

    const pendingEffects: EffectOp[] = [];
    for (let i = this._stepIndex; i < this._definition.steps.length; i++) {
      const step = this._definition.steps[i];
      if (step.type === 'apply_effects') {
        pendingEffects.push(...step.effects);
      } else if (step.type === 'move_character' && !(i === this._stepIndex && this._elapsedInStepMs > 0)) {
        pendingEffects.push({
          type: 'move_character',
          characterId: step.characterId,
          roomId: step.roomId,
          position: step.position,
        });
      } else if (step.type === 'camera_focus') {
        this._focusRoomId = step.roomId;
        callbacks.onCameraFocus?.(step.roomId, step.target);
      }
    }

    if (pendingEffects.length > 0) {
      const res = applyEffectsTransactionally(
        callbacks.tx,
        pendingEffects,
        callbacks.context ?? {},
      );
      if (res.success) {
        callbacks.onStateMutated?.();
      }
    }

    const finishedId = this._definition.id;
    this._reset();
    callbacks.onCompleted?.(finishedId, true);
    return true;
  }

  private _reset(): void {
    this._definition = null;
    this._stepIndex = 0;
    this._elapsedInStepMs = 0;
    this._currentLine = null;
    this._focusRoomId = null;
  }
}
