export type AudioBus = 'master' | 'music' | 'sfx' | 'voice';
export type SupportedLocale = 'es' | 'en';

export interface AppSettings {
  schema_version: number;
  language: SupportedLocale;
  muted: boolean;
  volumes: Record<AudioBus, number>;
  subtitlesEnabled: boolean;
  textSpeedMs: number;
}

export const SETTINGS_STORAGE_KEY = 'britpop_mansion_settings_v1';

export function createDefaultSettings(): AppSettings {
  return {
    schema_version: 1,
    language: 'es',
    muted: false,
    volumes: {
      master: 0.8,
      music: 0.6,
      sfx: 0.85,
      voice: 0.9,
    },
    subtitlesEnabled: true,
    textSpeedMs: 25,
  };
}

export function isValidAppSettings(data: unknown): data is AppSettings {
  if (typeof data !== 'object' || data === null || Array.isArray(data)) {
    return false;
  }
  const obj = data as Record<string, unknown>;
  if (obj.schema_version !== 1) return false;
  if (obj.language !== 'es' && obj.language !== 'en') return false;
  if (typeof obj.muted !== 'boolean') return false;
  if (typeof obj.subtitlesEnabled !== 'boolean') return false;
  if (typeof obj.textSpeedMs !== 'number' || !Number.isFinite(obj.textSpeedMs) || obj.textSpeedMs < 0) {
    return false;
  }
  if (typeof obj.volumes !== 'object' || obj.volumes === null || Array.isArray(obj.volumes)) {
    return false;
  }
  const vols = obj.volumes as Record<string, unknown>;
  for (const bus of ['master', 'music', 'sfx', 'voice'] as const) {
    const val = vols[bus];
    if (typeof val !== 'number' || !Number.isFinite(val) || val < 0 || val > 1) {
      return false;
    }
  }
  return true;
}

export interface SettingsStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

const browserStorage: SettingsStorage = {
  getItem(key) {
    try {
      return typeof window !== 'undefined' ? window.localStorage.getItem(key) : null;
    } catch {
      return null;
    }
  },
  setItem(key, value) {
    try {
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(key, value);
      }
    } catch {
      // ignore storage failure
    }
  },
};

export class SettingsManager {
  private readonly _storage: SettingsStorage;

  constructor(storage: SettingsStorage = browserStorage) {
    this._storage = storage;
  }

  load(): AppSettings {
    const raw = this._storage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return createDefaultSettings();
    try {
      const parsed = JSON.parse(raw) as unknown;
      return isValidAppSettings(parsed) ? parsed : createDefaultSettings();
    } catch {
      return createDefaultSettings();
    }
  }

  save(settings: AppSettings): boolean {
    if (!isValidAppSettings(settings)) {
      return false;
    }
    this._storage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    return true;
  }
}
