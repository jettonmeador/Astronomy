// Sky Guide hub: Tonight, the events calendar, progress & badges, and alerts.
import { tonight, calendar, icsFor, visiblePasses, moonIcon } from './skyplan.js';
import { BADGES } from './progress.js';
import { esc, store } from './util.js';
import { newsHTML, bindNews } from './news.js';

const TABS = [['tonight', '🌙', 'Tonight'], ['events', '📅', 'Events'], ['progress', '🏆', 'Progress'], ['alerts', '🔔', 'Alerts']];
const ALERT_KINDS = [['sat', '🛰️', 'Space station flyovers', 'ISS and Tiangong passes you can see'], ['meteor', '☄️', 'Meteor showers', 'The night of each peak'],
  ['eclipse', '🌘', 'Eclipses', 'Lunar and solar eclipses'], ['planet', '🪐', 'Planet highlights', 'Oppositions, best views and planet meetups'], ['moon', '🌕', 'Full & new moons', 'With traditional moon names']];
const fmtDay = (d) => d.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });
const fmtTime = (d) => d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

export class SkyGuide {
  constructor(ctx) { this.ctx = ctx; this.tab = 'tonight'; this.calCache = null; this.alerts = Object.assign({ sat: true, meteor: true, eclipse: true, planet: true, moon: false, heads: true }, store.get('alerts', {})); }

  open(tab = this.tab) {
    this.tab = tab; const { openSheet } = this.ctx;
    const body = document.querySelector('#sheet .sheet-body');
    body.innerHTML = `<div class="set guide"><div class="card-head"><div class="badge">🔭</div><div><h2>Sky Guide</h2><div class="sub">What’s up, what’s coming, and how far you’ve come</div></div></div>
      <div class="gtabs">${TABS.map(([k, i, l]) => `<button data-tab="${k}" class="${k === tab ? 'on' : ''}"><span>${i}</span>${l}</button>`).join('')}</div><div class="gbody"></div></div>`;
    openSheet();
    body.querySelectorAll('[data-tab]').forEach((b) => b.onclick = () => { this.tab = b.dataset.tab; body.querySelectorAll('[data-tab]').forEach((x) => x.classList.toggle('on', x === b)); this.render(); });
    this.render();
  }
  get body() { return document.querySelector('#sheet .gbody'); }
  render() {
    const el = this.body; if (!el) return;
    el.innerHTML = '<p class="gload">Working it out…</p>';
    // let the sheet paint first, the calendar takes a moment
    setTimeout(() => { try { this['render_' + this.tab](el); } catch (e) { console.error(e); el.innerHTML = `<p>Something went wrong: ${esc(e.message)}</p>`; } }, 30);
  }

