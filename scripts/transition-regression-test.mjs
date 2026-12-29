import { chromium } from '@playwright/test';

const NEW = 'http://localhost:4321';
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const consoleErrors = [];
page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
page.on('pageerror', (e) => consoleErrors.push(String(e)));

const R = {};
const clickByHref = async (href) => {
  await page.evaluate((h) => { const a = document.createElement('a'); a.href = h; document.body.appendChild(a); a.click(); }, href);
  await page.waitForTimeout(2300); // 2s sequential transition
};

// --- Issue 1: chrome persists (no re-mount) + active state updates ---
await page.goto(NEW + '/works/casestudy', { waitUntil: 'networkidle' });
await page.waitForTimeout(500);

// mark the aside island's rendered content (proves persist keeps DOM)
await page.evaluate(() => {
  const island = document.querySelector('[data-astro-transition-persist="aside"]');
  if (island) island.setAttribute('data-marker', 'aside-survived');
  const header = document.querySelector('[data-astro-transition-persist="header"]');
  if (header) header.setAttribute('data-marker', 'header-survived');
});

// works casestudy -> works website (tab switch): WorkNav active should move to "Website Design"
await clickByHref('/works/website');
R['works->website'] = {
  url: page.url().replace(NEW, ''),
  asidePersisted: await page.evaluate(() => document.querySelector('[data-astro-transition-persist="aside"][data-marker="aside-survived"]') !== null),
  headerPersisted: await page.evaluate(() => document.querySelector('[data-astro-transition-persist="header"][data-marker="header-survived"]') !== null),
  activeTab: await page.evaluate(() => {
    const nav = document.querySelector('[data-astro-transition-persist="worknav"]');
    const active = nav?.querySelector('a.bg-tintblue1');
    return active ? active.textContent.trim() : null;
  }),
};

// works -> about: Header pageTitle should become "about" (or "About")
await clickByHref('/about');
R['works->about'] = {
  url: page.url().replace(NEW, ''),
  pageTitle: await page.evaluate(() => {
    const header = document.querySelector('[data-astro-transition-persist="header"]');
    const p = header?.querySelector('p.capitalize');
    return p ? p.textContent.trim() : null;
  }),
};

// --- Issue 2: sequential transition (no overlap) ---
// works/casestudy -> case-study: measure when new main appears
await clickByHref('/works/casestudy');
await page.waitForTimeout(500);
await page.evaluate(() => {
  const a = document.createElement('a'); a.href = '/comrade-project'; a.id = '__go'; document.body.appendChild(a); a.click();
});
// sample main content visibility over time
const samples = [];
for (let t = 0; t <= 2500; t += 250) {
  const state = await page.evaluate(() => {
    const main = document.querySelector('main');
    return { hasComrade: main?.textContent?.includes('Comrade.ng') ?? false, url: location.pathname };
  });
  samples.push({ t, ...state });
  await page.waitForTimeout(250);
}
R['transition-samples'] = samples;

R['consoleErrors'] = consoleErrors;
console.log(JSON.stringify(R, null, 2));
await browser.close();
