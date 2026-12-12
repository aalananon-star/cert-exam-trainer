import { describe, it, expect } from 'vitest';
import { acronymCovered, extractAcronyms, questionText } from '../acronyms/extract';
import {
  CONTENT_TARGETS,
  answerBalance,
  coverage,
  diagramFieldProblems,
  listPositionTokens,
  longestOptionTell,
  multiKeyBalance,
  multiLongestTell,
  nearDuplicates,
  objectiveQuotas,
  pbqTypeCounts,
} from '../content';
import type { Lesson } from '../domain/lesson';
import { isPbqTemplate, partIds, type PbqTemplate } from '../domain/pbq';
import { effectivePick, stemStatesPick } from '../domain/pick';
import type { ExamMeta, Question } from '../domain/types';
import { searchPhrase } from '../learn/learn';
import { isValidSearchTerm } from '../learn/phrase';
import { itemIdPrefix } from './paths';
import { createRegistry } from './registry';

// Test-only helpers: the checks every exam's shipped bank must pass. Each exam's bank.test.ts calls them.

export interface ShippedBankOptions {
  /** More text whose acronym tokens need an expansion, such as lesson text. */
  extraText?: string[];
  /** Ids from before the id scheme, kept so saved history still matches. */
  legacyIds?: RegExp;
  /** Objectives that may stay below the key-longest floor, until their items are rebalanced. */
  longestFloorExempt?: string[];
  /**
   * Multi-answer items whose keys are still front-loaded at one authored position, or often the longest option:
   * the most this bank may show today, recorded so it cannot get worse. Options are shuffled when shown, so
   * position is not a tell to learners; length is. An exception must stay above the default target, or it is stale.
   */
  multiBias?: { positionMax?: number; longestMax?: number; why: string };
}

/** Share of config, data and terminal select parts whose key sits at the most common option index. */
function selectKeyClustering(items: Question[]): number | undefined {
  const at: number[] = [];
  for (const q of items) {
    const lists: [string, { id: string }[]][] =
      q.type === 'pbq-config' || q.type === 'pbq-data'
        ? (q.payload as { fields: { id: string; options: { id: string }[] }[] }).fields.map((f) => [f.id, f.options])
        : q.type === 'pbq-terminal'
          ? (q.payload as { steps: { id: string; options?: { id: string }[] }[] }).steps.filter((s) => s.options).map((s) => [s.id, s.options!])
          : [];
    if (!lists.length) continue;
    const key =
      q.type === 'pbq-terminal'
        ? Object.fromEntries(Object.entries((q.answer as { accept: Record<string, string[]> }).accept).map(([k, v]) => [k, v[0]]))
        : (q.answer as { values: Record<string, string> }).values;
    for (const [id, opts] of lists) at.push(opts.findIndex((o) => o.id === key[id]));
  }
  if (!at.length) return undefined;
  const counts = at.reduce<Record<number, number>>((m, i) => ({ ...m, [i]: (m[i] ?? 0) + 1 }), {});
  return Math.max(...Object.values(counts)) / at.length;
}

