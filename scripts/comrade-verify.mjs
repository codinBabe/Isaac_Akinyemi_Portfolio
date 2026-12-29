import { chromium } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

const ORIGINAL = 'https://isaac-akinyemi-portfolio.vercel.app';
const NEW = 'http://localhost:4321';
const viewports = [375, 768, 1024, 1280, 1440];

const outDir = path.join(process.cwd(), 'docs', 'rebuild', 'screenshots', 'comrade');
fs.mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch();
const R = [];

for (const w of viewports) {
  for (const [label, base] of [['original', ORIGINAL], ['new', NEW]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: 900 } });
    const page = await ctx.newPage();
    const consoleErrors = [];
    const pageErrors = [];
    const failedImgs = [];
    page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
    page.on('pageerror', (e) => pageErrors.push(String(e)));
    page.on('requestfailed', (r) => { if (r.resourceType() === 'image') failedImgs.push(r.url()); });
    try {
      await page.goto(base + '/comrade-project', { waitUntil: 'networkidle', timeout: 40000 });
      await page.waitForTimeout(800);
      const m = await page.evaluate(() => ({
        innerWidth: window.innerWidth,
        scrollWidth: document.documentElement.scrollWidth,
        imgCount: document.querySelectorAll('img').length,
        brokenImgs: [...document.querySelectorAll('img')].filter((i) => !i.complete || i.naturalWidth === 0).length,
        h1h2Count: document.querySelectorAll('h1,h2').length,
        title: document.title,
        swiper: !!document.querySelector('.swiper'),
        bodyFont: getComputedStyle(document.body).fontFamily,
      }));
      const file = `comrade-${w}-${label}.png`;
      await page.screenshot({ path: path.join(outDir, file), fullPage: true });
      R.push({ w, label, ...m, consoleErrors, pageErrors, failedImgs });
    } catch (err) {
      R.push({ w, label, error: String(err).slice(0, 160), consoleErrors, pageErrors, failedImgs });
    }
    await ctx.close();
  }
}

await browser.close();
fs.writeFileSync(path.join(outDir, 'comrade-report.json'), JSON.stringify(R, null, 2));

for (const r of R) {
  if (r.error) { console.log(`${r.w} ${r.label} ERROR: ${r.error}`); continue; }
  console.log(`${r.w} ${r.label} | imgs=${r.imgCount} broken=${r.brokenImgs} h2=${r.h1h2Count} swiper=${r.swiper} overflow=${r.scrollWidth > r.innerWidth} console=${r.consoleErrors.length} pageErr=${r.pageErrors.length} failedImgs=${r.failedImgs.length}`);
}
console.log('done ->', outDir);
