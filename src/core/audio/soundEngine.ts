import { AudioBus, SettingsManager } from '../persistence/settingsManager';

export type SoundCue =
  | 'step'
  | 'pickup'
  | 'transfer'
  | 'door'
  | 'locked'
  | 'unlock'
  | 'save';

interface ToneSpec {
  freq: number;
  endFreq?: number;
  durationSec: number;
  gain: number;
  type: OscillatorType;
}

const CUE_SPECS: Record<SoundCue, ToneSpec> = {
  step: { freq: 180, endFreq: 130, durationSec: 0.045, gain: 0.04, type: 'triangle' },
  pickup: { freq: 520, endFreq: 780, durationSec: 0.11, gain: 0.08, type: 'sine' },
  transfer: { freq: 440, endFreq: 587, durationSec: 0.12, gain: 0.07, type: 'triangle' },
  door: { freq: 240, endFreq: 320, durationSec: 0.14, gain: 0.08, type: 'sine' },
  locked: { freq: 150, endFreq: 110, durationSec: 0.16, gain: 0.09, type: 'sawtooth' },
  unlock: { freq: 440, endFreq: 880, durationSec: 0.22, gain: 0.09, type: 'triangle' },
  save: { freq: 660, endFreq: 880, durationSec: 0.15, gain: 0.07, type: 'sine' },
};

class SoundEngine {
  private ctx: AudioContext | null = null;
  private readonly settingsMgr = new SettingsManager();
  private enabled = true;
  private volumes: Record<AudioBus, number> = {
    master: 0.8,
    music: 0.6,
    sfx: 0.85,
    voice: 0.9,
  };
  private activeMusicTrackId: string | null = null;

  constructor() {
    const loaded = this.settingsMgr.load();
    this.enabled = !loaded.muted;
    this.volumes = { ...loaded.volumes };
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  setEnabled(next: boolean): void {
    this.enabled = next;
    const current = this.settingsMgr.load();
    this.settingsMgr.save({ ...current, muted: !next });
  }

  getBusVolume(bus: AudioBus): number {
    return this.volumes[bus];
  }

  setBusVolume(bus: AudioBus, value: number): void {
    const clamped = Math.min(Math.max(value, 0), 1);
    this.volumes[bus] = clamped;
    const current = this.settingsMgr.load();
    this.settingsMgr.save({
      ...current,
      volumes: { ...current.volumes, [bus]: clamped },
    });
  }

  getActiveMusicTrack(): string | null {
    return this.activeMusicTrackId;
  }

  setDesiredMusicTrack(trackId: string | null): boolean {
    if (this.activeMusicTrackId === trackId) {
      return false; // sin reinicio innecesario al cruzar habitaciones con el mismo tema
    }
    this.activeMusicTrackId = trackId;
    return true;
  }

  play(cue: SoundCue, bus: AudioBus = 'sfx'): void {
    if (!this.enabled || typeof window === 'undefined') return;
    const effectiveGain = this.volumes.master * this.volumes[bus];
    if (effectiveGain <= 0.001) return;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    try {
      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }

      const spec = CUE_SPECS[cue];
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gainNode = this.ctx.createGain();

      osc.type = spec.type;
      osc.frequency.setValueAtTime(spec.freq, now);
      if (spec.endFreq) {
        osc.frequency.exponentialRampToValueAtTime(spec.endFreq, now + spec.durationSec);
      }

      const targetGain = Math.max(0.0001, spec.gain * effectiveGain);
      gainNode.gain.setValueAtTime(targetGain, now);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, now + spec.durationSec);

      osc.connect(gainNode);
      gainNode.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + spec.durationSec + 0.01);
    } catch {
      // Ignore browser autoplay / WebAudio restrictions cleanly
    }
  }
}

export const soundEngine = new SoundEngine();
