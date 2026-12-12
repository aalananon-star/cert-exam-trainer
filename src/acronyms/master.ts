import type { ExamMeta } from '../domain/types';
import { MASTER } from './masterData';

/**
 * The central acronym table (spec 2026-10-31 exam-cards-and-acronym-table-design).
 *
 * One entry per term. An entry lists the meanings the letters can have, and which exams use the term:
 *  - `official`: printed in that exam's objectives; `community`: ours.
 *  - `use` picks the meanings the exam uses (the first is the main one, the rest become "also:" meanings);
 *    it defaults to the entry's first meaning.
 *  - `form` is the exam's own printed wording when it differs from the meaning's expansion, kept as printed;
 *    the meaning's expansion then shows as an alternate.
 *  - `alternates` replaces the meaning's own alternates for that exam when the field's usual variants differ by exam.
 *  - `note` says why a printed wording is kept when it reads oddly.
 *
 * Each exam's `meta.acronyms` is generated from this table by `acronymsFor`, so the acronym tester, the lists and the
 * content tests all read one source.
 */
export interface Meaning {
  /** Stable within the term; exams refer to it in `use`. */
  id: string;
  expansion: string;
  /** Other wordings of this same meaning; typed answers accept them too. */
  alternates?: string[];
}

export interface ExamUseDetail {
  source: 'official' | 'community';
  use?: string[];
  form?: string;
  alternates?: string[];
  /** Why the exam's wording is kept although it reads oddly. For the owner; never shown to learners. */
  note?: string;
}

export type ExamUse = 'official' | 'community' | ExamUseDetail;

export interface MasterEntry {
  term: string;
  meanings: Meaning[];
  /** Exam code -> how that exam uses the term. */
  exams: Record<string, ExamUse>;
}

export type ExamAcronym = ExamMeta['acronyms'][number];

/** Rough fold (case and punctuation), the same one the meta schema uses to catch a repeated meaning. */
export const foldMeaning = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '');

const detail = (u: ExamUse): ExamUseDetail => (typeof u === 'string' ? { source: u } : u);

function meaningById(entry: MasterEntry, id: string): Meaning {
  const m = entry.meanings.find((x) => x.id === id);
  if (!m) throw new Error(`acronym ${entry.term}: no meaning "${id}"`);
  return m;
}

/** The exam-facing entry for one term, or undefined when the exam does not use it. */
export function deriveAcronym(entry: MasterEntry, code: string): ExamAcronym | undefined {
  const raw = entry.exams[code];
  if (!raw) return undefined;
  const u = detail(raw);
  const ids = u.use ?? [entry.meanings[0].id];
  const primary = meaningById(entry, ids[0]);
  const expansion = u.form ?? primary.expansion;
  const seen = new Set([foldMeaning(expansion)]);
  const alternates: string[] = [];
  const add = (text: string) => {
    if (seen.has(foldMeaning(text))) return;
    seen.add(foldMeaning(text));
    alternates.push(text);
  };
  if (u.alternates) {
    u.alternates.forEach(add);
  } else {
    if (u.form) add(primary.expansion);
    primary.alternates?.forEach(add);
  }
  ids.slice(1).forEach((id) => add(meaningById(entry, id).expansion));
  return { term: entry.term, expansion, ...(alternates.length ? { alternates } : {}), source: u.source };
}

/** Official entries first, then community; each group in term order. */
export function deriveList(entries: readonly MasterEntry[], code: string): ExamAcronym[] {
  const mine = entries.flatMap((e) => {
    const a = deriveAcronym(e, code);
    return a ? [a] : [];
  });
  const byTerm = (a: ExamAcronym, b: ExamAcronym) => (a.term < b.term ? -1 : a.term > b.term ? 1 : 0);
  const official = mine.filter((a) => a.source === 'official').sort(byTerm);
  const community = mine.filter((a) => a.source === 'community').sort(byTerm);
  return [...official, ...community];
}

/** The acronym list of one exam, as `meta.acronyms` wants it. */
export function acronymsFor(code: string): ExamAcronym[] {
  return deriveList(MASTER, code);
}

/** Problems with the table itself (an empty list is a pass); the tests and the build read this. */
export function masterProblems(entries: readonly MasterEntry[], examCodes: readonly string[]): string[] {
  const problems: string[] = [];
  const terms = new Set<string>();
  for (const e of entries) {
    if (terms.has(e.term)) problems.push(`${e.term}: listed twice`);
    terms.add(e.term);
    if (!e.meanings.length) problems.push(`${e.term}: no meanings`);
    const ids = new Set<string>();
    for (const m of e.meanings) {
      if (ids.has(m.id)) problems.push(`${e.term}: repeats the meaning id "${m.id}"`);
      ids.add(m.id);
    }
    const referenced = new Set<string>();
    const codes = Object.keys(e.exams);
    if (!codes.length) problems.push(`${e.term}: no exam uses it`);
    for (const code of codes) {
      if (!examCodes.includes(code)) problems.push(`${e.term}: unknown exam "${code}"`);
      const u = detail(e.exams[code]);
      for (const id of u.use ?? [e.meanings[0]?.id]) {
        if (!ids.has(id)) problems.push(`${e.term}: ${code} uses the unknown meaning "${id}"`);
        referenced.add(id);
      }
      const primary = e.meanings.find((m) => m.id === (u.use ?? [e.meanings[0]?.id])[0]);
      if (u.form && u.form === primary?.expansion) problems.push(`${e.term}: ${code} has a form that is just the expansion`);
    }
    for (const m of e.meanings) if (!referenced.has(m.id)) problems.push(`${e.term}: no exam uses the meaning "${m.id}"`);
  }
  return problems;
}
