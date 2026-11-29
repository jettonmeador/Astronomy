// Full-screen 3D "stages" used by shows: a real-distance star field (SpaceStage) and a Saturn system (SaturnStage).
import * as THREE from 'three';
import * as SH from '../shaders.js';
import { bvToRGB, kelvinToRGB, clamp, D2R } from '../util.js';

class BaseStage {
  constructor(player) {
    this.player = player;
    const app = document.querySelector('#app'); const show = document.querySelector('#show');
    this.wrap = document.createElement('div'); this.wrap.className = 'stage';
    this.gl = document.createElement('canvas'); this.c2 = document.createElement('canvas');
    this.wrap.append(this.gl, this.c2); app.insertBefore(this.wrap, show);
    this.renderer = new THREE.WebGLRenderer({ canvas: this.gl, antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); this.renderer.setClearColor(0x000000, 0);
    this.scene = new THREE.Scene(); this.camera = new THREE.PerspectiveCamera(50, 1, 0.01, 5000);
    this.ctx = this.c2.getContext('2d'); this.t = 0; this.labelA = 0;
    requestAnimationFrame(() => this.wrap.classList.add('on'));
    this.ready = Promise.resolve();
  }
  size() {
    const w = innerWidth, h = innerHeight, dpr = Math.min(devicePixelRatio || 1, 2);
    if (this.w !== w || this.h !== h) { this.renderer.setSize(w, h, false); this.c2.width = w * dpr; this.c2.height = h * dpr; this.camera.aspect = w / h; this.framedAt = 0; this.viewShift = null; this.camera.updateProjectionMatrix(); this.fitFov?.(); this.w = w; this.h = h; this.dpr = dpr; }
  }
  // Center the 3D action in the open space between the top bar and the caption panel.
  frame() {
    const now = performance.now(); if (now - (this.framedAt || 0) < 400) return; this.framedAt = now;
    const top = document.querySelector('#show .sh-top')?.getBoundingClientRect().bottom || 0;
    const bot = document.querySelector('#show .sh-bottom')?.getBoundingClientRect().top || this.h;
    const d = Math.round(this.h / 2 - (top + bot) / 2);
    if (d !== this.viewShift) { this.viewShift = d; this.camera.setViewOffset(this.w, this.h, 0, d, this.w, this.h); this.camera.updateProjectionMatrix(); }
  }
  proj(v) { const p = v.clone().project(this.camera); if (p.z > 1) return null; return { x: (p.x + 1) / 2 * this.w, y: (1 - p.y) / 2 * this.h }; }
  tick(dt, paused) {
    if (!paused) this.t += dt;
    this.size(); this.frame(); this.update?.(dt, paused);
    this.renderer.render(this.scene, this.camera);
    const c = this.ctx; c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); c.clearRect(0, 0, this.w, this.h);
    this.draw2d?.(c);
  }
  fadeOut() { this.wrap.classList.remove('on'); }
  dispose() {
    this.wrap.classList.remove('on');
    const w = this.wrap, r = this.renderer; setTimeout(() => { r.dispose(); r.forceContextLoss?.(); w.remove(); }, 900);
    this.scene.traverse((o) => { o.geometry?.dispose(); [].concat(o.material || []).forEach((m) => m.dispose()); });
  }
  starfield(n = 1500, r = 1500) {
    const pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const th = Math.random() * 6.283, ph = Math.acos(2 * Math.random() - 1); pos.set([r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph), r * Math.sin(ph) * Math.sin(th)], i * 3); col.set(kelvinToRGB(3500 + Math.random() * 8000).map((x) => x * (0.4 + Math.random() * 0.6)), i * 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    return new THREE.Points(g, new THREE.PointsMaterial({ size: 1.6, sizeAttenuation: false, vertexColors: true, transparent: true, depthWrite: false }));
  }
  label(c, p, text, sub, color = '#fff', a = 1, size = 14) {
    if (!p || a <= 0) return; c.globalAlpha = a; c.font = `700 ${size}px system-ui, sans-serif`; c.textBaseline = 'middle';
    c.font = '600 12px system-ui, sans-serif'; const sw = sub ? c.measureText(sub).width : 0; c.font = `700 ${size}px system-ui, sans-serif`;
    const right = p.x + 12 + Math.max(c.measureText(text).width, sw) > this.w - 6; const x = right ? p.x - 12 : p.x + 12; c.textAlign = right ? 'right' : 'left';
    c.lineWidth = 4; c.strokeStyle = 'rgba(0,0,0,0.85)'; c.lineJoin = 'round'; c.strokeText(text, x, p.y - 8); c.fillStyle = color; c.fillText(text, x, p.y - 8);
    if (sub) { c.font = '600 12px system-ui, sans-serif'; c.strokeText(sub, x, p.y + 8); c.fillStyle = '#ffd166'; c.fillText(sub, x, p.y + 8); }
    c.globalAlpha = 1;
  }
}

