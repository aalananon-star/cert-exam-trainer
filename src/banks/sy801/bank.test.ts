import { describe, expect, it } from 'vitest';
import { describeBankTargets, describeShippedBank } from '../shippedChecks';
import { sy801Items } from './items';
import { sy801Meta } from './meta';

// Checks on the shipped SY0-801 bank, including the locked content targets.
describeShippedBank(sy801Meta, sy801Items);
describeBankTargets(sy801Meta, sy801Items);

// The plan's quota: 30 items for each objective, and 32 for the three domain 1 objectives, which the
// weighted minimum in describeBankTargets needs at 27 MCQ and 5 PBQ each. The bank totals 816 items.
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

  it('has 816 approved items in total', () => {
    expect(approved).toHaveLength(816);
  });

  it('insists on approved status, so no item stops at draft', () => {
    expect(sy801Items.filter((q) => q.status !== 'approved').map((q) => q.id)).toEqual([]);
  });
});
