import { chromium } from '@playwright/test';

const NEW = 'http://localhost:4321';
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();

// measure BEFORE hydration (SSR state with transform: scale(0.8))
await page.goto(NEW + '/works/casestudy', { waitUntil: 'domcontentloaded' });
const ssr = await page.evaluate(() => {
  const nav = document.querySelector('[data-astro-transition-persist="worknav"] nav');
  if (!nav) return null;
  const r = nav.getBoundingClientRect();
  const cs = getComputedStyle(nav);
  return {
    rect: { l: Math.round(r.left), r: Math.round(r.right), t: Math.round(r.top), w: Math.round(r.width) },
    transform: cs.transform,
    transformOrigin: cs.transformOrigin,
    opacity: cs.opacity,
    position: cs.position,
    left: cs.left,
  };
});
console.log('SSR (before hydration):', JSON.stringify(ssr));

// measure AFTER hydration completes
await page.waitForTimeout(2500);
const hydrated = await page.evaluate(() => {
  const nav = document.querySelector('[data-astro-transition-persist="worknav"] nav');
  const r = nav.getBoundingClientRect();
  const cs = getComputedStyle(nav);
  return {
    rect: { l: Math.round(r.left), r: Math.round(r.right), t: Math.round(r.top), w: Math.round(r.width) },
    transform: cs.transform,
    transformOrigin: cs.transformOrigin,
    opacity: cs.opacity,
    left: cs.left,
  };
});
console.log('After hydration:', JSON.stringify(hydrated));

await browser.close();
