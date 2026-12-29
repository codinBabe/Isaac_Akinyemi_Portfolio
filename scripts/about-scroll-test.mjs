import { chromium } from '@playwright/test';

const NEW = 'http://localhost:4321';
const browser = await chromium.launch();

async function runTest(width) {
  const ctx = await browser.newContext({ viewport: { width, height: 800 } });
  const page = await ctx.newPage();
  const errs = [];
  page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  page.on('pageerror', (e) => errs.push(String(e)));

  await page.goto(NEW + '/about', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  const clickSection = (name) => page.evaluate((n) => {
    const header = document.querySelector(`[data-about-section="${n}"]`);
    const btn = header?.querySelector('button[aria-expanded]');
    btn?.click();
  }, name);

  const headingTop = (name) => page.evaluate((n) => {
    const header = document.querySelector(`[data-about-section="${n}"]`);
    const r = header?.getBoundingClientRect();
    return r ? Math.round(r.top) : null;
  }, name);

  const results = {};

  // 1. open journey (top, large)
  await clickSection('journey');
  await page.waitForTimeout(600);
  results.openJourneyTop = await headingTop('journey');

  // 2. scroll down to services
  await page.evaluate(() => {
    const header = document.querySelector('[data-about-section="services"]');
    header?.scrollIntoView({ block: 'center' });
  });
  await page.waitForTimeout(300);
  results.servicesTopBefore = await headingTop('services');

  // 3. click services (should collapse journey, keep services visible)
  await clickSection('services');
  await page.waitForTimeout(900);
  results.servicesTopAfter = await headingTop('services');
  results.servicesVisibleAfter = await page.evaluate(() => {
    const header = document.querySelector('[data-about-section="services"]');
    const r = header.getBoundingClientRect();
    return r.top >= 0 && r.bottom <= window.innerHeight;
  });

  // 4. open feedback (below services)
  await clickSection('feedback');
  await page.waitForTimeout(900);
  results.feedbackTop = await headingTop('feedback');
  results.feedbackVisible = await page.evaluate(() => {
    const header = document.querySelector('[data-about-section="feedback"]');
    const r = header.getBoundingClientRect();
    return r.top >= 0 && r.bottom <= window.innerHeight;
  });

  // 5. close feedback (click again)
  await clickSection('feedback');
  await page.waitForTimeout(600);
  results.expandedCount = await page.evaluate(() => document.querySelectorAll('button[aria-expanded="true"]').length);

  results.consoleErrors = errs.length;
  console.log(`\n=== ${width}px ===`, JSON.stringify(results));
  await ctx.close();
}

for (const w of [375, 768, 1024, 1440]) {
  await runTest(w);
}
await browser.close();
