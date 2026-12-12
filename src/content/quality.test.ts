import { describe, it, expect } from 'vitest';
import type { Question } from '../domain/types';
import { answerBalance, diagramFieldProblems, listPositionTokens, longestOptionTell, multiKeyBalance, multiLongestTell, nearDuplicates } from './quality';

describe('listPositionTokens', () => {
  const withStem = (stem: string): Question => ({ ...mcq('q', ['a']), stem });
  it('finds OWASP-style list positions', () => {
    expect(listPositionTokens(withStem('Which risk does LLM01 covers?'))).toEqual(['LLM01']);
    expect(listPositionTokens(withStem('See ML05 and A03: Injection.'))).toEqual(['ML05', 'A03:']);
  });
  it('ignores plain mentions of LLMs and ML', () => {
    expect(listPositionTokens(withStem('an LLM and ML model'))).toEqual([]);
  });
});

const mcq = (id: string, correct: string[], texts = ['w', 'x', 'y', 'z'], stem = id): Question =>
  ({
    id,
    type: correct.length > 1 ? 'mcq-multi' : 'mcq-single',
    stem,
    payload: { options: texts.map((text, i) => ({ id: 'abcd'[i], text })) },
    answer: { correct },
  }) as Question;

describe('nearDuplicates', () => {
  it('flags stems that differ by one word, ignoring case and punctuation', () => {
    const a = mcq('a', ['a'], undefined, 'An analyst needs to combine two tables that share a customer key. Which join keeps every row?');
    const b = mcq('b', ['a'], undefined, 'an analyst needs to combine two tables that share a CUSTOMER key; which join keeps all rows');
    const c = mcq('c', ['a'], undefined, 'Which chart best shows the share of revenue by region for a single quarter?');
    const found = nearDuplicates([a, b, c]);
    expect(found.map(([x, y]) => [x, y])).toEqual([['a', 'b']]);
    expect(found[0][2]).toBeGreaterThanOrEqual(0.6);
  });
});

describe('answerBalance', () => {
  it('gives the share of single-answer MCQs by correct option position', () => {
    const qs = [mcq('1', ['a']), mcq('2', ['a']), mcq('3', ['b']), mcq('4', ['c']), mcq('5', ['a', 'b'])];
    expect(answerBalance(qs)).toEqual({ '0': 0.5, '1': 0.25, '2': 0.25, '3': 0 });
  });

  it('ignores PBQs', () => {
    expect(answerBalance([{ id: 'p', type: 'pbq-order' } as Question])).toEqual({ '0': 0, '1': 0, '2': 0, '3': 0 });
  });
});

describe('longestOptionTell', () => {
  it('is 0 for no questions', () => {
    expect(longestOptionTell([])).toBe(0);
  });

  it('counts only a strictly longest correct option', () => {
    const qs = [
      mcq('1', ['a'], ['longest one', 'b', 'c', 'd']),
      mcq('2', ['a'], ['tie', 'tie', 'c', 'd']),
      mcq('3', ['b'], ['long text', 'b', 'c', 'd']),
      mcq('4', ['c'], ['a', 'b', 'the longest', 'd']),
    ];
    expect(longestOptionTell(qs)).toBe(0.5);
  });
});

describe('diagramFieldProblems', () => {
  const box = (id: string, x: number, text?: string) => ({ id, x, y: 20, w: 100, h: 50, ...(text ? { text } : {}) });
  const diagram = (nodes: ReturnType<typeof box>[], zones: { id: string; name: string; x: number; y?: number }[]): Question =>
    ({
      id: 'd1',
      type: 'pbq-diagram',
      stem: 's',
      payload: { width: 600, height: 220, nodes, edges: [], zones: zones.map((z) => ({ y: 120, ...z })), labels: [] },
    }) as unknown as Question;

  it('accepts fields under their boxes, and ignores other question types', () => {
    const ok = diagram([box('n1', 10, 'Stage 1'), box('n2', 160, 'Stage 2')], [{ id: 'z1', name: 'Needs only source', x: 10 }, { id: 'z2', name: 'Checks behaviour', x: 160 }]);
    expect(diagramFieldProblems(ok)).toEqual([]);
    expect(diagramFieldProblems(mcq('m', ['a']))).toEqual([]);
  });

  it('treats a name like "2.4 hotfix" as text, not as the number 2', () => {
    const q = diagram([box('n1', 10)], [{ id: 'z1', name: 'Branch for 2.4 hotfix', x: 10 }, { id: 'z2', name: '2.4 hotfix', x: 60 }]);
    expect(diagramFieldProblems(q)).toEqual([]);
  });

  it('finds a field numbered out of order, a field far from every box, and a numbered box with the wrong field nearest', () => {
    const q = diagram(
      [box('n1', 10, 'Stage 1'), box('n2', 400, 'Stage 2')],
      [{ id: 'z1', name: 'Stage 2', x: 10 }, { id: 'z2', name: 'Stray', x: 10, y: 600 }, { id: 'z3', name: 'Other', x: 400 }],
    );
    expect(diagramFieldProblems(q)).toEqual([
      'd1: field "Stage 2" is number 1 on the picture',
      'd1: field "Stray" is far from every box',
      'd1: the field nearest box "Stage 2" is not number 2',
    ]);
  });

  it('finds two fields with the same name', () => {
    const q = diagram([box('n1', 10)], [{ id: 'z1', name: 'Left', x: 10 }, { id: 'z2', name: 'left ', x: 60 }]);
    expect(diagramFieldProblems(q)).toEqual(['d1: two fields share a name']);
  });
});

describe('multiKeyBalance', () => {
  it('gives, for each authored position, the share of multi-answer items whose keys include it', () => {
    const qs = [mcq('1', ['a', 'b']), mcq('2', ['a', 'c']), mcq('3', ['a', 'd']), mcq('4', ['b', 'c']), mcq('5', ['a'])];
    expect(multiKeyBalance(qs)).toEqual({ '0': 0.75, '1': 0.5, '2': 0.5, '3': 0.25, '4': 0, '5': 0 });
  });

  it('counts a position only among items that have it, and ignores single-answer items', () => {
    const five = { ...mcq('m', ['a', 'e'], ['v', 'w', 'x', 'y', 'z']) };
    (five.payload as { options: { id: string; text: string }[] }).options[4].id = 'e';
    const four = mcq('n', ['a', 'b']);
    expect(multiKeyBalance([five, four, mcq('s', ['a'])])['4']).toBe(1);
    expect(multiKeyBalance([four])['4']).toBe(0);
  });
});

describe('multiLongestTell', () => {
  it('is 0 for no multi-answer items', () => {
    expect(multiLongestTell([])).toBe(0);
    expect(multiLongestTell([mcq('1', ['a'])])).toBe(0);
  });

  it('counts items whose single longest option is a key', () => {
    const qs = [
      mcq('1', ['a', 'b'], ['the longest one', 'bb', 'c', 'd']),
      mcq('2', ['a', 'b'], ['aa', 'bb', 'the longest', 'd']),
      mcq('3', ['b', 'c'], ['tie', 'tie', 'c', 'd']),
      mcq('4', ['c', 'd'], ['a', 'b', 'cc', 'the longest']),
    ];
    expect(multiLongestTell(qs)).toBe(0.5);
  });
});
