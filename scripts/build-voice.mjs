// Records studio narration for the observatory shows with ElevenLabs.
// Reads every say('…') / sayWhile('…') line in src/shows/*.js, and writes public/voice/<id>.mp3 plus manifest.json.
// Lines that already have a clip (restored from the CI cache) are skipped, so only new or edited lines cost credits.
// Usage: ELEVENLABS_API_KEY=… node scripts/build-voice.mjs   (add --dry to just list lines and character counts)
import fs from 'node:fs';
import path from 'node:path';
import { lineId } from '../src/shows/hash.js';

const DIR = 'src/shows', OUT = 'public/voice';
const dry = process.argv.includes('--dry');
const key = process.env.ELEVENLABS_API_KEY;
const voice = process.env.ELEVENLABS_VOICE_ID || 'nPczCjzI2devNBz1zQrb'; // "Brian": warm, deep narrator
const model = process.env.ELEVENLABS_MODEL || 'eleven_multilingual_v2';

function extract() {
  const lines = new Map();
  // Narration plus quiz questions and explanations.
  const re = /(?:\b(?:say|sayWhile)\(\s*|\b(?:q|explain):\s*)(['"`])((?:\\.|(?!\1)[^\\])*)\1/g;
  for (const f of fs.readdirSync(DIR).filter((f) => f.endsWith('.js'))) {
    const src = fs.readFileSync(path.join(DIR, f), 'utf8');
    for (const m of src.matchAll(re)) {
      if (m[1] === '`' && m[2].includes('${')) continue; // dynamic text can't be pre-recorded
      const text = JSON.parse('"' + m[2].replace(/\\'/g, "'").replace(/"/g, '\\"') + '"');
      if (text.trim().length < 2) continue;
      lines.set(lineId(text), { text, file: f });
    }
  }
  return lines;
}

async function tts(text, attempt = 1) {
  const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voice}?output_format=mp3_44100_128`, {
    method: 'POST', headers: { 'xi-api-key': key, 'content-type': 'application/json', accept: 'audio/mpeg' },
    body: JSON.stringify({ text, model_id: model, voice_settings: { stability: 0.5, similarity_boost: 0.75, style: 0.25, use_speaker_boost: true } }),
  });
  if (r.status === 429 && attempt < 5) { await new Promise((res) => setTimeout(res, 3000 * attempt)); return tts(text, attempt + 1); }
  if (!r.ok) throw new Error(`ElevenLabs ${r.status}: ${(await r.text()).slice(0, 300)}`);
  return Buffer.from(await r.arrayBuffer());
}

const lines = extract();
const total = [...lines.values()].reduce((a, l) => a + l.text.length, 0);
fs.mkdirSync(OUT, { recursive: true });
const manifest = {};
let todo = [];
for (const [id, l] of lines) { const f = `${id}.mp3`; if (fs.existsSync(path.join(OUT, f)) && fs.statSync(path.join(OUT, f)).size > 1000) manifest[id] = f; else todo.push([id, l]); }
console.log(`${lines.size} narration lines, ${total} characters. Cached: ${Object.keys(manifest).length}. To record: ${todo.length} (${todo.reduce((a, [, l]) => a + l.text.length, 0)} characters).`);
if (dry) { for (const [id, l] of lines) console.log(id, l.file, l.text.length, l.text.slice(0, 70)); process.exit(0); }
if (!key) { console.log('No ELEVENLABS_API_KEY: shows will use the device voice for lines without a clip.'); }
else {
  let failed = 0;
  for (const [id, l] of todo) {
    try { const buf = await tts(l.text); fs.writeFileSync(path.join(OUT, `${id}.mp3`), buf); manifest[id] = `${id}.mp3`; console.log('recorded', id, l.text.slice(0, 60)); }
    catch (e) { failed++; console.log('FAILED', id, e.message); if (/401|quota|credits/i.test(e.message)) break; }
  }
  if (failed) console.log(`${failed} line(s) failed; those fall back to the device voice.`);
}
// Remove clips for lines that no longer exist
for (const f of fs.readdirSync(OUT)) if (f.endsWith('.mp3') && !lines.has(f.slice(0, -4))) fs.unlinkSync(path.join(OUT, f));
fs.writeFileSync(path.join(OUT, 'manifest.json'), JSON.stringify(manifest));
// Lines per show, in script order, so the app can preload just the show being watched.
const shows = {};
for (const [id, l] of lines) if (manifest[id]) (shows[l.file.replace(/\.js$/, '')] ||= []).push(id);
fs.writeFileSync(path.join(OUT, 'shows.json'), JSON.stringify(shows));
console.log(`manifest: ${Object.keys(manifest).length} clips`);