  // ------------------------------------------------------------------ Tonight
  tonightData() {
    const { sky, sats, shows, now } = this.ctx;
    const k = Math.floor(now().getTime() / 600e3) + ':' + sky.lat.toFixed(2) + ':' + (sats.list.length);
    if (this.tnKey !== k) { this.tn = tonight({ sky, sats, shows, now: now() }); this.tnKey = k; }
    return this.tn;
  }
  render_tonight(el) {
    const tn = this.tonightData(), w = tn.win;
    const sunLine = w.darkNow ? `It’s dark now. Dawn twilight starts at ${fmtTime(w.end)}.` : `Sunset ${w.sunset ? fmtTime(w.sunset) : '—'} · dark by ${fmtTime(w.start)} · dawn ${fmtTime(w.end)}`;
    const safari = this.ctx.state.kids ? tn.items.filter((i) => ['moon', 'planet', 'const'].includes(i.kind)).slice(0, 5) : [];
    const stickers = new Set(this.ctx.progress.stickers());
    el.innerHTML = (safari.length ? `<div class="safari"><div class="sf-h">🦁 Star Safari</div><p>Can you find all of these tonight? Tap one, follow the arrow, and earn a sticker!</p>
      <div class="sf-list">${safari.map((it, i) => `<button class="sf-it ${stickers.has(it.id) ? 'got' : ''}" data-sf="${i}"><span>${stickers.has(it.id) ? '✅' : it.icon}</span>${esc(it.title.replace(/ Moon$/, ' Moon'))}</button>`).join('')}</div>
      <div class="sf-book">My sticker book: ${stickers.size ? [...stickers].map((id) => `<span title="${esc(id)}">${this.ctx.sky.byId.get(id)?.kind === 'const' ? '⭐' : this.ctx.sky.byId.get(id)?.kind === 'moon' ? '🌙' : '🪐'}</span>`).join('') : '<i>empty, go find something!</i>'}</div></div>` : '') + `<div class="tn-head"><div class="tn-moon">${moonIcon(tn.moon.phase)}</div><div><b>${esc(sunLine)}</b><div class="muted">${esc(tn.conditions)}</div></div></div>
      ${tn.items.length ? tn.items.map((it, i) => `<div class="tn-item" style="animation-delay:${i * 60}ms"><div class="tn-ic">${it.icon}</div><div class="grow">
        <div class="tn-t">${esc(it.title)}<span class="tn-when">${esc(it.when)}</span></div><div class="tn-d">${esc(it.detail)}</div>
        <div class="tn-acts">${it.id ? `<button class="btn sm primary" data-find="${i}">🧭 Find it</button>` : ''}${it.show && this.ctx.shows.find((s) => s.id === it.show) ? `<button class="btn sm" data-show="${it.show}">▶ Show</button>` : ''}${it.kind === 'sat' ? `<button class="btn sm" data-ics="${i}">🔔 Remind me</button>` : ''}</div></div></div>`).join('')
        : '<p>Nothing bright is up tonight from here. Check the Events tab for what’s coming.</p>'}
      <p class="fine">Times are for your location${this.ctx.state.loc ? '' : ' (a rough guess: set it in ⚙️ Settings)'}.</p>`;
    el.querySelectorAll('[data-find]').forEach((b) => b.onclick = () => this.find(tn.items[+b.dataset.find]));
    el.querySelectorAll('[data-sf]').forEach((b) => b.onclick = () => { this.ctx.startSafari(safari); this.find(safari[+b.dataset.sf]); });
    el.querySelectorAll('[data-show]').forEach((b) => b.onclick = () => this.ctx.playShow(b.dataset.show));
    el.querySelectorAll('[data-ics]').forEach((b) => b.onclick = () => { const it = tn.items[+b.dataset.ics]; this.download([{ ...it, t: it.best, end: it.pass?.end }], 'skylens-flyover.ics'); });
  }
  find(it) {
    const { sky, setTarget, closeSheet, timeTravel, toast, now } = this.ctx;
    const o = sky.byId.get(it.id); if (!o) return;
    closeSheet();
    // If it isn't up yet, jump the sky clock to when it is.
    if (it.best && o.alt < 5 && it.best > now()) { timeTravel(it.best); toast(`Showing the sky at ${fmtTime(it.best)}. Tap the clock to come back to now.`, 4500); }
    setTarget(o);
  }

  // ------------------------------------------------------------------ Events
  render_events(el) {
    const { sky, now } = this.ctx;
    const key = sky.lat.toFixed(1) + sky.lon.toFixed(1) + new Date(now()).toDateString();
    if (this.calKey !== key) { this.calCache = calendar(sky, now()); this.calKey = key; }
    this.filter ||= 'all';
    const F = [['all', 'All'], ['eclipse', 'Eclipses'], ['meteor', 'Meteors'], ['planet', 'Planets'], ['moon', 'Moon'], ['season', 'Seasons']];
    const list = this.calCache.filter((e) => this.filter === 'all' || e.kind === this.filter || (this.filter === 'planet' && e.kind === 'conj'));
    let month = '';
    el.innerHTML = `<div class="chips">${F.map(([k, l]) => `<button data-f="${k}" class="${k === this.filter ? 'on' : ''}">${l}</button>`).join('')}</div>
      ${list.map((e, i) => { const m = e.t.toLocaleDateString([], { month: 'long', year: 'numeric' }); const h = m !== month ? `<h4 class="ev-month">${m}</h4>` : ''; month = m;
        return `${h}<div class="cal-ev ${e.here === false ? 'nothere' : ''}"><div class="cal-date"><b>${e.t.getDate()}</b><small>${e.t.toLocaleDateString([], { weekday: 'short' })}</small></div><div class="tn-ic">${e.icon}</div><div class="grow">
          <div class="tn-t">${esc(e.title)}</div><div class="tn-d">${esc(e.detail)}</div>
          <div class="tn-acts">${e.id && e.here !== false ? `<button class="btn sm" data-see="${i}">👀 Preview</button>` : ''}<button class="btn sm" data-add="${i}">📅 Add</button>${e.show && this.ctx.shows.find((s) => s.id === e.show) ? `<button class="btn sm" data-show="${e.show}">▶ Show</button>` : ''}</div></div></div>`; }).join('')}`;
    el.querySelectorAll('[data-f]').forEach((b) => b.onclick = () => { this.filter = b.dataset.f; this.render_events(el); });
    el.querySelectorAll('[data-add]').forEach((b) => b.onclick = () => { const e = list[+b.dataset.add]; this.download([e], 'skylens-event.ics'); });
    el.querySelectorAll('[data-show]').forEach((b) => b.onclick = () => this.ctx.playShow(b.dataset.show));
    el.querySelectorAll('[data-see]').forEach((b) => b.onclick = () => this.preview(list[+b.dataset.see]));
  }
  preview(e) {
    const { sky, setTarget, closeSheet, timeTravel, toast } = this.ctx;
    let t = e.t;
    // Night-time events: show the sky at a sensible viewing hour that night.
    if (e.kind === 'meteor') { t = new Date(e.t); t.setHours(2, 0, 0, 0); if (t < e.t - 864e5) t.setDate(t.getDate() + 1); }
    if (e.kind === 'season') return;
    closeSheet(); timeTravel(t);
    const o = sky.byId.get(e.id); if (o) setTarget(o);
    toast(`Previewing ${fmtDay(t)}, ${fmtTime(t)}. Tap the clock to return to now.`, 4500);
  }

