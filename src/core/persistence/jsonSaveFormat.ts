import { GameStateData } from '../data/gameStateData';
import { canonicalStringifyPretty } from './payloadIntegrity';

export class JsonSaveFormat {
  static readonly FORMAT_NAME = 'json';

  encode(state: GameStateData | null): string {
    if (state === null) {
      return '';
    }
    return canonicalStringifyPretty(state.toFlatDict());
  }

  decode(text: string): GameStateData | null {
    if (!text) {
      return null;
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch {
      return null;
    }

    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      return null;
    }

    const normalized = JSON.parse(JSON.stringify(parsed)) as Record<string, unknown>;
    if (!this._normalizeIntegerField(normalized, 'save_format_version')) {
      return null;
    }

    return GameStateData.fromFlatDict(normalized);
  }

  private _normalizeIntegerField(data: Record<string, unknown>, key: string): boolean {
    if (!(key in data)) {
      return false;
    }
    const value = data[key];
    if (typeof value !== 'number' || !Number.isFinite(value) || value !== Math.floor(value)) {
      return false;
    }
    data[key] = Math.trunc(value);
    return true;
  }
}
