import { chromium } from '@playwright/test';

const ORIGINAL = 'https://isaac-akinyemi-portfolio.vercel.app';
const NEW = 'http://localhost:4321';
const viewports = [768, 1024, 1280, 1440];

const browser = await chromium.launch();

function rect(el) { if (!el) return null; const r = el.getBoundingClientRect(); return { l: Math.round(r.left), r: Math.round(r.right), w: Math.round(r.width) }; }

async function measure(page, route) {
  await page.goto(route, { waitUntil: 'networkidle', timeout: 40000 });
  await page.waitForTimeout(800);
  return page.evaluate(() => {
    const R = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return { l: Math.round(r.left), r: Math.round(r.right), w: Math.round(r.width) }; };
    const main = document.querySelector('main');
    const section = main?.querySelector('section');
    const goBackBar = [...document.querySelectorAll('div')].find((d) => d.querySelector('button') && d.textContent.includes('Go back'));
    const aside = document.querySelector('aside');
    const worknav = [...document.querySelectorAll('nav')].find((n) => n.className.includes('fixed top-20'));
    const firstTab = worknav?.querySelector('a');
    const lastTab = worknav?.querySelectorAll('a') && worknav.querySelectorAll('a')[worknav.querySelectorAll('a').length - 1];
    return {
      innerWidth: window.innerWidth,
      main: R(main),
      section: R(section),
      goBackBar: R(goBackBar),
      aside: R(aside),
      worknav: R(worknav),
      firstTab: R(firstTab),
      lastTab: R(lastTab),
    };
  });
}

for (const [label, base] of [['original', ORIGINAL], ['new', NEW]]) {
  console.log(`\n=== ${label} ===`);
  for (const w of viewports) {
    const ctx = await browser.newContext({ viewport: { width: w, height: 900 } });
    const page = await ctx.newPage();
    const works = await measure(page, base + '/works/casestudy');
    const comrade = await measure(page, base + '/comrade-project');
    console.log(`--- ${w}px works ---`, JSON.stringify({ aside: works.aside, worknav: works.worknav, firstTab: works.firstTab, lastTab: works.lastTab }));
    console.log(`--- ${w}px comrade ---`, JSON.stringify({ main: comrade.main, section: comrade.section, goBack: comrade.goBackBar }));
    await ctx.close();
  }
}
await browser.close();
