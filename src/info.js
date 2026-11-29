// Info card content for any object.
import { BODY_FACTS, STAR_FACTS, DSO_FACTS } from './facts.js';
import { fmtNum, fmtDistanceKm, fmtLightTime, fmtTime, fmtDateTime, compassPoint, compassWord, esc, AU_KM, C_KMS, bvToRGB } from './util.js';

const CON_NAMES = {};
export function setConstellationNames(list) { for (const c of list) CON_NAMES[c.abbr] = c.name; }
export const conName = (abbr) => CON_NAMES[abbr] || abbr;

const KIND_LABEL = { star: 'Star', planet: 'Planet', moon: 'Moon', sun: 'Star', sat: 'Satellite', dso: 'Deep-sky object', const: 'Constellation' };

function row(k, v) { return v == null || v === '' ? '' : `<div class="row"><span>${esc(k)}</span><b>${v}</b></div>`; }

function spectralWords(sp, bv) {
  const cls = (sp || '').trim()[0];
  const t = Math.round(bvToRGB(bv)[3] / 100) * 100;
  const color = { O: 'blue', B: 'blue-white', A: 'white', F: 'yellow-white', G: 'yellow', K: 'orange', M: 'red' }[cls] || (bv < 0 ? 'blue-white' : bv < 0.3 ? 'white' : bv < 0.6 ? 'yellow-white' : bv < 1.0 ? 'yellow-orange' : bv < 1.4 ? 'orange' : 'red');
  const m = (sp || '').slice(1).match(/(Iab|Ia|Ib|III|II|IV|V|I)/);
  const lum = m ? { Iab: ' supergiant', Ia: ' supergiant', Ib: ' supergiant', I: ' supergiant', II: ' bright giant', III: ' giant', IV: ' subgiant', V: ' main-sequence star' }[m[1]] : '';
  return { color, temp: t, desc: `${color}${lum || ' star'}`.trim() };
}

