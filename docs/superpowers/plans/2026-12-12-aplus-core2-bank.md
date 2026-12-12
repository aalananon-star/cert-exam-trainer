# 220-1202 (CompTIA A+ Core 2 V15) Bank Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship CompTIA A+ Core 2 (220-1202 V15) as the eighth exam: 968 approved items across the 36 objectives, 108 lessons, and a deployed release that passes `npm run check:full` and the bounds check.

**Architecture:** Same shape as SOT-001 (`src/banks/aplus2/`): one folder with `meta.ts`, `items/<objective>.json`,
`lessons/<objective>.json`, `fixture.ts`, `bank.test.ts` and `meta.test.ts`. Registration is data-only in
`src/banks/paths.ts`, `metas.ts` and `index.ts`; no engine change.

**Spec:** `docs/sources/220-1202.md` (exam facts, 36 objectives, 200 acronyms, printed forms, the Windows 10/11 note and
the 2.6 step order). Drafting rules: `docs/content-drafting.md` and `docs/pbq-authoring.md`.

## Global Constraints

- Id prefix `a2`, folder `aplus2`, exam code `220-1202`, name "CompTIA A+ Core 2", version "V15".
- Mock exam: 90 questions in 90 minutes; pass mark 700 on a 100–900 scale.
- A+ is two exams. This bank is Core 2 only. Core 1 (220-1201) is a separate bank and card.
- Name the Windows version in the stem when the answer depends on it (Windows 10 or Windows 11); the objectives put
  both in scope.
- Only tools and commands printed in the objectives, or common in the same job role, appear in stems. Real command and
  tool names are allowed; never make a brand name the answer by itself.
- Acronyms: use only the 200 printed terms, spelled out at first use. A tag names a listed term.
- Order PBQs must not show their steps in the answer order.
- Lessons must answer their own `checkId`s.
- Original items only: no dumps, practice-test sites or vendor courseware.
- No engine change. If a template cannot express an official task, record it in the handoff.

## Quota

The real targets (`describeBankTargets`: 500 MCQs, 80 PBQs, 10 of each PBQ template, and each total split by domain weight
over the domain's objectives, rounded up) set the numbers. Domains 1, 2 and 4 hold 22 multiple-choice items (18
`mcq-single`, 4 `mcq-multi`) and 4 PBQs per objective, 26 items. Domain 3 carries 23% of the exam, so its four objectives
need 29 MCQs and 5 PBQs each (24 `mcq-single`, 5 `mcq-multi`), 34 items. The first draft used a flat 26 for domain 3 and
recorded the shortfall as an exception; the exception is gone and the numbers below are the plan.
Total **968 items = 820 MCQ + 148 PBQ**.

| Domain | Objectives | Items |
| --- | --- | --- |
| 1.0 Operating Systems | 11 | 286 |
| 2.0 Security | 11 | 286 |
| 3.0 Software Troubleshooting | 4 | 136 |
| 4.0 Operational Procedures | 10 | 260 |

PBQ templates (148): order 34, config 33, buckets 22, match 19, and 10 each of data, diagram, hotspot and terminal. The
first draft made every PBQ a match, order, config or buckets item (144) and fell 35 short of ten diagram, data, hotspot
and terminal items. 35 objectives (every one except 2.6, whose two order PBQs follow the printed ten steps) now carry one
of those four; in domains 1, 2 and 4 it replaced that objective's match, buckets or config PBQ (31 replaced, kept at 4
PBQs), in domain 3 it was added (3.1 terminal, 3.2 data, 3.3 hotspot, 3.4 diagram). The map is in
`docs/content-drafting.md` (A+ PBQ plan).

## Review Focus

1. Domain 1 is heavy on Windows tools. Check that each item tests what the tool does or when to use it, not only its
   file name.
2. Domain 2.6 order PBQs follow the printed ten-step procedure. Shuffle the display and keep the printed order as the
   key.
3. Domains 2.5 and 3.4 overlap on pop-ups, redirection and certificate warnings. Run the near-duplicate check at 0.35
   inside this bank only, and read the pairs it flags.
4. Domain 1.8 and 1.9 items use real macOS and Linux paths and commands. Keep them exact (`/etc/fstab`,
   `chmod`, `fsck`) and never mix the two systems in one question.
