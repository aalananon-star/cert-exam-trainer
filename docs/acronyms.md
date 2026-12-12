# Acronyms

## The central table

All acronyms live in one table, `src/acronyms/masterData.ts` (types, rules and the derivation in `src/acronyms/master.ts`). It is the spec's master table (`docs/superpowers/specs/2026-10-31-exam-cards-and-acronym-table-design.md`): one entry per term, listing the meanings the letters can have and which exams use the term.

```ts
one('SAML', 'Security Assertion Markup Language', {
  'CS0-004': C,                                                                  // community: ours
  'SY0-801': { source: 'official', form: 'Security Assertions Markup Language' }, // printed so in the objectives
});
{ term: 'ESD', meanings: [{ id: 'electrostatic', expansion: 'Electrostatic Discharge' }, { id: 'shutdown', expansion: 'Emergency Shutdown' }],
  exams: { '220-1202': O, 'SOT-001': { source: 'official', use: ['shutdown', 'electrostatic'] } } }
```

Each exam's `meta.acronyms` (`src/banks/<exam>/meta.ts`) is `acronymsFor('<exam code>')`: generated from the table, official entries first, then community, each by term. The acronym tester, the lists, the quizzes and the content tests all read that one list. Each derived entry still has a `term`, an `expansion`, optional `alternates` and a `source`:

- `official`: printed in the exam objectives PDF.
- `community`: written or verified by us. These cover acronyms found in our questions or in public study resources.

An exam entry in the table has:

- `source`: `official` or `community` (the bare strings `O` and `C` are shorthand).
- `use`: the meaning ids the exam uses. The first is the main expansion; the others show as "also" and a typed answer accepts them. Default: the term's first meaning.
- `form`: the exam's own printed wording, when it differs from the table's expansion. It is kept as printed; the table's expansion shows as an alternate. Only printed (official) entries may carry one, or a community entry with a `note` (MTTR, where each exam reads it differently).
- `alternates`: replaces the meaning's alternates for that exam. Rare.
- `note`: why a printed wording that reads oddly is kept (CAC, WISP, NAS and RADIUS in 220-1202). For the owner; never shown.

Rules (`masterProblems`, checked by `src/acronyms/master.test.ts`): a term appears once; every meaning is used by some exam; every `use` names a real meaning; a `form` differs from the expansion; no derived entry repeats an expansion or alternate; the meta schema also rejects `undefined`, `null`, `TBD` or an empty meaning.

To add or change an acronym, edit the table, not the meta files. One expansion per term across exams: when two exams print different wordings, keep the table's wording (the most common printed one) and give the other exam a `form`. Letters that mean different things (ESD, MAC, AIS, IP, IPS, IR, PCI, NAS, MDM, RFI, SAS) are separate meanings in one entry; an exam lists the ones it uses.

## Common terms in every list (owner rule, 2026-12-11)

A term the bank uses, or spells out in full, must be in that exam's list with its expansion. Do not leave a common acronym out because the text only writes the words, and do not leave it out because the text only writes the letters.

Each exam also carries the everyday acronyms for its own field as `community` entries, even before an item uses them: for example AES, DES, SHA, RSA, HMAC, TCP, UDP, HTTPS, URL, API, RBAC and ACL on the security exams, and RAID, NAS, SAN, SMB and iSCSI on the database exams. The content test below catches a used token that has no entry; it cannot catch a term that is only spelled out. A one-off sweep over every bank's items and lessons (spelled-out expansions of table terms that an exam does not list) was run on 2026-12-12 for the eight exams; the terms the audit named were added (SOT: RBAC, DAC, ICS, PCAP, AP, DR, BC, HA, DB, SDS, NAT, AUP, EOL; 220-1202: ext4, IPv4, AV, ICMP, TTL, UTC, PID, ID; DS0-002: IdP, OAuth, TTX, RegEx, SLO, CHD, EU, EOL; SY0-801: IR, VM, TTX, AV, IdP, MAC, DAC, IRP, RCA, SSD, OOB). The sweep still finds plain words that are also acronyms (database, receiver, identification) in other exams; those are left out on purpose.

## Alternate meanings

An entry may also carry `alternates`: other expansions of the same letters that mean the same idea in that exam (owner rule, 2026-11-01). Example: MTTR is listed as "Mean Time to Recovery", with "Mean Time to Repair" and "Mean Time to Restore" as alternates.

- CompTIA never asks learners to type an expansion. The typed quiz exists for practice, so it accepts the expansion or any alternate. Learners should not lose a point for a variant the field also uses.
- The full list, flashcard backs, cram cards, quiz feedback and results show them as "Expansion (also: A; B)".
- Choice quizzes show the main expansion only, and a distractor never reads as one of the answer's alternates.
- An alternate must not repeat the expansion or another alternate; the schema checks this, ignoring case and punctuation.
- Letters that mean different things are separate meanings in the central table, not alternates of one meaning. An exam that uses both lists the second as an "also" meaning (SecOT+ ESD: Emergency Shutdown, also Electrostatic Discharge); an exam that uses only one lists only that one (DataSys+ MAC is Mandatory Access Control only, so Media Access Control is not shown there). A meaning no exam uses is not in the table.
- User acronyms (`mine`) have no alternates.

