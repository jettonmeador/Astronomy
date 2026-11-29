// Animated 3D splash: a twinkling starfield, a drifting Milky Way, shooting stars, a constellation
// drawing itself, and a carousel of real textured planets (Saturn with its rings, Jupiter, Mars, the Moon).
import * as THREE from 'three';
import * as SH from './shaders.js';
import { kelvinToRGB } from './util.js';

const D2R = Math.PI / 180;
const PLANETS = [
  { name: 'Saturn', sub: 'Rings of ice, 1.4 billion km away', tex: 'saturn', type: 2, tint: [0.95, 0.85, 0.6], ring: true, tilt: 24, flat: 0.902, size: 0.58 },
  { name: 'Jupiter', sub: 'A storm bigger than Earth', tex: 'jupiter', type: 1, tint: [0.95, 0.8, 0.6], tilt: 3, flat: 0.935, size: 0.86 },
  { name: 'Mars', sub: 'The red planet', tex: 'mars', type: 3, tint: [1, 0.5, 0.3], tilt: 25, flat: 1, size: 0.8 },
  { name: 'The Moon', sub: 'Our companion in space', tex: 'moon', type: 0, tint: [0.9, 0.9, 0.9], tilt: 6, flat: 1, size: 0.8 },
];
const HOLD = 7.5, SWAP = 1.6; // seconds per planet, seconds for the swap

const starVert = /* glsl */`
attribute float aSize; attribute float aPhase; attribute vec3 color; varying vec3 vC; varying float vA; uniform float uTime; uniform float uPR;
void main(){ vC = color; float tw = 0.65 + 0.35*sin(uTime*(1.2+fract(aPhase*7.3)*2.4) + aPhase*40.0); vA = tw;
  vec4 mv = modelViewMatrix*vec4(position,1.0); gl_Position = projectionMatrix*mv; gl_PointSize = aSize*uPR*(0.8+0.4*tw); }`;
const starFrag = /* glsl */`
varying vec3 vC; varying float vA;
void main(){ vec2 d = gl_PointCoord-0.5; float r = length(d); float a = smoothstep(0.5,0.0,r); a = a*a + smoothstep(0.12,0.0,r);
  gl_FragColor = vec4(vC*vA, a*vA); }`;

