// Observatory show player: drives the sky view, 2D highlight layers, narration, music,
// interactive questions and 3D stages, all on a pausable show clock.
import { Narrator, Music } from './audio.js';
import { D2R, R2D, norm180, norm360, clamp, enuToAltAz, esc } from '../util.js';

class Abort extends Error {}
const ease = { inOut: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2), out: (t) => 1 - Math.pow(1 - t, 3), lin: (t) => t };

export class ShowPlayer {
  constructor(host) {
    this.host = host; // { sky, scene, overlay, attitude, state, enter(), exit(), guideTo(o), stages }
    this.narrator = new Narrator(); this.music = new Music();
    this.layers = new Map(); this.anims = []; this.waiters = []; this.clock = 0;
    this.paused = false; this.active = false; this.warpYears = 0; this.hidden = new Set();
    this.view = { az: 0, alt: 30, fov: 60 };
    this.buildUI();
  }

  // ------------------------------------------------------------------ UI
  buildUI() {
    const el = document.createElement('div'); el.id = 'show'; el.className = 'hidden';
    el.innerHTML = `
      <div class="sh-top"><div class="sh-meta"><div class="sh-name"></div><div class="sh-chap"></div></div><div class="sh-dots"></div><button class="sh-x" aria-label="Exit show">✕</button></div>
      <div class="sh-year hidden"></div>
      <div class="sh-titlecard hidden"><div class="tc-kicker"></div><h1></h1><p></p></div>
      <div class="sh-prompt hidden"></div>
      <div class="sh-quiz hidden"></div>
      <div class="sh-bottom">
        <div class="sh-facts hidden"><div class="sh-card"></div><div class="sf-dots"></div></div>
        <div class="sh-caption"></div>
        <div class="sh-controls">
          <button data-c="prev" aria-label="Previous chapter">⏮</button>
          <button data-c="play" class="big" aria-label="Pause">⏸</button>
          <button data-c="next" aria-label="Next chapter">⏭</button>
          <button data-c="mute" aria-label="Mute">🔊</button>
          <button data-c="cc" aria-label="Captions">CC</button>
        </div>
      </div>`;
    document.querySelector('#app').appendChild(el);
    this.el = el; this.$ = (s) => el.querySelector(s);
    this.$('.sh-x').onclick = () => this.stop();
    el.querySelector('[data-c=play]').onclick = () => this.togglePause();
    el.querySelector('[data-c=prev]').onclick = () => this.jump(Math.max(0, this.chapterIdx - 1));
    el.querySelector('[data-c=next]').onclick = () => this.jump(this.chapterIdx + 1);
    el.querySelector('[data-c=mute]').onclick = (e) => { const m = !this.narrator.muted; this.narrator.muted = m; this.music.setMuted(m); e.currentTarget.textContent = m ? '🔇' : '🔊'; if (m) { if (this.curSpeech) { this.interrupted = true; this.curSpeech.cancel(); } } this.curClip?.setMuted(m); };
    el.querySelector('[data-c=cc]').onclick = (e) => { el.classList.toggle('nocc'); e.currentTarget.classList.toggle('off'); };
    // taps on the sky (for "tap the star" questions)
    el.addEventListener('pointerup', (e) => { if (e.target === el) this.onTap(e.clientX, e.clientY); });
  }

  // ------------------------------------------------------------------ lifecycle
  async play(show, startChapter = 0) {
    if (this.active) this.stop();
    this.show = show; this.active = true; this.paused = false; this.chapterIdx = startChapter;
    this.narrator.unlock(show.id); this.music.start(show.mood);
    this.host.enter(this);
    const v = this.host.attitude.viewAltAz(); this.view = { az: v.az, alt: v.alt, fov: this.host.currentFov() };
    this.el.classList.remove('hidden'); this.$('.sh-name').textContent = show.title;
    this.$('.sh-dots').innerHTML = show.chapters.map((c, i) => `<i data-i="${i}" title="${esc(c.title)}"></i>`).join('');
    this.$('.sh-dots').querySelectorAll('i').forEach((d) => d.onclick = () => this.jump(+d.dataset.i));
    this.setPlayIcon();
    const rawApi = this.api();
    while (this.active && this.chapterIdx < show.chapters.length) {
      const idx = this.chapterIdx; this.jumpTo = null;
      this.token = { aborted: false }; let abortRes; this.abortPromise = new Promise((r) => { abortRes = r; }); this.token.fire = abortRes;
      this.markChapter(idx);
      try {
        this.resetChapter();
        // Each chapter gets an API bound to its own token, so a chapter that was skipped or stopped can never touch the next one.
        const tok = this.token, api = {};
        for (const [k, v] of Object.entries(rawApi)) api[k] = typeof v === 'function' ? (...a) => { if (tok.aborted) throw new Abort(); return v(...a); } : v;
        await show.chapters[idx].run(api, this);
        if (this.active) this.chapterIdx = idx + 1;
      } catch (e) {
        if (!(e instanceof Abort)) { console.error(e); this.chapterIdx = idx + 1; }
        else if (this.jumpTo != null) this.chapterIdx = this.jumpTo; else return; // stopped
      }
    }
    if (this.active) await this.finale().catch(() => {});
  }

