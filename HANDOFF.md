# NEXT (2026-12-12): deployed; nothing is open in this repo

**Deployed 2026-12-12** from `6e8ef11`: hashes release `86d749a37768` on `Security`, gh-pages `bc86f1a`. The live site
served the same `index.html` and 19 assets as the build, with no page errors; A+ Core 2 shows 968 questions (108 lessons
added). Before it, the 108 A+ lessons had a second full read against their linked questions (`6e8ef11`: small fixes in
13 files, one example that contradicted its question in 2.4, and broken "16-gigabyte of" wording in 1.10 and 3.3).
Both reads were by the same model, with no independent reviewer and no outside source. `main` is **not pushed** to origin
(deploy does not push it). The sections below that say "not deployed" are history.

# (earlier) 2026-12-12, evening: leftovers 1 to 9 are done; ask the owner what is next

**Done** (on `main`, not pushed, not deployed). `check:full` passed at `7a622b812`: 142 unit files, 1541 tests; 143
Playwright tests, including the bounds checks of every exam at 360 and 1280 px.

- Item 5, `b86e36e`: six items that mixed an acronym with its expansion now use one form. The sweep covers only mixed
  cases of official terms.
- Item 6, `cad7642`: Security+ 2.1, 5.4 and 5.5 checked against the V8 text; two lessons adjusted, no item changed.
- Item 7: A+ blind review parts 2 to 9, fixes in `d065ab3`, `0858e4f`, `0d86a0e`, `0b0fa0e`; the two questions that
  repeated the FAT32 limit were rewritten in `5cf3e57`.
- Item 8: 108 A+ lessons (`4ac834f`, `a78eec9`, `9550a63`, `7a622b8`), and `perObjective: 3, count: 108` is on.
  The A+ bank may now be deployed, when the owner says so.

**Weak spots, for the owner to judge:** the blind review and the lessons were done by one model in one session, with no
independent reviewer. The lessons passed the structure, checkId, acronym and bounds tests, and a word-overlap check for
examples that restate a linked question, but had no second full read and no check against outside sources.

**Open items closed (2026-12-12, later):** `ds2-3-3-mcq-022` now compares `lower(last_name)`; all 60 DataSys+ lessons had
a second full read (small fixes in 1.3, 2.3, 4.2 and 6.3); the three worktrees are removed (their branches stay, and the
A+ drafts are in `content-drafts/aplus-finish/`). Nothing is open except the weak spots above.

**Tools** (git-ignored, `content-drafts/lessons/aplus2/`): `tool.mts keys|acr|check`, `overlap.cjs`. The lesson JSON is
the source of truth: `drop.cjs` edited the linked checks after `build.cjs`, so do not rebuild from the `src-*.cjs` files.

# (earlier) 2026-12-12: leftovers 1 to 4

**Done this session** (on `main`, not pushed, not deployed):
- Item 1, `d1d8e62`: the nine diagrams pass the field-to-box rule.
- Item 2, `0ec4cf7`: A+ 1.6 and 1.7 hotspots and the 2.4 data chart fit. `BOUNDS_EXAM=220-1202` 8 passed;
  `BOUNDS_EXAM=SOT-001` 8 passed (the suspected SOT labels were fine).
- Item 3, `a2f61fb`: DataSys+ lessons corrected, lessons only; `npx vitest run src/banks/datasys` 27 passed. Not done:
  a second full read of the lessons against their checks after the edits. One question flaw seen and left alone:
  `ds2-3-3-mcq-022` compares `upper(last_name) = 'smith'`, which can match nothing.
- Item 4: multi-answer keys rebalanced and all four `multiBias` exceptions removed; `check:quick` 1540 passed. A+ still
  has its own `multiBias`. The changed items will show in the deploy changed-id list.

**Left:** items 5, 6, 7, 8 and 9 of the list below. The rules below still apply. Tools from this session are in
`content-drafts/leftovers/` (`ld.cjs <bank> <objective>` shows lessons with their checks, `le.cjs` edits lessons and
keeps their formatting, `long.cjs` measures the multi-answer tells). Keep the three worktrees until item 8 is done
(the A+ review files live only in `C:/repo/testingUtility-aplus/content-drafts/`).

# (the list, written before this session) leftovers on the exams already in the app

**Owner's rules for this work:** no sub-agents at all; work natively in one session, and when context fills write this
section and start a fresh session. Every test or build goes through
`bash C:/repo/salvage-rights/.superpowers/e2e-gate.sh heavy -- <cmd>` (one heavy job at a time; the machine may have bad
RAM). Use `npm run check:quick`; run `check:full` and Playwright once at the end. Only the exams already in the app: no
new exams. Commit on `main` with the configured identity, ending messages with the session's `Co-Authored-By: Claude …`
line. Do not push or deploy without asking. When the list is done, report to the owner and ask what is next.

**State:** `main` (local, not pushed) now merges the three branches below (`9c75579` lazy-banks, `93b1eb0` content-gaps,
`2732556` aplus-finish); their sections follow and hold the detail. The worktrees `C:/repo/testingUtility-lazy`,
`-content` and `-aplus` can be removed once the work below is done (their branches are merged; drafting tools were copied
to `content-drafts/` here: `content-gaps-tools/` and `aplus-finish/`).

**`check:quick` on the merged main: 3 failures, one cause.** The strict diagram rule from lazy-banks (every field's number
on exactly one box, named box = numbered box) catches 9 diagrams written on the other branches before the rule existed:
`a2-2-5-diagram-001`, `a2-3-4-diagram-001`, `a2-4-1-diagram-001`, `a2-4-2-diagram-001`, `a2-4-3-diagram-001`,
`so1-3-3-diagram-001`, `so1-4-5-diagram-001`, `so1-4-5-diagram-002`, `so1-5-2-diagram-001` (tests: `diagrams.test.ts`
and the two banks' "ties every diagram field" check). Fix the anchors the way lazy-banks fixed its nine (see its section).

**Leftovers, in this order:**

1. The 9 diagram anchors above; then `check:quick` green.
2. Two 220-1202 bounds failures from lazy-banks' Playwright run (`1.7.json` labels "Advanced network settings" and
   "Personalization" overflow): confirm with `BOUNDS_EXAM=220-1202 npm run check-bounds`, widen the boxes. Also run
   `BOUNDS_EXAM=SOT-001` (new hotspot labels and the `lsblk` output in `so1-4-3-terminal-001` are suspects).
3. DataSys+ lessons (content-gaps section, "Left" 1): the full list of lesson errors by id.
4. Multi-answer key bias in AutoOps+, DataSys+, SOT-001, Security+ (content-gaps "Left" 2), then drop `multiBias`.
5. Spelled-out acronym sweep (content-gaps "Left" 3).
6. Security+ objectives 2.1, 5.4, 5.5 against the V8 text (content-gaps "Left" 4).
7. A+ blind review parts 2 to 9 (aplus-finish section), including the FAT32 4 GB repeats (`a2-1-1-mcq-005/-006/-020`).
8. A+ 108 lessons (3 per objective), then switch on `perObjective: 3, count: 108` in its `describeShippedLessons`.
9. `check:full` once (major change: lazy loading), all bounds checks, then report. Deploy only when the owner says.

# lazy-banks branch (2026-12-12): lazy loading, questions factory and diagram links are DONE; merge is left

Branch `lazy-banks` is two commits ahead of `main` (`258e7a7`), in the worktree `C:/repo/testingUtility-lazy`
(`npm install` done there). Not pushed, not merged, not deployed. Details are in the State block below ("Banks load on demand", "Diagrams").

**Done**
1. Real lazy loading of banks (commit `b6b6748`): async bank API, one `bank-<dir>` chunk of items and one `lessons-<dir>`
   chunk per bank, loading and retry states, a build-time count manifest (`virtual:bank-stats`) for the home cards, the
   service worker still precaches every chunk (offline use of an unopened exam; reasons in the State block). Start-up
   download 8,092,496 B (2,016,162 B gzip) -> 769,846 B (227,124 B gzip).
2. Questions factory `src/banks/sources.ts`; fixtures only when `VITE_BANK=fixture`; `pwa-build.test.ts` finds no fixture text in `dist` or `dist-single`.
3. Diagram label-to-box links (commit `4672bea`): `fieldBox` rule plus the strict test for all 76 diagrams; 9 items needed
   anchor or text changes (autoops 1.1, 1.4, 2.1, 2.4; cysa 1.5; dataplus 1.1, 1.3; secai 4.1, 4.3). They will show in the deploy changed-id list.
4. The untracked `scripts/test-lock.sh` on `main` was deleted (nothing referenced it but two notes in the docs).
5. Checks, all through the gate: lint, `tsc`, `build:check`, `build:single`, `build:e2e`, the full unit suite (all green),
   and the full Playwright suite: 141 passed, 2 failed (see item 1 below).

**Left, in this order**
1. The two failing Playwright tests are `bounds.spec.ts` for `220-1202` (A+ Core 2): the diagram labels "Advanced network
   settings" and "Personalization" (`src/banks/aplus2/items/1.7.json`, items 370 and 392) overflow their boxes. No A+ item
   or box-label code changed on this branch, and the A+ bounds check was never run before (A+ plan Task 6), so I believe
   it is not a regression. Confirm on `main`: `BOUNDS_EXAM=220-1202 npm run check-bounds` (gated), then widen those two boxes (see `docs/pbq-authoring.md`).
