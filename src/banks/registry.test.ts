import { describe, it, expect, vi, afterEach } from 'vitest';
import { createRegistry } from './registry';
import { listExams, getBundledQuestions } from './index';
import { dataPlusMeta } from './dataplus/meta';
import { dataPlusFixtureQuestions as dataPlusQuestions } from './dataplus/fixture';

afterEach(() => vi.unstubAllEnvs());

describe('bundled registry', () => {
  it('lists DA0-002', () => {
    expect(listExams().map((e) => e.code)).toContain('DA0-002');
  });

  it('returns only approved questions in production', async () => {
    vi.stubEnv('DEV', false);
    expect(await getBundledQuestions('DA0-002')).toHaveLength(11);
  });

  it('returns drafts when includeDrafts is true', async () => {
    expect(await getBundledQuestions('DA0-002', { includeDrafts: true })).toHaveLength(12);
  });

  it('returns empty for an unknown exam', async () => {
    expect(await getBundledQuestions('NOPE')).toEqual([]);
  });
});

describe('registerExam', () => {
  it('throws on an unknown objective', () => {
    const r = createRegistry();
    const bad = { ...dataPlusQuestions[0], objectiveIds: ['9.9'] };
    expect(() => r.registerExam(dataPlusMeta, [bad])).toThrow(/objective/);
  });

  it('throws on a duplicate id', () => {
    const r = createRegistry();
    const q = dataPlusQuestions[0];
    expect(() => r.registerExam(dataPlusMeta, [q, q])).toThrow(/duplicate/i);
  });

  it('throws on a question for a different exam', () => {
    const r = createRegistry();
    expect(() => r.registerExam(dataPlusMeta, [{ ...dataPlusQuestions[0], exam: 'X' }])).toThrow();
  });

  it('throws on a non-ours question', () => {
    const r = createRegistry();
    expect(() => r.registerExam(dataPlusMeta, [{ ...dataPlusQuestions[0], source: 'user' }])).toThrow();
  });

  it('throws on an exam registered twice', () => {
    const r = createRegistry();
    r.registerExam(dataPlusMeta, []);
    expect(() => r.registerExam(dataPlusMeta, [])).toThrow(/already registered/);
  });
});

describe('a bank that loads on demand', () => {
  const approved = dataPlusQuestions.filter((q) => q.status === 'approved');

  it('is not fetched until its questions are asked for, and only once', async () => {
    const load = vi.fn(() => Promise.resolve(approved));
    const r = createRegistry();
    r.registerExam(dataPlusMeta, load);
    expect(r.listExams().map((e) => e.code)).toEqual(['DA0-002']);
    expect(load).not.toHaveBeenCalled();
    const [a, b] = await Promise.all([r.getBundledQuestions('DA0-002'), r.getBundledQuestions('DA0-002', { includeDrafts: false })]);
    expect(a).toHaveLength(approved.length);
    expect(b).toEqual(a);
    await r.getBundledQuestions('DA0-002');
    expect(load).toHaveBeenCalledTimes(1);
  });

  it('checks the questions it loads, and says which one is wrong', async () => {
    const r = createRegistry();
    r.registerExam(dataPlusMeta, () => Promise.resolve([{ ...approved[0], objectiveIds: ['9.9'] }]));
    await expect(r.getBundledQuestions('DA0-002')).rejects.toThrow(/references unknown objective 9.9/);
  });

  it('tries again after a failed fetch instead of keeping the failure', async () => {
    const load = vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValue(approved);
    const r = createRegistry();
    r.registerExam(dataPlusMeta, load);
    await expect(r.getBundledQuestions('DA0-002')).rejects.toThrow('offline');
    expect(await r.getBundledQuestions('DA0-002')).toHaveLength(approved.length);
    expect(load).toHaveBeenCalledTimes(2);
  });
});
