import { chromium } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

const ORIGINAL = 'https://isaac-akinyemi-portfolio.vercel.app';
const NEW = 'http://localhost:4321';

const viewports = [
  { name: 'mobile', width: 375, height: 812 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'desktop', width: 1024, height: 768 },
  { name: 'wide', width: 1440, height: 900 },
];

const routes = [
  '/works/casestudy',
  '/works/website',
  '/works/exploration',
  '/about',
  '/resume',
  '/comrade-project',
];

const outDir = path.join(process.cwd(), 'docs', 'rebuild', 'screenshots');
fs.mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch();
const results = [];

for (const vp of viewports) {
  for (const route of routes) {
    for (const [label, base] of [
      ['original', ORIGINAL],
      ['new', NEW],
    ]) {
      const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
      const page = await context.newPage();
      const consoleErrors = [];
      const pageErrors = [];
      page.on('console', (m) => {
        if (m.type() === 'error') consoleErrors.push(m.text());
      });
      page.on('pageerror', (e) => pageErrors.push(String(e)));

      let computed = {};
      try {
        await page.goto(base + route, { waitUntil: 'networkidle', timeout: 30000 });
        await page.waitForTimeout(1200);
        computed = await page.evaluate(() => {
          const body = getComputedStyle(document.body);
          const h1 = document.querySelector('h1, h2');
          const h = h1 ? getComputedStyle(h1) : null;
          return {
            bodyFont: body.fontFamily,
            bodyBg: body.backgroundColor,
            bodyColor: body.color,
            headingFont: h ? h.fontFamily : null,
          };
        });
        const file = `${vp.name}-${route.replace(/\//g, '_').replace(/'/g, '')}-${label}.png`;
        await page.screenshot({ path: path.join(outDir, file), fullPage: true });
        results.push({ vp: vp.name, route, label, computed, consoleErrors, pageErrors });
      } catch (err) {
        results.push({ vp: vp.name, route, label, error: String(err).slice(0, 200), consoleErrors, pageErrors });
      }
      await context.close();
    }
  }
}

await browser.close();

fs.writeFileSync(
  path.join(outDir, 'report.json'),
  JSON.stringify(results, null, 2),
);

for (const r of results) {
  const err = r.error ? `ERROR=${r.error}` : '';
  const ce = r.consoleErrors?.length ? `console=${r.consoleErrors.length}` : '';
  const pe = r.pageErrors?.length ? `pageError=${r.pageErrors.length}` : '';
  const cf = r.computed ? `${r.computed.bodyFont} | bg=${r.computed.bodyBg}` : '';
  console.log(`${r.vp.padEnd(7)} ${r.route.padEnd(18)} ${r.label.padEnd(8)} ${cf} ${err} ${ce} ${pe}`);
}
console.log('done ->', outDir);
