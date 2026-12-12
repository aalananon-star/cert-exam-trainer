import { describe, expect, it } from 'vitest';
import { BANK_CHUNK_SHARE, MAIN_BUNDLE_BUDGET_BYTES, PRECACHE_LIMIT_BYTES, bankChunk } from './pwa-budget';

describe('bankChunk (rollup manualChunks rule)', () => {
  it('puts every item and lesson file of one bank in one chunk named after its folder', () => {
    expect(bankChunk('C:/repo/testingUtility/src/banks/aplus2/items/1.1.json')).toBe('bank-aplus2');
    expect(bankChunk('C:/repo/testingUtility/src/banks/aplus2/lessons/1.1.json')).toBe('bank-aplus2');
    expect(bankChunk('/home/ci/work/src/banks/sy801/items/5.5.json')).toBe('bank-sy801');
    expect(bankChunk('C:\\repo\\testingUtility\\src\\banks\\dataplus\\items\\1.1.json')).toBe('bank-dataplus');
  });

  it('leaves code, metadata and fixtures in the main bundle', () => {
    for (const id of [
      'C:/repo/testingUtility/src/banks/aplus2/meta.ts',
      'C:/repo/testingUtility/src/banks/aplus2/fixture.ts',
      'C:/repo/testingUtility/src/banks/aplus2/items.ts',
      'C:/repo/testingUtility/src/banks/lessons.ts',
      'C:/repo/testingUtility/src/App.tsx',
      'C:/repo/testingUtility/node_modules/react/index.js',
      'C:/repo/testingUtility/src/primer/topics/dns.json',
    ]) {
      expect(bankChunk(id), id).toBeUndefined();
    }
  });

  it('ignores a query suffix and does not match a folder deeper than items or lessons', () => {
    expect(bankChunk('C:/repo/x/src/banks/cysa/items/1.1.json?import')).toBe('bank-cysa');
    expect(bankChunk('C:/repo/x/src/banks/cysa/items/old/1.1.json')).toBeUndefined();
  });
});

describe('budgets', () => {
  it('keep the main bundle and a bank chunk well under the per-file limit', () => {
    expect(MAIN_BUNDLE_BUDGET_BYTES).toBeLessThan(PRECACHE_LIMIT_BYTES / 2);
    expect(BANK_CHUNK_SHARE).toBeGreaterThan(0);
    expect(BANK_CHUNK_SHARE).toBeLessThan(1);
  });
});
