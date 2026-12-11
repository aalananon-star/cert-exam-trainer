import { describe, it, expect } from 'vitest';
import { parseExamMeta } from '../../domain/schema';
import { sot001Meta as meta } from './meta';

describe('SecOT+ metadata', () => {
  it('matches the V1 test details', () => {
    expect(() => parseExamMeta(meta)).not.toThrow();
    expect(meta).toMatchObject({ code: 'SOT-001', version: 'V1', name: 'CompTIA SecOT+', maxQuestions: 95, timeLimitMinutes: 90, passingScore: 750 });
  });

  it('has the six domains with weights 14, 17, 14, 18, 22, 15', () => {
    expect(meta.domains.map((d) => d.weight)).toEqual([14, 17, 14, 18, 22, 15]);
    expect(meta.domains.reduce((n, d) => n + d.weight, 0)).toBe(100);
    expect(meta.domains.map((d) => d.title)).toEqual([
      'OT Systems and Safety Foundations',
      'OT Risk Management',
      'OT Threat Intelligence',
      'OT Cybersecurity Architecture, Design, and Engineering',
      'OT Security Operations',
      'OT Incident Management',
    ]);
  });

  it('has the 31 published objectives, each under its domain', () => {
    expect(meta.objectives).toHaveLength(31);
    expect(meta.objectives.map((o) => o.id)).toEqual([
      '1.1', '1.2', '1.3', '1.4', '1.5',
      '2.1', '2.2', '2.3', '2.4', '2.5',
      '3.1', '3.2', '3.3', '3.4',
      '4.1', '4.2', '4.3', '4.4', '4.5', '4.6',
      '5.1', '5.2', '5.3', '5.4', '5.5',
      '6.1', '6.2', '6.3', '6.4', '6.5', '6.6',
    ]);
    for (const o of meta.objectives) expect(o.id.split('.')[0]).toBe(o.domainId);
    expect(meta.objectives.find((o) => o.id === '1.1')?.title).toBe('Given a scenario, apply safety techniques to the job environment.');
    expect(meta.objectives.find((o) => o.id === '4.5')?.title).toBe(
      'Given a scenario, recommend appropriate network security controls and designs.',
    );
    expect(meta.objectives.filter((o) => o.domainId === '6')).toHaveLength(6);
  });

  it('carries the 137 official acronyms as printed, without repeats', () => {
    const terms = meta.acronyms.map((a) => a.term);
    expect(new Set(terms).size).toBe(terms.length);
    expect(meta.acronyms.filter((a) => a.source === 'official')).toHaveLength(137);
    expect(meta.acronyms.find((a) => a.term === 'ATT&CK')?.expansion).toBe('Adversarial Tactics, Techniques, and Common Knowledge');
    expect(meta.acronyms.find((a) => a.term === 'PICERL')?.expansion).toBe(
      'Preparation, Identification, Containment, Eradication, Recovery, and Lessons Learned',
    );
    expect(meta.acronyms.find((a) => a.term === 'ICS4ICS')?.expansion).toBe('Incident Command System for Industrial Control Systems');
    expect(meta.acronyms.find((a) => a.term === 'OpenSSL')?.expansion).toBe('Open Secure Sockets Layer');
    expect(meta.acronyms.find((a) => a.term === 'TACACS+')?.expansion).toBe('Terminal Access Controller Access-control System Plus');
    for (const t of ['DNP3', 'EtherCAT', 'IDMZ', 'IED', 'LOTO', 'SCADA', 'SIS', 'STIX', 'VFD', 'YARA']) expect(terms).toContain(t);
  });

  it('adds the everyday terms the objectives use', () => {
    const community = meta.acronyms.filter((a) => a.source === 'community').map((a) => a.term);
    expect(community).toEqual(expect.arrayContaining(['AES', 'DES', 'SHA', 'RSA', 'SSH', 'RAID', 'RTO', 'RPO']));
    expect(meta.acronyms.find((a) => a.term === 'AES')?.expansion).toBe('Advanced Encryption Standard');
  });
});
