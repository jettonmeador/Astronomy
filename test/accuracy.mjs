// Accuracy checks: compares the app's fast star pipeline with astronomy-engine's full reference
// computation, and sanity-checks planets, the Moon, rise/set and the body-orientation frames.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import * as A from 'astronomy-engine';
import { Sky } from '../src/astro.js';

const d = (f) => JSON.parse(fs.readFileSync(new URL('../public/data/' + f, import.meta.url)));
const sky = new Sky({ stars: d('stars.json'), constellations: d('constellations.json'), messier: d('messier.json') });

let worst = 0;
for (const [lat, lon, iso] of [[32.78, -96.8, '2026-11-29T04:00:00Z'], [51.48, 0, '2027-06-21T22:00:00Z'], [-33.87, 151.21, '2026-03-01T12:00:00Z']]) {
  sky.setObserver(lat, lon, 0);
  const date = new Date(iso); sky.update(date);
  const t = A.MakeTime(date);
  for (const s of sky.stars.filter((x) => x.proper && x.mag < 2)) {
    A.DefineStar(A.Body.Star1, s.ra / 15, s.dec, 1000);
    const eq = A.Equator(A.Body.Star1, t, sky.observer, true, true);
    const h = A.Horizon(t, sky.observer, eq.ra, eq.dec, 'normal');
    if (h.altitude < 2) continue; // refraction models differ right at the horizon
    const err = Math.acos(Math.min(1, Math.sin(s.alt * Math.PI / 180) * Math.sin(h.altitude * Math.PI / 180) + Math.cos(s.alt * Math.PI / 180) * Math.cos(h.altitude * Math.PI / 180) * Math.cos((s.az - h.azimuth) * Math.PI / 180))) * 180 / Math.PI;
    worst = Math.max(worst, err);
  }
  // Polaris altitude ~ latitude in the north
  if (lat > 0) { const p = sky.stars.find((x) => x.proper === 'Polaris'); assert.ok(Math.abs(p.alt - lat) < 1.2, 'Polaris altitude ≈ latitude'); }
  // Moon distance and size sane
  const m = sky.byId.get('Moon'); assert.ok(m.distAU * 149597870.7 > 356000 && m.distAU * 149597870.7 < 407000, 'Moon distance');
  assert.ok(m.angDiam > 0.48 && m.angDiam < 0.57, 'Moon size');
  for (const n of ['Moon', 'Jupiter', 'Saturn']) assert.ok(sky.bodyFrame(sky.byId.get(n)), n + ' frame');
}
console.log(`Bright stars vs reference: worst error ${(worst * 60).toFixed(2)} arcmin`);
assert.ok(worst < 1.0, 'star positions within 1 arcminute of reference');
// Rise/set for the Sun in Dallas on 2026-11-29: sunrise about 7:10 AM CST (13:10 UTC)
sky.setObserver(32.78, -96.8, 0); sky.update(new Date('2026-11-29T06:00:00Z'));
const ev = sky.events(sky.byId.get('Sun'));
assert.ok(Math.abs(ev.rise.getTime() - Date.parse('2026-11-29T13:10:00Z')) < 10 * 60e3, 'sunrise time');
console.log('Sunrise Dallas 2026-11-29:', ev.rise.toISOString());
console.log('All accuracy checks passed.');
