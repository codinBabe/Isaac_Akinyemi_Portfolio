import { chromium } from '@playwright/test';
const NEW = 'http://localhost:4321';
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
await page.goto(NEW + '/comrade-project', { waitUntil: 'networkidle' });
await page.waitForTimeout(500);
await page.evaluate(() => { const a = document.createElement('a'); a.href = '/hymns-project'; document.body.appendChild(a); a.click(); });
await page.waitForTimeout(500); // old exiting (should be gone/off-left, new not yet entered)
await page.screenshot({ path: 'docs/rebuild/screenshots/transition-seq-500ms.png' });
await page.waitForTimeout(1000); // new entering (t ~1.5s)
await page.screenshot({ path: 'docs/rebuild/screenshots/transition-seq-1500ms.png' });
await browser.close();
console.log('captured sequential transition screenshots');
