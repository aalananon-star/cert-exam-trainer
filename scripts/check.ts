/**
 * Steps of `npm run check:quick` and `npm run check:full` that need more than a command line (see check-gate.ts).
 *
 *   vite-node scripts/check.ts -- begin          first step: remember the commit the check starts at
 *   vite-node scripts/check.ts -- unit           the unit tests of a quick check: only those related to what changed
 *                                                since the last passing check, or all of them when a config changed
 *   vite-node scripts/check.ts -- record quick   note that the quick check passed at HEAD
 *   vite-node scripts/check.ts -- record full    note that the full check passed at HEAD (counts as a quick pass too)
 *   vite-node scripts/check.ts -- moved          what the old `npm run check` now says
 */
import { execSync } from 'node:child_process';
import { beginRun, changedSince, gitIn, planUnitRun, readRecord, recordPass, unitBase } from './check-gate';

const args = process.argv.slice(2).filter((a) => a !== '--');
const cwd = process.cwd();
// Unit tests that look at the built output (src/content/pwa-build.test.ts) need CHECK=1 to fail when it is missing.
const env = { ...process.env, CHECK: '1' };
const run = (command: string) => execSync(command, { cwd, env, stdio: 'inherit' });

try {
  if (args[0] === 'unit') {
    const git = gitIn(cwd);
    const base = unitBase(readRecord(cwd), git);
    const plan = planUnitRun(base, base ? changedSince(git, base) : []);
    console.log(`check:quick unit tests: ${plan.mode === 'all' ? 'the whole suite' : 'only tests related to changed files'} (${plan.reason})`);
    if (plan.mode === 'all') run('npx vitest run');
    else {
      run(`npx vitest run --changed ${plan.base} --passWithNoTests`);
      // The size budget of the built bundles has no source file to follow, so it always runs.
      run('npx vitest run src/content/pwa-build.test.ts');
    }
  } else if (args[0] === 'begin') {
    beginRun(cwd);
  } else if (args[0] === 'record' && (args[1] === 'quick' || args[1] === 'full')) {
    const r = recordPass(cwd, args[1]);
    console.log(`check:${args[1]}: ${r.note}`);
  } else if (args[0] === 'moved') {
    console.error('npm run check was split in two: use `npm run check:quick` (everything but the end-to-end suite, run per change) or `npm run check:full` (adds the end-to-end suite, at most once a day or after a major change).');
    process.exit(1);
  } else {
    console.error(`check: unknown step ${args.join(' ')}`);
    process.exit(1);
  }
} catch (e) {
  // The failing command has already printed its own report.
  console.error(`check: ${(e as Error).message.split('\n')[0]}`);
  process.exit(1);
}
