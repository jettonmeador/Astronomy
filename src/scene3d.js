// Three.js sky renderer. World frame: x = East, y = North, z = Up. Observer at the origin.
import * as THREE from 'three';
import { bvToRGB, altAzToENU, D2R } from './util.js';
import { PLANETS, RADIUS_KM } from './astro.js';
import * as SH from './shaders.js';

const R_SKY = 1000, R_BODY = 900;
const TYPE = { Moon: 0, Jupiter: 1, Saturn: 2, Mars: 3, Venus: 4, Mercury: 5, Uranus: 6, Neptune: 7 };
const TINT = { Moon: [0.9, 0.9, 0.9], Jupiter: [0.95, 0.8, 0.6], Saturn: [0.95, 0.85, 0.6], Mars: [1, 0.5, 0.3], Venus: [1, 0.95, 0.8], Mercury: [0.7, 0.7, 0.7], Uranus: [0.6, 0.9, 1], Neptune: [0.4, 0.55, 1] };

export class SkyScene {
  constructor(canvas, sky) {
    this.sky = sky;
    this.renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: false });
    this.renderer.setClearColor(0x000000, 0);
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(60, 1, 1, 3000);
    this.mode = '3d';
    this.clock = 0;
    this.layers = { constellations: true, grid: false, ecliptic: true, dso: true, sats: true };
    this.buildStars(); this.buildConstellations(); this.buildGround(); this.buildGrid(); this.buildEcliptic();
    this.buildBodies(); this.buildSats(); this.buildDSO();
    this.textureLoader = new THREE.TextureLoader();
    this.loadTextures();
  }

  // ---------- builders
  buildStars() {
    const s = this.sky, n = s.starCount;
    const geo = new THREE.BufferGeometry();
    this.starPos = new Float32Array(n * 3);
    const col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const [r, g, b] = bvToRGB(s.starBV[i]); col.set([r, g, b], i * 3); }
    geo.setAttribute('position', new THREE.BufferAttribute(this.starPos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    geo.setAttribute('mag', new THREE.BufferAttribute(s.starMag, 1));
    this.starMat = new THREE.ShaderMaterial({
      vertexShader: SH.starVert, fragmentShader: SH.starFrag, transparent: true, depthTest: false, depthWrite: false,
      uniforms: { uScale: { value: 1 }, uLimit: { value: 6.5 }, uTime: { value: 0 }, uTwinkle: { value: 1 }, uDay: { value: 0 }, uDim: { value: 0 } },
    });
    this.stars = new THREE.Points(geo, this.starMat); this.stars.frustumCulled = false; this.stars.renderOrder = 1;
    this.scene.add(this.stars);
  }
  buildConstellations() {
    const geo = new THREE.BufferGeometry();
    this.linePos = new Float32Array(this.sky.lineENU.length);
    geo.setAttribute('position', new THREE.BufferAttribute(this.linePos, 3));
    this.lineMat = new THREE.LineBasicMaterial({ color: 0x6fd3ff, transparent: true, opacity: 0.4, depthTest: false });
    this.lines = new THREE.LineSegments(geo, this.lineMat); this.lines.frustumCulled = false; this.lines.renderOrder = 2;
    this.scene.add(this.lines);
  }
  buildGround() {
    const geo = new THREE.SphereGeometry(R_SKY * 0.97, 48, 24);
    const mat = new THREE.ShaderMaterial({ vertexShader: SH.groundVert, fragmentShader: SH.groundFrag, transparent: true, depthTest: false, depthWrite: false, side: THREE.BackSide });
    this.ground = new THREE.Mesh(geo, mat); this.ground.renderOrder = 20; this.scene.add(this.ground);
    // horizon ring
    const pts = []; for (let a = 0; a <= 360; a += 2) pts.push(new THREE.Vector3(...altAzToENU(0, a)).multiplyScalar(R_SKY * 0.96));
    this.horizon = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x7cffc4, transparent: true, opacity: 0.7, depthTest: false }));
    this.horizon.renderOrder = 21; this.scene.add(this.horizon);
  }
  buildGrid() {
    const pts = [];
    for (let alt = 15; alt < 90; alt += 15) for (let a = 0; a < 360; a += 3) { pts.push(...altAzToENU(alt, a), ...altAzToENU(alt, a + 3)); }
    for (let az = 0; az < 360; az += 30) for (let alt = 0; alt < 87; alt += 3) { pts.push(...altAzToENU(alt, az), ...altAzToENU(alt + 3, az)); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pts.map((v) => v * R_SKY * 0.95), 3));
    this.grid = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: 0x88aaff, transparent: true, opacity: 0.18, depthTest: false }));
    this.grid.renderOrder = 3; this.scene.add(this.grid);
  }
  buildEcliptic() {
    const geo = new THREE.BufferGeometry(); this.eclPos = new Float32Array(181 * 3);
    geo.setAttribute('position', new THREE.BufferAttribute(this.eclPos, 3));
    this.ecliptic = new THREE.Line(geo, new THREE.LineDashedMaterial({ color: 0xffc857, dashSize: 8, gapSize: 8, transparent: true, opacity: 0.45, depthTest: false }));
    this.ecliptic.frustumCulled = false; this.ecliptic.renderOrder = 3; this.scene.add(this.ecliptic);
    const eps = 23.4392911 * D2R; this.eclEQJ = [];
    for (let i = 0; i <= 180; i++) { const l = i * 2 * D2R; this.eclEQJ.push([Math.cos(l), Math.sin(l) * Math.cos(eps), Math.sin(l) * Math.sin(eps)]); }
  }
  buildBodies() {
    this.bodies = {};
    const sphere = new THREE.SphereGeometry(1, 48, 32);
    for (const name of ['Moon', ...PLANETS]) {
      const mat = new THREE.ShaderMaterial({
        vertexShader: SH.planetVert, fragmentShader: SH.planetFrag,
        uniforms: { uSun: { value: new THREE.Vector3(0, 0, 1) }, uType: { value: TYPE[name] }, uMap: { value: null }, uHasMap: { value: 0 }, uTime: { value: 0 }, uTint: { value: new THREE.Vector3(...TINT[name]) } },
      });
      const g = new THREE.Group();
      const mesh = new THREE.Mesh(sphere, mat); g.add(mesh);
      const glow = this.makeGlow(TINT[name], name === 'Moon' ? 0.35 : 0.8); glow.scale.setScalar(name === 'Moon' ? 3.2 : 4.2); g.add(glow);
      g.userData = { mesh, glow, mat }; g.renderOrder = 10; mesh.renderOrder = 11;
      if (name === 'Saturn') {
        const rg = new THREE.RingGeometry(1.24, 2.27, 96, 1);
        // radial UV: x = 0 inner .. 1 outer
        const pos = rg.attributes.position, uv = rg.attributes.uv;
        for (let i = 0; i < pos.count; i++) { const r = Math.hypot(pos.getX(i), pos.getY(i)); uv.setXY(i, (r - 1.24) / (2.27 - 1.24), 0); }
        const rm = new THREE.ShaderMaterial({ vertexShader: SH.ringVert, fragmentShader: SH.ringFrag, transparent: true, side: THREE.DoubleSide, depthWrite: false,
          uniforms: { uSun: { value: new THREE.Vector3() }, uPlanetPos: { value: new THREE.Vector3() }, uPlanetR: { value: 1 } } });
        const ring = new THREE.Mesh(rg, rm); ring.rotation.x = -Math.PI / 2; // ring plane = body XZ plane (equator, Y = pole)
        mesh.add(ring); g.userData.ring = ring; ring.renderOrder = 12;
      }
      this.bodies[name] = g; this.scene.add(g);
    }
    // Sun
    const sunMat = new THREE.ShaderMaterial({ vertexShader: SH.quadVert, fragmentShader: SH.sunFrag, transparent: true, depthTest: false, depthWrite: false, uniforms: { uTime: { value: 0 }, uCore: { value: 0.25 } } });
    this.sun = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), sunMat); this.sun.renderOrder = 9; this.scene.add(this.sun);
  }
  makeGlow(tint, intensity) {
    const m = new THREE.ShaderMaterial({ vertexShader: SH.quadVert, fragmentShader: SH.glowFrag, transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { uColor: { value: new THREE.Vector3(...tint) }, uIntensity: { value: intensity } } });
    const q = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m); q.renderOrder = 8; q.userData.billboard = true; return q;
  }
  buildSats() {
    const max = 2000; const geo = new THREE.BufferGeometry();
    this.satPos = new Float32Array(max * 3); this.satCol = new Float32Array(max * 3); this.satSize = new Float32Array(max);
    geo.setAttribute('position', new THREE.BufferAttribute(this.satPos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(this.satCol, 3));
    geo.setAttribute('size', new THREE.BufferAttribute(this.satSize, 1));
    this.satMat = new THREE.ShaderMaterial({ transparent: true, depthTest: false, uniforms: { uTime: { value: 0 }, uBlink: { value: 1 }, uScale: { value: 1 } },
      vertexShader: `attribute vec3 color; attribute float size; uniform float uTime; uniform float uBlink; uniform float uScale; varying vec3 vC; varying float vA;
        void main(){ gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); vC = color;
          float ph = fract(uTime*0.8 + position.x*0.013); vA = mix(1.0, 0.55 + 0.45*step(0.85, ph), uBlink);
          gl_PointSize = size*uScale; }`,
      fragmentShader: `varying vec3 vC; varying float vA; void main(){ vec2 c=gl_PointCoord*2.0-1.0; float r=length(c);
          float a = (smoothstep(1.0,0.0,r)*0.5 + smoothstep(0.45,0.25,r)) * vA; if(a<0.02) discard; gl_FragColor=vec4(mix(vC,vec3(1.0),smoothstep(0.4,0.0,r)), a); }` });
    this.satPoints = new THREE.Points(geo, this.satMat); this.satPoints.frustumCulled = false; this.satPoints.renderOrder = 15; this.scene.add(this.satPoints);
    this.trailGroup = new THREE.Group(); this.trailGroup.renderOrder = 14; this.scene.add(this.trailGroup);
  }
  buildDSO() {
    const tex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
      const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(0.3, 'rgba(200,210,255,0.35)'); g.addColorStop(1, 'rgba(160,180,255,0)');
      x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
    this.dsoGroup = new THREE.Group(); this.dsoGroup.renderOrder = 4; this.scene.add(this.dsoGroup);
    this.dsoSprites = [];
    for (const o of this.sky.objects) if (o.kind === 'dso') {
      const col = o.type.includes('galaxy') ? 0xffd6f0 : o.type.includes('nebula') || o.type.includes('remnant') ? 0x9fffe0 : 0xcfe0ff;
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: col, transparent: true, depthTest: false, opacity: 0.8 }));
      const sizeDeg = Math.min(3, Math.max(0.25, parseFloat(o.dim) / 60 || 0.3));
      sp.userData = { o, sizeDeg }; this.dsoGroup.add(sp); this.dsoSprites.push(sp);
    }
  }

  loadTextures() {
    // Moon map ships with the app; other planet maps are optional (downloaded by the deploy workflow).
    const files = { Moon: 'textures/moon.jpg', Jupiter: 'textures/jupiter.jpg', Saturn: 'textures/saturn.jpg', Mars: 'textures/mars.jpg', Venus: 'textures/venus.jpg', Mercury: 'textures/mercury.jpg', Neptune: 'textures/neptune.jpg', Uranus: 'textures/uranus.jpg' };
    this.texturesReady = Promise.all(Object.entries(files).map(([name, url]) => new Promise((res) => {
      this.textureLoader.load(url, (t) => { t.colorSpace = THREE.SRGBColorSpace; const u = this.bodies[name].userData.mat.uniforms; u.uMap.value = t; u.uHasMap.value = 1; res(); }, undefined, () => res());
    })));
  }

  // ---------- per-update (positions changed)
  updatePositions() {
    const s = this.sky;
    for (let i = 0; i < s.starENU.length; i++) this.starPos[i] = s.starENU[i] * R_SKY;
    this.stars.geometry.attributes.position.needsUpdate = true;
    for (let i = 0; i < s.lineENU.length; i++) this.linePos[i] = s.lineENU[i] * R_SKY * 0.99;
    this.lines.geometry.attributes.position.needsUpdate = true;
    this.eclEQJ.forEach((v, i) => { const e = s.apparent(v); this.eclPos.set([e[0] * R_SKY * 0.98, e[1] * R_SKY * 0.98, e[2] * R_SKY * 0.98], i * 3); });
    this.ecliptic.geometry.attributes.position.needsUpdate = true; this.ecliptic.computeLineDistances();
    for (const sp of this.dsoSprites) { const d = sp.userData.o.dir; sp.position.set(d[0], d[1], d[2]).multiplyScalar(R_SKY * 0.985); }
    // Orientation of solar-system bodies
    for (const [name, g] of Object.entries(this.bodies)) {
      const o = s.byId.get(name); const L = s.sunLightDir(o);
      g.userData.mat.uniforms.uSun.value.set(...L);
      const fr = s.bodyFrame(o);
      if (fr) {
        const X = new THREE.Vector3(...fr.pm).normalize(), Y = new THREE.Vector3(...fr.pole).normalize();
        X.sub(Y.clone().multiplyScalar(X.dot(Y))).normalize();
        const Zv = new THREE.Vector3().crossVectors(X, Y);
        g.userData.mesh.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Zv));
      }
      if (g.userData.ring) g.userData.ring.material.uniforms.uSun.value.set(...L);
    }
    this.satTrailsDirty = true;
  }

  updateSats(list, selectedId, trails) {
    let n = 0;
    for (const o of list) {
      if (n >= 2000 || o.alt < -5) continue;
      const d = o.dir; this.satPos.set([d[0] * R_SKY * 0.9, d[1] * R_SKY * 0.9, d[2] * R_SKY * 0.9], n * 3);
      const c = o.visible ? [1, 0.95, 0.6] : o.sunlit ? [0.45, 0.85, 1] : [0.9, 0.35, 0.35];
      this.satCol.set(c, n * 3);
      this.satSize[n] = (o.famous ? 16 : o.isStation ? 12 : o.recent ? 6 : 8) * (o.id === selectedId ? 1.5 : 1);
      n++;
    }
    const g = this.satPoints.geometry; g.setDrawRange(0, n);
    g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = g.attributes.size.needsUpdate = true;
    if (trails) {
      this.trailGroup.clear();
      for (const t of trails) {
        const pts = t.pts.map((v) => new THREE.Vector3(...v).multiplyScalar(R_SKY * 0.9));
        const geo = new THREE.BufferGeometry().setFromPoints(pts);
        const cols = new Float32Array(pts.length * 4);
        for (let i = 0; i < pts.length; i++) { const f = i / (pts.length - 1); cols.set([0.5, 0.9, 1, 0.15 + 0.75 * Math.sin(f * Math.PI)], i * 4); }
        geo.setAttribute('color', new THREE.BufferAttribute(cols, 4));
        const line = new THREE.Line(geo, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, depthTest: false }));
        line.renderOrder = 14; this.trailGroup.add(line);
      }
    }
  }

  // ---------- camera
  setView(quaternion, fovV, w, h, dpr) {
    this.camera.quaternion.copy(quaternion);
    this.camera.fov = fovV; this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
    if (this.w !== w || this.h !== h || this.dpr !== dpr) { this.renderer.setPixelRatio(dpr); this.renderer.setSize(w, h, false); this.w = w; this.h = h; this.dpr = dpr; }
    this.camera.updateMatrixWorld();
  }

  setMode(mode) { this.mode = mode; }

  // Show support: hide individual catalog stars (e.g. while drawing them at past/future positions), dim the sky.
  setStarHidden(idx, hide) {
    const a = this.stars.geometry.attributes.mag; this.hiddenMag ||= new Map();
    if (hide && !this.hiddenMag.has(idx)) { this.hiddenMag.set(idx, a.array[idx]); a.array[idx] = 99; }
    else if (!hide && this.hiddenMag.has(idx)) { a.array[idx] = this.hiddenMag.get(idx); this.hiddenMag.delete(idx); }
    a.needsUpdate = true;
  }

  // px -> world size at distance r for current fov
  pxToWorld(px, r) { return 2 * r * Math.tan(this.camera.fov * D2R / 2) * px / this.h; }

  render(dt, opts = {}) {
    const heavy = opts.heavy ?? this.mode === '3d';
    const s = this.sky; this.clock += dt;
    const day = s.sunAlt > -0.833 ? 1 : s.sunAlt > -8 ? (s.sunAlt + 8) / 7.2 : 0;
    const zoomScale = Math.min(1.8, Math.max(0.8, Math.sqrt(60 / this.camera.fov)));
    const pr = this.renderer.getPixelRatio();
    Object.assign(this.starMat.uniforms, {});
    this.starMat.uniforms.uTime.value = this.clock;
    this.starMat.uniforms.uTwinkle.value = heavy ? 1 : 0;
    this.starMat.uniforms.uScale.value = zoomScale * pr * (heavy ? 1.1 : 1.15);
    this.starMat.uniforms.uLimit.value = (heavy ? 6.5 : 5.2) + Math.log2(60 / this.camera.fov) * 0.8;
    this.starMat.uniforms.uDay.value = this.forceNight ? 0 : day; this.starMat.uniforms.uDim.value = this.dim || 0;
    this.lines.visible = this.layers.constellations;
    this.lineMat.opacity = (heavy ? 0.45 : 0.3) * (1 - (this.dim || 0));
    this.grid.visible = this.layers.grid;
    this.ecliptic.visible = this.layers.ecliptic && heavy;
    this.ground.visible = this.groundOverride ?? (heavy || opts.ground || this.planetarium); this.horizon.visible = true;
    this.dsoGroup.visible = heavy && this.layers.dso;
    for (const sp of this.dsoSprites) { const w = Math.max(this.pxToWorld(18, R_SKY), 2 * R_SKY * Math.tan(sp.userData.sizeDeg * D2R / 2)); sp.scale.setScalar(w); }
    this.satPoints.visible = this.layers.sats; this.trailGroup.visible = this.layers.sats && heavy;
    this.satMat.uniforms.uTime.value = this.clock; this.satMat.uniforms.uBlink.value = heavy ? 1 : 0; this.satMat.uniforms.uScale.value = pr * (heavy ? 1 : 0.75);

    // bodies
    const hide = opts.hideBodies || new Set();
    for (const [name, g] of Object.entries(this.bodies)) {
      const o = s.byId.get(name);
      g.visible = heavy && !hide.has(name);
      if (!g.visible) continue;
      const trueR = R_BODY * Math.tan(o.angDiam * D2R / 2);
      const minPx = name === 'Moon' ? 14 : opts.photo ? 22 : 17;
      const r = Math.max(trueR, this.pxToWorld(minPx, R_BODY));
      g.position.set(...o.dir).multiplyScalar(R_BODY);
      g.userData.mesh.scale.setScalar(r);
      g.userData.mat.uniforms.uTime.value = this.clock;
      const glow = g.userData.glow; glow.position.set(0, 0, 0); glow.quaternion.copy(this.camera.quaternion); glow.scale.setScalar(r * (name === 'Moon' ? 3.0 : 4.5));
      glow.material.uniforms.uIntensity.value = name === 'Moon' ? 0.25 + 0.35 * (o.phase || 0) : 0.75;
      if (g.userData.ring) { const u = g.userData.ring.material.uniforms; u.uPlanetPos.value.copy(g.position); u.uPlanetR.value = r; }
    }
    const sunO = s.byId.get('Sun');
    this.sun.visible = heavy && !hide.has('Sun');
    if (this.sun.visible) {
      const coreR = Math.max(R_BODY * Math.tan(sunO.angDiam * D2R / 2), this.pxToWorld(14, R_BODY));
      this.sun.position.set(...sunO.dir).multiplyScalar(R_BODY); this.sun.quaternion.copy(this.camera.quaternion);
      this.sun.scale.setScalar(coreR * 8); this.sun.material.uniforms.uCore.value = 1 / 8 * 2; this.sun.material.uniforms.uTime.value = this.clock;
    }
    this.renderer.render(this.scene, this.camera);
  }
}