  // ------------------------------------------------------------------ Progress
  render_progress(el) {
    const P = this.ctx.progress, total = P.totalShows, done = P.showsDone(), cons = P.consCount(), pl = P.planetsSpotted();
    const steps = P.pathSteps(), sd = steps.filter((s) => s.done).length;
    const ring = (v, max, label, icon) => { const f = Math.min(1, v / max); return `<div class="pr-ring" style="--f:${f}"><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="15.9" class="bg"/><circle cx="18" cy="18" r="15.9" class="fg" style="stroke-dasharray:${(f * 100).toFixed(1)} 100;${f ? "" : "opacity:0"}"/></svg><div class="pr-in"><span>${icon}</span><b>${v}<small>/${max}</small></b></div><div class="pr-l">${label}</div></div>`; };
    el.innerHTML = `<div class="pr-rings">${ring(cons, 88, 'Constellations spotted', '✨')}${ring(done, total, 'Shows finished', '🎬')}${ring(pl.length, 5, 'Planets spotted', '🪐')}</div>
      <p class="fine center">Spots count when you find something with your phone pointed at the real sky.</p>
      <h3>🌟 Your first night out <span class="muted">${sd}/${steps.length}</span></h3>${this.pathHTML(steps)}
      <h3>Badges <span class="muted">${Object.keys(P.p.badges).length}/${BADGES.length}</span></h3>
      <div class="badges">${BADGES.map((b) => `<div class="bdg ${P.has(b.id) ? 'got' : ''}" title="${esc(b.desc)}"><div class="bdg-i">${b.icon}</div><div class="bdg-n">${esc(b.name)}</div><div class="bdg-d">${esc(b.desc)}</div></div>`).join('')}</div>
      <button class="linkbtn" id="prReset">Reset my progress</button>`;
    this.bindPath(el);
    el.querySelector('#prReset').onclick = (e) => { if (e.currentTarget.dataset.sure) { P.reset(); this.render_progress(el); } else { e.currentTarget.dataset.sure = 1; e.currentTarget.textContent = 'Tap again to erase all progress'; } };
  }
  pathHTML(steps) {
    let next = steps.findIndex((s) => !s.done);
    return `<div class="path">${steps.map((s, i) => `<div class="pstep ${s.done ? 'done' : i === next ? 'next' : ''}"><div class="pdot">${s.done ? '✓' : i + 1}</div><div class="grow"><div class="tn-t">${s.icon} ${esc(s.title)}</div><div class="tn-d">${esc(s.desc)}</div>
      ${!s.done && i === next ? `<button class="btn sm primary" data-act="${s.action}">${s.action.startsWith('show') ? '▶ Start' : s.action.startsWith('find') ? '🧭 Find it' : s.action === 'shows' ? '🎬 Pick a show' : '🌙 See tonight'}</button>` : ''}</div></div>`).join('')}</div>`;
  }
  bindPath(el) {
    el.querySelectorAll('[data-act]').forEach((b) => b.onclick = () => {
      const a = b.dataset.act;
      if (a.startsWith('show:')) this.ctx.playShow(a.slice(5));
      else if (a.startsWith('find:')) { const o = this.ctx.findNamed(a.slice(5)); if (o) { this.ctx.closeSheet(); this.ctx.setTarget(o); } }
      else if (a === 'shows') this.ctx.openShows();
      else this.open('tonight');
    });
  }

