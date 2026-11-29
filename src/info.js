// Info "event" page content for any object.
import { BODY_FACTS, STAR_FACTS, DSO_FACTS } from './facts.js';
import { fmtNum, fmtDistanceKm, fmtLightTime, fmtTime, fmtDateTime, compassPoint, compassWord, esc, AU_KM, C_KMS, bvToRGB } from './util.js';

const CON_NAMES = {};
export function setConstellationNames(list) { for (const c of list) CON_NAMES[c.abbr] = c.name; }
export const conName = (abbr) => CON_NAMES[abbr] || abbr;

const KIND_LABEL = { star: 'Star', planet: 'Planet', moon: 'Moon', sun: 'Star', sat: 'Satellite', dso: 'Deep-sky object', const: 'Constellation' };
const ACCENT = { sun: '#ffb347', moon: '#cfd8ff', planet: '#ffcf7a', star: '#7cc7ff', sat: '#7cffc4', dso: '#ff8fd8', const: '#6fd3ff' };

export function spectralWords(sp, bv) {
  const cls = (sp || '').trim()[0];
  const t = Math.round(bvToRGB(bv)[3] / 100) * 100;
  const color = { O: 'blue', B: 'blue-white', A: 'white', F: 'yellow-white', G: 'yellow', K: 'orange', M: 'red' }[cls] || (bv < 0 ? 'blue-white' : bv < 0.3 ? 'white' : bv < 0.6 ? 'yellow-white' : bv < 1.0 ? 'yellow-orange' : bv < 1.4 ? 'orange' : 'red');
  const m = (sp || '').slice(1).match(/(Iab|Ia|Ib|III|II|IV|V|I)/);
  const lum = m ? { Iab: ' supergiant', Ia: ' supergiant', Ib: ' supergiant', I: ' supergiant', II: ' bright giant', III: ' giant', IV: ' subgiant', V: ' main-sequence star' }[m[1]] : '';
  return { color, temp: t, desc: `${color}${lum || ' star'}`.trim() };
}