2. Owner review of the branch, then merge into `main` (`git -C C:/repo/testingUtility merge lazy-banks`), rebuild, and run
   `npm run check:full` on the merged result, since the loading change is major. Deploy only when asked.
3. Optional: the primer topics (242 KB of source) sit in the main bundle and could load on demand like the banks; the
   271-entry file table in the main JS (about 24 KB) could be trimmed by globbing one file per bank.

**Resume:** `cd C:/repo/testingUtility-lazy`, `git log --oneline main..lazy-banks`, read the State block below, run anything
heavy as `bash C:/repo/salvage-rights/.superpowers/e2e-gate.sh heavy -- <cmd>` (Playwright: `e2e-gate.sh e2e <name> --workers=4`, one at a time). Builds in `dist`, `dist-single` and `dist-e2e` are from this branch.

# content-gaps branch (2026-12-12): content gaps the audit fix left, part done, resume here

Branch `content-gaps`, worktree `C:/repo/testingUtility-content` (from `main` at 258e7a7, `npm install` done; not pushed, not
deployed, not merged). Owner's rules for the run: no sub-agents (nine were used, all finished; none is running), every
test or build through `bash C:/repo/salvage-rights/.superpowers/e2e-gate.sh heavy -- <cmd>`, `npm run check:quick` only, no
Playwright, `aplus2` untouched. Commits end with `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`.

**Done (3 commits; `check:quick` passed at e0146bf: lint, tsc, both builds, 138 files, 1503 tests):**
- Task 5, `0b1740c`: 12 explanations no longer cite option letters or positions (the 3 named: `cy1-1-1-mcq-009`,
  `cy1-2-3-mcq-020`, `da2-2-2-mcq-021`; 9 more: `at1-1-1-mcq-026`, `at1-2-1-mcq-007`, `at1-4-2-mcq-024`,
  `cs4-1-3-mcq-019`, `cs4-2-3-mcq-021`, `cs4-3-3-mcq-024`, `cy1-4-1-mcq-005`, `cy1-4-1-mcq-025`, and the part text of
  `cy1-4-3-config-001`). A sweep of every bank but `aplus2` for letters and "first/second option" finds no others.
- Tasks 2 and 3, `e0146bf`: SOT-001 is 843 items (693 MCQ + 150 PBQ) and 96 lessons. 26 new PBQs bring every template to
  10 (terminal 10, diagram 10, hotspot 10; the three exceptions are gone). 11 MCQs and 3 lessons cover IEC 62443 (zones,
  conduits, security levels), NIST SP 800-82 and the Purdue model (2.3, 4.5, 4.1). The "exactly 26 per objective" test
  became "26 plus `EXTRA_ITEMS`" (exact per objective and in total; nothing loosened); `describeShippedLessons` has
  `extraPerObjective`. Plan doc and `docs/sources/SOT-001.md` updated. Community acronyms added for SOT-001: IACS, SL,
  SP, CN, GMT, ID, PID, UTC. The new items had no blind review (no agents allowed): the facts were read through by hand
  (IEC 62443 parts, security levels target/capability/achieved, SP 800-82 as OT guidance with an overlay, Purdue
  levels 0 to 5 with the IDMZ at 3.5). The terminal commands (`nft`, `tshark`, `cryptsetup`, `mokutil`) were not run.
  **Not run: `BOUNDS_EXAM=SOT-001 npm run check-bounds`** (Playwright, owner's rule); the new hotspot labels (44 to 45
  characters) and the box-drawing `lsblk` output in `so1-4-3-terminal-001` are the likeliest to fail it.
- Task 7, fetched: the Security+ V8 objectives PDF downloads from comptia.org without a sign-up
  (`https://lecbyo.files.cmp.optimizely.com/download/77f3bd3223ac11f180820e495f189928`, "Document Version 2.0", 2025). It is
  NOT committed: `docs/sources` keeps notes only because CompTIA prohibits redistribution (the owner's wording said
  "save it in docs/sources the way the other objectives are kept"; that is the note, which `docs/sources/SY0-801.md` now
  updates). Text is at `content-drafts/content-gaps-tools/pdf-text/SY0-801-objectives-v2.0.txt` (git-ignored, main
  checkout); the SecOT+ one is beside it. A second copy of the V8 PDF is in `_WorkingData/SecPlus/` (not read).

**Left, in this order:**
1. **Task 4, DataSys+ lessons (60).** Three read-only reviewers found problems in nearly every lesson; nothing is applied
   yet. Fix the LESSON, never the question (swap a check id for another approved MCQ of the objective when the lesson
   cannot teach it). Kinds, worst first: (a) example or rule wrong or contradicting its table or a check: `ds3-1-3-when-work-
   cannot-finish` (intro 05:00 vs table 03:00), `ds2-1-deploy-test-validate` (step 2 says the regression test proves the
   data kept while the table shows nulls), `ds2-1-service-levels` (an average used as a per-incident target),
   `ds2-2-schema-logical-physical` (logical vs physical types, `book_author` row), `ds1-3-shell-text-and-exit-status`
   (`for db in $DBS` fix: array expanded quoted), `ds1-3-where-the-code-runs` (client-side wording, procedure vs
   constraint), `ds5-2-testing-and-keeping-the-plan-current` (nine hours vs 6 h 05 table), `ds5-1-physical-logical-snapshot-
   and-point-in-time` (stop time 14:04, not 14:00), `ds5-2-dr-sites-and-standby-modes` (log shipping: data loss is what never
   shipped), `ds4-1-three-states-of-data` and `ds4-1-few-rights-and-a-clean-end` (control that does not fix the finding),
   `ds4-3-certificates-and-clocks` (a bad certificate fails the connection, it does not stop the service),
   `ds3-3-2-indexes-the-optimizer-can-use` (`upper()` vs lower-case literal), `ds3-3-3-what-a-session-can-see` (MySQL default
   is repeatable read), `ds6-2-schema-drift-and-bad-values` (an added column cannot raise a key error), `ds6-2-bytes-and-
   file-integrity` (cut transfer changes size), `ds5-3-ha-aims-and-single-points-of-failure` (step 3 adds no second
   database server), `ds1-2-joins-and-set-operations` (`SUM` ignores nulls), `ds2-3-name-to-session` (test 4 follows an
   auth failure), `ds1-2-statements-by-family` (DDL commit is engine-dependent), `ds1-4-measure-then-prove-the-change`
   (121 statements for 40 rows vs the 1+N pattern), `ds1-4-indexes-and-the-shape-of-a-filter` (caption, plan-cache claim);
   (b) a linked check whose key the lesson never teaches (add one sentence or swap the check): `ds1-1-data-types-and-what-they-
   promise` (structured/unstructured; swap mcq-009 to -019, -017 to -008), `ds2-2-workload-and-consistency` (OLTP/OLAP),
   `ds1-1-choosing-a-database-type` (mcq-022), `ds2-1-requirements-capacity` (gap analysis), `ds2-3-spread-load` (mcq-028),
   `ds1-3-interpreter-paths-and-secrets` (mcq-021), `ds4-1-hide-or-break-the-link` (generalizing), `ds5-1-operating-and-
   proving-backups` (compression trade-off), `ds3-3-1-normal-forms` (fixed historical snapshot), `ds4-2-classify-before-you-
   handle` (swap mcq-024 to -015), `ds3-2-1-patch-with-a-way-back` (staged rollout), `ds4-4-patch-and-prove` (allow-listing;
   swap mcq-020 to -015), `ds6-1-shape-before-load` (rule 1 states the ELT case; swap mcq-012 to -014), `ds1-4-round-trips-
   and-query-per-row`, `ds5-3-replication-sync-async-and-lag`; (c) the example repeats a linked check's scenario or numbers
   (breaks the docs rule "not a question that restates the lesson's own example"), in about 35 lessons: change the
   scenario and numbers in the lesson example, not in the check. Re-run reviewers or read each lesson against its checks
   once more after the fixes; run `npx vitest run src/banks/datasys` via the gate.
2. **Task 1, multi-answer key bias (not started beyond measuring).** Today (position share = most common authored
   position of a key; longest = key is the strictly longest option; tests want both at most 0.6): AutoOps+ 91 multis,
   position 0.73, longest 0.44 (only the position exception); DataSys+ 80, 0.81 / 0.65; SOT-001 127, 0.79 / 0.73;
   Security+ 108, 0.86 / 0.68. Answer counts are 2 keys in 80 to 96 percent (SOT 122 of 127); the tests do not measure
   counts, so only change them where a real third true option exists. Plan: a seeded shuffle of every multi item's options
   in those four banks (re-letter ids a to f in the new order, remap `answer.correct`; skip an item whose options refer to
   each other), aiming at 0.40 to 0.50 per position; then lengthen the longest distractor (or tighten the key) in the
   items where the key is the longest, until the longest tell is at most 0.55 (about 23 SOT, 8 DS, 14 SY8 items); then
   delete `multiBias` from the four `bank.test.ts` files (the test also fails if a stale exception stays). Check
   explanations that point at a position first (task 5 removed them from every bank but `aplus2`). Tooling that keeps each
   item's own formatting (three styles in SOT files): `content-drafts/content-gaps-tools/itemfile.cjs` and `lib.cjs`
   (`applyEdits`), `stats.cjs` prints the measures; a git diff must show only the changed items.
