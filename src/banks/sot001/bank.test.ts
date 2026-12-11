import { describe, expect, it } from 'vitest';
import { describeShippedBank } from '../shippedChecks';
import { sot001Items } from './items';
import { sot001Meta } from './meta';

// Checks on the shipped SOT-001 bank, including the locked content targets.
// The plan's quota and the lesson block land with the drafting and lesson tasks, so a partly
// drafted bank is still checked for schema, ids, keys and acronyms.
describeShippedBank(sot001Meta, sot001Items);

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
