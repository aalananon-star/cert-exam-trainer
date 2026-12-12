import { describe, expect, it } from 'vitest';
import { diagramFieldProblems } from '../content';
import type { Question } from '../domain/types';

// Every shipped diagram, in every bank: each field maps to exactly one box (see diagramFieldProblems for the rules).
const files = import.meta.glob<Question[]>('./*/items/*.json', { eager: true, import: 'default' });
const diagrams = Object.values(files)
  .flat()
  .filter((q) => q.type === 'pbq-diagram');

describe('shipped diagrams', () => {
  it('are found in every bank that has them, so the check below cannot pass on nothing', () => {
    expect(diagrams.length).toBeGreaterThanOrEqual(70);
    expect(new Set(diagrams.map((q) => q.exam)).size).toBeGreaterThanOrEqual(6);
  });

  it('link every field to exactly one box, with numbers that neither overlap nor cover text', () => {
    expect(diagrams.flatMap(diagramFieldProblems)).toEqual([]);
  });
});
