// Sky engine: positions of everything for an observer and time.
// Solar-system positions come from astronomy-engine (VSOP87/ELP based, ~1 arcminute accuracy),
// stars from the HYG catalog with proper motion, precession and nutation applied (via astronomy-engine
// rotation matrices) plus atmospheric refraction.
import * as A from 'astronomy-engine';
import { D2R, R2D, clamp, norm360, enuToAltAz, altAzToENU, lerp } from './util.js';

export const PLANETS = ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune'];
// Equatorial radii in km (IAU)
export const RADIUS_KM = { Sun: 695700, Moon: 1737.4, Mercury: 2440.5, Venus: 6051.8, Mars: 3396.2, Jupiter: 71492, Saturn: 60268, Uranus: 25559, Neptune: 24764 };
export const BODY_COLOR = { Sun: '#ffd27a', Moon: '#e8e6df', Mercury: '#b9b1a7', Venus: '#fff1c9', Mars: '#ff8a5c', Jupiter: '#f3d3a6', Saturn: '#ecd590', Uranus: '#9fe3ea', Neptune: '#6f8cff' };

// Saemundsson (1986) refraction in degrees for a true (geometric) altitude, standard conditions.
export function refractionDeg(trueAlt) {
  if (trueAlt < -1) return 0;
  return 1.02 / Math.tan((trueAlt + 10.3 / (trueAlt + 5.11)) * D2R) / 60;
}
function refractENU(v, out, o) {
  const x = v[0], y = v[1], z = v[2];
  const alt = Math.asin(clamp(z, -1, 1)) * R2D;
  const r = refractionDeg(alt);
  if (r === 0) { out[o] = x; out[o + 1] = y; out[o + 2] = z; return; }
  const h = Math.hypot(x, y) || 1e-9;
  const na = (alt + r) * D2R, c = Math.cos(na);
  out[o] = x / h * c; out[o + 1] = y / h * c; out[o + 2] = Math.sin(na);
}
const raDecToVec = (raDeg, dec) => {
  const ra = raDeg * D2R, d = dec * D2R, c = Math.cos(d);
  return [c * Math.cos(ra), c * Math.sin(ra), Math.sin(d)];
};

export class Sky {
  constructor({ stars, constellations, messier }) {
    this.time = new Date();
    this.observer = new A.Observer(0, 0, 0);
    this.objects = [];
    this.byId = new Map();
    this.M = [[1, 0, 0], [0, 1, 0], [0, 0, 1]]; // rows: ENU = M * EQJ
    this.sunAlt = -90;
    this.darkness = 'suburban';

    // ---- stars
    const f = stars.fields; const I = Object.fromEntries(f.map((k, i) => [k, i]));
    const n = stars.stars.length;
    this.starCount = n;
    this.starEQJ = new Float32Array(n * 3);
    this.starENU = new Float32Array(n * 3);
    this.starMag = new Float32Array(n);
    this.starBV = new Float32Array(n);
    this.stars = [];
    const yrs = (Date.now() - Date.UTC(2000, 0, 1, 12)) / (365.25 * 864e5);
    stars.stars.forEach((s, i) => {
      const dec0 = s[I.dec];
      const dec = dec0 + s[I.pmdec] / 3.6e6 * yrs;
      const ra = s[I.ra] + s[I.pmra] / 3.6e6 * yrs / Math.max(0.01, Math.cos(dec0 * D2R));
      const v = raDecToVec(ra, dec);
      this.starEQJ.set(v, i * 3);
      this.starMag[i] = s[I.mag]; this.starBV[i] = s[I.ci];
      const name = s[I.name];
      const o = {
        id: 's' + i, kind: 'star', idx: i, name: name || s[I.bayer] || (s[I.hip] ? 'HIP ' + s[I.hip] : 'Star'),
        proper: name, bayer: s[I.bayer], con: s[I.con], mag: s[I.mag], bv: s[I.ci], ly: s[I.ly], spect: s[I.spect],
        hip: s[I.hip], lum: s[I.lum], ra, dec, pmra: s[I.pmra], pmdec: s[I.pmdec], dir: [0, 0, 1], alt: 0, az: 0,
      };
      this.stars.push(o);
      if (name || o.mag < 4.5 || o.bayer) this.add(o); // searchable/tappable set
    });

    // ---- constellations
    this.constellations = constellations.map((c) => {
      const pts = []; const segs = [];
      for (const line of c.lines) {
        for (let k = 0; k < line.length - 1; k++) {
          segs.push(pts.length); pts.push(raDecToVec(norm360(line[k][0]), line[k][1]));
          pts.push(raDecToVec(norm360(line[k + 1][0]), line[k + 1][1]));
        }
      }
      const o = { id: 'c' + c.id, kind: 'const', name: c.name, abbr: c.id, gen: c.gen, rank: c.rank, mag: 99, eqj: raDecToVec(norm360(c.c[0]), c.c[1]), linePts: pts, dir: [0, 0, 1], alt: 0, az: 0 };
      this.add(o);
      return o;
    });
    const nPts = this.constellations.reduce((a, c) => a + c.linePts.length, 0);
    this.lineENU = new Float32Array(nPts * 3);

    // ---- deep sky (Messier)
    for (const m of messier) {
      this.add({ id: m.id, kind: 'dso', name: m.alt ? `${m.alt}` : m.id, mid: m.id, alt_name: m.alt, desig: m.desig, type: m.type, mag: m.mag, dim: m.dim, eqj: raDecToVec(m.ra, m.dec), ra: m.ra, dec: m.dec, dir: [0, 0, 1], alt: 0, az: 0 });
    }

    // ---- solar system
    for (const b of ['Sun', 'Moon', ...PLANETS]) {
      this.add({ id: b, kind: b === 'Sun' ? 'sun' : b === 'Moon' ? 'moon' : 'planet', name: b, body: A.Body[b], mag: 0, dir: [0, 0, 1], alt: 0, az: 0, color: BODY_COLOR[b] });
    }
  }

