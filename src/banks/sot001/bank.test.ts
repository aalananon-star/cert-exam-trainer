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
});
