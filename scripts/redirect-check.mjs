import { chromium } from '@playwright/test';

const BASE = 'http://localhost:4321';

const browser = await chromium.launch();
const page = await browser.newPage();

const results = [];

// Preview meta-refresh redirects (static: rendered as HTML meta-refresh pages)
for (const [src, expected] of [
  ['/', '/works/casestudy'],
  ['/works', '/works/casestudy'],
]) {
  await page.goto(BASE + src, { waitUntil: 'domcontentloaded' });
  const url = page.url();
  const refresh = await page.getAttribute('meta[http-equiv="refresh"]', 'content').catch(() => null);
  const canonical = await page.getAttribute('link[rel="canonical"]', 'href').catch(() => null);
  results.push({ src, finalUrl: url.replace(BASE, ''), refreshTarget: refresh, canonical, expected });
  console.log(`${src} -> refresh=${refresh} canonical=${canonical} (expected target ${expected})`);
}

// Confirm internal links point directly at the final route (no redirect hop)
const direct = await page.goto(BASE + '/works/casestudy', { waitUntil: 'networkidle' });
const worksLinks = await page.$$eval('a[href]', (els) =>
  els.map((e) => e.getAttribute('href')).filter((h) => h === '/works')
);
console.log(`\nBare "/works" internal links remaining on /works/casestudy: ${worksLinks.length}`);

await browser.close();