  add(o) { this.objects.push(o); this.byId.set(o.id, o); }
  remove(o) { const i = this.objects.indexOf(o); if (i >= 0) this.objects.splice(i, 1); this.byId.delete(o.id); }

  setObserver(lat, lon, elev = 0) { this.observer = new A.Observer(lat, lon, elev); this.lat = lat; this.lon = lon; }

  eqjToENU(v, out = [0, 0, 0]) {
    const M = this.M, x = v[0], y = v[1], z = v[2];
    out[0] = M[0][0] * x + M[0][1] * y + M[0][2] * z;
    out[1] = M[1][0] * x + M[1][1] * y + M[1][2] * z;
    out[2] = M[2][0] * x + M[2][1] * y + M[2][2] * z;
    return out;
  }
  enuToEQJ(v) { // transpose (rotation inverse)
    const M = this.M;
    return [M[0][0] * v[0] + M[1][0] * v[1] + M[2][0] * v[2], M[0][1] * v[0] + M[1][1] * v[1] + M[2][1] * v[2], M[0][2] * v[0] + M[1][2] * v[1] + M[2][2] * v[2]];
  }
  // Apparent (refracted) ENU direction for a J2000 unit vector
  apparent(eqj) { const t = this.eqjToENU(eqj); const out = [0, 0, 0]; refractENU(t, out, 0); return out; }

