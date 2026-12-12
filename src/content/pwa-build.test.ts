import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { BANKS } from '../banks/paths';
import { BANK_CHUNK_SHARE, MAIN_BUNDLE_BUDGET_BYTES, PRECACHE_LIMIT_BYTES } from '../../scripts/pwa-budget';

// Checks the built output; `npm run check` builds dist/ and dist-single/ before unit tests.
const built = existsSync('dist/index.html') && existsSync('dist-single/index.html');

describe.skipIf(!built)('PWA build output (run npm run build && npm run build:single first)', () => {
  it('manifest has relative scope and our name and icon', () => {
    const m = JSON.parse(readFileSync('dist/manifest.webmanifest', 'utf8'));
    expect(m).toMatchObject({ name: 'Cert Exam Trainer', short_name: 'Exam Trainer', start_url: './', scope: './', display: 'standalone' });
    expect(m.icons).toContainEqual(expect.objectContaining({ type: 'image/svg+xml', sizes: 'any' }));
  });

  it('service worker precaches index.html and every built asset', () => {
    const sw = readFileSync('dist/sw.js', 'utf8');
    expect(sw).toContain('index.html');
    for (const f of readdirSync('dist/assets')) expect(sw, f).toContain(`assets/${f}`);
  });

  it('every registered bank has its own chunk, and the main bundle holds no bank', () => {
    const assets = readdirSync('dist/assets').filter((f) => f.endsWith('.js'));
    for (const { dir } of Object.values(BANKS)) {
      expect(assets.some((f) => f.startsWith(`bank-${dir}-`)), `bank-${dir}-*.js`).toBe(true);
    }
    const mains = assets.filter((f) => f.startsWith('index-'));
    expect(mains).toHaveLength(1);
    expect(statSync(`dist/assets/${mains[0]}`).size).toBeLessThanOrEqual(MAIN_BUNDLE_BUDGET_BYTES);
  });

  it('no file is near the per-file precache limit, so a larger bank cannot be skipped silently', () => {
    const bankLimit = PRECACHE_LIMIT_BYTES * BANK_CHUNK_SHARE;
    for (const f of readdirSync('dist/assets')) {
      const size = statSync(`dist/assets/${f}`).size;
      expect(size, f).toBeLessThan(f.startsWith('bank-') ? bankLimit : PRECACHE_LIMIT_BYTES);
    }
  });

  it('single-file build has no service-worker code', () => {
    const html = readFileSync('dist-single/index.html', 'utf8');
    expect(html).not.toContain('serviceWorker');
    expect(html).not.toContain('registerSW');
    expect(existsSync('dist-single/sw.js')).toBe(false);
  });

  it('only the hosted build knows the address of the content hashes (issue #11)', () => {
    // The one-file copy makes no network requests, so it has no content check.
    expect(readFileSync('dist-single/index.html', 'utf8')).not.toContain('raw.githubusercontent.com');
    const scripts = readdirSync('dist/assets').filter((f) => f.endsWith('.js')).map((f) => readFileSync(`dist/assets/${f}`, 'utf8'));
    expect(scripts.some((s) => s.includes('raw.githubusercontent.com'))).toBe(true);
  });
});

it('build output check is not silently skipped in CI-like runs', () => {
  // When run via `npm run check`, CHECK=1 is set and the build must exist.
  if (process.env.CHECK === '1') expect(built).toBe(true);
});
