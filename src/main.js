import './style.css';
import { Sky, PLANETS } from './astro.js';
import { Satellites, inShadow } from './sats.js';
import { SkyGuide } from './guide.js';
import { newsHTML, bindNews, newsNudgeHidden } from './news.js';
import { Progress } from './progress.js';
import { setShadowFn } from './skyplan.js';
import { downloadAll, offlineReady } from './offline.js';
import { Attitude } from './sensors.js';
import { SkyScene } from './scene3d.js';
import { Overlay } from './overlay.js';
import { infoData, eventHTML, icon, setConstellationNames, conName } from './info.js';
import { Hero } from './hero.js';
import { Splash } from './splash.js';
import { Tour } from './tour.js';
import { takePhoto } from './photo.js';
import { ShowPlayer } from './shows/player.js';
import { SpaceStage, SaturnStage, PlanetStage } from './shows/stage.js';
import { SHOWS, GROUPS, showFor } from './shows/index.js';
import { D2R, R2D, clamp, norm180, norm360, compassPoint, compassWord, fmtNum, fmtTime, esc, store, angleBetween, altAzToENU } from './util.js';

const $ = (s) => document.querySelector(s);
const app = $('#app'), video = $('#cam');

const state = {
  mode: store.get('mode', '3d'),
  layers: Object.assign({ constellations: true, constNames: true, starNames: true, sats: true, dso: true, grid: false, ecliptic: true }, store.get('layers', {})),
  fovLong: store.get('fovLong', 68),
  zoom: 1,
  darkness: store.get('darkness', 'suburban'),
  night: store.get('night', false),
  timeOffset: 0, timeSpeed: 1,
  selected: null, target: null, found: false, calibrating: null,
  camOn: false, started: false,
  loc: store.get('loc', null),
  kids: store.get('kids', false), safari: null,
};

let sky, sats, scene, overlay, attitude, guide, photos = {};
fetch('photos/photos.json').then((r) => (r.ok ? r.json() : {})).then((j) => { photos = j || {}; }).catch(() => {});
setShadowFn(inShadow);
const progress = new Progress({ showIds: SHOWS.filter((x) => !x.kids).map((x) => x.id), onBadge: (b) => celebrate(b) });
const W = () => window.innerWidth, H = () => window.innerHeight;

// ---------------------------------------------------------------- boot
let splash = null;
try { splash = new Splash($('#splashGl'), $('#splashCap')); splash.start(); } catch (e) { console.warn('splash', e); }
async function boot() {
  const msg = $('#loadMsg'); msg.textContent = 'Loading star catalog…';
  const get = (f) => fetch('data/' + f).then((r) => r.json());
  const [stars, constellations, messier] = await Promise.all([get('stars.json'), get('constellations.json'), get('messier.json')]);
  sky = new Sky({ stars, constellations, messier });
  sky.darkness = state.darkness;
  setConstellationNames(sky.constellations);
  const loc = state.loc || guessLocation();
  sky.setObserver(loc.lat, loc.lon, loc.elev || 0);
  sky.update(now());
  sats = new Satellites(sky);
  attitude = new Attitude();
  scene = new SkyScene($('#gl'), sky);
  overlay = new Overlay($('#hud'), sky);
  scene.layers = state.layers; overlay.labels = { stars: state.layers.starNames, constellations: state.layers.constNames };
  scene.updatePositions();
  updateDeclination();
  setMode(state.mode);
  if (state.night) app.classList.add('night');
  if (state.kids) app.classList.add('kids');
  msg.textContent = '';
  sats.load().then(() => { lastSat = 0; }).catch(() => {});
  guide = new SkyGuide({ get sky() { return sky; }, get sats() { return sats; }, shows: SHOWS, state, progress, now, openSheet, closeSheet, toast, setTarget, openShows,
    playShow: (id) => playShow(SHOWS.find((s) => s.id === id)), timeTravel, findNamed, headsUp, startSafari });
  bindUI();
  requestAnimationFrame(loop);
  setInterval(() => { if (state.started && !state.showing) guide.tickHeadsUp(); }, 30e3);
}

function guessLocation() {
  // Rough fallback from the time zone until GPS answers.
  const off = -new Date().getTimezoneOffset() / 60;
  return { lat: 35, lon: off * 15, guessed: true };
}
const now = () => new Date(Date.now() + state.timeOffset);

// ---------------------------------------------------------------- start / permissions
async function start(withCamera) {
  const pOri = Attitude.requestPermission(); // must be called synchronously inside the tap on iOS
  const pCam = withCamera && store.get('camera', true) ? startCamera() : Promise.resolve(false);
  if (!isPinned(state.loc)) requestLocation();
  $('#intro').classList.add('hidden');
  setTimeout(() => { $('#intro').classList.add('gone'); splash?.stop(); splash = null; }, 700);
  state.started = true;
  const okOri = await pOri;
  attitude.start();
  state.camOn = await pCam; updateCamBtn();
  if (!state.camOn && withCamera && store.get('camera', true)) toast('Camera unavailable, showing the sky map instead.');
  setTimeout(showPeek, 2600);
  setTimeout(updateLocWarn, 1200);
  setTimeout(() => {
    if (!attitude.hasSensors) { attitude.manualLocked = true; attitude.source = 'manual'; toast(okOri ? 'No motion sensors found. Drag to look around, pinch to zoom.' : 'Motion access was declined. Drag to look around.', 4000); }
    else if (attitude.source === 'relative') toast('Your browser does not give a compass heading. Use 🎯 Align to line up the sky.', 5000);
  }, 1500);
}

async function startCamera() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1440 } } });
    video.srcObject = stream; await video.play().catch(() => {});
    video.classList.add('on'); $('#skybg').style.opacity = 0;
    return true;
  } catch { return false; }
}

function stopCamera() {
  const st = video.srcObject; if (st) st.getTracks().forEach((t) => t.stop());
  video.srcObject = null; video.classList.remove('on'); $('#skybg').style.opacity = 1;
  state.camOn = false; paintSkyBg();
}
async function toggleCamera() {
  if (state.camOn) {
    stopCamera(); store.set('camera', false);
    if (state.mode === 'off') setMode('lite');
    toast('Camera off: showing the sky map. Move your phone to look around.', 3000);
  } else {
    $('#camBtn .state').textContent = '…';
    state.camOn = await startCamera(); store.set('camera', true);
    if (!state.camOn) toast('Could not start the camera. Check camera permission for this site.', 4000);
  }
  updateCamBtn();
}
function updateCamBtn() {
  const b = $('#camBtn'); b.classList.toggle('on', state.camOn); b.setAttribute('aria-pressed', state.camOn);
  b.querySelector('.state').textContent = state.camOn ? 'ON' : 'OFF';
}

