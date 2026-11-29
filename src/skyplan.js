// "What's up tonight" and the year's sky calendar, computed on the phone from astronomy-engine.
import * as A from 'astronomy-engine';
import { R2D, norm360, compassWord } from './util.js';

const NAKED = ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn'];
const MIN = 60e3, HOUR = 3600e3, DAY = 864e5;

// Major meteor showers: peak month/day (UTC, typical), rate per hour under dark skies, radiant constellation.
export const SHOWERS = [
  { name: 'Quadrantids', m: 1, d: 3, start: [12, 28], end: [1, 12], zhr: 110, con: 'Boötes', conId: 'cBoo', note: 'A short, sharp peak of only a few hours.' },
  { name: 'Lyrids', m: 4, d: 22, start: [4, 14], end: [4, 30], zhr: 18, con: 'Lyra', conId: 'cLyr', note: 'Dust from Comet Thatcher; occasional bright fireballs.' },
  { name: 'Eta Aquariids', m: 5, d: 6, start: [4, 19], end: [5, 28], zhr: 50, con: 'Aquarius', conId: 'cAqr', note: 'Debris from Halley’s Comet. Best before dawn, especially in the south.' },
  { name: 'Southern Delta Aquariids', m: 7, d: 30, start: [7, 12], end: [8, 23], zhr: 25, con: 'Aquarius', conId: 'cAqr', note: 'Faint meteors best after midnight.' },
  { name: 'Perseids', m: 8, d: 12, start: [7, 17], end: [8, 24], zhr: 100, con: 'Perseus', conId: 'cPer', note: 'Summer’s favorite: fast, bright meteors from Comet Swift–Tuttle.' },
  { name: 'Draconids', m: 10, d: 8, start: [10, 6], end: [10, 10], zhr: 10, con: 'Draco', conId: 'cDra', note: 'Best in the evening, unlike most showers.' },
  { name: 'Orionids', m: 10, d: 21, start: [10, 2], end: [11, 7], zhr: 20, con: 'Orion', conId: 'cOri', note: 'More dust from Halley’s Comet.' },
  { name: 'Leonids', m: 11, d: 17, start: [11, 6], end: [11, 30], zhr: 15, con: 'Leo', conId: 'cLeo', note: 'Famous for great meteor storms every 33 years.' },
  { name: 'Geminids', m: 12, d: 14, start: [12, 4], end: [12, 20], zhr: 150, con: 'Gemini', conId: 'cGem', note: 'The year’s richest shower, from asteroid 3200 Phaethon.' },
  { name: 'Ursids', m: 12, d: 22, start: [12, 17], end: [12, 26], zhr: 10, con: 'Ursa Minor', conId: 'cUMi', note: 'A quiet shower near the Little Dipper.' },
];
const MOON_NAMES = ['Wolf Moon', 'Snow Moon', 'Worm Moon', 'Pink Moon', 'Flower Moon', 'Strawberry Moon', 'Buck Moon', 'Sturgeon Moon', 'Corn Moon', 'Hunter’s Moon', 'Beaver Moon', 'Cold Moon'];
const DSO = ['M31', 'M42', 'M45', 'M13', 'M44', 'M8', 'M22', 'M57', 'M27', 'M81', 'M51', 'M7', 'M6', 'M11', 'M35', 'M33'];

const vecToRaDec = (v) => ({ ra: norm360(Math.atan2(v[1], v[0]) * R2D) / 15, dec: Math.asin(Math.max(-1, Math.min(1, v[2]))) * R2D });
function horiz(obs, t, ra, dec) { const h = A.Horizon(t, obs, ra, dec, 'normal'); return { alt: h.altitude, az: h.azimuth }; }
function bodyHoriz(obs, t, name) { const eq = A.Equator(A.Body[name], t, obs, true, true); return horiz(obs, t, eq.ra, eq.dec); }
const sunAlt = (obs, t) => bodyHoriz(obs, t, 'Sun').alt;
const safe = (fn) => { try { return fn(); } catch { return null; } };
const fmtT = (d) => d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
const dir = (az) => `the ${compassWord(az)}`;

