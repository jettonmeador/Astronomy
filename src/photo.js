// Annotated photo: camera frame + 3D sky render + labels/callouts for objects in the frame.
import { fmtNum, fmtDistanceKm, compassWord, AU_KM } from './util.js';
import { BODY_COLOR } from './astro.js';
import { conName } from './info.js';

export async function takePhoto({ video, camOn, scene, overlay, sky, view, w, h, skyBg }) {
  const k = Math.min(window.devicePixelRatio || 1, 2);
  const W = Math.round(w * k), H = Math.round(h * k);
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const c = cv.getContext('2d');

  // 1) background: camera frame (same crop as on screen) or sky gradient
  if (camOn && video.videoWidth) {
    const vw = video.videoWidth, vh = video.videoHeight;
    const s = Math.max(W / vw, H / vh) * view.zoom;
    c.drawImage(video, (W - vw * s) / 2, (H - vh * s) / 2, vw * s, vh * s);
  } else {
    const g = c.createLinearGradient(0, 0, 0, H); skyBg.forEach(([p, col]) => g.addColorStop(p, col)); c.fillStyle = g; c.fillRect(0, 0, W, H);
  }

  // 2) which objects are in the frame, and which can really be seen (those get highlighted, not drawn over)
  const cam = scene.camera;
  const inFrame = [];
  for (const o of sky.objects) {
    if (o.kind === 'const') continue;
    const p = overlay.project(cam, o.dir, W, H);
    if (!p.on || p.x < 0 || p.y < 0 || p.x > W || p.y > H) continue;
    inFrame.push({ o, p });
  }
  const seen = inFrame.filter(({ o }) => {
    if (o.alt < 0) return false;
    if (o.kind === 'sun' || o.kind === 'moon' || o.kind === 'planet') return sky.nakedEye(o).visible;
    if (o.kind === 'sat') return o.visible;
    if (o.kind === 'star') return o.proper && o.mag < 2.6 && sky.nakedEye(o).visible;
    if (o.kind === 'dso') return o.mag < 4.5 && sky.nakedEye(o).visible;
    return false;
  }).sort((a, b) => a.o.mag - b.o.mag).slice(0, 7);
  const seenIds = new Set(seen.map((x) => x.o.id));

  // 3) 3D layer for everything else
  await scene.texturesReady;
  const prevPR = scene.renderer.getPixelRatio();
  scene.renderer.setPixelRatio(k); scene.renderer.setSize(w, h, false);
  scene.render(0, { heavy: true, photo: true, hideBodies: new Set(seen.map((x) => x.o.name)) });
  c.drawImage(scene.renderer.domElement, 0, 0, W, H);
  scene.renderer.setPixelRatio(prevPR); scene.renderer.setSize(w, h, false);

  // 4) labels for other objects (3D ones)
  c.textBaseline = 'middle';
  const otherLabels = inFrame.filter(({ o }) => !seenIds.has(o.id) && (o.kind === 'planet' || o.kind === 'moon' || o.kind === 'sun' || (o.kind === 'star' && o.proper && o.mag < 2) || (o.kind === 'sat' && o.famous)));
  for (const { o, p } of otherLabels) {
    c.font = `600 ${13 * k}px system-ui, sans-serif`;
    outlined(c, o.name, p.x + 18 * k, p.y, BODY_COLOR[o.name] || '#cfe0ff', k);
  }

  // 5) callouts for objects you can actually see in the photo
  const placed = [];
  for (const { o, p } of seen) {
    const col = o.kind === 'sat' ? '#ffe98a' : BODY_COLOR[o.name] || '#7cffc4';
    // highlight ring
    c.strokeStyle = col; c.lineWidth = 2.5 * k; c.shadowColor = col; c.shadowBlur = 12 * k;
    const r = (o.kind === 'moon' || o.kind === 'sun') ? Math.max(26 * k, o.angDiam / cam.fov * H * 0.7) : 18 * k;
    c.beginPath(); c.arc(p.x, p.y, r, 0, Math.PI * 2); c.stroke(); c.shadowBlur = 0;
    // callout box
    const lines = calloutLines(o, sky);
    c.font = `700 ${15 * k}px system-ui, sans-serif`; const tw1 = c.measureText(lines[0]).width;
    c.font = `500 ${12 * k}px system-ui, sans-serif`; const tw2 = Math.max(...lines.slice(1).map((l) => c.measureText(l).width));
    const bw = Math.max(tw1, tw2) + 22 * k, bh = (22 + 17 * (lines.length - 1)) * k + 10 * k;
    let bx = p.x + r + 24 * k, by = p.y - bh - 10 * k;
    if (bx + bw > W - 10 * k) bx = p.x - r - 24 * k - bw;
    if (by < 70 * k) by = p.y + r + 10 * k;
    bx = Math.max(10 * k, Math.min(bx, W - bw - 10 * k));
    for (let tries = 0; tries < 6 && by + bh < H - 70 * k && placed.some((q) => bx < q.x + q.w && bx + bw > q.x && by < q.y + q.h && by + bh > q.y); tries++) by += bh + 8 * k;
    placed.push({ x: bx, y: by, w: bw, h: bh });
    c.strokeStyle = col; c.lineWidth = 1.5 * k; c.beginPath(); c.moveTo(p.x + (bx > p.x ? r : -r) * 0.7, p.y - r * 0.7); c.lineTo(bx > p.x ? bx : bx + bw, by + bh / 2); c.stroke();
    roundRect(c, bx, by, bw, bh, 10 * k); c.fillStyle = 'rgba(8,12,26,0.78)'; c.fill(); c.strokeStyle = col; c.stroke();
    c.fillStyle = col; c.font = `700 ${15 * k}px system-ui, sans-serif`; c.fillText(lines[0], bx + 11 * k, by + 16 * k);
    c.fillStyle = '#e8eefc'; c.font = `500 ${12 * k}px system-ui, sans-serif`;
    lines.slice(1).forEach((l, i) => c.fillText(l, bx + 11 * k, by + (36 + 17 * i) * k));
  }

  // 6) header + footer
  const gTop = c.createLinearGradient(0, 0, 0, 70 * k); gTop.addColorStop(0, 'rgba(0,0,0,0.6)'); gTop.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = gTop; c.fillRect(0, 0, W, 70 * k);
  c.font = `800 ${18 * k}px system-ui, sans-serif`; c.fillStyle = '#7cffc4'; c.textAlign = 'left'; c.fillText('SkyLens AR', 14 * k, 26 * k);
  c.font = `500 ${12 * k}px system-ui, sans-serif`; c.fillStyle = '#e8eefc';
  c.fillText(`${sky.time.toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })} · ${fmtNum(Math.abs(sky.lat), 2)}°${sky.lat >= 0 ? 'N' : 'S'} ${fmtNum(Math.abs(sky.lon), 2)}°${sky.lon >= 0 ? 'E' : 'W'}`, 14 * k, 46 * k);
  const gB = c.createLinearGradient(0, H - 60 * k, 0, H); gB.addColorStop(0, 'rgba(0,0,0,0)'); gB.addColorStop(1, 'rgba(0,0,0,0.65)');
  c.fillStyle = gB; c.fillRect(0, H - 60 * k, W, 60 * k);
  const v = view.altAz;
  c.fillStyle = '#e8eefc';
  const inPhoto = seen.length ? 'In this photo: ' + seen.map((x) => x.o.name).join(', ') : 'Facing ' + compassWord(v.az);
  c.fillText(`${inPhoto}`.slice(0, 90), 14 * k, H - 34 * k);
  c.fillText(`Looking ${compassWord(v.az)} (${fmtNum(v.az, 0)}°), ${fmtNum(v.alt, 0)}° up · constellation: ${conName(sky.constellationAt(view.forward).symbol)}`, 14 * k, H - 16 * k);

  const blob = await new Promise((res) => cv.toBlob(res, 'image/jpeg', 0.92));
  return { blob, url: URL.createObjectURL(blob), names: seen.map((x) => x.o.name) };
}