export function infoHTML(o, sky, sats) {
  fmtDateTime.ref = sky.time;
  const vis = sky.nakedEye(o);
  const where = o.alt >= 0
    ? `${fmtNum(o.alt, 0)}° up, toward the ${compassWord(o.az)} (${fmtNum(o.az, 0)}° ${compassPoint(o.az)})`
    : `Below the horizon (${fmtNum(-o.alt, 0)}° under, ${compassWord(o.az)})`;
  let title = o.name, sub = KIND_LABEL[o.kind], facts = [], rows = '', warn = '';
  const conAbbr = sky.constellationOf(o);

  if (o.kind === 'sun' || o.kind === 'moon' || o.kind === 'planet') {
    const f = BODY_FACTS[o.name]; sub = f.type; facts = f.facts; warn = f.warn || '';
    const km = o.distAU * AU_KM;
    rows += row('Distance', fmtDistanceKm(km));
    rows += row('Light takes', fmtLightTime(km / C_KMS) + ' to reach you');
    if (o.kind !== 'sun') rows += row('Brightness', `magnitude ${fmtNum(o.mag, 1)}`);
    if (o.kind === 'planet') {
      rows += row('Lit portion', fmtNum(o.phase * 100, 0) + '%');
      rows += row('Distance from Sun', fmtNum(o.helioAU, 2) + ' AU');
      rows += row('Apparent size', fmtNum(o.angDiam * 3600, 1) + '″ (arcseconds)');
      rows += row('Angle from Sun', fmtNum(o.elong, 0) + '°');
    }
    if (o.kind === 'moon') {
      const m = sky.moonInfo();
      sub = `${m.name} · ${fmtNum(o.phase * 100, 0)}% lit`;
      rows += row('Age', fmtNum(m.age, 1) + ' days since New Moon');
      for (const [k, d] of Object.entries(m.next).sort((a, b) => a[1] - b[1]).slice(0, 2)) rows += row('Next ' + k, fmtDateTime(d));
    }
  } else if (o.kind === 'star') {
    const sw = spectralWords(o.spect, o.bv);
    sub = `${sw.desc[0].toUpperCase() + sw.desc.slice(1)} in ${conName(o.con)}`;
    if (o.proper && o.bayer) title = `${o.proper}`;
    rows += row('Designation', [o.bayer, o.hip ? 'HIP ' + o.hip : ''].filter(Boolean).join(' · '));
    rows += row('Brightness', `magnitude ${fmtNum(o.mag, 2)}`);
    if (o.ly) rows += row('Distance', `${fmtNum(o.ly, o.ly < 20 ? 1 : 0)} light-years`);
    if (o.ly) rows += row('Its light left', lightLeft(o.ly));
    rows += row('Surface temperature', `about ${fmtNum(sw.temp)} K (${sw.color})`);
    if (o.spect) rows += row('Spectral type', esc(o.spect));
    if (o.lum) rows += row('Luminosity', `${o.lum >= 10 ? fmtNum(o.lum) : fmtNum(o.lum, 2)}× the Sun`);
    if (STAR_FACTS[o.proper]) facts = [STAR_FACTS[o.proper]];
  } else if (o.kind === 'dso') {
    title = o.alt_name ? `${o.alt_name}` : o.mid; sub = `${o.type} · ${o.mid}${o.desig ? ' / ' + o.desig : ''}`;
    rows += row('Brightness', `magnitude ${fmtNum(o.mag, 1)}`);
    if (o.dim) rows += row('Size in sky', `${esc(o.dim)} arcminutes` + (parseFloat(o.dim) > 30 ? ' (bigger than the full Moon!)' : ''));
    rows += row('Constellation', conName(conAbbr));
    if (DSO_FACTS[o.mid]) facts = [DSO_FACTS[o.mid]];
  } else if (o.kind === 'const') {
    sub = `Constellation${o.gen ? ' · ' + o.gen : ''}`;
    const brightest = sky.stars.filter((s) => s.con === o.abbr && s.proper).slice(0, 4).map((s) => s.proper);
    rows += row('Brightest stars', brightest.join(', ') || '—');
    rows += row('Abbreviation', o.abbr);
  } else if (o.kind === 'sat') {
    title = o.longName || o.name; sub = `Satellite · NORAD ${o.norad}`;
    rows += row('Altitude above Earth', fmtNum(o.heightKm || 0) + ' km');
    rows += row('Speed', `${fmtNum(o.speedKms || 0, 2)} km/s (${fmtNum((o.speedKms || 0) * 3600)} km/h)`);
    rows += row('Distance from you', fmtNum(o.range || 0) + ' km');
    rows += row('Lighting', o.sunlit ? 'Sunlit' : "In Earth's shadow");
    rows += row('Orbit data', `from ${fmtDateTime(o.epoch)}`);
    if (o.fact) facts = [o.fact];
  }

  // Rise / set
  let ev = null;
  if (o.kind === 'sat') {
    const pass = sats?.nextPass(o, sky.time);
    if (pass) {
      ev = row('Next pass', `${fmtDateTime(pass.start)} from the ${compassWord(pass.startAz)}`) + row('Highest', `${fmtNum(pass.maxAlt, 0)}° at ${fmtTime(pass.maxT)}`);
    } else ev = row('Next pass', 'none above 10° in the next 2 days');
  } else if (o.kind !== 'const') {
    const e = sky.events(o);
    if (e) ev = e.circumpolar ? row('Rise / set', e.circumpolar === 'up all day' ? 'Never sets from here' : 'Never rises from here today') :
      row('Rises', fmtDateTime(e.rise) ?? '—') + row('Highest', e.transit ? fmtDateTime(e.transit) : '—') + row('Sets', e.set ? fmtDateTime(e.set) : '—');
  }
  const conLine = conAbbr && o.kind !== 'star' && o.kind !== 'dso' && o.kind !== 'const' && o.kind !== 'sat' ? row('In front of', conName(conAbbr)) : '';
  const visChip = `<span class="chip ${vis.visible ? 'ok' : 'no'}">${vis.visible ? '👁 Visible now' : '🚫 Not visible now'}</span> <span class="muted">${esc(vis.reason)}</span>`;

  return `
    <div class="card-head">
      <div class="badge k-${o.kind}">${icon(o)}</div>
      <div><h2>${esc(title)}</h2><div class="sub">${esc(sub)}</div></div>
    </div>
    ${warn ? `<div class="warn">⚠️ ${esc(warn)}</div>` : ''}
    <div class="vis">${visChip}</div>
    <div class="where">📍 ${where}</div>
    <div class="rows">${rows}${conLine}${ev || ''}</div>
    ${facts.length ? `<div class="facts"><h3>Did you know?</h3>${facts.map((f) => `<p>✨ ${esc(f)}</p>`).join('')}</div>` : ''}
    <div class="card-actions">
      <button class="btn primary" data-act="guide">🧭 Guide me to it</button>
      <button class="btn" data-act="calibrate">🎯 Align compass on it</button>
    </div>`;
}

function lightLeft(ly) {
  const yr = new Date().getFullYear() - ly;
  if (ly < 2) return 'about ' + fmtNum(ly * 12, 0) + ' months ago';
  if (yr > 0) return `around the year ${Math.round(yr)}`;
  if (yr > -10000) return `around ${fmtNum(Math.round(-yr / 10) * 10)} BCE`;
  return `about ${fmtNum(ly)} years ago`;
}

export function icon(o) {
  return { sun: '☀️', moon: '🌙', planet: '🪐', star: '⭐', sat: '🛰️', dso: '🌌', const: '✴️' }[o.kind] || '•';
}
