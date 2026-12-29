import { chromium } from '@playwright/test';

const NEW = 'http://localhost:4321';
const browser = await chromium.launch();
const R = {};
const clickByHref = async (page, href) => {
  await page.evaluate((h) => { const a = document.createElement('a'); a.href = h; document.body.appendChild(a); a.click(); }, href);
};
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// A. case-study -> case-study (faster timing) + persist
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const errs = []; page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); }); page.on('pageerror', (e) => errs.push(String(e)));
  await page.goto(NEW + '/comrade-project', { waitUntil: 'networkidle' });
  await page.evaluate(() => document.querySelector('footer[data-astro-transition-persist="footer"]')?.setAttribute('data-m', '1'));
  await clickByHref(page, '/hymns-project');
  await wait(1000);
  R['case-study->case-study'] = {
    url: page.url().replace(NEW, ''),
    footerPersisted: await page.evaluate(() => document.querySelector('footer[data-m="1"]') !== null),
    errs,
  };
  await ctx.close();
}

// B. works -> case-study
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(NEW + '/works/casestudy', { waitUntil: 'networkidle' });
  await clickByHref(page, '/tickvent-project');
  await wait(1000);
  R['works->case-study'] = { url: page.url().replace(NEW, '') };
  await ctx.close();
}

// C. GoBack (history.back) + back/forward
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(NEW + '/works/casestudy', { waitUntil: 'networkidle' });
  await clickByHref(page, '/comrade-project'); await wait(900);
  await clickByHref(page, '/hymns-project'); await wait(900);
  await page.goBack(); await wait(900);
  R['back'] = { url: page.url().replace(NEW, '') };
  await page.goForward(); await wait(900);
  R['forward'] = { url: page.url().replace(NEW, '') };
  await ctx.close();
}

// D. direct load (no transition delay)
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const t0 = Date.now();
  await page.goto(NEW + '/comrade-project', { waitUntil: 'domcontentloaded' });
  const loadMs = Date.now() - t0;
  R['direct-load'] = { loadMs, url: page.url().replace(NEW, '') };
  await ctx.close();
}

// E. reduced-motion
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto(NEW + '/comrade-project', { waitUntil: 'networkidle' });
  await clickByHref(page, '/hymns-project');
  await wait(500);
  const longAnims = await page.evaluate(() => document.getAnimations().map((x) => Math.round(x.effect?.getTiming?.().duration ?? 0)).filter((d) => d >= 350));
  R['reduced-motion'] = { url: page.url().replace(NEW, ''), longAnims };
  await ctx.close();
}

// F. repeated rapid navigation
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const errs = []; page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); }); page.on('pageerror', (e) => errs.push(String(e)));
  await page.goto(NEW + '/works/casestudy', { waitUntil: 'networkidle' });
  for (const h of ['/comrade-project', '/hymns-project', '/tickvent-project', '/ecobank-projects', '/comrade-project']) {
    await clickByHref(page, h);
    await wait(150);
  }
  await wait(1500);
  R['rapid-nav'] = { finalUrl: page.url().replace(NEW, ''), errs };
  await ctx.close();
}

console.log(JSON.stringify(R, null, 2));
await browser.close();