// Location. A place the user picked (town search or coordinates) is "pinned" and is never replaced by the
// browser's guess, because browser location can be badly off (rural users often get an IP/Wi-Fi fix that is
// hours away). Browser fixes record their accuracy; a coarse one shows the banner so the user can correct it.
// Without a good location the whole sky is rotated (1° of latitude/longitude ≈ 1° of sky).
const COARSE_M = 3000;
const locDoubtful = () => !state.loc || (state.loc.src === 'gps' && state.loc.acc > COARSE_M && !state.loc.confirmed);
const isPinned = (l) => l && (l.src === 'search' || l.src === 'manual');
function requestLocation(manual) {
  if (!navigator.geolocation) { state.locStatus = 'unsupported'; updateLocWarn(); return; }
  state.locStatus = 'asking';
  const ok = (p) => {
    const loc = { lat: p.coords.latitude, lon: p.coords.longitude, elev: p.coords.altitude || 0, src: 'gps', acc: Math.round(p.coords.accuracy || 0), at: Date.now() };
    state.locStatus = 'ok'; setLocation(loc);
    nameFix(loc);
    if (manual) toast(loc.acc > COARSE_M ? `📍 Your browser's fix is only good to about ${fmtKm(loc.acc)}. Pick your town if it's wrong.` : `📍 Location set (±${fmtKm(loc.acc)})`, 4500);
    if (document.querySelector('#sheet:not(.hidden) .loc-sheet')) openLocation();
  };
  const fail = (err) => {
    state.locStatus = err && err.code === 1 ? 'denied' : 'failed';
    updateLocWarn();
    if (manual) toast(state.locStatus === 'denied' ? 'Location permission is blocked for this site. See the steps below, or pick your town.' : 'Could not get a GPS fix. Pick your town instead.', 5000);
    if (document.querySelector('#sheet:not(.hidden) .loc-sheet')) openLocation();
  };
  navigator.geolocation.getCurrentPosition(ok, (err) => {
    if (err && err.code === 1) return fail(err);
    navigator.geolocation.getCurrentPosition(ok, fail, { enableHighAccuracy: false, timeout: 20000, maximumAge: 3600000 });
  }, { enableHighAccuracy: true, timeout: 10000, maximumAge: 600000 });
}
const fmtKm = (m) => (m >= 1000 ? `${fmtNum(m / 1000, m < 10000 ? 1 : 0)} km` : `${Math.round(m)} m`);
// Put a town name on a browser fix so a wrong one is obvious ("near Dallas, Texas").
async function nameFix(loc) {
  try {
    const r = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${loc.lat.toFixed(3)}&longitude=${loc.lon.toFixed(3)}&localityLanguage=en`);
    const j = await r.json();
    const town = j.city || j.locality; if (!town) return;
    if (state.loc !== loc) return;
    loc.name = `${town}${j.principalSubdivision ? ', ' + j.principalSubdivision : ''}${j.countryCode ? ', ' + j.countryCode : ''}`;
    store.set('loc', loc); updateLocWarn();
    if (document.querySelector('#sheet:not(.hidden) .loc-sheet')) openLocation();
  } catch { /* offline: coordinates only */ }
}
function setLocation(loc) {
  state.loc = loc; store.set('loc', loc);
  sky.setObserver(loc.lat, loc.lon, loc.elev || 0); updateDeclination(); forceUpdate(); updateLocWarn();
}
function locLabel(l) {
  if (!l) return 'Not set: using a rough guess, so the sky will be off.';
  const where = l.name ? esc(l.name) : `${fmtNum(l.lat, 3)}°, ${fmtNum(l.lon, 3)}°`;
  if (isPinned(l)) return `${where} · picked by you`;
  return `${l.name ? 'near ' : ''}${where} · from your browser${l.acc ? ` (±${fmtKm(l.acc)})` : ''}`;
}
function updateLocWarn() {
  const el = $('#locWarn'); if (!el) return;
  const l = state.loc;
  const coarse = l && l.src === 'gps' && l.acc > COARSE_M && !l.confirmed;
  const show = state.started && ((!l && state.locStatus !== 'asking') || coarse);
  const was = !el.classList.contains('hidden');
  el.classList.toggle('hidden', !show);
  if (was && !show) setTimeout(showPeek, 800);
  if (!show) return;
  el.querySelector('.lw-t').textContent = coarse ? 'Is this where you are?' : 'Location unknown';
  el.querySelector('.lw-s').textContent = coarse
    ? `Your browser says you're ${l.name ? 'near ' + l.name : `at ${fmtNum(l.lat, 2)}°, ${fmtNum(l.lon, 2)}°`} (±${fmtKm(l.acc)}). Wrong? Tap Fix to pick your town.`
    : state.locStatus === 'denied'
      ? 'Location is blocked, so the sky is drawn for a rough guess and will look shifted. Tap Fix to pick your town.'
      : 'No location yet, so the sky is drawn for a rough guess and will look shifted. Tap Fix to pick your town.';
  el.querySelector('#locOk').classList.toggle('hidden', !coarse);
}
function locationHelpHTML() {
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (state.locStatus !== 'denied') return '';
  return ios
    ? `<div class="warnbox"><b>Location is blocked for this site.</b> On iPhone: tap <b>aA</b> (or the ☰ icon) in Safari's address bar → <b>Website Settings</b> → <b>Location</b> → <b>Allow</b>. If that's already set, open the Settings app → <b>Privacy &amp; Security</b> → <b>Location Services</b> → <b>Safari Websites</b> → <b>While Using the App</b>. Then tap Use GPS again.</div>`
    : `<div class="warnbox"><b>Location is blocked for this site.</b> Tap the icon at the left of the address bar → <b>Permissions</b> (or Site settings) → <b>Location</b> → <b>Allow</b>, then tap Use GPS again.</div>`;
}
function defaultCountry() {
  const m = /-([A-Z]{2})\b/.exec(navigator.language || ''); const code = m ? m[1] : 'US';
  try { return new Intl.DisplayNames(['en'], { type: 'region' }).of(code) || code; } catch { return code; }
}
// "United States" / "usa" / "US" -> "US" (null if unknown)
function countryCode(txt) {
  const t = (txt || '').trim().toLowerCase().replace(/\./g, ''); if (!t) return null;
  if (/^[a-z]{2}$/.test(t)) return t.toUpperCase();
  if (['usa', 'america', 'united states of america'].includes(t)) return 'US';
  if (['uk', 'england', 'scotland', 'wales', 'great britain', 'britain'].includes(t)) return 'GB';
  try {
    const dn = new Intl.DisplayNames(['en'], { type: 'region' });
    for (let i = 65; i < 91; i++) for (let j = 65; j < 91; j++) {
      const c = String.fromCharCode(i, j); let n; try { n = dn.of(c); } catch { continue; }
      if (n && n !== c && n.toLowerCase() === t) return c;
    }
  } catch { /* old browser */ }
  return null;
}
function openLocation() {
  const body = $('#sheet .sheet-body');
  const loc = state.loc || { lat: sky.lat, lon: sky.lon };
  const last = store.get('locForm', null) || { town: '', region: '', country: defaultCountry() };
  body.innerHTML = `<div class="set loc-sheet"><div class="card-head"><div class="badge">📍</div><div><h2>Your location</h2><div class="sub">Every position in the sky depends on where you're standing. Picking your town is the most reliable way.</div></div></div>
    <p>Now: <b${state.loc && !(state.loc.src === 'gps' && state.loc.acc > COARSE_M) ? '' : ' style="color:#ffb199"'}>${locLabel(state.loc)}</b></p>
    ${locationHelpHTML()}
    <h3>Pick your town</h3>
    <div class="loc-form">
      <input type="search" id="locQ" placeholder="Town or ZIP, e.g. Colorado City" autocomplete="off" value="${esc(last.town)}">
      <div class="inline"><input type="text" id="locR" placeholder="State / province" autocomplete="off" value="${esc(last.region)}" style="flex:1;min-width:0"><input type="text" id="locC" placeholder="Country" autocomplete="off" value="${esc(last.country)}" style="flex:1;min-width:0"></div>
      <button class="btn primary" id="locGo">🔎 Find my town</button>
    </div>
    <div id="locRes"></div>
    <p class="muted">The town you pick is remembered and used every time, even if your browser thinks you're somewhere else.</p>
    <h3>Or use your phone's location</h3>
    <button class="btn" id="locGps">📍 Use GPS</button>
    <p class="muted">Works well outdoors with Precise Location on. Indoors or on Wi-Fi, browsers sometimes guess a city far away.</p>
    <h3>Or enter coordinates</h3>
    <div class="inline">Lat <input type="number" id="lat" step="0.01" value="${fmtNum(loc.lat, 3).replace(/,/g, '')}" style="width:100px"> Lon <input type="number" id="lon" step="0.01" value="${fmtNum(loc.lon, 3).replace(/,/g, '')}" style="width:100px"></div>
    <div class="inline" style="margin-top:8px"><button class="btn sm" id="setLoc">Save coordinates</button></div></div>`;
  openSheet();
  body.querySelector('#locGps').onclick = () => { requestLocation(true); toast('Asking for GPS…'); };
  body.querySelector('#setLoc').onclick = () => {
    const lat = parseFloat(body.querySelector('#lat').value), lon = parseFloat(body.querySelector('#lon').value);
    if (Math.abs(lat) <= 90 && Math.abs(lon) <= 180) { setLocation({ lat, lon, elev: 0, src: 'manual' }); toast('Location saved'); closeSheet(); }
  };
  const search = async () => {
    const town = body.querySelector('#locQ').value.trim(), region = body.querySelector('#locR').value.trim(), country = body.querySelector('#locC').value.trim();
    if (!town) { body.querySelector('#locQ').focus(); return; }
    store.set('locForm', { town, region, country });
    const res = body.querySelector('#locRes'); res.innerHTML = '<p class="muted">Searching…</p>';
    const cc = countryCode(country);
    const rh = region.toLowerCase();
    try {
      const get = async (n, c) => {
        const r = await fetch('https://geocoding-api.open-meteo.com/v1/search?count=20&language=en&format=json&name=' + encodeURIComponent(n) + (c ? '&countryCode=' + c : ''));
        return (await r.json()).results || [];
      };
      const name = town.replace(/,.*$/, '').trim();
      let list = await get(name, cc);
      if (!list.length && cc) list = await get(name, null);
      // Rank: region match first, then bigger places
      const hint = rh || (town.split(',')[1] || '').trim().toLowerCase();
      list.sort((a, b) => (hint ? (+!regionMatch(a, hint)) - (+!regionMatch(b, hint)) : 0) || (b.population || 0) - (a.population || 0));
      res.innerHTML = list.length ? list.slice(0, 6).map((p, i) => `<button class="btn loc-res" data-i="${i}">${esc(p.name)}${p.admin1 ? ', ' + esc(p.admin1) : ''}${p.admin2 ? ` <span class="muted">(${esc(p.admin2)})</span>` : ''} · ${esc(p.country_code || p.country || '')}</button>`).join('') : '<p>No match. Check the spelling, try your ZIP, or the nearest bigger town.</p>';
      res.querySelectorAll('.loc-res').forEach((b) => b.onclick = () => {
        const p = list[+b.dataset.i];
        setLocation({ lat: p.latitude, lon: p.longitude, elev: p.elevation || 0, src: 'search', name: `${p.name}${p.admin1 ? ', ' + p.admin1 : ''}${p.country_code ? ', ' + p.country_code : ''}` });
        toast(`📍 ${p.name} saved. The app will use it from now on.`, 3500); closeSheet();
      });
    } catch { res.innerHTML = '<p>Search needs an internet connection. Enter coordinates instead.</p>'; }
  };
  body.querySelector('#locGo').onclick = search;
  ['#locQ', '#locR', '#locC'].forEach((id) => { body.querySelector(id).onkeydown = (e) => { if (e.key === 'Enter') search(); }; });
}
const US_STATES = { al: 'alabama', ak: 'alaska', az: 'arizona', ar: 'arkansas', ca: 'california', co: 'colorado', ct: 'connecticut', de: 'delaware', fl: 'florida', ga: 'georgia', hi: 'hawaii', id: 'idaho', il: 'illinois', in: 'indiana', ia: 'iowa', ks: 'kansas', ky: 'kentucky', la: 'louisiana', me: 'maine', md: 'maryland', ma: 'massachusetts', mi: 'michigan', mn: 'minnesota', ms: 'mississippi', mo: 'missouri', mt: 'montana', ne: 'nebraska', nv: 'nevada', nh: 'new hampshire', nj: 'new jersey', nm: 'new mexico', ny: 'new york', nc: 'north carolina', nd: 'north dakota', oh: 'ohio', ok: 'oklahoma', or: 'oregon', pa: 'pennsylvania', ri: 'rhode island', sc: 'south carolina', sd: 'south dakota', tn: 'tennessee', tx: 'texas', ut: 'utah', vt: 'vermont', va: 'virginia', wa: 'washington', wv: 'west virginia', wi: 'wisconsin', wy: 'wyoming' };
function regionMatch(p, hint) {
  const a = (p.admin1 || '').toLowerCase(), c = (p.country || '').toLowerCase(), cc = (p.country_code || '').toLowerCase();
  const h = US_STATES[hint] || hint;
  return a === h || a.startsWith(h) || c === h || cc === h;
}

async function updateDeclination() {
  try {
    const geomag = (await import('geomagnetism')).default;
    attitude.declination = geomag.model(new Date()).point([sky.lat, sky.lon]).decl;
  } catch { attitude.declination = 0; }
}

// ---------------------------------------------------------------- main loop
let last = performance.now(), lastSky = 0, lastSat = 0, lastTrail = 0, lastHud = 0, lastSimTime = Date.now();
function forceUpdate() { lastSky = 0; lastSat = 0; lastTrail = 0; }

function cameraFov() {
  if (state.showing && state.fovOverride) return state.fovOverride;
  // Vertical field of view of the screen, from the camera's long-side FOV and the object-fit: cover crop.
  const w = W(), h = H();
  const vw = video.videoWidth || (w > h ? 4 : 3), vh = video.videoHeight || (w > h ? 3 : 4);
  const k = Math.tan(state.fovLong * D2R / 2) / (Math.max(vw, vh) / 2);
  const s = Math.max(w / vw, h / vh);
  const fov = 2 * Math.atan((h / 2) / s * k / state.zoom) * R2D;
  return clamp(fov, 1, 120);
}

function loop(t) {
  const dt = Math.min(0.1, (t - last) / 1000); last = t;
  if (state.timeSpeed !== 1) state.timeOffset += dt * 1000 * (state.timeSpeed - 1);
  const date = now();
  const fast = state.timeSpeed !== 1;
  if (t - lastSky > (fast ? 100 : 1000)) { sky.update(date); scene.updatePositions(); lastSky = t; if (!state.camOn) paintSkyBg(); }
  if (sats.list.length && state.layers.sats && t - lastSat > (fast ? 100 : 250)) {
    sats.update(date); lastSat = t;
    let trails = null;
    if (state.mode === '3d' && t - lastTrail > 4000) {
      lastTrail = t;
      trails = sats.list.filter((o) => o.alt > 0 && (o.famous || o.visible || o.id === state.selected?.id || o.id === state.target?.id)).slice(0, 12).map((o) => ({ pts: sats.track(o, date) }));
    }
    scene.updateSats(sats.list, state.selected?.id, trails);
  }
  player?.tick(dt);
  attitude.tick(dt);
  const w = W(), h = H(), dpr = Math.min(window.devicePixelRatio || 1, state.mode === '3d' ? 2 : 1.5);
  scene.setView(attitude.q, cameraFov(), w, h, dpr);
  scene.planetarium = !state.camOn || state.showing;
  if (state.showing) scene.render(dt, { heavy: true }); else if (state.mode !== 'off') scene.render(dt);
  overlay.resize(w, h, Math.min(window.devicePixelRatio || 1, 2));
  if (state.showing) { overlay.draw(scene.camera, 'show', { dt, layers: state.layers }); player.draw(overlay.ctx); }
  else overlay.draw(scene.camera, state.mode, { dt, selected: state.selected, target: state.target, calibrating: state.calibrating, layers: state.layers, selectedId: state.selected?.id });
  if (t - lastHud > 200) { lastHud = t; updateHud(); }
  video.style.transform = state.zoom !== 1 ? `scale(${state.zoom})` : '';
  requestAnimationFrame(loop);
}

function paintSkyBg() {
  const s = sky.sunAlt; let stops;
  // Sky map: keep daytime dark enough that stars stay visible, with a hint of blue sky.
  if (s > 5) stops = [[0, '#0a1740'], [0.7, '#173a85'], [1, '#2c5fb0']];
  else if (s > -6) stops = [[0, '#1b2d6b'], [0.7, '#c2577a'], [1, '#ffb56b']];
  else if (s > -12) stops = [[0, '#060c2a'], [1, '#283a7a']];
  else stops = [[0, '#01020a'], [1, '#0a1233']];
  state.skyBg = stops;
  $('#skybg').style.background = `linear-gradient(${stops.map(([p, c]) => `${c} ${p * 100}%`).join(',')})`;
}

function updateHud() {
  const date = now();
  $('#clockTxt').textContent = fmtTime(date) + (Math.abs(state.timeOffset) > 60e3 ? ' ' + date.toLocaleDateString([], { month: 'short', day: 'numeric' }) : '');
  $('#liveDot').classList.toggle('past', Math.abs(state.timeOffset) > 60e3 || state.timeSpeed !== 1);
  $('#skyState').textContent = { day: 'Day', 'civil twilight': 'Twilight', 'nautical twilight': 'Twilight', 'astronomical twilight': 'Dusk/dawn', night: 'Night' }[sky.skyState()];
  const v = attitude.viewAltAz();
  $('#heading').textContent = `${compassPoint(v.az)} ${fmtNum(v.az, 0)}° ${v.alt >= 0 ? '↑' : '↓'}${fmtNum(Math.abs(v.alt), 0)}°` + (state.zoom > 1.05 ? ` ${fmtNum(state.zoom, 1)}×` : '');
  if (state.target) updateGuide(v);
  if (state.calibrating) {
    const o = state.calibrating;
    $('#calibHint').textContent = `Put ${o.name} in the yellow circle (it's ${fmtNum(o.alt, 0)}° up, ${compassWord(o.az)}), then tap Lock.`;
  }
}

function updateGuide(v) {
  const o = state.target;
  const sep = angleBetween(attitude.forward().toArray(), o.dir);
  const dAz = norm180(o.az - v.az), dAlt = o.alt - v.alt;
  const fovH = scene.camera.fov * scene.camera.aspect;
  let hint;
  if (sep < Math.max(3, scene.camera.fov * 0.08)) {
    hint = o.alt < 0 ? `It's right there, ${fmtNum(-o.alt, 0)}° below the horizon (behind the ground).` : 'Right in the middle of your view!';
    if (!state.found) { state.found = true; navigator.vibrate?.([60, 40, 90]); if (realSky() && o.alt > 0) spotted(o); if (state.safari?.has(o.id)) safariFound(o); $('#guide').classList.add('found'); $('#guideIcon').textContent = '🎉'; }
  } else {
    if (state.found && sep > 8) { state.found = false; $('#guide').classList.remove('found'); $('#guideIcon').textContent = '🧭'; }
    const parts = [];
    if (Math.abs(dAz) > Math.min(4, fovH * 0.1)) parts.push(`turn ${dAz > 0 ? 'right' : 'left'} ${fmtNum(Math.abs(dAz), 0)}°`);
    if (Math.abs(dAlt) > 3) parts.push(`tilt ${dAlt > 0 ? 'up' : 'down'} ${fmtNum(Math.abs(dAlt), 0)}°`);
    hint = parts.length ? parts.join(', ').replace(/^./, (c) => c.toUpperCase()) : 'Almost there…';
    if (o.alt < 0) hint += ' · it is below the horizon now';
  }
  $('#guideName').textContent = (state.found ? 'Found ' : 'Finding ') + o.name;
  $('#guideHint').textContent = hint;
}

// ---------------------------------------------------------------- interactions
function setMode(m) {
  state.mode = m; store.set('mode', m); scene.setMode(m);
  app.classList.remove('mode-off', 'mode-lite', 'mode-3d'); app.classList.add('mode-' + m);
  const mb = $('#modeBtn'); mb.className = 'roundbtn m-' + m;
  mb.querySelector('.mode-val').textContent = { off: 'Off', lite: 'Lite', '3d': '3D' }[m];
  mb.querySelector('.dots')?.remove();
  mb.insertAdjacentHTML('beforeend', `<span class="dots">${['off', 'lite', '3d'].map((k) => `<i class="${k === m ? 'on' : ''}"></i>`).join('')}</span>`);
}

function identify(x, y) {
  const cam = scene.camera; let best = null, bestScore = 1e9;
  const R = 46;
  const consider = (o) => {
    const p = overlay.project(cam, o.dir); if (!p.on) return;
    const d = Math.hypot(p.x - x, p.y - y); if (d > R + 20) return;
    let bonus = 0;
    if (o.kind === 'sun' || o.kind === 'moon') bonus = 30; else if (o.kind === 'planet') bonus = 26;
    else if (o.kind === 'sat') bonus = (o.famous ? 18 : 6) * (state.layers.sats ? 1 : -5);
    else if (o.kind === 'star') bonus = (4.5 - o.mag) * 4 + (o.proper ? 6 : 0);
    else if (o.kind === 'dso') bonus = state.mode === '3d' ? 4 - o.mag * 0.5 : -20;
    else return;
    if (o.alt < 0) bonus -= 12;
    const score = d - bonus;
    if (d < R && score < bestScore) { bestScore = score; best = o; }
  };
  for (const o of sky.objects) consider(o);
  if (best) { if (realSky() && best.alt > 0) spotted(best); return showInfo(best); }
  // Nothing bright: tell them which constellation they're pointing at.
  const dir = new (scene.camera.position.constructor)((x / W()) * 2 - 1, -(y / H()) * 2 + 1, 0.5).unproject(cam).normalize().toArray();
  const con = sky.constellationAt(dir);
  const c = sky.constellations.find((k) => k.abbr === con.symbol);
  if (c && realSky()) spotted(c);
  if (c) showInfo(c, `You tapped an empty patch of sky inside <b>${esc(c.name)}</b>.`);
}

let hero = null;
function showInfo(o, note) {
  state.selected = o;
  closeSheet();
  const d = infoData(o, sky, sats);
  const ev = $('#event'), sc = ev.querySelector('.ev-scroll');
  ev.style.setProperty('--ev-acc', d.accent);
  sc.innerHTML = eventHTML(d, note, photos[o.mid || o.id]);
  sc.scrollTop = 0;
  // Keep the action buttons pinned to the bottom of the screen (outside the scrolling area).
  ev.querySelector(':scope > .ev-actions')?.remove();
  const acts = sc.querySelector('.ev-actions'); ev.appendChild(acts);
  ev.classList.remove('hidden', 'closing');
  hero = hero || new Hero();
  hero.attach(sc.querySelector('#heroCanvas'));
  try { hero.show(o, d, sky); } catch (e) { console.error(e); }
  hero.restart();
  countUp(sc);
  acts.querySelector('[data-act=guide]').onclick = () => { setTarget(o); closeInfo(); };
  acts.querySelector('[data-act=calibrate]').onclick = () => { closeInfo(); startCalibration(o); };
  acts.querySelector('[data-act=close]').onclick = closeInfo;
  const sh = showFor(o);
  ev.classList.toggle('has-show', !!sh);
  if (sh) { acts.insertAdjacentHTML('afterbegin', `<button class="btn show-btn" data-act="show">▶ Watch the show: ${esc(sh.title)}</button>`); acts.querySelector('[data-act=show]').onclick = () => playShow(sh); }
  navigator.vibrate?.(15);
}
function closeInfo() {
  const ev = $('#event'); if (ev.classList.contains('hidden')) return;
  ev.classList.add('closing');
  setTimeout(() => { ev.classList.add('hidden'); ev.classList.remove('closing'); hero?.dispose(); }, 230);
  if (state.target !== state.selected) state.selected = null;
}
// Animate the first number in each stat tile counting up.
function countUp(root) {
  root.querySelectorAll('[data-count]').forEach((el) => {
    const txt = el.textContent; const m = txt.match(/-?[\d,]*\.?\d+/); if (!m) return;
    const raw = m[0], val = parseFloat(raw.replace(/,/g, '')); if (!isFinite(val) || Math.abs(val) < 1e-9) return;
    const dec = (raw.split('.')[1] || '').length, commas = raw.includes(',');
    const fmt = (v) => { let s2 = v.toFixed(dec); if (commas || Math.abs(val) >= 10000) s2 = Number(s2).toLocaleString(undefined, { minimumFractionDigits: dec, maximumFractionDigits: dec }); return s2; };
    const t0 = performance.now() + 450, dur = 1100;
    const step = (t) => { const f = Math.min(1, Math.max(0, (t - t0) / dur)); const e = 1 - Math.pow(1 - f, 3); el.textContent = txt.replace(raw, fmt(val * e)); if (f < 1) requestAnimationFrame(step); else el.textContent = txt; };
    requestAnimationFrame(step);
  });
}

function openSheet() {
  closeInfo(); $('#peek')?.classList.add('hidden'); $('#sheet').classList.remove('hidden'); $('#backdrop').classList.remove('hidden');
  const b = $('#sheet .sheet-body'); b.scrollTop = 0;
  if (!b.querySelector(':scope > .sheet-done')) { b.insertAdjacentHTML('beforeend', '<button class="btn sheet-done">✕ Close</button>'); b.querySelector(':scope > .sheet-done').onclick = closeSheet; }
}
function closeSheet() { $('#sheet').classList.add('hidden'); $('#backdrop').classList.add('hidden'); }

function setTarget(o) {
  state.target = o; state.found = false; $('#guide').classList.remove('hidden', 'found'); $('#guideIcon').textContent = '🧭';
  if (o.kind === 'sun') toast('☀️ Never look straight at the Sun.', 3500);
  lastTrail = 0;
}

// ---------------------------------------------------------------- search
const CATS = [['all', 'All'], ['planet', 'Planets'], ['star', 'Stars'], ['const', 'Constellations'], ['sat', 'Satellites'], ['dso', 'Deep sky']];
let searchCat = 'all';
function openSearch() {
  const body = $('#sheet .sheet-body');
  body.innerHTML = `<input class="search-input" id="q" placeholder="Search planets, stars, ISS, Orion…" autocomplete="off" autocapitalize="off" spellcheck="false" />
    <div class="chips">${CATS.map(([k, l]) => `<button data-cat="${k}" class="${k === searchCat ? 'on' : ''}">${l}</button>`).join('')}</div>
    <div class="results" id="results"></div>`;
  openSheet();
  const q = body.querySelector('#q');
  q.oninput = () => renderResults(q.value);
  body.querySelectorAll('.chips button').forEach((b) => b.onclick = () => { searchCat = b.dataset.cat; body.querySelectorAll('.chips button').forEach((x) => x.classList.toggle('on', x === b)); renderResults(q.value); });
  renderResults('');
  setTimeout(() => q.focus(), 250);
}

const norm = (s) => (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
function names(o) { return [o.name, o.proper, o.bayer, o.mid, o.desig, o.alt_name, o.rawName, o.longName, o.abbr, o.hip ? 'hip ' + o.hip : '', o.norad ? String(o.norad) : ''].filter(Boolean).map(norm); }
const catOf = (o) => (o.kind === 'sun' || o.kind === 'moon' ? 'planet' : o.kind);

function renderResults(qs) {
  const q = norm(qs.trim()); const el = $('#results'); if (!el) return;
  const inCat = (o) => searchCat === 'all' || catOf(o) === searchCat;
  let groups = [];
  if (!q) {
    const up = (o) => o.alt > 0;
    const solar = ['Moon', ...PLANETS, 'Sun'].map((n) => sky.byId.get(n));
    const highlights = [
      ...solar.filter((o) => up(o) && o.kind !== 'sun' && sky.nakedEye(o).visible),
      ...sats.list.filter((o) => o.famous && up(o)), ...sats.list.filter((o) => o.visible && !o.famous).slice(0, 5),
      ...sky.stars.filter((s) => s.proper && up(s) && s.mag < 1.3 && sky.nakedEye(s).visible).slice(0, 6),
    ].filter(inCat);
    if (highlights.length) groups.push(['Visible right now', highlights]);
    const browse = searchCat === 'all' ? [...solar, ...sats.list.filter((o) => o.famous), ...['M31', 'M42', 'M45', 'M13'].map((id) => sky.byId.get(id))]
      : searchCat === 'planet' ? solar : searchCat === 'star' ? sky.stars.filter((s) => s.proper).slice(0, 60)
      : searchCat === 'const' ? [...sky.constellations].sort((a, b) => a.rank - b.rank || a.name.localeCompare(b.name))
      : searchCat === 'sat' ? [...sats.list].sort((a, b) => (b.famous - a.famous) || (b.alt > 0) - (a.alt > 0) || b.alt - a.alt).slice(0, 80)
      : sky.objects.filter((o) => o.kind === 'dso');
    groups.push([searchCat === 'all' ? 'Popular' : CATS.find((c) => c[0] === searchCat)[1], browse.filter(Boolean)]);
    if (!sats.list.length && (searchCat === 'sat' || searchCat === 'all')) groups.push([sats.status, []]);
  } else {
    const hits = [];
    for (const o of sky.objects) {
      if (!inCat(o)) continue;
      const ns = names(o); let sc = 99;
      for (const n of ns) { if (n === q) sc = Math.min(sc, 0); else if (n.startsWith(q)) sc = Math.min(sc, 1); else if (n.includes(' ' + q) || n.includes('(' + q)) sc = Math.min(sc, 2); else if (q.length > 2 && n.includes(q)) sc = Math.min(sc, 3); }
      if (sc < 99) hits.push([sc, o]);
    }
    const pri = { sun: 0, moon: 0, planet: 0, sat: 1, const: 2, star: 3, dso: 3 };
    hits.sort((a, b) => a[0] - b[0] || pri[a[1].kind] - pri[b[1].kind] || (b[1].famous ? 1 : 0) - (a[1].famous ? 1 : 0) || a[1].mag - b[1].mag);
    groups.push([hits.length ? 'Results' : 'No matches', hits.slice(0, 60).map((h) => h[1])]);
  }
  el.innerHTML = groups.map(([title, list]) => `<h4>${esc(title)}</h4>` + list.map((o) => {
    const up = o.alt > 0;
    const sub = o.kind === 'star' ? `Star · ${conName(o.con)} · mag ${fmtNum(o.mag, 1)}` : o.kind === 'const' ? 'Constellation' : o.kind === 'sat' ? `Satellite · ${o.group}` : o.kind === 'dso' ? `${o.type} · ${o.mid}` : o.kind === 'planet' ? `Planet · mag ${fmtNum(o.mag, 1)}` : o.kind === 'moon' ? 'Moon' : 'Star';
    return `<button class="res" data-id="${esc(o.id)}"><span class="ic">${icon(o)}</span><span class="grow"><div class="nm">${esc(o.kind === 'sat' ? o.longName : o.name)}</div><div class="ds">${esc(sub)}</div></span>${up ? `<span class="up">↑ ${fmtNum(o.alt, 0)}° ${compassPoint(o.az)}</span>` : '<span class="down">below horizon</span>'}</button>`;
  }).join('')).join('');
  el.querySelectorAll('.res').forEach((b) => b.onclick = () => { const o = sky.byId.get(b.dataset.id); if (!o) return; setTarget(o); state.selected = o; closeSheet(); });
}

// ---------------------------------------------------------------- calibration
function calibrationCandidates() {
  const list = [sky.byId.get('Moon'), ...PLANETS.map((n) => sky.byId.get(n)), ...sky.stars.filter((s) => s.proper && s.mag < 1.6)];
  return list.filter((o) => o.alt > 3 && sky.nakedEye(o).visible).sort((a, b) => a.mag - b.mag);
}
function openCalibrate() {
  const cands = calibrationCandidates();
  const body = $('#sheet .sheet-body');
  const src = { absolute: 'Compass (absolute orientation)', ios: 'iOS compass', relative: 'Gyro only, no compass', manual: 'Manual (drag to look)', none: 'Not started' }[attitude.source];
  body.innerHTML = `<div class="set"><div class="card-head"><div class="badge">🎯</div><div><h2>Align the sky</h2><div class="sub">Phone compasses can be off by 5–20°. A quick alignment makes everything line up.</div></div></div>
    ${!locDoubtful() ? '' : '<div class="warnbox"><b>Check your location first.</b> The app only has a rough idea of where you are, so the sky will look rotated and no alignment can fix that. <button class="btn sm primary" id="calLoc">📍 Set location</button></div>'}
    <h3>1 · Pick something you can see</h3>
    <p class="muted">Center the <b>real</b> object in the yellow circle (ignore the label), hold still, then tap Lock.</p>
    <div class="cal-list">${cands.length ? cands.slice(0, 6).map((o) => `<button class="res" data-id="${o.id}"><span class="ic">${icon(o)}</span><span class="grow"><div class="nm">${esc(o.name)}</div><div class="ds">${fmtNum(o.alt, 0)}° up, ${compassWord(o.az)}</div></span><span class="up">Use</span></button>`).join('') : '<p>Nothing bright is up right now. Use the nudge buttons below, or point at a known landmark direction.</p>'}</div>
    <h3>2 · Or nudge by hand</h3>
    <div class="inline"><button class="btn" data-n="-5">◀ 5°</button><button class="btn" data-n="-1">◀ 1°</button><button class="btn" data-n="1">1° ▶</button><button class="btn" data-n="5">5° ▶</button></div>
    <div class="inline" style="margin-top:6px"><button class="btn" data-p="1">▲ 1°</button><button class="btn" data-p="-1">▼ 1°</button></div>
    <h3>Status</h3>
    <p>Sensor: ${src}. Magnetic declination here: ${fmtNum(attitude.declination, 1)}° (corrected automatically). Your alignment: ${fmtNum(attitude.userOffset, 1)}° heading, ${fmtNum(attitude.pitchOffset, 1)}° tilt${attitude.locked ? ', locked (compass ignored until you reset)' : ''}.</p>
    <p>Tip: if things drift, wave your phone in a figure-8 to recalibrate its compass, and keep away from metal and magnets (cases with magnets matter!).</p>
    <button class="btn" id="calReset">Reset alignment</button></div>`;
  openSheet();
  body.querySelectorAll('.cal-list .res').forEach((b) => b.onclick = () => { closeSheet(); startCalibration(sky.byId.get(b.dataset.id)); });
  body.querySelectorAll('[data-n]').forEach((b) => b.onclick = () => { attitude.nudge(+b.dataset.n); toast(`Offset ${fmtNum(attitude.userOffset, 0)}°`, 900); });
  body.querySelectorAll('[data-p]').forEach((b) => b.onclick = () => { attitude.nudgePitch(+b.dataset.p); toast(`Tilt ${fmtNum(attitude.pitchOffset, 0)}°`, 900); });
  body.querySelector('#calLoc')?.addEventListener('click', () => openLocation());
  body.querySelector('#calReset').onclick = () => { attitude.resetCalibration(); toast('Alignment reset'); };
}
function startCalibration(o) {
  if (o.kind === 'sun') { toast('☀️ Please don’t aim at the Sun. Pick the Moon, a planet or a bright star.', 4000); return; }
  if (locDoubtful()) toast('⚠️ Your location is only a rough guess, so the sky can\'t line up everywhere. Set it under 📍 first.', 5000);
  state.calibrating = o; $('#calib').classList.remove('hidden'); $('#calibTitle').textContent = `Align on ${o.name}`;
}
function lockCalibration() {
  const o = state.calibrating; if (!o) return;
  if (attitude.source === 'manual') { attitude.setManual(o.az, o.alt); }
  else {
    const d = attitude.calibrateTo(o.az, o.alt);
    toast(`Locked on ${o.name}! Corrected ${fmtNum(Math.abs(d.dAz), 1)}° ${d.dAz >= 0 ? 'right' : 'left'}, ${fmtNum(Math.abs(d.dAlt), 1)}° ${d.dAlt >= 0 ? 'up' : 'down'}.`, 3500);
  }
  state.calibrating = null; $('#calib').classList.add('hidden'); navigator.vibrate?.(40);
}

// ---------------------------------------------------------------- settings & time
function openSettings() {
  const L = state.layers; const loc = state.loc || { lat: sky.lat, lon: sky.lon };
  const tog = (k, label) => `<label class="toggle"><span>${label}</span><input type="checkbox" data-l="${k}" ${L[k] ? 'checked' : ''}></label>`;
  const body = $('#sheet .sheet-body');
  body.innerHTML = `<div class="set"><div class="card-head"><div class="badge">⚙️</div><div><h2>Settings</h2><div class="sub">SkyLens AR</div></div></div>
    <h3>Show</h3>${tog('constellations', 'Constellation lines')}${tog('constNames', 'Constellation names')}${tog('starNames', 'Star names')}${tog('sats', 'Satellites')}${tog('dso', 'Galaxies & nebulae (3D)')}${tog('ecliptic', 'Ecliptic, the planets’ path (3D)')}${tog('grid', 'Altitude/azimuth grid')}
    <label class="toggle"><span>🧒 Kids mode<br><small class="muted">Kids’ shows first, Star Safari stickers, bigger buttons</small></span><input type="checkbox" id="kidsT" ${state.kids ? 'checked' : ''}></label>
    <label class="toggle"><span>Red night-vision mode</span><input type="checkbox" id="nightT" ${state.night ? 'checked' : ''}></label>
    <h3>Your sky</h3>
    <div class="toggle"><span>Sky darkness</span><select id="dark"><option value="city">City</option><option value="suburban">Suburbs</option><option value="dark">Dark countryside</option></select></div>
    <p>Used to decide what you can actually see with your eyes.</p>
    <h3>Location</h3>
    <p>${state.loc ? locLabel(state.loc) : '⚠️ Not set: using a rough guess, so the sky will be off.'}</p>
    <button class="btn sm" id="openLoc">📍 Change location</button>
    <h3>Camera field of view</h3>
    <input type="range" id="fov" min="40" max="110" step="1" value="${state.fovLong}"><p>Now ${state.fovLong}° (long side). If labels drift apart from real stars toward the screen edges, adjust this until they match. Most main phone cameras are 65–75°.</p>
    <h3>Sound</h3>
    <div class="toggle"><span>🎵 Show music</span><select id="musicVol"><option value="0">Off</option><option value="0.5">Soft</option><option value="1">Normal</option><option value="1.6">Loud</option></select></div>
    <h3>Offline</h3>
    <p id="offTxt">${offlineReady() ? `✅ Ready offline: every show, narration and star map is saved on this device (${new Date(offlineReady().at).toLocaleDateString()}).` : 'Save everything (about 10 MB) so shows and narration work in a dark field with no signal.'}</p>
    <button class="btn" id="offBtn">${offlineReady() ? '🔄 Update offline copy' : '📥 Download for offline'}</button><div class="offbar hidden"><i></i></div>
    <h3>📬 News & new shows</h3>${newsHTML('settings', { kids: state.kids })}
    <h3>Help</h3><button class="btn" id="tourAgain">✨ Take the tour again</button>
    <h3>About</h3>
    <div class="about"><div class="about-brand"><b>SkyLens <span>AR</span></b><small>Version ${__APP_VERSION__}</small></div>
    <dl class="credits">
      <dt>Sun, Moon & planets</dt><dd>astronomy-engine (about 1 arcminute accuracy)</dd>
      <dt>Stars</dt><dd>HYG Database v4.1 (CC BY-SA 4.0), corrected for motion, precession and refraction</dd>
      <dt>Satellites</dt><dd>CelesTrak orbital elements, SGP4</dd>
      <dt>Compass</dt><dd>NOAA World Magnetic Model 2025</dd>
      <dt>Constellation lines</dt><dd>d3-celestial</dd>
      <dt>Planet textures</dt><dd>Solar System Scope (CC BY 4.0); Moon via three.js</dd>
      <dt>Telescope photos</dt><dd>NASA Image and Video Library (credited on each page)</dd>
      <dt>Narration</dt><dd>Studio voice by ElevenLabs</dd>
    </dl></div></div>`;
  openSheet();
  body.querySelector('#dark').value = state.darkness;
  body.querySelectorAll('[data-l]').forEach((c) => c.onchange = () => { L[c.dataset.l] = c.checked; store.set('layers', L); overlay.labels = { stars: L.starNames, constellations: L.constNames }; });
  body.querySelector('#kidsT').onchange = (e) => { state.kids = e.target.checked; store.set('kids', state.kids); app.classList.toggle('kids', state.kids); toast(state.kids ? '🧒 Kids mode on: try the Star Safari in 🌙 Tonight!' : 'Kids mode off', 2500); };
  body.querySelector('#nightT').onchange = (e) => { state.night = e.target.checked; store.set('night', state.night); app.classList.toggle('night', state.night); };
  body.querySelector('#dark').onchange = (e) => { state.darkness = sky.darkness = e.target.value; store.set('darkness', state.darkness); };
  body.querySelector('#openLoc').onclick = () => openLocation();
  body.querySelector('#fov').oninput = (e) => { state.fovLong = +e.target.value; store.set('fovLong', state.fovLong); e.target.nextElementSibling.firstChild.textContent = `Now ${state.fovLong}° (long side). `; };
  body.querySelector('#musicVol').value = String(store.get('musicVol', 1));
  body.querySelector('#musicVol').onchange = (e) => store.set('musicVol', +e.target.value);
  body.querySelector('#offBtn').onclick = async (e) => {
    const btn = e.currentTarget, bar = body.querySelector('.offbar'), txt = body.querySelector('#offTxt');
    btn.disabled = true; bar.classList.remove('hidden');
    try {
      const r = await downloadAll((d, t) => { bar.firstElementChild.style.width = (d / t * 100).toFixed(1) + '%'; txt.textContent = `Downloading… ${d} of ${t} files`; });
      txt.textContent = r.failed ? `Saved ${r.files} files, ${r.failed} failed. Check your connection and try again.` : `✅ Ready offline: ${r.files} files saved. Shows and narration now work with no signal.`;
      btn.textContent = r.failed ? '📥 Try again' : '🔄 Update offline copy';
    } catch (err) { txt.textContent = 'Could not save for offline: ' + err.message; }
    btn.disabled = false;
  };
  body.querySelector('#tourAgain').onclick = () => { closeSheet(); setTimeout(() => tour.start(), 300); };
  bindNews(body, { kids: state.kids, toast });
}

function openTime() {
  const body = $('#sheet .sheet-body');
  const hrs = state.timeOffset / 3600e3;
  body.innerHTML = `<div class="set"><div class="card-head"><div class="badge">🕒</div><div><h2>Time travel</h2><div class="sub">See the sky at any time</div></div></div>
    <input type="range" id="tslider" min="-24" max="24" step="0.1666" value="${clamp(hrs, -24, 24)}">
    <p id="tlabel"></p>
    <div class="inline"><button class="btn" data-h="-1">−1 h</button><button class="btn" data-h="1">+1 h</button><button class="btn" data-h="24">+1 day</button><button class="btn" data-h="168">+1 week</button></div>
    <div class="inline" style="margin-top:10px"><button class="btn ${state.timeSpeed !== 1 ? 'primary' : ''}" id="tlapse">${state.timeSpeed !== 1 ? '⏸ Stop time-lapse' : '⏩ Time-lapse (1 h per 6 s)'}</button><button class="btn primary" id="tnow">Back to now</button></div>
    <p>Pick a date: <input type="datetime-local" id="tdate"></p></div>`;
  openSheet();
  const lbl = () => { body.querySelector('#tlabel').textContent = now().toLocaleString([], { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }); };
  lbl();
  progress.flag('time');
  body.querySelector('#tslider').oninput = (e) => { state.timeOffset = +e.target.value * 3600e3; forceUpdate(); lbl(); };
  body.querySelectorAll('[data-h]').forEach((b) => b.onclick = () => { state.timeOffset += +b.dataset.h * 3600e3; forceUpdate(); lbl(); });
  body.querySelector('#tnow').onclick = () => { state.timeOffset = 0; state.timeSpeed = 1; forceUpdate(); closeSheet(); };
  body.querySelector('#tlapse').onclick = () => { state.timeSpeed = state.timeSpeed === 1 ? 600 : 1; openTime(); };
  body.querySelector('#tdate').onchange = (e) => { const d = new Date(e.target.value); if (!isNaN(d)) { state.timeOffset = d - Date.now(); forceUpdate(); lbl(); } };
}

// ---------------------------------------------------------------- observatory shows
let player = null, showSaved = null;
function getPlayer() {
  if (player) return player;
  player = new ShowPlayer({
    get sky() { return sky; }, get scene() { return scene; }, get overlay() { return overlay; }, get attitude() { return attitude; }, state,
    enter() {
      showSaved = { source: attitude.source, locked: attitude.manualLocked, manual: { ...attitude.manual }, zoom: state.zoom, target: state.target, timeOffset: state.timeOffset, timeSpeed: state.timeSpeed };
      closeInfo(); closeSheet();
      state.showing = true; state.zoom = 1; state.selected = null; state.timeSpeed = 1;
      $('#guide').classList.add('hidden'); app.classList.add('in-show');
      scene.forceNight = true; scene.layers = { ...state.layers, sats: false, grid: false, constellations: true }; scene.dim = 0.35; scene.groundOverride = false;
      forceUpdate();
    },
    exit() {
      const sv = showSaved || {};
      state.showing = false; state.fovOverride = null; app.classList.remove('in-show');
      scene.forceNight = false; scene.layers = state.layers; scene.dim = 0; scene.groundOverride = null;
      state.zoom = sv.zoom ?? 1; state.timeOffset = sv.timeOffset ?? 0; state.timeSpeed = sv.timeSpeed ?? 1;
      attitude.manualLocked = sv.locked ?? false; attitude.source = sv.source ?? 'none';
      if (sv.source === 'manual' && sv.manual) attitude.setManual(sv.manual.az, sv.manual.alt);
      if (sv.target) setTarget(sv.target);
      if (!state.camOn) paintSkyBg();
      forceUpdate();
    },
    setDim: (v) => { scene.dim = v; }, getDim: () => scene.dim || 0,
    setGround: (on) => { scene.groundOverride = on; },
    currentFov: () => cameraFov(), forceUpdate,
    guideTo: (o) => { setTarget(o); state.selected = o; },
    onShowDone: (show) => progress.showDone(show.id),
    onQuiz: (show, score, total) => progress.quiz(show.id, score, total),
    stages: { space: (p, o) => new SpaceStage(p, o), saturn: (p, o) => new SaturnStage(p, o), planet: (p, o) => new PlanetStage(p, o) },
  });
  return player;
}
function playShow(show, chapter = 0) { getPlayer().play(show, chapter); }
// Planet shows get a little textured globe instead of an emoji (there's no emoji for most planets).
const GLOBE = { mercury: 'mercury', moon: 'moon', mars: 'mars', jupiter: 'jupiter', saturn: 'saturn', uranus: 'uranus', neptune: 'neptune', venus: null, sun: null };
function scIcon(s) {
  if (!(s.id in GLOBE)) return `<span class="sc-big">${s.icon}</span>`;
  const t = GLOBE[s.id];
  return `<span class="sc-big sc-globe sc-${s.id}"${t ? ` style="background-image:url(textures/${t}.jpg)"` : ''}>${s.id === 'saturn' ? '<i class="sc-ring"></i>' : ''}</span>`;
}
function openShows() {
  const body = $('#sheet .sheet-body');
  body.innerHTML = `<div class="set"><div class="card-head"><div class="badge">🎬</div><div><h2>Observatory</h2><div class="sub">Narrated, interactive shows on your own sky</div></div></div>
    ${progress.has('first-night') ? '' : `<h3>🌟 Your first night out</h3>${guide.pathHTML(progress.pathSteps())}`}
    <div class="sh-prog">🎬 ${progress.showsDone()} of ${progress.totalShows} shows finished · <button class="linkbtn" id="seeProg">My badges</button></div>
    ${(state.kids ? [...GROUPS].sort((a, b) => (b[0].startsWith('Kids') ? 1 : 0) - (a[0].startsWith('Kids') ? 1 : 0)) : GROUPS).map(([g, list]) => `<h3>${esc(g)}</h3><div class="show-list">${list.map((s) => { const pr = progress.p.shows[s.id] || {}; return `<button class="show-card ${pr.done ? 'watched' : ''}" data-show="${s.id}">${scIcon(s)}<span><h4>${esc(s.title)}</h4><div class="sc-sub">${esc(s.subtitle)}</div><div class="sc-meta">${pr.done ? '✓ Watched · ' : ''}${s.chapters.length} chapters · about ${s.minutes} min${pr.total ? ` · quiz ${'⭐'.repeat(pr.best)}${'☆'.repeat(pr.total - pr.best)}` : ' · quiz'}</div></span><span class="sc-play">▶</span></button>`; }).join('')}</div>`).join('')}
    <p class="soon">Turn your sound on 🔊</p>${state.kids || newsNudgeHidden() ? '' : newsHTML('shows')}</div>`;
  openSheet();
  guide.bindPath(body); bindNews(body, { toast });
  body.querySelector('#seeProg').onclick = () => guide.open('progress');
  body.querySelectorAll('[data-show]').forEach((b) => b.onclick = () => playShow(SHOWS.find((s) => s.id === b.dataset.show)));
}

// ---------------------------------------------------------------- photo
async function shoot() {
  $('#flash').classList.remove('go'); void $('#flash').offsetWidth; $('#flash').classList.add('go');
  try {
    const res = await takePhoto({ video, camOn: state.camOn, scene, overlay, sky, w: W(), h: H(), skyBg: state.skyBg || [[0, '#01020a'], [1, '#0a1233']],
      view: { zoom: state.zoom, altAz: attitude.viewAltAz(), forward: attitude.forward().toArray() } });
    progress.flag('photo');
    if (state.lastPhotoUrl) URL.revokeObjectURL(state.lastPhotoUrl);
    state.lastPhotoUrl = res.url; state.lastPhotoBlob = res.blob;
    $('#photoImg').src = res.url; $('#photoSave').href = res.url;
    $('#photoSave').download = `skylens-${new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-')}.jpg`;
    $('#photoView').classList.remove('hidden');
  } catch (e) { console.error(e); toast('Could not take the photo: ' + e.message); }
}
async function sharePhoto() {
  const file = new File([state.lastPhotoBlob], 'skylens.jpg', { type: 'image/jpeg' });
  if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file], title: 'My sky, labeled by SkyLens AR' }); } catch { /* cancelled */ } }
  else $('#photoSave').click();
}

