import { describe, expect, it } from 'vitest';
import { lessonText } from '../../domain/lesson';
import { primerText } from '../../domain/primer';
import { shownTopics } from '../../primer/match';
import { shippedLessons } from '../lessons';
import { describeBankTargets, describeShippedBank } from '../shippedChecks';
import { dataSysItems } from './items';
import { dataSysMeta } from './meta';

const lessons = shippedLessons.filter((l) => l.exam === dataSysMeta.code);

// Checks on the shipped DS0-002 bank, including the locked content targets.
// The command primer topics shown for this bank must pass its acronym list too, and so must the lessons.
describeShippedBank(dataSysMeta, dataSysItems, { extraText: [...lessons.map(lessonText), ...shownTopics(dataSysItems).map(primerText)] });
describeBankTargets(dataSysMeta, dataSysItems);

describe('shipped DS0-002 lessons', () => {
  const byId = new Map(dataSysItems.map((q) => [q.id, q]));
  const domainOf = (obj: string) => dataSysMeta.objectives.find((o) => o.id === obj)?.domainId;

  it('are grouped by the domain of their first objective, and name real objectives', () => {
    const bad = lessons.flatMap((l) => [
      ...(l.objectiveIds.some((o) => !domainOf(o)) ? [`${l.id}: unknown objective`] : []),
      ...(domainOf(l.objectiveIds[0]) !== l.area ? [`${l.id}: area ${l.area}`] : []),
    ]);
    expect(bad).toEqual([]);
  });

  it('give every objective three lessons', () => {
    const counts = new Map<string, number>();
    for (const l of lessons) for (const o of l.objectiveIds) counts.set(o, (counts.get(o) ?? 0) + 1);
    expect(dataSysMeta.objectives.filter((o) => counts.get(o.id) !== 3).map((o) => `${o.id}: ${counts.get(o.id) ?? 0}`)).toEqual([]);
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

  it('use a rule, not a formula, and have unique ids that start with their domain', () => {
    expect(lessons.filter((l) => l.formula).map((l) => l.id)).toEqual([]);
    const ids = lessons.map((l) => l.id);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
    expect(lessons.filter((l) => !l.id.startsWith(`ds${l.area}-`)).map((l) => l.id)).toEqual([]);
  });
});
