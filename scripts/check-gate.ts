/**
 * The two checks and what deploy asks of them.
 *
 *   npm run check:quick   lint, typecheck, both builds, and only the unit tests that touch what changed since the
 *                         last passing check (the whole unit suite when a dependency, build or test config changed).
 *                         No end-to-end tests.
 *   npm run check:full    everything: the whole unit suite and the Playwright end-to-end suite.
 *
 * The owner's rule: the end-to-end suite runs at most once a day, or when a major change might break everything.
 * Each passing run is written to a git-ignored file (RECORD_FILE) with the commit it passed on and the time, but only
 * when the tracked files are clean, so the record always names a real commit. `npm run deploy` reads the record:
 * it needs a quick pass at the commit it ships, and a full pass that is under 24 hours old with no major change
 * since. Major means a dependency, a build or test config, or shared engine code (see isMajorPath).
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

export const RECORD_FILE = '.check-record.json';
export const FULL_MAX_AGE_MS = 24 * 60 * 60 * 1000;

export interface Pass {
  commit: string;
  /** ISO time the check finished. */
  time: string;
}
export interface CheckRecord {
  quick?: Pass;
  full?: Pass;
  /** The commit a running check began at. A pass is recorded only if HEAD is still there when it ends. */
  started?: string;
}
export type CheckKind = 'quick' | 'full';

/** Runs git in the repo and returns its output; throws when git exits non-zero. */
export type Git = (args: string[]) => string;

export function gitIn(cwd: string): Git {
  return (args) => execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
}

const norm = (file: string) => file.replace(/\\/g, '/');
const isTest = (file: string) => /\.test\.[cm]?[tj]sx?$/.test(file);

/**
 * A change to a dependency, a build or test config, or the test setup. The unit suite can no longer trust "only the
 * tests that import a changed file", because these change how every test runs or builds.
 */
export function isConfigPath(file: string): boolean {
  const f = norm(file);
  return (
    /^package(-lock)?\.json$/.test(f) ||
    /^\.npmrc$/.test(f) ||
    /^tsconfig[^/]*\.json$/.test(f) ||
    /^vite\.config\.[cm]?[tj]s$/.test(f) ||
    /^eslint\.config\.[cm]?[tj]s$/.test(f) ||
    /^playwright[^/]*\.config\.[cm]?[tj]s$/.test(f) ||
    /^index\.html$/.test(f) ||
    /^\.env/.test(f) ||
    f === 'src/test-setup.ts' ||
    f === 'scripts/pwa-budget.ts' ||
    // The Vite plugin that counts each bank's questions at build time (vite.config.ts imports it).
    f === 'scripts/bank-stats.ts'
  );
}

/**
 * Shared engine code: anything under src/ outside the bank folders (unit test files excepted, they cannot break the
 * app), the bank registry files that sit directly in src/banks/ (a new bank changes the build and the home page),
 * the static files that ship, and the end-to-end tests themselves.
 */
export function isEnginePath(file: string): boolean {
  const f = norm(file);
  if (isTest(f)) return false;
  if (f.startsWith('public/') || f.startsWith('tests/')) return true;
  if (!f.startsWith('src/')) return false;
  if (!f.startsWith('src/banks/')) return true;
  const rest = f.slice('src/banks/'.length);
  // Inside a bank folder is content. Directly in src/banks/ is shared, except the test helpers.
  return !rest.includes('/') && rest !== 'shippedChecks.ts';
}

/** A change big enough that the end-to-end suite should run before shipping it. */
export const isMajorPath = (file: string): boolean => isConfigPath(file) || isEnginePath(file);

export function parseRecord(text: string): CheckRecord {
  try {
    const raw = JSON.parse(text) as Record<string, unknown>;
    const pass = (v: unknown): Pass | undefined => {
      const p = v as Partial<Pass> | null;
      return p && typeof p.commit === 'string' && /^[0-9a-f]{7,40}$/.test(p.commit) && typeof p.time === 'string' && !Number.isNaN(Date.parse(p.time))
        ? { commit: p.commit, time: p.time }
        : undefined;
    };
    const started = typeof raw.started === 'string' && /^[0-9a-f]{7,40}$/.test(raw.started) ? raw.started : undefined;
    return { quick: pass(raw.quick), full: pass(raw.full), started };
  } catch {
    return {};
  }
}

export function readRecord(cwd: string): CheckRecord {
  const file = path.join(cwd, RECORD_FILE);
  return existsSync(file) ? parseRecord(readFileSync(file, 'utf8')) : {};
}

function writeRecord(cwd: string, record: CheckRecord): void {
  writeFileSync(path.join(cwd, RECORD_FILE), `${JSON.stringify(record, null, 2)}\n`);
}

/** First step of a check: remembers the commit it starts at, so a commit made while it runs cannot take its pass. */
export function beginRun(cwd: string, git: Git = gitIn(cwd)): void {
  writeRecord(cwd, { ...readRecord(cwd), started: git(['rev-parse', 'HEAD']) });
}

/**
 * Notes that `kind` just passed at HEAD. A full pass counts as a quick pass too. Nothing is written when tracked files
 * are modified, because the pass would then not describe any commit, or when HEAD moved since beginRun. Returns what
 * happened, for the log.
 */
