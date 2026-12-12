import { acronymsFor } from '../../acronyms/master';
import type { ExamMeta } from '../../domain/types';

// Verified 2026-10-31 against CompTIA's SecAI+ page and the CY0-001 V1 Exam Objectives, Document Version 4.0.
// Sources and dates: docs/sources/CY0-001.md.
export const secAiMeta: ExamMeta = {
  code: 'CY0-001',
  version: '1',
  name: 'CompTIA SecAI+',
  maxQuestions: 60,
  timeLimitMinutes: 60,
  passingScore: 600,
  domains: [
    { id: '1', title: 'Basic AI Concepts Related to Cybersecurity', weight: 17 },
    { id: '2', title: 'Securing AI Systems', weight: 40 },
    { id: '3', title: 'AI-assisted Security', weight: 24 },
    { id: '4', title: 'AI Governance, Risk, and Compliance', weight: 19 },
  ],
  objectives: [
    { id: '1.1', domainId: '1', title: 'Compare and contrast various AI types and techniques used in cybersecurity.' },
    { id: '1.2', domainId: '1', title: 'Explain the importance of data security in relation to AI.' },
    { id: '1.3', domainId: '1', title: 'Explain the importance of security throughout the life cycle of AI.' },
    { id: '2.1', domainId: '2', title: 'Given a scenario, use AI threat-modeling resources.' },
    { id: '2.2', domainId: '2', title: 'Given a set of requirements, implement security controls for AI systems.' },
    { id: '2.3', domainId: '2', title: 'Given a scenario, implement appropriate access controls for AI systems.' },
    { id: '2.4', domainId: '2', title: 'Given a scenario, implement data security controls for AI systems.' },
    { id: '2.5', domainId: '2', title: 'Given a scenario, implement monitoring and auditing for AI systems.' },
    { id: '2.6', domainId: '2', title: 'Given a scenario, analyze the evidence of an attack and suggest compensating controls for AI systems.' },
    { id: '3.1', domainId: '3', title: 'Given a scenario, use AI-enabled tools to facilitate security tasks.' },
    { id: '3.2', domainId: '3', title: 'Explain how AI enables or enhances attack vectors.' },
    { id: '3.3', domainId: '3', title: 'Given a scenario, use AI to automate security tasks.' },
    { id: '4.1', domainId: '4', title: 'Explain organizational governance structures that support AI.' },
    { id: '4.2', domainId: '4', title: 'Explain risks associated with AI.' },
    { id: '4.3', domainId: '4', title: 'Summarize the impact of compliance on business use and development of AI.' },
  ],
  // Acronyms: generated from the central table, src/acronyms/masterData.ts (official: printed in this exam's objectives and kept as printed; community: ours).
  // On this exam IP is Intellectual Property (the table lists it that way for CY0-001).
  acronyms: acronymsFor('CY0-001'),
};
