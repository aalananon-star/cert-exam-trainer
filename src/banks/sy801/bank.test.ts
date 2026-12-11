import { describe, expect, it } from 'vitest';
import { isPbqTemplate } from '../../domain/pbq';
import { describeBankTargets, describeShippedBank } from '../shippedChecks';
import { sy801Items } from './items';
import { sy801Meta } from './meta';

// Checks on the shipped SY0-801 bank, including the locked content targets.
describeShippedBank(sy801Meta, sy801Items);
describeBankTargets(sy801Meta, sy801Items);

// The plan's quota: 30 items for each objective, 22 single, 4 multi and 4 PBQs.
describe('SY0-801 plan targets (approved items only)', () => {
  const approved = sy801Items.filter((q) => q.status === 'approved');
  const own = (id: string) => approved.filter((q) => q.objectiveIds[0] === id);

  it('has 30 items for every objective: 22 single, 4 multi and 4 PBQs', () => {
    const short = sy801Meta.objectives.flatMap((o) => {
      const items = own(o.id);
      const singles = items.filter((q) => q.type === 'mcq-single').length;
      const multis = items.filter((q) => q.type === 'mcq-multi').length;
      const pbqs = items.filter((q) => isPbqTemplate(q.type)).length;
      return singles === 22 && multis === 4 && pbqs === 4 ? [] : [`${o.id}: ${singles} single, ${multis} multi, ${pbqs} PBQ`];
    });
    expect(short).toEqual([]);
  });

  it('has 810 approved items in total', () => {
    expect(approved).toHaveLength(810);
  });

  it('insists on approved status, so no item stops at draft', () => {
    expect(sy801Items.filter((q) => q.status !== 'approved').map((q) => q.id)).toEqual([]);
  });
});