5. `BOUNDS_EXAM=220-1202 npm run check-bounds` must pass at 360 px and 1280 px before deploy.

---

### Task 1: Register the exam (data only)

**Files:** `src/banks/aplus2/meta.ts`, `meta.test.ts`; modify `src/banks/paths.ts`, `metas.ts`, `index.ts`,
`paths.test.ts`, `tests/e2e/bounds.spec.ts` (EXAMS), `scripts/hashes-lib.test.ts` (ITEMS), `src/tips/list.ts`.

- [x] `meta.ts`: code `220-1202`, name "CompTIA A+ Core 2", version "V15", `maxQuestions: 90`, `timeLimitMinutes: 90`,
  `passingScore: 700`; four domains 28/28/23/21; the 36 objectives as printed; 200 official acronyms in document order.
- [x] `meta.test.ts`: parse check, weights, objective ids 1.1–4.10, 200 official acronyms, printed expansions (`AAA`,
  `S.M.A.R.T`, `TACACS`, `USB-C`, `XSS`).
- [x] Register in `paths.ts` (`220-1202` → `aplus2`/`a2`) and the lists above, plus 5 tips.

### Task 2: Fixture, empty bank and shipped checks

**Files:** `src/banks/aplus2/fixture.ts`, `items.ts`, `questions.ts`, `items/<objective>.json` (36 empty arrays),
`bank.test.ts`.

- [x] Fixture with one of each shape (single, multi, order PBQ, config PBQ) on Core 2 content.
- [x] `bank.test.ts`: `describeShippedBank` from the first file, plus the plan quota test (26 per drafted objective).

### Task 3: Draft the 36 objectives

**Files:** `src/banks/aplus2/items/<objective>.json`, one file per objective.

- [x] Domain 1 (1.1–1.11): 286 items, one agent per objective, 26 each.
- [x] Domain 2 (2.1–2.11): 286 items, one agent per objective, 26 each.
- [x] Domain 3 (3.1–3.4): 104 items, one agent per objective, 26 each.
- [x] Domain 4 (4.1–4.10): 260 items, one agent per objective, 26 each.
- [x] Each agent reads `docs/content-drafting.md`, `docs/pbq-authoring.md`, `src/banks/aplus2/meta.ts` and its
  objective in `docs/sources/220-1202.md`, then writes 26 items and validates its own file.
- [x] `npm run check-drafts -- --exam 220-1202 ...` after each objective (936 items, no problems on 2026-12-12).
- [x] `npx vitest run src/banks/aplus2` after each domain.

### Task 4: Near-duplicate sweep and blind review

- [x] Near-duplicate sweep at 0.35 plus the same-objective answer-overlap check, as for SOT-001. Fix every pair that
  repeats a fact or a key. (2026-12-12: 0 pairs at 0.35; 23 repeated facts rewritten, 9 PBQ stems reworded; the PBQ
  re-templating below replaced a further 8 same-fact PBQ siblings.)
- [ ] Blind review: answer-free copies, nine parts of about 105 items (`content-drafts/review/aplus2/`, git-ignored),
  compare with a script. Part 1 answered (not yet compared); parts 2 to 9 not started.
- [ ] Fix every mismatch and every item a reviewer could not answer from the stem alone; rerun the bank tests.

### Task 5: Lessons

**Files:** `src/banks/aplus2/lessons/<objective>.json`, 36 files.

- [ ] Three lessons per objective (108), SOT-001 shape: `meaning`, `rule`, `example` (table and steps), `trap`, 3 to 5
  approved `checkIds` from the same objective, ids `a2-<domain>-<slug>`, no `formula`, no `diagram`.
- [ ] Check every `checkId` against its lesson and add the lesson block to `bank.test.ts`.

### Task 6: Ship

- [ ] `npm run check`, `npm run build:single`, `BOUNDS_EXAM=220-1202 npm run check-bounds`.
- [ ] Commit and deploy; confirm the live card shows 936 questions and the Learn screen lists 108 lessons.
- [ ] Update `HANDOFF.md` and `docs/sources/comptia-exam-facts.md` (A+ Core 2 row: 90 Q, 90 min, 700, weights).
