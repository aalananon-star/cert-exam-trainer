/// <reference types="vite-plugin-pwa/client" />
/// <reference types="vite/client" />

/** Injected by vite.config.ts `define`. */
declare const __APP_VERSION__: string;
/** True for the hosted PWA build (dist/), false for the single-file and dev builds. */
declare const __PWA__: boolean;

/** Counts of every bank's items and lessons, computed from the bank files when the app is built (scripts/bank-stats.ts). */
declare module 'virtual:bank-stats' {
  const stats: Record<string, import('./banks/stats').BankStat>;
  export default stats;
}

/** Public report settings (relay URL, Turnstile site key). Unset means reporting is off. */
interface ImportMetaEnv {
  readonly VITE_REPORT_URL?: string;
  readonly VITE_TURNSTILE_SITEKEY?: string;
}
