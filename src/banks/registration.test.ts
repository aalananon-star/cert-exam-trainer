import { describe, expect, it } from 'vitest';
import { listExams } from './index';
import { EXAM_METAS } from './metas';
import { BANKS } from './paths';
import { shippedItems } from './sources';

// A bank is registered in two lists that cannot be derived from one another: paths.ts (plain data for Node tools and the
// Vite config) and metas.ts (no import.meta.glob, so Node tools can import it). index.ts registers whatever metas.ts lists,
// each with a loader that reads its folder (sources.ts). hashes-lib.test.ts and bounds.spec.ts read paths.ts instead of
// keeping a list of their own. This test keeps the two lists agreeing, and finds a bank folder nobody registered.
const folders = (pattern: Record<string, unknown>) => Object.keys(pattern).map((f) => f.split('/')[1]).sort();

describe('bank registration', () => {
  it('lists the same exams in paths.ts, metas.ts and the registry, in the same order', () => {
    const codes = Object.keys(BANKS);
    expect(EXAM_METAS.map((m) => m.code)).toEqual(codes);
    expect(listExams().map((m) => m.code)).toEqual(codes);
  });

  it('gives every exam its own folder and id prefix', () => {
    const dirs = Object.values(BANKS).map((b) => b.dir);
    const prefixes = Object.values(BANKS).map((b) => b.idPrefix);
    expect(new Set(dirs).size).toBe(dirs.length);
    expect(new Set(prefixes).size).toBe(prefixes.length);
  });

  it('has a meta.ts and a fixture.ts in the folder of every registered exam, and no unregistered bank folder', () => {
    const registered = Object.values(BANKS).map((b) => b.dir).sort();
    expect(folders(import.meta.glob('./*/meta.ts'))).toEqual(registered);
    expect(folders(import.meta.glob('./*/fixture.ts'))).toEqual(registered);
    // Items and lessons in a folder paths.ts does not name would never be loaded.
    for (const files of [import.meta.glob('./*/items/*.json'), import.meta.glob('./*/lessons/*.json')]) {
      expect(folders(files).filter((d) => !registered.includes(d))).toEqual([]);
    }
  });

  it('puts each exam meta in the folder paths.ts names, and starts its item ids with the registered prefix', async () => {
    const metaFiles = import.meta.glob<Record<string, { code: string }>>('./*/meta.ts', { eager: true });
    for (const [code, { dir, idPrefix }] of Object.entries(BANKS)) {
      const mod = metaFiles[`./${dir}/meta.ts`];
      expect(Object.values(mod).map((m) => m.code), dir).toEqual([code]);
      const bad = (await shippedItems(dir)).filter((q) => !q.id.startsWith(`${idPrefix}-`)).map((q) => q.id);
      expect(bad, dir).toEqual([]);
    }
  });
});
