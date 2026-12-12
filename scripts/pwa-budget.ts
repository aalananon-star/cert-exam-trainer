// Size rules for the hosted (PWA) build, shared by vite.config.ts and src/content/pwa-build.test.ts.
// Plain data and pure functions, so Node tools and the Vite config can import it.

/**
 * Workbox skips any file bigger than this when it builds the precache list, and the app would then not
 * work offline. It is a limit per file, not for the whole app: each bank has its own chunk so that a new
 * bank adds a file instead of growing the main bundle. Do not raise it to make a build pass; split instead.
 */
export const PRECACHE_LIMIT_BYTES = 3 * 1024 * 1024;

/**
 * What a first visit downloads before anything can be shown: index.html and every script, preloaded module and stylesheet
 * it names. No question bank is among them (banks load when an exam is opened), so the total stays this small however
 * many banks ship. Raising it means something other than a bank grew; find that first.
 */
export const STARTUP_BUDGET_BYTES = 1024 * 1024;

/** A bank chunk may fill at most this share of the per-file limit; past it, split the bank before it fails the build. */
export const BANK_CHUNK_SHARE = 0.75;

/** The chunk-name prefixes: a bank's items (needed by every study mode) and its lessons (needed only by Learn). */
export const ITEMS_CHUNK_PREFIX = 'bank-';
export const LESSONS_CHUNK_PREFIX = 'lessons-';

/**
 * Rollup `manualChunks` rule: every item file of one bank (src/banks/<dir>/items/*.json) goes to one chunk named
 * bank-<dir>, and every lesson file to one named lessons-<dir>. Nothing else is moved, so the main bundle keeps the app
 * and the metadata. Each chunk is fetched by a dynamic import the first time that part of the bank is needed.
 */
export function bankChunk(id: string): string | undefined {
  const m = /\/src\/banks\/([^/]+)\/(items|lessons)\/[^/]+\.json$/.exec(id.replace(/\\/g, '/').split('?')[0]);
  if (!m) return undefined;
  return `${m[2] === 'items' ? ITEMS_CHUNK_PREFIX : LESSONS_CHUNK_PREFIX}${m[1]}`;
}

/** Whether a built file name (assets/bank-sot001-1a2b3c.js) is one of the bank chunks. */
export const isBankChunk = (file: string) => /(?:^|\/)(?:bank|lessons)-[a-z0-9]+-[\w-]+\.js$/.test(file);

/**
 * The files an index.html loads when the page opens, as paths relative to the built folder: its scripts, its preloaded
 * modules and its stylesheets. The manifest and icons are not counted, and neither is anything loaded later by code.
 */
export function startupFiles(html: string): string[] {
  const out: string[] = [];
  for (const tag of html.match(/<(?:script|link)\b[^>]*>/g) ?? []) {
    const rel = /\brel="([^"]*)"/.exec(tag)?.[1];
    const ref = /\b(?:src|href)="([^"]*)"/.exec(tag)?.[1];
    if (!ref || /^(?:[a-z]+:)?\/\//.test(ref)) continue;
    if (tag.startsWith('<script') || rel === 'modulepreload' || rel === 'stylesheet' || rel === 'preload') out.push(ref.replace(/^\.\//, ''));
  }
  return out;
}
