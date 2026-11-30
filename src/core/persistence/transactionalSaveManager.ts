import { GameStateData } from '../data/gameStateData';
import { JsonSaveFormat } from './jsonSaveFormat';
import { PayloadIntegrity, canonicalStringifyPretty } from './payloadIntegrity';
import { SaveMigrator } from './saveMigrator';

export enum SaveCode {
  OK = 'OK',
  INVALID_STATE = 'INVALID_STATE',
  SERIALIZATION_FAILED = 'SERIALIZATION_FAILED',
  TEMP_WRITE_FAILED = 'TEMP_WRITE_FAILED',
  TEMP_VERIFICATION_FAILED = 'TEMP_VERIFICATION_FAILED',
  BACKUP_FAILED = 'BACKUP_FAILED',
  PROMOTION_FAILED = 'PROMOTION_FAILED',
  NO_VALID_SAVE = 'NO_VALID_SAVE',
  CORRUPTED_SAVE = 'CORRUPTED_SAVE',
}

export interface SaveLoadResult {
  success: boolean;
  code: SaveCode;
  path: string;
  state: GameStateData | null;
  recovered_from_backup: boolean;
}

export interface SaveStorageAdapter {
  fileExists(path: string): boolean;
  readText(path: string): string | null;
  writeText(path: string, text: string): boolean;
  removeFile(path: string): void;
  renameFile(fromPath: string, toPath: string): boolean;
}

export class LocalStorageSaveAdapter implements SaveStorageAdapter {
  private readonly prefix = 'britpop_mansion_save::';

  fileExists(path: string): boolean {
    try {
      return window.localStorage.getItem(this.prefix + path) !== null;
    } catch {
      return false;
    }
  }

  readText(path: string): string | null {
    try {
      return window.localStorage.getItem(this.prefix + path);
    } catch {
      return null;
    }
  }

  writeText(path: string, text: string): boolean {
    try {
      window.localStorage.setItem(this.prefix + path, text);
      return true;
    } catch {
      return false;
    }
  }

  removeFile(path: string): void {
    try {
      window.localStorage.removeItem(this.prefix + path);
    } catch {
      // ignore storage errors
    }
  }

  renameFile(fromPath: string, toPath: string): boolean {
    try {
      const data = window.localStorage.getItem(this.prefix + fromPath);
      if (data === null) {
        return false;
      }
      window.localStorage.setItem(this.prefix + toPath, data);
      window.localStorage.removeItem(this.prefix + fromPath);
      return true;
    } catch {
      return false;
    }
  }
}

export class TransactionalSaveManager {
  private readonly _json = new JsonSaveFormat();
  private readonly _integrity = new PayloadIntegrity();
  private readonly _storage: SaveStorageAdapter;

  constructor(storage: SaveStorageAdapter = new LocalStorageSaveAdapter()) {
    this._storage = storage;
  }

  saveState(state: GameStateData | null, basePath: string): SaveLoadResult {
    if (state === null) {
      return this._result(false, SaveCode.INVALID_STATE, '');
    }

    const validated = GameStateData.fromFlatDict(state.toFlatDict());
    if (validated === null) {
      return this._result(false, SaveCode.INVALID_STATE, '');
    }

    const envelope = this._integrity.createEnvelope(
      validated.toFlatDict() as unknown as Record<string, unknown>,
    );
    const encoded = canonicalStringifyPretty(envelope);
    if (!encoded) {
      return this._result(false, SaveCode.SERIALIZATION_FAILED, '');
    }

    const tempPath = basePath + '.tmp';
    const backupPath = basePath + '.bak';

    if (!this._storage.writeText(tempPath, encoded)) {
      return this._result(false, SaveCode.TEMP_WRITE_FAILED, '');
    }
    if (!this._verifyFile(tempPath)) {
      this._removeIfExists(tempPath);
      return this._result(false, SaveCode.TEMP_VERIFICATION_FAILED, '');
    }

    if (this._storage.fileExists(basePath)) {
      this._removeIfExists(backupPath);
      if (!this._storage.renameFile(basePath, backupPath)) {
        this._removeIfExists(tempPath);
        return this._result(false, SaveCode.BACKUP_FAILED, '');
      }
    }

    if (!this._storage.renameFile(tempPath, basePath)) {
      if (this._storage.fileExists(backupPath)) {
        this._storage.renameFile(backupPath, basePath);
      }
      this._removeIfExists(tempPath);
      return this._result(false, SaveCode.PROMOTION_FAILED, '');
    }

    if (!this._verifyFile(basePath)) {
      this._removeIfExists(basePath);
      if (this._storage.fileExists(backupPath)) {
        this._storage.renameFile(backupPath, basePath);
      }
      return this._result(false, SaveCode.PROMOTION_FAILED, '');
    }

    return this._result(true, SaveCode.OK, basePath);
  }

