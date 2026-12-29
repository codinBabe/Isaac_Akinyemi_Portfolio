import { chromium } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

const ORIGINAL = 'https://isaac-akinyemi-portfolio.vercel.app';
const NEW = 'http://localhost:4321';
const routes = ['/about', '/resume'];
const viewports = [375, 768, 1024, 1280, 1440];

const outDir = path.join(process.cwd(), 'docs', 'rebuild', 'screenshots', 'about-resume');
fs.mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch();
for (const route of routes) {
  for (const w of viewports) {
    for (const [label, base] of [['original', ORIGINAL], ['new', NEW]]) {
      const ctx = await browser.newContext({ viewport: { width: w, height: 900 } });
      const page = await ctx.newPage();
      const errs = [];
      const failedImgs = [];
      page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
      page.on('pageerror', (e) => errs.push(String(e)));
      page.on('requestfailed', (r) => { if (r.resourceType() === 'image') failedImgs.push(r.url()); });
      await page.goto(base + route, { waitUntil: 'networkidle', timeout: 40000 });
      await page.waitForTimeout(800);
      const m = await page.evaluate(() => ({
        img: document.querySelectorAll('img').length,
        headings: document.querySelectorAll('h1,h2,h3,h4').length,
        overflow: document.documentElement.scrollWidth > window.innerWidth,
      }));
      const file = `${route.replace(/\//g, '_')}-${w}-${label}.png`;
      await page.screenshot({ path: path.join(outDir, file), fullPage: true });
      const flag = m.overflow || errs.length || failedImgs.length ? '  <-- CHECK' : '';
      console.log(`${route.padEnd(9)} ${w} ${label.padEnd(8)} img=${m.img} headings=${m.headings} overflow=${m.overflow} console=${errs.length} failImg=${failedImgs.length}${flag}`);
      await ctx.close();
    }
  }
}
await browser.close();
console.log('done ->', outDir);