// Structured data used by the event page.
export function infoData(o, sky, sats) {
  fmtDateTime.ref = sky.time;
  const vis = sky.nakedEye(o);
  const where = o.alt >= 0
    ? `${fmtNum(o.alt, 0)}° up, toward the ${compassWord(o.az)}`
    : `${fmtNum(-o.alt, 0)}° below the horizon, ${compassWord(o.az)}`;
  const d = { kind: o.kind, title: o.name, sub: KIND_LABEL[o.kind], accent: ACCENT[o.kind], vis, where, alt: o.alt, az: o.az, tiles: [], events: [], facts: [], warn: '', light: null };
  const T = (icon, label, value, extra) => { if (value != null && value !== '') d.tiles.push({ icon, label, value, ...extra }); };
  const conAbbr = sky.constellationOf(o);

  if (o.kind === 'sun' || o.kind === 'moon' || o.kind === 'planet') {
    const f = BODY_FACTS[o.name]; d.sub = f.type; d.facts = [...f.facts]; d.warn = f.warn || '';
    if (o.color) d.accent = o.color;
    const km = o.distAU * AU_KM;
    d.light = { seconds: km / C_KMS, text: fmtLightTime(km / C_KMS) };
    T('📏', 'Distance', o.distAU < 0.01 ? fmtNum(km) + ' km' : fmtNum(o.distAU, 3) + ' AU', { note: o.distAU < 0.01 ? '' : fmtDistanceKm(km).replace(/^.*\(|\)$/g, '') });
    if (o.kind !== 'sun') T('✨', 'Brightness', 'mag ' + fmtNum(o.mag, 1), { note: brightNote(o.mag) });
    if (o.kind === 'planet') {
      T('🌗', 'Lit portion', fmtNum(o.phase * 100, 0) + '%', { meter: o.phase });
      T('☀️', 'From the Sun', fmtNum(o.helioAU, 2) + ' AU');
      T('🔭', 'Apparent size', fmtNum(o.angDiam * 3600, 1) + '″', { note: 'arcseconds' });
      T('📐', 'Angle from Sun', fmtNum(o.elong, 0) + '°');
    }
    if (o.kind === 'moon') {
      const m = sky.moonInfo();
      d.sub = m.name; T('🌗', 'Lit portion', fmtNum(o.phase * 100, 0) + '%', { meter: o.phase });
      T('🗓️', 'Moon age', fmtNum(m.age, 1) + ' days', { note: 'since New Moon' });
      for (const [k, t] of Object.entries(m.next).sort((a, b) => a[1] - b[1]).slice(0, 2)) d.events.push({ icon: k.includes('Full') ? '🌕' : k.includes('New') ? '🌑' : '🌓', label: 'Next ' + k, value: fmtDateTime(t) });
      d.phase = o.phase; d.waxing = m.phaseDeg < 180;
    }
    if (o.kind === 'sun') T('🌡️', 'Surface', '5,500 °C', { note: 'core 15 million °C' });
    if (o.kind !== 'sun' && conAbbr) T('✴️', 'In front of', conName(conAbbr));
  } else if (o.kind === 'star') {
    const sw = spectralWords(o.spect, o.bv);
    d.sub = `${sw.desc[0].toUpperCase() + sw.desc.slice(1)} in ${conName(o.con)}`;
    d.starColor = bvToRGB(o.bv).slice(0, 3); d.temp = sw.temp; d.lum = o.lum;
    if (o.ly) { T('📏', 'Distance', fmtNum(o.ly, o.ly < 20 ? 1 : 0) + ' ly', { note: 'light-years' }); d.light = { seconds: o.ly * 31557600, text: fmtNum(o.ly, o.ly < 20 ? 1 : 0) + ' years', left: lightLeft(o.ly) }; }
    T('✨', 'Brightness', 'mag ' + fmtNum(o.mag, 2), { note: brightNote(o.mag) });
    T('🌡️', 'Temperature', fmtNum(sw.temp) + ' K', { note: sw.color });
    if (o.lum) T('💡', 'Luminosity', (o.lum >= 10 ? fmtNum(o.lum) : fmtNum(o.lum, 2)) + '×', { note: 'the Sun' });
    if (o.spect) T('🧪', 'Spectral type', esc(o.spect.slice(0, 10)));
    T('🏷️', 'Catalog', [o.bayer, o.hip ? 'HIP ' + o.hip : ''].filter(Boolean).join(' · '));
    if (STAR_FACTS[o.proper]) d.facts = [STAR_FACTS[o.proper]];
    d.facts.push(o.ly ? `The starlight hitting your eye right now left ${o.proper || 'this star'} ${lightLeft(o.ly)}.` : '');
    d.facts = d.facts.filter(Boolean);
  } else if (o.kind === 'dso') {
    d.title = o.alt_name || o.mid; d.sub = `${o.type} · ${o.mid}${o.desig ? ' / ' + o.desig : ''}`; d.dsoType = o.type;
    T('✨', 'Brightness', 'mag ' + fmtNum(o.mag, 1), { note: o.mag < 5 ? 'naked eye in dark skies' : o.mag < 9 ? 'binoculars' : 'telescope' });
    if (o.dim) T('🔭', 'Size in sky', esc(o.dim) + '′', { note: parseFloat(o.dim) > 30 ? 'bigger than the full Moon!' : 'arcminutes' });
    T('✴️', 'Constellation', conName(conAbbr));
    if (DSO_FACTS[o.mid]) d.facts = [DSO_FACTS[o.mid]];
  } else if (o.kind === 'const') {
    d.sub = `Constellation${o.gen ? ' · ' + o.gen : ''}`;
    const brightest = sky.stars.filter((s) => s.con === o.abbr && s.proper).slice(0, 4).map((s) => s.proper);
    T('⭐', 'Brightest stars', brightest.join(', ') || '—', { wide: true });
    T('🏷️', 'Abbreviation', o.abbr);
    T('🔢', 'Stars you can see', String(sky.stars.filter((s) => s.con === o.abbr && s.mag < 5).length), { note: 'brighter than mag 5' });
    d.abbr = o.abbr;
  } else if (o.kind === 'sat') {
    d.title = o.longName || o.name; d.sub = `Satellite · NORAD ${o.norad}`; d.satName = o.rawName;
    T('🛰️', 'Height', fmtNum(o.heightKm || 0) + ' km', { note: 'above Earth' });
    T('⚡', 'Speed', fmtNum((o.speedKms || 0) * 3600) + ' km/h', { note: fmtNum(o.speedKms || 0, 2) + ' km/s' });
    T('📏', 'From you', fmtNum(o.range || 0) + ' km');
    T(o.sunlit ? '☀️' : '🌑', 'Lighting', o.sunlit ? 'Sunlit' : 'In shadow');
    T('🕓', 'Orbit every', fmtNum(1440 / (o.satrec.no * 1440 / (2 * Math.PI)), 0) + ' min');
    if (o.fact) d.facts = [o.fact];
    const pass = sats?.nextPass(o, sky.time);
    if (pass) {
      d.events.push({ icon: '🚀', label: 'Next pass', value: `${fmtDateTime(pass.start)}, from the ${compassWord(pass.startAz)}` });
      d.events.push({ icon: '⛰️', label: 'Highest', value: `${fmtNum(pass.maxAlt, 0)}° at ${fmtTime(pass.maxT)}` });
    } else d.events.push({ icon: '🚀', label: 'Next pass', value: 'none above 10° in 2 days' });
  }

  if (o.kind !== 'sat' && o.kind !== 'const') {
    const e = sky.events(o);
    if (e) {
      if (e.circumpolar) d.events.push({ icon: '♾️', label: 'Rise / set', value: e.circumpolar === 'up all day' ? 'Never sets from here' : 'Doesn’t rise today' });
      else d.events.push({ icon: '🌅', label: 'Rises', value: fmtDateTime(e.rise) }, { icon: '⛰️', label: 'Highest', value: e.transit ? fmtDateTime(e.transit) : '—' }, { icon: '🌇', label: 'Sets', value: e.set ? fmtDateTime(e.set) : '—' });
    }
  }
  return d;
}

