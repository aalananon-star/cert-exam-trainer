import { test, expect } from '@playwright/test';
import { allExams, openExam, PWA_URL } from './util';

// dist/ served under the GitHub Pages subpath (/cert-exam-trainer/) by the pwa project's web server.
test('installs a service worker and works offline under the Pages subpath', async ({ page, context }) => {
  await page.goto(PWA_URL);
  await expect(page.getByRole('heading', { name: 'Cert Exam Trainer' })).toBeVisible();
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined));
  await page.reload();
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);

  // Offline from here, and no exam has been opened yet: the banks load on demand, so each one below is fetched from the
  // service worker's precache, which holds every bank chunk (the install finished before `ready` resolved).
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Cert Exam Trainer' })).toBeVisible();
  await openExam(page, 'DA0-002');
  await page.getByRole('button', { name: 'Practice: DA0-002' }).click();
  await expect(page.getByRole('heading', { name: /practice/i }).first()).toBeVisible();

  // A second exam, and its lessons (a separate chunk), offline too.
  await allExams(page);
  await openExam(page, 'SY0-801');
  await expect(page.getByText('Could not load', { exact: false })).toHaveCount(0);
  await page.getByRole('button', { name: 'Learn: SY0-801' }).click();
  await expect(page.getByRole('heading', { level: 2, name: /^Learn: .*SY0-801/ })).toBeVisible();
  await expect(page.getByRole('button', { name: /The CIA triad/ }).first()).toBeVisible();
});

test('start-up fetches no bank, and opening an exam fetches only that exam', async ({ browser }) => {
  // No service worker here, so the requests seen are the page's own.
  const context = await browser.newContext({ serviceWorkers: 'block' });
  const page = await context.newPage();
  const chunks: string[] = [];
  page.on('request', (r) => {
    const m = /\/assets\/((?:bank|lessons)-[a-z0-9]+)-[^/]*\.js/.exec(r.url());
    if (m) chunks.push(m[1]);
  });
  await page.goto(PWA_URL);
  await expect(page.getByRole('heading', { name: 'Cert Exam Trainer' })).toBeVisible();
  // The home cards show their counts without any bank.
  await expect(page.getByRole('button', { name: /\(DA0-002\)/ })).toContainText(/Stock: \d+ questions/);
  await page.waitForLoadState('networkidle');
  expect(chunks).toEqual([]);

  await openExam(page, 'DA0-002');
  await expect(page.getByRole('button', { name: 'Practice: DA0-002' })).toBeVisible();
  expect(chunks).toEqual(['bank-dataplus']);
  await context.close();
});

test('manifest is linked and served', async ({ page }) => {
  await page.goto(PWA_URL);
  const href = await page.locator('link[rel="manifest"]').getAttribute('href');
  const res = await page.request.get(new URL(href!, PWA_URL).href);
  expect(res.ok()).toBe(true);
  const manifest = await res.json();
  expect(manifest.start_url).toBe('./');
  const sizes = manifest.icons.map((i: { sizes: string; type: string }) => `${i.sizes} ${i.type}`);
  expect(sizes).toContain('192x192 image/png');
  expect(sizes).toContain('512x512 image/png');
});

test('settings offers the install hint on an iPhone', async ({ browser }) => {
  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
  });
  const page = await context.newPage();
  await page.goto(PWA_URL);
  await page.getByRole('button', { name: /settings/i }).first().click();
  await expect(page.getByRole('heading', { name: 'Install as an app' })).toBeVisible();
  await expect(page.getByText(/Add to Home Screen/)).toBeVisible();
  await context.close();
});
