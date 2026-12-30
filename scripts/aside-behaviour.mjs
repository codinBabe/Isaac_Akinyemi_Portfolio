import { chromium } from '@playwright/test';
const browser = await chromium.launch();
for (const w of [375, 768, 1024, 1440]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 700 } });
  const page = await ctx.newPage();
  await page.goto('http://localhost:4321/about', { waitUntil: 'networkidle' });
  await page.waitForTimeout(900);
  const before = await page.evaluate(() => {
    const root = document.querySelector('[data-astro-transition-persist="aside"]');
    const inner = root?.querySelector('div');
    const cs = inner ? getComputedStyle(inner) : null;
    const r = inner?.getBoundingClientRect();
    return { position: cs?.position, top: r ? Math.round(r.top) : null, height: r ? Math.round(r.height) : null };
  });
  await page.evaluate(() => window.scrollTo(0, 500));
  await page.waitForTimeout(400);
  const after = await page.evaluate(() => {
    const root = document.querySelector('[data-astro-transition-persist="aside"]');
    const inner = root?.querySelector('div');
    const r = inner?.getBoundingClientRect();
    return { top: r ? Math.round(r.top) : null };
  });
  console.log(`${w}px position=${before.position} top=${before.top} h=${before.height} -> after 500px scroll top=${after.top}`);
  await ctx.close();
}
await browser.close();