  update(date = new Date()) {
    this.time = date;
    const t = A.MakeTime(date);
    this.atime = t;
    const rot = A.Rotation_EQJ_HOR(t, this.observer);
    // HOR basis: x=north, y=west, z=zenith -> ENU (e=-y, n=x, u=z)
    const cols = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map((b) => {
      const h = A.RotateVector(rot, new A.Vector(b[0], b[1], b[2], t));
      return [-h.y, h.x, h.z];
    });
    this.M = [[cols[0][0], cols[1][0], cols[2][0]], [cols[0][1], cols[1][1], cols[2][1]], [cols[0][2], cols[1][2], cols[2][2]]];

    // stars
    const tmp = [0, 0, 0], E = this.starEQJ, out = this.starENU;
    for (let i = 0; i < this.starCount; i++) {
      tmp[0] = E[i * 3]; tmp[1] = E[i * 3 + 1]; tmp[2] = E[i * 3 + 2];
      this.eqjToENU(tmp, tmp); refractENU(tmp, out, i * 3);
    }
    for (const o of this.stars) {
      const k = o.idx * 3; o.dir = [out[k], out[k + 1], out[k + 2]];
      o.alt = Math.asin(clamp(out[k + 2], -1, 1)) * R2D; o.az = norm360(Math.atan2(out[k], out[k + 1]) * R2D);
    }
    // constellations
    let p = 0;
    for (const c of this.constellations) {
      for (const v of c.linePts) { this.eqjToENU(v, tmp); refractENU(tmp, this.lineENU, p); p += 3; }
      this.setDir(c, this.apparent(c.eqj));
    }
    for (const o of this.objects) if (o.kind === 'dso') this.setDir(o, this.apparent(o.eqj));

    // solar system
    const sunGeo = A.GeoVector(A.Body.Sun, t, true);
    this.sunGeo = sunGeo;
    for (const name of ['Sun', 'Moon', ...PLANETS]) {
      const o = this.byId.get(name);
      const eq = A.Equator(o.body, t, this.observer, true, true);
      const hor = A.Horizon(t, this.observer, eq.ra, eq.dec, 'normal');
      o.alt = hor.altitude; o.az = hor.azimuth; o.dir = altAzToENU(o.alt, o.az);
      o.raHours = eq.ra; o.decDate = eq.dec; o.distAU = eq.dist;
      const eqj = A.Equator(o.body, t, this.observer, false, true);
      o.raJ = eqj.ra; o.decJ = eqj.dec;
      o.angDiam = 2 * Math.atan(RADIUS_KM[name] / (eq.dist * 149597870.7)) * R2D;
      if (name !== 'Sun') {
        const il = A.Illumination(o.body, t);
        o.mag = il.mag; o.phase = il.phase_fraction; o.phaseAngle = il.phase_angle; o.helioAU = il.helio_dist; o.ringTilt = il.ring_tilt;
        o.elong = A.AngleFromSun(o.body, t);
      } else { o.mag = -26.74; }
      // Rotation axis + prime meridian for correct 3D orientation (IAU WGCCRE).
      if (name !== 'Sun') {
        try { const ax = A.RotationAxis(o.body, t); o.axis = ax; } catch { o.axis = null; }
      }
    }
    this.sunAlt = this.byId.get('Sun').alt;
  }

  setDir(o, v) { o.dir = v; const aa = enuToAltAz(v); o.alt = aa.alt; o.az = aa.az; }

  // ENU vector of the direction from a body toward the Sun (for phase lighting)
  sunLightDir(o) {
    const sun = this.byId.get('Sun');
    if (o.kind === 'sun') return [0, 0, 1];
    const s = sun.dir.map((x) => x * sun.distAU), b = o.dir.map((x) => x * o.distAU);
    const d = [s[0] - b[0], s[1] - b[1], s[2] - b[2]]; const r = Math.hypot(...d);
    return d.map((x) => x / r);
  }

  // Body-fixed frame (ENU): X = prime meridian, Y = north pole
  bodyFrame(o) {
    if (!o.axis) return null;
    const pole = [o.axis.north.x, o.axis.north.y, o.axis.north.z];
    let q = [-pole[1], pole[0], 0]; const ql = Math.hypot(q[0], q[1]) || 1; q = q.map((x) => x / ql); // z x pole (ascending node)
    const pq = [pole[1] * q[2] - pole[2] * q[1], pole[2] * q[0] - pole[0] * q[2], pole[0] * q[1] - pole[1] * q[0]];
    const W = o.axis.spin * D2R;
    const pm = [0, 1, 2].map((k) => Math.cos(W) * q[k] + Math.sin(W) * pq[k]);
    return { pole: this.eqjToENU(pole), pm: this.eqjToENU(pm) };
  }