3. **Task 6, spelled-out acronym sweep** (one-off, no test): for each non-A+ bank list stems and options that spell out a
   term the table `src/acronyms/masterData.ts` holds where the exam's own wording is the acronym (official terms), and the
   reverse; fix real cases only (a stem that mixes the two for one idea). Not started.
4. **Task 7, verify Security+ objectives 2.1, 5.4 and 5.5** items (`sy8-2-1-*`, `sy8-5-4-*`, `sy8-5-5-*`, 30 each, plus
   their lessons) against `pdf-text/SY0-801-objectives-v2.0.txt`; the topic lists are summarized in `docs/sources/
   SY0-801.md`. Fix items outside the printed scope or wrong; note any wording that moved from the 2026-12-11 read.
5. Finish: `npm run check:quick` through the gate, a short report per task (counts, tests, what could not be done), and
   leave the merge to the owner (`git -C C:/repo/testingUtility merge content-gaps`); the live bank changes will show in the
   deploy changed-id list (SOT additions are new ids; the option shuffle of task 1 changes live items).

How to resume: `cd C:/repo/testingUtility-content && git log --oneline main..content-gaps`, then work down the list above.

# aplus-finish branch (A+ Core 2 finishing work, 2026-12-12): read this first for A+

Worktree `C:/repo/testingUtility-aplus`, branch `aplus-finish` (from main `258e7a7`). Not pushed, not deployed, not merged.
Rules from the owner for this work: no sub-agents (from the second half of this session on); one heavy job at a time, and
every npm test, build or tsc run goes through `bash C:/repo/salvage-rights/.superpowers/e2e-gate.sh heavy -- npm run check:quick`
(no Playwright); small commits, each ending `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`; do not push or deploy.
The A+ bank must not be deployed until its 108 lessons exist. This section sits on the branch copy of HANDOFF.md (the
worktree), not main's working tree; it comes to main when the branch is merged.

**Done** (all committed on the branch; last gated `check:quick` passed after the Task 3 commit, see `git log`)
- **Task 1, near-duplicate sweep.** Stem sweep at 0.35 now reports 0 pairs (it found 8, all generic PBQ stems; 9 stems
  reworded). A wider same-objective sweep over stems, options and keys (`content-drafts/dupes/aplus2-sweep.ts`) found 23
  multiple-choice items repeating another item's fact; each was rewritten to a new fact with the same id, type and key letters.
  Another 31 same-objective PBQ siblings (a match or buckets item repeating a config item) went in Task 3. The sweeps are
  word-based and missed fact-level repeats such as `a2-1-1-mcq-005`, `-006` and `-020` (FAT32 4 GB limit three times): the
  blind review has to catch those.
- **Task 3, PBQ shortfalls.** 35 PBQs written, one for every objective except 2.6: terminal 8 (1.2, 1.5, 1.7, 1.9, 2.2, 3.1,
  4.8, 4.9), data 10, diagram 10, hotspot 7 (map in `docs/content-drafting.md`, "220-1202 PBQ plan"). In domains 1, 2 and 4 each
  replaced one match, buckets or config PBQ of the same objective (31 replaced); domain 3 gained its PBQ plus 7 MCQs per
  objective (28), so 3.1 to 3.4 hold 29 MCQs and 5 PBQs. The exceptions in `bank.test.ts` are gone:
  `describeBankTargets(aplus2Meta, aplus2Items)` has none, and the plan test checks 22 + 4 per objective (29 + 5 in domain 3).
  The bank is 968 items = 820 MCQ + 148 PBQ; templates: order 34, config 33, buckets 22, match 19, data 10, diagram 10,
  hotspot 10, terminal 10. Plan numbers fixed in `docs/superpowers/plans/2026-12-12-aplus-core2-bank.md`. Five old `pbqWeight`s
  that did not match their part counts were fixed (`a2-2-1-config-001`, `a2-2-1-order-001`, `a2-2-11-order-001`,
  `a2-2-9-buckets-001`, `a2-4-7-buckets-001`). The first gated run failed the "key is the longest option" floor in 3.2, 3.3 and
  3.4 (0%, 0%, 8%, floor 10%): the key option of 11 of the new domain-3 singles was lengthened (now 17%, 17%, 21%).
- **Task 2, blind review: part 1 of 9 done** (objectives 1.1 to 1.4). 104 items answered blind, 148 parts compared, 0 key
  mismatches, 18 flags, all addressed (reworded stems with no question sentence in 1.4, a Task Manager fact error, an ext4
  item that repeated an XFS item, a buckets item whose Services entry fitted two buckets, wider terminal accept lists, a
  match and a config item made single-answer, and others). Left as minor: silly distractors `e` and `f` of `a2-1-3-mcq-021`.
  Keys changed so far: 0 (the review found no wrong key in part 1).

**Left, in order**
1. **Blind review, parts 2 to 9** (about 105 items each: 1.5 to 1.8, 1.9 to 2.1, 2.2 to 2.5, 2.6 to 2.9, 2.10 to 3.2, 3.3 to 4.2,
   4.3 to 4.6, 4.7 to 4.10). Everything is in `content-drafts/review/aplus2/` (git-ignored, on disk in the worktree): rebuild
   the answer-free copies with `node content-drafts/review/aplus2/make-blind.cjs` (and `compact.cjs` for the text view), the
   reviewer brief is `content-drafts/aplus2-brief/blind.md`, answers go to `answers/partN.json`, flags to `flags-partN.md`,
   and `node content-drafts/review/aplus2/compare.cjs` compares them with the keys (part 1 gave 0 mismatches). With no
   sub-agents this means answering each part yourself without opening `src/banks/aplus2/items/`: do one part per session,
   read `blind/partN.txt`, write the answers, then compare. Fix flags with the tools below; flag kinds to fix are wrong keys,
   two defensible options, answer given away by the stem, and fact-level repeats. The new items of Task 3 (35 PBQs, 28 MCQs,
   and the 23 rewritten MCQs) are inside these parts and have not been blind-reviewed yet; the new terminal accept lists and
   the hotspot and diagram text fit (no Playwright was run) deserve a careful read. After edits keep the key-longest floor
   (10 percent of singles per objective) and the key position balance in mind: `node content-drafts/tools/longest.cjs 3.2` lists
   how far each key is from being the longest option.
2. **Task 4, 108 lessons**, three per objective (36 objectives; 36 x 3 = 108, matches the plan). None written. Shape and
   tooling: the SOT-001 brief `C:/repo/testingUtility/content-drafts/lessons/sot001/BRIEF.md` and its `check.cjs`, `verify.cjs`,
   `fit.cjs`; lesson files `src/banks/aplus2/lessons/<objective>.json`, ids `a2-<domain>-<slug>`, areas "1" to "4", 3 to 5
   approved MCQ `checkIds` of the same objective, no `formula`, no `diagram`; then switch on `perObjective: 3, count: 108` in
   the `describeShippedLessons` call of `src/banks/aplus2/bank.test.ts`. Objective scope: `content-drafts/aplus2-brief/obj/<objective>.txt`
   (official bullets from the Version 4.0 objectives text in `_WorkingData/A+Core2`; the PDFs are there, not in `docs/sources`;
   never copy from `_WorkingData`). Write lessons after the blind review, because they cite items by id. Commit in batches by domain.
3. Gate: `bash C:/repo/salvage-rights/.superpowers/e2e-gate.sh heavy -- npm run check:quick` after each batch (it waited a long time
   behind the other builder's e2e; run it in the background with a log), then Task 6 of the plan (`check:full`,
   `BOUNDS_EXAM=220-1202 npm run check-bounds` for the first time on this bank: it has never run, and it would catch box labels
   that overflow in the new diagrams and hotspots, deploy, live check, `docs/sources/comptia-exam-facts.md`).

**How to resume**: `cd C:/repo/testingUtility-aplus`, `git log --oneline -6`, read this section, then start at "Left" item 1.
If `content-drafts/` is missing (it is git-ignored and lives only in this worktree), the tools can be rebuilt from this
description: format-preserving item edits are the hard part (see Tools), and the review files are regenerated by `make-blind.cjs`.

**Tools** (all in `content-drafts/tools/`, git-ignored, run from the worktree root)
- `items-io.cjs put <items.json> | remove <id>... | stem <id> <text>`: format-preserving edits (the item files use three formats:
  2-space expanded, compact, and `1.2.json` with 1-space indent). `edit.cjs` (`edit(id, fn)`), `set-stems.cjs`, `set-weight.cjs`.
- `digest.cjs <objective>` shows items with keys; `show.cjs <id>`; `raw.cjs <bank dir> <id>`; `mix.cjs` PBQ templates per objective;
  `longest.cjs <objective>...` key-longest share.
- Checks: `node_modules/.bin/vite-node scripts/check-drafts.ts -- --exam 220-1202 <files>`, `.../vite-node content-drafts/tools/pbqcheck.ts`
  (diagram fields, part explanations, weights), `content-drafts/dupes/aplus2-dupes.ts -- 0.35`, `aplus2-sweep.ts -- mcq 0.3`.
- Bash tool quirks here: a hook rejects a heredoc containing an apostrophe, and `node -e "..."` prints nothing; write scripts with
  the Write tool.

**Open for the owner**
- CAC, WISP, NAS and RADIUS stay as printed (flagged, usual expansions as alternates) in the central acronym table; new items avoid
  them (4.3 says "local backup server"; `a2-2-3-diagram-001` tags RADIUS as listed).
