import { SupportedLocale } from '../persistence/settingsManager';

export type LocaleTable = Record<string, string>;

export const DEFAULT_TEXT_TABLES: Record<SupportedLocale, LocaleTable> = {
  es: {
    'ui.ready': 'Estado: listo',
    'ui.walk_requested': 'Movimiento solicitado.',
    'ui.hotspots_highlighted': 'Hotspots resaltados en sala actual.',
    'ui.switched_char': 'Control cambiado a {char} (en {room}, sin teletransporte).',
    'ui.saved_slot': 'Partida guardada en {slot}.',
    'ui.loaded_slot': 'Partida cargada desde {slot}.',
  },
  en: {
    'ui.ready': 'State: ready',
    'ui.walk_requested': 'Movement requested.',
    'ui.hotspots_highlighted': 'Hotspots highlighted in current room.',
    'ui.switched_char': 'Control switched to {char} (in {room}, no teleport).',
    'ui.saved_slot': 'Game saved to {slot}.',
    'ui.loaded_slot': 'Game loaded from {slot}.',
  },
};

export class TextCatalog {
  private readonly tables: Record<SupportedLocale, LocaleTable>;

  constructor(tables: Record<SupportedLocale, LocaleTable> = DEFAULT_TEXT_TABLES) {
    this.tables = tables;
  }

  t(key: string, locale: SupportedLocale = 'es', params: Record<string, string> = {}): string {
    const raw = this.tables[locale]?.[key] ?? this.tables.es?.[key] ?? key;
    return raw.replace(/\{([a-zA-Z0-9_]+)\}/g, (_match, name: string) =>
      name in params ? params[name] : `{${name}}`,
    );
  }

  auditMissingKeys(requiredKeys: string[]): Record<SupportedLocale, string[]> {
    const missing: Record<SupportedLocale, string[]> = { es: [], en: [] };
    for (const locale of ['es', 'en'] as const) {
      const table = this.tables[locale] ?? {};
      for (const key of requiredKeys) {
        if (!(key in table) || !table[key]) {
          missing[locale].push(key);
        }
      }
    }
    return missing;
  }
}

export const textCatalog = new TextCatalog();
