import { chromium } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

const ORIGINAL = 'https://isaac-akinyemi-portfolio.vercel.app';
const NEW = 'http://localhost:4321';
const routes = [
  '/comrade-project',
  '/hymns-project',
  '/ecobank-projects',
  '/tickvent-project',
  "/toyin's-portfolio",
  '/deso-realtor',
  '/building-band',
];
const viewports = [375, 768, 1024, 1280, 1440];

const outDir = path.join(process.cwd(), 'docs', 'rebuild', 'screenshots', 'case-studies');
fs.mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch();
const rows = [];

for (const route of routes) {
  for (const w of viewports) {
    for (const [label, base] of [['original', ORIGINAL], ['new', NEW]]) {
      const ctx = await browser.newContext({ viewport: { width: w, height: 900 } });
      const page = await ctx.newPage();
      const consoleErrors = [];
      const failedImgs = [];
      page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
      page.on('pageerror', (e) => consoleErrors.push(String(e)));
      page.on('requestfailed', (r) => { if (r.resourceType() === 'image') failedImgs.push(r.url()); });
      try {
        await page.goto(base + route, { waitUntil: 'networkidle', timeout: 40000 });
        await page.waitForTimeout(600);
        const m = await page.evaluate(() => ({
          img: document.querySelectorAll('img').length,
          broken: [...document.querySelectorAll('img')].filter((i) => !i.complete || i.naturalWidth === 0).length,
          h2: document.querySelectorAll('h1,h2,h3,h4').length,
          overflow: document.documentElement.scrollWidth > window.innerWidth,
          title: document.title,
        }));
        const file = `${route.replace(/\//g, '_').replace(/'/g, '')}-${w}-${label}.png`;
        await page.screenshot({ path: path.join(outDir, file), fullPage: true });
        rows.push({ route, w, label, ...m, consoleErrors: consoleErrors.length, failedImgs: failedImgs.length });
      } catch (err) {
        rows.push({ route, w, label, error: String(err).slice(0, 100) });
      }
      await ctx.close();
    }
  }
}
await browser.close();
fs.writeFileSync(path.join(outDir, 'report.json'), JSON.stringify(rows, null, 2));

for (const r of rows) {
  if (r.error) { console.log(`${r.route} ${r.w} ${r.label} ERROR ${r.error}`); continue; }
  const flag = r.overflow || r.consoleErrors || r.failedImgs ? '  <-- CHECK' : '';
  console.log(`${r.route.padEnd(22)} ${r.w} ${r.label.padEnd(8)} img=${r.img} broken=${r.broken} headings=${r.h2} overflow=${r.overflow} console=${r.consoleErrors} failImg=${r.failedImgs}${flag}`);
}
console.log('done ->', outDir);
