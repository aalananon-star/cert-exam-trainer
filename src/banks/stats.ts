import shipped from 'virtual:bank-stats';
import { bankFor, BANKS } from './paths';
import { fixtureContent } from './sources';

/** What the app shows about a bank before it fetches the bank: counts of its items and lessons. */
export interface BankStat {
  /** Approved questions, which every build serves. */
  approved: number;
  /** Questions that are not approved yet, which only a dev build serves. */
  drafts: number;
  lessons: number;
}

/**
 * The counts of a fixture build come from its fixed fixture content (a few items per exam, one lesson set). Every other
 * build gets them from `virtual:bank-stats` (scripts/bank-stats.ts), which reads the bank files when the app is built.
 */
function fixtureStat(code: string): BankStat | undefined {
  if (!BANKS[code]) return undefined;
  const questions = fixtureContent.questions[`./${bankFor(code).dir}/fixture.ts`] ?? [];
  const approved = questions.filter((q) => q.status === 'approved').length;
  const lessons = Object.values(fixtureContent.lessons)
    .flat()
    .filter((l) => (l as { exam?: string }).exam === code).length;
  return { approved, drafts: questions.length - approved, lessons };
}

export function bankStat(code: string): BankStat | undefined {
  return import.meta.env.VITE_BANK === 'fixture' ? fixtureStat(code) : shipped[code];
}

/** How many stock questions the app serves for an exam (a dev build serves drafts too): what getBundledQuestions returns. */
export function stockCount(code: string): number {
  const s = bankStat(code);
  return s ? s.approved + (import.meta.env.DEV ? s.drafts : 0) : 0;
}

/** How many lessons an exam has, so a page can offer Learn without fetching them. */
export function lessonCount(code: string): number {
  return bankStat(code)?.lessons ?? 0;
}
