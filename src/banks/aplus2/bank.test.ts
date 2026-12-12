import { describe, expect, it } from 'vitest';
import { primerText } from '../../domain/primer';
import { shownTopics } from '../../primer/match';
import { describeShippedBank } from '../shippedChecks';
import { aplus2Items } from './items';
import { aplus2Meta } from './meta';

// Checks on the shipped 220-1202 bank, including the locked content targets.
// The plan's quota and the lesson block land with the drafting and lesson tasks, so a partly
// drafted bank is still checked for schema, ids, keys and acronyms.
// The command primer topics shown for this bank must pass its acronym list too.
describeShippedBank(aplus2Meta, aplus2Items, { extraText: shownTopics(aplus2Items).map(primerText) });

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
