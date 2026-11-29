// Satellites: live orbital elements (CelesTrak) propagated with SGP4 (satellite.js).
import * as S from 'satellite.js';
import { D2R, R2D, norm360, altAzToENU, store } from './util.js';

const GROUPS = [
  { key: 'stations', label: 'Space stations' },
  { key: 'visual', label: 'Brightest satellites' },
  { key: 'last-30-days', label: 'Recent launches' },
];
const MAX_AGE = 2 * 3600e3; // CelesTrak asks clients not to re-download more often than every 2 hours

const FAMOUS = {
  25544: { name: 'International Space Station (ISS)', short: 'ISS', fact: 'Crewed continuously since November 2000. It is about the size of a football field, circles Earth every ~92 minutes, and is often the brightest thing in the sky after the Moon and Venus.' },
  48274: { name: 'Tiangong Space Station (CSS)', short: 'Tiangong', fact: "China's space station. Its core module Tianhe launched in April 2021; crews of three rotate about every six months." },
  20580: { name: 'Hubble Space Telescope', short: 'Hubble', fact: 'Launched in 1990 and serviced five times by Space Shuttle astronauts, Hubble has made more than 1.5 million observations.' },
};

function parseTLE(text) {
  const lines = text.split(/\r?\n/).map((l) => l.trimEnd()).filter(Boolean);
  const out = [];
  for (let i = 0; i + 2 < lines.length + 1; i++) {
    if (lines[i + 1]?.startsWith('1 ') && lines[i + 2]?.startsWith('2 ')) {
      out.push({ name: lines[i].trim(), l1: lines[i + 1], l2: lines[i + 2] });
      i += 2;
    }
  }
  return out;
}

async function fetchGroup(key) {
  const cacheKey = 'tle.' + key;
  const cached = store.get(cacheKey, null);
  if (cached && Date.now() - cached.t < MAX_AGE) return { tles: parseTLE(cached.text), source: 'CelesTrak (cached)', t: cached.t };
  const tryUrl = async (url) => { const r = await fetch(url, { cache: 'no-store' }); if (!r.ok) throw new Error(r.status); const tx = await r.text(); if (!tx.includes('\n1 ')) throw new Error('bad'); return tx; };
  try {
    const text = await tryUrl(`https://celestrak.org/NORAD/elements/gp.php?GROUP=${key}&FORMAT=tle`);
    store.set(cacheKey, { t: Date.now(), text });
    return { tles: parseTLE(text), source: 'CelesTrak (live)', t: Date.now() };
  } catch {
    try { // snapshot refreshed by the deploy workflow
      const text = await tryUrl(`data/tle/${key}.txt`);
      return { tles: parseTLE(text), source: 'snapshot', t: Date.now() };
    } catch {
      if (cached) return { tles: parseTLE(cached.text), source: 'CelesTrak (old cache)', t: cached.t };
      return { tles: [], source: 'unavailable' };
    }
  }
}

export class Satellites {
  constructor(sky) {
    this.sky = sky; this.list = []; this.status = 'loading';
  }
  async load() {
    const seen = new Set();
    const results = await Promise.all(GROUPS.map((g) => fetchGroup(g.key).then((r) => ({ ...r, g }))));
    for (const r of results) {
      for (const t of r.tles) {
        let satrec; try { satrec = S.twoline2satrec(t.l1, t.l2); } catch { continue; }
        const norad = +satrec.satnum;
        if (seen.has(norad)) continue; seen.add(norad);
        const fam = FAMOUS[norad];
        const nameRaw = t.name.replace(/^0 /, '');
        const o = {
          id: 'sat' + norad, kind: 'sat', norad, satrec, group: r.g.label, rawName: nameRaw,
          name: fam ? fam.short : prettySatName(nameRaw), longName: fam ? fam.name : nameRaw, fact: fam?.fact,
          famous: !!fam, isStation: r.g.key === 'stations', recent: r.g.key === 'last-30-days',
          mag: fam ? -1 : 3, dir: [0, 0, -1], alt: -90, az: 0, epoch: epochDate(satrec),
        };
        this.list.push(o);
      }
    }
    // Recent launches can be thousands of objects; keep it manageable on phones.
    const recent = this.list.filter((o) => o.recent);
    if (recent.length > 400) { const drop = new Set(recent.slice(400)); this.list = this.list.filter((o) => !drop.has(o)); }
    this.list.forEach((o) => this.sky.add(o));
    this.status = this.list.length ? `${this.list.length} satellites · ${results.map((r) => r.source)[0]}` : 'Satellite data unavailable (offline?)';
    return this.list;
  }

