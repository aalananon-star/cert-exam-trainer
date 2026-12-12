# Next exams queue: A+, Cloud+, Linux+, Network+, PenTest+, Server+

**Goal:** name the next six certifications and the exact exam version to build for each, in the order to build
them, using only the newest live version. No bank is started by this plan. Each build gets its own plan of the shape
used for SOT-001 (`docs/superpowers/plans/2026-12-11-sot-001-bank.md`).

**Rule for this queue:** a version goes in the queue only if it is the one CompTIA sells today, and only if it stays
on sale long enough to finish the build and still be worth studying. A version with a successor already on the
roadmap inside the next few months is held until the successor's objectives are final.

## Versions checked on 2026-12-12

| Certification | Code | Version | Launched | Off sale | Questions | Minutes | Pass |
| --- | --- | --- | --- | --- | --- | --- | --- |
| A+ Core 1 | 220-1201 | V15 | 2025-03-25 | est. 2028 | 90 | 90 | 675 |
| A+ Core 2 | 220-1202 | V15 | 2025-03-25 | est. 2028 | 90 | 90 | 700 |
| Linux+ | XK0-006 | V8 | 2025-07-15 | est. 2028 | 90 | 90 | 720 |
| PenTest+ | PT0-003 | V3 | 2024-12-17 | est. 2027 | 90 | 165 | 750 |
| Cloud+ | CV0-004 | V4 | 2024-09-24 | est. 2027 | 90 | 90 | 750 |
| Network+ | N10-009 | V9 | 2024-06-20 | est. 2027 | 90 | 90 | 720 |
| Server+ | SK0-005 | V5 | 2021-05-18 | none published | 90 | 90 | 750 |

The old versions are already gone or will be: A+ V14 retired 2025-09-25, PenTest+ V2 retired 2025-06-17,
Linux+ V7 passed its own end date, and Network+ N10-008 is no longer sold. Register only the codes above.

### Successors on CompTIA's roadmap (checked 2026-12-12)

| Next version | Code | CompTIA timing | Effect on this queue |
| --- | --- | --- | --- |
| Network+ V10 | N10-010 | general availability April to June 2027 | Hold Network+ |
| Server+ V6 | SK0-006 | beta 2026-11-12 to 2027-02-04, launch Summer 2027 | Hold Server+ |
| Cloud+ V5 | CV0-005 | July to September 2027 | Build CV0-004 now |
| PenTest+ V4 | PT0-004 | October to December 2027 | Build PT0-003 now |
| SecurityX V6 | CAS-006 | October to December 2027 | not in this queue |

Dates on the CompTIA roadmap can move. Check the roadmap and the exam page again on the day a build starts.

## Queue order

| # | Build | Bank | Why this place | Start |
| --- | --- | --- | --- | --- |
| 1 | A+ Core 2, 220-1202 | `aplus2` | Longest life of the six (est. 2028), and the app has no entry-level exam. Core 2 carries the security and operating system topics an OT or SOC learner revises. | now |
| 2 | A+ Core 1, 220-1201 | `aplus1` | Same version and same shelf life. Build after Core 2 so the hardware-heavy bank lands on a proven A+ shape. | after 1 |
| 3 | Linux+ XK0-006 | `linux` | Est. 2028, and it feeds the Linux parts of PenTest+ and Cloud+. | after 2 |
| 4 | PenTest+ PT0-003 | `pentest` | Est. 2027 with the successor late in 2027, so a 2026 build keeps about a year of use. It pairs with the existing CySA+ bank. | after 3 |
| 5 | Cloud+ CV0-004 | `cloud` | Est. 2027, successor July to September 2027. Build it only after A+, Linux+ and PenTest+ are shipped; if the calendar slips past 2027-04, re-check for CV0-005 first. | after 4 |
| 6 | Network+ N10-010 | `network` | **Held.** N10-009 has about six months left, and V10 lands April to June 2027. Start when the V10 objectives are final, then build against N10-010. | after 2027 objectives publish |
| 7 | Server+ SK0-006 | `server` | **Held.** SK0-005 is from 2021 and V6 launches Summer 2027 with new domains. Building SK0-005 would ship an old exam. Start when the SK0-006 objectives are final. | after 2027 objectives publish |