function brightNote(m) { return m < -4 ? 'dazzling' : m < -1 ? 'very bright' : m < 1.5 ? 'bright' : m < 4 ? 'easy to see' : m < 6.5 ? 'faint' : 'needs optics'; }

export function lightLeft(ly) {
  const yr = new Date().getFullYear() - ly;
  if (ly < 2) return 'about ' + fmtNum(ly * 12, 0) + ' months ago';
  if (yr > 0) return `around the year ${Math.round(yr)}`;
  if (yr > -10000) return `around ${fmtNum(Math.round(-yr / 10) * 10)} BCE`;
  return `about ${fmtNum(ly)} years ago`;
}

export function icon(o) {
  return { sun: '☀️', moon: '🌙', planet: '🪐', star: '⭐', sat: '🛰️', dso: '🌌', const: '✴️' }[o.kind] || '•';
}

// Event page markup
export function eventHTML(d, note, photo) {
  const tiles = d.tiles.map((t, i) => `<div class="tile${t.wide ? ' wide' : ''}" style="--i:${i}"><div class="t-ic">${t.icon}</div><div class="t-lb">${esc(t.label)}</div><div class="t-v" data-count>${t.value}</div>${t.note ? `<div class="t-n">${esc(t.note)}</div>` : ''}${t.meter != null ? `<div class="meter"><i style="--m:${(t.meter * 100).toFixed(0)}%"></i></div>` : ''}</div>`).join('');
  const events = d.events.map((e) => `<div class="ev"><span>${e.icon}</span><span class="ev-l">${esc(e.label)}</span><b>${esc(e.value)}</b></div>`).join('');
  const facts = d.facts.map((f, i) => `<div class="fact" style="--i:${i}"><div class="f-n">${i + 1}/${d.facts.length}</div><p>${esc(f)}</p></div>`).join('');
  const light = d.light ? `<div class="light"><div class="l-top"><span>🌍 You</span><span class="l-txt">Light travel time: <b>${esc(d.light.text)}</b></span><span>${d.kind === 'star' ? '⭐' : d.kind === 'sun' ? '☀️' : d.kind === 'moon' ? '🌙' : '🪐'}</span></div><div class="l-track"><i style="--dur:${Math.min(6, Math.max(1.4, Math.log10(d.light.seconds + 1)))}s"></i></div>${d.light.left ? `<div class="l-note">This light left ${esc(d.light.left)}</div>` : ''}</div>` : '';
  return `
  <div class="ev-hero">
    <canvas id="heroCanvas"></canvas>
    <div class="hero-hint">drag to spin ↻</div>
    <div class="hero-title">
      <div class="kicker">${esc(d.sub)}</div>
      <h2>${esc(d.title)}</h2>
      <div class="vis-badge ${d.vis.visible ? 'ok' : 'no'}">${d.vis.visible ? '👁 Visible now' : '🚫 Not visible now'}<span>${esc(d.vis.reason)}</span></div>
    </div>
  </div>
  <div class="ev-body">
    ${note ? `<p class="ev-note">${note}</p>` : ''}
    ${d.warn ? `<div class="warn">⚠️ ${esc(d.warn)}</div>` : ''}
    <div class="where-card"><div class="mini-compass"><i style="--az:${d.az}deg"></i><b style="--alt:${Math.max(-90, Math.min(90, d.alt))}"></b></div><div><div class="t-lb">Where to look</div><div class="where-txt">${esc(d.where)}</div><div class="t-n">${fmtNum(d.az, 0)}° ${compassPoint(d.az)} · altitude ${fmtNum(d.alt, 0)}°</div></div></div>
    ${photo ? `<figure class="ev-photo"><img src="photos/${esc(photo.file)}" alt="${esc(photo.title || d.title)}" loading="lazy" onerror="this.parentNode.remove()"><figcaption>📷 A real telescope image of ${esc(d.title)}<span>${esc(photo.title || '')} · Credit: ${esc(photo.credit || 'NASA')}</span></figcaption></figure>` : ''}
    <div class="tiles">${tiles}</div>
    ${light}
    ${events ? `<div class="sect">Timeline</div><div class="events">${events}</div>` : ''}
    ${facts ? `<div class="sect">Did you know?</div><div class="facts-row">${facts}</div>` : ''}
  </div>
  <div class="ev-actions">
    <button class="btn primary" data-act="guide">🧭 Guide me</button>
    <button class="btn" data-act="calibrate">🎯 Align</button>
    <button class="btn" data-act="close">Back to sky</button>
  </div>`;
}