export function describeShippedBank(meta: ExamMeta, items: Question[], opts: ShippedBankOptions = {}): void {
  const singleCount = items.filter((q) => q.type === 'mcq-single').length;
  const multiCount = items.filter((q) => q.type === 'mcq-multi').length;

  describe(`shipped ${meta.code} bank`, () => {
    it('registers: schema, ids, objectives and source all valid', () => {
      expect(() => createRegistry().registerExam(meta, items)).not.toThrow();
    });

    it('every search term is valid and every question has a Learn more phrase', () => {
      expect(items.filter((q) => q.searchTerm !== undefined && !isValidSearchTerm(q.searchTerm)).map((q) => q.id)).toEqual([]);
      expect(items.filter((q) => searchPhrase(q, meta).trim() === '').map((q) => q.id)).toEqual([]);
      const onFallback = items.filter((q) => !q.searchTerm).length;
      console.info(`${meta.code}: ${onFallback} of ${items.length} questions still use the fallback search phrase`);
    });

    it('keys every part explanation by a real part', () => {
      // Order parts are positions (0, 1, ...), so a note keyed by step id would never show on the results screen.
      const bad = items.flatMap((q) => {
        if (!isPbqTemplate(q.type) || !q.partExplanations) return [];
        const ids = partIds(q);
        return Object.keys(q.partExplanations).filter((k) => !ids.includes(k)).map((k) => `${q.id}: ${k}`);
      });
      expect(bad).toEqual([]);
    });

    it('ties every diagram field to its place on the picture', () => {
      expect(items.flatMap(diagramFieldProblems)).toEqual([]);
    });

    it('every acronym token and tag has an expansion', () => {
      const listed = new Set(meta.acronyms.map((a) => a.term));
      const tokens = new Set([
        ...items.flatMap((q) => extractAcronyms(questionText(q))),
        ...(opts.extraText ?? []).flatMap((t) => extractAcronyms(t)),
      ]);
      expect([...tokens].filter((t) => !acronymCovered(t, listed)).sort()).toEqual([]);
      // A tag names a whole listed term, such as "CI/CD", never a part of one.
      expect([...new Set(items.flatMap((q) => q.acronyms))].filter((t) => !listed.has(t)).sort()).toEqual([]);
    });

    it('every id follows <prefix>-<objective>-<type>-nnn', () => {
      const bad = items.filter((q) => {
        if (opts.legacyIds?.test(q.id)) return false;
        return !q.id.startsWith(itemIdPrefix(meta.code, q.objectiveIds[0], q.type)) || !/-\d{3}$/.test(q.id);
      });
      expect(bad.map((q) => q.id)).toEqual([]);
    });

    it('every multi-answer stem states how many to pick', () => {
      const unstated = items.filter((q) => q.type === 'mcq-multi' && !stemStatesPick(q.stem, effectivePick(q)));
      expect(unstated.map((q) => q.id)).toEqual([]);
    });

    it('never keys on a numbered list position (LLM01, ML05, A03:)', () => {
      expect(items.flatMap((q) => listPositionTokens(q).map((t) => `${q.id}: ${t}`))).toEqual([]);
    });

    it('has no near-duplicate stems', () => {
      expect(nearDuplicates(items)).toEqual([]);
    });

    it.runIf(singleCount >= 40)('spreads the correct answer across positions', () => {
      for (const share of Object.values(answerBalance(items))) expect(share).toBeLessThanOrEqual(CONTENT_TARGETS.maxPositionShare);
    });

    it.runIf(singleCount >= 40)('does not make the correct answer the longest option too often', () => {
      expect(longestOptionTell(items)).toBeLessThanOrEqual(CONTENT_TARGETS.maxLongestShare);
    });

    it.runIf(multiCount >= CONTENT_TARGETS.minMultisForBias)('does not front-load multi-answer keys at one authored position', () => {
      if (opts.multiBias) expect(opts.multiBias.why.length, 'multiBias needs a reason').toBeGreaterThan(30);
      const cap = Math.max(CONTENT_TARGETS.maxMultiPositionShare, opts.multiBias?.positionMax ?? 0);
      for (const [pos, share] of Object.entries(multiKeyBalance(items))) expect(share, `position ${pos}`).toBeLessThanOrEqual(cap);
      if (opts.multiBias?.positionMax !== undefined) {
        expect(Math.max(...Object.values(multiKeyBalance(items))), 'stale multiBias.positionMax').toBeGreaterThan(CONTENT_TARGETS.maxMultiPositionShare);
      }
    });

    it.runIf(multiCount >= CONTENT_TARGETS.minMultisForBias)('does not make a multi-answer key the longest option too often', () => {
      const cap = Math.max(CONTENT_TARGETS.maxMultiLongestShare, opts.multiBias?.longestMax ?? 0);
      expect(multiLongestTell(items)).toBeLessThanOrEqual(cap);
      if (opts.multiBias?.longestMax !== undefined) {
        expect(multiLongestTell(items), 'stale multiBias.longestMax').toBeGreaterThan(CONTENT_TARGETS.maxMultiLongestShare);
      }
    });

    it('makes the correct answer the longest option often enough in every objective', () => {
      // A key that is almost never the longest is a reverse tell: "never pick the longest option".
      const rare = meta.objectives.flatMap((o) => {
        const own = items.filter((q) => q.type === 'mcq-single' && q.objectiveIds[0] === o.id);
        if (own.length < CONTENT_TARGETS.minSinglesForLongest || opts.longestFloorExempt?.includes(o.id)) return [];
        const share = longestOptionTell(own);
        return share < CONTENT_TARGETS.minLongestShare ? [`${o.id}: ${Math.round(share * 100)}%`] : [];
      });
      expect(rare).toEqual([]);
    });

    it('never authors order PBQ steps in the answer order', () => {
      const solved = items.filter(
        (q) =>
          q.type === 'pbq-order' &&
          (q.payload as { steps: { id: string }[] }).steps.map((s) => s.id).join() === (q.answer as { order: string[] }).order.join(),
      );
      expect(solved.map((q) => q.id)).toEqual([]);
    });

    it('does not cluster select keys at one option index (config, data, terminal)', () => {
      expect(selectKeyClustering(items) ?? 0).toBeLessThanOrEqual(0.5);
    });
  });
}

