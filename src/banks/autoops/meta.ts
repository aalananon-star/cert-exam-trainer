import { acronymsFor } from '../../acronyms/master';
import type { ExamMeta } from '../../domain/types';

// Checked 2026-11-01 against the AT0-001 V1 Exam Objectives (document version 2.0).
// Sources and dates: docs/sources/AT0-001.md. passingScore is from CompTIA's AutoOps+ exam page (checked 2026-11-01).
// Acronyms: generated from the central table, src/acronyms/masterData.ts (official: printed in this exam's objectives and kept as printed; community: ours).
export const autoOpsMeta: ExamMeta = {
  code: 'AT0-001',
  version: '1',
  name: 'CompTIA AutoOps+',
  maxQuestions: 60,
  timeLimitMinutes: 60,
  passingScore: 600,
  domains: [
    { id: '1', title: 'Automation Coding Concepts', weight: 31 },
    { id: '2', title: 'System Configuration', weight: 25 },
    { id: '3', title: 'Continuous Integration', weight: 24 },
    { id: '4', title: 'Continuous Delivery', weight: 20 },
  ],
  objectives: [
    { id: '1.1', domainId: '1', title: 'Given a scenario, use code to support automation.' },
    { id: '1.2', domainId: '1', title: 'Given a scenario, use source control techniques to version code.' },
    { id: '1.3', domainId: '1', title: 'Explain concepts related to infrastructure as code (IaC).' },
    { id: '1.4', domainId: '1', title: 'Given a scenario, troubleshoot common issues with the code life cycle.' },
    { id: '2.1', domainId: '2', title: 'Given a scenario, use configuration management techniques to deploy a solution.' },
    { id: '2.2', domainId: '2', title: 'Compare and contrast basic approaches to automation.' },
    {
      id: '2.3',
      domainId: '2',
      title:
        'Given a scenario, interact with Representational State Transfer–compliant (RESTful) systems to perform create, read, update, and delete (CRUD) operations.',
    },
    { id: '2.4', domainId: '2', title: 'Given a scenario, troubleshoot common issues with system configuration.' },
    { id: '3.1', domainId: '3', title: 'Explain environmental factors related to continuous integration (CI) management.' },
    { id: '3.2', domainId: '3', title: 'Explain workflow management concepts in CI.' },
    { id: '3.3', domainId: '3', title: 'Given a scenario, analyze configurations to manage basic automation pipelines.' },
    { id: '4.1', domainId: '4', title: 'Given a scenario, implement techniques of continuous delivery (CD).' },
    { id: '4.2', domainId: '4', title: 'Explain concepts related to application service levels.' },
    { id: '4.3', domainId: '4', title: 'Compare and contrast different methods to secure a connection to providers.' },
  ],
  acronyms: acronymsFor('AT0-001'),
};
