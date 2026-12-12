import type { Question } from '../domain/types';

/**
 * A shipped bank from its per-objective JSON files, in file-name order. Each bank's items.ts calls it with its own
 * `import.meta.glob`, which has to be written out in that file (Vite reads the pattern from the source text).
 */
export function orderedItems(files: Record<string, Question[]>): Question[] {
  return Object.keys(files)
    .sort()
    .flatMap((f) => files[f]);
}
