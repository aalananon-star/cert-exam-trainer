import { describe, it, expect } from 'vitest';
import { parseExamMeta } from '../../domain/schema';
import { aplus2Meta as meta } from './meta';

describe('A+ Core 2 metadata', () => {
  it('matches the V15 test details', () => {
    expect(() => parseExamMeta(meta)).not.toThrow();
    expect(meta).toMatchObject({ code: '220-1202', version: 'V15', name: 'CompTIA A+ Core 2', maxQuestions: 90, timeLimitMinutes: 90, passingScore: 700 });
  });

  it('has the four domains with weights 28, 28, 23, 21', () => {
    expect(meta.domains.map((d) => d.weight)).toEqual([28, 28, 23, 21]);
    expect(meta.domains.reduce((n, d) => n + d.weight, 0)).toBe(100);
    expect(meta.domains.map((d) => d.title)).toEqual([
      'Operating Systems',
      'Security',
      'Software Troubleshooting',
      'Operational Procedures',
    ]);
  });

  it('has the 36 published objectives, each under its domain', () => {
    expect(meta.objectives).toHaveLength(36);
    expect(meta.objectives.map((o) => o.id)).toEqual([
      '1.1', '1.2', '1.3', '1.4', '1.5', '1.6', '1.7', '1.8', '1.9', '1.10', '1.11',
      '2.1', '2.2', '2.3', '2.4', '2.5', '2.6', '2.7', '2.8', '2.9', '2.10', '2.11',
      '3.1', '3.2', '3.3', '3.4',
      '4.1', '4.2', '4.3', '4.4', '4.5', '4.6', '4.7', '4.8', '4.9', '4.10',
    ]);
    for (const o of meta.objectives) expect(o.id.split('.')[0]).toBe(o.domainId);
    expect(meta.objectives.find((o) => o.id === '1.1')?.title).toBe('Explain common operating system (OS) types and their purposes.');
    expect(meta.objectives.find((o) => o.id === '2.6')?.title).toBe(
      'Given a scenario, implement procedures for basic small office/home office (SOHO) malware removal.',
    );
    expect(meta.objectives.filter((o) => o.domainId === '3')).toHaveLength(4);
  });

  it('carries the 200 official acronyms as printed, without repeats', () => {
    const terms = meta.acronyms.map((a) => a.term);
    expect(new Set(terms).size).toBe(terms.length);
    expect(meta.acronyms.filter((a) => a.source === 'official')).toHaveLength(200);
    expect(meta.acronyms.find((a) => a.term === 'AAA')?.expansion).toBe('Authentication, Authorization, and Accounting');
    expect(meta.acronyms.find((a) => a.term === 'S.M.A.R.T')?.expansion).toBe('Self-monitoring Analysis and Reporting Technology');
    expect(meta.acronyms.find((a) => a.term === 'TACACS')?.expansion).toBe('Terminal Access Controller Access-control System');
    expect(meta.acronyms.find((a) => a.term === 'USB-C')?.expansion).toBe('Universal Serial Bus Type C');
    expect(meta.acronyms.find((a) => a.term === 'XSS')?.expansion).toBe('Cross-site Scripting');
    for (const t of ['APFS', 'BEC', 'BSOD', 'DKIM', 'eSIM', 'EULA', 'SOHO', 'TOTP', 'UEFI', 'VRAM']) expect(terms).toContain(t);
  });
});
