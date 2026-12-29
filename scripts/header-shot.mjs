import { chromium } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

const ORIGINAL = 'https://isaac-akinyemi-portfolio.vercel.app';
const NEW = 'http://localhost:4321';
const widths = [768, 800, 900, 1024, 1100, 1280];

const outDir = path.join(process.cwd(), 'docs', 'rebuild', 'screenshots', 'header-overflow');
fs.mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch();
for (const [label, base] of [['before-original', ORIGINAL], ['after-new', NEW]]) {
  for (const w of widths) {
    const ctx = await browser.newContext({ viewport: { width: w, height: 800 } });
    const page = await ctx.newPage();
    await page.goto(base + '/works/casestudy', { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(1000);
    await page.screenshot({ path: path.join(outDir, `${label}-${w}px.png`) });
    await ctx.close();
  }
}
await browser.close();
console.log('captured header screenshots to', outDir);
