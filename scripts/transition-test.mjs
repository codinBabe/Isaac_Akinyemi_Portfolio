import { chromium } from '@playwright/test';

const NEW = 'http://localhost:4321';
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const page = await ctx.newPage();
const consoleErrors = [];
page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
page.on('pageerror', (e) => consoleErrors.push(String(e)));

const R = {};
const clickByHref = async (href) => {
  await page.evaluate((h) => { const a = document.createElement('a'); a.href = h; document.body.appendChild(a); a.click(); }, href);
  await page.waitForTimeout(1700);
};

await page.goto(NEW + '/works/casestudy', { waitUntil: 'networkidle' });
await page.evaluate(() => { window.__persist = 'yes'; });

// works -> case-study (non-redirect)
await clickByHref('/comrade-project');
R['works->comrade'] = { url: page.url().replace(NEW, ''), persisted: await page.evaluate(() => window.__persist === 'yes') };

// case-study -> case-study (non-redirect)
await page.evaluate(() => { window.__persist = 'yes2'; });
await clickByHref('/hymns-project');
R['comrade->hymns'] = { url: page.url().replace(NEW, ''), persisted: await page.evaluate(() => window.__persist === 'yes2') };

// case-study -> case-study (another)
await page.evaluate(() => { window.__persist = 'yes3'; });
await clickByHref('/tickvent-project');
R['hymns->tickvent'] = { url: page.url().replace(NEW, ''), persisted: await page.evaluate(() => window.__persist === 'yes3') };

// back / forward
await page.goBack(); await page.waitForTimeout(1700);
R['back'] = { url: page.url().replace(NEW, '') };
await page.goForward(); await page.waitForTimeout(1700);
R['forward'] = { url: page.url().replace(NEW, '') };

// mid-transition screenshot (works -> case-study)
await page.evaluate(() => { window.__persist = 'shot'; });
await page.evaluate(() => { const a = document.createElement('a'); a.href = '/works/casestudy'; a.id = '__s'; document.body.appendChild(a); a.click(); });
await page.waitForTimeout(220);
await page.screenshot({ path: 'docs/rebuild/screenshots/transition-mid.png' });
await page.waitForTimeout(1500);

R['consoleErrors'] = consoleErrors;
console.log(JSON.stringify(R, null, 2));
await browser.close();
