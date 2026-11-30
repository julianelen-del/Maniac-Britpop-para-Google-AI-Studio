import { beforeEach, describe, expect, it } from 'vitest';
import {
  CHARACTER_A_ID,
  CHARACTER_B_ID,
  createInitialTechnicalState,
} from '../greybox/greyboxLogic';
import { JsonSaveFormat } from '../persistence/jsonSaveFormat';
import { PayloadIntegrity } from '../persistence/payloadIntegrity';
import {
  SaveCode,
  SaveStorageAdapter,
  TransactionalSaveManager,
} from '../persistence/transactionalSaveManager';

class MemorySaveAdapter implements SaveStorageAdapter {
  private readonly files = new Map<string, string>();

  fileExists(path: string): boolean {
    return this.files.has(path);
  }
  readText(path: string): string | null {
    return this.files.get(path) ?? null;
  }
  writeText(path: string, text: string): boolean {
    this.files.set(path, text);
    return true;
  }
  removeFile(path: string): void {
    this.files.delete(path);
  }
  renameFile(fromPath: string, toPath: string): boolean {
    const val = this.files.get(fromPath);
    if (val === undefined) return false;
    this.files.set(toPath, val);
    this.files.delete(fromPath);
    return true;
  }
}

describe('PayloadIntegrity, JsonSaveFormat & TransactionalSaveManager', () => {
  const BASE_PATH = 'slot_test.json';
  let adapter: MemorySaveAdapter;
  let manager: TransactionalSaveManager;
  let integrity: PayloadIntegrity;
  let codec: JsonSaveFormat;

  beforeEach(() => {
    adapter = new MemorySaveAdapter();
    manager = new TransactionalSaveManager(adapter);
    integrity = new PayloadIntegrity();
    codec = new JsonSaveFormat();
  });

  it('calcula checksum SHA-256 canónico independientemente del orden de claves', () => {
    const a = { z: 1, a: { y: true, b: 'ok' } };
    const b = { a: { b: 'ok', y: true }, z: 1 };
    expect(integrity.calculateChecksum(a)).toBe(integrity.calculateChecksum(b));
    expect(integrity.calculateChecksum(a)).toHaveLength(64);
  });

  it('normaliza save_format_version entero (2.0 -> 2) y rechaza decimales o JSON truncado', () => {
    const s = createInitialTechnicalState();
    const encoded = codec.encode(s);
    const parsed = JSON.parse(encoded) as Record<string, unknown>;
    parsed.save_format_version = 2.0;
    expect(codec.decode(JSON.stringify(parsed))?.save_format_version).toBe(2);

    parsed.save_format_version = 2.5;
    expect(codec.decode(JSON.stringify(parsed))).toBeNull();
    expect(codec.decode('{"save_format_version":')).toBeNull();
    expect(codec.decode('')).toBeNull();
  });

  it('guarda sin dejar .tmp, crea .bak en el segundo guardado y recupera ante corrupción', () => {
    const s1 = createInitialTechnicalState();
    const s2 = createInitialTechnicalState();
    s2.active_character_id = CHARACTER_B_ID;

    expect(manager.saveState(s1, BASE_PATH).success).toBe(true);
    expect(adapter.fileExists(BASE_PATH)).toBe(true);
    expect(adapter.fileExists(BASE_PATH + '.tmp')).toBe(false);
    expect(adapter.fileExists(BASE_PATH + '.bak')).toBe(false);

    expect(manager.saveState(s2, BASE_PATH).success).toBe(true);
    expect(adapter.fileExists(BASE_PATH + '.bak')).toBe(true);

    // Corrupción del primario -> recuperación automática desde .bak
    adapter.writeText(BASE_PATH, '{"truncated":');
    const recovered = manager.loadState(BASE_PATH);
    expect(recovered.success).toBe(true);
    expect(recovered.recovered_from_backup).toBe(true);
    expect(recovered.state?.active_character_id).toBe(CHARACTER_A_ID);
  });

  it('detecta adulteración del checksum SHA-256 y rechaza doble corrupción', () => {
    const s1 = createInitialTechnicalState();
    const s2 = createInitialTechnicalState();
    s2.active_character_id = CHARACTER_B_ID;

    expect(manager.saveState(s1, BASE_PATH).success).toBe(true);
    expect(manager.saveState(s2, BASE_PATH).success).toBe(true);

    const raw = adapter.readText(BASE_PATH)!;
    const env = JSON.parse(raw) as Record<string, unknown>;
    env.checksum = '0'.repeat(64);
    adapter.writeText(BASE_PATH, JSON.stringify(env));

    const recovered = manager.loadState(BASE_PATH);
    expect(recovered.success).toBe(true);
    expect(recovered.recovered_from_backup).toBe(true);
    expect(recovered.state?.active_character_id).toBe(CHARACTER_A_ID);

    adapter.writeText(BASE_PATH + '.bak', 'corrupt_bak');
    const failed = manager.loadState(BASE_PATH);
    expect(failed.success).toBe(false);
    expect(failed.code).toBe(SaveCode.CORRUPTED_SAVE);
  });

  it('devuelve NO_VALID_SAVE con almacenamiento vacío y rechaza estado nulo', () => {
    const empty = manager.loadState(BASE_PATH);
    expect(empty.success).toBe(false);
    expect(empty.code).toBe(SaveCode.NO_VALID_SAVE);

    const invalid = manager.saveState(null, BASE_PATH);
    expect(invalid.success).toBe(false);
    expect(invalid.code).toBe(SaveCode.INVALID_STATE);
    expect(adapter.fileExists(BASE_PATH)).toBe(false);
  });
});
