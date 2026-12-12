import { describe, it, expect } from 'vitest';
import { examFromArgs, examMetaFromArgs, parseArgs } from './exam-args';

describe('parseArgs', () => {
  it('splits flags from files and skips the npm separator', () => {
    expect(parseArgs(['--', '--exam', 'CY0-001', 'a.json', '--ref', 'notes', 'b.json'])).toEqual({
      flags: { exam: 'CY0-001', ref: 'notes' },
      positional: ['a.json', 'b.json'],
    });
  });

  it('rejects a flag with no value', () => {
    expect(() => parseArgs(['--exam'])).toThrow('--exam needs a value');
  });
});

describe('examFromArgs', () => {
  it('returns the named exam', async () => {
    expect((await examFromArgs(parseArgs(['--exam', 'CY0-001']))).meta.code).toBe('CY0-001');
    expect((await examFromArgs(parseArgs(['--exam', 'DA0-002']))).items.length).toBeGreaterThan(0);
    expect((await examFromArgs(parseArgs(['--exam', 'AT0-001']))).meta.name).toBe('CompTIA AutoOps+');
    expect((await examFromArgs(parseArgs(['--exam', 'CS0-004']))).meta.name).toBe('CompTIA CySA+');
  });

  it('requires a known --exam', async () => {
    await expect(examFromArgs(parseArgs(['x.json']))).rejects.toThrow(/missing --exam/);
    await expect(examFromArgs(parseArgs(['--exam', 'XX0-000']))).rejects.toThrow('unknown exam "XX0-000"');
  });

  it('gives just the metadata when asked, without reading a bank', () => {
    expect(examMetaFromArgs(parseArgs(['--exam', 'SOT-001'])).code).toBe('SOT-001');
    expect(() => examMetaFromArgs(parseArgs(['--exam', 'XX0-000']))).toThrow('unknown exam "XX0-000"');
  });
});
