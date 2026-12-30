import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const ASSETS = join(ROOT, 'src', 'assets');

function walk(dir) {
  let out = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out = out.concat(walk(p));
    else if (e.name.endsWith('.svg')) out.push(p);
  }
  return out;
}

const DATA_URI_RE = /data:image\/(png|jpeg|jpg|webp);base64,([A-Za-z0-9+/=]+)/g;

async function optimiseFile(file) {
  const original = readFileSync(file, 'utf8');
  const before = Buffer.byteLength(original, 'utf8');
  let totalSaved = 0;
  let changes = 0;

  // The replace callback cannot be async, so do a two-pass approach.
  const matches = [];
  let m;
  const re = new RegExp(DATA_URI_RE.source, 'g');
  while ((m = re.exec(original)) !== null) {
    matches.push({ full: m[0], mime: m[1], b64: m[2], index: m.index });
  }

  let result = original;
  let offset = 0;
  for (const item of matches) {
    const buf = Buffer.from(item.b64, 'base64');
    let webp;
    try {
      webp = await sharp(buf).webp({ quality: 90, alphaQuality: 90 }).toBuffer();
    } catch (e) {
      continue;
    }
    if (webp.length >= buf.length) continue;
    const newB64 = webp.toString('base64');
    const newFull = `data:image/webp;base64,${newB64}`;
    const idx = item.index + offset;
    result = result.slice(0, idx) + newFull + result.slice(idx + item.full.length);
    offset += newFull.length - item.full.length;
    totalSaved += buf.length - webp.length;
    changes++;
  }

  if (changes > 0) {
    writeFileSync(file, result, 'utf8');
    const after = Buffer.byteLength(result, 'utf8');
    return { file, before, after, saved: before - after, changes };
  }
  return { file, before, after: before, saved: 0, changes: 0 };
}

const files = walk(ASSETS);
let totalBefore = 0;
let totalAfter = 0;
let changed = 0;
let unchanged = 0;

for (const f of files) {
  const r = await optimiseFile(f);
  totalBefore += r.before;
  totalAfter += r.after;
  if (r.changes > 0) {
    changed++;
    console.log(
      `${r.file.replace(ASSETS + '\\', '').replace(ASSETS + '/', '')}: ${(r.before / 1024 / 1024).toFixed(2)}MB -> ${(r.after / 1024 / 1024).toFixed(2)}MB (${r.changes} img)`
    );
  } else {
    unchanged++;
  }
}

console.log(`\n=== SUMMARY ===`);
console.log(`files: ${files.length}, changed: ${changed}, unchanged: ${unchanged}`);
console.log(`total: ${(totalBefore / 1024 / 1024).toFixed(2)}MB -> ${(totalAfter / 1024 / 1024).toFixed(2)}MB`);
console.log(`saved: ${((totalBefore - totalAfter) / 1024 / 1024).toFixed(2)}MB (${(((totalBefore - totalAfter) / totalBefore) * 100).toFixed(1)}%)`);
