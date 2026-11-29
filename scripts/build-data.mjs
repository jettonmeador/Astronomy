// Builds compact catalogs for the app from public sources.
// Usage: node scripts/build-data.mjs <rawDir>
//   rawDir must contain hygdata_v41.csv (HYG v4.1, CC BY-SA 4.0, astronexus),
//   constellations.json, constellations.lines.json, messier.json (d3-celestial, BSD-3).
import fs from 'node:fs';
import path from 'node:path';

const raw = process.argv[2];
const out = path.resolve('public/data');
const MAG_LIMIT = 6.5;

function parseCSVLine(line) {
  const res = []; let cur = ''; let q = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (q) { if (c === '"') { if (line[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
    else if (c === '"') q = true; else if (c === ',') { res.push(cur); cur = ''; } else cur += c;
  }
  res.push(cur); return res;
}

const GREEK = { Alp:'α',Bet:'β',Gam:'γ',Del:'δ',Eps:'ε',Zet:'ζ',Eta:'η',The:'θ',Iot:'ι',Kap:'κ',Lam:'λ',Mu:'μ',Nu:'ν',Xi:'ξ',Omi:'ο',Pi:'π',Rho:'ρ',Sig:'σ',Tau:'τ',Ups:'υ',Phi:'φ',Chi:'χ',Psi:'ψ',Ome:'ω' };
function bayerName(bayer, flam, con) {
  if (bayer) {
    const m = bayer.match(/^([A-Za-z]+)(?:-(\d+))?$/);
    if (m && GREEK[m[1]]) return GREEK[m[1]] + (m[2] ? superscript(m[2]) : '') + ' ' + con;
  }
  if (flam) return flam + ' ' + con;
  return '';
}
function superscript(s) { return s.split('').map(d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d]).join(''); }

// ---- Stars
const lines = fs.readFileSync(path.join(raw, 'hygdata_v41.csv'), 'utf8').split(/\r?\n/);
const head = parseCSVLine(lines[0]);
const ix = Object.fromEntries(head.map((h, i) => [h, i]));
const stars = [];
for (let i = 1; i < lines.length; i++) {
  if (!lines[i]) continue;
  const r = parseCSVLine(lines[i]);
  if (r[ix.proper] === 'Sol') continue;
  const mag = parseFloat(r[ix.mag]);
  if (!(mag <= MAG_LIMIT)) continue;
  const raDeg = parseFloat(r[ix.ra]) * 15, dec = parseFloat(r[ix.dec]);
  const dist = parseFloat(r[ix.dist]);
  stars.push([
    +raDeg.toFixed(4), +dec.toFixed(4), +mag.toFixed(2),
    r[ix.ci] === '' ? 0.6 : +parseFloat(r[ix.ci]).toFixed(2),
    dist > 0 && dist < 100000 ? +(dist * 3.26156).toFixed(1) : 0, // light years
    +(parseFloat(r[ix.pmra]) || 0).toFixed(1), +(parseFloat(r[ix.pmdec]) || 0).toFixed(1), // mas/yr
    r[ix.proper] || '', bayerName(r[ix.bayer], r[ix.flam], r[ix.con]), r[ix.con] || '',
    r[ix.spect] || '', r[ix.hip] ? +r[ix.hip] : 0,
    r[ix.lum] ? +parseFloat(r[ix.lum]).toPrecision(3) : 0,
  ]);
}
stars.sort((a, b) => a[2] - b[2]);
fs.writeFileSync(path.join(out, 'stars.json'), JSON.stringify({
  fields: ['ra', 'dec', 'mag', 'ci', 'ly', 'pmra', 'pmdec', 'name', 'bayer', 'con', 'spect', 'hip', 'lum'],
  source: 'HYG Database v4.1 (astronexus.com, CC BY-SA 4.0), J2000, mag <= ' + MAG_LIMIT,
  stars,
}));
console.log('stars', stars.length);

// ---- Constellations
const cj = JSON.parse(fs.readFileSync(path.join(raw, 'constellations.json'), 'utf8'));
const lj = JSON.parse(fs.readFileSync(path.join(raw, 'constellations.lines.json'), 'utf8'));
const linesById = Object.fromEntries(lj.features.map(f => [f.id, f.geometry.coordinates]));
const cons = cj.features.map(f => ({
  id: f.id, name: f.properties.name, gen: f.properties.gen, rank: +f.properties.rank,
  c: f.geometry.coordinates.map(v => +v.toFixed(3)),
  lines: (linesById[f.id] || []).map(seg => seg.map(p => [+p[0].toFixed(3), +p[1].toFixed(3)])),
}));
fs.writeFileSync(path.join(out, 'constellations.json'), JSON.stringify(cons));
console.log('constellations', cons.length);

// ---- Messier
const mj = JSON.parse(fs.readFileSync(path.join(raw, 'messier.json'), 'utf8'));
const TYPES = { snr: 'Supernova remnant', gc: 'Globular cluster', oc: 'Open cluster', pn: 'Planetary nebula', en: 'Emission nebula', rn: 'Reflection nebula', bn: 'Nebula', sg: 'Spiral galaxy', eg: 'Elliptical galaxy', ig: 'Irregular galaxy', lg: 'Lenticular galaxy', i: 'Irregular galaxy', s: 'Spiral galaxy', e: 'Elliptical galaxy', s0: 'Lenticular galaxy', ds: 'Double star', as: 'Asterism', pos: 'Asterism', sd: 'Star cloud', sc: 'Star cloud', dn: 'Dark nebula', sfr: 'Star-forming nebula', c: 'Cluster with nebula', 'oc+en': 'Cluster with nebula' };
const messier = mj.features.map(f => ({
  id: f.id, alt: f.properties.alt || '', desig: f.properties.desig, type: TYPES[f.properties.type] || f.properties.type,
  mag: f.properties.mag, dim: f.properties.dim,
  ra: +(((f.geometry.coordinates[0] % 360) + 360) % 360).toFixed(4), dec: +f.geometry.coordinates[1].toFixed(4),
}));
fs.writeFileSync(path.join(out, 'messier.json'), JSON.stringify(messier));
console.log('messier', messier.length, [...new Set(mj.features.map(f => f.properties.type))].join(','));