// ---------------------------------------------------------------------------------------------
// Stars at their real distances. Starts exactly where the sky view is looking, then swings around.
export class SpaceStage extends BaseStage {
  constructor(player, { stars, segs = [], highlight = [], familyLabel = '' }) {
    super(player);
    const sky = player.host.sky; this.stars = stars;
    this.pts = stars.map((s) => { const e = player.eqjOf(s); return new THREE.Vector3(...e).multiplyScalar(s.ly || 100); });
    const sprite = glowSprite();
    const pos = new Float32Array(stars.length * 3), col = new Float32Array(stars.length * 3);
    stars.forEach((s, i) => { pos.set(this.pts[i].toArray(), i * 3); col.set(bvToRGB(s.bv).slice(0, 3), i * 3); });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    this.points = new THREE.Points(g, new THREE.PointsMaterial({ size: 26, sizeAttenuation: false, map: sprite, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    this.scene.add(this.points);
    const lp = []; for (const [a, b] of segs) { lp.push(...this.pts[stars.indexOf(a)].toArray(), ...this.pts[stars.indexOf(b)].toArray()); }
    const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3));
    this.lines = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: 0x7cffc4, transparent: true, opacity: 0.85 })); this.scene.add(this.lines);
    // sight lines from Earth
    const sl = []; this.pts.forEach((p) => sl.push(0, 0, 0, ...p.toArray()));
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sl, 3));
    this.sight = new THREE.LineSegments(sg, new THREE.LineBasicMaterial({ color: 0x6fd3ff, transparent: true, opacity: 0 })); this.scene.add(this.sight);
    const sun = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0], 3)), new THREE.PointsMaterial({ size: 22, sizeAttenuation: false, map: sprite, color: 0xffe08a, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    this.scene.add(sun); this.scene.add(this.starfield(1200, 3000));
    this.highlight = new Set(highlight); this.familyLabel = familyLabel;
    // camera setup: from Earth toward the centroid, same orientation as the sky view
    this.C = this.pts.reduce((a, p) => a.add(p), new THREE.Vector3()).multiplyScalar(1 / this.pts.length);
    const upE = sky.enuToEQJ([0, 0, 1]); this.up = new THREE.Vector3(...upE);
    const dir = this.C.clone().normalize(); this.up.sub(dir.clone().multiplyScalar(this.up.dot(dir))).normalize();
    this.camera.up.copy(this.up); this.camera.fov = player.view.fov; this.angle = 0; this.dist = 1; this.sightA = 0; this.updateCam();
  }
  updateCam() {
    const rel = new THREE.Vector3().sub(this.C).multiplyScalar(this.dist); // from C toward Earth
    rel.applyAxisAngle(this.up, this.angle * D2R);
    this.camera.position.copy(this.C).add(rel); this.camera.up.copy(this.up); this.camera.lookAt(this.C); this.camera.updateProjectionMatrix();
  }
  orbit(deg, sec, { dist, fov } = {}) {
    const a0 = this.angle, d0 = this.dist, f0 = this.camera.fov;
    return this.player.tween(sec, (f) => { this.angle = a0 + (deg - a0) * f; if (dist) this.dist = d0 + (dist - d0) * f; if (fov) this.camera.fov = f0 + (fov - f0) * f; this.updateCam(); });
  }
  showLabels(on, sec = 0.8) { const a0 = this.labelA; return this.player.tween(sec, (f) => { this.labelA = a0 + ((on ? 1 : 0) - a0) * f; }); }
  showSight(on, sec = 1) { const a0 = this.sightA; return this.player.tween(sec, (f) => { this.sightA = a0 + ((on ? 1 : 0) - a0) * f; this.sight.material.opacity = 0.35 * this.sightA; }); }
  update() { this.points.material.size = 22 + Math.sin(this.t * 2) * 2; }
  draw2d(c) {
    if (this.labelA > 0) {
      // Family members get short names plus one shared distance tag; outsiders get their own distance.
      const fam = this.highlight;
      this.stars.forEach((s, i) => { const out = fam.size && !fam.has(s); this.label(c, this.proj(this.pts[i]), s.proper || s.bayer, out || !fam.size ? `${Math.round(s.ly)} light-years` : '', out ? '#ff9f80' : '#7cffc4', this.labelA, !out && fam.size ? 12 : 14); });
      if (fam.size && this.familyLabel) {
        const ps = this.stars.map((s, i) => (fam.has(s) ? this.proj(this.pts[i]) : null)).filter(Boolean);
        if (ps.length) { const y = Math.max(...ps.map((p) => p.y)) + 34, x = ps.reduce((a, p) => a + p.x, 0) / ps.length;
          c.globalAlpha = this.labelA; c.font = '800 13px system-ui, sans-serif'; c.textAlign = 'center'; c.lineWidth = 4; c.strokeStyle = 'rgba(0,0,0,0.85)';
          const t = this.familyLabel; c.strokeText(t, x, y); c.fillStyle = '#7cffc4'; c.fillText(t, x, y); c.globalAlpha = 1; }
      }
    }
    if (this.sightA > 0) this.label(c, this.proj(new THREE.Vector3()), 'Earth (you)', '', '#ffe08a', this.sightA);
  }
}

