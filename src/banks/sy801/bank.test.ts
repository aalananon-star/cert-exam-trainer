import { describe, expect, it } from 'vitest';
import { lessonText } from '../../domain/lesson';
import { primerText } from '../../domain/primer';
import { shownTopics } from '../../primer/match';
import { shippedLessons } from '../lessons';
import { describeBankTargets, describeShippedBank } from '../shippedChecks';
import { sy801Items } from './items';
import { sy801Meta } from './meta';

const lessons = shippedLessons.filter((l) => l.exam === sy801Meta.code);

// Checks on the shipped SY0-801 bank, including the locked content targets.
// The command primer topics shown for this bank must pass its acronym list too, and so must the lessons.
describeShippedBank(sy801Meta, sy801Items, { extraText: [...lessons.map(lessonText), ...shownTopics(sy801Items).map(primerText)] });
describeBankTargets(sy801Meta, sy801Items);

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

describe('shipped SY0-801 lessons', () => {
  const byId = new Map(sy801Items.map((q) => [q.id, q]));
  const domainOf = (obj: string) => sy801Meta.objectives.find((o) => o.id === obj)?.domainId;

  it('has three lessons for every objective, 81 in total', () => {
    const counts = new Map<string, number>();
    for (const l of lessons) for (const o of l.objectiveIds) counts.set(o, (counts.get(o) ?? 0) + 1);
    expect(sy801Meta.objectives.filter((o) => counts.get(o.id) !== 3).map((o) => `${o.id}: ${counts.get(o.id) ?? 0}`)).toEqual([]);
    expect(lessons).toHaveLength(81);
  });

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

  it('use a rule, not a formula or a diagram, and have unique ids that start with their domain', () => {
    expect(lessons.filter((l) => l.formula || l.diagram).map((l) => l.id)).toEqual([]);
    const ids = lessons.map((l) => l.id);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
    expect(lessons.filter((l) => !l.id.startsWith(`sy8-${l.area}-`)).map((l) => l.id)).toEqual([]);
  });
});
