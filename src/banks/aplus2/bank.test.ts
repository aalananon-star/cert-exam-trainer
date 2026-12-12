import { describe, expect, it } from 'vitest';
import { lessonText } from '../../domain/lesson';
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

// The plan fixes 4 PBQs for each of the 36 objectives (144 in all), drafted as match, order, config and buckets, and a flat
// 26 items per objective. Ten of each template needs about 35 PBQs re-templated; domain 3 (23%) needs 29 MCQ and 5 PBQs per
// objective against the flat 26, so 3.1 to 3.4 each hold 22 MCQ and 4 PBQs. The floors are what the bank holds today; the test
// fails if one drops, or if a target is met and its exception is left behind.
const DOMAIN3 = 'Domain 3 (23%) is weighted above the plan\'s flat 26 items per objective; add items when the lessons are written.';
describeBankTargets(aplus2Meta, aplus2Items, {
  pbqTypes: {
    'pbq-diagram': { min: 0, why: 'The plan quota is 4 PBQs per objective, drafted as match, order, config and buckets; diagrams need re-templating to reach 10.' },
    'pbq-data': { min: 0, why: 'The plan quota is 4 PBQs per objective, drafted as match, order, config and buckets; data tables need re-templating to reach 10.' },
    'pbq-hotspot': { min: 3, why: 'The plan quota is 4 PBQs per objective, drafted as match, order, config and buckets; hotspots need re-templating to reach 10.' },
    'pbq-terminal': { min: 2, why: 'The plan quota is 4 PBQs per objective, drafted as match, order, config and buckets; terminals need re-templating to reach 10.' },
  },
  objectives: {
    '3.1': { mcq: 22, pbq: 4, why: DOMAIN3 },
    '3.2': { mcq: 22, pbq: 4, why: DOMAIN3 },
    '3.3': { mcq: 22, pbq: 4, why: DOMAIN3 },
    '3.4': { mcq: 22, pbq: 4, why: DOMAIN3 },
  },
});
// The plan (Task 5) ships three lessons per objective, 108 in all, with no formula and no diagram: switch on
// `perObjective: 3, count: 108` when they land.
describeShippedLessons(aplus2Meta, aplus2Items, lessons, { prefix: 'a2-', noDiagrams: true });

describe('220-1202 bank under construction', () => {
  it('keeps only approved items', () => {
    expect(aplus2Items.filter((q) => q.status !== 'approved').map((q) => q.id)).toEqual([]);
  });

  // The plan quota: 26 items for each drafted objective (18 single, 4 multi, 4 PBQs). Empty objectives are still to come.
  it('gives every drafted objective its 26 items, and no objective overshoots', () => {
    const counts = new Map<string, number>();
    for (const q of aplus2Items) counts.set(q.objectiveIds[0], (counts.get(q.objectiveIds[0]) ?? 0) + 1);
    expect([...counts].filter(([, n]) => n !== 26)).toEqual([]);
  });
});