// ---------------------------------------------------------------------------------------------
// ---------------------------------------------------------------------------------------------
// A planet (or moon) up close: real textures, flattening, optional rings, moons, labeled surface features,
// Earth for scale, adjustable sunlight (for phases). Chapters drive it with to(), spinTo(), sunTo(), show*().
const TYPE = { Moon: 0, Jupiter: 1, Saturn: 2, Mars: 3, Venus: 4, Mercury: 5, Uranus: 6, Neptune: 7, Sun: 8 };
export const PLANET3D = {
  Saturn: { tex: 'saturn', tint: [0.95, 0.85, 0.6], flat: 0.902, ring: true, spin: 0.08, tilt: 26.7, earth: 9.45,
    moons: [{ name: 'Titan', sub: 'bigger than Mercury', r: 0.11, color: 0xd9a35b, orbit: 7.5, speed: 0.18 }, { name: 'Enceladus', sub: 'icy geysers', r: 0.05, color: 0xffffff, orbit: 3.4, speed: 0.9 }] },
  Jupiter: { tex: 'jupiter', tint: [0.95, 0.8, 0.6], flat: 0.935, spin: 0.1, tilt: 3.1, earth: 11.2,
    // Galilean moons at their true distances (in Jupiter radii); sizes enlarged 3x so they show up
    moons: [{ name: 'Io', sub: 'volcano world', r: 0.077, color: 0xe8d35a, orbit: 5.9, speed: 1 }, { name: 'Europa', sub: 'ocean under ice', r: 0.066, color: 0xe9dcc4, orbit: 9.4, speed: 0.5 },
      { name: 'Ganymede', sub: 'largest moon of all', r: 0.11, color: 0xa89f90, orbit: 15, speed: 0.25 }, { name: 'Callisto', sub: 'most cratered', r: 0.1, color: 0x7d7066, orbit: 26.3, speed: 0.11 }],
    features: [{ name: 'Great Red Spot', sub: 'a storm bigger than Earth', lat: -19, lon: -47 }] },
  Mars: { tex: 'mars', tint: [1, 0.5, 0.3], flat: 0.994, spin: 0.1, tilt: 25.2, earth: 0.532,
    moons: [{ name: 'Phobos', sub: 'spiraling inward', r: 0.04, color: 0x8a7a6a, orbit: 2.76, speed: 1.4 }, { name: 'Deimos', sub: 'tiny and far', r: 0.025, color: 0x9a8a78, orbit: 6.9, speed: 0.35 }],
    features: [{ name: 'Olympus Mons', sub: 'tallest volcano known', lat: 18.6, lon: -134 }, { name: 'Valles Marineris', sub: 'canyon 4,000 km long', lat: -10, lon: -70 },
      { name: 'North polar cap', sub: 'water ice', lat: 85, lon: 0 }] },
  Moon: { tex: 'moon', tint: [0.9, 0.9, 0.9], flat: 1, spin: 0, tilt: 0, earth: 0.273, moons: [],
    features: [{ name: 'Sea of Tranquility', sub: 'Apollo 11 landed here', lat: 8.5, lon: 31.4 }, { name: 'Sea of Rains', sub: 'Mare Imbrium', lat: 32.8, lon: -15.6 },
      { name: 'Ocean of Storms', sub: 'largest dark plain', lat: 18.4, lon: -57.4 }, { name: 'Tycho', sub: 'young crater, bright rays', lat: -43.3, lon: -11.2 },
      { name: 'Copernicus', sub: '93 km crater', lat: 9.6, lon: -20.1 }, { name: 'Sea of Crises', sub: 'Mare Crisium', lat: 17, lon: 59.1 }] },
  // Venus has no usable map: its procedural cloud deck spins backwards, slowly.
  Venus: { tex: null, tint: [1, 0.9, 0.65], flat: 1, spin: 0.03, tilt: 177.4, earth: 0.949, moons: [] },
  Mercury: { tex: 'mercury', tint: [0.7, 0.68, 0.66], flat: 1, spin: 0.04, tilt: 0, earth: 0.383, moons: [],
    features: [{ name: 'Caloris Basin', sub: '1,500 km impact scar', lat: 31.5, lon: 162.7 }] },
  Uranus: { tex: 'uranus', tint: [0.6, 0.9, 0.95], flat: 0.977, spin: 0.12, tilt: 97.8, earth: 4.01, thinRings: [1.64, 1.75, 1.84, 2.0],
    moons: [{ name: 'Miranda', sub: 'patchwork moon', r: 0.04, color: 0xbdbdbd, orbit: 5.1, speed: 1 }, { name: 'Ariel', sub: 'brightest', r: 0.07, color: 0xcfcac2, orbit: 7.5, speed: 0.55 },
      { name: 'Umbriel', sub: 'darkest', r: 0.07, color: 0x7d7a76, orbit: 10.4, speed: 0.33 }, { name: 'Titania', sub: 'largest', r: 0.09, color: 0xb5aba0, orbit: 17.1, speed: 0.16 },
      { name: 'Oberon', sub: 'outermost big moon', r: 0.09, color: 0xa39689, orbit: 22.8, speed: 0.1 }] },
  Neptune: { tex: 'neptune', tint: [0.3, 0.5, 1], flat: 0.983, spin: 0.12, tilt: 28.3, earth: 3.88,
    moons: [{ name: 'Triton', sub: 'orbits backwards', r: 0.1, color: 0xd9c6c0, orbit: 14.3, speed: -0.3 }] },
  Sun: { tex: null, tint: [1, 0.7, 0.3], flat: 1, spin: 0.02, tilt: 7.25, earth: 109, moons: [], glow: true,
    features: [{ name: 'Sunspots', sub: 'cooler, darker patches', lat: 15, lon: 20 }, { name: 'Sunspot group', sub: 'each spot bigger than Earth', lat: -12, lon: -30 }] },
};
const earthMat = (L) => new THREE.ShaderMaterial({ vertexShader: SH.planetVert, uniforms: { uSun: { value: L } },
  fragmentShader: `uniform vec3 uSun; varying vec3 vObjN; varying vec3 vN; varying vec3 vView; ${SH.NOISE}
    void main(){ float land = smoothstep(0.5,0.56,fbm(vObjN*3.0)); float cl = smoothstep(0.55,0.75,fbm(vObjN*6.0+3.0));
      vec3 c = mix(vec3(0.05,0.18,0.5), vec3(0.2,0.42,0.18), land); c = mix(c, vec3(1.0), cl*0.8);
      float d = max(dot(normalize(vN), normalize(uSun)), 0.0); float rim = pow(1.0-max(dot(normalize(vN), vView),0.0), 2.5);
      gl_FragColor = vec4(c*(0.08+d) + vec3(0.3,0.55,1.0)*rim*0.6, 1.0); }` });

