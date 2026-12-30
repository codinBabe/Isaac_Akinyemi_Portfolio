import { chromium } from '@playwright/test';
const NEW = 'http://localhost:4321';
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const errs = [];
page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
page.on('pageerror', (e) => errs.push(String(e)));
await page.goto(NEW + '/about', { waitUntil: 'networkidle' });
await page.waitForTimeout(1200);

const accordionButtons = await page.evaluate(() => [...document.querySelectorAll('button[aria-expanded]')].length);
const before = await page.evaluate(() => document.body.textContent.includes('EARLY DESIGNS'));
await page.evaluate(() => { const b = document.querySelector('button[aria-expanded]'); b?.click(); });
await page.waitForTimeout(1000);
const after = await page.evaluate(() => document.body.textContent.includes('EARLY DESIGNS'));
const imgCount = await page.evaluate(() => document.querySelectorAll('img').length);
const expanded = await page.evaluate(() => document.querySelector('button[aria-expanded]')?.getAttribute('aria-expanded'));

console.log('accordion buttons:', accordionButtons, '| before:', before, '| after:', after, '| imgs:', imgCount, '| aria-expanded:', expanded, '| console errors:', errs.length);
await ctx.close();
await browser.close();
