/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { VitePWA } from 'vite-plugin-pwa';
import { readFileSync } from 'node:fs';
import { bankStatsPlugin } from './scripts/bank-stats';
import { reviewPlugin } from './scripts/review-plugin';
import { PRECACHE_LIMIT_BYTES, bankChunk } from './scripts/pwa-budget';

const single = process.env.SINGLE === '1';
const version = (JSON.parse(readFileSync('package.json', 'utf8')) as { version: string }).version;

// The hosted build (dist/) is the PWA; the single file runs from file:// and never gets a service worker.
const pwa = VitePWA({
  registerType: 'autoUpdate',
  injectRegister: false,
  includeAssets: ['icon.svg', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png'],
  manifest: {
    name: 'Cert Exam Trainer',
    short_name: 'Exam Trainer',
    description: 'Offline practice-exam trainer for IT certification exams.',
    start_url: './',
    scope: './',
    display: 'standalone',
    theme_color: '#1f2d3d',
    background_color: '#ffffff',
    icons: [
      { src: 'icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      { src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
    ],
  },
  workbox: {
    globPatterns: ['**/*.{js,css,html,svg,png,webmanifest}'],
    navigateFallback: 'index.html',
    cleanupOutdatedCaches: true,
    // A limit per file. Every bank has its own chunks (bankChunk below), so more banks add files, not size to one.
    // The bank chunks are loaded on demand but still precached: the service worker fetches them after the page is up,
    // so every exam works offline even if it was never opened online, and a deploy re-fetches only the banks that changed.
    maximumFileSizeToCacheInBytes: PRECACHE_LIMIT_BYTES,
  },
});

export default defineConfig(({ command }) => ({
  base: './',
  // The single file stays one file: no public/ assets copied beside it.
  publicDir: single ? false : 'public',
  define: {
    __APP_VERSION__: JSON.stringify(version),
    __PWA__: JSON.stringify(command === 'build' && !single),
  },
  plugins: [react(), reviewPlugin(), bankStatsPlugin(), ...(single ? [viteSingleFile()] : [pwa])],
  build: {
    outDir: process.env.VITE_BANK === 'fixture' ? 'dist-e2e' : single ? 'dist-single' : 'dist',
    // The hosted build gets a chunk of items and a chunk of lessons per bank, fetched when an exam is opened. The single
    // file inlines everything (it has to run from file://), so it takes no chunk rules.
    rollupOptions: single ? {} : { output: { manualChunks: bankChunk } },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test-setup.ts'],
    include: ['src/**/*.test.{ts,tsx}', 'scripts/**/*.test.ts', 'relay/src/**/*.test.ts'],
    passWithNoTests: true,
    env: { VITE_BANK: 'fixture' },
    // Git and build-reading tests wait on the machine when every jsdom file runs at once.
    testTimeout: 20_000,
    hookTimeout: 30_000,
  },
}));
