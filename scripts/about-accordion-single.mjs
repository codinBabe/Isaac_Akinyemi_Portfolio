import { chromium } from '@playwright/test';
const NEW = 'http://localhost:4321';
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
await page.goto(NEW + '/about', { waitUntil: 'networkidle' });
await page.waitForTimeout(1200);

const expandedCount = () => page.evaluate(() => [...document.querySelectorAll('button[aria-expanded="true"]')].length);
const sectionOpen = (txt) => page.evaluate((t) => document.body.textContent.includes(t), txt);

const clickHeader = (txt) => page.evaluate((t) => {
  const btn = [...document.querySelectorAll('button[aria-expanded]')].find((b) => b.parentElement?.textContent?.includes(t));
  btn?.click();
}, txt);

console.log('initial expanded:', await expandedCount());

await clickHeader('design journey');
await page.waitForTimeout(400);
console.log('after open journey: expanded=', await expandedCount(), '| journey open=', await sectionOpen('EARLY DESIGNS'));

await clickHeader('personality');
await page.waitForTimeout(400);
console.log('after open personality: expanded=', await expandedCount(), '| personality open=', await sectionOpen('INFJ-A'), '| journey closed=', !(await sectionOpen('EARLY DESIGNS')));

await clickHeader('personality');
await page.waitForTimeout(400);
console.log('after close personality: expanded=', await expandedCount());

await ctx.close();
await browser.close();
