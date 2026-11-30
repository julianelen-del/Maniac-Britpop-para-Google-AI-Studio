import { GameStateData } from '../data/gameStateData';
import { PayloadIntegrity } from './payloadIntegrity';
import { SaveCode, SaveLoadResult, TransactionalSaveManager } from './transactionalSaveManager';

export const STANDARD_SAVE_SLOTS = [
  'britpop_mansion_slot_a.json',
  'britpop_mansion_slot_1.json',
  'britpop_mansion_slot_2.json',
  'britpop_mansion_slot_3.json',
] as const;

export type SaveSlotKey = (typeof STANDARD_SAVE_SLOTS)[number] | string;

export interface SaveSlotSummary {
  slotKey: string;
  label: string;
  hasPrimary: boolean;
  hasBackup: boolean;
  valid: boolean;
  corrupted: boolean;
  recoveredFromBackup: boolean;
  activeCharacterId: string | null;
  activeRoomId: string | null;
  solvedFlagsCount: number;
  checksumShort: string | null;
}

const SLOT_LABELS: Record<string, string> = {
  'britpop_mansion_slot_a.json': 'Slot Auto / Principal',
  'britpop_mansion_slot_1.json': 'Slot Manual 1',
  'britpop_mansion_slot_2.json': 'Slot Manual 2',
  'britpop_mansion_slot_3.json': 'Slot Manual 3',
};

export class SaveSlotRegistry {
  private readonly _manager: TransactionalSaveManager;
  private readonly _integrity = new PayloadIntegrity();

  constructor(manager: TransactionalSaveManager) {
    this._manager = manager;
  }

  getSlotLabel(slotKey: string): string {
    return SLOT_LABELS[slotKey] ?? slotKey;
  }

  inspectSlot(slotKey: string): SaveSlotSummary {
    const hasPrimary = this._manager.hasSlot(slotKey);
    const hasBackup = this._manager.hasSlot(`${slotKey}.bak`);

    if (!hasPrimary && !hasBackup) {
      return {
        slotKey,
        label: this.getSlotLabel(slotKey),
        hasPrimary: false,
        hasBackup: false,
        valid: false,
        corrupted: false,
        recoveredFromBackup: false,
        activeCharacterId: null,
        activeRoomId: null,
        solvedFlagsCount: 0,
        checksumShort: null,
      };
    }

    const loaded = this._manager.loadState(slotKey);
    if (!loaded.success || !loaded.state) {
      return {
        slotKey,
        label: this.getSlotLabel(slotKey),
        hasPrimary,
        hasBackup,
        valid: false,
        corrupted: loaded.code === SaveCode.CORRUPTED_SAVE,
        recoveredFromBackup: false,
        activeCharacterId: null,
        activeRoomId: null,
        solvedFlagsCount: 0,
        checksumShort: null,
      };
    }

    const st = loaded.state;
    const checksum = this._integrity.calculateChecksum(
      st.toFlatDict() as unknown as Record<string, unknown>,
    );
    const solvedFlagsCount = Object.values(st.flags).filter(Boolean).length;

    return {
      slotKey,
      label: this.getSlotLabel(slotKey),
      hasPrimary,
      hasBackup,
      valid: true,
      corrupted: false,
      recoveredFromBackup: loaded.recovered_from_backup,
      activeCharacterId: st.active_character_id,
      activeRoomId: st.character_rooms[st.active_character_id] ?? null,
      solvedFlagsCount,
      checksumShort: checksum.slice(0, 12),
    };
  }

  listStandardSlots(): SaveSlotSummary[] {
    return STANDARD_SAVE_SLOTS.map((slot) => this.inspectSlot(slot));
  }

  saveToSlot(state: GameStateData | null, slotKey: string): SaveLoadResult {
    return this._manager.saveState(state, slotKey);
  }

  loadFromSlot(slotKey: string): SaveLoadResult {
    return this._manager.loadState(slotKey);
  }

  clearSlot(slotKey: string): void {
    this._manager.clearAllSlots(slotKey);
  }
}