- Multi-answer keys: `multiBias` ceilings in `bank.test.ts` are the old recorded values; rewrites may move them, the test says if stale.

---

# (state on main before aplus-finish) NEXT: A+ Core 2 near-duplicate sweep, blind review and lessons (936 items drafted and audited, not deployed)

**State (2026-12-12, branch `main`; none of the audit work is pushed or deployed):**
- A+ Core 2 (`220-1202`, `aplus2`/`a2`): 936 approved items, 26 per objective (22 MCQ + 4 PBQ), no lessons yet. Do not
  deploy until the 108 lessons exist (plan Task 5), because the card would show 936 questions and an empty Learn screen.
  Plan: `docs/superpowers/plans/2026-12-12-aplus-core2-bank.md`; Tasks 1 to 3 are ticked. Facts: `docs/sources/220-1202.md`.
- The codebuff audit (`.superpowers/audit-codebuff-banks-2026-12-12.md`) is fixed on `main` in small commits: A+ key fixes,
  the two "undefined" acronyms (and the schema now rejects undefined, null, TBD and empty meanings), one chunk per bank,
  item fixes for A+, SOT, DS and SY, tips, the central acronym table, diagram numbering, shared test code, docs.
  Where an audit finding was not changed, the reason is in the commit message or below.
- **Acronyms are one table now.** `src/acronyms/masterData.ts` (548 terms) is read through `src/acronyms/master.ts`; each
  bank's `meta.acronyms` is `acronymsFor('<code>')`. A term lists the exams that use it (`official` = printed in the
  objectives, `community` = the tests use it), its meanings (alternates for real clashes such as ESD, MAC, AIS) and, for
  an exam whose printed objectives word it differently, a `form` (A+ CAC, WISP, NAS, RADIUS stay as printed, flagged).
  `src/acronyms/master.test.ts` guards it; how to add a term is in `docs/acronyms.md` ("The central table").
- **Banks load on demand (branch `lazy-banks`, not merged, not deployed).** Start-up downloads the app only; a bank's items
  and lessons are fetched, checked and cached the first time an exam page, a study flow, the primer, Learn or the content
  check asks for them. Start-up download (index.html, JS, CSS): 8,092,496 B (2,016,162 B gzip) before, 769,846 B (227,124 B gzip) after, both from a plain `npm run build`.
  - **The questions factory is `src/banks/sources.ts`:** one lazy `import.meta.glob` per kind for all banks
    (`shippedItems(dir)`, `shippedLessonFiles(dir)`, `questionSource`, `lessonSource`). The per-bank `items.ts` and
    `questions.ts` and `loadItems.ts` are gone. A new bank is a folder (`meta.ts`, `fixture.ts`, `items/`, `lessons/`,
    tests) plus a line in `paths.ts` and one in `metas.ts`.
  - **Fixtures stay out of production.** They are read only when `VITE_BANK=fixture` (unit tests and `build:e2e`), a
    constant Vite folds away; `src/content/pwa-build.test.ts` searches `dist` and `dist-single` for fixture ids and text.
  - **The API is async:** `getBundledQuestions`, `getLessons`, `examTopics`, `localHashes`, `validateUserQuestions`,
    `examFromArgs`; `checkExam` takes the bank. The registry caches one load per exam and retries after a failure; a
    screen shows `Loading` or `BankLoadError` (Try again). Tests of a shipped bank read it with
    `await shippedItems('<dir>')` / `await shippedLessons(meta.code)`.
  - **Counts without loading:** the home cards, an exam page's "Stock: N" and its Learn button come from
    `virtual:bank-stats` (`scripts/bank-stats.ts`, `src/banks/stats.ts`), computed from the bank files at build time.
  - **Offline (decision):** the service worker still precaches every bank chunk (28 files, about 7.8 MiB). The product
    promise is that any exam works offline, including one never opened online; the worker fetches the chunks in the
    background after the page is up, so they are off the start-up path; names are content-hashed, so a deploy refetches
    only the banks that changed. Runtime caching would need a first online visit per exam and a failure state offline.
    `tests/e2e/pwa.spec.ts` proves both: no bank request at start-up, and an unopened exam (and its lessons) opens offline.
  - **Budget:** `scripts/pwa-budget.ts` (`bankChunk`: `bank-<dir>` items, `lessons-<dir>` lessons; `startupFiles`) and
    `src/content/pwa-build.test.ts`: start-up files total at most 1 MiB and none is a bank chunk, no start-up script
    imports one, each bank's text sits only in its own chunk, and a bank chunk may use 0.75 of the 3 MiB precache limit.
    The main JS is 744,892 B (717,891 B before): 271 table entries, one per bank JSON file, add about 24 KB, roughly 2.4 KB per bank. The rest is the app, the acronym table and the primer topics (242 KB of source), which could be split next.
- **Diagrams:** fields are numbered on the picture (at the anchor plus 17 units) and beside each field (`DiagramView.tsx`);
  every field maps to exactly one box (`fieldBox` in `src/domain/diagramLinks.ts`), and `diagramFieldProblems` in
  `src/content/quality.ts` enforces it for every shipped diagram (`src/banks/diagrams.test.ts`; rules in `docs/pbq-authoring.md`).
- **Shared test code:** `describeShippedLessons`, multi-answer key checks and `describeBankTargets` in
  `src/banks/shippedChecks.ts`; `src/banks/registration.test.ts` (the registration lists agree); `hashes-lib.test.ts`
  and `bounds.spec.ts` read `paths.ts`. A bank that falls short of a target records a justified exception the test
  reads and removes when met.
