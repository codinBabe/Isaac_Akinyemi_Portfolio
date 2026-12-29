import { chromium } from '@playwright/test';

const NEW = 'http://localhost:4321';
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1024, height: 900 } });
const page = await ctx.newPage();

async function count(label) {
  const m = await page.evaluate(() => {
    const islands = [...document.querySelectorAll('[data-astro-transition-persist="worknav"]')];
    const navs = [...document.querySelectorAll('nav.fixed')];
    return {
      worknavIslands: islands.length,
      fixedNavs: navs.length,
      navLefts: navs.map((n) => Math.round(n.getBoundingClientRect().left)),
      navRects: navs.map((n) => { const r = n.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.right)]; }),
      activeTabs: [...document.querySelectorAll('a.bg-tintblue1')].map((a) => a.textContent.trim()),
      activePositions: [...document.querySelectorAll('a.bg-tintblue1')].map((a) => Math.round(a.getBoundingClientRect().left)),
    };
  });
  console.log(label, JSON.stringify(m));
}

await page.goto(NEW + '/works/casestudy', { waitUntil: 'networkidle' });
await page.waitForTimeout(1500);
await count('INITIAL');

// click website (via real click)
await page.click('a[href="/works/website"]');
await page.waitForTimeout(2200);
await count('AFTER website');

// click exploration
await page.click('a[href="/works/exploration"]');
await page.waitForTimeout(2200);
await count('AFTER exploration');

// click active tab (exploration again)
await page.click('a[href="/works/exploration"]');
await page.waitForTimeout(2200);
await count('AFTER re-click exploration');

// browser back
await page.goBack();
await page.waitForTimeout(2200);
await count('AFTER back');

await browser.close();
