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

// Every template holds at least 10 PBQs now, so no exception is recorded (the per-template target is the plain default).
describeBankTargets(sot001Meta, sot001Items);

// The plan gives every objective 26 items (22 MCQ and 4 PBQs, 806 in all). Two later additions raise some objectives
// above 26, and each is recorded here so the totals stay exact:
// - 26 PBQs, so that every template reaches the target of 10: 10 terminal, 9 diagram and 7 hotspot.
// - 11 MCQs on IEC 62443, NIST SP 800-82 and the Purdue model, which the first 806 left out.
const EXTRA_ITEMS: Record<string, number> = {
  '1.1': 1, // hotspot: lockout of energy sources
  '1.3': 1, // diagram: control loop
  '2.3': 4, // hotspot: risk rating; 3 MCQs on IEC 62443 and NIST SP 800-82
  '2.5': 1, // diagram: change process
  '3.3': 1, // diagram: attack path
  '3.4': 1, // terminal: indicator match
  '4.1': 3, // diagram: defense in depth; 2 MCQs on zones, conduits and the Purdue model
  '4.2': 1, // hotspot: physical measures
  '4.3': 2, // terminal: Secure Boot and encryption; hotspot: controller front panel
  '4.4': 1, // terminal: checksum verification
  '4.5': 9, // terminal: conduit firewall; 2 diagrams (Purdue levels, zones and conduits); 6 MCQs
  '4.6': 2, // terminal: shared account; hotspot: account list
  '5.1': 1, // hotspot: inventory rows
  '5.2': 2, // terminal: packet capture; diagram: log sources
  '5.4': 1, // terminal: version triage
  '5.5': 1, // terminal: removable media scan
  '6.1': 1, // diagram: incident command roles
  '6.4': 1, // terminal: evidence hash
  '6.5': 2, // terminal: authentication log; hotspot: timeline lines
  '6.6': 1, // diagram: containment points
};
const PLAN_TOTAL = 31 * 26 + Object.values(EXTRA_ITEMS).reduce((a, b) => a + b, 0);

describeShippedLessons(sot001Meta, sot001Items, lessons, {
  prefix: 'so1-',
  perObjective: 3,
  // Three lessons: IEC 62443 and NIST SP 800-82 (2.3), the Purdue levels (4.5 and 4.1), security levels for zones (4.5).
  extraPerObjective: { '2.3': 1, '4.1': 1, '4.5': 2 },
  count: 96,
  noDiagrams: true,
});

describe('SOT-001 plan targets (approved items only)', () => {
  it('keeps only approved items', () => {
    expect(sot001Items.filter((q) => q.status !== 'approved').map((q) => q.id)).toEqual([]);
  });

  it('gives every objective its 26 items plus the recorded additions, and no objective overshoots', () => {
    const counts = new Map<string, number>();
    for (const q of sot001Items) counts.set(q.objectiveIds[0], (counts.get(q.objectiveIds[0]) ?? 0) + 1);
    const off = sot001Meta.objectives.flatMap((o) => {
      const want = 26 + (EXTRA_ITEMS[o.id] ?? 0);
      return counts.get(o.id) === want ? [] : [`${o.id}: ${counts.get(o.id) ?? 0}, want ${want}`];
    });
    expect(off).toEqual([]);
    expect(sot001Items).toHaveLength(PLAN_TOTAL);
  });

  it('keeps 22 MCQs and 4 PBQs for every objective, and puts every addition on top of that', () => {
    const own = (id: string) => sot001Items.filter((q) => q.objectiveIds[0] === id);
    const short = sot001Meta.objectives.flatMap((o) => {
      const mcq = own(o.id).filter((q) => q.type.startsWith('mcq')).length;
      const pbq = own(o.id).length - mcq;
      return mcq >= 22 && pbq >= 4 ? [] : [`${o.id}: ${mcq} MCQ, ${pbq} PBQ`];
    });
    expect(short).toEqual([]);
  });
});
