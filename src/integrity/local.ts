import { getBundledQuestions, listExams } from '../banks';
import { getLessons } from '../banks/lessons';
import { hashExam, type ExamHashes } from './hashes';

/** Hashes of the stock content this copy of the app holds, by exam code. Fetches every bank, so it runs only when asked for. */
export async function localHashes(): Promise<Record<string, ExamHashes>> {
  return Object.fromEntries(
    await Promise.all(
      listExams().map(async (meta) => [
        meta.code,
        hashExam({ meta, questions: await getBundledQuestions(meta.code, { includeDrafts: true }), lessons: await getLessons(meta.code) }),
      ]),
    ),
  );
}
