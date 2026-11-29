// Narration (recorded studio clips when available, otherwise the Web Speech API) and a generative ambient music bed.
import { lineId } from './hash.js';

export class Narrator {
  constructor() {
    this.synth = typeof window !== 'undefined' ? window.speechSynthesis : null;
    this.enabled = !!this.synth;
    this.muted = false;
    this.voice = null;
    this.rate = 0.96;
    this.clips = {};
    fetch('voice/manifest.json').then((r) => (r.ok ? r.json() : {})).then((m) => { this.clips = m || {}; }).catch(() => {});
    if (this.synth) {
      const pick = () => { this.voice = pickVoice(this.synth.getVoices()); };
      pick(); this.synth.onvoiceschanged = pick;
    }
  }
  // iOS requires speech to be started from a user tap once.
  unlock() { if (!this.synth) return; try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; this.synth.speak(u); } catch { /* ignore */ } }
  cancel() { try { this.synth?.cancel(); } catch { /* ignore */ } if (this.audio) { this.audio.pause(); this.audio = null; } }
  hasClip(text) { return !!this.clips[lineId(text)]; }

  // Play a recorded clip for a whole line. Returns { promise, pause, resume, cancel, progress() }.
  playClip(text) {
    const a = new Audio('voice/' + this.clips[lineId(text)]); this.audio = a; a.muted = this.muted;
    let done; const promise = new Promise((r) => { done = r; });
    const fin = () => { a.onended = a.onerror = null; done(); };
    a.onended = fin; a.onerror = fin;
    a.play().catch(fin);
    return { promise, pause: () => a.pause(), resume: () => a.play().catch(fin), cancel: () => { a.pause(); fin(); },
      progress: () => (a.duration ? a.currentTime / a.duration : 0), setMuted: (m) => { a.muted = m; } };
  }

  // Speak one sentence; resolves when finished (or on a timeout fallback).
  speak(text) {
    const est = 900 + text.split(/\s+/).length * 400; // ~150 wpm, used as fallback timing
    if (!this.enabled || this.muted) return { promise: delay(est), cancel: () => {} };
    let done; const promise = new Promise((r) => { done = r; });
    const u = new SpeechSynthesisUtterance(text);
    if (this.voice) u.voice = this.voice;
    u.rate = this.rate; u.pitch = 1; u.lang = this.voice?.lang || 'en-US';
    let finished = false; const fin = () => { if (!finished) { finished = true; clearTimeout(guard); done(); } };
    u.onend = fin; u.onerror = fin;
    const guard = setTimeout(fin, est * 2.2 + 3000); // some browsers never fire onend
    this.synth.speak(u);
    return { promise, cancel: () => { finished = true; clearTimeout(guard); this.cancel(); done(); } };
  }
}

function pickVoice(voices) {
  const en = voices.filter((v) => /^en[-_]/i.test(v.lang));
  const score = (v) => {
    let s = 0; const n = v.name.toLowerCase();
    if (/premium|enhanced|neural|natural/.test(n)) s += 50;
    if (/samantha|ava|allison|evan|nathan|zoe|daniel|serena|google us english|google uk english female|aria|jenny|guy/.test(n)) s += 25;
    if (/en[-_]us/i.test(v.lang)) s += 10; if (/en[-_]gb/i.test(v.lang)) s += 6;
    if (v.localService) s += 3;
    if (/compact|novelty|whisper|bells|bad news|boing|bubbles|cellos|zarvox|trinoids|albert|jester|organ|superstar|wobble|fred|junior|ralph|kathy|bahh/.test(n)) s -= 100;
    return s;
  };
  return en.sort((a, b) => score(b) - score(a))[0] || voices[0] || null;
}
const delay = (ms) => new Promise((r) => setTimeout(r, ms));

