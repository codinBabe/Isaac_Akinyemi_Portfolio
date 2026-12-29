import { chromium } from '@playwright/test';

const NEW = 'http://localhost:4321';
const widths = [768, 800, 900, 1024, 1100, 1280, 1440];

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
for (const w of widths) {
  const page = await ctx.newPage();
  await page.setViewportSize({ width: w, height: 800 });
  await page.goto(NEW + '/works/casestudy', { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(600);
  const m = await page.evaluate(() => {
    const nav = [...document.querySelectorAll('nav')].find((n) => n.className.includes('lg:block'));
    const btn = [...(nav?.querySelectorAll('button') || [])].find((b) => (b.textContent || '').includes('Contact Isaac'));
    const r = btn ? btn.getBoundingClientRect() : null;
    const mobileNav = [...document.querySelectorAll('nav')].find((n) => n.className.includes('lg:hidden'));
    const mobileVisible = !!mobileNav && mobileNav.getBoundingClientRect().height > 0;
    return {
      inner: window.innerWidth,
      scroll: document.documentElement.scrollWidth,
      desktopNavVisible: !!nav && nav.getBoundingClientRect().width > 0,
      btnRight: r ? Math.round(r.right) : null,
      btnWithinViewport: r ? r.right <= window.innerWidth + 1 : null,
      mobileNavVisible: mobileVisible,
    };
  });
  console.log(
    `${String(w).padEnd(5)} desktopNav=${m.desktopNavVisible} mobileNav=${m.mobileNavVisible} btnRight=${m.btnRight} withinViewport=${m.btnWithinViewport} hOverflow=${m.scroll > m.inner}`,
  );
  await page.close();
}
await browser.close();