// ---------------------------------------------------------------- gestures
function bindGestures() {
  const el = $('#hud'); const pts = new Map(); let downAt = null, moved = 0, pinch0 = null;
  el.addEventListener('pointerdown', (e) => { el.setPointerCapture(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (pts.size === 1) { downAt = { x: e.clientX, y: e.clientY, t: performance.now() }; moved = 0; } if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch0 = { d: Math.hypot(a.x - b.x, a.y - b.y), z: state.zoom }; } });
  el.addEventListener('pointermove', (e) => {
    const p = pts.get(e.pointerId); if (!p) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
    if (pts.size === 2 && pinch0) { const [a, b] = [...pts.values()]; setZoom(pinch0.z * Math.hypot(a.x - b.x, a.y - b.y) / pinch0.d); return; }
    if (pts.size === 1 && (attitude.source === 'manual' || !attitude.hasSensors)) {
      const degPerPx = scene.camera.fov / H();
      if (attitude.source !== 'manual') { const v = attitude.viewAltAz(); attitude.manual = { az: v.az, alt: v.alt }; attitude.manualLocked = true; }
      attitude.setManual(attitude.manual.az - dx * degPerPx, attitude.manual.alt + dy * degPerPx);
    }
  });
  const up = (e) => {
    pts.delete(e.pointerId); if (pts.size < 2) pinch0 = null;
    if (pts.size === 0 && downAt && moved < 12 && performance.now() - downAt.t < 600) identify(e.clientX, e.clientY);
    if (pts.size === 0) downAt = null;
  };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', (e) => { pts.delete(e.pointerId); downAt = null; });
  el.addEventListener('wheel', (e) => { e.preventDefault(); setZoom(state.zoom * Math.exp(-e.deltaY * 0.0015)); }, { passive: false });
  window.addEventListener('keydown', (e) => {
    if (!state.started || attitude.source !== 'manual' || e.target.tagName === 'INPUT') return;
    const s = 3; const m = attitude.manual;
    if (e.key === 'ArrowLeft') attitude.setManual(m.az - s, m.alt); if (e.key === 'ArrowRight') attitude.setManual(m.az + s, m.alt);
    if (e.key === 'ArrowUp') attitude.setManual(m.az, m.alt + s); if (e.key === 'ArrowDown') attitude.setManual(m.az, m.alt - s);
  });
}
function setZoom(z) { state.zoom = clamp(z, 1, 10); }

