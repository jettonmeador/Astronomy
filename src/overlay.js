// 2D overlay: labels, compass points, lightweight markers, search guidance arrow.
import * as THREE from 'three';
import { altAzToENU, R2D, D2R } from './util.js';
import { BODY_COLOR } from './astro.js';

const v3 = new THREE.Vector3();

export class Overlay {
  constructor(canvas, sky) { this.canvas = canvas; this.ctx = canvas.getContext('2d'); this.sky = sky; this.t = 0; this.labels = { stars: true, constellations: true }; }

  resize(w, h, dpr) { if (this.w === w && this.h === h && this.dpr === dpr) return; this.w = w; this.h = h; this.dpr = dpr; this.canvas.width = w * dpr; this.canvas.height = h * dpr; }

  project(camera, dir, w = this.w, h = this.h) {
    v3.set(dir[0], dir[1], dir[2]).multiplyScalar(100).applyMatrix4(camera.matrixWorldInverse);
    const behind = v3.z > 0;
    v3.applyMatrix4(camera.projectionMatrix);
    return { x: (v3.x + 1) / 2 * w, y: (1 - v3.y) / 2 * h, behind, on: !behind && Math.abs(v3.x) <= 1 && Math.abs(v3.y) <= 1 };
  }

  // Which objects get a label at this zoom
  labelSet(mode, camera) {
    const s = this.sky, fov = camera.fov, out = [];
    const starLim = fov > 50 ? 1.6 : fov > 30 ? 2.5 : fov > 15 ? 3.5 : 4.5;
    for (const o of s.objects) {
      if (o.kind === 'star') { if (!this.labels.stars || !o.proper || o.mag > starLim) continue; }
      else if (o.kind === 'const') { if (!this.labels.constellations || mode === 'off') continue; }
      else if (o.kind === 'dso') { if (mode !== '3d' || (o.mag > (fov > 40 ? 5 : 8)) || !this.layers?.dso) continue; }
      else if (o.kind === 'sat') { if (!this.layers?.sats || !(o.famous || o.isStation || o.visible || o.id === this.selectedId)) continue; }
      out.push(o);
    }
    return out;
  }

  draw(camera, mode, state) {
    const c = this.ctx, w = this.w, h = this.h, dpr = this.dpr; this.t += state.dt || 0.016;
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, w, h);
    this.layers = state.layers; this.selectedId = state.selectedId;
    const placed = [{ x: 0, y: 0, w, h: 58 }, { x: 0, y: h - 110, w, h: 110 }];
    const fits = (x, y, tw, th) => { for (const r of placed) if (x < r.x + r.w && x + tw > r.x && y < r.y + r.h && y + th > r.y) return false; placed.push({ x, y, w: tw, h: th }); return true; };
    c.textBaseline = 'middle';

    if (mode !== 'off') {
      // Compass points on the horizon
      c.font = '600 15px system-ui, sans-serif'; c.textAlign = 'center';
      for (const [lbl, az] of [['N', 0], ['NE', 45], ['E', 90], ['SE', 135], ['S', 180], ['SW', 225], ['W', 270], ['NW', 315]]) {
        const p = this.project(camera, altAzToENU(0, az)); if (!p.on || p.y > h - 120 || p.y < 60) continue;
        const big = lbl.length === 1; c.font = `${big ? 700 : 500} ${big ? 18 : 13}px system-ui, sans-serif`;
        this.text(lbl, p.x, p.y + 14, lbl === 'N' ? '#ff6b6b' : '#7cffc4');
      }
    }

    // Lite mode: draw solar-system bodies as crisp 2D markers
    if (mode === 'lite') {
      for (const name of ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune']) {
        const o = this.sky.byId.get(name); const p = this.project(camera, o.dir); if (!p.on) continue;
        const r = name === 'Sun' ? 10 : name === 'Moon' ? 9 : Math.max(3, 6 - o.mag * 0.8);
        c.beginPath(); c.arc(p.x, p.y, r, 0, Math.PI * 2); c.fillStyle = BODY_COLOR[name]; c.globalAlpha = o.alt < 0 ? 0.45 : 1; c.fill();
        c.lineWidth = 1.5; c.strokeStyle = 'rgba(0,0,0,0.5)'; c.stroke(); c.globalAlpha = 1;
      }
    }