// Soft evolving pad: detuned oscillators -> lowpass -> synthetic reverb, slow chord changes.
export class Music {
  constructor() { this.ctx = null; this.on = false; this.muted = false; }
  start(mood = 'wonder') {
    if (this.on) return;
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    const ctx = this.ctx || (this.ctx = new AC());
    ctx.resume?.();
    this.master = ctx.createGain(); this.master.gain.value = 0;
    this.master.connect(ctx.destination);
    const verb = ctx.createConvolver(); verb.buffer = impulse(ctx, 4.5);
    const wet = ctx.createGain(); wet.gain.value = 0.55; verb.connect(wet).connect(this.master);
    const dry = ctx.createGain(); dry.gain.value = 0.45; dry.connect(this.master);
    this.filter = ctx.createBiquadFilter(); this.filter.type = 'lowpass'; this.filter.frequency.value = 900; this.filter.Q.value = 0.4;
    this.filter.connect(verb); this.filter.connect(dry);
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.05; const lg = ctx.createGain(); lg.gain.value = 350; lfo.connect(lg).connect(this.filter.frequency); lfo.start();
    this.voices = [];
    for (let i = 0; i < 4; i++) {
      const g = ctx.createGain(); g.gain.value = 0.0; g.connect(this.filter);
      const o1 = ctx.createOscillator(), o2 = ctx.createOscillator();
      o1.type = 'sine'; o2.type = 'triangle'; o2.detune.value = 7;
      o1.connect(g); o2.connect(g); o1.start(); o2.start();
      this.voices.push({ g, o1, o2 });
    }
    // occasional high shimmer notes
    this.chords = mood === 'cosmic'
      ? [[38, 45, 50, 57], [36, 43, 48, 55], [41, 48, 53, 60], [33, 40, 45, 52]]
      : [[45, 52, 57, 64], [41, 48, 53, 60], [43, 50, 55, 62], [40, 47, 52, 59]];
    this.ci = 0; this.on = true;
    this.master.gain.linearRampToValueAtTime(this.muted ? 0 : 0.16, ctx.currentTime + 3);
    this.nextChord(); this.timer = setInterval(() => this.nextChord(), 9000);
    this.shimmer = setInterval(() => this.ping(), 4300);
  }
  nextChord() {
    const ctx = this.ctx, t = ctx.currentTime; const ch = this.chords[this.ci++ % this.chords.length];
    this.voices.forEach((v, i) => {
      const f = 440 * Math.pow(2, (ch[i] - 69) / 12);
      v.o1.frequency.setTargetAtTime(f, t, 1.2); v.o2.frequency.setTargetAtTime(f * 2, t, 1.2);
      v.g.gain.setTargetAtTime(0.05 + (i === 0 ? 0.03 : 0), t, 1.5);
    });
  }
  ping() {
    if (!this.on || Math.random() < 0.35) return;
    const ctx = this.ctx, t = ctx.currentTime; const ch = this.chords[(this.ci + 3) % this.chords.length];
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine';
    o.frequency.value = 440 * Math.pow(2, (ch[Math.floor(Math.random() * 4)] + 24 - 69) / 12);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.025, t + 0.05); g.gain.exponentialRampToValueAtTime(0.0001, t + 3.5);
    o.connect(g).connect(this.filter); o.start(t); o.stop(t + 3.6);
  }
  duck(on) { if (!this.on) return; this.master.gain.setTargetAtTime(this.muted ? 0 : on ? 0.09 : 0.16, this.ctx.currentTime, 0.4); }
  sting() { // little chime for correct answers / reveals
    if (!this.ctx || this.muted) return; const ctx = this.ctx, t = ctx.currentTime;
    [76, 81, 88].forEach((n, i) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = 440 * Math.pow(2, (n - 69) / 12);
      g.gain.setValueAtTime(0, t + i * 0.09); g.gain.linearRampToValueAtTime(0.08, t + i * 0.09 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.09 + 1.6);
      o.connect(g).connect(ctx.destination); o.start(t + i * 0.09); o.stop(t + i * 0.09 + 1.7); });
  }
  setMuted(m) { this.muted = m; if (this.on) this.master.gain.setTargetAtTime(m ? 0 : 0.16, this.ctx.currentTime, 0.3); }
  stop() {
    if (!this.on) return; this.on = false; clearInterval(this.timer); clearInterval(this.shimmer);
    const ctx = this.ctx, m = this.master; m.gain.setTargetAtTime(0, ctx.currentTime, 0.5);
    const vs = this.voices; setTimeout(() => { vs.forEach((v) => { try { v.o1.stop(); v.o2.stop(); } catch { /* */ } }); m.disconnect(); }, 2500);
  }
}
function impulse(ctx, sec) {
  const len = ctx.sampleRate * sec, b = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
  return b;
}
