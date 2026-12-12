import { describe, expect, it } from 'vitest';
import { lessonText } from '../../domain/lesson';
import { primerText } from '../../domain/primer';
import { shownTopics } from '../../primer/match';
import { shippedLessons } from '../lessons';
import { describeBankTargets, describeShippedBank, describeShippedLessons } from '../shippedChecks';
import { shippedItems } from '../sources';
import { sot001Meta } from './meta';

const sot001Items = await shippedItems('sot001');
const lessons = await shippedLessons(sot001Meta.code);

// Checks on the shipped SOT-001 bank, including the locked content targets.
// The lesson text and the command primer topics must pass the acronym list too, so every acronym they use must be on it and written out.
describeShippedBank(sot001Meta, sot001Items, {
  extraText: [...lessons.map(lessonText), ...shownTopics(sot001Items).map(primerText)],
  multiBias: {
    positionMax: 0.8,
    longestMax: 0.76,
    why: 'Authored multi-answer keys sit first in most items and are the longest option in 75%; options are shuffled when shown. Rebalance when the items are next revised.',
  },
});

// The plan fixes 4 PBQs for each of the 31 objectives (124 in all), drafted mostly as match, order, config and buckets.
// Ten of each template needs about 26 existing PBQs re-templated, not new items, because every objective holds exactly 26.
// The floors below are what the bank holds today; the test fails if a template drops below its floor or if a template
// reaches 10 and its exception is left behind.
describeBankTargets(sot001Meta, sot001Items, {
  pbqTypes: {
    'pbq-diagram': { min: 1, why: 'The plan quota is 4 PBQs per objective, mostly match, order, config and buckets; diagrams need re-templating to reach 10.' },
    'pbq-hotspot': { min: 3, why: 'The plan quota is 4 PBQs per objective, mostly match, order, config and buckets; hotspots need re-templating to reach 10.' },
    'pbq-terminal': { min: 0, why: 'Few OT tasks name a command line (controllers and HMIs rarely offer a shell); terminals need re-templating or a dedicated set to reach 10.' },
  },
});
describeShippedLessons(sot001Meta, sot001Items, lessons, { prefix: 'so1-', perObjective: 3, count: 93, noDiagrams: true });

describe('SOT-001 bank under construction', () => {
  it('keeps only approved items', () => {
    expect(sot001Items.filter((q) => q.status !== 'approved').map((q) => q.id)).toEqual([]);
  });

  // The plan quota: 26 items for each drafted objective (22 MCQ and 4 PBQs). Empty objectives are still to come.
  it('gives every drafted objective its 26 items, and no objective overshoots', () => {
    const counts = new Map<string, number>();
    for (const q of sot001Items) counts.set(q.objectiveIds[0], (counts.get(q.objectiveIds[0]) ?? 0) + 1);
    expect([...counts].filter(([, n]) => n !== 26)).toEqual([]);
  });
});