// The night window: from the sky getting dark (Sun 6° down) to dawn. If it is already dark, starts now.
export function nightWindow(obs, now) {
  const sa = sunAlt(obs, now);
  let start;
  if (sa < -6) {
    start = now;
  } else {
    const t = safe(() => A.SearchAltitude(A.Body.Sun, obs, -1, now, 1.2, -6));
    start = t ? t.date : new Date(now.getTime() + 6 * HOUR);
  }
  const e = safe(() => A.SearchAltitude(A.Body.Sun, obs, +1, start, 1.2, -6));
  let end = e ? e.date : new Date(start.getTime() + 10 * HOUR);
  if (end - start > 16 * HOUR) end = new Date(start.getTime() + 16 * HOUR);
  const dark = sa < -12 ? now : safe(() => A.SearchAltitude(A.Body.Sun, obs, -1, now, 1.2, -12))?.date || start;
  const sunset = safe(() => A.SearchRiseSet(A.Body.Sun, obs, -1, new Date(now.getTime() - (sa < -0.8 ? 14 * HOUR : 0)), 1.2))?.date;
  const sunrise = safe(() => A.SearchRiseSet(A.Body.Sun, obs, +1, start, 1.2))?.date;
  // "Prime time": 1.5 hours after dark, or now if later
  const prime = new Date(Math.max(now.getTime(), Math.min(end.getTime() - HOUR, start.getTime() + 1.5 * HOUR)));
  return { start, end, dark, sunset, sunrise, prime, darkNow: sa < -6, polar: !e && !safe(() => A.SearchAltitude(A.Body.Sun, obs, -1, now, 1.2, -6)) };
}

function sample(win, step, fn) {
  let best = null; const ups = [];
  for (let t = win.start.getTime(); t <= win.end.getTime(); t += step) {
    const d = new Date(t); const h = fn(d); ups.push([d, h.alt]);
    if (!best || h.alt > best.alt) best = { ...h, t: d };
  }
  return { best, ups };
}
function upRange(ups, minAlt) {
  let a = null, b = null; for (const [d, alt] of ups) { if (alt >= minAlt) { if (!a) a = d; b = d; } }
  return a ? { from: a, to: b } : null;
}
const magWord = (m) => (m < -3 ? 'dazzling' : m < -1.5 ? 'very bright' : m < 0.5 ? 'bright' : m < 2 ? 'easy to see' : 'faint');

