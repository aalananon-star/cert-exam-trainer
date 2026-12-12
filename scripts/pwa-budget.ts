// Size rules for the hosted (PWA) build, shared by vite.config.ts and src/content/pwa-build.test.ts.
// Plain data and one pure function, so Node tools and the Vite config can import it.

/**
 * Workbox skips any file bigger than this when it builds the precache list, and the app would then not
 * work offline. It is a limit per file, not for the whole app: each bank has its own chunk so that a new
 * bank adds a file instead of growing the main bundle. Do not raise it to make a build pass; split instead.
 */
export const PRECACHE_LIMIT_BYTES = 3 * 1024 * 1024;

/** The main bundle holds the app and every exam's metadata, but no question bank. It must stay well under the limit. */
export const MAIN_BUNDLE_BUDGET_BYTES = 1024 * 1024;

/** A bank chunk may fill at most this share of the per-file limit; past it, split the bank before it fails the build. */
export const BANK_CHUNK_SHARE = 0.75;

/**
 * Rollup `manualChunks` rule: every item and lesson file of one bank (src/banks/<dir>/items|lessons/*.json) goes to
 * one chunk named bank-<dir>. Nothing else is moved, so the main bundle keeps the app, the metadata and the fixtures.
 */
export function bankChunk(id: string): string | undefined {
  const m = /\/src\/banks\/([^/]+)\/(?:items|lessons)\/[^/]+\.json$/.exec(id.replace(/\\/g, '/').split('?')[0]);
  return m ? `bank-${m[1]}` : undefined;
}
