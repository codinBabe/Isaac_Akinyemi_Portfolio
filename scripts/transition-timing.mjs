import { chromium } from '@playwright/test';

const NEW = 'http://localhost:4321';
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();

await page.goto(NEW + '/works/casestudy', { waitUntil: 'networkidle' });

// measure view-transition duration for works -> case-study
const durations = await page.evaluate(async () => {
  const a = document.createElement('a');
  a.href = '/comrade-project';
  document.body.appendChild(a);
  const start = performance.now();
  // record animation durations after the transition starts
  const samples = [];
  await new Promise((resolve) => {
    a.click();
    // poll document.getAnimations() to find the view-transition animations
    let last = null;
    const iv = setInterval(() => {
      const anims = document.getAnimations().map((x) => ({
        dur: Math.round((x.effect?.getTiming?.().duration ?? 0)),
        delay: Math.round((x.effect?.getTiming?.().delay ?? 0)),
      }));
      const key = JSON.stringify(anims);
      if (key !== last) { last = key; samples.push({ t: Math.round(performance.now() - start), anims }); }
      if (performance.now() - start > 3000) { clearInterval(iv); resolve(); }
    }, 100);
  });
  return samples;
});

// summarize longest animation duration + delay observed
let maxDur = 0, maxDelay = 0;
for (const s of durations) for (const a of s.anims) { maxDur = Math.max(maxDur, a.dur); maxDelay = Math.max(maxDelay, a.delay); }
console.log('longest animation duration (ms):', maxDur);
console.log('longest animation delay (ms):', maxDelay);
console.log('implies sequential (2s total) if delay>=1000ms:', maxDelay >= 1000);
console.log('sample timeline:');
for (const s of durations) console.log(' ', s.t + 'ms', JSON.stringify(s.anims));

await browser.close();
