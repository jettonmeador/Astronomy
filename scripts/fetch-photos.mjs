// Downloads a real telescope photo for each Messier object from the NASA Image and Video Library
// (NASA images are generally public domain; the credit line is kept). Runs in CI, cached like the narration.
// Writes public/photos/<M#>.jpg and public/photos/photos.json. Objects that already have a photo are skipped.
import fs from 'node:fs';

const OUT = 'public/photos';
const messier = JSON.parse(fs.readFileSync('public/data/messier.json', 'utf8'));
fs.mkdirSync(OUT, { recursive: true });
const manifest = fs.existsSync(`${OUT}/photos.json`) ? JSON.parse(fs.readFileSync(`${OUT}/photos.json`, 'utf8')) : {};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function search(q) {
  const r = await fetch(`https://images-api.nasa.gov/search?q=${encodeURIComponent(q)}&media_type=image`);
  if (!r.ok) throw new Error(`search ${r.status}`);
  return (await r.json()).collection.items || [];
}
function pick(items, m) {
  const n = m.id.slice(1);
  const re = new RegExp(`\\b(M ?${n}|Messier ?${n})\\b`, 'i');
  const bad = /(illustration|artist|concept|chart|diagram|logo|poster|composite of messier objects|catalog|collage)/i;
  const scored = items.map((it) => {
    const d = it.data?.[0] || {}; const txt = `${d.title || ''} ${(d.keywords || []).join(' ')} ${d.description || ''}`;
    let s = 0;
    if (re.test(d.title || '')) s += 10; else if (re.test(txt)) s += 4; else return null;
    if (m.alt && new RegExp(m.alt.split(/[ ,(]/)[0], 'i').test(d.title || '')) s += 3;
    if (/hubble/i.test(txt)) s += 3; if (/webb|jwst/i.test(txt)) s += 2; if (/spitzer|chandra|galex/i.test(txt)) s -= 2;
    if (bad.test(d.title || '') || bad.test((d.description || '').slice(0, 200))) s -= 20;
    if (/\bM ?\d+\b.*\bM ?\d+\b/i.test(d.title || '') && !/\bM ?\d+\b/i.test((d.title || '').replace(re, ''))) s += 0;
    return { it, d, s };
  }).filter((x) => x && x.s > 4).sort((a, b) => b.s - a.s);
  return scored[0];
}

let got = 0, miss = [];
for (const m of messier) {
  if (manifest[m.id] && fs.existsSync(`${OUT}/${manifest[m.id].file}`)) continue;
  try {
    let best = pick(await search(`Messier ${m.id.slice(1)}`), m);
    if (!best && m.alt) { await sleep(300); best = pick(await search(`${m.alt} ${m.id}`), m); }
    if (!best) { miss.push(m.id); continue; }
    const thumb = best.it.links?.[0]?.href; if (!thumb) { miss.push(m.id); continue; }
    let img = null;
    for (const size of ['~medium.jpg', '~small.jpg', '~thumb.jpg']) {
      const r = await fetch(thumb.replace(/~(thumb|small|medium|large|orig)\.jpg$/i, size));
      if (r.ok && /image\/jpe?g/.test(r.headers.get('content-type') || '')) { img = Buffer.from(await r.arrayBuffer()); if (img.length > 15000) break; }
    }
    if (!img) { miss.push(m.id); continue; }
    const file = `${m.id}.jpg`; fs.writeFileSync(`${OUT}/${file}`, img);
    manifest[m.id] = { file, title: best.d.title, credit: best.d.secondary_creator || best.d.photographer || (best.d.center ? `NASA ${best.d.center}` : 'NASA'), id: best.d.nasa_id };
    got++; console.log(m.id, (img.length / 1024).toFixed(0) + ' KB', '|', best.d.title, '|', manifest[m.id].credit);
  } catch (e) { console.log(m.id, 'error', e.message); miss.push(m.id); }
  await sleep(250);
}
fs.writeFileSync(`${OUT}/photos.json`, JSON.stringify(manifest, null, 1));
console.log(`photos: ${Object.keys(manifest).length} total, ${got} new; no match: ${miss.join(' ')}`);
