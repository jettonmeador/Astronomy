// Optional "new shows & launch news" email signup. Never required, never pops up on its own:
// it only appears in Settings, the Sky Guide's Alerts tab and (once, dismissible) at the end of the Shows menu.
// Emails go to the same list as the skylensar.com signup form.
import { esc, store } from './util.js';

const ENDPOINT = import.meta.env.VITE_NEWS_URL || 'https://skylensar.com/subscribe.php';
const PRIVACY = 'https://skylensar.com/privacy.html';

export const newsJoined = () => store.get('news', null);
export const newsNudgeHidden = () => store.get('newsNudgeOff', false) || !!newsJoined();

// where: 'settings' | 'alerts' | 'shows'. kids: show the "ask a grown-up" line.
export function newsHTML(where, { kids = false } = {}) {
  // Kids mode: no signup form at all (COPPA). Grown-ups turn kids mode off in Settings to see it.
  if (kids) return where === 'shows' ? '' : `<div class="news news-${where}" data-news="${where}">${where === 'alerts' ? '<h3>📬 By email</h3>' : ''}<p class="news-kids">🧒 Email updates are for grown-ups. A parent or teacher can sign up by turning off Kids mode in ⚙️ Settings.</p></div>`;
  const j = newsJoined();
  const head = where === 'shows'
    ? `<div class="news-h">📬 Want to hear when new shows arrive?</div>`
    : where === 'alerts' ? `<h3>📬 By email</h3>` : '';
  if (j) {
    return `<div class="news news-${where}" data-news="${where}">${head}<p class="news-ok">✅ You’re on the list${j.email ? ` as <b>${esc(j.email)}</b>` : ''}. We’ll email you about new shows and the App Store launch.</p>
      <button class="linkbtn news-again">Use a different email</button></div>`;
  }
  return `<div class="news news-${where}" data-news="${where}">${head}
    <p><b>For grown-ups (parents, teachers and stargazers):</b> get an email when new shows arrive, plus launch news for the App Store version. A few emails a year, no spam, unsubscribe anytime. You don’t need this to use SkyLens.</p>
    <form class="news-form" novalidate>
      <input type="email" name="email" placeholder="you@example.com" autocomplete="email" inputmode="email" autocapitalize="off" spellcheck="false" aria-label="Email address" required>
      <input class="news-hp" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
      <label class="news-consent"><input type="checkbox" name="consent"><span>I’m an adult (18+), and it’s OK to email me SkyLens news. I’ve read the <a href="${PRIVACY}" target="_blank" rel="noopener">privacy policy</a>.</span></label>
      <button class="btn primary news-go" type="submit">Keep me posted</button>
    </form>
    <p class="news-msg" role="status" aria-live="polite"></p>
    ${where === 'shows' ? '<button class="linkbtn news-hide">No thanks, hide this</button>' : ''}</div>`;
}

export function bindNews(root, opts = {}) { root.querySelectorAll('.news').forEach((box) => bindBox(box, opts)); }

function bindBox(box, { kids = false, toast = () => {} }) {
  {
    const where = box.dataset.news;
    const rerender = () => { const t = document.createElement('div'); t.innerHTML = newsHTML(where, { kids }); const nb = t.firstElementChild; box.replaceWith(nb); bindBox(nb, { kids, toast }); };
    box.querySelector('.news-again')?.addEventListener('click', () => { store.set('news', null); rerender(); });
    box.querySelector('.news-hide')?.addEventListener('click', () => { store.set('newsNudgeOff', true); box.remove(); toast('Hidden. You can still sign up any time in ⚙️ Settings.', 3000); });
    const form = box.querySelector('.news-form'); if (!form) return;
    const msg = box.querySelector('.news-msg'), go = form.querySelector('.news-go');
    const say = (t, bad) => { msg.textContent = t; msg.classList.toggle('bad', !!bad); };
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = form.email.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 254) return say('Please enter a valid email address.', true);
      if (!form.consent.checked) return say('Please tick the box to say it’s OK to email you.', true);
      if (!navigator.onLine) return say('You’re offline right now. Try again when you have signal.', true);
      go.disabled = true; go.textContent = 'Sending…'; say('');
      const fd = new FormData(form); fd.delete('consent'); fd.set('consent', 'yes'); fd.set('source', 'app');
      try {
        const r = await fetch(ENDPOINT, { method: 'POST', body: fd, mode: 'cors', credentials: 'omit' });
        const j = await r.json().catch(() => ({}));
        if (!r.ok || !j.ok) throw new Error(j.message || 'Sorry, something went wrong. Please try again later.');
        store.set('news', { email, at: new Date().toISOString() });
        toast('📬 ' + (j.message || 'You’re on the list!'), 3500);
        rerender();
      } catch (err) {
        say(err instanceof TypeError ? 'Couldn’t reach the server. Check your connection and try again.' : err.message, true);
        go.disabled = false; go.textContent = 'Keep me posted';
      }
    });
  }
}
