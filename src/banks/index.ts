import { createRegistry } from './registry';
import { dataPlusMeta } from './dataplus/meta';
import { dataPlusQuestions } from './dataplus/questions';
import { secAiMeta } from './secai/meta';
import { secAiQuestions } from './secai/questions';
import { autoOpsMeta } from './autoops/meta';
import { autoOpsQuestions } from './autoops/questions';
import { cysaMeta } from './cysa/meta';
import { cysaQuestions } from './cysa/questions';
import { dataSysMeta } from './datasys/meta';
import { dataSysQuestions } from './datasys/questions';
import { sy801Meta } from './sy801/meta';
import { sy801Questions } from './sy801/questions';
import { sot001Meta } from './sot001/meta';
import { sot001Questions } from './sot001/questions';
import { aplus2Meta } from './aplus2/meta';
import { aplus2Questions } from './aplus2/questions';

const registry = createRegistry();
registry.registerExam(dataPlusMeta, dataPlusQuestions);
registry.registerExam(secAiMeta, secAiQuestions);
registry.registerExam(autoOpsMeta, autoOpsQuestions);
registry.registerExam(cysaMeta, cysaQuestions);
registry.registerExam(dataSysMeta, dataSysQuestions);
registry.registerExam(sy801Meta, sy801Questions);
registry.registerExam(sot001Meta, sot001Questions);
registry.registerExam(aplus2Meta, aplus2Questions);

export const { registerExam, listExams, getBundledQuestions } = registry;
