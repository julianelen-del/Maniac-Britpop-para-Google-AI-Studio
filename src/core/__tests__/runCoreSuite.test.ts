import { describe, expect, it } from 'vitest';
import { runCoreSuite } from '../tests/runCoreSuite';

describe('runCoreSuite (in-app core suite parity)', () => {
  it('aprueba el 100% de las comprobaciones en ejecución automatizada', () => {
    const results = runCoreSuite();
    expect(results.length).toBeGreaterThanOrEqual(12);
    for (const check of results) {
      expect(check.passed, `${check.name}: ${check.detail}`).toBe(true);
    }
  });
});
