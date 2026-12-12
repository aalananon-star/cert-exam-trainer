import { describe, expect, it } from 'vitest';
import { getBundledQuestions } from '.';
import { getLessons, shippedLessons } from './lessons';
import { BANKS } from './paths';

const allShipped = async () => (await Promise.all(Object.keys(BANKS).map(shippedLessons))).flat();

describe('getLessons', () => {
  it('returns the fixture lessons in tests, each linking approved bundled questions', async () => {
    const lessons = await getLessons('DA0-002');
    expect(lessons.map((l) => l.id)).toEqual(['fx-percent-change']);
    const ids = new Set((await getBundledQuestions('DA0-002')).map((q) => q.id));
    for (const l of lessons) expect(l.checkIds.filter((id) => !ids.has(id))).toEqual([]);
  });

  it('returns nothing for an unknown exam, and nothing for an exam the fixture lessons are not for', async () => {
    expect(await getLessons('NOPE')).toEqual([]);
    expect(await getLessons('CY0-001')).toEqual([]);
  });

  it('reads an exam once, then answers from memory', async () => {
    expect(await getLessons('DA0-002')).toBe(await getLessons('DA0-002'));
  });

  it('gives the lessons that a picture clarifies their diagram', async () => {
    const kinds = Object.fromEntries((await allShipped()).filter((l) => l.diagram).map((l) => [l.id, l.diagram!.kind]));
    expect(kinds).toEqual({
      'b-outliers-iqr': 'box-plot',
      'b-distribution-shape': 'bell-rule',
      'c-hypotheses': 'tail-curve',
      'c-type-errors': 'error-matrix',
      'c-p-values': 'tail-curve',
      'd-linear-regression': 'regression-fit',
      'd-logistic-regression': 'sigmoid-curve',
      'f-join-types': 'join-venn',
      'g-putting-it-together': 'decision-chain',
    });
  });

  it('teaches the error term in linear regression, and says logistic regression has none', async () => {
    const shipped = await shippedLessons('DA0-002');
    const lin = shipped.find((l) => l.id === 'd-linear-regression')!;
    expect(lin.formula!.text).toBe('y = mx + b + ε');
    expect(lin.formula!.spoken).toMatch(/plus epsilon/);
    const eps = lin.formula!.symbols.find((s) => s.symbol === 'ε')!;
    expect(eps.meaning).toMatch(/error/i);
    expect(eps.meaning).toMatch(/residual/i);
    const log = shipped.find((l) => l.id === 'd-logistic-regression')!;
    expect(log.rule!.join(' ')).toMatch(/no error term/i);
  });

  it('exposes the shipped lessons for the bank checks', async () => {
    expect((await shippedLessons('DA0-002')).map((l) => l.id)).toContain('a-percent-change');
  });
});
