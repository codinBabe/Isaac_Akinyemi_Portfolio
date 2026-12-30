import { chromium } from '@playwright/test';
const browser = await chromium.launch();
const ctx = await browser.newContext();
const page = await ctx.newPage();
await page.goto('https://isaac-akinyemi-portfolio.vercel.app/about', { waitUntil: 'networkidle' });
await page.waitForTimeout(1000);
const credit = await page.evaluate(() => {
  const p = [...document.querySelectorAll('p')].find((x) => (x.textContent||'').includes('Designed by'));
  return p ? p.textContent.trim() : null;
});
console.log('ORIGINAL credit:', JSON.stringify(credit));
await ctx.close();
await browser.close();
