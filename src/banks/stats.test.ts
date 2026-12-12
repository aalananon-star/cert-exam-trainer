import { describe, expect, it } from 'vitest';
import { getBundledQuestions } from './index';
import { getLessons } from './lessons';
import { BANKS } from './paths';
import { bankStat, lessonCount, stockCount } from './stats';

// The home page and an exam's page show counts before any bank is fetched, so the counts are kept apart from the banks.
// In a fixture build (these tests) they come from the fixture content; scripts/bank-stats.test.ts checks the shipped ones.
describe('bank stats', () => {
  it('knows every registered exam, and no other', () => {
    for (const code of Object.keys(BANKS)) expect(bankStat(code), code).toBeDefined();
    expect(bankStat('NOPE')).toBeUndefined();
    expect(stockCount('NOPE')).toBe(0);
    expect(lessonCount('NOPE')).toBe(0);
  });

  it('stockCount is what getBundledQuestions serves, for every exam', async () => {
    for (const code of Object.keys(BANKS)) {
      expect(stockCount(code), code).toBe((await getBundledQuestions(code)).length);
      expect(stockCount(code), code).toBeGreaterThan(0);
    }
  });

  it('lessonCount is what getLessons returns, for every exam', async () => {
    for (const code of Object.keys(BANKS)) expect(lessonCount(code), code).toBe((await getLessons(code)).length);
    expect(lessonCount('DA0-002')).toBeGreaterThan(0);
  });
});
