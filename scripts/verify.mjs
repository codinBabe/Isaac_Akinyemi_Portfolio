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
const shots = [];
const interactions = [];

// ---- Part 1: screenshot + console/computed capture ----
for (const vp of viewports) {
  for (const route of routes) {
    for (const [label, base] of [
      ['original', ORIGINAL],
      ['new', NEW],
    ]) {
      const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
      const page = await ctx.newPage();
      const consoleErrors = [];
      const pageErrors = [];
      page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
      page.on('pageerror', (e) => pageErrors.push(String(e)));
      try {
        await page.goto(base + route, { waitUntil: 'networkidle', timeout: 30000 });
        await page.waitForTimeout(1200);
        const file = `${vp.name}-${route.replace(/\//g, '_').replace(/'/g, '')}-${label}.png`;
        await page.screenshot({ path: path.join(outDir, file), fullPage: true });
        shots.push({ vp: vp.name, route, label, consoleErrors, pageErrors });
      } catch (err) {
        shots.push({ vp: vp.name, route, label, error: String(err).slice(0, 160), consoleErrors, pageErrors });
      }
      await ctx.close();
    }
  }
}

// ---- Part 2: interaction + accessibility tests (new site) ----
async function newPage(vp) {
  const ctx = await browser.newContext({ viewport: vp });
  const page = await ctx.newPage();
  const errs = [];
  page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  page.on('pageerror', (e) => errs.push(String(e)));
  return { ctx, page, errs };
}

async function test(name, fn) {
  try {
    const r = await fn();
    interactions.push({ name, ok: true, ...r });
  } catch (e) {
    interactions.push({ name, ok: false, error: String(e).slice(0, 200) });
  }
}

// Mobile menu open/close
await test('mobile-menu-open-close', async () => {
  const { ctx, page, errs } = await newPage({ width: 375, height: 812 });
  await page.goto(NEW + '/works/casestudy', { waitUntil: 'networkidle' });
  await page.click('text=MENU');
  const worksLink = await page.isVisible('a[href="/works/casestudy"]');
  const closeBtn = await page.isVisible('text=CLOSE');
  if (!worksLink || !closeBtn) throw new Error('menu did not open');
  await page.click('text=CLOSE');
  const menuBtn = await page.isVisible('text=MENU');
  await ctx.close();
  return { errs, menuReopenVisible: menuBtn };
});

// Contact modal via mobile menu + Escape close
await test('contact-modal-escape', async () => {
  const { ctx, page, errs } = await newPage({ width: 375, height: 812 });
  await page.goto(NEW + '/works/casestudy', { waitUntil: 'networkidle' });
  await page.click('text=MENU');
  await page.click('text=Contact Isaac');
  const titleVisible = await page.isVisible('text=Contact Isaac');
  const dialogRole = await page.locator('[role="dialog"]').count();
  await page.keyboard.press('Escape');
  await page.waitForTimeout(400);
  const closed = (await page.locator('[role="dialog"]').count()) === 0;
  await ctx.close();
  return { errs, titleVisible, dialogRole, closedAfterEscape: closed };
});

// Aside "See more" drawer on mobile
await test('aside-see-more', async () => {
  const { ctx, page, errs } = await newPage({ width: 375, height: 812 });
  await page.goto(NEW + '/works/casestudy', { waitUntil: 'networkidle' });
  await page.click('text=See more');
  const drawer = await page.isVisible('text=See less');
  await page.click('text=See less');
  await ctx.close();
  return { errs, drawerOpened: drawer };
});

// GoBack bar on case study page
await test('goback-bar', async () => {
  const { ctx, page, errs } = await newPage({ width: 1440, height: 900 });
  await page.goto(NEW + '/comrade-project', { waitUntil: 'networkidle' });
  const goBack = await page.isVisible('text=Go back');
  const contactBtn = await page.isVisible('button:has-text("Contact Isaac")');
  await ctx.close();
  return { errs, goBackVisible: goBack, contactBtnVisible: contactBtn };
});

// Keyboard: tab to MENU button and activate with Enter
await test('keyboard-menu-activate', async () => {
  const { ctx, page, errs } = await newPage({ width: 375, height: 812 });
  await page.goto(NEW + '/works/casestudy', { waitUntil: 'networkidle' });
  await page.evaluate(() => document.querySelector('button')?.focus());
  const menuBtn = page.locator('button:has-text("MENU")');
  await menuBtn.focus();
  const focusedText = await page.evaluate(() => document.activeElement?.textContent ?? '');
  await page.keyboard.press('Enter');
  const opened = await page.isVisible('a[href="/about"]');
  await ctx.close();
  return { errs, focusedText: focusedText.trim(), openedViaEnter: opened };
});

// Desktop nav + contact modal open/close
await test('desktop-nav-contact', async () => {
  const { ctx, page, errs } = await newPage({ width: 1440, height: 900 });
  await page.goto(NEW + '/works/casestudy', { waitUntil: 'networkidle' });
  const aboutLink = await page.isVisible('a[href="/about"]');
  const sidebarName = await page.isVisible('h1:has-text("Isaac AKINYEMI")');
  await page.click('button:has-text("Contact Isaac")');
  const modalOpen = (await page.locator('[role="dialog"]').count()) > 0;
  await page.keyboard.press('Escape');
  await page.waitForTimeout(400);
  const closedAfterEscape = (await page.locator('[role="dialog"]').count()) === 0;
  await ctx.close();
  return { errs, aboutLinkVisible: aboutLink, sidebarNameVisible: sidebarName, modalOpen, closedAfterEscape };
});

await browser.close();

const consoleErrorCount = [...shots, ...interactions].reduce(
  (acc, r) => acc + ((r.errs && r.errs.length) || (r.consoleErrors && r.consoleErrors.length) || 0),
  0,
);

const report = { shots, interactions, consoleErrorCount };
fs.writeFileSync(path.join(outDir, 'interaction-report.json'), JSON.stringify(report, null, 2));

console.log('=== INTERACTIONS ===');
for (const i of interactions) {
  console.log(`${i.ok ? 'PASS' : 'FAIL'}  ${i.name}  ${i.error ? '-> ' + i.error : ''}`);
}
console.log('=== SCREENSHOT ERRORS ===');
for (const s of shots) {
  if (s.error || s.consoleErrors.length || s.pageErrors.length) {
    console.log(`${s.vp} ${s.route} ${s.label}: ${s.error || ''} console=${s.consoleErrors.length} page=${s.pageErrors.length}`);
  }
}
console.log('done. console errors total:', consoleErrorCount);
