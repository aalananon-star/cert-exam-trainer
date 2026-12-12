import { describe, expect, it } from 'vitest';
import { lessonText } from '../../domain/lesson';
import { primerText } from '../../domain/primer';
import { shownTopics } from '../../primer/match';
import { shippedLessons } from '../lessons';
import { describeBankTargets, describeShippedBank, describeShippedLessons } from '../shippedChecks';
import { shippedItems } from '../sources';
import { sy801Meta } from './meta';

const sy801Items = await shippedItems('sy801');
const lessons = await shippedLessons(sy801Meta.code);

// Checks on the shipped SY0-801 bank, including the locked content targets.
// The command primer topics shown for this bank must pass its acronym list too, and so must the lessons.
describeShippedBank(sy801Meta, sy801Items, {
  extraText: [...lessons.map(lessonText), ...shownTopics(sy801Items).map(primerText)],
  multiBias: {
    positionMax: 0.87,
    longestMax: 0.68,
    why: 'Authored multi-answer keys sit first in most items and are the longest option in 68%; options are shuffled when shown. Rebalance when the items are next revised.',
  },
});
describeBankTargets(sy801Meta, sy801Items);
describeShippedLessons(sy801Meta, sy801Items, lessons, { prefix: 'sy8-', perObjective: 3, count: 81, noDiagrams: true });

// The plan's quota: 30 items for each objective, and 32 for the three domain 1 objectives, which the
// weighted minimum in describeBankTargets needs at 27 MCQ and 5 PBQ each. The bank totals 817 items: the 816 shipped,
// plus one terminal PBQ for 3.2 that replaced the log-analysis terminal moved to 2.5 (sy8-3-2-terminal-001 became sy8-2-5-terminal-001).
describe('SY0-801 plan targets (approved items only)', () => {
  const approved = sy801Items.filter((q) => q.status === 'approved');
  const own = (id: string) => approved.filter((q) => q.objectiveIds[0] === id);

  it('has at least 30 items for every objective', () => {
    const short = sy801Meta.objectives.flatMap((o) => {
      const n = own(o.id).length;
      return n >= 30 ? [] : [`${o.id}: ${n}`];
    });
    expect(short).toEqual([]);
  });

  it('has 817 approved items in total', () => {
    expect(approved).toHaveLength(817);
  });

  it('insists on approved status, so no item stops at draft', () => {
    expect(sy801Items.filter((q) => q.status !== 'approved').map((q) => q.id)).toEqual([]);
  });
});
