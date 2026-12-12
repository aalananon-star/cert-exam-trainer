import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import type { Plugin } from 'vite';
import { BANKS } from '../src/banks/paths';
import type { BankStat } from '../src/banks/stats';

/** Every JSON file of a folder, in file-name order, each an array; a missing folder or an empty file has none. */
function jsonArrays(dir: string): unknown[][] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .sort()
    .flatMap((f) => {
      const text = readFileSync(path.join(dir, f), 'utf8').trim();
      return text ? [JSON.parse(text) as unknown[]] : [];
    });
}

/** The counts of every registered bank, read from its item and lesson files on disk. */
export function readBankStats(banksRoot: string, banks: Record<string, { dir: string }> = BANKS): Record<string, BankStat> {
  return Object.fromEntries(
    Object.entries(banks).map(([code, { dir }]) => {
      const items = jsonArrays(path.join(banksRoot, dir, 'items')).flat() as { status?: string }[];
      const approved = items.filter((q) => q.status === 'approved').length;
      return [code, { approved, drafts: items.length - approved, lessons: jsonArrays(path.join(banksRoot, dir, 'lessons')).flat().length }];
    }),
  );
}

export const BANK_STATS_MODULE = 'virtual:bank-stats';

/**
 * Serves `virtual:bank-stats`: the counts the home page and an exam's page show before any bank is fetched. They are
 * computed from the bank files whenever the app is built (or the dev server starts), so they cannot go stale; there is
 * no list to keep in step by hand.
 */
export function bankStatsPlugin(banksRoot = path.resolve('src/banks')): Plugin {
  const resolved = `\0${BANK_STATS_MODULE}`;
  return {
    name: 'bank-stats',
    resolveId: (id) => (id === BANK_STATS_MODULE ? resolved : undefined),
    load: (id) => (id === resolved ? `export default ${JSON.stringify(readBankStats(banksRoot))};` : undefined),
    // Dev server: a changed bank file changes the counts, so the page reloads with new ones.
    handleHotUpdate({ file, server }) {
      const mod = server.moduleGraph.getModuleById(resolved);
      if (mod && path.resolve(file).startsWith(banksRoot) && file.endsWith('.json')) {
        server.moduleGraph.invalidateModule(mod);
        server.ws.send({ type: 'full-reload' });
      }
    },
  };
}
