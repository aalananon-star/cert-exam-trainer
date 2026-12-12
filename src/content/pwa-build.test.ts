import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { BANKS } from '../banks/paths';
import { shippedItems } from '../banks/sources';
import type { Question } from '../domain/types';
import { BANK_CHUNK_SHARE, PRECACHE_LIMIT_BYTES, STARTUP_BUDGET_BYTES, isBankChunk, startupFiles } from '../../scripts/pwa-budget';

// Checks the built output; `npm run check` builds dist/ and dist-single/ before unit tests.
const built = existsSync('dist/index.html') && existsSync('dist-single/index.html');

const assets = () => (built ? readdirSync('dist/assets') : []);
const jsAssets = () => assets().filter((f) => f.endsWith('.js'));
const text = (f: string) => readFileSync(f, 'utf8');
/** A built file's chunk name: bank-sot001 for assets/bank-sot001-BO_i_onH.js, the file name for anything else. */
const chunkName = (f: string) => /^((?:bank|lessons)-[a-z0-9]+)-/.exec(f)?.[1] ?? f;
/** The first 20 to 50 characters of a text if they hold only letters, digits, spaces, commas, dots and hyphens, so they read the same after minification. */
const safePrefix = (s: string) => /^[A-Za-z0-9 ,.-]{20,50}/.exec(s)?.[0];
/** Whether a bank folder has any lesson file, so its lessons have a chunk. */
const hasLessons = (dir: string) => existsSync(`src/banks/${dir}/lessons`) && readdirSync(`src/banks/${dir}/lessons`).some((f) => f.endsWith('.json'));

// The fixture banks only the unit and e2e builds use, loaded here from the source files (a test may import them).
const fixtureFiles = import.meta.glob<Question[]>('../banks/*/fixture.ts', { eager: true, import: 'default' });
const lessonFixtures = import.meta.glob<{ id: string; title: string }[]>('../banks/*/lessonFixture.ts', { eager: true, import: 'default' });

