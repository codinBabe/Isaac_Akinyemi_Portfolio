import { chromium } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

const ORIGINAL = 'https://isaac-akinyemi-portfolio.vercel.app';
const NEW = 'http://localhost:4321';

const viewports = [375, 768, 1024, 1280, 1440];
const routes = [
  '/works/casestudy',
  '/works/website',
  '/works/exploration',
  '/about',
  '/resume',
  '/comrade-project',
  '/hymns-project',
  '/ecobank-projects',
  '/tickvent-project',
  "/toyin's-portfolio",
  '/deso-realtor',
  '/building-band',
];

const outDir = path.join(process.cwd(), 'docs', 'rebuild', 'screenshots', 'parity');
fs.mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch();
const results = [];

function rect(el) {
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return { l: Math.round(r.left), r: Math.round(r.right), w: Math.round(r.width), t: Math.round(r.top) };
}

async function measure(page) {
  return page.evaluate(() => {
    const $ = (s) => document.querySelector(s);
    const $$ = (s) => [...document.querySelectorAll(s)];
    const R = (el) => {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { l: Math.round(r.left), r: Math.round(r.right), w: Math.round(r.width), t: Math.round(r.top) };
    };
    const desktopNav = $$('nav').find((n) => n.className.includes('lg:block'));
    const mobileNav = $$('nav').find((n) => n.className.includes('lg:hidden'));
    const worknav = $$('nav').find((n) => n.className.includes('worknav'));
    const aside = $('aside');
    const main = $('main');
    const btn = $$('button').find((b) => (b.textContent || '').includes('Contact Isaac'));
    const asideName = $('aside h1');
    const imgs = $$('img').filter((i) => i.getBoundingClientRect().width > 0);
    const firstImg = imgs[0];
    const headings = $$('h1,h2');
    return {
      innerWidth: window.innerWidth,
      scrollWidth: document.documentElement.scrollWidth,
      bodyFont: getComputedStyle(document.body).fontFamily,
      bodyBg: getComputedStyle(document.body).backgroundColor,
      bodyColor: getComputedStyle(document.body).color,
      desktopNav: R(desktopNav),
      mobileNav: R(mobileNav),
      worknav: R(worknav),
      aside: R(aside),
      main: R(main),
      btn: R(btn),
      btnVisible: !!btn && btn.getBoundingClientRect().width > 0 && btn.getBoundingClientRect().height > 0,
      asideNameVisible: !!asideName && asideName.getBoundingClientRect().height > 0,
      imgCount: imgs.length,
      firstImg: R(firstImg),
      firstImgRatio: firstImg ? (firstImg.getBoundingClientRect().width / Math.max(1, firstImg.getBoundingClientRect().height)).toFixed(2) : null,
      firstHeading: headings[0]?.textContent?.trim().slice(0, 60) || null,
      headingFont: headings[0] ? getComputedStyle(headings[0]).fontFamily : null,
    };
  });
}

for (const route of routes) {
  for (const w of viewports) {
    const row = { route, vp: w };
    for (const [label, base] of [['original', ORIGINAL], ['new', NEW]]) {
      const ctx = await browser.newContext({ viewport: { width: w, height: 900 } });
      const page = await ctx.newPage();
      const consoleErrors = [];
      page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
      page.on('pageerror', (e) => consoleErrors.push(String(e)));
      try {
        await page.goto(base + route, { waitUntil: 'networkidle', timeout: 30000 });
        await page.waitForTimeout(900);
        const m = await measure(page);
        const file = `${route.replace(/\//g, '_').replace(/'/g, '')}-${w}-${label}.png`;
        await page.screenshot({ path: path.join(outDir, file), fullPage: true });
        row[label] = { ...m, consoleErrors };
      } catch (err) {
        row[label] = { error: String(err).slice(0, 150), consoleErrors };
      }
      await ctx.close();
    }
    results.push(row);
  }
}

await browser.close();
fs.writeFileSync(path.join(outDir, 'parity-report.json'), JSON.stringify(results, null, 2));

// Summarize key comparisons
const diffs = [];
for (const r of results) {
  const o = r.original, n = r.new;
  if (!o || !n || o.error || n.error) { diffs.push({ route: r.route, vp: r.vp, kind: 'ERROR', o: o?.error, n: n?.error }); continue; }
  if (o.scrollWidth !== n.scrollWidth) diffs.push({ route: r.route, vp: r.vp, kind: 'overflow', o: o.scrollWidth, n: n.scrollWidth });
  if (!!o.desktopNav !== !!n.desktopNav || (o.desktopNav && Math.abs(o.desktopNav.w - n.desktopNav.w) > 2)) diffs.push({ route: r.route, vp: r.vp, kind: 'desktopNav', o: o.desktopNav, n: n.desktopNav });
  if (!!o.mobileNav !== !!n.mobileNav) diffs.push({ route: r.route, vp: r.vp, kind: 'mobileNav', o: o.mobileNav, n: n.mobileNav });
  if (o.btnVisible !== n.btnVisible || (o.btn && n.btn && Math.abs(o.btn.r - n.btn.r) > 4)) diffs.push({ route: r.route, vp: r.vp, kind: 'btn', o: o.btn, n: n.btn, oVis: o.btnVisible, nVis: n.btnVisible });
  if (o.asideNameVisible !== n.asideNameVisible) diffs.push({ route: r.route, vp: r.vp, kind: 'aside', o: o.asideNameVisible, n: n.asideNameVisible });
  if (o.bodyFont !== n.bodyFont || o.bodyBg !== n.bodyBg || o.bodyColor !== n.bodyColor) diffs.push({ route: r.route, vp: r.vp, kind: 'styles', o: [o.bodyFont, o.bodyBg, o.bodyColor], n: [n.bodyFont, n.bodyBg, n.bodyColor] });
  const oc = o.consoleErrors?.length || 0, nc = n.consoleErrors?.length || 0;
  if (nc > 0) diffs.push({ route: r.route, vp: r.vp, kind: 'consoleErrors', n: n.consoleErrors });
}

console.log(`Total comparisons: ${results.length}`);
console.log(`Diffs found: ${diffs.length}`);
for (const d of diffs) {
  console.log(JSON.stringify(d).slice(0, 400));
}
console.log('done ->', outDir);