function calloutLines(o, sky) {
  const l = [o.kind === 'dso' && o.alt_name ? o.alt_name : (o.longName || o.name)];
  if (o.kind === 'planet' || o.kind === 'moon' || o.kind === 'sun') {
    l.push(`${o.kind === 'moon' ? sky.moonInfo().name : o.kind === 'sun' ? 'Our star' : 'Planet'} · ${fmtDistanceKm(o.distAU * AU_KM).replace(/ \(.*\)/, '')}`);
    if (o.kind !== 'sun') l.push(`Magnitude ${fmtNum(o.mag, 1)} · ${fmtNum((o.phase || 0) * 100, 0)}% lit`);
  } else if (o.kind === 'star') {
    l.push(`Star in ${conName(o.con)}${o.ly ? ' · ' + fmtNum(o.ly, 0) + ' light-years' : ''}`);
    l.push(`Magnitude ${fmtNum(o.mag, 1)}${o.spect ? ' · type ' + o.spect.slice(0, 4) : ''}`);
  } else if (o.kind === 'sat') {
    l.push(`Satellite · ${fmtNum(o.heightKm || 0)} km up · ${fmtNum((o.speedKms || 0) * 3600)} km/h`);
  } else if (o.kind === 'dso') {
    l.push(`${o.type} · ${o.mid}`);
  }
  l.push(`${fmtNum(o.alt, 0)}° above the ${compassWord(o.az)} horizon`);
  return l;
}
function outlined(c, s, x, y, col, k) { c.lineJoin = 'round'; c.lineWidth = 3.5 * k; c.strokeStyle = 'rgba(0,0,0,0.75)'; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); }
function roundRect(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