// ---------------------------------------------------------------------------------------------- tonight
export function tonight({ sky, sats, shows, now = new Date() }) {
  const obs = sky.observer; const win = nightWindow(obs, now);
  const items = [];
  const step = 20 * MIN;
  const when = (r) => (r.from - win.start < 10 * MIN ? (win.darkNow ? 'now' : 'from dusk') : 'from ' + fmtT(r.from)) + (win.end - r.to < 25 * MIN ? ' until dawn' : ' until ' + fmtT(r.to));

  // Moon
  const moonS = sample(win, step, (d) => bodyHoriz(obs, d, 'Moon'));
  const phase = A.MoonPhase(now), illum = A.Illumination(A.Body.Moon, now).phase_fraction;
  const mName = phase < 6 || phase > 354 ? 'New Moon' : Math.abs(phase - 180) < 6 ? 'Full Moon' : phase < 90 ? 'Waxing crescent' : phase < 180 ? 'Waxing gibbous' : phase < 270 ? 'Waning gibbous' : 'Waning crescent';
  const moonUp = upRange(moonS.ups, 5);
  const moonBright = illum > 0.6 && moonUp && (moonUp.to - moonUp.from) > 3 * HOUR;
  if (moonUp) items.push({ kind: 'moon', icon: moonIcon(phase), id: 'Moon', show: 'moon', score: 70 + illum * 20,
    title: `${mName} Moon`.replace('Moon Moon', 'Moon'), when: when(moonUp), alt: moonS.best.alt, az: moonS.best.az, best: moonS.best.t,
    detail: `${Math.round(illum * 100)}% lit, highest around ${fmtT(moonS.best.t)} in ${dir(moonS.best.az)}.${phase > 40 && phase < 140 ? ' Look along the shadow line for craters, even with binoculars.' : ''}` });

  // Planets
  for (const name of NAKED) {
    const s = sample(win, step, (d) => bodyHoriz(obs, d, name));
    const r = upRange(s.ups, name === 'Mercury' ? 4 : 10); if (!r) continue;
    const mag = A.Illumination(A.Body[name], s.best.t).mag;
    if (name === 'Mercury' && s.best.alt < 8) continue;
    items.push({ kind: 'planet', icon: '🪐', id: name, show: name.toLowerCase(), score: 60 - mag * 8 + Math.min(s.best.alt, 50) / 5, mag,
      title: name, when: when(r), alt: s.best.alt, az: s.best.az, best: s.best.t,
      detail: `${cap(magWord(mag))} (magnitude ${mag.toFixed(1)}). Best around ${fmtT(s.best.t)}, ${Math.round(s.best.alt)}° up in ${dir(s.best.az)}.${PLANET_TIPS[name] ? ' ' + PLANET_TIPS[name] : ''}` });
  }

  // Bright satellites: visible passes tonight
  for (const o of sats?.list?.filter((x) => x.famous && x.norad !== 20580) || []) {
    for (const p of visiblePasses(sats, o, win.start, win.end, 2)) {
      items.push({ kind: 'sat', icon: '🛰️', id: o.id, score: o.norad === 25544 ? 95 : 75, title: `${o.name} flyover`, when: fmtT(p.start), best: p.start, alt: p.maxAlt, az: p.startAz,
        detail: `Appears in ${dir(p.startAz)} at ${fmtT(p.start)}, climbs to ${Math.round(p.maxAlt)}° and fades in ${dir(p.endAz)} about ${Math.max(1, Math.round((p.end - p.start) / MIN))} minutes later. It looks like a steady, fast-moving star.`, pass: p });
    }
  }

  // Meteor shower
  const sh = activeShower(now);
  if (sh) {
    const peakDays = Math.round((sh.peak - now) / DAY);
    items.push({ kind: 'meteor', icon: '☄️', id: sh.conId, score: peakDays === 0 ? 92 : 50 - Math.abs(peakDays) * 2, title: `${sh.name} meteor shower`,
      when: peakDays === 0 ? 'peaks tonight' : peakDays > 0 ? `peaks in ${peakDays} day${peakDays > 1 ? 's' : ''}` : `peaked ${-peakDays} day${peakDays < -1 ? 's' : ''} ago`,
      detail: `Up to ${sh.zhr} meteors an hour at peak under dark skies, streaking from ${sh.con}. ${moonBright ? 'Bright moonlight will hide the fainter ones. ' : ''}Lie back, give your eyes 20 minutes, and look about halfway up.` });
  }

  // Constellations well placed at prime time (only ones with a show)
  const cons = [];
  for (const s of shows) {
    const cid = s.related?.find((r) => /^c[A-Z][a-zA-Z]{2}$/.test(r)); if (!cid) continue;
    const c = sky.byId.get(cid); if (!c?.eqj) continue;
    const { ra, dec } = vecToRaDec(c.eqj); const h = horiz(obs, win.prime, ra, dec);
    if (h.alt > 30) cons.push({ s, c, h });
  }
  cons.sort((a, b) => b.h.alt - a.h.alt);
  cons.slice(0, 3).forEach(({ s, c, h }, i) => items.push({ kind: 'const', icon: s.icon || '✨', id: c.id, show: s.id, score: 45 - i * 3, title: c.name,
    when: `around ${fmtT(win.prime)}`, alt: h.alt, az: h.az, best: win.prime, detail: `${Math.round(h.alt)}° up in ${dir(h.az)}. ${s.subtitle}.` }));

  // A deep-sky treat (dark skies or binoculars)
  const dsos = DSO.map((id) => sky.byId.get(id)).filter(Boolean).map((o) => ({ o, h: horiz(obs, win.prime, o.ra / 15, o.dec) })).filter((x) => x.h.alt > 35).sort((a, b) => a.o.mag - b.o.mag);
  if (dsos[0]) { const { o, h } = dsos[0]; items.push({ kind: 'dso', icon: '🌌', id: o.id, score: 35, title: o.alt_name || o.id, when: `around ${fmtT(win.prime)}`, alt: h.alt, az: h.az, best: win.prime,
    detail: `${o.type} (${o.id}), ${Math.round(h.alt)}° up in ${dir(h.az)}. ${o.mag < 4.5 ? 'Visible to the eye from a dark site; lovely in binoculars.' : 'Use binoculars from a dark spot.'}` }); }

  items.sort((a, b) => b.score - a.score);
  const conditions = moonBright ? 'Bright Moon tonight: great for the Moon and planets, harder for faint stars and galaxies.'
    : illum < 0.25 ? 'Dark, moonless skies tonight: a great night for faint stars, the Milky Way and galaxies.' : 'A partly moonlit night.';
  return { win, items, conditions, moon: { phase, illum, name: mName } };
}
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const PLANET_TIPS = { Jupiter: 'Binoculars show up to four of its moons in a line.', Saturn: 'Any small telescope shows the rings.', Venus: 'The brightest point of light in the sky after the Moon.', Mars: 'Look for its orange-red color.', Mercury: 'Low in twilight, so find a clear horizon.' };
export function moonIcon(phase) { return ['🌑', '🌒', '🌓', '🌔', '🌕', '🌖', '🌗', '🌘'][Math.round(phase / 45) % 8]; }