  stop() {
    if (!this.active) return;
    this.active = false; this.abort();
    this.narrator.cancel(); this.music.stop();
    this.clearAll(); this.setWarp(0); this.closeStages(); this.cards([]);
    this.el.classList.add('hidden');
    this.host.exit(this);
  }

  jump(i) { if (!this.active || !this.show) return; if (i >= this.show.chapters.length) i = this.show.chapters.length; this.jumpTo = i; this.paused = false; this.setPlayIcon(); this.abort(); }
  abort() {
    if (!this.token) return; this.token.aborted = true; this.token.fire?.();
    this.narrator.cancel(); this.curSpeech?.cancel?.(); this.curClip?.cancel?.();
    this.waiters.forEach((w) => w.resolve()); this.waiters = [];
    this.anims.forEach((a) => a.resolve()); this.anims = [];
    this.hidePrompt(); this.$('.sh-quiz').classList.add('hidden'); this.tapWaiter = null;
  }
  check() { if (!this.active || this.token?.aborted) throw new Abort(); }

  togglePause() {
    this.paused = !this.paused; this.setPlayIcon();
    if (this.paused) { if (this.curSpeech) { this.interrupted = true; this.curSpeech.cancel(); } this.curClip?.pause(); this.music.duck(true); }
    else { this.playWaiters?.forEach((r) => r()); this.playWaiters = []; this.curClip?.resume(); this.music.duck(false); }
  }
  setPlayIcon() { const b = this.el.querySelector('[data-c=play]'); b.textContent = this.paused ? '▶' : '⏸'; b.setAttribute('aria-label', this.paused ? 'Play' : 'Pause'); }
  whenPlaying() { if (!this.paused) return Promise.resolve(); return new Promise((r) => { (this.playWaiters ||= []).push(r); }); }

  markChapter(i) {
    this.$('.sh-chap').textContent = `${i + 1}/${this.show.chapters.length} · ${this.show.chapters[i]?.title || ''}`;
    this.$('.sh-dots').querySelectorAll('i').forEach((d, k) => { d.classList.toggle('done', k < i); d.classList.toggle('on', k === i); });
  }

  resetChapter() {
    this.clearAll(); this.setWarp(0); this.hideTitle(); this.cards([]); this.$('.sh-year').classList.add('hidden');
    // Keep a 3D stage alive across chapters that declare the same stage (no flicker); close the rest.
    const keep = this.show.chapters[this.chapterIdx]?.stage;
    this.stages = (this.stages || []).filter((s) => { if (s.name === keep) return true; s.dispose(); return false; });
    this.host.setDim(this.stages.length ? 1 : 0.35); this.host.setGround(false);
    if (this.timeBase != null) { this.host.state.timeOffset = this.timeBase; this.host.forceUpdate(); }
  }

  // ------------------------------------------------------------------ clock
  tick(dt) {
    if (!this.active) return;
    if (!this.paused) {
      this.clock += dt;
      for (const w of [...this.waiters]) if (this.clock >= w.t) { w.resolve(); this.waiters.splice(this.waiters.indexOf(w), 1); }
      for (const a of [...this.anims]) {
        const f = clamp((this.clock - a.t0) / a.dur, 0, 1); a.fn(a.ease(f));
        if (f >= 1) { a.resolve(); this.anims.splice(this.anims.indexOf(a), 1); }
      }
    }
    for (const l of this.layers.values()) if (l.pulse) l.phase = (l.phase || 0) + dt;
    const at = this.host.attitude; at.source = 'manual'; at.manualLocked = true; at.setManual(this.view.az, this.view.alt, true);
    this.host.state.fovOverride = this.view.fov;
    this.stages?.forEach((s) => s.tick?.(dt, this.paused));
  }
  // Fire-and-forget animations reject with Abort when a chapter is skipped; mark them handled so nothing leaks to the console.
  quiet(p) { p.catch(() => {}); return p; }
  wait(ms) { this.check(); return this.quiet(new Promise((r) => this.waiters.push({ t: this.clock + ms / 1000, resolve: r })).then(() => this.check())); }
  tween(sec, fn, e = ease.inOut) {
    this.check(); if (sec <= 0) { fn(1); return Promise.resolve(); }
    return this.quiet(new Promise((r) => this.anims.push({ t0: this.clock, dur: sec, fn, ease: e, resolve: r })).then(() => this.check()));
  }

