// Progress tracking: shows watched, quiz scores, objects spotted in the real sky, badges and the beginner path.
import { store } from './util.js';

const KEY = 'progress';
const blank = () => ({ shows: {}, spotted: {}, cons: {}, badges: {}, nights: [], flags: {}, stickers: {} });
export const BADGES = [
  { id: 'first-show', icon: '🎬', name: 'First Light', desc: 'Watch your first Observatory show' },
  { id: 'quiz-whiz', icon: '🧠', name: 'Quiz Whiz', desc: 'Get a perfect score on a show quiz' },
  { id: 'scholar', icon: '📚', name: 'Sky Scholar', desc: 'Finish 10 shows' },
  { id: 'graduate', icon: '🎓', name: 'Observatory Graduate', desc: 'Finish every show' },
  { id: 'moon', icon: '🌙', name: 'Moonwatcher', desc: 'Spot the Moon in the real sky' },
  { id: 'planets3', icon: '🪐', name: 'Planet Hunter', desc: 'Spot 3 planets' },
  { id: 'planets5', icon: '🌟', name: 'Planet Master', desc: 'Spot all 5 naked-eye planets' },
  { id: 'iss', icon: '🛰️', name: 'Station Spotter', desc: 'Catch a space station flying over' },
  { id: 'polaris', icon: '🧭', name: 'True North', desc: 'Find Polaris, the North Star' },
  { id: 'deepsky', icon: '🌌', name: 'Deep Diver', desc: 'Spot a galaxy, nebula or star cluster' },
  { id: 'cons5', icon: '✨', name: 'Star Hopper', desc: 'Spot 5 constellations' },
  { id: 'cons12', icon: '🌠', name: 'Zodiac Rider', desc: 'Spot 12 constellations' },
  { id: 'cons30', icon: '🏅', name: 'Sky Navigator', desc: 'Spot 30 constellations' },
  { id: 'cons88', icon: '👑', name: 'Master of the Sky', desc: 'Spot all 88 constellations' },
  { id: 'nights3', icon: '🔥', name: 'Hooked', desc: 'Spot things on 3 different nights' },
  { id: 'owl', icon: '🦉', name: 'Night Owl', desc: 'Stargaze after midnight' },
  { id: 'photo', icon: '📸', name: 'Astrophotographer', desc: 'Take a labeled sky photo' },
  { id: 'time', icon: '🕰️', name: 'Time Traveler', desc: 'Use time travel to see another sky' },
  { id: 'calendar', icon: '📅', name: 'Event Chaser', desc: 'Add a sky event to your calendar' },
  { id: 'first-night', icon: '🏆', name: 'First Night Out', desc: 'Complete the beginner path' },
];
const NAKED = ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn'];

export class Progress {
  constructor({ showIds = [], onBadge } = {}) {
    this.p = Object.assign(blank(), store.get(KEY, {}));
    this.showIds = new Set(showIds); this.totalShows = showIds.length; this.onBadge = onBadge;
  }
  save() { store.set(KEY, this.p); }
  showsDone() { return Object.entries(this.p.shows).filter(([id, s]) => s.done && this.showIds.has(id)).length; }
  sticker(id) { this.p.stickers ||= {}; const first = !this.p.stickers[id]; this.p.stickers[id] ||= Date.now(); this.save(); return first; }
  stickers() { return Object.keys(this.p.stickers || {}); }
  consCount() { return Object.keys(this.p.cons).length; }
  planetsSpotted() { return NAKED.filter((n) => this.p.spotted[n]); }
  has(id) { return !!this.p.badges[id]; }

  showDone(id) { (this.p.shows[id] ||= {}).done = Date.now(); this.save(); this.check(); }
  quiz(id, score, total) {
    const s = (this.p.shows[id] ||= {}); s.best = Math.max(s.best || 0, score); s.total = total; this.save();
    if (score === total && total > 0) this.award('quiz-whiz'); this.check();
  }
  // o: a sky object; real = true when spotted with the phone pointed at the real sky
  spot(o, con) {
    if (!o) return;
    const id = o.kind === 'star' ? (o.proper || o.id) : o.kind === 'sat' ? (o.norad === 25544 || o.norad === 48274 ? 'station' : 'sat') : o.id;
    const first = !this.p.spotted[id];
    this.p.spotted[id] ||= Date.now();
    if (o.kind === 'dso') this.p.spotted._dso ||= Date.now();
    const c = con || (o.kind === 'const' ? o.abbr : o.con);
    let newCon = false; if (c && !this.p.cons[c]) { this.p.cons[c] = Date.now(); newCon = true; }
    const night = nightKey(new Date()); if (!this.p.nights.includes(night)) this.p.nights.push(night);
    const h = new Date().getHours(); if (h >= 0 && h < 4) this.award('owl');
    this.save(); this.check();
    return { first, newCon };
  }
  flag(k) { if (!this.p.flags[k]) { this.p.flags[k] = Date.now(); this.save(); } if (k === 'photo' || k === 'time' || k === 'calendar') this.award(k); }

  check() {
    const P = this.p, n = this.showsDone(), cons = this.consCount(), pl = this.planetsSpotted().length;
    if (n >= 1) this.award('first-show');
    if (n >= 10) this.award('scholar');
    if (this.totalShows && n >= this.totalShows) this.award('graduate');
    if (P.spotted.Moon) this.award('moon');
    if (pl >= 3) this.award('planets3');
    if (pl >= 5) this.award('planets5');
    if (P.spotted.station) this.award('iss');
    if (P.spotted.Polaris) this.award('polaris');
    if (P.spotted._dso) this.award('deepsky');
    if (cons >= 5) this.award('cons5');
    if (cons >= 12) this.award('cons12');
    if (cons >= 30) this.award('cons30');
    if (cons >= 88) this.award('cons88');
    if (P.nights.length >= 3) this.award('nights3');
    if (this.pathSteps().every((s) => s.done)) this.award('first-night');
  }
  award(id) {
    if (this.p.badges[id]) return;
    this.p.badges[id] = Date.now(); this.save();
    const b = BADGES.find((x) => x.id === id); if (b) this.onBadge?.(b);
  }

  // The "first night out" beginner path
  pathSteps() {
    const P = this.p;
    const brightSpotted = P.spotted.Moon || this.planetsSpotted().length > 0;
    return [
      { id: 'watch', icon: '🎬', title: 'Watch the Big Dipper show', desc: 'Learn the most famous star pattern in the northern sky.', done: !!P.shows.bigdipper?.done, action: 'show:bigdipper' },
      { id: 'polaris', icon: '🧭', title: 'Find Polaris for real', desc: 'Follow the arrow to the North Star, then hold your phone on it.', done: !!P.spotted.Polaris, action: 'find:Polaris' },
      { id: 'bright', icon: '🪐', title: 'Spot the Moon or a planet', desc: 'Tonight’s list shows what is up. Tap Find it and follow the arrow.', done: !!brightSpotted, action: 'tonight' },
      { id: 'quiz', icon: '🧠', title: 'Ace a quiz', desc: 'Finish any show and get every quiz question right.', done: !!P.badges['quiz-whiz'], action: 'shows' },
      { id: 'cons', icon: '✨', title: 'Spot 3 constellations', desc: `Point at the sky and tap a pattern of stars. ${Math.min(3, this.consCount())} of 3 so far.`, done: this.consCount() >= 3, action: 'tonight' },
    ];
  }
  reset() { this.p = blank(); this.save(); }
}
// Group spots after midnight with the evening before.
function nightKey(d) { const x = new Date(d.getTime() - 12 * 3600e3); return x.toISOString().slice(0, 10); }
