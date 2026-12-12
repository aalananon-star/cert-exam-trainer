import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  FULL_MAX_AGE_MS,
  beginRun,
  RECORD_FILE,
  changedSince,
  ensureChecks,
  gitIn,
  isConfigPath,
  isEnginePath,
  isMajorPath,
  parseRecord,
  planUnitRun,
  readRecord,
  recordPass,
  requiredChecks,
  unitBase,
  type Git,
} from './check-gate';

describe('what counts as a major change', () => {
  it('dependencies and build or test configs are config changes', () => {
    for (const f of ['package.json', 'package-lock.json', 'tsconfig.json', 'tsconfig.node.json', 'vite.config.ts', 'eslint.config.js', 'playwright.config.ts', 'playwright.dev.config.ts', 'src/test-setup.ts', 'scripts/pwa-budget.ts', 'scripts/bank-stats.ts', 'index.html', '.env.production']) {
      expect(isConfigPath(f), f).toBe(true);
      expect(isMajorPath(f), f).toBe(true);
    }
    for (const f of ['src/banks/aplus2/items/1.1.json', 'src/app/App.tsx', 'docs/acronyms.md', 'HANDOFF.md', 'scripts/deploy.ts']) expect(isConfigPath(f), f).toBe(false);
  });

  it('shared engine code under src/ outside the bank folders is major, and its unit tests are not', () => {
    for (const f of ['src/domain/pbq.ts', 'src/ui/exam/exam.css', 'src/acronyms/masterData.ts', 'src/tips/list.ts', 'public/icon.svg', 'tests/e2e/bounds.spec.ts']) {
      expect(isEnginePath(f), f).toBe(true);
      expect(isMajorPath(f), f).toBe(true);
    }
    for (const f of ['src/domain/pbq.test.ts', 'src/ui/exam/pbq/pbq.test.tsx']) expect(isMajorPath(f), f).toBe(false);
  });

  it('bank content is not major, but the registry files in src/banks/ are', () => {
    for (const f of ['src/banks/aplus2/items/1.1.json', 'src/banks/aplus2/lessons/1.1.json', 'src/banks/sot001/meta.ts', 'src/banks/sot001/bank.test.ts']) expect(isMajorPath(f), f).toBe(false);
    for (const f of ['src/banks/paths.ts', 'src/banks/metas.ts', 'src/banks/registry.ts', 'src/banks/sources.ts', 'src/banks/stats.ts']) expect(isMajorPath(f), f).toBe(true);
    expect(isMajorPath('src/banks/shippedChecks.ts')).toBe(false);
    expect(isMajorPath('src/banks/registration.test.ts')).toBe(false);
  });

  it('docs, the other scripts and the relay are not major', () => {
    for (const f of ['CLAUDE.md', 'docs/pbq-authoring.md', 'scripts/deploy.ts', 'scripts/hashes-lib.ts', 'relay/src/index.ts']) expect(isMajorPath(f), f).toBe(false);
  });

  it('accepts Windows separators', () => {
    expect(isMajorPath('src\\domain\\pbq.ts')).toBe(true);
    expect(isMajorPath('src\\banks\\aplus2\\items\\1.1.json')).toBe(false);
  });
});

describe('parseRecord', () => {
  const pass = { commit: 'a'.repeat(40), time: '2026-12-12T08:00:00.000Z' };
  it('reads both passes', () => expect(parseRecord(JSON.stringify({ quick: pass, full: pass }))).toEqual({ quick: pass, full: pass }));
  it('drops malformed passes and survives bad json', () => {
    expect(parseRecord('{ not json')).toEqual({});
    expect(parseRecord(JSON.stringify({ quick: { commit: 'xyz', time: pass.time }, full: { commit: pass.commit, time: 'yesterday' } }))).toEqual({ quick: undefined, full: undefined });
  });
});

describe('planUnitRun', () => {
  it('runs only the related tests when nothing but source changed', () => {
    expect(planUnitRun('abc1234', ['src/domain/pbq.ts', 'src/banks/sot001/items/1.1.json']).mode).toBe('changed');
  });
  it('runs the whole suite when a config, a dependency or the test setup changed', () => {
    for (const f of ['package.json', 'package-lock.json', 'vite.config.ts', 'src/test-setup.ts']) {
      const plan = planUnitRun('abc1234', ['src/domain/pbq.ts', f]);
      expect(plan.mode, f).toBe('all');
      expect(plan.reason).toContain(f);
    }
  });
  it('runs the whole suite when there is nothing to compare with', () => expect(planUnitRun(null, []).mode).toBe('all'));
});

// The rest use a real repository, so ancestry and diffs are git's own. Making one takes a second on a loaded machine.
vi.setConfig({ testTimeout: 30_000, hookTimeout: 30_000 });
let dir: string;
let git: Git;
const commit = (files: Record<string, string>, message = 'change'): string => {
  for (const [f, text] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(dir, f)), { recursive: true });
    writeFileSync(path.join(dir, f), text);
  }
  git(['add', '-A']);
  git(['commit', '-q', '-m', message]);
  return git(['rev-parse', 'HEAD']);
};
const T0 = new Date('2026-12-12T08:00:00.000Z');
const hoursLater = (h: number) => new Date(T0.getTime() + h * 3_600_000);
const fullPass = (at: string, time = T0) => writeFileSync(path.join(dir, RECORD_FILE), JSON.stringify({ quick: { commit: at, time: time.toISOString() }, full: { commit: at, time: time.toISOString() } }));

