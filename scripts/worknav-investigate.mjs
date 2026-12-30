import { chromium } from '@playwright/test';

const NEW = 'http://localhost:4321';
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const errs = [];
page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
page.on('pageerror', (e) => errs.push(String(e)));

async function snap(label) {
  const m = await page.evaluate(() => {
    const nav = document.querySelector('[data-astro-transition-persist="worknav"]');
    const inner = nav?.querySelector('nav');
    const el = inner ?? nav;
    const r = el?.getBoundingClientRect();
    const cs = el ? getComputedStyle(el) : null;
    const firstTab = nav?.querySelector('a');
    const tr = firstTab?.getBoundingClientRect();
    const activeTab = nav?.querySelector('a.bg-tintblue1');
    return {
      navRect: r ? { l: Math.round(r.left), r: Math.round(r.right), t: Math.round(r.top) } : null,
      navPos: cs?.position,
      navLeft: cs?.left,
      navWidth: cs?.width,
      navTransform: cs?.transform,
      navZ: cs?.zIndex,
      navOpacity: cs?.opacity,
      firstTab: tr ? { l: Math.round(tr.left) } : null,
      activeText: activeTab?.textContent?.trim(),
      activeIslandAttr: nav?.getAttribute('data-astro-transition-persist'),
    };
  });
  console.log(label, JSON.stringify(m));
  return m;
}

await page.goto(NEW + '/works/casestudy', { waitUntil: 'networkidle' });
await page.waitForTimeout(1500); // let initial animation finish
await snap('INITIAL (casestudy active)');

await page.click('a[href="/works/website"]');
await page.waitForTimeout(2200); // 2s transition + re-hydration
await snap('AFTER click Website Design');

await page.click('a[href="/works/exploration"]');
await page.waitForTimeout(2200);
await snap('AFTER click UI Explorations');

await page.click('a[href="/works/casestudy"]');
await page.waitForTimeout(2200);
await snap('AFTER click back to Case Study');

console.log('console errors:', errs);
await browser.close();