  // ------------------------------------------------------------------ positions
  eqjOf(p) {
    const s = this.host.sky;
    if (Array.isArray(p)) return p;
    if (p.kind === 'star') {
      if (this.warpYears) {
        const dec = p.dec + p.pmdec / 3.6e6 * this.warpYears;
        const ra = (p.ra + p.pmra / 3.6e6 * this.warpYears / Math.cos(p.dec * D2R)) * D2R;
        const c = Math.cos(dec * D2R); return [c * Math.cos(ra), c * Math.sin(ra), Math.sin(dec * D2R)];
      }
      const k = p.idx * 3; return [s.starEQJ[k], s.starEQJ[k + 1], s.starEQJ[k + 2]];
    }
    if (p.eqj) return p.eqj;
    return s.enuToEQJ(p.dir);
  }
  enuOf(p) { if (p && p.kind && !p.eqj && p.kind !== 'star' && p.dir) return p.dir; return this.host.sky.apparent(this.eqjOf(p)); }
  centroid(points) { const v = [0, 0, 0]; points.forEach((p) => { const e = this.eqjOf(p); v[0] += e[0]; v[1] += e[1]; v[2] += e[2]; }); const l = Math.hypot(...v); return v.map((x) => x / l); }
  setWarp(years) {
    this.warpYears = years;
    const sc = this.host.scene;
    if (years && this.warpStars) { for (const s of this.warpStars) if (!this.hidden.has(s.idx)) { this.hidden.add(s.idx); sc.setStarHidden(s.idx, true); } }
    if (!years) { for (const i of this.hidden) sc.setStarHidden(i, false); this.hidden.clear(); }
  }