export class Splash {
  constructor(canvas, caption) {
    this.canvas = canvas; this.caption = caption; this.t = 0; this.idx = 0; this.running = false;
    const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
    r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.setClearColor(0x02030a, 1); r.outputColorSpace = THREE.SRGBColorSpace;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(40, 1, 0.1, 500); this.camera.position.set(0, 0, 6);
    this.buildStars(); this.buildMilkyWay(); this.buildConstellation(); this.buildMeteors(); this.buildPlanet();
    this.onResize = () => this.resize(); addEventListener('resize', this.onResize); this.resize();
    this.onMove = (e) => { const p = e.touches ? e.touches[0] : e; this.par = { x: p.clientX / innerWidth - 0.5, y: p.clientY / innerHeight - 0.5 }; };
    addEventListener('pointermove', this.onMove, { passive: true });
    this.par = { x: 0, y: 0 }; this.parS = { x: 0, y: 0 };
  }
  start() {
    this.running = true; let last = performance.now();
    const loop = (now) => { if (!this.running) return; const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now; this.frame(dt); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }
  stop() {
    this.running = false; removeEventListener('resize', this.onResize); removeEventListener('pointermove', this.onMove);
    this.scene.traverse((o) => { o.geometry?.dispose(); if (o.material) { o.material.uniforms?.uMap?.value?.dispose?.(); o.material.dispose(); } });
    Object.values(this.tex || {}).forEach((t) => t.dispose());
    this.renderer.dispose(); this.renderer.forceContextLoss?.();
  }
  resize() {
    const w = this.canvas.clientWidth || innerWidth, h = this.canvas.clientHeight || innerHeight;
    this.renderer.setSize(w, h, false); this.camera.aspect = w / h;
    // Keep the planet a similar size on portrait phones and wide screens.
    this.camera.fov = w < h ? 2 * Math.atan(Math.tan(22 * D2R) / (w / h) * 0.62) / D2R : 40; this.camera.fov = Math.min(Math.max(this.camera.fov, 34), 70);
    this.camera.updateProjectionMatrix();
    this.pr = this.renderer.getPixelRatio(); if (this.starMat) this.starMat.uniforms.uPR.value = this.pr;
  }

  buildStars() {
    const n = 2600, pos = new Float32Array(n * 3), col = new Float32Array(n * 3), size = new Float32Array(n), ph = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2, rr = 80 + Math.random() * 60, s = Math.sqrt(1 - u * u);
      pos.set([rr * s * Math.cos(th), rr * u, rr * s * Math.sin(th)], i * 3);
      const k = kelvinToRGB(3200 + Math.random() ** 0.7 * 9000); col.set(k, i * 3);
      const m = Math.random(); size[i] = m > 0.985 ? 7 + Math.random() * 4 : m > 0.9 ? 3.5 + Math.random() * 2 : 1.4 + Math.random() * 1.6; ph[i] = Math.random();
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.setAttribute('aSize', new THREE.BufferAttribute(size, 1)); g.setAttribute('aPhase', new THREE.BufferAttribute(ph, 1));
    this.starMat = new THREE.ShaderMaterial({ vertexShader: starVert, fragmentShader: starFrag, uniforms: { uTime: { value: 0 }, uPR: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    this.sky = new THREE.Group(); this.sky.add(new THREE.Points(g, this.starMat)); this.scene.add(this.sky);
  }
  buildMilkyWay() {
    // A band of soft colored glows and dense faint stars, tilted across the view.
    const n = 5000, pos = new Float32Array(n * 3), col = new Float32Array(n * 3), size = new Float32Array(n), ph = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, w = (Math.random() + Math.random() + Math.random() - 1.5) * 0.18, rr = 90;
      pos.set([rr * Math.cos(a) * Math.cos(w), rr * Math.sin(w), rr * Math.sin(a) * Math.cos(w)], i * 3);
      const c = Math.random() < 0.15 ? [0.75, 0.55, 0.9] : Math.random() < 0.3 ? [1, 0.85, 0.65] : [0.7, 0.78, 1];
      col.set(c.map((v) => v * (0.25 + Math.random() * 0.35)), i * 3); size[i] = Math.random() < 0.03 ? 22 + Math.random() * 30 : 1 + Math.random() * 1.5; ph[i] = Math.random();
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.setAttribute('aSize', new THREE.BufferAttribute(size, 1)); g.setAttribute('aPhase', new THREE.BufferAttribute(ph, 1));
    const mw = new THREE.Points(g, this.starMat); mw.rotation.set(0.9, 0.3, 0.55); this.sky.add(mw);
  }
  buildConstellation() {
    // Orion's main figure, drawn on the sky behind the planet; it traces itself in and fades out.
    const P = [[-2.1, 2.4], [1.6, 2.0], [-0.55, -0.05], [0, 0.05], [0.55, 0.15], [-1.5, -2.6], [1.9, -2.3], [0.2, 3.0]];
    const segs = [[7, 0], [7, 1], [0, 2], [1, 4], [2, 3], [3, 4], [2, 5], [4, 6]];
    const at = (p) => new THREE.Vector3(p[0] * 6 + 28, p[1] * 6 + 18, -110);
    const pts = []; segs.forEach(([a, b]) => pts.push(at(P[a]), at(P[b])));
    this.conPts = pts; this.conGeom = new THREE.BufferGeometry().setFromPoints(pts);
    this.conMat = new THREE.LineBasicMaterial({ color: 0x7cffc4, transparent: true, opacity: 0, depthWrite: false });
    this.con = new THREE.LineSegments(this.conGeom, this.conMat); this.scene.add(this.con);
    const g = new THREE.BufferGeometry().setFromPoints(P.map(at)); const n = P.length;
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array([1, 0.6, 0.4, 0.8, 0.9, 1, 0.8, 0.9, 1, 0.8, 0.9, 1, 0.8, 0.9, 1, 0.8, 0.9, 1, 0.7, 0.85, 1, 0.8, 0.9, 1].slice(0, n * 3)), 3));
    g.setAttribute('aSize', new THREE.BufferAttribute(new Float32Array(n).fill(9), 1)); g.setAttribute('aPhase', new THREE.BufferAttribute(new Float32Array(n).map(() => Math.random()), 1));
    this.scene.add(new THREE.Points(g, this.starMat));
  }
  buildMeteors() {
    this.meteors = []; this.nextMeteor = 1.5;
    for (let i = 0; i < 3; i++) {
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(6), 3));
      g.setAttribute('color', new THREE.BufferAttribute(new Float32Array([1, 1, 1, 0, 0, 0]), 3));
      const l = new THREE.Line(g, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
      this.scene.add(l); this.meteors.push({ l, t: 1, dur: 1 });
    }
  }
  fireMeteor() {
    const m = this.meteors.find((x) => x.t >= 1); if (!m) return;
    const x = (Math.random() - 0.3) * 120, y = 30 + Math.random() * 40, a = (200 + Math.random() * 40) * D2R;
    m.from = new THREE.Vector3(x, y, -100); m.dir = new THREE.Vector3(Math.cos(a), Math.sin(a), 0); m.len = 40 + Math.random() * 40; m.t = 0; m.dur = 0.7 + Math.random() * 0.6;
  }
  buildPlanet() {
    this.L = new THREE.Vector3(-0.9, 0.35, 0.7).normalize();
    this.tex = {}; const loader = new THREE.TextureLoader();
    PLANETS.forEach((p) => { this.tex[p.tex] = loader.load(`textures/${p.tex}.jpg`, (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; }); });
    this.mat = new THREE.ShaderMaterial({ vertexShader: SH.planetVert, fragmentShader: SH.planetFrag,
      uniforms: { uSun: { value: this.L }, uType: { value: 2 }, uMap: { value: null }, uHasMap: { value: 1 }, uTime: { value: 0 }, uTint: { value: new THREE.Vector3(1, 1, 1) } } });
    this.root = new THREE.Group(); this.scene.add(this.root);
    this.tiltG = new THREE.Group(); this.root.add(this.tiltG);
    this.planet = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 64), this.mat); this.tiltG.add(this.planet);
    const rg = new THREE.RingGeometry(1.24, 2.27, 192, 1); const pos = rg.attributes.position, uv = rg.attributes.uv;
    for (let i = 0; i < pos.count; i++) uv.setXY(i, (Math.hypot(pos.getX(i), pos.getY(i)) - 1.24) / 1.03, 0);
    this.ringMat = new THREE.ShaderMaterial({ vertexShader: SH.ringVert, fragmentShader: SH.ringFrag, transparent: true, side: THREE.DoubleSide, depthWrite: false,
      uniforms: { uSun: { value: this.L }, uPlanetPos: { value: new THREE.Vector3() }, uPlanetR: { value: 1 } } });
    this.ring = new THREE.Mesh(rg, this.ringMat); this.ring.rotation.x = -Math.PI / 2; this.tiltG.add(this.ring);
    // a soft glow behind the planet
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
    const gr = x.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(120,150,255,0.35)'); gr.addColorStop(0.5, 'rgba(80,90,200,0.12)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
    this.glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    this.glow.scale.setScalar(7); this.glow.position.z = -2; this.root.add(this.glow);
    this.setPlanet(0);
  }
  setPlanet(i) {
    const p = PLANETS[i]; this.cur = p;
    this.mat.uniforms.uType.value = p.type; this.mat.uniforms.uMap.value = this.tex[p.tex]; this.mat.uniforms.uTint.value.set(...p.tint);
    this.planet.scale.set(1, p.flat, 1); this.ring.visible = !!p.ring; this.tiltG.rotation.set(p.tilt * D2R, 0, -0.35 * (p.ring ? 1 : 0.4));
    if (this.caption) { this.caption.innerHTML = `<b>${p.name}</b><span>${p.sub}</span>`; this.caption.classList.remove('in'); void this.caption.offsetWidth; this.caption.classList.add('in'); }
  }
  frame(dt) {
    this.t += dt; const t = this.t;
    this.starMat.uniforms.uTime.value = t; this.mat.uniforms.uTime.value = t;
    this.sky.rotation.y = t * 0.012; this.sky.rotation.x = Math.sin(t * 0.05) * 0.05;
    // planet carousel: hold, then shrink away while the next one grows in
    const cyc = HOLD + SWAP, k = ((t % cyc) + cyc) % cyc, n = ((Math.floor(t / cyc) % PLANETS.length) + PLANETS.length) % PLANETS.length;
    if (n !== this.idx) { this.idx = n; this.setPlanet(n); }
    let s = 1; if (k < SWAP / 2) s = easeOut(k / (SWAP / 2)); else if (k > HOLD + SWAP / 2) s = 1 - easeIn((k - HOLD - SWAP / 2) / (SWAP / 2));
    const sz = this.cur.size * (0.15 + 0.85 * s);
    this.root.scale.setScalar(sz); this.root.position.set(0, 1.15, 0); this.root.rotation.z = (1 - s) * 0.6;
    this.planet.rotation.y += dt * (this.cur.ring ? 0.12 : 0.18);
    this.glow.material.opacity = s;
    this.root.updateMatrixWorld(); this.ringMat.uniforms.uPlanetPos.value.setFromMatrixPosition(this.planet.matrixWorld); this.ringMat.uniforms.uPlanetR.value = sz;
    // constellation traces in, holds, fades
    const cc = (t % 14) / 14; this.conMat.opacity = cc < 0.1 ? 0 : cc < 0.75 ? 0.55 * Math.min(1, (cc - 0.1) / 0.1) : 0.55 * Math.max(0, 1 - (cc - 0.75) / 0.15);
    const segs = this.conPts.length / 2, shown = Math.min(segs, Math.max(0, (cc - 0.1) / 0.35 * segs));
    this.conGeom.setDrawRange(0, Math.floor(shown) * 2);
    // shooting stars
    this.nextMeteor -= dt; if (this.nextMeteor <= 0) { this.fireMeteor(); this.nextMeteor = 2.5 + Math.random() * 4; }
    for (const m of this.meteors) {
      if (m.t >= 1) { m.l.material.opacity = 0; continue; }
      m.t += dt / m.dur; const head = m.from.clone().addScaledVector(m.dir, m.len * 1.6 * m.t), tail = head.clone().addScaledVector(m.dir, -m.len * Math.min(1, m.t * 2.5));
      const a = m.l.geometry.attributes.position; a.setXYZ(0, head.x, head.y, head.z); a.setXYZ(1, tail.x, tail.y, tail.z); a.needsUpdate = true;
      m.l.material.opacity = Math.sin(Math.min(1, m.t) * Math.PI);
    }
    // gentle parallax and drift
    this.parS.x += (this.par.x - this.parS.x) * 0.04; this.parS.y += (this.par.y - this.parS.y) * 0.04;
    this.camera.position.set(Math.sin(t * 0.07) * 0.35 + this.parS.x * 0.8, Math.cos(t * 0.05) * 0.2 - this.parS.y * 0.6, 6);
    this.camera.lookAt(0, 0.6, 0);
    this.renderer.render(this.scene, this.camera);
  }
}
const easeOut = (x) => 1 - (1 - x) ** 3, easeIn = (x) => x ** 3;