// ---------------------------------------------------------------- sky guide, progress & badges
function timeTravel(d) { state.timeOffset = d.getTime() - Date.now(); state.timeSpeed = 1; forceUpdate(); progress.flag('time'); }
function findNamed(n) { return sky.byId.get(n) || sky.stars.find((s) => s.proper === n) || null; }
// Spots only count with the phone pointed at the real sky, at the real time.
function realSky() { return state.started && !state.showing && attitude.hasSensors && attitude.source !== 'manual' && Math.abs(state.timeOffset) < 30 * 60e3; }
function spotted(o) {
  const con = o.kind === 'const' ? o.abbr : o.con || (o.kind !== 'sat' ? sky.constellationOf(o) : null);
  const r = progress.spot(o, con);
  if (r?.newCon && !$('#badgePop').classList.contains('hidden')) return;
  if (r?.newCon) toast(`✨ New constellation spotted: ${conName(con)} (${progress.consCount()} of 88)`, 3000);
}
// Kids' Star Safari: a scavenger hunt through tonight's sky; each find earns a sticker.
const KID_FACTS = { Moon: 'Twelve astronauts have walked on the Moon!', Venus: 'Venus is the hottest planet, even hotter than Mercury.', Mars: 'Mars is red because its dirt is rusty.', Jupiter: 'Jupiter is so big that 1,300 Earths could fit inside.', Saturn: 'Saturn would float in a giant bathtub!', Mercury: 'Mercury zooms around the Sun in just 88 days.' };
function startSafari(items) { state.safari = new Set(items.map((i) => i.id)); }
function safariFound(o) {
  if (!progress.sticker(o.id)) return;
  const name = o.kind === 'star' && o.proper ? o.proper : o.name;
  celebrate({ icon: { moon: '🌙', planet: '🪐', const: '⭐', dso: '🌌', star: '🌟', sat: '🛰️' }[o.kind] || '⭐', name: `${name} sticker!`, desc: KID_FACTS[o.id] || `You found ${name}. Great spotting!`, kicker: 'Star Safari' });
}
let badgeQueue = [];
function celebrate(b) {
  badgeQueue.push(b); if (badgeQueue.length > 1) return;
  const next = () => {
    const x = badgeQueue[0]; if (!x) return;
    const el = $('#badgePop'); el.querySelector('.bp-k').textContent = x.kicker || 'Badge earned!'; el.querySelector('.bp-i').textContent = x.icon; el.querySelector('.bp-n').textContent = x.name; el.querySelector('.bp-d').textContent = x.desc;
    el.classList.remove('hidden'); chime(); navigator.vibrate?.([30, 40, 30, 40, 80]);
    let done = false; const close = () => { if (done) return; done = true; el.classList.add('hidden'); badgeQueue.shift(); setTimeout(next, 400); };
    el.onclick = close; setTimeout(close, 3600);
  };
  // don't interrupt a show's quiz: wait until it's over
  const go = () => (state.showing ? setTimeout(go, 1500) : next()); setTimeout(go, 600);
}
let chimeCtx = null;
function chime() {
  try {
    const AC = window.AudioContext || window.webkitAudioContext; chimeCtx ||= new AC(); const ctx = chimeCtx, t = ctx.currentTime; ctx.resume?.();
    [72, 76, 79, 84].forEach((n, i) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.value = 440 * 2 ** ((n - 69) / 12);
      g.gain.setValueAtTime(0, t + i * 0.1); g.gain.linearRampToValueAtTime(0.09, t + i * 0.1 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.1 + 1.4);
      o.connect(g).connect(ctx.destination); o.start(t + i * 0.1); o.stop(t + i * 0.1 + 1.5); });
  } catch { /* no audio */ }
}
let peeked = false;
function showPeek() {
  if (peeked || !$('#locWarn').classList.contains('hidden') || state.showing || document.querySelector('#tour') || !$('#sheet').classList.contains('hidden')) return; peeked = true;
  let tn; try { tn = guide.tonightData(); } catch (e) { console.warn(e); return; }
  const top = tn.items.slice(0, 3).map((i) => i.kind === 'sat' ? `${i.title.replace(' flyover', '')} ${i.when}` : i.title.replace(/ (Moon|meteor shower)$/, (m) => m === ' Moon' ? ' Moon' : '')).join(' · ');
  if (!top) return;
  const el = $('#peek'); el.innerHTML = `<span class="pk-ic">${tn.items[0].icon}</span><span class="grow"><b>Tonight</b> ${esc(top)}</span><span class="pk-go">›</span><span class="pk-x" role="button" aria-label="Dismiss">✕</span>`;
  el.querySelector('.pk-x').onclick = (e) => { e.stopPropagation(); el.classList.add('hidden'); };
  el.classList.remove('hidden'); setTimeout(() => el.classList.add('hidden'), 9000);
}
function headsUp(p) {
  const o = sky.byId.get(p.id); if (!o) return;
  $('#huName').textContent = `${o.name} flies over in ${Math.max(1, Math.round((p.t - now()) / 60e3))} min`;
  $('#huHint').textContent = `Look ${['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'][Math.round(p.pass.startAz / 45) % 8]} at ${p.t.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}, up to ${Math.round(p.pass.maxAlt)}° high`;
  $('#headsup').classList.remove('hidden'); chime(); navigator.vibrate?.([80, 60, 80]);
  $('#huFind').onclick = () => { $('#headsup').classList.add('hidden'); setTarget(o); };
  if ('Notification' in window && Notification.permission === 'granted' && document.hidden) navigator.serviceWorker?.ready.then((r) => r.showNotification($('#huName').textContent, { body: $('#huHint').textContent, icon: 'icons/icon-192.png', tag: 'pass' })).catch(() => {});
}