Drafting: `npm run alternate-acronyms -- --exam <code> [--out <file.json>] [--terms A,B]` asks local Ollama for same-idea variants of every built-in entry and drops any whose initials do not spell the term. Claude checks the remaining candidates against the exam's intent and copies the good ones into the table (`alternates` on the meaning). Report: `_WorkingData/alternates-<exam>.json`.

The user's own list (`mine`) is stored locally in the setting `userAcronyms:<exam>`. It is never bundled. Terms are stored trimmed and upper-cased, one entry per term. A term the built-in list already has is refused. Deleting a term keeps its review history, so adding it again picks up its old schedule. The acronym screen suggests terms found in the user's questions that the list does not cover yet.

## Content check

`src/acronyms/content.test.ts` runs with `npm run test`, and therefore with `npm run check:full` (and with `npm run check:quick` whenever a file it imports changed). For every registered exam it fails if:

- any token found in a bundled question (stem, explanation, part explanations, or any string in the payload) has no entry,
- any token found in a bundled lesson has no entry, or
- any term in a question's `acronyms` tag has no entry.

The failure lists the missing terms. `describeShippedBank` (in `src/banks/shippedChecks.ts`) runs the same token check for its `extraText`: each bank test passes the lessons and the command primer topics shown for that bank, so a primer topic that uses ICMP or TTL fails until the exam lists it. Question `searchTerm`s and tips are not scanned.

## Token rule

`extractAcronyms` (in `src/acronyms/extract.ts`) counts a word as a token when it:

- is 2–8 characters long, made of `A–Z` and `0–9`, and starts with a letter
- has at least two capital letters

A trailing lower-case `s` is treated as a plural and dropped, so `APIs` counts as `API`.

Mixed-case terms such as `IPv4` are not picked up automatically, but they can be listed by hand.

Text in backticks (inline code or a fenced block, see `src/domain/richText.ts`) is skipped: identifiers such as `PATH` are not acronyms.

## Fixing a failing check

- **The token is a real acronym:** add the exam to its entry in `src/acronyms/masterData.ts` (or add a new `one(...)` line) as `community`, with an expansion we have written or verified. Mixed-case tokens the extractor skips (`ext4`, `IPv4`) are listed by hand the same way.
- **The token is not an acronym:** add it to `NOT_ACRONYMS` in `src/acronyms/extract.ts`. Examples are a SQL keyword, a log level, or a word in capitals for emphasis.

## Harvester (dev-only)

Two scripts find acronyms that the exam list is missing. Neither ships in the app, and neither edits the bank.

1. `npm run harvest-acronyms -- --sources <file.json> [--out <report.json>] [--no-dumps] [--delay-ms 5000]`
   - The sources file is `{ "exam": "DA0-002", "sources": [{ "id", "url", "kind": "study" | "discussion" | "dump" }] }`. See `docs/sources/harvest-sources.example.json`.
   - Dump sources are included by default (owner decision); `--no-dumps` skips them.
   - It fetches one page at a time, waits at least 5 seconds (or the Crawl-delay in robots.txt) between requests to a site, obeys robots.txt, and skips a site whose robots.txt cannot be read.
   - Page text is discarded as soon as its tokens are counted. The report (default `_WorkingData/harvest-<exam>.json`) holds terms, counts and source ids only.
2. `npm run expand-acronyms -- --report <harvest.json> [--out <file.json>] [--model qwen3.6:27b] [--min-count 1] [--terms A,B]`
   - Asks the local Ollama model for each missing term's expansion. The prompt names the exam's domain titles, so the model judges terms against that exam's field. It marks a term `flag` when it is off-topic (cert codes, vendors, site names) or unsure.
   - A batch of 25 whose reply is not valid JSON comes back as `no answer` for every term in it. Rerun those terms (and any flag worth a second look) with `--terms` and a separate `--out`.
   - A local check flags any expansion whose initials cannot spell the term.
3. A person (or Claude) reviews the `ok` rows and adds the sensible, on-topic ones to the central table as `community`. Doubtful terms are listed in HANDOFF.

Results:

- AT0-001 (2026-11-01): 16 sources (certificationpractice and both Udemy pages refused), 651 unlisted terms, 477 at count 2 or more. The first run used a Data+-only prompt and lost several batches to `no answer`; a `--terms` rerun of 164 terms with the exam's domains in the prompt marked 32 more `ok`. Kept 37 as `community` (see `src/banks/autoops/meta.ts`).
- CY0-001 (2026-10-31): 17 sources (11 study, 6 dump; ISO skipped by robots.txt), 396 unlisted terms. Ollama marked 45 `ok` and 351 `flag`. Kept 6 as `community`: BC, CBA, CIS, CUI, DMCA, SSL. Most of the rest were cert or exam codes, vendor and product names, plain words and page text.

Keep real source lists and reports in `_WorkingData/` (gitignored). Never commit them.
