// Helpers shared by show scripts.
import { compassWord, fmtNum, D2R } from '../util.js';
import { conName } from '../info.js';

// Unit vector (J2000) for a fixed RA/Dec in degrees, for targets not in the catalogs.
export const radec = (ra, dec) => { const r = ra * D2R, d = dec * D2R; return [Math.cos(d) * Math.cos(r), Math.cos(d) * Math.sin(r), Math.sin(d)]; };
export const pairs = (pts) => { const out = []; for (let i = 0; i < pts.length; i += 2) out.push([pts[i], pts[i + 1]]); return out; };
export const conSegs = (S, abbr) => pairs(S.con(abbr).linePts);
export const starB = (S, bayer) => { const o = S.sky.stars.find((s) => s.bayer === bayer); if (!o) throw new Error('No star ' + bayer); return o; };

// "Where is it right now" cards for anything in the sky (live, so never narrated).
export function whereCard(S, o) {
  if (o.alt > 0) return { icon: '📍', title: `${fmtNum(o.alt, 0)}° up in the ${compassWord(o.az)}`, text: `In ${conName(S.sky.constellationOf(o)) || 'the sky'} right now` };
  const ev = S.sky.events(o); const r = ev?.rise;
  return { icon: '🌅', title: 'Below your horizon now', text: r ? `Rises ${r.toLocaleString([], { weekday: 'short', hour: 'numeric', minute: '2-digit' })}` : 'Not up from your location today' };
}
export function planetCards(S, o) {
  return [whereCard(S, o), { icon: '✨', title: `Magnitude ${fmtNum(o.mag, 1)}`, text: o.mag < 0 ? 'Brighter than any star tonight' : 'Easy to see with your eyes' },
    { icon: '📡', title: `${fmtNum(o.distAU * 149.6, 0)} million km away`, text: `Its light takes ${fmtNum(o.distAU * 499 / 60, 0)} minutes to reach you` }];
}
