// Downloads the hand-picked telescope photo for each Messier object (scripts/photo-picks.json, chosen from the
// candidates gathered by scripts/photo-candidates.mjs) from the NASA Image and Video Library. NASA imagery is
// generally not copyrighted; the credit line is kept and shown. Runs in CI and is cached; existing files are skipped.
import fs from 'node:fs';

const OUT = 'public/photos';
const picks = JSON.parse(fs.readFileSync('scripts/photo-picks.json', 'utf8'));
fs.mkdirSync(OUT, { recursive: true });
const manifest = {};
let got = 0; const failed = [];
for (const [mid, p] of Object.entries(picks)) {
  const file = `${mid}.jpg`;
  if (!fs.existsSync(`${OUT}/${file}`)) {
    try {
      const files = (await (await fetch(`https://images-api.nasa.gov/asset/${encodeURIComponent(p.nasa_id)}`)).json()).collection.items.map((i) => i.href);
      let img = null;
      for (const size of ['~medium.jpg', '~large.jpg', '~small.jpg', '~orig.jpg']) {
        const url = files.find((f) => f.toLowerCase().endsWith(size)); if (!url) continue;
        const r = await fetch(url.replace(/^http:/, 'https:'));
        if (r.ok) { const b = Buffer.from(await r.arrayBuffer()); if (b.length > 20000 && b.length < 2.5e6) { img = b; break; } }
      }
      if (!img) { failed.push(mid); continue; }
      fs.writeFileSync(`${OUT}/${file}`, img); got++;
      console.log(mid, (img.length / 1024).toFixed(0) + ' KB', p.title);
    } catch (e) { failed.push(mid); console.log(mid, 'error', e.message); continue; }
  }
  manifest[mid] = { file, title: p.title, credit: p.credit || 'NASA' };
}
fs.writeFileSync(`${OUT}/photos.json`, JSON.stringify(manifest, null, 1));
console.log(`photos: ${Object.keys(manifest).length} ready, ${got} downloaded${failed.length ? ', failed: ' + failed.join(' ') : ''}`);
