import fs from 'node:fs';
import path from 'node:path';

const dist = path.join(process.cwd(), 'dist');

const routes = [
  ['/works/casestudy', 'works/casestudy/index.html'],
  ['/works/website', 'works/website/index.html'],
  ['/works/exploration', 'works/exploration/index.html'],
  ['/about', 'about/index.html'],
  ['/resume', 'resume/index.html'],
  ['/comrade-project', 'comrade-project/index.html'],
  ['/hymns-project', 'hymns-project/index.html'],
  ['/ecobank-projects', 'ecobank-projects/index.html'],
  ['/tickvent-project', 'tickvent-project/index.html'],
  ["/toyin's-portfolio", "toyin's-portfolio/index.html"],
  ['/deso-realtor', 'deso-realtor/index.html'],
  ['/building-band', 'building-band/index.html'],
  ['/404', '404.html'],
];

const grab = (html, re) => {
  const m = html.match(re);
  return m ? m[1] : null;
};

const issues = [];
const titles = new Map();
const canonicals = new Map();

for (const [route, file] of routes) {
  const p = path.join(dist, file);
  if (!fs.existsSync(p)) { issues.push(`${route}: FILE MISSING`); continue; }
  const html = fs.readFileSync(p, 'utf8');
  const title = grab(html, /<title>([^<]*)<\/title>/);
  const desc = grab(html, /<meta name="description" content="([^"]*)"/);
  const canonical = grab(html, /<link rel="canonical" href="([^"]*)"/);
  const robots = grab(html, /<meta name="robots" content="([^"]*)"/);
  const ogType = grab(html, /<meta property="og:type" content="([^"]*)"/);
  const ogTitle = grab(html, /<meta property="og:title" content="([^"]*)"/);
  const ogImage = grab(html, /<meta property="og:image" content="([^"]*)"/);
  const ogUrl = grab(html, /<meta property="og:url" content="([^"]*)"/);
  const twCard = grab(html, /<meta name="twitter:card" content="([^"]*)"/);
  const jsonLd = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  const jsonLdTypes = jsonLd.map((j) => { try { return JSON.parse(j)['@type']; } catch { return 'PARSE_ERROR'; } });

  if (!title) issues.push(`${route}: no title`);
  if (!desc) issues.push(`${route}: no description`);
  if (!canonical || !canonical.startsWith('https://isaac-akinyemi-portfolio.vercel.app')) issues.push(`${route}: bad canonical ${canonical}`);
  if (!robots) issues.push(`${route}: no robots`);
  if (route !== '/404' && robots === 'noindex, nofollow') issues.push(`${route}: ACCIDENTAL NOINDEX`);
  if (route === '/404' && robots !== 'noindex, nofollow') issues.push(`${route}: 404 should be noindex`);
  if (!ogType || !ogTitle || !ogImage || !ogUrl) issues.push(`${route}: missing OG (${ogType},${ogImage},${ogUrl})`);
  if (!ogImage?.startsWith('https://')) issues.push(`${route}: og:image not absolute ${ogImage}`);
  if (twCard !== 'summary_large_image') issues.push(`${route}: twitter:card ${twCard}`);
  if (jsonLd.length === 0 && route !== '/404') issues.push(`${route}: no JSON-LD`);
  if (jsonLdTypes.includes('PARSE_ERROR')) issues.push(`${route}: JSON-LD parse error`);

  if (titles.has(title)) issues.push(`${route}: DUPLICATE title "${title}" (also ${titles.get(title)})`);
  titles.set(title, route);
  if (canonicals.has(canonical)) issues.push(`${route}: DUPLICATE canonical ${canonical}`);
  canonicals.set(canonical, route);

  console.log(`${route.padEnd(22)} title="${title?.slice(0,45)}" | robots=${robots} | og:type=${ogType} | og:image=${ogImage ? '✓' : '✗'} | jsonLd=[${jsonLdTypes.join(', ')}]`);
}

console.log('\n=== ISSUES ===');
if (issues.length === 0) console.log('none');
else for (const i of issues) console.log('•', i);