export function recordPass(cwd: string, kind: CheckKind, git: Git = gitIn(cwd), now: Date = new Date()): { recorded: boolean; note: string } {
  const record = readRecord(cwd);
  const head = git(['rev-parse', 'HEAD']);
  if (record.started && record.started !== head) {
    return { recorded: false, note: `HEAD moved from ${record.started.slice(0, 9)} to ${head.slice(0, 9)} while the check ran, so this ${kind} pass was not recorded` };
  }
  if (git(['status', '--porcelain', '--untracked-files=no'])) {
    return { recorded: false, note: `tracked files have uncommitted changes, so this ${kind} pass was not recorded (commit, then run it again for deploy to count it)` };
  }
  const pass: Pass = { commit: head, time: now.toISOString() };
  record.quick = pass;
  if (kind === 'full') record.full = pass;
  delete record.started;
  writeRecord(cwd, record);
  return { recorded: true, note: `recorded the ${kind} pass at ${head.slice(0, 9)}` };
}

const ok = (git: Git, args: string[]): boolean => {
  try {
    git(args);
    return true;
  } catch {
    return false;
  }
};
const isCommit = (git: Git, rev: string) => ok(git, ['cat-file', '-e', `${rev}^{commit}`]);
const isAncestor = (git: Git, older: string, newer: string) => ok(git, ['merge-base', '--is-ancestor', older, newer]);

/** Files that differ from `base`: committed since, modified, staged, or new and not ignored. Pass `to` to stop at a commit. */
export function changedSince(git: Git, base: string, to?: string): string[] {
  const lines = (out: string) => out.split('\n').map((l) => l.trim()).filter(Boolean);
  const files = new Set(lines(git(['diff', '--name-only', base, ...(to ? [to] : [])])));
  if (!to) for (const f of lines(git(['ls-files', '--others', '--exclude-standard']))) files.add(f);
  return [...files].map(norm).sort();
}

/**
 * What the unit tests of a quick check compare against: the newest passing check that is part of this history, else
 * origin/main, else nothing (then the whole suite runs).
 */
export function unitBase(record: CheckRecord, git: Git): string | null {
  const passed = [record.quick?.commit, record.full?.commit].filter((c): c is string => !!c && isCommit(git, c) && isAncestor(git, c, 'HEAD'));
  if (passed.length === 2 && passed[0] !== passed[1]) return isAncestor(git, passed[0], passed[1]) ? passed[1] : passed[0];
  if (passed.length) return passed[0];
  return isCommit(git, 'origin/main') ? 'origin/main' : null;
}

export type UnitPlan = { mode: 'all'; reason: string } | { mode: 'changed'; base: string; reason: string };

export function planUnitRun(base: string | null, changed: string[]): UnitPlan {
  if (!base) return { mode: 'all', reason: 'no earlier passing check and no origin/main to compare with' };
  const config = changed.filter(isConfigPath);
  if (config.length) return { mode: 'all', reason: `config or dependencies changed: ${config.join(', ')}` };
  return { mode: 'changed', base, reason: `${changed.length} file(s) changed since ${base.slice(0, 9)}` };
}

export interface CheckNeed {
  run: 'none' | CheckKind;
  reason: string;
}

/** What `npm run deploy` must run before it builds: the fewest checks that satisfy the owner's rule for the commit at HEAD. */
export function requiredChecks(opts: { record: CheckRecord; git: Git; now: Date }): CheckNeed {
  const { record, git, now } = opts;
  const head = git(['rev-parse', 'HEAD']);
  const full = record.full;
  let why: string | null = null;
  if (!full) why = 'no full check has passed on this machine yet';
  else if (!isCommit(git, full.commit) || !isAncestor(git, full.commit, head)) why = `the last full pass (${full.commit.slice(0, 9)}) is not part of this history`;
  else {
    const age = now.getTime() - Date.parse(full.time);
    if (age > FULL_MAX_AGE_MS) why = `the last full pass is ${Math.floor(age / 3_600_000)} hours old (the limit is 24)`;
    else {
      const major = changedSince(git, full.commit, head).filter(isMajorPath);
      if (major.length) {
        const shown = major.length > 5 ? `${major.slice(0, 5).join(', ')} and ${major.length - 5} more` : major.join(', ');
        why = `a major change came after the last full pass: ${shown}`;
      }
    }
  }
  if (why) return { run: 'full', reason: why };
  if (record.quick?.commit === head || full?.commit === head) return { run: 'none', reason: 'a check already passed at this commit and the last full pass is recent with nothing major since' };
  return { run: 'quick', reason: 'the last full pass is recent with nothing major since, so only the quick check is needed' };
}

/**
 * Runs the check deploy needs (if any) and confirms it was recorded at HEAD. `exec` runs a shell command and throws
 * when it fails. A dry run only says what it would run.
 */
export function ensureChecks(opts: { cwd: string; git?: Git; now?: Date; exec: (command: string) => void; dryRun: boolean; log: (line: string) => void }): CheckNeed {
  const git = opts.git ?? gitIn(opts.cwd);
  const now = opts.now ?? new Date();
  const need = requiredChecks({ record: readRecord(opts.cwd), git, now });
  if (need.run === 'none') {
    opts.log(`no check to run: ${need.reason}.`);
    return need;
  }
  if (opts.dryRun) {
    opts.log(`dry run: would run check:${need.run} because ${need.reason}.`);
    return need;
  }
  opts.log(`running check:${need.run} because ${need.reason}.`);
  try {
    opts.exec(`npm run check:${need.run}`);
  } catch {
    throw new Error(`check:${need.run} failed, so nothing was deployed`);
  }
  const head = git(['rev-parse', 'HEAD']);
  if (readRecord(opts.cwd)[need.run]?.commit !== head) {
    throw new Error(`check:${need.run} passed but was not recorded at ${head.slice(0, 9)} (tracked files changed while it ran?), so nothing was deployed`);
  }
  return need;
}
