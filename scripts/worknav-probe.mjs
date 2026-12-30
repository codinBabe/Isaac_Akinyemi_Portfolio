import { chromium } from '@playwright/test';

const NEW = 'http://localhost:4321';
const browser = await chromium.launch();

async function probe(width, label) {
  const ctx = await browser.newContext({ viewport: { width, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(NEW + '/works/casestudy', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);

  const samples = [];
  const clickTarget = 'a[href="/works/website"]';
  await page.evaluate(() => { const a = document.createElement('a'); a.href = '/works/website'; a.id = '__go'; document.body.appendChild(a); a.click(); });
  for (const t of [0, 150, 300, 600, 1200, 2000]) {
    const m = await page.evaluate(() => {
      const nav = document.querySelector('[data-astro-transition-persist="worknav"] nav');
      if (!nav) return null;
      const r = nav.getBoundingClientRect();
      const cs = getComputedStyle(nav);
      return { l: Math.round(r.left), r: Math.round(r.right), transform: cs.transform, opacity: cs.opacity, display: cs.display };
    });
    samples.push({ t, ...m });
  }
  console.log(`\n${label} @ ${width}px`);
  for (const s of samples) console.log(`  t=${s.t}ms l=${s?.l} r=${s?.r} transform=${s?.transform} opacity=${s?.opacity}`);
  await ctx.close();
}

await probe(1440, 'desktop');
await probe(1024, 'lg-breakpoint');
await probe(768, 'tablet');
await probe(375, 'mobile');
await browser.close();
