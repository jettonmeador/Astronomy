// "Download for offline": puts the whole app, catalogs, textures and every narration clip in the browser cache.
import { store } from './util.js';

export const offlineReady = () => store.get('offline', null);
export async function downloadAll(onProgress) {
  if (!('caches' in window)) throw new Error('This browser can’t store files for offline use.');
  const app = await caches.open('skylens-v3'), voice = await caches.open('skylens-voice');
  const manifest = await (await fetch('voice/manifest.json', { cache: 'no-cache' })).json().catch(() => ({}));
  const assets = new Set(['./', 'index.html', 'manifest.webmanifest', 'data/stars.json', 'data/constellations.json', 'data/messier.json', 'voice/manifest.json', 'voice/shows.json', 'icons/icon-192.png',
    ...['jupiter', 'mars', 'mercury', 'moon', 'neptune', 'saturn', 'uranus'].map((t) => `textures/${t}.jpg`)]);
  // the app's own code (hashed file names) and lazily loaded chunks already fetched this session
  document.querySelectorAll('script[src], link[rel=stylesheet][href], link[rel=modulepreload][href]').forEach((el) => assets.add(new URL(el.src || el.href, location.href).pathname.replace(/^.*?\/assets\//, 'assets/')));
  performance.getEntriesByType('resource').forEach((r) => { const u = new URL(r.name); if (u.origin === location.origin && /\/(assets|photos)\//.test(u.pathname)) assets.add(u.pathname.replace(/^.*?\/(assets|photos)\//, '$1/')); });
  const clips = [...new Set(Object.values(manifest))].map((f) => 'voice/' + f);
  const jobs = [...[...assets].map((u) => [app, u]), ...clips.map((u) => [voice, u])];
  let done = 0, failed = 0; const total = jobs.length;
  const worker = async () => {
    for (let j; (j = jobs.shift());) {
      const [c, u] = j;
      try { if (!(await c.match(u))) { const r = await fetch(u); if (r.ok) await c.put(u, r); else failed++; } } catch { failed++; }
      done++; onProgress?.(done, total);
    }
  };
  await Promise.all(Array.from({ length: 6 }, worker));
  const info = { at: Date.now(), files: total - failed, failed };
  if (!failed) store.set('offline', info);
  navigator.storage?.persist?.().catch(() => {});
  return info;
}
