import { chromium } from '@playwright/test';

const BASE = 'http://localhost:4321';
const routes = [
  '/',
  '/works',
  '/works/casestudy',
  '/works/website',
  '/works/exploration',
  '/about',
  '/resume',
  '/comrade-project',
  '/hymns-project',
  '/tickvent-project',
  '/deso-realtor',
  '/toyin\'s-portfolio',
  '/building-band',
  '/ecobank-projects',
  '/404',
];

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

let broken = 0;
let total = 0;
const errors = [];

for (const r of routes) {
  let consoleErrs = 0;
  page.on('console', (m) => { if (m.type() === 'error') consoleErrs++; });
  await page.goto(BASE + r, { waitUntil: 'networkidle' }).catch(() => {});
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 600) {
      window.scrollTo(0, y);
      await new Promise((res) => setTimeout(res, 60));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(800);
  const imgs = await page.$$eval('img', (els) =>
    els.map((el) => ({
      src: el.getAttribute('src'),
      failed: el.complete && el.naturalWidth === 0,
      lazy: !el.complete,
      ok: el.complete && el.naturalWidth > 0,
    }))
  );
  for (const im of imgs) {
    total++;
    if (im.failed) {
      broken++;
      errors.push(`${r}: ${im.src}`);
    }
  }
  if (consoleErrs) console.log(`console errors on ${r}: ${consoleErrs}`);
}

console.log(`\n=== IMAGE LOAD CHECK ===`);
console.log(`routes: ${routes.length}, images: ${total}, broken: ${broken}`);
if (errors.length) {
  console.log('BROKEN IMAGES:');
  errors.forEach((e) => console.log('  ' + e));
} else {
  console.log('all images loaded (naturalWidth > 0)');
}

await browser.close();