export class PlanetStage extends BaseStage {
  constructor(player, opts = {}) {
    super(player);
    const name = opts.planet || 'Saturn'; const cfg = this.cfg = PLANET3D[name]; this.name3d = name;
    this.scene.add(this.starfield());
    this.L = new THREE.Vector3(0.75, 0.3, 1).normalize(); // sunlight from over the viewer's shoulder
    const mat = this.mat = new THREE.ShaderMaterial({ vertexShader: SH.planetVert, fragmentShader: SH.planetFrag,
      uniforms: { uSun: { value: this.L }, uType: { value: TYPE[name] ?? 0 }, uMap: { value: null }, uHasMap: { value: 0 }, uTime: { value: 0 }, uTint: { value: new THREE.Vector3(...cfg.tint) } } });
    this.ready = !cfg.tex ? Promise.resolve() : new Promise((res) => new THREE.TextureLoader().load(`textures/${cfg.tex}.jpg`, (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; mat.uniforms.uMap.value = t; mat.uniforms.uHasMap.value = 1; res(); }, undefined, () => res()));
    this.tiltG = new THREE.Group(); this.scene.add(this.tiltG);
    this.spinG = new THREE.Group(); this.tiltG.add(this.spinG);
    this.planet = new THREE.Mesh(new THREE.SphereGeometry(1, 128, 96), mat); this.planet.scale.set(1, cfg.flat, 1); this.spinG.add(this.planet);
    if (cfg.ring) {
      const rg = new THREE.RingGeometry(1.24, 2.27, 256, 1); const pos = rg.attributes.position, uv = rg.attributes.uv;
      for (let i = 0; i < pos.count; i++) uv.setXY(i, (Math.hypot(pos.getX(i), pos.getY(i)) - 1.24) / 1.03, 0);
      this.ringMat = new THREE.ShaderMaterial({ vertexShader: SH.ringVert, fragmentShader: SH.ringFrag, transparent: true, side: THREE.DoubleSide, depthWrite: false,
        uniforms: { uSun: { value: this.L }, uPlanetPos: { value: new THREE.Vector3() }, uPlanetR: { value: 1 } } });
      this.ring = new THREE.Mesh(rg, this.ringMat); this.ring.rotation.x = -Math.PI / 2; this.tiltG.add(this.ring);
    }
    if (cfg.thinRings) for (const r of cfg.thinRings) {
      const pts = []; for (let k = 0; k <= 160; k++) { const a = k / 160 * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r)); }
      this.tiltG.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x9fb8c8, transparent: true, opacity: r === 2 ? 0.45 : 0.22 })));
    }
    if (cfg.glow) { const g = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowSprite(), color: 0xffb347, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.9 })); g.scale.setScalar(4.6); g.renderOrder = -1; this.scene.add(g); }
    this.orbits = (cfg.moons || []).map((m) => { const pts = []; for (let k = 0; k <= 128; k++) { const a = k / 128 * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(a) * m.orbit, 0, Math.sin(a) * m.orbit)); }
      const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0xffe7b0, transparent: true, opacity: 0, depthWrite: false })); l.visible = false; this.tiltG.add(l); return l; });
    this.moons = (cfg.moons || []).map((m) => { const o = new THREE.Mesh(new THREE.SphereGeometry(m.r, 32, 24), new THREE.MeshBasicMaterial({ color: m.color })); o.userData = { ...m, phase: Math.random() * 6.28 }; o.visible = false; this.tiltG.add(o); return o; });
    this.earth = new THREE.Mesh(new THREE.SphereGeometry(1 / cfg.earth, 48, 32), earthMat(this.L)); this.earth.visible = false; this.scene.add(this.earth);
    this.camDist = 400; this.camEl = 14; this.camAz = 0; this.tilt = cfg.tilt; this.autoSpin = true;
    this.featA = 0; this.featOn = new Set(); this.moonLabels = 0; this.earthLabel = 0; this.ringLabels = 0;
    this.spinG.rotation.y = opts.faceLon != null ? this.lonRot(opts.faceLon) : 0;
    this.applyTilt(); this.placeCam(); this.enableDrag(); this.reset(opts);
  }
  reset(opts = {}) {
    // Known state at the start of a chapter (so chapters can be skipped to directly).
    this.ringLabels = this.moonLabels = this.earthLabel = this.featA = 0; this.earth.visible = false; this.moons.forEach((m) => { m.visible = false; }); this.dragOn = false;
    const i = opts.instant; if (i) { if (i.dist != null) this.camDist = i.dist; if (i.el != null) this.camEl = i.el; this.camAz = i.az ?? 0; this.tilt = i.tilt ?? this.cfg.tilt; this.lookX = 0; this.applyTilt(); this.placeCam(); }
    if (opts.sun) this.L.set(...opts.sun).normalize(); else if (i) this.L.set(0.75, 0.3, 1).normalize();
    this.sunDeg = Math.atan2(this.L.x, this.L.z) / D2R;
    if (i?.faceLon != null) { this.autoSpin = false; this.spinG.rotation.y = this.lonRot(i.faceLon); }
  }
  applyTilt() { this.tiltG.rotation.x = this.tilt * D2R; }
  placeCam() {
    const el = this.camEl * D2R, az = this.camAz * D2R;
    this.camera.position.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).multiplyScalar(this.camDist);
    this.camera.up.set(0, 1, 0); const lx = this.lookX || 0; this.camera.lookAt(lx * Math.cos(az), 0, -lx * Math.sin(az)); this.fitFov();
  }
  fitFov() {
    // Keep at least ~38° across the narrow side so rings and moons fit on a portrait phone.
    const asp = this.camera.aspect || innerWidth / innerHeight;
    this.camera.fov = clamp(2 * Math.atan(Math.tan(19 * D2R) / Math.min(1, asp)) / D2R, 34, 70); this.camera.updateProjectionMatrix();
  }
  // Spin angle that turns surface longitude `lon` toward the camera.
  lonRot(lon) { const az = this.camAz * D2R; return Math.atan2(-Math.cos(az), Math.sin(az)) - lon * D2R; }
  spinTo(lon, sec = 3) { this.autoSpin = false; const a0 = this.spinG.rotation.y; let d = (this.lonRot(lon) - a0) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return this.player.tween(sec, (f) => { this.spinG.rotation.y = a0 + d * f; }); }
  // Swing the sunlight around the planet (degrees from "behind the viewer"); used for Moon phases.
  sunTo(deg, sec = 3, elev = 0.15) { const a0 = this.sunDeg ?? 0; return this.player.tween(sec, (f) => { this.sunDeg = a0 + (deg - a0) * f; const a = this.sunDeg * D2R; this.L.set(Math.sin(a), elev, Math.cos(a)).normalize(); }); }
  to({ dist, el, az, tilt, lookX }, sec) {
    const s = { d: this.camDist, e: this.camEl, a: this.camAz, t: this.tilt, x: this.lookX || 0 };
    return this.player.tween(sec, (f) => {
      if (dist != null) this.camDist = s.d * Math.pow(dist / s.d, f); // log zoom feels natural
      if (el != null) this.camEl = s.e + (el - s.e) * f; if (az != null) this.camAz = s.a + (az - s.a) * f;
      if (tilt != null) { this.tilt = s.t + (tilt - s.t) * f; this.applyTilt(); }
      if (lookX != null) this.lookX = s.x + (lookX - s.x) * f;
      this.placeCam();
    });
  }
  fadeVal(key, v, sec) { const a = this[key]; return this.player.tween(sec, (f) => { this[key] = a + (v - a) * f; }); }
  showEarth(on, sec = 1.5, x) { this.earth.visible = true; const d = x ?? (this.cfg.ring ? 2.9 : 1.6 + 1 / this.cfg.earth), az = this.camAz * D2R; this.earth.position.set(d * Math.cos(az), 0, -d * Math.sin(az)); return this.fadeVal('earthLabel', on ? 1 : 0, sec).then(() => { this.earth.visible = on; }); }
  showMoons(on, sec = 1) { this.moons.forEach((m) => { m.visible = on; }); return this.fadeVal('moonLabels', on ? 1 : 0, sec); }
  showFeatures(names, sec = 1) { if (names) this.featOn = new Set(names); return this.fadeVal('featA', names && names.length ? 1 : 0, sec); }
  enableDrag() {
    const el = document.querySelector('#show'); let last = null;
    this.onDown = (e) => { if (!this.dragOn || e.target.closest('.sh-bottom,.sh-top,.sh-prompt,.sh-quiz')) return; last = { x: e.clientX, y: e.clientY }; };
    this.onMove = (e) => { if (!last) return; if (this.cfg.ring) { this.camAz -= (e.clientX - last.x) * 0.4; this.tilt = clamp(this.tilt + (e.clientY - last.y) * 0.25, -30, 30); this.applyTilt(); this.placeCam(); } else { this.autoSpin = false; this.spinG.rotation.y += (e.clientX - last.x) * 0.008; this.camEl = clamp(this.camEl + (e.clientY - last.y) * 0.25, -70, 70); this.placeCam(); } last = { x: e.clientX, y: e.clientY }; };
    this.onUp = () => { last = null; };
    el.addEventListener('pointerdown', this.onDown); el.addEventListener('pointermove', this.onMove); el.addEventListener('pointerup', this.onUp);
  }
  update(dt, paused) {
    if (!paused && this.autoSpin) this.spinG.rotation.y += dt * this.cfg.spin;
    if (!paused) this.mat.uniforms.uTime.value += dt;
    for (const o of this.orbits) { o.material.opacity = 0.22 * this.moonLabels; o.visible = this.moonLabels > 0.01; }
    for (const m of this.moons) { if (!paused) m.userData.phase += dt * m.userData.speed * 0.4; const a = m.userData.phase, r = m.userData.orbit; m.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); }
  }
  // Surface point (lat/lon on the texture) in world space, and whether it faces the camera.
  surf(lat, lon, h = 1.0) {
    const la = lat * D2R, lo = lon * D2R; this.spinG.updateMatrixWorld();
    const v = new THREE.Vector3(Math.cos(la) * Math.cos(lo), Math.sin(la) * this.cfg.flat, -Math.cos(la) * Math.sin(lo)).multiplyScalar(h).applyMatrix4(this.spinG.matrixWorld);
    const n = v.clone().normalize(); const toCam = this.camera.position.clone().sub(v).normalize();
    return { v, facing: n.dot(toCam) };
  }
  draw2d(c) {
    if (this.featA > 0 && this.cfg.features) {
      for (const f of this.cfg.features) {
        if (!this.featOn.has(f.name)) continue;
        const s = this.surf(f.lat, f.lon); if (s.facing < 0.15) continue; const p = this.proj(s.v); if (!p) continue;
        const a = this.featA * clamp((s.facing - 0.15) / 0.25, 0, 1);
        c.save(); c.globalAlpha = a; c.strokeStyle = '#ffd166'; c.lineWidth = 2.5; c.shadowColor = '#ffd166'; c.shadowBlur = 12;
        c.beginPath(); c.arc(p.x, p.y, 13 + Math.sin(this.t * 3) * 1.5, 0, 7); c.stroke(); c.restore();
        this.label(c, { x: p.x + 6, y: p.y - 6 }, f.name, f.sub, '#ffd166', a);
      }
    }
    if (this.moonLabels > 0) for (const m of this.moons) this.label(c, this.proj(m.getWorldPosition(new THREE.Vector3())), m.userData.name, m.userData.sub, '#ffe7b0', this.moonLabels, 13);
    if (this.earthLabel > 0.05 && this.earth.visible && this.cfg.earth > 50) { const p = this.proj(this.earth.position); if (p) { c.save(); c.globalAlpha = this.earthLabel; c.strokeStyle = '#6fd3ff'; c.lineWidth = 1.5; c.beginPath(); c.arc(p.x, p.y, 7, 0, 7); c.stroke(); c.restore(); } }
    if (this.earthLabel > 0.05 && this.earth.visible) this.label(c, this.proj(this.earth.position), 'Earth', 'to scale', '#6fd3ff', this.earthLabel);
  }
  dispose() {
    const el = document.querySelector('#show'); el.removeEventListener('pointerdown', this.onDown); el.removeEventListener('pointermove', this.onMove); el.removeEventListener('pointerup', this.onUp);
    super.dispose();
  }
}

