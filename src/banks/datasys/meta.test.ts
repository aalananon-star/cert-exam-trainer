import { describe, it, expect } from 'vitest';
import { parseExamMeta } from '../../domain/schema';
import { dataSysMeta as meta } from './meta';

describe('DataSys+ metadata', () => {
  it('matches the V2 test details', () => {
    expect(() => parseExamMeta(meta)).not.toThrow();
    expect(meta).toMatchObject({ code: 'DS0-002', version: '2', name: 'CompTIA DataSys+', maxQuestions: 90, timeLimitMinutes: 90, passingScore: 700 });
  });

  it('has the six domains with weights 19, 17, 18, 19, 14, 13', () => {
    expect(meta.domains.map((d) => d.weight)).toEqual([19, 17, 18, 19, 14, 13]);
    expect(meta.domains.reduce((n, d) => n + d.weight, 0)).toBe(100);
    expect(meta.domains.map((d) => d.title)).toEqual([
      'Database Fundamentals',
      'Database Deployment',
      'Database Management and Maintenance',
      'Data and Database Security',
      'Business Continuity',
      'Data Integration',
    ]);
  });

  it('has the 20 published objectives, each under its domain', () => {
    expect(meta.objectives.map((o) => o.id)).toEqual([
      '1.1', '1.2', '1.3', '1.4', '2.1', '2.2', '2.3', '3.1', '3.2', '3.3',
      '4.1', '4.2', '4.3', '4.4', '5.1', '5.2', '5.3', '6.1', '6.2', '6.3',
    ]);
    for (const o of meta.objectives) expect(o.id.split('.')[0]).toBe(o.domainId);
    expect(meta.objectives.find((o) => o.id === '1.2')?.title).toBe(
      'Given a scenario, develop, modify, and run Structured Query Language (SQL) code.',
    );
    expect(meta.objectives.find((o) => o.id === '5.2')?.title).toBe('Explain the importance of disaster recovery (DR) and best practices.');
    expect(meta.objectives.find((o) => o.id === '6.3')?.title).toBe('Explain emerging technologies and AI concepts related to data integration.');
  });

  it('carries the 117 official acronyms as printed, without repeats', () => {
    const terms = meta.acronyms.map((a) => a.term);
    expect(new Set(terms).size).toBe(terms.length);
    expect(meta.acronyms.filter((a) => a.source === 'official')).toHaveLength(117);
    // As printed in the objectives, even where the usual meaning differs.
    expect(meta.acronyms.find((a) => a.term === 'DLK')?.expansion).toBe('Dead-letter Queue');
    expect(meta.acronyms.find((a) => a.term === 'MAC')?.expansion).toBe('Mandatory Access Control');
    for (const t of ['ACID', 'DBaaS', 'ETL', 'RAG', 'RPO', 'RTO', 'SQL', 'ZTA']) expect(terms).toContain(t);
  });
});
