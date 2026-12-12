import { acronymsFor } from '../../acronyms/master';
import type { ExamMeta } from '../../domain/types';

// Checked 2026-11-10 against the CS0-004 V4 Exam Objectives, document version 1.1 (the owner's copy is marked DRAFT).
// Sources and dates: docs/sources/CS0-004.md. maxQuestions, timeLimitMinutes and passingScore are from CompTIA's
// CySA+ V4 exam page (checked 2026-11-10); the objectives document leaves the first two blank.
// Acronyms: generated from the central table, src/acronyms/masterData.ts (official: printed in this exam's objectives and kept as printed; community: ours).
export const cysaMeta: ExamMeta = {
  code: 'CS0-004',
  version: '4',
  name: 'CompTIA CySA+',
  maxQuestions: 85,
  timeLimitMinutes: 165,
  passingScore: 750,
  domains: [
    { id: '1', title: 'Security Operations', weight: 34 },
    { id: '2', title: 'Vulnerability Management', weight: 26 },
    { id: '3', title: 'Incident Response and Management', weight: 24 },
    { id: '4', title: 'Reporting and Communication', weight: 16 },
  ],
  objectives: [
    { id: '1.1', domainId: '1', title: 'Explain concepts related to system and network architecture in security operations.' },
    { id: '1.2', domainId: '1', title: 'Given a scenario, analyze indicators of potential malicious activity.' },
    { id: '1.3', domainId: '1', title: 'Given a scenario, use tools to determine malicious activity.' },
    { id: '1.4', domainId: '1', title: 'Explain threat intelligence and threat-hunting concepts.' },
    { id: '1.5', domainId: '1', title: 'Explain the importance of efficiency and process improvement in security operations.' },
    { id: '1.6', domainId: '1', title: 'Summarize concepts related to the use of AI in security operations.' },
    { id: '2.1', domainId: '2', title: 'Given a scenario, implement the appropriate vulnerability scanning method.' },
    { id: '2.2', domainId: '2', title: 'Given a scenario, analyze output from vulnerability assessment tools.' },
    { id: '2.3', domainId: '2', title: 'Given a scenario, analyze data to prioritize and mitigate vulnerabilities.' },
    { id: '2.4', domainId: '2', title: 'Explain concepts related to control types, risks, and vulnerability management.' },
    { id: '3.1', domainId: '3', title: 'Summarize concepts related to attack methodology frameworks.' },
    { id: '3.2', domainId: '3', title: 'Summarize the incident response process.' },
    { id: '3.3', domainId: '3', title: 'Given a scenario, implement incident response techniques.' },
    { id: '4.1', domainId: '4', title: 'Explain the importance of vulnerability management reporting and communication.' },
    { id: '4.2', domainId: '4', title: 'Explain the importance of security operations and incident response reporting and communication.' },
  ],
  acronyms: acronymsFor('CS0-004'),
};
