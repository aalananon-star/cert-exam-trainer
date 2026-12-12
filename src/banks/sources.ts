import type { Question } from '../domain/types';
import { bankFor } from './paths';

// The one place that reads every bank's files. Vite takes an import.meta.glob pattern from the source text, so each
// pattern is written out here once, for all banks (a new bank adds a folder and a line in paths.ts, nothing here).
// They are not eager: a bank's files are fetched only when something asks for that bank, and the hosted build gives each
// bank its own chunk (scripts/pwa-budget.ts, bankChunk).
const itemFiles = import.meta.glob<Question[]>('./*/items/*.json', { import: 'default' });
const lessonFiles = import.meta.glob<unknown[]>('./*/lessons/*.json', { import: 'default' });

// Fixture builds only (unit tests and the e2e build set VITE_BANK=fixture): a small fixed bank per exam and one fixed
// lesson set, so the shipped banks can grow without changing the tests. The condition is replaced by a constant at build
// time, so the production builds do not contain them (src/content/pwa-build.test.ts checks the build output).
const fixture = import.meta.env.VITE_BANK === 'fixture';
const fixtureQuestions: Record<string, Question[]> = fixture ? import.meta.glob<Question[]>('./*/fixture.ts', { eager: true, import: 'default' }) : {};
const fixtureLessons: Record<string, unknown[]> = fixture ? import.meta.glob<unknown[]>('./*/lessonFixture.ts', { eager: true, import: 'default' }) : {};

/** The files of one bank folder, in file-name order, read and joined. */
async function readFolder<T>(files: Record<string, () => Promise<T[]>>, dir: string): Promise<T[]> {
  const prefix = `./${dir}/`;
  const names = Object.keys(files)
    .filter((f) => f.startsWith(prefix))
    .sort();
  return (await Promise.all(names.map((f) => files[f]()))).flat();
}

/** A bank's shipped items as written, whatever the build mode: what the shipped-bank tests and the drafting scripts read. */
export const shippedItems = (dir: string): Promise<Question[]> => readFolder(itemFiles, dir);

/** A bank's shipped lessons as written (not yet validated), whatever the build mode. */
export const shippedLessonFiles = (dir: string): Promise<unknown[]> => readFolder(lessonFiles, dir);

/** Where the app gets an exam's questions: its shipped bank, or its fixture questions in a fixture build. */
export function questionSource(code: string): () => Promise<Question[]> {
  const { dir } = bankFor(code);
  if (fixture) return () => Promise.resolve(fixtureQuestions[`./${dir}/fixture.ts`] ?? []);
  return () => shippedItems(dir);
}

/** Where the app gets an exam's lessons: its shipped lessons, or the fixed lesson set in a fixture build. */
export function lessonSource(code: string): () => Promise<unknown[]> {
  const { dir } = bankFor(code);
  if (fixture) return () => Promise.resolve(Object.values(fixtureLessons).flat());
  return () => shippedLessonFiles(dir);
}

/** The fixed fixture content, for the stats of a fixture build; empty in every other build. */
export const fixtureContent = { questions: fixtureQuestions, lessons: fixtureLessons };
