import { describe, expect, it } from 'vitest';
import { lessonText } from '../../domain/lesson';
import { isPbqTemplate } from '../../domain/pbq';
import { primerText } from '../../domain/primer';
import { shownTopics } from '../../primer/match';
import { shippedLessons } from '../lessons';
import { describeBankTargets, describeShippedBank, describeShippedLessons } from '../shippedChecks';
import { shippedItems } from '../sources';
import { aplus2Meta } from './meta';

const aplus2Items = await shippedItems('aplus2');
const lessons = await shippedLessons(aplus2Meta.code);

// Checks on the shipped 220-1202 bank, including the locked content targets.
// The lesson text and the command primer topics shown for this bank must pass the acronym list too.
describeShippedBank(aplus2Meta, aplus2Items, {
  extraText: [...lessons.map(lessonText), ...shownTopics(aplus2Items).map(primerText)],
  multiBias: {
    positionMax: 0.76,
    why: 'Authored multi-answer keys sit first in 75% of items; options are shuffled when shown. Rebalance before release.',
  },
});

// The bank meets every content target with no exception: at least 500 MCQs and 80 PBQs, 10 of each PBQ template, and the
// weighted quota for every objective. Domain 3 (23% of the exam) is weighted above domains 1, 2 and 4, so each of 3.1 to 3.4
// holds 29 MCQs and 5 PBQs (see the plan quota test below).
describeBankTargets(aplus2Meta, aplus2Items);
// The plan (Task 5) ships three lessons per objective, 108 in all, with no formula and no diagram: switch on
// `perObjective: 3, count: 108` when they land.
describeShippedLessons(aplus2Meta, aplus2Items, lessons, { prefix: 'a2-', noDiagrams: true });

describe('220-1202 bank plan', () => {
  it('keeps only approved items', () => {
    expect(aplus2Items.filter((q) => q.status !== 'approved').map((q) => q.id)).toEqual([]);
  });

  // The plan quota: 22 MCQs (18 single, 4 multi) and 4 PBQs for every objective of domains 1, 2 and 4 (26 items), and 29 MCQs
  // (24 single, 5 multi) and 5 PBQs for each of 3.1 to 3.4 (34 items), because domain 3 carries 23% of the exam. The
  // ten-per-template PBQ target is met by giving 35 objectives one diagram, data, hotspot or terminal PBQ (2.6 keeps its
  // printed ten-step order PBQs).
  it('gives every objective its planned MCQs and PBQs, and no objective overshoots', () => {
    const counts = new Map<string, { mcq: number; pbq: number }>();
    for (const o of aplus2Meta.objectives) counts.set(o.id, { mcq: 0, pbq: 0 });
    for (const q of aplus2Items) counts.get(q.objectiveIds[0])![isPbqTemplate(q.type) ? 'pbq' : 'mcq']++;
    const off = [...counts]
      .map(([id, c]) => {
        const want = id.startsWith('3.') ? { mcq: 29, pbq: 5 } : { mcq: 22, pbq: 4 };
        return c.mcq === want.mcq && c.pbq === want.pbq ? '' : `${id}: ${c.mcq} MCQ + ${c.pbq} PBQ, planned ${want.mcq} + ${want.pbq}`;
      })
      .filter(Boolean);
    expect(off).toEqual([]);
  });
});
