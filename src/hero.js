// Interactive 3D "hero" render for the info page: spin the object with your finger.
import * as THREE from 'three';
import * as SH from './shaders.js';
import { kelvinToRGB } from './util.js';

const TYPE = { Moon: 0, Jupiter: 1, Saturn: 2, Mars: 3, Venus: 4, Mercury: 5, Uranus: 6, Neptune: 7 };
const TINT = { Moon: [0.9, 0.9, 0.9], Jupiter: [0.95, 0.8, 0.6], Saturn: [0.95, 0.85, 0.6], Mars: [1, 0.5, 0.3], Venus: [1, 0.95, 0.8], Mercury: [0.7, 0.7, 0.7], Uranus: [0.6, 0.9, 1], Neptune: [0.4, 0.55, 1] };
const TILT = { Moon: 6.7, Mercury: 0.03, Venus: 177.4, Mars: 25.2, Jupiter: 3.1, Saturn: 26.7, Uranus: 97.8, Neptune: 28.3 };
const TEX = { Moon: 'textures/moon.jpg', Jupiter: 'textures/jupiter.jpg', Saturn: 'textures/saturn.jpg', Mars: 'textures/mars.jpg', Venus: 'textures/venus.jpg', Mercury: 'textures/mercury.jpg', Neptune: 'textures/neptune.jpg', Uranus: 'textures/uranus.jpg' };

const surfaceFrag = /* glsl */`
uniform float uTime; uniform vec3 uColor; varying vec3 vObjN; varying vec3 vN; varying vec3 vView;
${SH.NOISE}
void main(){
  float n = fbm(vObjN*6.0 + vec3(0.0, 0.0, uTime*0.08)); float g = fbm(vObjN*22.0 - vec3(uTime*0.05));
  float mu = max(dot(normalize(vN), vView), 0.0);
  float limb = 0.35 + 0.65*pow(mu, 0.55);
  vec3 c = uColor * (0.75 + 0.5*n) * (0.85 + 0.3*g) * limb;
  c += vec3(1.0)*smoothstep(0.62, 0.8, n)*0.25*uColor;
  gl_FragColor = vec4(c*1.25, 1.0);
}`;

export class Hero {
  constructor() {
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(32, 1, 0.1, 200);
    this.camera.position.set(0, 0, 6);
    this.loader = new THREE.TextureLoader();
    this.texCache = {};
    this.root = new THREE.Group(); this.scene.add(this.root);
    this.spin = new THREE.Group(); this.root.add(this.spin);
    this.rotY = 0; this.rotX = 0.15; this.velY = 0.25; this.t = 0;
    this.buildBackdrop();
  }

