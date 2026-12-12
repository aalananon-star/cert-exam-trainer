import { describe, expect, it } from 'vitest';
import { BANK_CHUNK_SHARE, PRECACHE_LIMIT_BYTES, STARTUP_BUDGET_BYTES, bankChunk, isBankChunk, startupFiles } from './pwa-budget';

describe('bankChunk (rollup manualChunks rule)', () => {
  it('puts every item file of one bank in one chunk and every lesson file in another, named after the folder', () => {
    expect(bankChunk('C:/repo/testingUtility/src/banks/aplus2/items/1.1.json')).toBe('bank-aplus2');
    expect(bankChunk('C:/repo/testingUtility/src/banks/aplus2/lessons/1.1.json')).toBe('lessons-aplus2');
    expect(bankChunk('/home/ci/work/src/banks/sy801/items/5.5.json')).toBe('bank-sy801');
    expect(bankChunk('C:\\repo\\testingUtility\\src\\banks\\dataplus\\items\\1.1.json')).toBe('bank-dataplus');
    expect(bankChunk('C:\\repo\\testingUtility\\src\\banks\\dataplus\\lessons\\A-business-math.json')).toBe('lessons-dataplus');
  });

  it('leaves code, metadata and fixtures in the main bundle', () => {
    for (const id of [
      'C:/repo/testingUtility/src/banks/aplus2/meta.ts',
      'C:/repo/testingUtility/src/banks/aplus2/fixture.ts',
      'C:/repo/testingUtility/src/banks/sources.ts',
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

describe('isBankChunk', () => {
  it('recognises the file names the build gives the bank chunks', () => {
    for (const f of ['assets/bank-sot001-BO_i_onH.js', 'bank-dataplus-hasudAbg.js', 'assets/lessons-cysa-DDHFidof.js']) expect(isBankChunk(f), f).toBe(true);
    for (const f of ['assets/index-Cv_Z0GuL.js', 'assets/pwa-C4vQx8s5.js', 'assets/workbox-window.prod.es5-BBnX5xw4.js', 'assets/bank.css']) expect(isBankChunk(f), f).toBe(false);
  });
});

describe('startupFiles', () => {
  const html = `<!doctype html><html><head>
    <meta charset="UTF-8" />
    <script type="module" crossorigin src="./assets/index-Cv_Z0GuL.js"></script>
    <link rel="modulepreload" crossorigin href="./assets/vendor-AAAA.js">
    <link rel="stylesheet" crossorigin href="./assets/index-CHk0Z3L0.css">
    <link rel="manifest" href="./manifest.webmanifest">
    <link rel="icon" href="./icon.svg">
    <link rel="stylesheet" href="https://example.test/font.css">
  </head><body><div id="root"></div></body></html>`;

  it('lists the scripts, preloaded modules and stylesheets that load with the page, and nothing else', () => {
    expect(startupFiles(html)).toEqual(['assets/index-Cv_Z0GuL.js', 'assets/vendor-AAAA.js', 'assets/index-CHk0Z3L0.css']);
  });
});

describe('budgets', () => {
  it('keep the start-up download and a bank chunk well under the per-file limit', () => {
    expect(STARTUP_BUDGET_BYTES).toBeLessThan(PRECACHE_LIMIT_BYTES / 2);
    expect(BANK_CHUNK_SHARE).toBeGreaterThan(0);
    expect(BANK_CHUNK_SHARE).toBeLessThan(1);
  });
});
