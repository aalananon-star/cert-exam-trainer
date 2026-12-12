import { acronymsFor } from '../../acronyms/master';
import type { ExamMeta } from '../../domain/types';

// Checked 2026-12-11 against the DS0-002 V2 Exam Objectives (document version 3.0) and CompTIA's DataSys+ V2 page.
// Sources and dates: docs/sources/DS0-002.md.
// Acronyms: generated from the central table, src/acronyms/masterData.ts (official: printed in this exam's objectives and kept as printed; community: ours).
export const dataSysMeta: ExamMeta = {
  code: 'DS0-002',
  version: '2',
  name: 'CompTIA DataSys+',
  maxQuestions: 90,
  timeLimitMinutes: 90,
  passingScore: 700,
  domains: [
    { id: '1', title: 'Database Fundamentals', weight: 19 },
    { id: '2', title: 'Database Deployment', weight: 17 },
    { id: '3', title: 'Database Management and Maintenance', weight: 18 },
    { id: '4', title: 'Data and Database Security', weight: 19 },
    { id: '5', title: 'Business Continuity', weight: 14 },
    { id: '6', title: 'Data Integration', weight: 13 },
  ],
  objectives: [
    { id: '1.1', domainId: '1', title: 'Compare and contrast database types and data types.' },
    { id: '1.2', domainId: '1', title: 'Given a scenario, develop, modify, and run Structured Query Language (SQL) code.' },
    { id: '1.3', domainId: '1', title: 'Compare and contrast scripting methods and environments.' },
    { id: '1.4', domainId: '1', title: 'Explain the impact of programming on database performance.' },
    { id: '2.1', domainId: '2', title: 'Compare and contrast aspects of database planning and operations.' },
    { id: '2.2', domainId: '2', title: 'Given a scenario, implement techniques related to database design and documentation.' },
    { id: '2.3', domainId: '2', title: 'Explain connectivity concepts related to databases.' },
    { id: '3.1', domainId: '3', title: 'Explain the purpose of monitoring and reporting for database management and performance.' },
    { id: '3.2', domainId: '3', title: 'Explain common database maintenance processes.' },
    { id: '3.3', domainId: '3', title: 'Given a scenario, implement data management tasks.' },
    { id: '4.1', domainId: '4', title: 'Explain data security concepts.' },
    { id: '4.2', domainId: '4', title: 'Explain the purpose of governance and regulatory compliance.' },
    { id: '4.3', domainId: '4', title: 'Given a scenario, implement policies and best practices related to authentication and authorization.' },
    { id: '4.4', domainId: '4', title: 'Explain the purpose of database security.' },
    { id: '5.1', domainId: '5', title: 'Given a scenario, implement backup and restoration processes.' },
    { id: '5.2', domainId: '5', title: 'Explain the importance of disaster recovery (DR) and best practices.' },
    { id: '5.3', domainId: '5', title: 'Compare and contrast fault tolerance operations.' },
    { id: '6.1', domainId: '6', title: 'Given a scenario, use data acquisition techniques and methods.' },
    { id: '6.2', domainId: '6', title: 'Given a scenario, troubleshoot common data acquisition issues.' },
    { id: '6.3', domainId: '6', title: 'Explain emerging technologies and AI concepts related to data integration.' },
  ],
  acronyms: acronymsFor('DS0-002'),
};