    // Labels (priority: target, bodies, satellites, stars, constellations)
    if (mode !== 'off' && mode !== 'show') {
      const order = { sun: 0, moon: 0, planet: 1, sat: 2, star: 3, dso: 4, const: 5 };
      const list = this.labelSet(mode, camera).sort((a, b) => order[a.kind] - order[b.kind] || a.mag - b.mag);
      for (const o of list) {
        const p = this.project(camera, o.dir); if (!p.on) continue;
        const below = o.alt < 0;
        if (o.kind === 'const') {
          c.font = '500 12px system-ui, sans-serif'; c.textAlign = 'center';
          const txt = o.name.toUpperCase(); const tw = c.measureText(txt).width + 4 * txt.length;
          if (!fits(p.x - tw / 2, p.y - 8, tw, 16)) continue;
          c.save(); c.letterSpacing = '3px'; this.text(txt, p.x, p.y, below ? 'rgba(111,211,255,0.35)' : 'rgba(111,211,255,0.75)'); c.restore();
          continue;
        }
        const isBody = o.kind === 'planet' || o.kind === 'moon' || o.kind === 'sun';
        c.font = `${isBody ? 700 : 500} ${isBody ? 15 : o.kind === 'sat' ? 12 : 13}px system-ui, sans-serif`; c.textAlign = 'left';
        const off = isBody ? (mode === '3d' ? 22 : 13) : o.kind === 'sat' ? 9 : 7;
        const name = o.name;
        const tw = c.measureText(name).width;
        if (!fits(p.x + off, p.y - 9, tw + 4, 18)) continue;
        const col = o.kind === 'sat' ? (o.visible ? '#ffe98a' : '#8fe3ff') : isBody ? (BODY_COLOR[o.name] || '#fff') : o.kind === 'dso' ? '#ffc7ee' : '#e8f0ff';
        c.globalAlpha = below ? 0.5 : 1; this.text(name, p.x + off, p.y, col); c.globalAlpha = 1;
      }
    }

    // During shows, still name the Moon and planets so bright unlabeled dots don't puzzle anyone.
    if (mode === 'show') {
      c.font = '600 13px system-ui, sans-serif'; c.textAlign = 'left';
      for (const name of ['Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune']) {
        const o = this.sky.byId.get(name); const p = this.project(camera, o.dir); if (!p.on) continue;
        c.globalAlpha = 0.75; this.text(name, p.x + 16, p.y, BODY_COLOR[name] || '#fff'); c.globalAlpha = 1;
      }
    }

    // Selected object ring
    if (state.selected) this.drawSelected(camera, state.selected);
    if (state.target) this.drawGuide(camera, state.target, state);
    if (state.calibrating) this.drawCrosshair(true);
  }

  text(s, x, y, color) {
    const c = this.ctx; c.lineWidth = 3.5; c.strokeStyle = 'rgba(0,0,0,0.75)'; c.lineJoin = 'round'; c.strokeText(s, x, y); c.fillStyle = color; c.fillText(s, x, y);
  }

  drawSelected(camera, o) {
    const p = this.project(camera, o.dir); if (!p.on) return;
    const c = this.ctx; const r = 22 + Math.sin(this.t * 4) * 3;
    c.strokeStyle = '#7cffc4'; c.lineWidth = 2; c.beginPath(); c.arc(p.x, p.y, r, 0, Math.PI * 2); c.stroke();
  }

  drawCrosshair(active) {
    const c = this.ctx, x = this.w / 2, y = this.h / 2;
    c.strokeStyle = active ? '#ffd166' : 'rgba(255,255,255,0.6)'; c.lineWidth = 2;
    c.beginPath(); c.arc(x, y, 26, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.moveTo(x - 40, y); c.lineTo(x - 12, y); c.moveTo(x + 12, y); c.lineTo(x + 40, y); c.moveTo(x, y - 40); c.lineTo(x, y - 12); c.moveTo(x, y + 12); c.lineTo(x, y + 40); c.stroke();
  }

  // Arrow at screen edge pointing toward the target, or a pulsing reticle when it is on screen.
  drawGuide(camera, o, state) {
    const c = this.ctx, w = this.w, h = this.h, cx = w / 2, cy = h / 2;
    const p = this.project(camera, o.dir);
    const margin = 56;
    const inside = p.on && p.x > margin && p.x < w - margin && p.y > margin + 60 && p.y < h - margin - 120;
    if (inside) {
      const pulse = (this.t * 1.5) % 1;
      c.strokeStyle = `rgba(255,209,102,${1 - pulse})`; c.lineWidth = 3; c.beginPath(); c.arc(p.x, p.y, 20 + pulse * 40, 0, Math.PI * 2); c.stroke();
      c.strokeStyle = '#ffd166'; c.lineWidth = 2.5;
      const s = 26; // corner brackets
      for (const [dx, dy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { c.beginPath(); c.moveTo(p.x + dx * s, p.y + dy * (s - 10)); c.lineTo(p.x + dx * s, p.y + dy * s); c.lineTo(p.x + dx * (s - 10), p.y + dy * s); c.stroke(); }
      return;
    }
    // Direction in camera space
    v3.set(...o.dir).applyMatrix4(camera.matrixWorldInverse);
    let ang = Math.atan2(-v3.y, v3.x); // screen-space angle (y down)
    const dx = Math.cos(ang), dy = Math.sin(ang);
    const hw = w / 2 - margin, hh = h / 2 - margin - 70;
    const t = Math.min(Math.abs(hw / (dx || 1e-6)), Math.abs(hh / (dy || 1e-6)));
    const ax = cx + dx * t, ay = cy + dy * t + 10;
    const bob = Math.sin(this.t * 6) * 6;
    c.save(); c.translate(ax + dx * bob, ay + dy * bob); c.rotate(ang);
    c.shadowColor = 'rgba(255,209,102,0.9)'; c.shadowBlur = 18;
    c.fillStyle = '#ffd166'; c.beginPath(); c.moveTo(28, 0); c.lineTo(-14, -20); c.lineTo(-6, 0); c.lineTo(-14, 20); c.closePath(); c.fill();
    c.restore();
  }
}
