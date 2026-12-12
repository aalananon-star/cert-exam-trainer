import { describe, expect, it } from 'vitest';
import { lessonText } from '../../domain/lesson';
import { shippedLessons } from '../lessons';
import { describeShippedBank } from '../shippedChecks';
import { sot001Items } from './items';
import { sot001Meta } from './meta';

const lessons = shippedLessons.filter((l) => l.exam === sot001Meta.code);

// Checks on the shipped SOT-001 bank, including the locked content targets.
// The lesson text must pass the acronym list too, so every acronym a lesson uses must be on it and written out.
describeShippedBank(sot001Meta, sot001Items, { extraText: lessons.map(lessonText) });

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

describe('shipped SOT-001 lessons', () => {
  const byId = new Map(sot001Items.map((q) => [q.id, q]));
  const domainOf = (obj: string) => sot001Meta.objectives.find((o) => o.id === obj)?.domainId;

  it('has three lessons for every objective, 93 in total', () => {
    const counts = new Map<string, number>();
    for (const l of lessons) for (const o of l.objectiveIds) counts.set(o, (counts.get(o) ?? 0) + 1);
    expect(sot001Meta.objectives.filter((o) => counts.get(o.id) !== 3).map((o) => `${o.id}: ${counts.get(o.id) ?? 0}`)).toEqual([]);
    expect(lessons).toHaveLength(93);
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
    expect(lessons.filter((l) => !l.id.startsWith(`so1-${l.area}-`)).map((l) => l.id)).toEqual([]);
  });
});