export function activeShower(now) {
  const y = now.getUTCFullYear();
  for (const s of SHOWERS) {
    for (const yy of [y - 1, y, y + 1]) {
      const peak = new Date(Date.UTC(yy, s.m - 1, s.d, 6));
      const st = new Date(Date.UTC(s.start[0] > s.m ? yy - 1 : yy, s.start[0] - 1, s.start[1]));
      const en = new Date(Date.UTC(s.end[0] < s.m ? yy + 1 : yy, s.end[0] - 1, s.end[1], 23));
      if (now >= st && now <= en && Math.abs(peak - now) < 6 * DAY) return { ...s, peak };
    }
  }
  return null;
}

// ---------------------------------------------------------------------------------------------- satellites
let shadowFn = null;
export function setShadowFn(fn) { shadowFn = fn; }
export function visiblePasses(sats, o, from, to, max = 10) {
  const out = []; const gd = sats.observerGd(); const obs = sats.sky.observer;
  let inPass = null;
  for (let t = from.getTime(); t < to.getTime() && out.length < max; t += 30e3) {
    const d = new Date(t); const r = sats.look(o, d, gd); if (!r) break;
    if (r.alt >= 10) {
      const lit = isSunlit(r.pv.position, d) && sunAlt(obs, d) < -6;
      if (!inPass) inPass = { start: null, maxAlt: 0, lit: 0 };
      if (lit) { inPass.lit++; if (!inPass.start) { inPass.start = d; inPass.startAz = r.az; } inPass.end = d; inPass.endAz = r.az; }
      if (lit && r.alt > inPass.maxAlt) { inPass.maxAlt = r.alt; inPass.maxT = d; }
    } else if (inPass) {
      if (inPass.lit >= 2 && inPass.maxAlt >= 15) out.push(inPass);
      inPass = null; t += 50 * MIN; // next pass is at least ~an orbit away
    }
  }
  return out;
}
function isSunlit(p, d) {
  const s = A.GeoVector(A.Body.Sun, d, true); const k = 149597870.7;
  return shadowFn ? !shadowFn([p.x, p.y, p.z], [s.x * k, s.y * k, s.z * k]) : true;
}

