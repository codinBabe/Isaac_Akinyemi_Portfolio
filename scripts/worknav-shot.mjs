import { chromium } from '@playwright/test';
import fs from 'node:fs';
const browser = await chromium.launch();
fs.mkdirSync('docs/rebuild/screenshots/worknav-fix', { recursive: true });
for (const w of [1024, 1440]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 900 } });
  const page = await ctx.newPage();
  await page.goto('http://localhost:4321/works/casestudy', { waitUntil: 'networkidle' });
  await page.waitForTimeout(2000);
  await page.screenshot({ path: `docs/rebuild/screenshots/worknav-fix/after-${w}.png` });
  await ctx.close();
}
await browser.close();
console.log('captured');
