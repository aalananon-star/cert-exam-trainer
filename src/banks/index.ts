import { EXAM_METAS } from './metas';
import { createRegistry } from './registry';
import { questionSource } from './sources';

// Every exam in metas.ts is registered with its bank, which is fetched the first time it is asked for (sources.ts).
const registry = createRegistry();
for (const meta of EXAM_METAS) registry.registerExam(meta, questionSource(meta.code));

export const { registerExam, listExams, getBundledQuestions } = registry;