// Saturn adds ring labels, Cassini's Grand Finale and the polar hexagon.
export class SaturnStage extends PlanetStage {
  constructor(player, opts = {}) {
    super(player, { ...opts, planet: 'Saturn' });
    const hx = []; for (let k = 0; k <= 6; k++) { const a = k / 6 * Math.PI * 2, la = 78 * D2R; hx.push(new THREE.Vector3(Math.cos(la) * Math.cos(a), Math.sin(la) * 0.902, Math.cos(la) * Math.sin(a)).multiplyScalar(1.004)); }
    this.hexPts = hx; this.hexA = 0;
    this.probe = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowSprite(), color: 0xfff2c0, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); this.probe.scale.setScalar(0.12); this.probe.visible = false; this.scene.add(this.probe);
    this.trail = []; this.trailLine = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0xfff2c0, transparent: true, opacity: 0.6 })); this.scene.add(this.trailLine);
  }
  reset(opts = {}) {
    super.reset(opts);
    this.hexA = 0; if (this.probe) { this.probe.visible = false; this.trail = []; this.trailLine.geometry.setFromPoints([]); }
  }
  showHex(on, sec = 1) { const a0 = this.hexA; return this.player.tween(sec, (f) => { this.hexA = a0 + ((on ? 1 : 0) - a0) * f; }); }
  async cassini(sec = 9) {
    this.probe.visible = true; this.trail = [];
    await this.player.tween(sec, (f) => {
      // tight orbits threading the gap between the cloud tops and the inner ring, then the final plunge
      const n = 3.2; const a = f * n * Math.PI * 2; const r = f < 0.85 ? 1.13 + 0.9 * Math.abs(Math.cos(a * 0.5)) : 1.13 * (1 - (f - 0.85) / 0.15) + 0.0;
      const p = new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r * 0.25 + (f < 0.85 ? 0 : 0.3 * (f - 0.85) / 0.15), Math.sin(a) * r * 0.97);
      p.applyEuler(this.tiltG.rotation); this.probe.position.copy(p);
      this.trail.push(p.clone()); if (this.trail.length > 160) this.trail.shift();
      this.trailLine.geometry.setFromPoints(this.trail);
      this.probe.visible = f < 0.995;
    }, (t) => t);
  }
  draw2d(c) {
    super.draw2d(c);
    if (this.hexA > 0) {
      // The polar hexagon, drawn as a glowing outline that turns with the planet.
      this.spinG.updateMatrixWorld();
      const pts = this.hexPts.map((v) => this.proj(v.clone().applyMatrix4(this.spinG.matrixWorld)));
      if (pts.every(Boolean)) {
        c.save(); c.globalAlpha = this.hexA; c.strokeStyle = '#7cffc4'; c.lineWidth = 3; c.lineJoin = 'round'; c.shadowColor = '#7cffc4'; c.shadowBlur = 14;
        c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y))); c.closePath(); c.stroke();
        c.globalAlpha = this.hexA * 0.15; c.fillStyle = '#7cffc4'; c.fill(); c.restore();
      }
    }
    if (this.ringLabels > 0) {
      const at = (r) => this.proj(new THREE.Vector3(r, 0, 0).applyEuler(this.tiltG.rotation));
      [['C ring', 1.4], ['B ring', 1.75], ['Cassini Division', 1.985], ['A ring', 2.15]].forEach(([n, r], i) => {
        const p = at(r); if (!p) return; c.globalAlpha = this.ringLabels; c.strokeStyle = '#7cffc4'; c.lineWidth = 1.5;
        const ty = p.y - 40 - i * 26; c.beginPath(); c.arc(p.x, p.y, 2.5, 0, 7); c.moveTo(p.x, p.y); c.lineTo(p.x, ty); c.stroke();
        c.font = '700 13px system-ui, sans-serif'; const tw = c.measureText(n).width; const tx = clamp(p.x, tw / 2 + 6, this.w - tw / 2 - 6);
        c.textAlign = 'center'; c.lineWidth = 4; c.strokeStyle = 'rgba(0,0,0,0.85)'; c.strokeText(n, tx, ty - 8); c.fillStyle = '#7cffc4'; c.fillText(n, tx, ty - 8); c.globalAlpha = 1;
      });
    }
    if (this.probe?.visible) this.label(c, this.proj(this.probe.position), 'Cassini', '', '#fff2c0', 1);
  }
}

function glowSprite() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.18, 'rgba(255,255,255,0.85)'); g.addColorStop(0.45, 'rgba(255,255,255,0.18)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
