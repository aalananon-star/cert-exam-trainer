import { describe, it, expect } from 'vitest';
import { parseExamMeta } from '../../domain/schema';
import { sy801Meta as meta } from './meta';

describe('Security+ metadata', () => {
  it('matches the V8 test details', () => {
    expect(() => parseExamMeta(meta)).not.toThrow();
    expect(meta).toMatchObject({ code: 'SY0-801', version: 'V8', name: 'CompTIA Security+', maxQuestions: 90, timeLimitMinutes: 90, passingScore: 750 });
  });

  it('has the five domains with weights 16, 24, 19, 27, 14', () => {
    expect(meta.domains.map((d) => d.weight)).toEqual([16, 24, 19, 27, 14]);
    expect(meta.domains.reduce((n, d) => n + d.weight, 0)).toBe(100);
    expect(meta.domains.map((d) => d.title)).toEqual([
      'General Security Concepts',
      'Threats, Vulnerabilities, and Attacks',
      'Security Architecture',
      'Security Operations',
      'Security Program Management and Oversight',
    ]);
  });

  it('has the 27 published objectives, each under its domain', () => {
    expect(meta.objectives.map((o) => o.id)).toEqual([
      '1.1', '1.2', '1.3',
      '2.1', '2.2', '2.3', '2.4', '2.5', '2.6',
      '3.1', '3.2', '3.3', '3.4',
      '4.1', '4.2', '4.3', '4.4', '4.5', '4.6', '4.7', '4.8',
      '5.1', '5.2', '5.3', '5.4', '5.5', '5.6',
    ]);
    for (const o of meta.objectives) expect(o.id.split('.')[0]).toBe(o.domainId);
    expect(meta.objectives.find((o) => o.id === '1.2')?.title).toBe(
      'Given a scenario, demonstrate the impact of change management processes on security.',
    );
    expect(meta.objectives.find((o) => o.id === '2.6')?.title).toBe(
      'Summarize threats and vulnerabilities associated with artificial intelligence (AI) usage.',
    );
    expect(meta.objectives.find((o) => o.id === '4.8')?.title).toBe(
      'Given a scenario, use data, artifacts and sources to support a security investigation.',
    );
    expect(meta.objectives.filter((o) => o.domainId === '4')).toHaveLength(8);
  });

  it('carries the 106 official acronyms as printed, without repeats', () => {
    const terms = meta.acronyms.map((a) => a.term);
    expect(new Set(terms).size).toBe(terms.length);
    expect(meta.acronyms.filter((a) => a.source === 'official')).toHaveLength(106);
    // As printed, even where the usual meaning differs.
    expect(meta.acronyms.find((a) => a.term === 'PDF')?.expansion).toBe('Portable Document Formats');
    expect(meta.acronyms.find((a) => a.term === 'SAML')?.expansion).toBe('Security Assertions Markup Language');
    expect(meta.acronyms.find((a) => a.term === 'MSA')?.expansion).toBe('Master Service Agreement');
    expect(meta.acronyms.find((a) => a.term === 'SELinux')?.expansion).toBe('Security-enhanced Linux');
    expect(meta.acronyms.find((a) => a.term === 'SFP')?.expansion).toBe('Small Form-factor Pluggable');
    expect(meta.acronyms.find((a) => a.term === 'NFC')?.expansion).toBe('Near-field Communication');
    expect(meta.acronyms.find((a) => a.term === 'CVE')?.expansion).toBe('Common Vulnerabilities and Exposures');
    for (const t of ['AAA', 'CAPTCHA', 'CVSS', 'DMARC', 'IaC', 'IPFIX', 'SELinux', 'SOAR', 'TOC', 'XDR']) expect(terms).toContain(t);
  });

  it('adds the community terms the objectives and questions use', () => {
    const community = meta.acronyms.filter((a) => a.source === 'community').map((a) => a.term);
    expect(community).toEqual(expect.arrayContaining(['IPAM', 'IoT', 'SLA', 'SLO', 'AES', 'DES', 'SHA', 'RSA', 'RBAC']));
    expect(meta.acronyms.find((a) => a.term === 'IPAM')?.expansion).toBe('Internet Protocol Address Management');
    expect(meta.acronyms.find((a) => a.term === 'AES')?.expansion).toBe('Advanced Encryption Standard');
  });
});