  // Limiting magnitude for naked-eye visibility given Sun altitude, sky quality and object altitude.
  limitingMag(alt = 90) {
    const s = this.sunAlt;
    const dark = { city: 4.0, suburban: 5.5, dark: 6.5 }[this.darkness] ?? 5.5;
    let lim;
    if (s > 0) lim = -3.5;
    else if (s > -6) lim = lerp(-3.5, 2.0, -s / 6);
    else if (s > -12) lim = lerp(2.0, Math.min(4.5, dark), (-s - 6) / 6);
    else if (s > -18) lim = lerp(Math.min(4.5, dark), dark, (-s - 12) / 6);
    else lim = dark;
    // Atmospheric extinction near the horizon (approx. 0.28 mag per airmass)
    if (alt < 0) return -99;
    const airmass = 1 / (Math.sin((alt + 244 / (165 + 47 * Math.pow(alt, 1.1))) * D2R));
    return lim - 0.28 * (Math.min(airmass, 40) - 1);
  }
  skyState() {
    const s = this.sunAlt;
    if (s > -0.833) return 'day';
    if (s > -6) return 'civil twilight';
    if (s > -12) return 'nautical twilight';
    if (s > -18) return 'astronomical twilight';
    return 'night';
  }
  nakedEye(o) {
    if (o.alt < 0) return { visible: false, reason: 'below the horizon' };
    if (o.kind === 'sun') return { visible: true, reason: 'never look directly at the Sun' };
    if (o.kind === 'const') return this.sunAlt < -6 ? { visible: true, reason: 'above the horizon' } : { visible: false, reason: 'the sky is too bright for stars' };
    if (o.kind === 'sat') return o.visible ? { visible: true, reason: 'sunlit against a dark sky' } : { visible: false, reason: o.sunlit ? 'the sky is too bright' : "in Earth's shadow" };
    if (o.kind === 'moon') return { visible: true, reason: 'above the horizon' };
    const lim = this.limitingMag(o.alt);
    const mag = o.kind === 'dso' ? o.mag + 1 : o.mag; // diffuse objects look fainter
    if (mag <= lim) return { visible: true, reason: o.alt < 10 ? 'low on the horizon' : 'bright enough to see now' };
    if (o.alt < 0) return { visible: false, reason: 'below the horizon' };
    return { visible: false, reason: this.sunAlt > -0.8 ? 'washed out by daylight' : lim > 4 ? 'too faint for the eye (try binoculars)' : 'washed out by twilight or light pollution' };
  }

  // Rise / transit / set for a solar-system body or a fixed J2000 position
  events(o) {
    const t = this.atime;
    let body = o.body;
    if (!body) {
      if (o.kind === 'sat' || o.kind === 'const' && !o.eqj) return null;
      const eq = A.EquatorFromVector(new A.Vector(...(o.eqj || raDecToVec(o.ra, o.dec)), t));
      A.DefineStar(A.Body.Star1, eq.ra, eq.dec, Math.max(o.ly || 1000, 1));
      body = A.Body.Star1;
    }
    const safe = (fn) => { try { const r = fn(); return r ? r.date : null; } catch { return null; } };
    const rise = safe(() => A.SearchRiseSet(body, this.observer, +1, t, 1.2));
    const set = safe(() => A.SearchRiseSet(body, this.observer, -1, t, 1.2));
    const transit = safe(() => A.SearchHourAngle(body, this.observer, 0, t, +1).time);
    let circumpolar = null;
    if (!rise && !set) circumpolar = o.alt > 0 ? 'up all day' : 'below the horizon all day';
    return { rise, set, transit, circumpolar };
  }

  moonInfo() {
    const t = this.atime;
    const ph = A.MoonPhase(t);
    const principal = [[0, 'New Moon'], [90, 'First Quarter'], [180, 'Full Moon'], [270, 'Last Quarter'], [360, 'New Moon']].find(([a]) => Math.abs(ph - a) < 6);
    const name = principal ? principal[1] : ph < 90 ? 'Waxing Crescent' : ph < 180 ? 'Waxing Gibbous' : ph < 270 ? 'Waning Gibbous' : 'Waning Crescent';
    const next = {};
    let q = A.SearchMoonQuarter(t);
    for (let i = 0; i < 4; i++) { next[['New Moon', 'First Quarter', 'Full Moon', 'Last Quarter'][q.quarter]] = q.time.date; q = A.NextMoonQuarter(q); }
    const age = ph / 360 * 29.530588;
    return { phaseDeg: ph, name, next, age };
  }

  constellationAt(enu) {
    const eqj = this.enuToEQJ(enu);
    const eq = A.EquatorFromVector(new A.Vector(eqj[0], eqj[1], eqj[2], this.atime));
    return A.Constellation(eq.ra, eq.dec);
  }
  constellationOf(o) {
    if (o.con) return o.con;
    let ra, dec;
    if (o.raJ !== undefined) { ra = o.raJ; dec = o.decJ; }
    else if (o.ra !== undefined) { ra = o.ra / 15; dec = o.dec; }
    else return null;
    return A.Constellation(ra, dec).symbol;
  }
}
