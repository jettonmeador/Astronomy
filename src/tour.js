// Interactive guided tour: spotlights each control in turn with a short explanation.
const STEPS = [
  { title: 'Welcome to SkyLens AR', text: 'This quick tour shows you every button. Tap <b>Next</b> to move on, or <b>Skip</b> anytime. You can replay it from ⚙️ Settings.', icon: '🔭' },
  { title: 'Look around', text: 'Hold your phone up to the sky and the map follows you. No sky handy? <b>Drag</b> to look around and <b>pinch</b> to zoom. Try it now, then tap Next.', icon: '👆', free: true },
  { title: 'Tap anything', text: 'Tap any star, planet, constellation or satellite to see what it is, how far away it is, and the story behind it.', icon: '⭐', free: true },
  { sel: '#clockBtn', title: 'Time travel', text: 'This is the sky’s clock. Tap it to jump hours, days or weeks ahead, run a time-lapse, or go back to now.' },
  { sel: '#heading', title: 'Your heading', text: 'Shows which way you’re facing and how high you’re looking.' },
  { sel: '#guideBtn', title: 'Sky Guide', text: 'What’s worth seeing <b>tonight</b>, a calendar of eclipses, meteor showers and planet meetups with calendar alerts, and your <b>badges</b> and progress.' },
  { sel: '#searchBtn', title: 'Find anything', text: 'Search for a planet, star or constellation. An arrow then guides you right to it.' },
  { sel: '#settingsBtn', title: 'Settings', text: 'Choose what to show (lines, names, satellites, galaxies), set your location and sky darkness, and switch on red night-vision mode.', open: 'settings' },
  { sel: '#sheet', title: 'Inside Settings', text: 'Flip the toggles to customize the sky. Red night mode keeps your eyes adjusted to the dark.', pad: 0, place: 'top', from: 'settings' },
  { sel: '#showsBtn', title: 'Observatory shows', text: 'Narrated planetarium shows for all 88 constellations, the Sun, the Moon and every planet.', open: 'shows' },
  { sel: '#sheet .show-card', title: 'Pick a show', text: 'Each show flies you through the sky with a real narrator, 3D models, and tap challenges. Finish with a quiz to test what you learned.', place: 'top', from: 'shows' },
  { sel: '#camBtn', title: 'Camera', text: 'Turn the live camera on to overlay labels on the real sky, or off for a clean star map.' },
  { sel: '#modeBtn', title: 'Sky Map style', text: 'Switch between <b>Off</b> (labels only), <b>Lite</b>, and full <b>3D</b> with a realistic sky.' },
  { sel: '#calibBtn', title: 'Align', text: 'If labels don’t line up with the real stars, use Align to point at a bright object and lock the compass.' },
  { sel: '#shutterBtn', title: 'Snap a photo', text: 'Take a picture of the sky with every object labeled, then save or share it.' },
  { title: 'You’re all set!', text: 'Clear skies! Start with a show from 🎬, or just point your phone up and explore.', icon: '🚀', last: true },
];

export class Tour {
  constructor(hooks) { this.h = hooks; }
  start() {
    if (this.el) return;
    this.i = 0;
    const el = this.el = document.createElement('div'); el.id = 'tour';
    el.innerHTML = `<div class="tour-block"></div><div class="tour-spot"></div>
      <div class="tour-card" role="dialog" aria-live="polite"><div class="tour-ic"></div><h3></h3><p></p>
      <div class="tour-dots"></div><div class="tour-nav"><button class="tour-skip linkbtn">Skip tour</button><span class="grow"></span>
      <button class="btn sm tour-back">Back</button><button class="btn primary sm tour-next">Next</button></div></div>`;
    document.querySelector('#app').appendChild(el);
    el.querySelector('.tour-dots').innerHTML = STEPS.map(() => '<i></i>').join('');
    el.querySelector('.tour-next').onclick = () => this.go(this.i + 1);
    el.querySelector('.tour-back').onclick = () => this.go(this.i - 1);
    el.querySelector('.tour-skip').onclick = () => this.end();
    this.onResize = () => this.place(); addEventListener('resize', this.onResize);
    this.go(0);
  }
  go(i) {
    if (i >= STEPS.length) return this.end();
    if (i < 0) return;
    const prev = STEPS[this.i], s = STEPS[i];
    // close a sheet opened for an earlier step unless the next step lives inside it
    if (this.opened && s.from !== this.opened) { this.h.closeSheet(); this.opened = null; }
    this.i = i;
    if (s.from && this.opened !== s.from) { this.h.open(s.from); this.opened = s.from; }
    const el = this.el, card = el.querySelector('.tour-card');
    el.classList.toggle('free', !!s.free); el.classList.toggle('center', !s.sel);
    el.querySelector('.tour-ic').textContent = s.icon || '';
    el.querySelector('h3').textContent = s.title;
    el.querySelector('p').innerHTML = s.text;
    el.querySelector('.tour-back').style.visibility = i ? 'visible' : 'hidden';
    el.querySelector('.tour-next').textContent = s.last ? 'Start exploring' : i === 0 ? 'Show me' : 'Next';
    el.querySelector('.tour-skip').style.visibility = s.last ? 'hidden' : 'visible';
    el.querySelectorAll('.tour-dots i').forEach((d, k) => d.classList.toggle('on', k === i));
    card.classList.remove('pop'); void card.offsetWidth; card.classList.add('pop');
    void prev;
    // sheets animate in, so wait a beat before measuring
    setTimeout(() => this.place(), s.from ? 320 : 0);
  }
  place() {
    if (!this.el) return;
    const s = STEPS[this.i], spot = this.el.querySelector('.tour-spot'), card = this.el.querySelector('.tour-card');
    const t = s.sel && document.querySelector(s.sel);
    if (!t) { spot.style.opacity = 0; card.style.top = ''; card.style.bottom = ''; return; }
    const r = t.getBoundingClientRect(), pad = s.pad ?? 6;
    const vh = innerHeight, vw = innerWidth;
    const top = Math.max(0, r.top - pad), bot = Math.min(vh, r.bottom + pad);
    Object.assign(spot.style, { opacity: 1, left: Math.max(0, r.left - pad) + 'px', top: top + 'px', width: Math.min(vw, r.width + pad * 2) + 'px', height: (bot - top) + 'px', borderRadius: s.pad === 0 ? '22px 22px 0 0' : '18px' });
    const ch = card.offsetHeight, below = r.top + r.height / 2 < vh / 2;
    if (s.place === 'top' || !below) { card.style.bottom = ''; card.style.top = Math.max(12, Math.min(top - ch - 14, vh - ch - 12)) + 'px'; }
    else { card.style.bottom = ''; card.style.top = Math.min(vh - ch - 12, bot + 14) + 'px'; }
    // for steps inside a tall sheet, keep the card in view at the top
    if (s.place === 'top' && top - ch - 14 < 12) card.style.top = 'calc(var(--safe-t) + 12px)';
  }
  end() {
    if (this.opened) { this.h.closeSheet(); this.opened = null; }
    removeEventListener('resize', this.onResize);
    this.el?.remove(); this.el = null;
    this.h.done?.();
  }
}
