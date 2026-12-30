import { chromium } from '@playwright/test';

const NEW = 'http://localhost:4321';
const browser = await chromium.launch();
const results = {};

// --- A. Footer persists on case-study -> case-study ---
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(NEW + '/comrade-project', { waitUntil: 'networkidle' });
  await page.waitForTimeout(300);
  await page.evaluate(() => {
    const f = document.querySelector('footer[data-astro-transition-persist="footer"]');
    if (f) f.setAttribute('data-marker', 'footer-survived');
  });
  await page.evaluate(() => { const a = document.createElement('a'); a.href = '/hymns-project'; document.body.appendChild(a); a.click(); });
  await page.waitForTimeout(2400);
  results.footerPersisted = await page.evaluate(() => document.querySelector('footer[data-marker="footer-survived"]') !== null);
  results.footerUrl = page.url().replace(NEW, '');
  await ctx.close();
}

// --- B. reduced-motion: no view-transition animation ---
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto(NEW + '/comrade-project', { waitUntil: 'networkidle' });
  const anims = await page.evaluate(async () => {
    const a = document.createElement('a'); a.href = '/hymns-project'; document.body.appendChild(a);
    a.click();
    await new Promise((r) => setTimeout(r, 300));
    // if reduced-motion worked, no long view-transition animation should be running
    return document.getAnimations().map((x) => Math.round(x.effect?.getTiming?.().duration ?? 0)).filter((d) => d >= 1000);
  });
  results.reducedMotionLongAnims = anims;
  results.reducedMotionUrl = page.url().replace(NEW, '');
  await ctx.close();
}

// --- C. scroll restoration (case-study page, scroll then navigate) ---
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(NEW + '/comrade-project', { waitUntil: 'networkidle' });
  await page.evaluate(() => { document.body.style.minHeight = '3000px'; });
  await page.evaluate(() => window.scrollTo(0, 600));
  const before = await page.evaluate(() => window.scrollY);
  await page.evaluate(() => { const a = document.createElement('a'); a.href = '/hymns-project'; document.body.appendChild(a); a.click(); });
  await page.waitForTimeout(2400);
  const after = await page.evaluate(() => window.scrollY);
  results.scroll = { before, after };
  await ctx.close();
}

console.log(JSON.stringify(results, null, 2));
await browser.close();