If the owner wants a Network+ bank sooner, build N10-009 as a short-lived bank and accept a rebuild in 2027. Say so
before the build starts, because the quota work does not carry over between versions.

## A+ is two exams, not one

A+ is two separate appointments, 220-1201 and 220-1202, each with its own objectives, its own pass mark and its own
score report. The app gives each exam code its own bank and its own card.

- Recommended: two cards, `CompTIA A+ Core 1 (220-1201)` and `CompTIA A+ Core 2 (220-1202)`, two banks.
- Alternative: one card that offers both, which needs an engine change and a change to the progress and cram screens.
  Do not choose this without a separate plan.

## Size of each build

Follow SOT-001: one item file per objective, 26 items per objective (18 single, 4 multi, 4 PBQs), about 60 to 100
lessons at three per objective. The objective count comes from that exam's objectives PDF, so the total is set at
kickoff; expect 600 to 800 items per bank.

Work per bank, from the SOT-001 run: draft, near-duplicate sweep, blind review, lessons, copy review, checkId audit,
ship. Plan on the same eight steps and the same gate tests.

## What each build needs before it starts

1. The objectives PDF, downloaded by the owner into `_WorkingData/<cert>/`, with its document version and date.
2. `docs/sources/<code>.md` written from that PDF: objective titles, domain weights, the printed acronym list, the
   exam facts. Verify every figure against the PDF. The survey in `docs/sources/comptia-exam-facts.md` is a starting
   point, not a source.
3. Registration in `src/banks/paths.ts` (code to folder and id prefix), `metas.ts`, `index.ts`, `paths.test.ts`,
   `registry.test.ts`, `tests/e2e/bounds.spec.ts` and `scripts/hashes-lib.test.ts`.
4. Five to ten tips in `src/tips/list.ts`, or the tip test fails.
5. A plan file of its own, with the quota, the checks and the ship steps.

## Weight gaps to close at kickoff

The survey has weights for some of these exams and marked gaps for others. Take all of them from the PDF.

- **220-1201:** Mobile Devices 13, Networking 23, Hardware 25, Virtualization and Cloud Computing 11, Hardware and
  Network Troubleshooting 28. One third-party source.
- **220-1202:** Operating Systems 28, Security 28, Software Troubleshooting 23, Operational Procedures 21. One
  third-party source.
- **N10-009:** Networking Concepts 23, Network Implementation 20, Network Operations 19, Network Security 14, Network
  Troubleshooting 24. Sources differ.
- **XK0-006:** Services and User Management 20, Security 18, Automation, Orchestration, and Scripting 17,
  Troubleshooting 22, and System Management found only by subtraction.
- **CV0-004:** Cloud Architecture 23, Deployment 19, Security 19, Operations 17, Troubleshooting 12, DevOps
  Fundamentals 10. One third-party source; others disagree.
- **PT0-003:** Engagement Management 13, Reconnaissance and Enumeration 21, Vulnerability Discovery and Analysis 17,
  Attacks and Exploits 35, Post-exploitation and Lateral Movement 14. Cited by two prep sites; verify on the PDF.
- **SK0-005:** Server Hardware Installation and Management 18, Server Administration 28, two domains not found.
  Needed only if the owner overrides the hold.

## Re-check dates

- 2027-01-15: confirm N10-010 and SK0-006 objective status, and that CV0-005 is still Q3 2027.
- On the day each build starts: re-read the CompTIA exam page and the product roadmap, and confirm the code is still
  the one on sale.

## Sources

- <https://www.comptia.org/en/certifications/pentest>
- <https://www.comptia.org/en-us/certifications/linux>
- <https://www.comptia.org/en-us/certifications/network>
- <https://www.comptia.org/en-us/blog/help-shape-the-next-comptia-server-certification>
- <https://www.comptia.org/en-us/certifications/cloud>
- <https://getcertiy.com/guides/comptia-certifications-2026>
- <https://candidatesprep.com/blog/certification-exam-changes-2027>
