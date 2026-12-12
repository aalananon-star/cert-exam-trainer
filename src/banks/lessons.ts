import { lessonSchema, type Lesson } from '../domain/lesson';
import { BANKS } from './paths';
import { lessonSource, shippedLessonFiles } from './sources';

/** Validates lessons on load, naming the lesson that fails. */
function parseLessons(raw: unknown[]): Lesson[] {
  return raw.map((x, i) => {
    const r = lessonSchema.safeParse(x);
    if (r.success) return r.data;
    const id = (x as { id?: unknown })?.id ?? `#${i + 1}`;
    const issue = r.error.issues[0];
    throw new Error(`lesson ${String(id)} is invalid: ${issue.path.join('.')}: ${issue.message}`);
  });
}

const loaded = new Map<string, Promise<Lesson[]>>();

/**
 * An exam's lessons, fetched the first time they are asked for. A shipped bank's lessons sit in the folder of its
 * exam; a fixture build (unit tests, the e2e build) has a small fixed set instead.
 */
export function getLessons(exam: string): Promise<Lesson[]> {
  let p = loaded.get(exam);
  if (!p) {
    p = (BANKS[exam] ? lessonSource(exam)() : Promise.resolve([])).then((raw) => parseLessons(raw).filter((l) => l.exam === exam));
    p.catch(() => loaded.delete(exam));
    loaded.set(exam, p);
  }
  return p;
}

/** An exam's shipped lessons, validated, whatever the build mode: what the shipped-bank tests and release tools read. */
export async function shippedLessons(exam: string): Promise<Lesson[]> {
  return parseLessons(await shippedLessonFiles(BANKS[exam].dir)).filter((l) => l.exam === exam);
}