- **Checks (new, owner's policy):** e2e must not run on every commit or deploy. `npm run check:quick` = lint, typecheck,
  both builds and the unit tests related to changed files (the whole unit suite when package.json, the lockfile, a
  build or test config or the test setup changed); `npm run check:full` = the old check with e2e. A pass is recorded in
  `.check-record.json` (git-ignored; written only when tracked files are clean and HEAD did not move during the run).
  `npm run deploy` runs `check:quick` for the commit it ships and `check:full` only when the last full pass is over 24 h
  old or a major change (dependency, build or test config, engine code under `src/` outside the bank folders, `public/`,
  `tests/`) came after it; `--dry-run` only reports. (Measured: one changed bank item file relates to 52 of the 138 unit
  test files, because the UI tests load the whole bank registry; a docs-only change relates to none.) Code: `scripts/check-gate.ts`, `scripts/check.ts`, tests in
  `scripts/check-gate.test.ts`. `npm run check` is gone on purpose (it prints which of the two to use).

**Next:**
1. A+ Task 4: near-duplicate sweep at 0.35 plus the answer-overlap check, then the blind review (one reviewer per
   domain); fix every mismatch.
2. A+ Task 5: 108 lessons (three per objective), then switch on `perObjective: 3, count: 108` in the
   `describeShippedLessons` call of `src/banks/aplus2/bank.test.ts` (a comment there says so).
3. A+ Task 6: `npm run check:full`, `BOUNDS_EXAM=220-1202 npm run check-bounds`, deploy, confirm the live card shows 936.

**Open for the owner (ratchet exceptions, not fixed on purpose):**
- Multi-answer keys sit first in many authored items (DS 0.81, SY 0.86, SOT 0.79, A+ 0.75 of the most common position)
  and the key is often the longest option (SOT 0.75). Options are shuffled when shown, so length is the real tell. The
  test records today's values as ceilings; rebalancing means rewriting about 550 live multi items.
- PBQ shapes: SOT is short of about 26 and A+ of about 35 PBQs against the per-template targets (diagram, data,
  hotspot, terminal), and A+ domain 3 (23% of the exam) has the same 26 per objective as the others. Re-templating
  changes live items and the "exactly 26 per objective" plan tests, so it waits for a decision.
- Moving `sy8-3-2-terminal-001` to `sy8-2-5-terminal-001` (a live bank) will show in the deploy changed-id list.
- Not verified: Security+ V8 objectives PDF is not in the repo (2.1, 5.4, 5.5 unchecked); DS "7 lessons with
  example/check mismatches" was not named in the audit and is unchecked; letter-citing explanations remain in
  `cy1-1-1-mcq-009`, `cy1-2-3-mcq-020`, `da2-2-2-mcq-021`; SecOT+ lacks IEC 62443, NIST SP 800-82 and the Purdue model
  (a content gap, not an item error).

## (history) the seven-exam queue (A+, Linux+, PenTest+, Cloud+, Network+, Server+)

**Queue written 2026-12-12:** `docs/superpowers/plans/2026-12-12-next-exams-queue.md`. Versions checked against
CompTIA's pages that day: A+ 220-1201 and 220-1202 (V15, 2025-03-25), Linux+ XK0-006 (V8), PenTest+ PT0-003 (V3),
Cloud+ CV0-004, Server+ SK0-005. Network+ N10-009 and Server+ SK0-005 are held because their successors (N10-010 in
2027-04 to 2027-06, SK0-006 in Summer 2027) arrive before a build could be worth much. Build order: A+ Core 2, A+
Core 1, Linux+, PenTest+, Cloud+, then Network+ and Server+ on their new versions. A+ Core 2 is now registered and
empty; each further build needs its objectives PDF in `_WorkingData/<cert>/` first.

# SOT-001 (SecOT+) is live (release 57d528a9440e); SY0-801 is live too

**SOT-001 shipped (2026-12-12):** 806 items and 93 lessons, deployed to gh-pages `6ae3162`.
- Checks: `npm run check` in stages, all green: lint, `tsc --noEmit`, build:check, build:single, 1391/1391 vitest,
  build:e2e, 140/140 Playwright. `BOUNDS_EXAM=SOT-001 npm run check-bounds`: 8/8.
- The machine was at full load during the first runs, so three heavy axe walks timed out at 30 seconds. They pass in
  about 40 seconds with `test.slow()` (`tests/e2e/exam.spec.ts`, `tests/e2e/responsive.spec.ts`). Five SOT-001 tips
  were added, because the tip test wants 5 to 10 for each shipped exam.
- Live check: the home card reads `CompTIA SecOT+ (SOT-001) Stock: 806 questions`, and the Learn screen lists 93
  lessons across the six domains. A cached service worker showed the old build first; a reload after clearing it
  showed the release.
- Next: no open task for SOT-001. The plan `docs/superpowers/plans/2026-12-11-sot-001-bank.md` is complete.

## (history) SOT-001 build steps

**SOT-001 build started (2026-12-11).** SecOT+ launched 2026-12-08 (SOT-001 V1, 95 questions, 90 minutes, pass 750,
objectives document version 2.1). Registered as the seventh exam:
- `docs/sources/SOT-001.md` holds the facts, the 31 objectives, the domain scope and the printed acronym forms.
- `src/banks/sot001/` holds `meta.ts` (six domains 14/17/14/18/22/15, 31 objectives, 137 printed acronyms plus community
  terms: 51 on 2026-12-12, generated from the central acronym table), `meta.test.ts`, `fixture.ts` (four OT questions), `items.ts`, `questions.ts`, `bank.test.ts` and
  31 empty item files.
- Registered in `paths.ts` (`SOT-001` -> `sot001`/`so1`), `metas.ts`, `index.ts`, `paths.test.ts`,
  `tests/e2e/bounds.spec.ts` and `scripts/hashes-lib.test.ts`.
- Plan: `docs/superpowers/plans/2026-12-11-sot-001-bank.md`. Quota 26 per objective (22 MCQ + 4 PBQ), 806 items.
- Green: `npx vitest run src/banks/sot001 src/banks/paths.test.ts src/banks/registry.test.ts` (29 passed, 2 skipped),
  `tsc --noEmit`, `npm run lint`. The bank has no items yet, so it is not deployed.
- **Domain 1 drafted:** 130 items (1.1–1.5, 26 each: 18 single, 4 multi, 4 PBQs). `check-drafts` prints
  `130 items ... no problems`; four config keys were moved off option index 0 to pass the select-key clustering check.
  `npx vitest run src/banks/sot001` 21/21; `tsc` and lint clean.
- **Domains 2 and 3 drafted:** 234 more items (2.1–2.5 and 3.1–3.4, 26 each), so the bank holds 364 items across 14
  objectives. `check-drafts` prints `364 items ... no problems`; `npx vitest run src/banks/sot001` 21/21.
  `so1-2-3-order-001` was flagged for showing its steps in the answer order; the display order changed, the answer did not.
- **Domains 4, 5 and 6 drafted:** 442 more items (4.1–4.6, 5.1–5.5, 6.1–6.6, 26 each). The bank now holds all 806
  items across 31 objectives. `check-drafts` prints `806 items ... no problems`; `npx vitest run src/banks/sot001` 21/21.
  Fixes: 5.2 rewritten to its official title (analyze data for security operations) because its first draft repeated
  5.3 and 5.4; five order PBQs showed steps in the answer order; MCC, RBAC and TACACS+ were removed as tokens
  because they are not on the SOT-001 acronym list.
- **Near-duplicate sweep done:** 7 stem pairs at 0.35 and 1 same-objective key pair; all fixed (PBQ template stems
  reworded, `so1-6-2-mcq-014` rewritten to a failed strap continuity test). Both sweeps now report 0 pairs.
- **Blind review done:** nine reviewers solved each of the 806 items before reading its key. Four keys were wrong
  (`so1-5-5-mcq-010`, `so1-6-4-mcq-005`, `so1-6-6-mcq-005`, and the order key of `so1-1-1-order-001`). About 35 other
  items were sharpened: repeat facts replaced, second true options removed, garbled distractors fixed, match choices
  taken off the diagonal, and the longest-option tell cut in 4.2 (83% to 28%) and 4.3 (83% to 17%).
  Checks after: 21/21 bank tests, `806 items ... no problems`, 0 duplicate pairs, tsc and lint clean.
- **Lessons done:** 93 lessons in `src/banks/sot001/lessons/` (three per objective), written from the items, then a
  copy pass and a checkId fit audit. The fit audit moved three ids. `bank.test.ts` now holds the lesson block, and the
  acronym check covers the lesson text. Tools: `content-drafts/lessons/sot001/` (`check.cjs`, `verify.cjs`, `fit.cjs`).
  Checks: 25/25 bank tests, `93 lessons ... no problems`, `93 lessons, 458 checked questions ... no problems`.
- Next: Task 6 ship — `npm run check`, `npm run build:single`, `BOUNDS_EXAM=SOT-001 npm run check-bounds`, deploy, live check.

# (history) SY0-801 is live (release 436d027fa011)

**Done this session:** CompTIA Security+ V8 (SY0-801) is registered as the sixth exam, with all 816 items drafted.
- `src/banks/sy801/` holds `meta.ts` (5 domains 16/24/19/27/14, 27 objectives, 106 printed acronyms plus SLA, SLO,
  IPAM and IoT as community terms), `items/` (27 files, one per objective), `fixture.ts`, `items.ts`, `questions.ts`,
  `bank.test.ts` and `meta.test.ts`.
- Registered in `paths.ts` (`SY0-801` -> `sy801`/`sy8`), `metas.ts` and `index.ts`; `paths.test.ts`,
  `tests/e2e/bounds.spec.ts` (EXAMS) and `scripts/hashes-lib.test.ts` (ITEMS) list it. Five SY0-801 tips added.
- **Bank: 816 items = 705 MCQs (621 single + 84 multi) + 111 PBQs** (817 since the 2026-12-12 audit fixes: one terminal
  PBQ moved from 3.2 to 2.5 and a new one took its place in 3.2). The plan's 30 items per objective came up one
  MCQ and one PBQ short for 1.1, 1.2 and 1.3, because `describeBankTargets` splits 500/80 by the 16% weight over three
  objectives (27 MCQ + 5 PBQ each). Those three objectives carry 32 items each, and the plan records the new totals.
- One drafting agent per objective, six at once, each validated with
  `npm run check-drafts -- --exam SY0-801 <file>`; all 27 files together print `816 items ... no problems`.
- Green: `npx vitest run src/banks/sy801` (25 tests), `npx tsc --noEmit`, `npm run lint`, `npm run build`,
  `npm run build:single` and `src/content/pwa-build.test.ts`.
- **`vite.config.ts` change:** the sixth bank pushed the bundle to about 5.4 MiB, over the workbox precache limit, so
  `npm run build` failed. `maximumFileSizeToCacheInBytes` was raised to 8 MiB then; on 2026-12-12 it went back to 3 MiB
  with one chunk per bank (`scripts/pwa-budget.ts`), so that note is history.
- Full unit suite (`CHECK=1 npx vitest run --maxWorkers=3`): 1343 passed, 15 failed, and every failure was a timeout
  under load (git hooks at 10 s, DOM tests at 5 s). All five files pass when run alone, with `dist/` built.
- `BOUNDS_EXAM=SY0-801 npm run check-bounds`: 8 passed (2.2 min), including every SY0-801 item and its review at
  360 px and 1280 px. No item splits a word or runs past its box.

**Blind review done (2026-12-11).** Seven reviewers answered all 816 items from answer-free copies
(`content-drafts/review/sy801/blind/`, made by `make-blind.cjs`); `compare.cjs` compared 1107 answered parts and found
8 mismatches. Fixed:
- **One wrong key:** `sy8-4-5-data-001` counted two approver accounts, but the table has three (a.reyes, t.okafor,
  j.park); the key now says three.
- Ambiguous stems, now sharpened: `sy8-4-5-mcq-015` (job title pulled toward role-based while the policy wording
  pulled toward rule-based; it now tests a fixed network-location rule and keeps key b), `sy8-4-8-order-001` (the
  filter step now says it runs on the normalized entries), `sy8-5-4-order-001` (the hold check now names the records
  already found), `sy8-1-1-buckets-001` (the change ticket read as managerial; it is now a job-rotation schedule).
- Accept lists widened: `sy8-2-4-terminal-001` (the `telnet.socket` unit and `sudo` forms) and
  `sy8-3-2-terminal-001` (the two-word `login failed` pattern).
- Clarity: `sy8-2-1-hotspot-001` now labels the host as the payment database.
- The remaining reviewer notes are wording or preference, not key errors; they are in
  `content-drafts/review/sy801/flags-part*.md` (git-ignored).

**Acronym lists widened (2026-12-11).** The owner asked for every common acronym to be listed, whether the text
spells it out or uses the letters. A sweep over all six banks found terms that were spelled out but missing; each list
now carries the everyday terms for its field as `community` entries: Data+ 12, SecAI+ 22, AutoOps+ 12, CySA+ 49,
DataSys+ 14, Security+ 87 (193 listed). The lessons added CN, GMT, ID, PID and UTC to the Security+ list. The sweep,
which now reads the lesson text too, reports nothing missing for any of the six exams. Rule recorded in
`docs/acronyms.md`.

**Lessons done (2026-12-11).** 81 lessons, three per objective, in `src/banks/sy801/lessons/` (27 files, one per
objective). CySA+ shape: `meaning`, `rule`, `example` with a table and steps, `trap`, and 3 to 5 approved MCQ
`checkIds` from the same objective. No `formula`, no `diagram`; ids are `sy8-<domain>-<slug>`. `sy801/bank.test.ts`
now carries the lesson block: 81 lessons, three per objective, real objectives, area matches the first objective,
MCQ checks, unique ids. `npx vitest run src/banks/sy801`: 29/29. A reviewer script
(`content-drafts/lessons/sy801/check.cjs`, git-ignored) mirrors the schema and passed all 27 files.

**Shipped (2026-12-11).** `npm run check` cleared lint, typecheck and both builds. The unit suite passed except one
5 s timeout in `MockExamFlow.test.tsx`, which passes alone (16/16). The e2e run had 135 passed, 3 `responsive.spec.ts`
timeouts at 30 s that pass alone (4/4). `BOUNDS_EXAM=SY0-801 npm run check-bounds`: 8 passed. Deploy pushed release
`436d027fa011` and gh-pages `c1a6952`. Live at <https://aalananon-star.github.io/cert-exam-trainer/>: the card reads
"CompTIA Security+ (SY0-801), Stock: 816 questions", and the Learn screen lists 81 lessons in five domains; the first
opens. Screenshots: `content-drafts/live-sy801-home.png` and `content-drafts/live-sy801-learn.png` (git-ignored).

**Near-duplicate sweep (2026-12-11, after the release).** `nearDuplicates` at 0.35 over the 816 items gave 6 pairs;
a key-text overlap check inside each objective gave 3 more. Five items repeated a point and were rewritten:
`sy8-5-1-mcq-026` (processor versus controller, not the data owner again), `sy8-2-1-mcq-024` (threat hunting, since
the diagram already labels the six stages), `sy8-2-2-mcq-022` (why a shared tool does not name an actor), 
`sy8-2-4-buckets-001` (new stem and two findings, so it no longer shares examples with the match item), and
`sy8-4-8-mcq-025` (chain-of-custody record, not the HR and legal sign-off again). What remains is shared phrasing only:
the order PBQs say "Put the steps ... in the order", and 3.3 and 5.1 both start "Which TWO duties belong to the data
..." while testing the owner and the processor. Tooling: `content-drafts/dupes/{sy801-dupes,key-overlap}.ts`.
`sy8-2-1-mcq-024` was then written a second time: its threat-hunting version fit objective 2.1 but not its only
lesson (`sy8-2-threat-intel-cycle`, which teaches the six stages), so it now asks which TWO tasks belong to the
processing stage. Bank tests 29/29, bounds 8 passed.

**Deployed (2026-12-11).** Release `95bb33b8e57b`, gh-pages `4a8730f`: five questions changed
(`sy8-2-1-mcq-024`, `sy8-2-2-mcq-022`, `sy8-2-4-buckets-001`, `sy8-4-8-mcq-025`, `sy8-5-1-mcq-026`). Live check
fetched the served bundle: all five new stems are present and the five old ones are gone; the card still says 816
and the Learn screen still lists 81 lessons.

**Check-fit audit (2026-12-11).** All 386 checked questions across the 81 lessons were read against the lesson that
lists them. 12 did not fit and were replaced with approved MCQs from the same objective; one was removed, so
`sy8-5-1-data-roles-references` now has 4 checks:
- 1.3 symmetric/asymmetric: `sy8-1-3-mcq-011` -> `-004` (salt).
- 2.2 motivations: `-006` -> `-024` (hacktivist aims), `-009` -> `-008` (revenge).
- 2.4 unknown devices: `-026` -> `-023` (NAC plus enrolment).
- 3.1 design trade-offs: `-019` -> `-013` (second site). 3.2 remote access: `-007` -> `-005` (verify every request).
  3.3 classify/label: `-006` -> `-015` (custodian). 3.3 mask/tokenize: `-011` -> `-009` (hash integrity), `-024` -> `-013`
  (obfuscation).
- 4.4 logs/flows/packets: `-005` (NetFlow, not named in the lesson) -> `-010` (packet contents). 4.7 containment:
  `-016` (incident commander, taught in the preparation lesson) -> `-020` (smallest containment).
- 5.1 data roles: `-001` -> `-005` (advisory); `-002` removed.
Tooling: `content-drafts/lessons/sy801/{AUDIT.md,verify.cjs}` (git-ignored). Checks: lesson checker `81 lessons, no
problems`; `verify.cjs` `386 checked questions, no problems` (3 to 5 per lesson, no repeat in an objective, all
approved MCQs of that objective); bank tests 29/29; tsc and lint clean. **Not deployed yet.**

**Left to do for 801:** nothing. The lesson change shipped as release `7dd86f5e8e42` (gh-pages `4d18807`): the live
Learn screen shows the new check lists, and the 1.3 lesson check shows the salt question at item 4 of 5.

# (history) DS0-002 is live (release 00a9dc514aef); notes from building it

**Done this session:** CompTIA DataSys+ DS0-002 is the fifth exam.
- `src/banks/datasys/` with `meta.ts` (6 domains 19/17/18/19/14/13, 20 objectives, 117 official acronyms plus
  15 community terms), `items/` (20 files, one per objective), `fixture.ts`, `bank.test.ts` (shipped checks and
  the content targets) and `meta.test.ts`.
- Registered in `src/banks/paths.ts` (`DS0-002` -> `datasys`/`ds2`), `metas.ts` and `index.ts`; `paths.test.ts`
  and `tests/e2e/bounds.spec.ts` list it; `scripts/hashes-lib.test.ts` covers it; 7 tips added in `src/tips/list.ts`;
  facts recorded in `docs/sources/DS0-002.md`.
- Bank: **615 items = 527 MCQs (447 single + 80 multi) + 88 PBQs** (match 11, buckets 10, order 11, terminal 11,
  data 13, diagram 10, config 12, hotspot 10). Every objective meets its quota.
- Green: `npx vitest run src/banks/datasys`, `tsc --noEmit`, `eslint`, `npm run build:check`, `npm run build:single`,
  `BOUNDS_EXAM=DS0-002 npx playwright test --project=bounds` (8 passed, 360 px and 1280 px).
  Full unit suite: one flaky 5 s DOM timeout (`MockExamFlow > scores a perfect run`) under load; it passes alone.

**Blind review done (2026-12-11).** Six reviewers answered all 615 items from answer-free copies
(`content-drafts/review/blind/`, made by `make-blind.cjs`); 604 answers were comparable and 603 matched the key.
Fixes applied:
- **One wrong key:** `ds2-5-1-data-001` field f3 asked which change cuts the restore file count, but a nightly full also
  cuts it. The field now asks which change makes every restore need exactly two files, which keeps the differential key.
- Items that were unclear or had no rule: `ds2-1-1-mcq-024` (engine-dependent option b replaced), `ds2-4-1-mcq-013`
  (key changed from column encryption to masking, since analysts still need to report), `ds2-2-1-diagram-001`
  (placement rule added), `ds2-4-3-config-003` (no-delegation option now fails the double hop), `ds2-4-4-order-001`
  (stem no longer calls the finding confirmed), `ds2-5-1-order-002` (dependency stated), `ds2-5-3-mcq-022`
  (stem now covers the application tier), `ds2-3-3-mcq-011` (standard named), and the three broken PBQs
  `ds2-6-1-terminal-001`, `ds2-6-1-terminal-002` and `ds2-6-3-diagram-001` (missing hosts, field and stage names).
- Remaining soft flags (wording only, no key error): `ds2-2-3-mcq-015`, `ds2-3-1-mcq-019`, `ds2-3-2-mcq-014`,
  `ds2-3-2-mcq-025`, `ds2-3-3-mcq-021`, `ds2-4-1-mcq-007`, `ds2-4-2-mcq-004`, `ds2-4-3-mcq-019`, `ds2-5-1-mcq-005`,
  `ds2-1-3-mcq-023`, `ds2-2-2-mcq-002`, `ds2-1-1-mcq-021` (near-duplicate theme).
- Verified after the fixes: `npx vitest run src/banks/datasys` (19 passed) and
  `BOUNDS_EXAM=DS0-002 npm run check-bounds` (8 passed).

**Lessons added (2026-12-11).** 60 lessons, 3 for each of the 20 objectives, in
`src/banks/datasys/lessons/<objective>.json` (20 files, one array each), in the CySA+ shape: `meaning`, `rule`
(no `formula`), `example` with a table and steps, `trap`, and 3 to 5 approved MCQ `checkIds` from the same
objective. Ids start with `ds<domain>-`. No lesson has a `diagram`, because `src/banks/lessons.test.ts` compares the
full diagram-lesson map exactly. `meta.ts` gained three community acronyms that the prose uses: CN, GMT, SHA.
`src/banks/datasys/bank.test.ts` now passes `lessonText` and the primer topics to the acronym check and asserts the
area, the three-lessons-per-objective target, the check ids, the `ds<area>-` prefix and unique ids.
Verified: `node content-drafts/lessons/validate.cjs src/banks/datasys/lessons/*.json` (no problems), full unit suite
128 files passed at `--maxWorkers=3`, `npm run build:single`, and the bounds e2e "every other screen" test at 360 px
and 1280 px (2 passed), which opens all 60 lesson pages. A browser run on `dist-single` showed the Learn screen lists
60 lessons, opens one, and starts its check ("Item 1 of 3").

**Search terms done (2026-12-11).** All 615 items now carry `searchTerm`; the bank test logs
`DS0-002: 0 of 615 questions still use the fallback search phrase`. The 57 that were missing were all PBQs, and the
terms are 2 to 6 words each (`content-drafts/searchterms/` holds the list and the apply script, which is git-ignored).
**Deployed 2026-12-11:** release `00a9dc514aef` on `Security` (57 questions changed), gh-pages commit `302eab7`.
Checked on the live site: the deployed bundle holds all 57 phrases, and finished-mock reviews showed several of those PBQs
(for example `list backup files folder`, `retrieval service no results`, `client connection to replica`) with their own
phrase in the Learn more button, so none of them falls back to the objective wording.

**Security+ V8 (SY0-801) was the next bank, and is built and live (see the SY0-801 section above).** Its research is in git: `docs/sources/SY0-801.md` (exam facts, five domains
16/24/19/27/14, all 27 objective sentences, 106 printed acronyms and their quirks, the preview caveat), plus a row and
weights in `docs/sources/comptia-exam-facts.md`. The plan is `docs/superpowers/plans/2026-12-11-sy0-801-bank.md`:
810 items (30 per objective: 702 MCQ + 108 PBQ), id prefix `sy8`, folder `sy801`, 81 lessons, then deploy. The working copies of the research (source
notes and the full topic bullet lists) stay in `content-drafts/sy0-801/` and are git-ignored.

**SecAI+ diagram fix (2026-12-11).** The owner reported that the stage fields under `cy1-2-2-diagram-001`
("A request passes through six stages…") overlapped and that one field seemed missing. Both were real:
- `DiagramView` placed each zone at its own `left`/`top` percentage with `position: absolute` and `max-width: 40%`,
  so a long label made neighbouring boxes overlap. Zones now render in a grid under the picture
  (`.diagram-zones`, `repeat(auto-fit, minmax(14rem, 1fr))` in `src/ui/exam/exam.css`), so they cannot overlap at any
  width. This changes every diagram PBQ in every bank.
- The item had no zone for stage 5, so the model stage had no field. Added `z-model` ("Stage 5: model") and the label
  "Model version pinned after review", updated `placements`, `partExplanations`, `explanation` and `pbqWeight` (5 to 6).
Verified: `npx vitest run src/banks/secai src/ui/exam/pbq` (33 passed), `BOUNDS_EXAM=CY0-001`, `DS0-002` and `DA0-002`
bounds runs (8 passed each), and a browser run on `dist-single` that found the item at 1280 px and 360 px: 6 fields,
0 overlapping pairs, with the six stage names in order.

**Bank-wide PBQ audit (2026-12-11).** After that fix, all 495 PBQs in the five banks were audited against the schema
and the part rules (`content-drafts/audit/`). Results:
- Diagram fields: no other diagram has a numbering gap or a numbered box without a field. `at1-1-2-diagram-001` looks
  like a gap only because a zone name contains the version "2.4". The overlay fix is in the shared `DiagramView` and
  `.diagram-zones`, so it already applies to all five banks.
- **Real defect found and fixed in 18 order PBQs** (DA0-002 13, CY0-001 4, CS0-004 1): `partExplanations` were keyed
  by step id (`s1`...), but order parts are positions (`0`...), so the results screen showed no note for any position.
  Each note is now keyed by the position where its step belongs.
- Six hotspots had no part explanations at all (five in DS0-002, `da2-pbq-hotspot-001`); each now explains its correct
  spots. The old `da2-pbq-*` sample items still have none, as before.
- Two new checks in `shippedChecks` run for every bank: every part explanation must be keyed by a real part, and every
  numbered diagram box must have its own field with no gap in the numbering. Both pass on all five banks (149 tests).

**Deployed 2026-12-11:** release `39b591b4be77` on `Security` (CY0-001 5 questions, DA0-002 14, CS0-004 1,
DS0-002 5), gh-pages commit `d753b40`. `npm run hashes -- --check` says the content is the published release of
2026-12-11 (commit `5249370`). Checked on the live site (bundle `index-Co7canP6.js`): the SecAI+ diagram item showed
6 stage fields with 0 overlapping pairs at 1280 px and at 360 px, and an order-only practice session's review showed
all 6 part notes for its item.

**Left to do next session, in order:**
1. **Lessons deployed 2026-12-11:** release `97c7ff3438a0` on `Security` (60 lessons added), gh-pages commit
   `b12b663`; `npm run hashes -- --check` reports the published release of 2026-12-11 (commit `3d158c8`),
   DS0-002 615 questions and 60 lessons, exam hash `9ced2ca2…`. Live site: card shows 615 questions, the Learn
   screen lists 60 lessons in six domain groups and opens one.
3. **Deployed 2026-12-11:** release `71368af4fd82` on `Security` (615 questions added), gh-pages commit `09db5d7`.
   `npm run hashes -- --check` says the content is the published release of 2026-12-11 (commit `a4fbfeb`).
   Live site shows `CompTIA DataSys+ (DS0-002)` with `Stock: 615 questions`.
   Gate note: `npm run check` passed lint, typecheck and both builds; unit needs `--maxWorkers=3` on this machine
   (default workers time out one 5 s DOM test); e2e has 3 x 30 s timeouts in `responsive.spec.ts` under load, and that
   file passes 14/14 alone. Nothing else is outstanding for the bank.

# (history) 2026-12-06: new repo home; CySA+ domain 2 lessons live

**Repo moved.** The old GitHub repo is gone. This repo restarted with a clean history at
<https://github.com/aalananon-star/cert-exam-trainer> (`main`, `Security`, `gh-pages`); the app's addresses (site, hashes
URL, relay repo and allowed origin, harvester User-Agent) point there. Site: <https://aalananon-star.github.io/cert-exam-trainer/>.
The old history (to 2026-11-11) is archived on the private GitLab copy; do not push the new history there.
Git uses the `aalananon-star` gh login for this repo only (`credential.https://github.com.username`).