  // ------------------------------------------------------------------ API for show scripts
  api() {
    const P = this, sky = this.host.sky;
    const star = (name) => { const o = sky.stars.find((s) => s.proper === name); if (!o) throw new Error('No star ' + name); return o; };
    return {
      player: P, sky, star, wait: (ms) => P.wait(ms), tween: (s, fn, e) => P.tween(s, fn, e), ease,
      body: (n) => sky.byId.get(n), con: (abbr) => sky.constellations.find((c) => c.abbr === abbr),
      lat: () => sky.lat,
      title: (t, sub, kicker, ms = 3800) => P.title(t, sub, kicker, ms),
      say: (text) => P.say(text),
      sayWhile: (text, ...promises) => Promise.all([P.say(text), ...promises]),
      fly: (o) => P.fly(o),
      dim: (v, sec = 1.2) => { const from = P.host.getDim(); return P.tween(sec, (f) => P.host.setDim(from + (v - from) * f)); },
      ground: (on) => P.host.setGround(on),
      lines: (id, segs, opt = {}) => P.addLayer(id, { type: 'lines', segs, color: opt.color || '#7cffc4', width: opt.width || 3, progress: 0 }, opt.dur ?? 2, 'progress'),
      blob: (id, items, opt = {}) => P.addLayer(id, { type: 'blob', items, color: opt.color || 'rgba(220,215,255,0.55)', alpha: 0 }, opt.dur ?? 1.5, 'alpha'),
      halo: (id, pts, opt = {}) => P.addLayer(id, { type: 'halo', pts, color: opt.color || '#ffd166', r: opt.r || 16, pulse: opt.pulse !== false, alpha: 0 }, opt.dur ?? 0.6, 'alpha'),
      labels: (id, items, opt = {}) => P.addLayer(id, { type: 'labels', items, color: opt.color || '#ffffff', size: opt.size || 15, alpha: 0, stagger: opt.stagger || 0 }, opt.dur ?? (0.6 + (opt.stagger || 0) * items.length), 'alpha'),
      arrow: (id, pts, opt = {}) => P.addLayer(id, { type: 'arrow', pts, color: opt.color || '#ffd166', width: opt.width || 4, progress: 0, curve: opt.curve || 0 }, opt.dur ?? 2.5, 'progress'),
      text: (id, at, txt, opt = {}) => P.addLayer(id, { type: 'text', at, txt, color: opt.color || '#6fd3ff', size: opt.size || 18, spacing: opt.spacing ?? 6, alpha: 0 }, opt.dur ?? 1, 'alpha'),
      remove: (...ids) => ids.forEach((i) => P.layers.delete(i)),
      fade: (id, sec = 0.8) => { const l = P.layers.get(id); if (!l) return Promise.resolve(); const k = l.type === 'lines' || l.type === 'arrow' ? 'fadeA' : 'alpha'; const from = l[k] ?? 1; return P.tween(sec, (f) => { l[k] = from * (1 - f); }).then(() => P.layers.delete(id)); },
      clear: () => P.clearAll(),
      cards: (list) => P.cards(list),
      year: (txt) => { const y = P.$('.sh-year'); if (txt == null) y.classList.add('hidden'); else { y.textContent = txt; y.classList.remove('hidden'); } },
      warp: async (stars, toYears, sec) => { P.warpStars = stars; const from = P.warpYears; await P.tween(sec, (f) => P.setWarp(from + (toYears - from) * f || 1e-9), ease.inOut); },
      unwarp: () => P.setWarp(0),
      timeLapse: async (hours, sec) => { if (P.timeBase == null) P.timeBase = P.host.state.timeOffset; const from = P.host.state.timeOffset; await P.tween(sec, (f) => { P.host.state.timeOffset = from + hours * 3600e3 * f; P.host.forceUpdate(); }, ease.lin); },
      resetTime: () => { if (P.timeBase != null) { P.host.state.timeOffset = P.timeBase; P.host.forceUpdate(); } },
      askTap: (o) => P.askTap(o),
      quiz: (qs) => P.quiz(qs),
      prompt: (html, btn) => P.promptButton(html, btn),
      stage: (name, opts) => P.openStage(name, opts),
      sting: () => P.music.sting(),
      starB: (b) => { const o = sky.stars.find((s) => s.bayer === b); if (!o) throw new Error('No star ' + b); return o; },
      dso: (id) => sky.byId.get(id),
    };
  }

  addLayer(id, layer, sec, key) {
    this.check(); layer.fadeA = 1; this.layers.set(id, layer);
    return this.tween(sec, (f) => { layer[key] = f; }, key === 'progress' ? ease.inOut : ease.out);
  }
  clearAll() { this.layers.clear(); }