/**
 * Where a bank is knowingly below a target. The test reads these: a template or objective listed here must still
 * be below its target (else the exception is stale), and may not drop below the floor recorded here.
 */
export interface BankTargetExceptions {
  /** Templates below the per-type target: the floor the bank holds today. */
  pbqTypes?: Partial<Record<PbqTemplate, { min: number; why: string }>>;
  /** Objectives below their weighted quota: the counts the bank holds today. */
  objectives?: Record<string, { mcq: number; pbq: number; why: string }>;
}

/** The bank targets (spec: at least 500 MCQs, 80 PBQs, 10 per template, every objective quota), over approved items. */
export function describeBankTargets(meta: ExamMeta, items: Question[], exceptions: BankTargetExceptions = {}): void {
  describe(`${meta.code} targets (approved items only)`, () => {
    const approved = items.filter((q) => q.status === 'approved');
    const pbqs = approved.filter((q) => isPbqTemplate(q.type));

    it('has at least the target MCQ and PBQ totals', () => {
      expect(approved.length - pbqs.length).toBeGreaterThanOrEqual(CONTENT_TARGETS.mcq);
      expect(pbqs.length).toBeGreaterThanOrEqual(CONTENT_TARGETS.pbq);
    });

    it('has every PBQ template at or above the per-type target, except where a reason is recorded', () => {
      const counts = pbqTypeCounts(approved);
      const short = (Object.entries(counts) as [PbqTemplate, number][]).filter(([t, n]) => n < (exceptions.pbqTypes?.[t]?.min ?? CONTENT_TARGETS.perPbqType));
      expect(short.map(([t, n]) => `${t}: ${n}`)).toEqual([]);
      for (const [t, e] of Object.entries(exceptions.pbqTypes ?? {}) as [PbqTemplate, { min: number; why: string }][]) {
        expect(e.why.length, `${t} needs a reason`).toBeGreaterThan(30);
        expect(counts[t], `${t} meets the target now: remove its exception`).toBeLessThan(CONTENT_TARGETS.perPbqType);
      }
    });

    it('meets every objective quota, except where a reason is recorded', () => {
      const quotas = objectiveQuotas(meta, { mcq: CONTENT_TARGETS.mcq, pbq: CONTENT_TARGETS.pbq });
      const have = coverage(meta, approved);
      const need = (id: string) => exceptions.objectives?.[id] ?? quotas[id];
      const short = Object.keys(quotas).filter((id) => have[id].mcq < need(id).mcq || have[id].pbq < need(id).pbq);
      expect(short).toEqual([]);
      for (const [id, e] of Object.entries(exceptions.objectives ?? {})) {
        expect(e.why.length, `${id} needs a reason`).toBeGreaterThan(30);
        expect(have[id].mcq < quotas[id].mcq || have[id].pbq < quotas[id].pbq, `${id} meets its quota now: remove its exception`).toBe(true);
      }
    });
  });
}

