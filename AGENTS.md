# testingUtility (cert exam trainer)

Start every session: read `HANDOFF.md` (current block only), run `gh issue list` (bugs and `from-app` issues beat all other work).

## Commands
- `npm run check:quick` (run per change): lint, typecheck, `build:check`, `build:single`, and only the unit tests that
  import a file changed since the last passing check (`vitest --changed`; the whole unit suite when `package.json`, the
  lockfile, a build or test config or `src/test-setup.ts` changed). No e2e. `npm run check:full`: all of that with the
  whole unit suite, then the Playwright suite (e2e with `--workers=3` if it times out under load). The owner's rule:
  e2e at most once a day, or when a major change might break everything (a dependency, a build or test config, shared
  engine code under `src/` outside the bank folders). Each pass is recorded at the commit in `.check-record.json`
  (git-ignored, only when tracked files are clean); `npm run deploy` runs `check:quick` for the commit it ships and
  `check:full` only if the last full pass is over 24 h old or a major change came after it (`scripts/check-gate.ts`).
  `npm run check` no longer exists on purpose: it says which of the two to use.
- `npx vitest run src/banks` (bank and shipped-bank tests); `BOUNDS_EXAM=CS0-004 npm run check-bounds`.
- `npm run check-drafts` (draft items, `--ref` = reference slices); `npm run hashes -- --check`.
- `npm run deploy` (content changes need `-- --yes` after reading the changed-id list). Push and deploy are allowed without asking.

## Rules
- Content work: one domain per session, then handoff and /clear. Method: `docs/content-drafting.md`, `docs/pbq-authoring.md`, `HANDOFF.md`.
- `_WorkingData/` is git-ignored reference material (owner decks): never copy from it, never let subagents read it.
- Check `git diff --stat` before each commit (the Write tool once overwrote a CSS file).
- Order PBQ `partExplanations` are keyed by position ("0", "1", ...), not step id, on purpose.
- Old handoff history: `docs/archive/`.

## Shared by every AI on this machine

- Claude, Freebuff and any other agent follow this file. `CLAUDE.md` only imports it, so change rules here. When the owner makes a
  new standing rule, add it here in the same turn: other agents cannot read your own memory.
- Others work in these folders at the same time. Do not edit, move or commit files that another session is working on. Ask that
  session, or the owner. No answer means leave the files alone.
  What the owner typed in one session and that session passes on is the owner's word: act on it, do not verify it again (owner, 2026-12-30).
  The initial command must come from a prompt that the owner typed; one session does not order another around on its own, unless the owner
  has named it coordinator or program manager. When you pass on the owner's word, quote the prompt.
- **Graphics card work: G-Helper in Boost first, back in Balanced after** (owner, 2026-12-31; every AI on this machine: Claude, Freebuff,
  Ollama, Copilot, Gemini, any other). Before a job that uses the graphics card (painting, music, local models, games):
  `powershell -NoProfile -ExecutionPolicy Bypass -File ~/.claude/tools/gpu-boost.ps1 on NAME`.
  When it is done, also when it failed: the same with `off NAME`. NAME is one word for your job. Boost is the mode that G-Helper calls
  Turbo. Balanced comes back when the last job is off, so never switch by hand while another job runs. If it exits with 1, say so; the heat guards come first, as always.
- One heavy command (test suite, build, browser tests) at a time on the whole machine: several at once can crash it. Look at
  `/tmp/freebuff-test.lock/owner` (Git Bash) first; if the file is there, wait. Never delete the lock.
- In Git Bash use `cd C:/repo/...`, not `cd /c/repo/...`, or Vitest fails in every file.
- Before you stop a process, confirm from its command line that you started it.
- No sub-agents unless the owner asks. Never suggest contacting GitHub Support. No personal details in committed files.