  attach(canvas) {
    this.dispose();
    this.canvas = canvas;
    this.renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setClearColor(0x000000, 0);
    this.bindDrag(canvas);
    this.running = true; this.last = performance.now();
    const loop = (t) => { if (!this.running) return; this.frame(t); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }

  dispose() {
    this.running = false;
    if (this.renderer) { this.renderer.dispose(); this.renderer.forceContextLoss?.(); this.renderer = null; }
  }

  buildBackdrop() {
    const n = 900, pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const r = 30 + Math.random() * 40, th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1);
      pos.set([r * Math.sin(ph) * Math.cos(th), r * Math.sin(ph) * Math.sin(th), -Math.abs(r * Math.cos(ph))], i * 3);
      const c = kelvinToRGB(3000 + Math.random() * 9000); col.set(c, i * 3);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    this.backdrop = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.22, vertexColors: true, transparent: true, opacity: 0.85, sizeAttenuation: true, depthWrite: false }));
    this.scene.add(this.backdrop);
  }

  bindDrag(el) {
    let last = null;
    el.onpointerdown = (e) => { el.setPointerCapture(e.pointerId); last = { x: e.clientX, y: e.clientY, t: performance.now() }; this.dragging = true; };
    el.onpointermove = (e) => {
      if (!last) return; const dx = e.clientX - last.x, dy = e.clientY - last.y; const dt = Math.max(1, performance.now() - last.t);
      this.rotY += dx * 0.01; this.rotX = Math.max(-1.2, Math.min(1.2, this.rotX + dy * 0.008));
      this.velY = dx * 0.01 / (dt / 1000); last = { x: e.clientX, y: e.clientY, t: performance.now() };
    };
    el.onpointerup = el.onpointercancel = () => { last = null; this.dragging = false; this.velY = Math.max(-6, Math.min(6, this.velY)); };
  }

  clear() {
    const kill = (o) => { o.traverse((x) => { x.geometry?.dispose(); if (x.material) [].concat(x.material).forEach((m) => m.dispose()); }); };
    for (const c of [...this.spin.children]) { kill(c); this.spin.remove(c); }
    for (const c of [...this.root.children]) if (c !== this.spin) { kill(c); this.root.remove(c); }
    this.spin.rotation.set(0, 0, 0); this.root.rotation.set(0, 0, 0); this.rotY = 0; this.rotX = 0.15; this.velY = 0.25;
    this.intro = 0; this.updaters = [];
  }

  tex(url) {
    if (!this.texCache[url]) this.texCache[url] = new Promise((res) => this.loader.load(url, (t) => { t.colorSpace = THREE.SRGBColorSpace; res(t); }, undefined, () => res(null)));
    return this.texCache[url];
  }

  // ------------------------------------------------------------ content
  show(o, d, sky) {
    this.clear();
    const k = o.kind;
    if (k === 'planet' || k === 'moon') this.planet(o, d);
    else if (k === 'sun') this.star([1, 0.82, 0.5], 1.15, true);
    else if (k === 'star') this.star(d.starColor || [1, 1, 1], 0.9 + Math.min(0.5, Math.log10((o.lum || 1) + 1) * 0.12), false);
    else if (k === 'dso') this.dso(o);
    else if (k === 'const') this.constellation(o, sky);
    else if (k === 'sat') this.satellite(o);
  }

  planet(o, d) {
    const name = o.name;
    const mat = new THREE.ShaderMaterial({ vertexShader: SH.planetVert, fragmentShader: SH.planetFrag,
      uniforms: { uSun: { value: new THREE.Vector3() }, uType: { value: TYPE[name] }, uMap: { value: null }, uHasMap: { value: 0 }, uTime: { value: 0 }, uTint: { value: new THREE.Vector3(...TINT[name]) } } });
    this.tex(TEX[name]).then((t) => { if (t) { mat.uniforms.uMap.value = t; mat.uniforms.uHasMap.value = 1; } });
    const tilt = new THREE.Group(); tilt.rotation.z = (TILT[name] || 0) * Math.PI / 180;
    const ball = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 64), mat); tilt.add(ball);
    if (name === 'Saturn') {
      const rg = new THREE.RingGeometry(1.24, 2.27, 128, 1); const pos = rg.attributes.position, uv = rg.attributes.uv;
      for (let i = 0; i < pos.count; i++) uv.setXY(i, (Math.hypot(pos.getX(i), pos.getY(i)) - 1.24) / 1.03, 0);
      const rm = new THREE.ShaderMaterial({ vertexShader: SH.ringVert, fragmentShader: SH.ringFrag, transparent: true, side: THREE.DoubleSide, depthWrite: false,
        uniforms: { uSun: { value: new THREE.Vector3() }, uPlanetPos: { value: new THREE.Vector3() }, uPlanetR: { value: 1 } } });
      const ring = new THREE.Mesh(rg, rm); ring.rotation.x = -Math.PI / 2; tilt.add(ring);
      this.updaters.push(() => rm.uniforms.uSun.value.copy(mat.uniforms.uSun.value));
      this.camera.position.z = 9;
    } else this.camera.position.z = 6;
    this.spin.add(tilt);
    // Light from the real phase angle: how it looks from Earth right now
    const pa = (o.phaseAngle || 0) * Math.PI / 180 * (d.waxing === false ? -1 : 1);
    const L = new THREE.Vector3(Math.sin(pa), 0.18, Math.cos(pa)).normalize();
    mat.uniforms.uSun.value.copy(L);
    this.updaters.push(() => { mat.uniforms.uTime.value = this.t; });
    // soft atmosphere glow
    this.root.add(this.glow(TINT[name], name === 'Moon' ? 0.25 : 0.6, name === 'Saturn' ? 5.5 : 3.4));
    this.spinRate = name === 'Jupiter' || name === 'Saturn' ? 0.35 : 0.2;
  }

  star(rgb, size, isSun) {
    const c = new THREE.Vector3(...rgb);
    const m = new THREE.ShaderMaterial({ vertexShader: SH.planetVert, fragmentShader: surfaceFrag, uniforms: { uTime: { value: 0 }, uColor: { value: c } } });
    const ball = new THREE.Mesh(new THREE.SphereGeometry(size, 96, 64), m); this.spin.add(ball);
    const corona = new THREE.ShaderMaterial({ vertexShader: SH.quadVert, fragmentShader: SH.sunFrag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: { value: 0 }, uCore: { value: 0.3 } } });
    const q = new THREE.Mesh(new THREE.PlaneGeometry(size * 6.6, size * 6.6), corona); q.position.z = -0.01; this.root.add(q);
    if (!isSun) { corona.fragmentShader = corona.fragmentShader.replace('vec3(1.0,0.75,0.35)*corona + vec3(1.0,0.85,0.5)*halo', 'uTint*corona + uTint*halo'); corona.uniforms.uTint = { value: c }; corona.fragmentShader = 'uniform vec3 uTint;\n' + corona.fragmentShader; }
    // diffraction spikes for that photographed-star look
    const spikes = this.spikes(rgb, size * 7); this.root.add(spikes);
    this.updaters.push(() => { m.uniforms.uTime.value = this.t; corona.uniforms.uTime.value = this.t; spikes.rotation.z = Math.sin(this.t * 0.2) * 0.05; });
    this.camera.position.z = 7; this.spinRate = 0.15;
  }

  spikes(rgb, len) {
    const g = new THREE.Group();
    const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uC: { value: new THREE.Vector3(...rgb) } },
      vertexShader: SH.quadVert, fragmentShader: 'uniform vec3 uC; varying vec2 vUv; void main(){ vec2 c=vUv*2.0-1.0; float a = exp(-abs(c.y)*60.0) * pow(1.0-abs(c.x), 2.0); gl_FragColor = vec4(mix(uC, vec3(1.0), 0.5), a*0.8); }' });
    for (const r of [0, Math.PI / 2]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(len, len * 0.06), mat); p.rotation.z = r + Math.PI / 4; g.add(p); }
    return g;
  }

  glow(tint, intensity, size) {
    const m = new THREE.ShaderMaterial({ vertexShader: SH.quadVert, fragmentShader: SH.glowFrag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uColor: { value: new THREE.Vector3(...tint) }, uIntensity: { value: intensity } } });
    const q = new THREE.Mesh(new THREE.PlaneGeometry(size, size), m); q.position.z = -1.2; return q;
  }

  particles(pos, col, size = 0.05) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const sprite = (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'); const gr = x.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.4, 'rgba(255,255,255,0.4)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c); })();
    return new THREE.Points(g, new THREE.PointsMaterial({ size, map: sprite, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  }

  dso(o) {
    const t = o.type.toLowerCase(); const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
    let n, pos, col;
    if (t.includes('galaxy')) {
      n = 9000; pos = new Float32Array(n * 3); col = new Float32Array(n * 3);
      const elliptical = t.includes('elliptical') || t.includes('lenticular');
      for (let i = 0; i < n; i++) {
        let x, y, z, c;
        if (elliptical || i < n * 0.25) { const r = Math.pow(Math.random(), 1.6) * (elliptical ? 1.6 : 0.6); const th = Math.random() * 6.283, ph = Math.acos(2 * Math.random() - 1); x = r * Math.sin(ph) * Math.cos(th); y = r * Math.cos(ph) * (elliptical ? 0.6 : 0.35); z = r * Math.sin(ph) * Math.sin(th); c = [1, 0.85, 0.6]; }
        else { const arm = i % 2, r = 0.3 + Math.random() * 1.9, th = Math.log(r) * 2.6 + arm * Math.PI + gauss() * 0.35; x = r * Math.cos(th); z = r * Math.sin(th); y = gauss() * 0.06; const b = Math.random(); c = b > 0.93 ? [1, 0.45, 0.7] : [0.55 + 0.3 * b, 0.7 + 0.2 * b, 1]; }
        pos.set([x, y, z], i * 3); col.set(c, i * 3);
      }
      const p = this.particles(pos, col, 0.06); this.spin.add(p); this.root.rotation.x = 0.55; this.spinRate = 0.12;
    } else if (t.includes('globular')) {
      n = 7000; pos = new Float32Array(n * 3); col = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) { const r = Math.pow(Math.random(), 2.2) * 1.8, th = Math.random() * 6.283, ph = Math.acos(2 * Math.random() - 1); pos.set([r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph), r * Math.sin(ph) * Math.sin(th)], i * 3); col.set(Math.random() > 0.8 ? [1, 0.75, 0.5] : [1, 0.95, 0.85], i * 3); }
      this.spin.add(this.particles(pos, col, 0.055)); this.spinRate = 0.1;
    } else if (t.includes('open') || t.includes('cluster') || t.includes('asterism') || t.includes('star')) {
      n = 220; pos = new Float32Array(n * 3); col = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) { pos.set([gauss() * 1.6, gauss() * 1.6, gauss() * 1.6], i * 3); col.set(Math.random() > 0.3 ? [0.7, 0.82, 1] : [1, 0.9, 0.7], i * 3); }
      this.spin.add(this.particles(pos, col, 0.22));
      // wisps of nebulosity, like the Pleiades
      const m = 2500, wp = new Float32Array(m * 3), wc = new Float32Array(m * 3);
      for (let i = 0; i < m; i++) { wp.set([gauss() * 2, gauss() * 2, gauss() * 2], i * 3); wc.set([0.25, 0.35, 0.8], i * 3); }
      this.spin.add(this.particles(wp, wc, 0.09)); this.spinRate = 0.15;
    } else { // nebulae and supernova remnants
      n = 12000; pos = new Float32Array(n * 3); col = new Float32Array(n * 3);
      const palette = t.includes('planetary') ? [[0.3, 1, 0.8], [1, 0.4, 0.5]] : t.includes('remnant') ? [[1, 0.5, 0.3], [0.4, 0.7, 1]] : [[1, 0.35, 0.55], [0.3, 0.9, 0.85]];
      const ring = t.includes('planetary');
      for (let i = 0; i < n; i++) {
        let x, y, z;
        if (ring) { const th = Math.random() * 6.283, r = 1 + gauss() * 0.18; x = r * Math.cos(th); y = r * Math.sin(th) * 0.8; z = gauss() * 0.35; }
        else { const cl = Math.floor(Math.random() * 6); const cx = Math.sin(cl * 2.1) * 0.9, cy = Math.cos(cl * 1.3) * 0.6; x = cx + gauss() * 0.8; y = cy + gauss() * 0.6; z = gauss() * 0.5; }
        const mix = Math.random(); const a = palette[0], b = palette[1];
        pos.set([x, y, z], i * 3); col.set([a[0] * mix + b[0] * (1 - mix), a[1] * mix + b[1] * (1 - mix), a[2] * mix + b[2] * (1 - mix)].map((v) => v * 0.6), i * 3);
      }
      this.spin.add(this.particles(pos, col, 0.12));
      const s = new Float32Array(40 * 3), sc = new Float32Array(40 * 3); for (let i = 0; i < 40; i++) { s.set([gauss() * 2, gauss() * 1.5, gauss()], i * 3); sc.set([0.8, 0.9, 1], i * 3); }
      this.spin.add(this.particles(s, sc, 0.2)); this.spinRate = 0.08;
    }
    this.camera.position.z = 7;
  }

  constellation(o, sky) {
    // Gnomonic projection around the constellation centre; stars at log-scaled real distances for parallax.
    const c = o.eqj; const up = Math.abs(c[2]) > 0.95 ? [1, 0, 0] : [0, 0, 1];
    const e = norm(cross(up, c)), n2 = cross(c, e);
    const proj = (v) => { const dd = dot(v, c); return [dot(v, e) / dd, dot(v, n2) / dd]; };
    const stars = sky.stars.filter((s) => s.con === o.abbr && s.mag < 5.2);
    const pts = []; let maxR = 0.01;
    const raw = stars.map((s) => { const v = sky.starEQJ.subarray(s.idx * 3, s.idx * 3 + 3); const p = proj([v[0], v[1], v[2]]); maxR = Math.max(maxR, Math.hypot(p[0], p[1])); return { s, p }; });
    for (const seg of o.linePts) { const p = proj(seg); maxR = Math.max(maxR, Math.hypot(p[0], p[1])); }
    const k = 2.1 / maxR;
    const pos = new Float32Array(raw.length * 3), col = new Float32Array(raw.length * 3), sizes = [];
    raw.forEach(({ s, p }, i) => { const z = s.ly ? -(Math.log10(s.ly) - 2) * 0.9 : 0; pos.set([-p[0] * k, p[1] * k, z], i * 3); const rgb = kelvinToRGB(5000 + (0.6 - s.bv) * 4000); col.set(rgb, i * 3); sizes.push(s.mag); });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('mag', new THREE.BufferAttribute(new Float32Array(sizes), 1));
    const sm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uPR: { value: Math.min(window.devicePixelRatio || 1, 2) } },
      vertexShader: 'attribute vec3 color; attribute float mag; uniform float uPR; varying vec3 vC; void main(){ vC=color; vec4 mv = modelViewMatrix*vec4(position,1.0); gl_Position = projectionMatrix*mv; gl_PointSize = (30.0 - mag*4.6)*uPR; }',
      fragmentShader: 'varying vec3 vC; void main(){ float r = length(gl_PointCoord*2.0-1.0); float a = exp(-r*r*7.0) + 0.6*smoothstep(0.2,0.0,r); gl_FragColor = vec4(mix(vC, vec3(1.0), 0.5), a); }' });
    this.spin.add(new THREE.Points(g, sm));
    const lp = []; for (const v of o.linePts) { const p = proj(v); lp.push(-p[0] * k, p[1] * k, 0); }
    const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3));
    const lines = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: 0x6fd3ff, transparent: true, opacity: 0.75 }));
    this.spin.add(lines);
    const total = lp.length / 3; lg.setDrawRange(0, 0);
    this.updaters.push(() => { const f = Math.min(1, this.t / 2.2); lg.setDrawRange(0, Math.floor(total * f / 2) * 2); });
    this.camera.position.z = 7.5; this.spinRate = 0; this.wobble = true;
  }

  satellite(o) {
    const L = new THREE.DirectionalLight(0xffffff, 2.6); L.position.set(4, 3, 5); this.root.add(L); this.root.add(new THREE.AmbientLight(0x6688aa, 0.5));
    const panel = new THREE.MeshStandardMaterial({ color: 0x1b2d6b, metalness: 0.6, roughness: 0.35, emissive: 0x0a1030 });
    const gold = new THREE.MeshStandardMaterial({ color: 0xd8b060, metalness: 0.8, roughness: 0.3 });
    const white = new THREE.MeshStandardMaterial({ color: 0xe8ecf2, metalness: 0.2, roughness: 0.6 });
    const sat = new THREE.Group();
    if (o.norad === 25544) { // ISS-like: truss, 8 solar wings, pressurized modules, radiators
      sat.add(new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.12, 0.12), white));
      for (const sx of [-1, 1]) for (const k2 of [0, 1]) for (const sy of [-1, 1]) { const w = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.5, 0.02), panel); w.position.set(sx * (1.55 + k2 * 0.5), sy * 0.86, 0); sat.add(w); }
      const mods = [[0, 0, 0.9, 0.18], [0, 0, -0.5, 0.17], [0.35, 0, 0.3, 0.14], [-0.35, 0, 0.3, 0.14]];
      for (const [x, y, z, r] of mods) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.8, 24), white); m.rotation.x = Math.PI / 2; m.position.set(x, y - 0.25, z); sat.add(m); }
      for (const sx of [-0.6, 0.6]) { const rad = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.02, 0.7), white); rad.position.set(sx, 0.05, -0.5); sat.add(rad); }
    } else if (o.norad === 20580) { // Hubble-like
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 2.2, 32), gold); tube.rotation.z = Math.PI / 2; sat.add(tube);
      for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.02, 0.55), panel); w.position.set(0.2, 0, s * 0.95); sat.add(w); }
    } else {
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.7, 0.9), gold); sat.add(body);
      for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.02, 0.6), panel); w.position.set(s * 1.3, 0, 0); sat.add(w); }
    }
    sat.rotation.set(0.5, 0.3, 0.15); this.spin.add(sat);
    // Earth's limb below
    const earthM = new THREE.ShaderMaterial({ vertexShader: SH.planetVert, uniforms: { uTime: { value: 0 } },
      fragmentShader: `uniform float uTime; varying vec3 vObjN; varying vec3 vN; varying vec3 vView; ${SH.NOISE}
        void main(){ vec3 p = vObjN; float land = smoothstep(0.52, 0.56, fbm(p*3.0 + vec3(uTime*0.01,0.0,0.0)));
          float cl = smoothstep(0.55, 0.75, fbm(p*5.0 + vec3(0.0, uTime*0.02, 0.0)));
          vec3 c = mix(vec3(0.03,0.12,0.35), vec3(0.15,0.3,0.12), land); c = mix(c, vec3(0.95), cl*0.8);
          float rim = pow(1.0 - max(dot(normalize(vN), vView), 0.0), 2.5);
          float lit = max(dot(normalize(vN), normalize(vec3(0.6,0.7,0.5))), 0.0)*0.9 + 0.1;
          gl_FragColor = vec4(c*lit + vec3(0.35,0.6,1.0)*rim, 1.0); }` });
    const earth = new THREE.Mesh(new THREE.SphereGeometry(9, 96, 64), earthM); earth.position.set(0, -11.2, -4); this.root.add(earth);
    this.updaters.push(() => { earthM.uniforms.uTime.value = this.t; earth.rotation.x = this.t * 0.03; });
    this.camera.position.z = 7; this.spinRate = 0.25;
  }

  // ------------------------------------------------------------ loop
  frame(now) {
    const dt = Math.min(0.05, (now - this.last) / 1000); this.last = now; this.t += dt;
    if (!this.renderer || !this.canvas) return;
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight; if (!w || !h) return;
    if (this.w !== w || this.h !== h) { this.renderer.setSize(w, h, false); this.camera.aspect = w / h; this.camera.updateProjectionMatrix(); this.w = w; this.h = h; }
    if (!this.dragging) { this.velY += ((this.spinRate ?? 0.2) - this.velY) * Math.min(1, dt * 1.5); this.rotY += this.velY * dt; }
    if (this.wobble && !this.dragging) { this.rotY = Math.sin(this.t * 0.4) * 0.35; }
    this.spin.rotation.y = this.rotY; this.spin.rotation.x = this.rotX * (this.wobble ? 1 : 0.4);
    // entrance: zoom in from far
    const intro = Math.min(1, this.t / 1.1); const ease = 1 - Math.pow(1 - intro, 3);
    this.root.scale.setScalar(0.35 + 0.65 * ease);
    this.backdrop.rotation.y = this.t * 0.01; this.backdrop.rotation.x = this.rotX * 0.1;
    for (const u of this.updaters) u();
    this.renderer.render(this.scene, this.camera);
  }
  restart() { this.t = 0; }
}

const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a) => { const l = Math.hypot(...a); return a.map((x) => x / l); };