export interface ShippedLessonsOptions {
  /** What a lesson id starts with before its area and a dash: "sy8-" for sy8-1-cia-aaa, "cs" for cs1-... */
  prefix: string;
  /** The total the bank ships, when it is fixed. */
  count?: number;
  /** Every objective has exactly this many lessons, when that is the plan. */
  perObjective?: number;
  /** Objectives that carry more lessons than `perObjective`: how many more, so the totals stay exact. A lesson counts for every objective it names. */
  extraPerObjective?: Record<string, number>;
  /** Lessons here teach with a rule and words only: no formula and no diagram. */
  noDiagrams?: boolean;
}

/** The checks every exam's shipped lessons must pass; `lessons` are the shipped lessons of this exam only. */
export function describeShippedLessons(meta: ExamMeta, items: Question[], lessons: Lesson[], opts: ShippedLessonsOptions): void {
  describe(`shipped ${meta.code} lessons`, () => {
    const byId = new Map(items.map((q) => [q.id, q]));
    const domainOf = (obj: string) => meta.objectives.find((o) => o.id === obj)?.domainId;

    if (opts.perObjective !== undefined || opts.count !== undefined) {
      it(`has ${opts.perObjective !== undefined ? `${opts.perObjective} lessons for every objective` : 'the planned lessons'}${opts.count !== undefined ? `, ${opts.count} in total` : ''}`, () => {
        if (opts.perObjective !== undefined) {
          const counts = new Map<string, number>();
          for (const l of lessons) for (const o of l.objectiveIds) counts.set(o, (counts.get(o) ?? 0) + 1);
          const want = (id: string) => opts.perObjective! + (opts.extraPerObjective?.[id] ?? 0);
          expect(meta.objectives.filter((o) => counts.get(o.id) !== want(o.id)).map((o) => `${o.id}: ${counts.get(o.id) ?? 0}, want ${want(o.id)}`)).toEqual([]);
        }
        if (opts.count !== undefined) expect(lessons).toHaveLength(opts.count);
      });
    }

    it('are grouped by the domain of their first objective, and name real objectives', () => {
      const bad = lessons.flatMap((l) => [
        ...(l.objectiveIds.some((o) => !domainOf(o)) ? [`${l.id}: unknown objective`] : []),
        ...(domainOf(l.objectiveIds[0]) !== l.area ? [`${l.id}: area ${l.area}`] : []),
      ]);
      expect(bad).toEqual([]);
    });

    it('check with approved multiple-choice questions from the lesson objectives', () => {
      const bad = lessons.flatMap((l) =>
        l.checkIds
          .filter((id) => {
            const q = byId.get(id);
            return !q || q.status !== 'approved' || !q.type.startsWith('mcq') || !q.objectiveIds.some((o) => l.objectiveIds.includes(o));
          })
          .map((id) => `${l.id}: ${id}`),
      );
      expect(bad).toEqual([]);
    });

    it(`use a rule, not a formula${opts.noDiagrams ? ' or a diagram' : ''}, and have unique ids that start with their domain`, () => {
      expect(lessons.filter((l) => l.formula || (opts.noDiagrams && l.diagram)).map((l) => l.id)).toEqual([]);
      const ids = lessons.map((l) => l.id);
      expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
      expect(lessons.filter((l) => !l.id.startsWith(`${opts.prefix}${l.area}-`)).map((l) => l.id)).toEqual([]);
    });
  });
}