  observerGd() {
    const s = this.sky; return { longitude: s.lon * D2R, latitude: s.lat * D2R, height: (s.observer.height || 0) / 1000 };
  }

  look(o, date, gd = this.observerGd(), gmst = S.gstime(date)) {
    const pv = S.propagate(o.satrec, date);
    if (!pv || !pv.position || typeof pv.position === 'boolean') return null;
    const ecf = S.eciToEcf(pv.position, gmst);
    const la = S.ecfToLookAngles(gd, ecf);
    return { pv, alt: la.elevation * R2D, az: norm360(la.azimuth * R2D), range: la.rangeSat };
  }

  update(date) {
    const gd = this.observerGd(); const gmst = S.gstime(date);
    const sun = this.sky.sunGeo; // AU, EQJ (close enough to TEME for shadow geometry)
    const sunKm = sun ? [sun.x * 149597870.7, sun.y * 149597870.7, sun.z * 149597870.7] : null;
    const darkSky = this.sky.sunAlt < -4;
    for (const o of this.list) {
      const r = this.look(o, date, gd, gmst);
      if (!r) { o.alt = -90; o.dead = true; continue; }
      o.alt = r.alt; o.az = r.az; o.range = r.range; o.dir = altAzToENU(o.alt, o.az);
      const p = r.pv.position, v = r.pv.velocity;
      o.heightKm = Math.hypot(p.x, p.y, p.z) - 6378.137;
      o.speedKms = Math.hypot(v.x, v.y, v.z);
      o.sunlit = sunKm ? !inShadow([p.x, p.y, p.z], sunKm) : true;
      o.visible = o.alt > 5 && o.sunlit && darkSky;
    }
  }

  // Sky track over +/- minutes (for 3D trails)
  track(o, date, minutes = 6, steps = 36) {
    const gd = this.observerGd(); const pts = [];
    for (let i = -steps / 2; i <= steps / 2; i++) {
      const d = new Date(date.getTime() + i * (minutes * 60e3 / steps));
      const r = this.look(o, d, gd);
      if (r) pts.push(altAzToENU(r.alt, r.az));
    }
    return pts;
  }

  // Next pass above 10 degrees in the next 48 hours
  nextPass(o, from, minAlt = 10) {
    const gd = this.observerGd(); const step = 30e3; let start = null, maxAlt = -90, maxT = null;
    for (let t = from.getTime(); t < from.getTime() + 48 * 3600e3; t += step) {
      const d = new Date(t); const r = this.look(o, d, gd); if (!r) return null;
      if (r.alt >= minAlt) {
        if (!start) start = { t: d, az: r.az };
        if (r.alt > maxAlt) { maxAlt = r.alt; maxT = d; }
      } else if (start) {
        const sky = this.sky; const prev = sky.time; // check sky darkness at max
        return { start: start.t, startAz: start.az, end: d, endAz: r.az, maxAlt, maxT };
      }
    }
    return start ? { start: start.t, startAz: start.az, end: null, maxAlt, maxT } : null;
  }
}

export function inShadow(p, sun) {
  // Cylindrical Earth-shadow model
  const sl = Math.hypot(...sun); const s = sun.map((x) => x / sl);
  const d = p[0] * s[0] + p[1] * s[1] + p[2] * s[2];
  if (d > 0) return false;
  const perp = Math.hypot(p[0] - d * s[0], p[1] - d * s[1], p[2] - d * s[2]);
  return perp < 6371;
}
function epochDate(satrec) {
  const yr = satrec.epochyr < 57 ? 2000 + satrec.epochyr : 1900 + satrec.epochyr;
  return new Date(Date.UTC(yr, 0, 1) + (satrec.epochdays - 1) * 864e5);
}
function prettySatName(n) {
  return n.replace(/\s+/g, ' ').replace(/\bDEB\b/, 'debris').replace(/^([A-Z0-9 \-()\/]+)$/, (m) => m.split(' ').map((w) => (/^[A-Z]{4,}$/.test(w) ? w[0] + w.slice(1).toLowerCase() : w)).join(' '));
}
export { GROUPS };