  // ------------------------------------------------------------------ Alerts
  render_alerts(el) {
    const A = this.alerts;
    el.innerHTML = `<p>Pick what you want to hear about. <b>Add to my calendar</b> puts every upcoming one in your phone’s calendar with a reminder, so alerts arrive even when SkyLens is closed.</p>
      ${ALERT_KINDS.map(([k, i, l, d]) => `<label class="toggle"><span>${i} ${l}<br><small class="muted">${d}</small></span><input type="checkbox" data-k="${k}" ${A[k] ? 'checked' : ''}></label>`).join('')}
      <button class="btn primary big" id="alAdd" style="margin-top:14px">📅 Add my alerts to calendar</button>
      <p class="fine" id="alCount"></p>
      <h3>While the app is open</h3>
      <label class="toggle"><span>🛰️ Heads-up 10 minutes before a flyover</span><input type="checkbox" data-k="heads" ${A.heads ? 'checked' : ''}></label>
      <p class="fine">Space station times shift a little as their orbits change, so re-add flyovers every week or so. Push notifications will come with the App Store version.</p>
      ${newsHTML('alerts', { kids: this.ctx.state.kids })}`;
    bindNews(el, { kids: this.ctx.state.kids, toast: this.ctx.toast });
    el.querySelectorAll('[data-k]').forEach((c) => c.onchange = () => { A[c.dataset.k] = c.checked; store.set('alerts', A); if (c.dataset.k === 'heads' && c.checked && 'Notification' in window && Notification.permission === 'default') Notification.requestPermission().catch(() => {}); count(); });
    const count = () => { const n = this.alertEvents().length; el.querySelector('#alCount').textContent = n ? `${n} upcoming alerts selected.` : 'Nothing selected.'; };
    count();
    el.querySelector('#alAdd').onclick = () => { const ev = this.alertEvents(); if (ev.length) this.download(ev, 'skylens-alerts.ics'); };
  }
  alertEvents() {
    const { sky, sats, now } = this.ctx; const A = this.alerts; const out = [];
    if (!this.calCache) { this.calCache = calendar(sky, now()); this.calKey = sky.lat.toFixed(1) + sky.lon.toFixed(1) + new Date(now()).toDateString(); }
    for (const e of this.calCache) {
      const k = e.kind === 'conj' ? 'planet' : e.kind;
      if (A[k] && e.here !== false && e.t > now()) out.push(e.kind === 'meteor' ? { ...e, alarmAt: eveningOf(e.t) } : e);
    }
    if (A.sat) out.push(...this.passes(7));
    return out.sort((a, b) => a.t - b.t);
  }
  passes(days) {
    const { sats, now } = this.ctx; const from = now(), to = new Date(from.getTime() + days * 864e5); const out = [];
    for (const o of sats.list.filter((x) => x.norad === 25544 || x.norad === 48274)) {
      for (const p of visiblePasses(sats, o, from, to, 40)) out.push({ t: p.start, end: p.end, kind: 'sat', icon: '🛰️', id: o.id, title: `${o.name} flyover`, pass: p,
        detail: `Rises in the ${dirw(p.startAz)} at ${fmtTime(p.start)}, climbs to ${Math.round(p.maxAlt)}°, and fades in the ${dirw(p.endAz)}.` });
    }
    return out;
  }
  download(events, name) {
    const blob = new Blob([icsFor(events)], { type: 'text/calendar' });
    const file = new File([blob], name, { type: 'text/calendar' });
    // Share sheet on phones ("Add to Calendar"), plain download elsewhere.
    if (navigator.canShare?.({ files: [file] }) && /iPhone|iPad|Android/i.test(navigator.userAgent)) navigator.share({ files: [file], title: 'Sky events' }).catch(() => dl());
    else dl();
    function dl() { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000); }
    this.ctx.progress.flag('calendar');
    this.ctx.toast(events.length > 1 ? `${events.length} events ready for your calendar` : 'Event ready for your calendar', 2500);
  }

  // ------------------------------------------------------------------ heads-up while open
  tickHeadsUp() {
    const { sats, now, headsUp } = this.ctx;
    if (!this.alerts.heads || !sats.list.length) return;
    const t = now();
    if (!this.upcoming || t - this.upcomingAt > 3600e3) { this.upcoming = this.passes(1); this.upcomingAt = t; }
    for (const p of this.upcoming) {
      const dt = p.t - t;
      if (dt > 0 && dt < 10.5 * 60e3 && !p.warned) { p.warned = true; headsUp(p); }
    }
  }
}
const dirw = (az) => ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'][Math.round(((az % 360) + 360) % 360 / 45) % 8];
function eveningOf(t) { const d = new Date(t); d.setHours(21, 0, 0, 0); if (d > t) d.setDate(d.getDate() - 1); return d; }
