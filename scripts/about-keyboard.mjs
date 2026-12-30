import { chromium } from '@playwright/test';
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 800 } });
const page = await ctx.newPage();
await page.goto('http://localhost:4321/about', { waitUntil: 'networkidle' });
await page.waitForTimeout(1000);

// Tab to the first accordion button and press Enter
const btn = page.locator('button[aria-expanded]').first();
await btn.focus();
const focused = await page.evaluate(() => document.activeElement?.getAttribute('aria-expanded'));
await page.keyboard.press('Enter');
await page.waitForTimeout(600);
const expanded = await page.evaluate(() => document.querySelectorAll('button[aria-expanded="true"]').length);
console.log('keyboard: focused aria-expanded=', focused, '| after Enter expanded=', expanded);

// rapid switching: click 6 sections quickly
const names = ['journey','personality','whoisisaac','services','feedback','miscellaneous'];
for (const n of names) {
  await page.evaluate((nn) => {
    const h = document.querySelector(`[data-about-section="${nn}"]`);
    h?.querySelector('button[aria-expanded]')?.click();
  }, n);
}
await page.waitForTimeout(800);
const final = await page.evaluate(() => ({
  expanded: document.querySelectorAll('button[aria-expanded="true"]').length,
  miscVisible: (() => { const h = document.querySelector('[data-about-section="miscellaneous"]'); const r = h?.getBoundingClientRect(); return r ? r.top >= 0 : false; })(),
  consoleErrs: 0,
}));
console.log('rapid switch: expanded=', final.expanded, '| misc header top>=0:', final.miscVisible);
await ctx.close();
await browser.close();