  // ------------------------------------------------------------------ narration & cards
  async say(text) {
    this.check();
    const sents = text.match(/[^.!?]+[.!?]+["”’)]?|[^.!?]+$/g)?.map((s) => s.trim()).filter(Boolean) || [text];
    const cap = this.$('.sh-caption');
    const render = (i) => { cap.innerHTML = sents.map((s, k) => `<span class="${k === i ? 'now' : k < i ? 'past' : ''}">${esc(s)}</span>`).join(' '); };
    if (this.narrator.hasClip(text) && !this.narrator.muted) {
      // Studio recording of the whole line; highlight sentences in proportion to their length.
      const ends = []; let acc = 0; const tot = sents.reduce((a, s) => a + s.length, 0); sents.forEach((s) => { acc += s.length; ends.push(acc / tot); });
      render(0); await this.whenPlaying(); this.check(); this.music.duck(true);
      const h = this.narrator.playClip(text); this.curClip = h;
      const iv = setInterval(() => { const p = h.progress(); const k = ends.findIndex((e) => p < e); render(k < 0 ? sents.length - 1 : k); }, 150);
      await Promise.race([h.promise, this.abortPromise]); clearInterval(iv); this.curClip = null; this.check();
      this.music.duck(false); await this.wait(350); return;
    }
    for (let i = 0; i < sents.length; i++) {
      render(i);
      for (;;) {
        await this.whenPlaying(); this.check();
        this.interrupted = false; this.music.duck(true);
        const h = this.narrator.speak(sents[i]); this.curSpeech = h;
        await Promise.race([h.promise, this.abortPromise]); this.curSpeech = null; this.check();
        if (this.interrupted || this.paused) continue; // paused mid-sentence: say it again on resume
        break;
      }
    }
    this.music.duck(false);
    await this.wait(300);
  }

  // Read a line without waiting (quiz questions): studio clip if recorded; device speech only if no studio voice exists at all.
  voice(text) {
    if (!text || this.narrator.muted) return;
    this.narrator.cancel();
    if (this.narrator.hasClip(text)) this.narrator.playClip(text);
    else if (!this.narrator.hasStudio) this.narrator.speak(text);
  }

  async title(t, sub, kicker, ms) {
    const tc = this.$('.sh-titlecard');
    tc.querySelector('h1').textContent = t; tc.querySelector('p').textContent = sub || ''; tc.querySelector('.tc-kicker').textContent = kicker || this.show.title;
    tc.classList.remove('hidden', 'out'); void tc.offsetWidth; tc.classList.add('in');
    await this.wait(ms); tc.classList.add('out'); await this.wait(600); this.hideTitle();
  }
  hideTitle() { const tc = this.$('.sh-titlecard'); tc.classList.add('hidden'); tc.classList.remove('in', 'out'); }

  // Fact cards live in a strip inside the caption panel (one at a time, auto-rotating), so they never cover the sky.
  cards(list) { this.facts = [...list]; this.factIdx = 0; this.renderFacts(true); }
  addCard(k) { (this.facts ||= []).push(k); this.factIdx = this.facts.length - 1; this.renderFacts(true); }
  renderFacts(reset) {
    const box = this.$('.sh-facts'), f = this.facts || [];
    clearInterval(this.factTimer);
    if (!f.length) { box.classList.add('hidden'); return; }
    box.classList.remove('hidden');
    const show = () => {
      const k = f[this.factIdx % f.length]; const c = box.querySelector('.sh-card');
      c.classList.remove('in'); void c.offsetWidth; c.classList.add('in');
      c.innerHTML = `<div class="sc-ic">${k.icon || '✨'}</div><div><b>${esc(k.title)}</b><span>${esc(k.text || '')}</span></div>`;
      box.querySelector('.sf-dots').innerHTML = f.length > 1 ? f.map((_, i) => `<i class="${i === this.factIdx % f.length ? 'on' : ''}"></i>`).join('') : '';
    };
    show();
    if (f.length > 1) this.factTimer = setInterval(() => { if (!this.paused) { this.factIdx = (this.factIdx + 1) % f.length; show(); } }, 5000);
    box.onclick = () => { this.factIdx = (this.factIdx + 1) % f.length; this.renderFacts(); };
  }

  // ------------------------------------------------------------------ camera moves
  async fly({ to, az, alt, fov, sec = 3 }) {
    this.check();
    let tAz = az, tAlt = alt;
    if (to) { const d = Array.isArray(to) && to.length === 3 && typeof to[0] === 'number' && !to.kind ? this.host.sky.apparent(to) : Array.isArray(to) ? this.host.sky.apparent(this.centroid(to)) : this.enuOf(to); const aa = enuToAltAz(d); tAz = aa.az; tAlt = aa.alt - (fov ?? this.view.fov) * 0.14; } // sit the subject a little above center, clear of the captions
    const a0 = this.view.az, al0 = this.view.alt, f0 = this.view.fov;
    const dAz = tAz == null ? 0 : norm180(tAz - a0), dAl = tAlt == null ? 0 : tAlt - al0, tf = fov ?? f0;
    // Zoom out a little mid-flight for a cinematic swoop on long moves
    const dist = Math.hypot(dAz * Math.cos(al0 * D2R), dAl); const swoop = Math.min(25, dist * 0.25);
    await this.tween(sec, (f) => {
      this.view.az = norm360(a0 + dAz * f); this.view.alt = clamp(al0 + dAl * f, -89, 89);
      this.view.fov = f0 + (tf - f0) * f + Math.sin(f * Math.PI) * swoop;
    });
  }

  // ------------------------------------------------------------------ interaction
  promptShow(html) { const p = this.$('.sh-prompt'); p.innerHTML = html; p.classList.remove('hidden'); }
  hidePrompt() { this.$('.sh-prompt').classList.add('hidden'); }
  async promptButton(html, btn = 'Continue') {
    this.check();
    this.promptShow(`${html}<button class="btn primary sh-go">${esc(btn)}</button>`);
    await Promise.race([new Promise((r) => { this.$('.sh-go').onclick = r; }), this.abortPromise]);
    this.hidePrompt(); this.check();
  }

  async askTap({ prompt, answer, radius = 48, hint, tries = 2 }) {
    this.check();
    this.promptShow(`<div class="sp-q">👆 ${esc(prompt)}</div><div class="sp-h"></div>`);
    let miss = 0;
    const result = await new Promise((resolve) => {
      this.tapWaiter = (x, y) => {
        const p = this.project(this.enuOf(answer));
        if (p && Math.hypot(p.x - x, p.y - y) < radius) { resolve(true); return; }
        miss++; this.$('.sp-h').textContent = miss >= tries ? '' : (hint || 'Not quite. Try again!');
        this.layers.set('_miss', { type: 'ping', x, y, t: this.clock, color: '#ff6b6b' });
        navigator.vibrate?.(30);
        if (miss >= tries) resolve(false);
      };
      this.abortPromise.then(() => resolve(null));
    });
    this.tapWaiter = null; this.hidePrompt(); this.check();
    if (result) { this.music.sting(); navigator.vibrate?.([40, 30, 60]); this.layers.set('_hit', { type: 'ping', at: answer, t: this.clock, color: '#7cffc4' }); }
    return result;
  }
  onTap(x, y) { this.tapWaiter?.(x, y); }

  async quiz(questions) {
    let score = 0;
    for (let qi = 0; qi < questions.length; qi++) {
      const q = questions[qi]; this.check();
      const box = this.$('.sh-quiz');
      box.innerHTML = `<div class="qz-n">Question ${qi + 1} of ${questions.length}</div><div class="qz-q">${esc(q.q)}</div>${q.options.map((o, i) => `<button class="qz-o" data-i="${i}">${esc(o)}</button>`).join('')}<div class="qz-x"></div>`;
      box.classList.remove('hidden');
      this.voice(q.q);
      const pick = await Promise.race([new Promise((r) => box.querySelectorAll('.qz-o').forEach((b) => b.onclick = () => r(+b.dataset.i))), this.abortPromise.then(() => -1)]);
      this.check(); this.narrator.cancel();
      const ok = pick === q.answer; if (ok) { score++; this.music.sting(); }
      box.querySelectorAll('.qz-o').forEach((b, i) => { b.disabled = true; b.classList.add(i === q.answer ? 'right' : i === pick ? 'wrong' : 'dim'); });
      this.voice(q.explain);
      box.querySelector('.qz-x').innerHTML = `<b>${ok ? '✅ Correct!' : '❌ Not quite.'}</b> ${esc(q.explain || '')}<button class="btn primary qz-next">${qi + 1 < questions.length ? 'Next question' : 'See my score'}</button>`;
      await Promise.race([new Promise((r) => { box.querySelector('.qz-next').onclick = r; }), this.abortPromise]); this.check();
    }
    const box = this.$('.sh-quiz');
    const stars = '⭐'.repeat(score) + '☆'.repeat(questions.length - score);
    box.innerHTML = `<div class="qz-score">${stars}</div><div class="qz-q">You got ${score} of ${questions.length}!</div><p>${score === questions.length ? 'Perfect score. You’re ready to show your friends.' : 'Nice work. Replay any chapter with the ⏮ ⏭ buttons.'}</p><button class="btn primary qz-next">Continue</button>`;
    if (score === questions.length) this.music.sting();
    this.host.onQuiz?.(this.show, score, questions.length);
    await Promise.race([new Promise((r) => { box.querySelector('.qz-next').onclick = r; }), this.abortPromise]);
    box.classList.add('hidden'); this.check();
    return score;
  }

  async finale() {
    this.markChapter(this.show.chapters.length - 1);
    this.$('.sh-dots').querySelectorAll('i').forEach((d) => d.classList.add('done'));
    this.host.onShowDone?.(this.show);
    const t = this.show.findTarget?.(this.host.sky);
    const box = this.$('.sh-quiz');
    box.innerHTML = `<div class="qz-score">🔭</div><div class="qz-q">${esc(this.show.title)}: complete</div><p>${esc(this.show.outro || 'Now go see it for yourself.')}</p>
      ${t ? `<button class="btn primary" data-f="find">🧭 Go find it now</button>` : ''}<button class="btn" data-f="replay">↻ Watch again</button><button class="btn" data-f="exit">Back to the sky</button>`;
    box.classList.remove('hidden');
    const f = await new Promise((r) => box.querySelectorAll('[data-f]').forEach((b) => b.onclick = () => r(b.dataset.f)));
    box.classList.add('hidden');
    if (f === 'replay') { const s = this.show; this.stop(); setTimeout(() => this.play(s), 50); return; }
    this.stop();
    if (f === 'find' && t) this.host.guideTo(t);
  }

  // ------------------------------------------------------------------ 3D stages
  async openStage(name, opts) {
    this.check(); const tok = this.token;
    const old = (this.stages || []).find((s) => s.name === name);
    if (old) { old.reset?.(opts || {}); return old; }
    const factory = this.host.stages[name]; const st = factory(this, opts || {}); st.name = name;
    (this.stages ||= []).push(st);
    await st.ready; if (tok.aborted) throw new Abort(); return st;
  }
  closeStages() { (this.stages || []).forEach((s) => s.dispose()); this.stages = []; }

  // ------------------------------------------------------------------ drawing (2D overlay)
  project(enu) {
    const cam = this.host.scene.camera; const p = this.host.overlay.project(cam, enu);
    return p.behind ? null : p;
  }
  draw(ctx) {
    if (!this.active) return;
    for (const [id, l] of this.layers) {
      ctx.save();
      if (l.type === 'lines') this.drawLines(ctx, l);
      else if (l.type === 'arrow') this.drawArrow(ctx, l);
      else if (l.type === 'halo') this.drawHalo(ctx, l);
      else if (l.type === 'blob') this.drawBlob(ctx, l);
      else if (l.type === 'labels') this.drawLabels(ctx, l);
      else if (l.type === 'text') this.drawText(ctx, l);
      else if (l.type === 'ping') { this.drawPing(ctx, l); if (this.clock - l.t > 1.2) this.layers.delete(id); }
      ctx.restore();
    }
  }
  glow(ctx, color, w, blur = 14) { ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.shadowColor = color; ctx.shadowBlur = blur; }
  drawLines(ctx, l) {
    const n = l.segs.length; const total = l.progress * n;
    ctx.globalAlpha = l.fadeA ?? 1; this.glow(ctx, l.color, l.width);
    for (let i = 0; i < n; i++) {
      const f = clamp(total - i, 0, 1); if (f <= 0) break;
      const a = this.project(this.enuOf(l.segs[i][0])), b = this.project(this.enuOf(l.segs[i][1])); if (!a || !b) continue;
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(a.x + (b.x - a.x) * f, a.y + (b.y - a.y) * f); ctx.stroke();
    }
    // star dots on top of the lines
    ctx.shadowBlur = 18; ctx.fillStyle = '#fff';
    for (let i = 0; i < Math.min(n, Math.ceil(total)); i++) for (const pt of l.segs[i]) { const p = this.project(this.enuOf(pt)); if (!p) continue; const r = pt.mag != null ? clamp(4.5 - pt.mag * 0.8, 1.5, 6) : 3; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 7); ctx.fill(); }
  }
  pathPoints(l) {
    // great-circle (or curved) path through the given points, sampled in ENU
    const pts = l.pts.map((p) => this.enuOf(p)); const out = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      for (let k = 0; k <= 24; k++) {
        const t = k / 24; let v = slerp(a, b, t);
        if (l.curve) { const n = cross(a, b); const nl = Math.hypot(...n) || 1; const s = Math.sin(t * Math.PI) * l.curve; v = v.map((x, j) => x + n[j] / nl * s); }
        out.push(v);
      }
    }
    return out;
  }
  drawArrow(ctx, l) {
    const path = this.pathPoints(l).map((v) => this.project(v));
    const m = Math.floor((path.length - 1) * l.progress); if (m < 1) return;
    ctx.globalAlpha = l.fadeA ?? 1; this.glow(ctx, l.color, l.width); ctx.setLineDash([2, 10]);
    ctx.beginPath(); let started = false;
    for (let i = 0; i <= m; i++) { const p = path[i]; if (!p) { started = false; continue; } if (!started) { ctx.moveTo(p.x, p.y); started = true; } else ctx.lineTo(p.x, p.y); }
    ctx.stroke(); ctx.setLineDash([]);
    const p1 = path[m], p0 = path[Math.max(0, m - 2)];
    if (p1 && p0) { const ang = Math.atan2(p1.y - p0.y, p1.x - p0.x); ctx.fillStyle = l.color; ctx.translate(p1.x, p1.y); ctx.rotate(ang); ctx.beginPath(); ctx.moveTo(12, 0); ctx.lineTo(-8, -9); ctx.lineTo(-8, 9); ctx.closePath(); ctx.fill(); }
  }
  // Soft glowing patch (for things the star renderer doesn't draw, like the Magellanic Clouds). Size in degrees.
  drawBlob(ctx, l) {
    ctx.globalAlpha = l.alpha; ctx.globalCompositeOperation = 'lighter';
    const pxPerDeg = innerHeight / this.view.fov;
    for (const b of l.items) {
      const p = this.project(this.enuOf(b.at)); if (!p) continue; const r = b.deg * pxPerDeg;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(b.rot || 0); ctx.scale(1, b.squash || 1);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, l.color); g.addColorStop(0.45, l.color.replace(/[\d.]+\)$/, '0.35)')); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.restore();
    }
  }
  drawHalo(ctx, l) {
    const pulse = l.pulse ? 1 + Math.sin((l.phase || 0) * 3) * 0.12 : 1;
    ctx.globalAlpha = l.alpha; this.glow(ctx, l.color, 2.5, 16);
    for (const pt of l.pts) { const p = this.project(this.enuOf(pt)); if (!p) continue; ctx.beginPath(); ctx.arc(p.x, p.y, l.r * pulse, 0, 7); ctx.stroke(); }
  }
  drawLabels(ctx, l) {
    ctx.font = `700 ${l.size}px system-ui, sans-serif`; ctx.textBaseline = 'middle';
    l.items.forEach((it, i) => {
      const a = l.stagger ? clamp((l.alpha * (0.6 + l.stagger * l.items.length) - i * l.stagger) / 0.6, 0, 1) : l.alpha;
      if (a <= 0) return; const p = this.project(this.enuOf(it.at)); if (!p) return;
      let dx = it.dx ?? 12; const dy = it.dy ?? -12; ctx.globalAlpha = a;
      const tw = Math.max(ctx.measureText(it.text).width, it.sub ? ctx.measureText(it.sub).width * 0.85 : 0);
      if (dx > 0 && p.x + dx + tw > this.host.overlay.w - 6) dx = -dx; // flip to the left near the right edge
      ctx.textAlign = dx < 0 ? 'right' : 'left';
      ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(0,0,0,0.8)'; ctx.lineJoin = 'round'; ctx.strokeText(it.text, p.x + dx, p.y + dy);
      ctx.fillStyle = it.color || l.color; ctx.shadowColor = it.color || l.color; ctx.shadowBlur = 8; ctx.fillText(it.text, p.x + dx, p.y + dy); ctx.shadowBlur = 0;
      if (it.sub) { ctx.font = `500 ${l.size - 3}px system-ui, sans-serif`; ctx.fillStyle = 'rgba(230,238,255,0.85)'; ctx.fillText(it.sub, p.x + dx, p.y + dy + l.size + 2); ctx.font = `700 ${l.size}px system-ui, sans-serif`; }
    });
  }
  drawText(ctx, l) {
    const p = this.project(this.enuOf(l.at)); if (!p) return;
    ctx.globalAlpha = l.alpha; ctx.font = `800 ${l.size}px system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.letterSpacing = l.spacing + 'px'; ctx.fillStyle = l.color; ctx.shadowColor = l.color; ctx.shadowBlur = 16; ctx.fillText(l.txt, p.x, p.y);
  }
  drawPing(ctx, l) {
    const p = l.at ? this.project(this.enuOf(l.at)) : { x: l.x, y: l.y }; if (!p) return;
    const f = clamp((this.clock - l.t) / 1.2, 0, 1); this.glow(ctx, l.color, 3); ctx.globalAlpha = 1 - f;
    ctx.beginPath(); ctx.arc(p.x, p.y, 10 + f * 50, 0, 7); ctx.stroke();
  }
}

function slerp(a, b, t) {
  const d = clamp(a[0] * b[0] + a[1] * b[1] + a[2] * b[2], -1, 1); const th = Math.acos(d);
  if (th < 1e-6) return a.slice(); const s = Math.sin(th);
  const k1 = Math.sin((1 - t) * th) / s, k2 = Math.sin(t * th) / s;
  return [a[0] * k1 + b[0] * k2, a[1] * k1 + b[1] * k2, a[2] * k1 + b[2] * k2];
}
function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
export { slerp };
