import { acronymsFor } from '../../acronyms/master';
import type { ExamMeta } from '../../domain/types';

// Checked 2026-12-11 against the SY0-801 V8 Exam Objectives (PDF dated 2026-09-18) and CompTIA's
// Security+ V8 page. Sources and dates: docs/sources/SY0-801.md.
// Acronyms: generated from the central table, src/acronyms/masterData.ts (official: printed in this exam's objectives and kept as printed; community: ours).
export const sy801Meta: ExamMeta = {
  code: 'SY0-801',
  version: 'V8',
  name: 'CompTIA Security+',
  maxQuestions: 90,
  timeLimitMinutes: 90,
  passingScore: 750,
  domains: [
    { id: '1', title: 'General Security Concepts', weight: 16 },
    { id: '2', title: 'Threats, Vulnerabilities, and Attacks', weight: 24 },
    { id: '3', title: 'Security Architecture', weight: 19 },
    { id: '4', title: 'Security Operations', weight: 27 },
    { id: '5', title: 'Security Program Management and Oversight', weight: 14 },
  ],
  objectives: [
    { id: '1.1', domainId: '1', title: 'Explain security concepts and controls.' },
    { id: '1.2', domainId: '1', title: 'Given a scenario, demonstrate the impact of change management processes on security.' },
    { id: '1.3', domainId: '1', title: 'Explain the importance of using appropriate cryptographic solutions.' },
    { id: '2.1', domainId: '2', title: 'Explain characteristics of threats and vulnerabilities.' },
    { id: '2.2', domainId: '2', title: 'Describe common threat actors and motivations.' },
    { id: '2.3', domainId: '2', title: 'Describe threat vectors and sources.' },
    { id: '2.4', domainId: '2', title: 'Explain types of vulnerabilities and attack surfaces.' },
    { id: '2.5', domainId: '2', title: 'Given a scenario, analyze indicators of malicious activity.' },
    { id: '2.6', domainId: '2', title: 'Summarize threats and vulnerabilities associated with artificial intelligence (AI) usage.' },
    { id: '3.1', domainId: '3', title: 'Compare and contrast security implications of different architecture models.' },
    { id: '3.2', domainId: '3', title: 'Given a scenario, manage the security architecture to best protect the infrastructure.' },
    { id: '3.3', domainId: '3', title: 'Summarize concepts and strategies used to protect data.' },
    { id: '3.4', domainId: '3', title: 'Explain the importance of resilience and recovery in security architecture.' },
    { id: '4.1', domainId: '4', title: 'Given a scenario, apply mitigating controls, techniques, and solutions to secure the environment.' },
    { id: '4.2', domainId: '4', title: 'Explain the security implications of proper hardware, software, and data asset management.' },
    { id: '4.3', domainId: '4', title: 'Given a scenario, perform tasks associated with vulnerability management.' },
    { id: '4.4', domainId: '4', title: 'Explain security alerting and monitoring concepts and tools.' },
    { id: '4.5', domainId: '4', title: 'Given a scenario, apply concepts related to identity and access management.' },
    { id: '4.6', domainId: '4', title: 'Given a scenario, apply automation and orchestration solutions to secure operations.' },
    { id: '4.7', domainId: '4', title: 'Summarize concepts associated with incident response activities.' },
    { id: '4.8', domainId: '4', title: 'Given a scenario, use data, artifacts and sources to support a security investigation.' },
    { id: '5.1', domainId: '5', title: 'Explain the importance of governance, risk, and compliance artifacts.' },
    { id: '5.2', domainId: '5', title: 'Explain the impact of risk management processes on the security of the organization.' },
    { id: '5.3', domainId: '5', title: 'Explain the assessment and management processes associated with third-party risk.' },
    { id: '5.4', domainId: '5', title: 'Summarize elements of effective security compliance.' },
    { id: '5.5', domainId: '5', title: 'Explain concepts associated with audit and assessment activities.' },
    { id: '5.6', domainId: '5', title: 'Given a scenario, apply security awareness concepts to improve organizational security.' },
  ],
  acronyms: acronymsFor('SY0-801'),
};
