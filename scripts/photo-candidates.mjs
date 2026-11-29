// One-off helper (manual workflow): gathers candidate NASA images per Messier object so a human can pick the best.
import fs from 'node:fs';
const messier = JSON.parse(fs.readFileSync('public/data/messier.json', 'utf8'));
const OUT = 'candidates'; fs.mkdirSync(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const bad = /(illustration|artist|concept|chart|diagram|logo|poster|history of|collage|mosaic of messier|infographic|telescope mirror|astronaut)/i;
const meta = {};
for (const m of messier) {
  const n = m.id.slice(1); const re = new RegExp(`\\b(M ?${n}|Messier ?${n}|NGC ?${m.desig?.replace(/^NGC /, '')})\\b`, 'i');
  const qs = [`Messier ${n}`, `Hubble M${n}`, m.alt ? `${m.alt}` : null, m.desig || null].filter(Boolean);
  const seen = new Map();
  for (const q of qs) {
    try {
      const r = await fetch(`https://images-api.nasa.gov/search?q=${encodeURIComponent(q)}&media_type=image`);
      const j = await r.json();
      for (const it of j.collection.items.slice(0, 40)) {
        const d = it.data?.[0]; if (!d || seen.has(d.nasa_id)) continue;
        const txt = `${d.title} ${(d.keywords || []).join(' ')} ${(d.description || '').slice(0, 600)}`;
        if (!re.test(txt) && !(m.alt && txt.toLowerCase().includes(m.alt.toLowerCase()))) continue;
        if (bad.test(d.title)) continue;
        let s = (re.test(d.title) ? 10 : 3) + (/hubble/i.test(txt) ? 4 : 0) + (/webb/i.test(txt) ? 3 : 0) - (/spitzer|chandra|nustar|galex|wise|swift|x-ray|infrared/i.test(txt) ? 3 : 0);
        seen.set(d.nasa_id, { id: d.nasa_id, title: d.title, s, thumb: it.links?.[0]?.href, credit: d.secondary_creator || d.photographer || d.center });
      }
    } catch (e) { console.log(m.id, q, e.message); }
    await sleep(200);
  }
  const top = [...seen.values()].sort((a, b) => b.s - a.s).slice(0, 6);
  meta[m.id] = top;
  for (let i = 0; i < top.length; i++) {
    try { const r = await fetch(top[i].thumb); if (r.ok) fs.writeFileSync(`${OUT}/${m.id}_${i}.jpg`, Buffer.from(await r.arrayBuffer())); } catch { /* skip */ }
  }
  console.log(m.id, top.length, top.map((t) => t.title).join(' | ').slice(0, 200));
}
fs.writeFileSync(`${OUT}/meta.json`, JSON.stringify(meta, null, 1));
