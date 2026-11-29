export const D2R = Math.PI / 180;
export const R2D = 180 / Math.PI;
export const AU_KM = 149597870.7;
export const LY_KM = 9.4607e12;
export const C_KMS = 299792.458;

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const norm360 = (d) => ((d % 360) + 360) % 360;
export const norm180 = (d) => { d = norm360(d); return d > 180 ? d - 360 : d; };

export function altAzToENU(alt, az) {
  const a = alt * D2R, z = az * D2R, c = Math.cos(a);
  return [c * Math.sin(z), c * Math.cos(z), Math.sin(a)];
}
export function enuToAltAz(v) {
  const r = Math.hypot(v[0], v[1], v[2]) || 1;
  return { alt: Math.asin(clamp(v[2] / r, -1, 1)) * R2D, az: norm360(Math.atan2(v[0], v[1]) * R2D) };
}
export function angleBetween(a, b) {
  const d = (a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / ((Math.hypot(...a) * Math.hypot(...b)) || 1);
  return Math.acos(clamp(d, -1, 1)) * R2D;
}

const POINTS = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
const POINT_NAMES = { N: 'north', NE: 'northeast', E: 'east', SE: 'southeast', S: 'south', SW: 'southwest', W: 'west', NW: 'northwest' };
export const compassPoint = (az) => POINTS[Math.round(norm360(az) / 22.5) % 16];
export const compassWord = (az) => POINT_NAMES[['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.round(norm360(az) / 45) % 8]];

export function fmtNum(n, digits = 0) {
  return n.toLocaleString(undefined, { maximumFractionDigits: digits, minimumFractionDigits: digits });
}
export function fmtDistanceKm(km) {
  if (km < 1e6) return fmtNum(km) + ' km';
  const au = km / AU_KM;
  if (au < 1000) return `${fmtNum(au, au < 10 ? 3 : 2)} AU (${fmtBig(km)} km)`;
  return fmtNum(km / LY_KM, 1) + ' light-years';
}
export function fmtBig(n) {
  if (n >= 1e12) return fmtNum(n / 1e12, 2) + ' trillion';
  if (n >= 1e9) return fmtNum(n / 1e9, 2) + ' billion';
  if (n >= 1e6) return fmtNum(n / 1e6, 1) + ' million';
  return fmtNum(n);
}
export function fmtLightTime(sec) {
  if (sec < 120) return fmtNum(sec, 1) + ' seconds';
  if (sec < 7200) return fmtNum(sec / 60, 1) + ' minutes';
  return fmtNum(sec / 3600, 1) + ' hours';
}
export function fmtTime(d) {
  if (!d) return '—';
  return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}
export function fmtDateTime(d, now = fmtDateTime.ref || new Date()) {
  if (!d) return '—';
  const sameDay = d.toDateString() === now.toDateString();
  const tmr = new Date(now.getTime() + 864e5).toDateString() === d.toDateString();
  const day = sameDay ? 'Today' : tmr ? 'Tomorrow' : d.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });
  return `${day} ${fmtTime(d)}`;
}
export function fmtDuration(min) {
  if (min < 60) return `${Math.round(min)} min`;
  const h = Math.floor(min / 60), m = Math.round(min % 60);
  return m ? `${h} h ${m} min` : `${h} h`;
}
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function bvToRGB(bv) {
  // Ballesteros (2012) B-V -> temperature, then approximate blackbody RGB.
  bv = clamp(bv, -0.4, 2.0);
  const t = 4600 * (1 / (0.92 * bv + 1.7) + 1 / (0.92 * bv + 0.62));
  return [...kelvinToRGB(t), t];
}
export function kelvinToRGB(k) {
  const t = k / 100; let r, g, b;
  if (t <= 66) { r = 255; g = 99.47 * Math.log(t) - 161.12; b = t <= 19 ? 0 : 138.52 * Math.log(t - 10) - 305.04; }
  else { r = 329.7 * Math.pow(t - 60, -0.1332); g = 288.12 * Math.pow(t - 60, -0.0755); b = 255; }
  return [clamp(r, 0, 255) / 255, clamp(g, 0, 255) / 255, clamp(b, 0, 255) / 255];
}

export const store = {
  get(k, d) { try { const v = localStorage.getItem('sky.' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('sky.' + k, JSON.stringify(v)); } catch { /* ignore */ } },
};