// ---------------------------------------------------------------- misc UI
let toastTimer;
function toast(msg, ms = 2500) { const t = $('#toast'); t.textContent = msg; t.classList.remove('hidden'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.add('hidden'), ms); }

function bindUI() {
  $('#locFix').onclick = () => openLocation();
  $('#locOk').onclick = () => { if (state.loc) { state.loc.confirmed = true; store.set('loc', state.loc); } updateLocWarn(); };
  $('#startBtn').onclick = () => start(true);
  $('#startNoCam').onclick = () => start(false);
  $('#tourBtn').onclick = () => { start(false); setTimeout(() => tour.start(), 650); };
  $('#modeBtn').onclick = () => {
    const next = { off: 'lite', lite: '3d', '3d': 'off' }[state.mode];
    if (next === 'off' && !state.camOn) { setMode('lite'); toast('Sky Map: Lite (Off would leave nothing to see with the camera off)', 2500); return; }
    setMode(next); if (state.started) toast({ off: 'Sky Map off: just the camera. Tap anything to identify it.', lite: 'Sky Map: Lite, simple labels and dots', '3d': 'Sky Map: 3D, full effects' }[next], 1800);
  };
  $('#searchBtn').onclick = openSearch;
  $('#guideBtn').onclick = () => guide.open();
  $('#peek').onclick = () => { $('#peek').classList.add('hidden'); guide.open('tonight'); };
  $('#huClose').onclick = () => $('#headsup').classList.add('hidden');
  $('#settingsBtn').onclick = openSettings;
  $('#showsBtn').onclick = openShows;
  $('#clockBtn').onclick = openTime;
  $('#calibBtn').onclick = openCalibrate;
  $('#shutterBtn').onclick = shoot;
  $('#camBtn').onclick = toggleCamera;
  updateCamBtn();
  $('#sheet .sheet-close').onclick = closeSheet;
  $('#backdrop').onclick = closeSheet;
  $('#event .ev-close').onclick = closeInfo;
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape') { if (state.showing) player.stop(); closeInfo(); closeSheet(); } });
  // swipe down from the top of the info page to close it
  { const sc = $('#event .ev-scroll'); let y0 = null;
    sc.addEventListener('touchstart', (e) => { y0 = sc.scrollTop <= 0 && !e.target.closest('#heroCanvas') ? e.touches[0].clientY : null; }, { passive: true });
    sc.addEventListener('touchmove', (e) => { if (y0 != null && e.touches[0].clientY - y0 > 110) { closeInfo(); y0 = null; } }, { passive: true }); }
  $('#guideClose').onclick = () => { state.target = null; $('#guide').classList.add('hidden'); };
  $('#guideInfo').onclick = () => state.target && showInfo(state.target);
  $('#calibLock').onclick = lockCalibration;
  $('#calibCancel').onclick = () => { state.calibrating = null; $('#calib').classList.add('hidden'); };
  $('#photoClose').onclick = () => $('#photoView').classList.add('hidden');
  $('#photoShare').onclick = sharePhoto;
  bindGestures();
  // swipe the sheet down to close
  let sy = null; const sh = $('#sheet'); const sb = $('#sheet .sheet-body');
  sh.addEventListener('touchstart', (e) => { sy = sb.scrollTop <= 0 ? e.touches[0].clientY : null; }, { passive: true });
  sh.addEventListener('touchmove', (e) => { if (sy != null && e.touches[0].clientY - sy > 90) { closeSheet(); sy = null; } }, { passive: true });
}

if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
boot().catch((e) => { console.error(e); $('#loadMsg').textContent = 'Failed to load: ' + e.message; });

// Debug/testing hook
const tour = new Tour({ open: (k) => (k === 'settings' ? openSettings() : openShows()), closeSheet: () => closeSheet() });
window.__sky = { openLocation, setLocation, startTour: () => tour.start(), get guide() { return guide; }, progress, celebrate, timeTravel, toggleCamera, get sky() { return sky; }, get state() { return state; }, get attitude() { return attitude; }, get sats() { return sats; }, setTarget: (id) => setTarget(sky.byId.get(id)), showInfo: (id) => showInfo(sky.byId.get(id)), identify, shoot, setMode, openSearch, openCalibrate, openSettings, openTime, openShows, playShow: (id, ch) => playShow(SHOWS.find((s) => s.id === id), ch), get player() { return player; } };