  loadState(basePath: string): SaveLoadResult {
    const primary = this._readValidState(basePath);
    if (primary.success) {
      return primary;
    }

    const backupPath = basePath + '.bak';
    const backup = this._readValidState(backupPath);
    if (backup.success) {
      backup.recovered_from_backup = true;
      return backup;
    }

    if (!this._storage.fileExists(basePath) && !this._storage.fileExists(backupPath)) {
      return this._result(false, SaveCode.NO_VALID_SAVE, '');
    }
    return this._result(false, SaveCode.CORRUPTED_SAVE, '');
  }

  importEnvelopeText(text: string): SaveLoadResult {
    return this._parseAndVerifyEnvelopeText(text, 'manual_import.json');
  }

  readRawSlot(path: string): string | null {
    return this._storage.readText(path);
  }

  writeRawSlot(path: string, content: string): boolean {
    return this._storage.writeText(path, content);
  }

  clearAllSlots(basePath: string): void {
    this._removeIfExists(basePath);
    this._removeIfExists(basePath + '.tmp');
    this._removeIfExists(basePath + '.bak');
  }

  hasSlot(path: string): boolean {
    return this._storage.fileExists(path);
  }

  private _readValidState(path: string): SaveLoadResult {
    if (!this._storage.fileExists(path)) {
      return this._result(false, SaveCode.NO_VALID_SAVE, '');
    }
    const text = this._storage.readText(path);
    if (text === null) {
      return this._result(false, SaveCode.CORRUPTED_SAVE, '');
    }
    return this._parseAndVerifyEnvelopeText(text, path);
  }

  private _parseAndVerifyEnvelopeText(text: string, path: string): SaveLoadResult {
    if (!text) {
      return this._result(false, SaveCode.CORRUPTED_SAVE, '');
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch {
      return this._result(false, SaveCode.CORRUPTED_SAVE, '');
    }

    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      return this._result(false, SaveCode.CORRUPTED_SAVE, '');
    }

    const obj = parsed as Record<string, unknown>;
    if (!('algorithm' in obj) || !('checksum' in obj) || !('payload' in obj)) {
      return this._result(false, SaveCode.CORRUPTED_SAVE, '');
    }
    if (typeof obj.algorithm !== 'string' || obj.algorithm !== PayloadIntegrity.ALGORITHM) {
      return this._result(false, SaveCode.CORRUPTED_SAVE, '');
    }
    if (
      typeof obj.checksum !== 'string' ||
      typeof obj.payload !== 'object' ||
      obj.payload === null ||
      Array.isArray(obj.payload)
    ) {
      return this._result(false, SaveCode.CORRUPTED_SAVE, '');
    }

    const payloadCopy = JSON.parse(JSON.stringify(obj.payload)) as Record<string, unknown>;
    if (
      typeof payloadCopy.save_format_version === 'number' &&
      Number.isInteger(payloadCopy.save_format_version)
    ) {
      payloadCopy.save_format_version = Math.trunc(payloadCopy.save_format_version);
    }

    const expectedChecksum = this._integrity.calculateChecksum(payloadCopy);
    if (!expectedChecksum || expectedChecksum !== obj.checksum) {
      return this._result(false, SaveCode.CORRUPTED_SAVE, '');
    }

    const migrated = SaveMigrator.migratePayloadToLatest(payloadCopy) ?? payloadCopy;
    const payloadText = canonicalStringifyPretty(migrated);
    const state = this._json.decode(payloadText);
    if (state === null) {
      return this._result(false, SaveCode.CORRUPTED_SAVE, '');
    }

    return {
      success: true,
      code: SaveCode.OK,
      path,
      state,
      recovered_from_backup: false,
    };
  }

  private _verifyFile(path: string): boolean {
    return this._readValidState(path).success;
  }

  private _removeIfExists(path: string): void {
    if (this._storage.fileExists(path)) {
      this._storage.removeFile(path);
    }
  }

  private _result(success: boolean, code: SaveCode, path: string): SaveLoadResult {
    return {
      success,
      code,
      path,
      state: null,
      recovered_from_backup: false,
    };
  }
}