**Deployed 2026-12-06:** CySA+ domain 2 lessons (16, objectives 2.1 to 2.4), release da14a4051c77 on `Security`.
Next after that: CySA+ lessons domain 3 (3.1 to 3.3), then 4 (4.1, 4.2), by the method below.

**Report relay:** Worker redeployed 2026-12-06 for the new repo; labels `content` and `from-app` made.
`GITHUB_TOKEN` is a fine-grained token (aalananon-star, this repo only, Issues read and write) that **expires
2027-12-01**: before then make a new one and run `npx wrangler secret put GITHUB_TOKEN` in `relay/` (no redeploy).
Turnstile widget lists `aalananon-star.github.io`. Checked end to end 2026-12-06: a report from the live site became
issue #1 (closed as a test). The Worker log now gives GitHub's reason on a refusal ("Resource not accessible by
personal access token" = the token lacks Issues write on this repo). Failed attempts that pass Turnstile count toward
the 5-an-hour limit; for testing, delete the `rl:h:` key (`npx wrangler kv key list/delete --binding RELAY_KV --remote`)
and wait a minute (KV spreads changes in up to 60 s).

# (history) CySA+ lessons, domain 2 (written 2026-11-11, after domain 1 lessons deployed)

Next session model: **Sonnet**. `gh issue list` first (only #19 open; its parts 1 to 3 are already live, only per-question diagrams remain and questions have no diagram field).
Done: lessons are now per exam (`area` is the domain id; `areaTitle(meta, area)` in `src/domain/lesson.ts`; loader globs `src/banks/*/lessons/*.json`). CySA+ domain 1 = 24 lessons (4 per objective 1.1 to 1.6) in `src/banks/cysa/lessons/1.1.json` to `1.6.json`, reviewed (Sonnet subject + Haiku copy, fixers applied), full `npm run check` green, deployed (release cd0884483932). Method: `docs/content-drafting.md` section "Lessons"; tests in `src/banks/cysa/bank.test.ts`.
Left: domains 2 (2.1 to 2.4), 3 (3.1 to 3.3), 4 (4.1, 4.2): one domain per session, then handoff and /clear. Briefs (drafter, reviewer, fixer, merge scripts) were in the session scratchpad `l1/`; rebuild from the method doc. Lessons learned: ids are `cs<domain>-<objective digit>-<slug>` (e.g. `cs1-3-indicator-lookups`; tell drafters exactly, the first brief was ambiguous); have each drafter write one file per objective straight into `src/banks/cysa/lessons/<obj>.json` so fixers can run in parallel without clobbering; reviewers catch examples whose conclusion the evidence does not support and lessons that contradict a linked check (swap the lesson, never the question); copy reviewers mostly flag undefined jargon. Full check takes over 10 minutes: run it in the background.
Other candidates: next CompTIA exam bank (check `src/banks/` and `docs/archive/HANDOFF-2026-11-10-and-earlier.md`); #19 question diagrams (design first).

# (history) 2026-11-11: pick-one list written after CySA+ deploy

Next session model: **Sonnet** (Opus only if the owner wants the #19 design settled first; Haiku only for drafting content under Sonnet review).
State: main is clean and deployed (CySA+ CS0-004, 625 questions; hash check shows `CS0-004: 625 questions, 0 lessons`). Branch `chunk13-cysa` is merged, done. Push and deploy are allowed again (no branch exception).
Run `gh issue list` first (bugs and `from-app` issues beat everything). Only #19 was open (enhancement, Data+ lesson diagrams, 3 parts, not started).
Candidates, in suggested order (owner decides; none is started):
1. **#19 part 1: diagram component for lessons** (code-drawn, light/dark aware, screen-reader description; first diagrams: SQL join Venns, one/two-tail curve, Type 1/2 errors). Sonnet, TDD, e2e bounds. Part 3 (error term) only after checking DA0-002 objectives (VERIFY).
2. **CySA+ lessons**: the bank has 0 lessons. Method: `docs/content-drafting.md`; one domain per session, then handoff and /clear; reference decks (`_WorkingData/`) never copied, never read by subagents.
3. Any remaining CompTIA exams not yet in (check `src/banks/` and `docs/archive/HANDOFF-2026-11-10-and-earlier.md` for the planned list).
Optional cleanup: 553 of 625 CySA items use the fallback "Learn more" search phrase.

# (history) 2026-11-11 (late night): CySA+ domain 4 DONE, bank COMPLETE (625 items: 530 MCQ + 95 PBQ). START HERE

Next session model: **Sonnet**. `gh issue list` first (only #19, enhancement). Work on main.
All four domains approved; `describeBankTargets` added to `src/banks/cysa/bank.test.ts` and passes; full `npm run check` exit 0 (2026-11-11);
`BOUNDS_EXAM=CS0-004 npm run check-bounds` green. Bank now meets its targets (500 MCQ, 80 PBQ, 10 per template).
CySA+ MERGED to main and DEPLOYED 2026-11-11 (625 questions added to the Security release). Branch chunk13-cysa is done.
Do NOT push or deploy from the branch itself until the owner says merge. Optional: 553 of 625 items use the fallback search phrase (Learn more); `npm run hashes -- --check` before deploy.

# (history) 2026-11-11 (night): CySA+ domain 3 DONE (3.1 to 3.3: 120 MCQ + 21 PBQ approved). Next: domain 4.

Next session model: **Sonnet**. `gh issue list` first (only #19, enhancement). Branch `chunk13-cysa`, not pushed, do NOT deploy until the bank meets its targets.
Bank now 531 items = 450 MCQ + 81 PBQ; every PBQ template is at 10+ (diagram 10, config 10, match 11, buckets 10, hotspot 10, data 10, terminal 10, order 10).
Left: domain 4 (4.1 lesson-7.5/8.x style reporting, 4.2 incident reporting; slices `lesson-7.5`, `lesson-8.1` to `8.4` in `_WorkingData/CySAPlus/prep/ref`, pick by topic), 40 MCQ (29 single + 11 multi) + 7 PBQ per objective,
mix freely (data and match for metrics and reporting, order for escalation, buckets); then close-out (`describeBankTargets` in `bank.test.ts`, full `npm run check`, e2e `--workers=3` if slow).
Method unchanged (3 Sonnet drafters, 3 Sonnet blind + 3 Haiku copy reviewers, 3 Sonnet fixers, blind round 2, approve). Briefs and tools were in the session scratchpad `d3/`
(`drafter-cs.md`, `reviewer-blind.md`, `reviewer-copy.md`, `fixer.md`, `mkblind.cjs`, `cmp.cjs`); rebuild from the list below if gone. Domain 3 notes: the openssl primer topic
now shows for the bank, so `CN` and `GMT` were added to `meta.ts` (community); terminal `partExplanations` are keyed by STEP ID (only order PBQs use position); blind
reviewers cannot see terminal `accept` lists (their "accept" flags are stale, check the file); blind reviewers sometimes write ids without zero padding (`mcq-30`): normalise before `cmp.cjs`.
`BOUNDS_EXAM=CS0-004 npm run check-bounds` and `npx vitest run src/banks/cysa` passed with 531 items.

# 2026-11-11 (evening): CySA+ domain 2 DONE (468 items approved, committed) (history)

Next session model: **Sonnet**. `gh issue list` first. Branch `chunk13-cysa`, not pushed, do NOT deploy until the bank meets its targets.
Domain 2 = 2.1 to 2.4, 39 items each (27 single + 6 multi + 6 PBQ) = 132 MCQ + 24 PBQ; bank now 390 items (330 MCQ + 60 PBQ).
Left: domain 3 (3.1 to 3.3) and domain 4 (4.1, 4.2), 40 MCQ + 7 PBQ per objective; then close-out (`describeBankTargets`, full `npm run check`).
PBQ tally now: terminal 6, data 9, hotspot 8, buckets 8, match 9, config 7, order 7, diagram 6. Domains 3 and 4 (35 PBQs) must lift
every template to 10+: favour terminal (4 more), diagram (4), config (3), order (3), hotspot (2), buckets (2). Containment and response
fit terminal, order and diagram.
Same method as below. Briefs, `mkblind.cjs`, `cmp.cjs`, `keys.cjs` are in the session scratchpad `d2/` (the d1 ones still exist in an older
scratchpad); rebuild from the list below if gone. Domain 2 notes: widened terminal `accept` lists are expected to change `answer` in
`keys.cjs` (check only additions); blind reviewers' "Preventative/Responsive" nits are the objective's own words, keep; a stem that lets
two tools fit (Trivy and Prowler both scan IaC) needs a clearly wrong distractor; order stems need a rule for every adjacent pair
(2.4 order failed round 2 until a rule was added). `BOUNDS_EXAM=CS0-004 npm run check-bounds` passed with 390 items.

# 2026-11-11 (afternoon): CySA+ domain 1 DONE (234 items approved, committed) (history)

Next session model: **Sonnet** (orchestrating Sonnet drafters, Sonnet blind reviewers, Haiku copy reviewers). `gh issue list` first
(2026-11-11: only #19, no bugs). One domain per session, then handoff and /clear.

- **Branch `chunk13-cysa`, not pushed, not merged, do NOT deploy** until the bank meets its targets (500 MCQ, 80 PBQ, 10 per
  PBQ template). Domain 1 = objectives 1.1 to 1.6 (six, not five), 39 items each (27 single + 6 multi + 6 PBQ) = 198 MCQ + 36 PBQ.
  Tally: terminal 2, data 6, hotspot 5, buckets 5, match 6, config 4, order 5, diagram 3. Domains 2 to 4 must add terminal
  and diagram (and keep every template at 10+): domain 2 (2.1 to 2.4) lean on terminal (scanner output, `nmap`, `curl`) and config.
- **Quotas per objective** (500/80): 1.x 29 MCQ + 5 PBQ; 2.x 33 + 6; 3.x and 4.x 40 + 7. Draft about 6 PBQs and 33 to 40 MCQs per objective.
- **Method that worked (about 1 hour, 6 + 6 + 6 + 6 subagents):** briefs and tools are in the session scratchpad (`d1/`:
  `drafter-cs.md`, `reviewer-blind.md`, `reviewer-copy.md`, `fixer.md`, `mkblind.cjs`, `cmp.cjs`, `keys.cjs`). Rebuild them in a
  new scratchpad from this list. Steps: (1) 1 Sonnet drafter per objective writing `src/banks/cysa/items/<obj>.json` as
  drafts, `check-drafts` with `--ref` = the 44 deck slices (copy `_WorkingData/CySAPlus/prep/ref/*.txt` to the scratchpad; agents
  never read `_WorkingData`); (2) commit as drafts; (3) blind Sonnet reviewer (file with `answer`, `explanation`,
  `partExplanations` stripped) + Haiku copy reviewer per objective; (4) compare blind answers with keys (`answer.correct` is
  an array); (5) 1 Sonnet fixer per objective applies both flag files, never changes a key, lengthens distractors instead
  of shortening keys; (6) blind round 2; (7) sed `"status": "draft"` to `approved`; (8) `npx vitest run src/banks/cysa`
  (bank.test.ts runs `describeShippedBank`), `BOUNDS_EXAM=CS0-004 npm run check-bounds`, `check-drafts` over all files.
- **Gotchas found:** Haiku copy reviewers wrongly asked to rekey order-PBQ `partExplanations` to step ids: they are keyed by
  POSITION ("0", "1", ...) on purpose (`src/domain/pbq.ts` key fn). The "key longest" floor counts STRICT longest only (ties
  do not count): 1.3 fell to 7%, fixed by lengthening three keys by a word. A fixer that shortens an order stem can drop the
  rule that fixes the order: restore it. The primer topics add `PID` and `UTC` to the shown acronyms: now in `meta.ts`.
  Domain 4 has only 4.1 and 4.2 (two objectives, 16%): CySA+ has 15 objectives in all.
- **Left in domain 1:** `cs4-1-2-terminal-001` prints `listen` in `ss` output (real tools print `LISTEN`; the acronym check
  rejects it): cosmetic. `bank.test.ts` has `describeShippedBank` only; add `describeBankTargets` in the close-out task.
- Full `npm run check` was last run before the drafts (unit 1273 pass; e2e 130 of 134, the 4 failures were the empty-bank
  bounds tests, since fixed). Run it again at close-out; e2e with `--workers=3` if the default times out under load.


Older history (2026-11-10 and earlier, including the audit findings and the 2026-11-06 start-here notes): `docs/archive/HANDOFF-2026-11-10-and-earlier.md`.
