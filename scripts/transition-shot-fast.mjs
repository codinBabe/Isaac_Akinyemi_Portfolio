import { chromium } from '@playwright/test';
const NEW = 'http://localhost:4321';
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
await page.goto(NEW + '/comrade-project', { waitUntil: 'networkidle' });
await page.waitForTimeout(400);
await page.evaluate(() => { const a = document.createElement('a'); a.href = '/hymns-project'; document.body.appendChild(a); a.click(); });
await page.waitForTimeout(520); // mid enter (old already out, new sliding in)
await page.screenshot({ path: 'docs/rebuild/screenshots/transition-350ms-mid.png' });
await browser.close();
console.log('captured');