describe.skipIf(!built)('PWA build output (run npm run build && npm run build:single first)', () => {
  it('manifest has relative scope and our name and icon', () => {
    const m = JSON.parse(readFileSync('dist/manifest.webmanifest', 'utf8'));
    expect(m).toMatchObject({ name: 'Cert Exam Trainer', short_name: 'Exam Trainer', start_url: './', scope: './', display: 'standalone' });
    expect(m.icons).toContainEqual(expect.objectContaining({ type: 'image/svg+xml', sizes: 'any' }));
  });

  it('service worker precaches index.html and every built asset, bank chunks included, so every exam works offline', () => {
    const sw = text('dist/sw.js');
    expect(sw).toContain('index.html');
    for (const f of assets()) expect(sw, f).toContain(`assets/${f}`);
    expect(jsAssets().filter(isBankChunk).length).toBeGreaterThanOrEqual(Object.keys(BANKS).length);
  });

  it('every registered bank has its own chunk of items, and its own chunk of lessons if it has lessons', () => {
    for (const { dir } of Object.values(BANKS)) {
      expect(jsAssets().some((f) => f.startsWith(`bank-${dir}-`)), `bank-${dir}-*.js`).toBe(true);
      expect(jsAssets().some((f) => f.startsWith(`lessons-${dir}-`)), `lessons-${dir}-*.js`).toBe(hasLessons(dir));
    }
  });

  it('start-up downloads no bank: index.html loads only the app, and the total stays under the budget', () => {
    const html = text('dist/index.html');
    const files = startupFiles(html);
    expect(files.length).toBeGreaterThan(0);
    for (const f of files) expect(isBankChunk(f), `start-up loads ${f}`).toBe(false);
    const bytes = files.reduce((n, f) => n + statSync(`dist/${f}`).size, Buffer.byteLength(html));
    console.info(`start-up download: ${bytes} bytes in ${files.length + 1} files`);
    expect(bytes).toBeLessThanOrEqual(STARTUP_BUDGET_BYTES);
    // Whatever the page loads first must not pull a bank in through an import of its own.
    for (const f of files.filter((x) => x.endsWith('.js'))) {
      expect(text(`dist/${f}`), f).not.toMatch(/\bimport\s*(?:\{[^}]*\}\s*from|\*\s*as\s+\w+\s+from)?\s*["'][^"']*(?:bank|lessons)-[a-z0-9]+-[\w-]+\.js["']/);
    }
  });

  it("no bank's items are in the main bundle or any other chunk: each sits only in its own chunk", async () => {
    for (const { dir } of Object.values(BANKS)) {
      // A stem that survives minification unchanged (no quote or escape in its first words), so it can be searched for.
      const sample = (await shippedItems(dir)).map((q) => safePrefix(q.stem)).find((s) => s !== undefined);
      expect(sample, `${dir} has an item with a plain start`).toBeDefined();
      const holders = jsAssets().filter((f) => text(`dist/assets/${f}`).includes(sample!));
      expect(holders.map(chunkName), sample).toEqual([`bank-${dir}`]);
    }
  });

  it('no file is near the per-file precache limit, so a larger bank cannot be skipped silently', () => {
    const bankLimit = PRECACHE_LIMIT_BYTES * BANK_CHUNK_SHARE;
    for (const f of assets()) {
      const size = statSync(`dist/assets/${f}`).size;
      expect(size, f).toBeLessThan(isBankChunk(f) ? bankLimit : PRECACHE_LIMIT_BYTES);
    }
  });

  it('single-file build has no service-worker code', () => {
    const html = text('dist-single/index.html');
    expect(html).not.toContain('serviceWorker');
    expect(html).not.toContain('registerSW');
    expect(existsSync('dist-single/sw.js')).toBe(false);
  });

  it('only the hosted build knows the address of the content hashes (issue #11)', () => {
    // The one-file copy makes no network requests, so it has no content check.
    expect(text('dist-single/index.html')).not.toContain('raw.githubusercontent.com');
    expect(jsAssets().some((f) => text(`dist/assets/${f}`).includes('raw.githubusercontent.com'))).toBe(true);
  });

  it('the production builds hold no fixture bank: the test questions and lessons are left out', async () => {
    const builds = [...jsAssets().map((f) => text(`dist/assets/${f}`)), text('dist-single/index.html')];
    const absent = (needle: string) => expect(builds.some((b) => b.includes(needle)), `"${needle}" is in a production build`).toBe(false);
    // Some fixtures are copies of items a real bank also ships, and a few stems are worded the same in two shipped banks,
    // so a fixture's wording is looked for only where no shipped item has it. Its id is looked for always.
    const shippedAll = (await Promise.all(Object.values(BANKS).map((b) => shippedItems(b.dir)))).flat();
    const shippedStems = shippedAll.map((x) => x.stem).join('\n');
    const shippedIds = new Set(shippedAll.map((x) => x.id));
    let checked = 0;
    for (const fixture of Object.values(fixtureFiles)) {
      for (const q of fixture.filter((x) => !shippedIds.has(x.id))) {
        checked++;
        absent(q.id);
        const start = safePrefix(q.stem);
        if (start && !shippedStems.includes(start)) absent(start);
      }
    }
    // Each bank's fixture has a few questions of its own (the Data+ one also copies shipped items), so a missing glob would show here.
    expect(checked, 'fixture-only questions checked').toBeGreaterThanOrEqual(Object.keys(BANKS).length * 3);
    const lessons = Object.values(lessonFixtures).flat();
    expect(lessons.length, 'the fixture lessons were found').toBeGreaterThan(0);
    for (const l of lessons) {
      absent(l.id);
      absent(l.title);
    }
  });

  it('the fixture build does hold them, so the check above would notice if they leaked', () => {
    if (!existsSync('dist-e2e/index.html')) return;
    const e2e = text('dist-e2e/index.html');
    expect(e2e).toContain('so1-fx-mcq-001');
    expect(e2e).toContain('Fixture: percent change');
  });
});

it('build output check is not silently skipped in CI-like runs', () => {
  // When run via `npm run check`, CHECK=1 is set and the build must exist.
  if (process.env.CHECK === '1') expect(built).toBe(true);
});
