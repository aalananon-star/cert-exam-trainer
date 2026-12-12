import { parseExamMeta, parseQuestion } from '../domain/schema';
import type { ExamMeta, Question } from '../domain/types';

export interface QuestionQuery {
  includeDrafts?: boolean;
}

/** An exam's questions: given outright (tests), or fetched the first time something asks for them (the shipped banks). */
export type QuestionSource = Question[] | (() => Promise<Question[]>);

export function createRegistry() {
  const exams = new Map<string, { meta: ExamMeta; load: () => Promise<Question[]>; loaded?: Promise<Question[]> }>();

  function validate(meta: ExamMeta, rawQuestions: Question[]): Question[] {
    const objectiveIds = new Set(meta.objectives.map((o) => o.id));
    const seen = new Set<string>();
    return rawQuestions.map((raw) => {
      const q = parseQuestion(raw);
      if (q.exam !== meta.code) throw new Error(`question ${q.id} belongs to ${q.exam}, not ${meta.code}`);
      if (q.source !== 'ours') throw new Error(`bundled question ${q.id} must have source "ours"`);
      if (seen.has(q.id)) throw new Error(`duplicate question id ${q.id}`);
      seen.add(q.id);
      for (const o of q.objectiveIds) {
        if (!objectiveIds.has(o)) throw new Error(`question ${q.id} references unknown objective ${o}`);
      }
      return q;
    });
  }

  /**
   * The exam's details are checked now. Questions given as an array are checked now too; a loader is called, and its
   * questions checked, the first time they are asked for (and again after a failure, so a lost connection can be retried).
   */
  function registerExam(rawMeta: ExamMeta, source: QuestionSource): void {
    const meta = parseExamMeta(rawMeta);
    if (exams.has(meta.code)) throw new Error(`exam ${meta.code} is already registered`);
    if (Array.isArray(source)) {
      const questions = validate(meta, source);
      exams.set(meta.code, { meta, load: () => Promise.resolve(questions) });
    } else {
      exams.set(meta.code, { meta, load: async () => validate(meta, await source()) });
    }
  }

  function listExams(): ExamMeta[] {
    return [...exams.values()].map((e) => e.meta);
  }

  /** The exam's approved questions (drafts too in a dev build or on request); empty for an unknown exam. */
  async function getBundledQuestions(code: string, opts: QuestionQuery = {}): Promise<Question[]> {
    const exam = exams.get(code);
    if (!exam) return [];
    const loaded = (exam.loaded ??= exam.load().catch((e: unknown) => {
      exam.loaded = undefined;
      throw e;
    }));
    const questions = await loaded;
    const includeDrafts = opts.includeDrafts ?? import.meta.env.DEV;
    return includeDrafts ? questions : questions.filter((q) => q.status === 'approved');
  }

  return { registerExam, listExams, getBundledQuestions };
}
