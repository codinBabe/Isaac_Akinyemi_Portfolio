import { chromium } from '@playwright/test';

const NEW = 'http://localhost:4321';
const routes = [
  '/', '/works', '/works/casestudy', '/works/website', '/works/exploration',
  '/about', '/resume', '/comrade-project', '/hymns-project', '/ecobank-projects',
  '/tickvent-project', "/toyin's-portfolio", '/deso-realtor', '/building-band',
  '/nope-not-a-route',
];

const browser = await chromium.launch();
const ctx = await browser.newContext();

// 1. route status + final URL (redirect resolution)
console.log('=== ROUTES ===');
for (const r of routes) {
  const page = await ctx.newPage();
  const resp = await page.goto(NEW + r, { waitUntil: 'networkidle', timeout: 30000 });
  console.log(`${r.padEnd(22)} status=${resp?.status()} final=${page.url().replace(NEW, '')}`);
  await page.close();
}

// 2. internal link crawl
console.log('\n=== INTERNAL LINKS (deduped) ===');
const seen = new Set();
const broken = [];
for (const r of ['/works/casestudy', '/works/website', '/works/exploration', '/about', '/resume', '/comrade-project', '/building-band']) {
  const page = await ctx.newPage();
  await page.goto(NEW + r, { waitUntil: 'networkidle' });
  const links = await page.evaluate(() => [...document.querySelectorAll('a[href^="/"]')].map((a) => a.getAttribute('href')));
  for (const l of links) {
    if (seen.has(l)) continue;
    seen.add(l);
  }
  await page.close();
}
for (const l of seen) {
  const page = await ctx.newPage();
  const resp = await page.goto(NEW + l, { waitUntil: 'domcontentloaded', timeout: 20000 });
  const status = resp?.status() ?? 'no-response';
  if (status !== 200) broken.push({ link: l, status });
  await page.close();
}
console.log(`total unique internal links: ${seen.size}`);
console.log('broken:', broken.length ? JSON.stringify(broken) : 'none');
await browser.close();
