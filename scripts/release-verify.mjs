import { chromium } from '@playwright/test';

const BASE = 'http://localhost:4321';
const SITE = 'https://isaac-akinyemi-portfolio.vercel.app';

const routes = [
  { path: '/', expect: '/works/casestudy', kind: 'redirect' },
  { path: '/works', expect: '/works/casestudy', kind: 'redirect' },
  { path: '/works/casestudy', expect: '/works/casestudy' },
  { path: '/works/website', expect: '/works/website' },
  { path: '/works/exploration', expect: '/works/exploration' },
  { path: '/about', expect: '/about' },
  { path: '/resume', expect: '/resume' },
  { path: '/comrade-project', expect: '/comrade-project' },
  { path: '/hymns-project', expect: '/hymns-project' },
  { path: '/ecobank-projects', expect: '/ecobank-projects' },
  { path: '/tickvent-project', expect: '/tickvent-project' },
  { path: '/toyin\'s-portfolio', expect: '/toyin\'s-portfolio' },
  { path: '/deso-realtor', expect: '/deso-realtor' },
  { path: '/building-band', expect: '/building-band' },
  { path: '/404', expect: '/404', status: 404 },
  { path: '/does-not-exist', expect: '/does-not-exist', status: 404 },
];

const browser = await chromium.launch();
const results = [];
let totalConsoleErrors = 0;
let totalPageErrors = 0;

for (const r of routes) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const consoleErrors = [];
  const pageErrors = [];
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
  page.on('pageerror', (e) => pageErrors.push(String(e)));

  const resp = await page.goto(BASE + r.path, { waitUntil: 'networkidle' });
  await page.waitForTimeout(300);
  const finalPath = new URL(page.url()).pathname || '/';

  // scroll to trigger lazy images, then check for broken images
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 600) {
      window.scrollTo(0, y);
      await new Promise((res) => setTimeout(res, 40));
    }
  });
  await page.waitForTimeout(400);
  const brokenImages = await page.$$eval('img', (els) =>
    els.filter((e) => e.complete && e.naturalWidth === 0).length
  );

  const title = await page.title();
  const canonical = await page.getAttribute('link[rel="canonical"]', 'href').catch(() => null);
  const h1 = await page.$$eval('h1', (els) => els.length);

  const ok =
    finalPath === r.expect &&
    title.length > 0 &&
    h1 >= 1 &&
    consoleErrors.length === 0 &&
    pageErrors.length === 0 &&
    brokenImages === 0;

  totalConsoleErrors += consoleErrors.length;
  totalPageErrors += pageErrors.length;

  results.push({ ...r, finalPath, status: resp?.status(), title, canonical, h1, brokenImages, consoleErrors: consoleErrors.length, ok });

  console.log(
    `${ok ? 'PASS' : 'FAIL'} ${r.path.padEnd(22)} final=${finalPath.padEnd(22)} status=${resp?.status()} h1=${h1} brokenImg=${brokenImages} consoleErr=${consoleErrors.length} title="${title}"`
  );

  await page.close();
}

// Browser back/forward + internal navigation
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto(BASE + '/works/casestudy', { waitUntil: 'networkidle' });
await page.click('header a[href="/about"]').catch(() => page.click('a[href="/about"]').catch(() => {}));
await page.waitForTimeout(700);
const afterNav = new URL(page.url()).pathname;
await page.goBack();
await page.waitForTimeout(700);
const afterBack = new URL(page.url()).pathname;
await page.goForward();
await page.waitForTimeout(700);
const afterForward = new URL(page.url()).pathname;
await page.close();

// Refresh test (direct URL + reload)
const page2 = await browser.newPage({ viewport: { width: 375, height: 812 } });
const pErr = [];
page2.on('pageerror', (e) => pErr.push(String(e)));
await page2.goto(BASE + '/comrade-project', { waitUntil: 'networkidle' });
await page2.reload({ waitUntil: 'networkidle' });
const reloadOk = new URL(page2.url()).pathname === '/comrade-project' && pErr.length === 0;
await page2.close();

console.log(`\n=== NAVIGATION ===`);
console.log(`internal nav -> ${afterNav} (expect /about)`);
console.log(`back -> ${afterBack} (expect /works/casestudy)`);
console.log(`forward -> ${afterForward} (expect /about)`);
console.log(`refresh on /comrade-project: ${reloadOk ? 'PASS' : 'FAIL'}`);

const failed = results.filter((r) => !r.ok);
console.log(`\n=== SUMMARY ===`);
console.log(`routes: ${results.length}, passed: ${results.length - failed.length}, failed: ${failed.length}`);
console.log(`total console errors: ${totalConsoleErrors}, total page errors: ${totalPageErrors}`);
if (failed.length) failed.forEach((f) => console.log('  FAILED:', f.path, 'final=', f.finalPath, 'status=', f.status, 'h1=', f.h1, 'brokenImg=', f.brokenImages, 'consoleErr=', f.consoleErrors));

await browser.close();
