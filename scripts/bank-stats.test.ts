import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { BANKS } from '../src/banks/paths';
import { shippedItems, shippedLessonFiles } from '../src/banks/sources';
import { bankStatsPlugin, BANK_STATS_MODULE, readBankStats } from './bank-stats';

const made: string[] = [];
afterEach(() => {
  for (const d of made.splice(0)) rmSync(d, { recursive: true, force: true });
});

function bankFolder(files: Record<string, string>): string {
  const root = mkdtempSync(path.join(tmpdir(), 'bank-stats-'));
  made.push(root);
  for (const [name, text] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(root, name)), { recursive: true });
    writeFileSync(path.join(root, name), text);
  }
  return root;
}

describe('readBankStats', () => {
  it('counts approved and draft items and the lessons of each bank, across all its files', () => {
    const root = bankFolder({
      'one/items/1.1.json': JSON.stringify([{ status: 'approved' }, { status: 'draft' }]),
      'one/items/1.2.json': JSON.stringify([{ status: 'approved' }]),
      'one/lessons/a.json': JSON.stringify([{ id: 'l1' }, { id: 'l2' }]),
      'two/items/1.1.json': JSON.stringify([{ status: 'review' }]),
    });
    expect(readBankStats(root, { 'X-1': { dir: 'one' }, 'X-2': { dir: 'two' } })).toEqual({
      'X-1': { approved: 2, drafts: 1, lessons: 2 },
      'X-2': { approved: 0, drafts: 1, lessons: 0 },
    });
  });

  it('treats a missing folder and an empty file as no content', () => {
    const root = bankFolder({ 'one/items/1.1.json': '', 'one/items/1.2.json': '[]\n' });
    expect(readBankStats(root, { 'X-1': { dir: 'one' }, 'X-2': { dir: 'absent' } })).toEqual({
      'X-1': { approved: 0, drafts: 0, lessons: 0 },
      'X-2': { approved: 0, drafts: 0, lessons: 0 },
    });
  });

  it('agrees with the files the app loads, for every shipped bank', async () => {
    const stats = readBankStats(path.resolve('src/banks'));
    expect(Object.keys(stats).sort()).toEqual(Object.keys(BANKS).sort());
    for (const [code, { dir }] of Object.entries(BANKS)) {
      const items = await shippedItems(dir);
      const approved = items.filter((q) => q.status === 'approved').length;
      expect(stats[code], code).toEqual({ approved, drafts: items.length - approved, lessons: (await shippedLessonFiles(dir)).length });
      expect(approved, `${code} has stock`).toBeGreaterThan(0);
    }
  });
});

describe('bankStatsPlugin', () => {
  it('serves the counts as the module virtual:bank-stats and leaves other modules alone', () => {
    const root = bankFolder({ 'one/items/1.1.json': JSON.stringify([{ status: 'approved' }]) });
    const plugin = bankStatsPlugin(root);
    const resolve = plugin.resolveId as (id: string) => string | undefined;
    const load = plugin.load as (id: string) => string | undefined;
    expect(resolve('./other')).toBeUndefined();
    const id = resolve(BANK_STATS_MODULE);
    expect(id).toBeDefined();
    expect(load('./other')).toBeUndefined();
    const code = load(id!)!;
    expect(code.startsWith('export default ')).toBe(true);
    // It reads the root it was given, not the real banks: none of the registered folders exists in the folder made above.
    const stats = JSON.parse(code.slice('export default '.length, -1)) as Record<string, unknown>;
    expect(Object.keys(stats).sort()).toEqual(Object.keys(BANKS).sort());
    for (const s of Object.values(stats)) expect(s).toEqual({ approved: 0, drafts: 0, lessons: 0 });
  });
});