beforeEach(() => {
  dir = mkdtempSync(path.join(tmpdir(), 'check-gate-'));
  git = gitIn(dir);
  git(['init', '-q', '-b', 'main']);
  git(['config', 'user.email', 't@example.com']);
  git(['config', 'user.name', 'Test']);
  git(['config', 'commit.gpgsign', 'false']);
  commit({ '.gitignore': `${RECORD_FILE}\n`, 'package.json': '{}', 'src/app.ts': 'v1', 'src/banks/x/items/1.json': '[]' }, 'init');
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

describe('changedSince', () => {
  it('lists committed, modified and new files, once each', () => {
    const base = git(['rev-parse', 'HEAD']);
    commit({ 'src/a.ts': 'a' });
    writeFileSync(path.join(dir, 'src/app.ts'), 'edited');
    writeFileSync(path.join(dir, 'new.txt'), 'new');
    expect(changedSince(git, base)).toEqual(['new.txt', 'src/a.ts', 'src/app.ts']);
  });
  it('stops at a commit when given one, and ignores the working tree then', () => {
    const base = git(['rev-parse', 'HEAD']);
    const head = commit({ 'src/a.ts': 'a' });
    writeFileSync(path.join(dir, 'src/app.ts'), 'edited');
    expect(changedSince(git, base, head)).toEqual(['src/a.ts']);
  });
});

describe('recordPass', () => {
  it('records a quick pass at HEAD, and a full pass counts as quick too', () => {
    const head = git(['rev-parse', 'HEAD']);
    expect(recordPass(dir, 'quick', git, T0).recorded).toBe(true);
    expect(readRecord(dir)).toEqual({ quick: { commit: head, time: T0.toISOString() }, full: undefined });
    expect(recordPass(dir, 'full', git, hoursLater(1)).recorded).toBe(true);
    const r = readRecord(dir);
    expect(r.full).toEqual({ commit: head, time: hoursLater(1).toISOString() });
    expect(r.quick).toEqual(r.full);
  });

  it('keeps the full pass when a later quick pass is recorded', () => {
    recordPass(dir, 'full', git, T0);
    const first = git(['rev-parse', 'HEAD']);
    const second = commit({ 'src/a.ts': 'a' });
    recordPass(dir, 'quick', git, hoursLater(2));
    expect(readRecord(dir).full?.commit).toBe(first);
    expect(readRecord(dir).quick?.commit).toBe(second);
  });

  it('writes nothing when tracked files are modified, but ignores untracked ones', () => {
    writeFileSync(path.join(dir, 'untracked.txt'), 'x');
    expect(recordPass(dir, 'quick', git, T0).recorded).toBe(true);
    rmSync(path.join(dir, RECORD_FILE));
    writeFileSync(path.join(dir, 'src/app.ts'), 'edited');
    const r = recordPass(dir, 'full', git, T0);
    expect(r.recorded).toBe(false);
    expect(r.note).toContain('not recorded');
    expect(existsSync(path.join(dir, RECORD_FILE))).toBe(false);
  });

  it('refuses a pass when HEAD moved since the check began, and takes it when it did not', () => {
    const start = git(['rev-parse', 'HEAD']);
    beginRun(dir, git);
    expect(readRecord(dir).started).toBe(start);
    commit({ 'src/a.ts': 'a' });
    const r = recordPass(dir, 'full', git, T0);
    expect(r.recorded).toBe(false);
    expect(r.note).toContain('HEAD moved');
    expect(readRecord(dir).full).toBeUndefined();
    beginRun(dir, git);
    expect(recordPass(dir, 'full', git, T0).recorded).toBe(true);
    expect(readRecord(dir).started).toBeUndefined();
  });

  it('keeps the record out of git', () => {
    recordPass(dir, 'quick', git, T0);
    expect(git(['status', '--porcelain'])).toBe('');
  });
});

describe('unitBase', () => {
  it('is the newest passing commit that is part of this history', () => {
    const a = git(['rev-parse', 'HEAD']);
    const b = commit({ 'src/a.ts': 'a' });
    writeFileSync(path.join(dir, RECORD_FILE), JSON.stringify({ quick: { commit: b, time: T0.toISOString() }, full: { commit: a, time: T0.toISOString() } }));
    expect(unitBase(readRecord(dir), git)).toBe(b);
    writeFileSync(path.join(dir, RECORD_FILE), JSON.stringify({ quick: { commit: a, time: T0.toISOString() }, full: { commit: b, time: T0.toISOString() } }));
    expect(unitBase(readRecord(dir), git)).toBe(b);
  });

  it('skips a pass from another history and falls back to origin/main, then to nothing', () => {
    const foreign = 'f'.repeat(40);
    writeFileSync(path.join(dir, RECORD_FILE), JSON.stringify({ full: { commit: foreign, time: T0.toISOString() } }));
    expect(unitBase(readRecord(dir), git)).toBeNull();
    git(['update-ref', 'refs/remotes/origin/main', 'HEAD']);
    expect(unitBase(readRecord(dir), git)).toBe('origin/main');
  });
});

describe('requiredChecks (what deploy must run)', () => {
  const need = (now: Date) => requiredChecks({ record: readRecord(dir), git, now });

  it('needs the full check when none ever passed', () => {
    const n = need(T0);
    expect(n.run).toBe('full');
    expect(n.reason).toContain('no full check');
  });

  it('needs nothing at the commit that just passed the full check', () => {
    fullPass(git(['rev-parse', 'HEAD']));
    expect(need(hoursLater(1)).run).toBe('none');
  });

  it('needs only the quick check after content changes within a day of a full pass', () => {
    fullPass(git(['rev-parse', 'HEAD']));
    commit({ 'src/banks/x/items/1.json': '[1]', 'docs/note.md': 'text', 'src/domain/pbq.test.ts': 'test' });
    const n = need(hoursLater(23));
    expect(n.run).toBe('quick');
  });

  it('needs nothing when a quick check passed at HEAD and the full pass is recent', () => {
    const full = git(['rev-parse', 'HEAD']);
    const head = commit({ 'src/banks/x/items/1.json': '[1]' });
    writeFileSync(path.join(dir, RECORD_FILE), JSON.stringify({ quick: { commit: head, time: hoursLater(1).toISOString() }, full: { commit: full, time: T0.toISOString() } }));
    expect(need(hoursLater(2)).run).toBe('none');
  });

  it('needs the full check when the last one is older than 24 hours', () => {
    fullPass(git(['rev-parse', 'HEAD']));
    const n = need(new Date(T0.getTime() + FULL_MAX_AGE_MS + 60_000));
    expect(n.run).toBe('full');
    expect(n.reason).toContain('24');
    expect(need(new Date(T0.getTime() + FULL_MAX_AGE_MS)).run).toBe('none');
  });

  it('needs the full check after a dependency, config or engine change, naming the file', () => {
    for (const [file, text] of [['package.json', '{"v":2}'], ['src/domain/pbq.ts', 'engine'], ['vite.config.ts', 'cfg']] as const) {
      const before = git(['rev-parse', 'HEAD']);
      fullPass(before);
      commit({ [file]: text });
      const n = need(hoursLater(1));
      expect(n.run, file).toBe('full');
      expect(n.reason, file).toContain(file);
    }
  });

  it('ignores a major change that was undone again, since the files no longer differ', () => {
    const before = git(['rev-parse', 'HEAD']);
    fullPass(before);
    commit({ 'src/domain/pbq.ts': 'engine' });
    git(['revert', '--no-edit', 'HEAD']);
    expect(need(hoursLater(1)).run).toBe('quick');
  });

  it('needs the full check when the recorded pass is from another history', () => {
    fullPass('e'.repeat(40));
    const n = need(hoursLater(1));
    expect(n.run).toBe('full');
    expect(n.reason).toContain('not part of this history');
  });
});

describe('ensureChecks', () => {
  const run = (over: Partial<Parameters<typeof ensureChecks>[0]> = {}) => {
    const commands: string[] = [];
    const log: string[] = [];
    const exec = over.exec ?? ((c: string) => {
      commands.push(c);
      // What the real check does when it passes: note the pass.
      recordPass(dir, c.endsWith('full') ? 'full' : 'quick', git, hoursLater(1));
    });
    const result = ensureChecks({ cwd: dir, git, now: hoursLater(1), dryRun: false, log: (l) => log.push(l), exec, ...over });
    return { result, commands, log };
  };

  it('runs the full check when none has passed, and sees it recorded', () => {
    const { result, commands } = run();
    expect(commands).toEqual(['npm run check:full']);
    expect(result.run).toBe('full');
  });

  it('runs only the quick check after a content change, and nothing when it already passed at HEAD', () => {
    recordPass(dir, 'full', git, T0);
    commit({ 'src/banks/x/items/1.json': '[1]' });
    expect(run().commands).toEqual(['npm run check:quick']);
    expect(run().commands).toEqual([]);
  });

  it('does not run anything in a dry run, but says what it would run', () => {
    const { commands, log } = run({ dryRun: true });
    expect(commands).toEqual([]);
    expect(log.join(' ')).toContain('would run check:full');
  });

  it('refuses to go on when the check fails', () => {
    expect(() => run({ exec: () => { throw new Error('exit 1'); } })).toThrow(/check:full failed/);
  });

  it('refuses to go on when the pass was not recorded at HEAD', () => {
    expect(() => run({ exec: () => undefined })).toThrow(/not recorded/);
  });
});

describe('git-ignored record', () => {
  it('RECORD_FILE is listed in the repo .gitignore', () => {
    expect(readFileSync('.gitignore', 'utf8').split(/\r?\n/)).toContain(RECORD_FILE);
  });
});