// ---------------------------------------------------------------------------------------------- calendar
// Builds the next `days` of notable events for this observer. Each: { t, end?, kind, icon, title, detail, id?, show?, here }
export function calendar(sky, now = new Date(), days = 365) {
  const obs = sky.observer; const out = []; const until = new Date(now.getTime() + days * DAY);
  const t0 = A.MakeTime(now);
  const add = (e) => { if (e.t >= now - DAY && e.t <= until) out.push(e); };

  // Moon phases (full and new), with traditional names and supermoons
  let q = safe(() => A.SearchMoonQuarter(t0));
  while (q && q.time.date <= until) {
    const d = q.time.date;
    if (q.quarter === 2) {
      const dist = A.GeoMoon(q.time).Length() * 149597870.7;
      const nm = moonName(d);
      add({ t: d, kind: 'moon', icon: '🌕', id: 'Moon', show: 'moon', title: (dist < 362000 ? 'Supermoon: ' : 'Full Moon: ') + nm,
        detail: `${dist < 362000 ? `The Moon is unusually close (${Math.round(dist).toLocaleString()} km), so it looks a little bigger and brighter. ` : ''}Rises around sunset in the east.` });
    } else if (q.quarter === 0) add({ t: d, kind: 'moon', icon: '🌑', id: 'Moon', title: 'New Moon', detail: 'The darkest nights of the month: best for the Milky Way, galaxies and meteors.' });
    q = safe(() => A.NextMoonQuarter(q));
  }

  // Seasons
  for (const y of [now.getFullYear(), now.getFullYear() + 1]) {
    const s = safe(() => A.Seasons(y)); if (!s) continue;
    const north = sky.lat >= 0;
    add({ t: s.mar_equinox.date, kind: 'season', icon: north ? '🌷' : '🍂', title: `${north ? 'Spring' : 'Autumn'} equinox`, detail: 'Day and night are nearly equal everywhere on Earth.' });
    add({ t: s.jun_solstice.date, kind: 'season', icon: north ? '☀️' : '❄️', title: north ? 'Summer solstice: longest day' : 'Winter solstice: longest night', detail: 'The Sun reaches its farthest point north.' });
    add({ t: s.sep_equinox.date, kind: 'season', icon: north ? '🍂' : '🌷', title: `${north ? 'Autumn' : 'Spring'} equinox`, detail: 'Day and night are nearly equal everywhere on Earth.' });
    add({ t: s.dec_solstice.date, kind: 'season', icon: north ? '❄️' : '☀️', title: north ? 'Winter solstice: longest night' : 'Summer solstice: longest day', detail: 'The Sun reaches its farthest point south.' });
  }

  // Meteor shower peaks
  for (const y of [now.getFullYear(), now.getFullYear() + 1]) for (const s of SHOWERS) {
    const peak = new Date(Date.UTC(y, s.m - 1, s.d, 6));
    const illum = A.Illumination(A.Body.Moon, peak).phase_fraction;
    add({ t: peak, kind: 'meteor', icon: '☄️', id: s.conId, title: `${s.name} meteor shower peak`,
      detail: `Up to ${s.zhr} meteors an hour from ${s.con}. ${illum > 0.6 ? 'A bright Moon will hide many this year.' : illum < 0.3 ? 'Little moonlight this year: a good year to watch!' : 'Some moonlight this year.'} ${s.note}` });
  }

  // Lunar eclipses
  let le = safe(() => A.SearchLunarEclipse(t0));
  while (le && le.peak.date <= until) {
    const h = bodyHoriz(obs, le.peak.date, 'Moon');
    const kind = { total: 'Total', partial: 'Partial', penumbral: 'Penumbral' }[le.kind];
    add({ t: le.peak.date, kind: 'eclipse', icon: '🌘', id: 'Moon', show: 'moon', here: h.alt > 0, title: `${kind} lunar eclipse`,
      detail: `${le.kind === 'total' ? `The Moon turns coppery red for about ${Math.round(le.sd_total * 2)} minutes. ` : le.kind === 'partial' ? 'Part of the Moon slides into Earth’s dark shadow. ' : 'A subtle shading on the Moon, easy to miss. '}${h.alt > 0 ? `Visible from your location: the Moon is ${Math.round(h.alt)}° up at mid-eclipse.` : 'Not visible from your location (the Moon is below your horizon).'}` });
    le = safe(() => A.NextLunarEclipse(le.peak));
  }

  // Solar eclipses: local view where possible
  let se = safe(() => A.SearchGlobalSolarEclipse(t0));
  while (se && se.peak.date <= until) {
    const loc = safe(() => A.SearchLocalSolarEclipse(A.MakeTime(new Date(se.peak.date.getTime() - 2 * DAY)), obs));
    const here = loc && Math.abs(loc.peak.time.date - se.peak.date) < DAY && loc.peak.altitude > 0;
    const kind = { total: 'Total', annular: 'Annular', partial: 'Partial', hybrid: 'Hybrid' }[se.kind];
    add({ t: here ? loc.peak.time.date : se.peak.date, kind: 'eclipse', icon: '🌒', id: 'Sun', show: 'sun', here, title: `${kind} solar eclipse`,
      detail: here ? `Visible from your location as a ${loc.kind} eclipse: about ${Math.round(loc.obscuration * 100)}% of the Sun covered at ${fmtT(loc.peak.time.date)}. Use proper eclipse glasses only!` : 'Not visible from your location.' });
    se = safe(() => A.NextGlobalSolarEclipse(se.peak));
  }

  // Oppositions (outer planets at their best)
  for (const name of ['Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune']) {
    const o = safe(() => A.SearchRelativeLongitude(A.Body[name], 0, t0));
    if (o) add({ t: o.date, kind: 'planet', icon: '🪐', id: name, show: name.toLowerCase(), title: `${name} at opposition`,
      detail: `${name} is opposite the Sun: up all night and at its biggest and brightest for the year.${name === 'Uranus' || name === 'Neptune' ? ' You will need binoculars or a telescope.' : ''}` });
  }
  // Greatest elongations of Mercury and Venus
  for (const name of ['Mercury', 'Venus']) {
    let t = t0;
    for (let i = 0; i < 8; i++) {
      const e = safe(() => A.SearchMaxElongation(A.Body[name], t)); if (!e || e.time.date > until) break;
      add({ t: e.time.date, kind: 'planet', icon: '✨', id: name, show: name.toLowerCase(), title: `${name} at greatest ${e.visibility} elongation`,
        detail: `${name} is as far from the Sun as it gets (${Math.round(e.elongation)}°): the best time to spot it ${e.visibility === 'evening' ? 'after sunset in the west' : 'before sunrise in the east'}.` });
      t = e.time.AddDays(10);
    }
  }

  // Close pairings: Moon with bright planets, and planet with planet (checked every 3 hours)
  const bodies = ['Venus', 'Mars', 'Jupiter', 'Saturn', 'Mercury'];
  const pairs = [...bodies.map((b) => ['Moon', b]), ...bodies.flatMap((a, i) => bodies.slice(i + 1).map((b) => [a, b]))];
  const lim = { Moon: 3 }; const prev = new Map();
  for (let t = now.getTime(); t <= until.getTime(); t += 3 * HOUR) {
    const d = new Date(t); const pos = {};
    for (const b of ['Moon', ...bodies]) { const v = A.GeoVector(A.Body[b], d, true); const l = v.Length(); pos[b] = [v.x / l, v.y / l, v.z / l]; }
    const sun = A.GeoVector(A.Body.Sun, d, true); const sl = sun.Length(); const sv = [sun.x / sl, sun.y / sl, sun.z / sl];
    for (const [a, b] of pairs) {
      if (a !== 'Moon' && t % (12 * HOUR) !== now.getTime() % (12 * HOUR)) continue; // planets move slowly
      const sep = Math.acos(Math.min(1, pos[a][0] * pos[b][0] + pos[a][1] * pos[b][1] + pos[a][2] * pos[b][2])) * R2D;
      const k = a + b, p = prev.get(k);
      if (p && p.falling && sep > p.sep && p.sep < (lim[a] || 2.5)) {
        const elong = Math.acos(Math.min(1, pos[b][0] * sv[0] + pos[b][1] * sv[1] + pos[b][2] * sv[2])) * R2D;
        if (elong > 15) add({ t: p.t, kind: 'conj', icon: a === 'Moon' ? '🌙' : '💫', id: b, show: b.toLowerCase(), title: `${a === 'Moon' ? 'The Moon' : a} and ${b} meet`,
          detail: `They appear just ${p.sep < 1 ? p.sep.toFixed(1) : Math.round(p.sep)}° apart${p.sep < 1 ? ', close enough to share a binocular view' : ''}. A lovely sight ${elong < 50 ? (isEvening(sv, pos[b]) ? 'low in the west after sunset' : 'low in the east before dawn') : 'in the night sky'}.` });
      }
      prev.set(k, { sep, t: d, falling: p ? sep < p.sep : true });
    }
  }

  out.sort((a, b) => a.t - b.t);
  return out;
}
function isEvening(sun, b) { // body east of the Sun along the sky => evening sky
  const cross = sun[0] * b[1] - sun[1] * b[0]; return cross > 0;
}
function moonName(d) {
  const m = d.getMonth();
  // Harvest Moon: the full moon nearest the September equinox (northern tradition)
  const eq = safe(() => A.Seasons(d.getFullYear()))?.sep_equinox.date;
  if (eq && Math.abs(d - eq) < 15.5 * DAY) return 'Harvest Moon';
  return MOON_NAMES[m];
}

// ---------------------------------------------------------------------------------------------- .ics export
export function icsFor(events, { alarmMin = 30 } = {}) {
  const z = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const esc = (s) => String(s).replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1');
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//SkyLens AR//Sky events//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];
  for (const e of events) {
    const st = e.alarmAt || e.t; const en = e.end || new Date(st.getTime() + (e.kind === 'sat' ? 10 * MIN : HOUR));
    lines.push('BEGIN:VEVENT', `UID:${z(st)}-${(e.title || '').replace(/\W+/g, '').slice(0, 30)}@skylens`, `DTSTAMP:${z(new Date())}`, `DTSTART:${z(st)}`, `DTEND:${z(en)}`,
      `SUMMARY:${esc((e.icon ? e.icon + ' ' : '') + e.title)}`, `DESCRIPTION:${esc(e.detail + '\n\nOpen SkyLens AR to find it in your sky.')}`,
      'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc(e.title)}`, `TRIGGER:-PT${e.kind === 'sat' ? 10 : alarmMin}M`, 'END:VALARM', 'END:VEVENT');
  }
  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}
