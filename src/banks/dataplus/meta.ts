import { acronymsFor } from '../../acronyms/master';
import type { ExamMeta } from '../../domain/types';

// Verified 2026-10-30 against CompTIA's DA0-002 exam page and Exam Objectives v1.1.
// Sources and dates: docs/sources/DA0-002.md.
export const dataPlusMeta: ExamMeta = {
  code: 'DA0-002',
  version: '2',
  name: 'CompTIA Data+',
  maxQuestions: 90,
  timeLimitMinutes: 90,
  passingScore: 675,
  domains: [
    { id: '1', title: 'Data Concepts and Environments', weight: 20 },
    { id: '2', title: 'Data Acquisition and Preparation', weight: 22 },
    { id: '3', title: 'Data Analysis', weight: 24 },
    { id: '4', title: 'Visualization and Reporting', weight: 20 },
    { id: '5', title: 'Data Governance', weight: 14 },
  ],
  objectives: [
    { id: '1.1', domainId: '1', title: 'Explain data concepts.' },
    { id: '1.2', domainId: '1', title: 'Identify types of data sources.' },
    { id: '1.3', domainId: '1', title: 'Identify infrastructure concepts.' },
    { id: '1.4', domainId: '1', title: 'Identify common data analysis tools.' },
    { id: '1.5', domainId: '1', title: 'Identify artificial intelligence (AI) concepts.' },
    { id: '2.1', domainId: '2', title: 'Given a scenario, use data acquisition methods.' },
    { id: '2.2', domainId: '2', title: 'Given a scenario, perform data exploration to identify possible inconsistencies with a data set.' },
    { id: '2.3', domainId: '2', title: 'Given a scenario, perform appropriate data transformation and cleansing techniques.' },
    { id: '3.1', domainId: '3', title: 'Given a set of requirements, determine the appropriate communication approach for data analysis.' },
    { id: '3.2', domainId: '3', title: 'Given a scenario, select the appropriate statistical method or function.' },
    { id: '3.3', domainId: '3', title: 'Given a scenario, troubleshoot basic issues using the appropriate tool or method.' },
    { id: '4.1', domainId: '4', title: 'Given a scenario, use the appropriate visual elements.' },
    { id: '4.2', domainId: '4', title: 'Given a scenario, use the appropriate delivery or consumption method.' },
    { id: '4.3', domainId: '4', title: 'Given a scenario, troubleshoot issues using report validation techniques.' },
    { id: '5.1', domainId: '5', title: 'Explain data management concepts.' },
    { id: '5.2', domainId: '5', title: 'Summarize concepts related to data compliance.' },
    { id: '5.3', domainId: '5', title: 'Compare and contrast data privacy and protection practices.' },
    { id: '5.4', domainId: '5', title: 'Compare and contrast data quality assurance practices.' },
  ],
  // Acronyms: generated from the central table, src/acronyms/masterData.ts (official: printed in this exam's objectives and kept as printed; community: ours).
  acronyms: acronymsFor('DA0-002'),
};
