// Records the narration for the take-home build walk-through video with ElevenLabs.
// Reads walkthrough/lines.json and writes walkthrough/audio/<id>.mp3 (skips clips whose text hasn't changed).
import fs from 'node:fs';
import crypto from 'node:crypto';
const key = process.env.ELEVENLABS_API_KEY;
const voice = process.env.ELEVENLABS_VOICE_ID || 'nPczCjzI2devNBz1zQrb'; // "Brian"
const model = process.env.ELEVENLABS_MODEL || 'eleven_multilingual_v2';
const OUT = 'walkthrough/audio';
fs.mkdirSync(OUT, { recursive: true });
const lines = JSON.parse(fs.readFileSync('walkthrough/lines.json', 'utf8'));
const hashFile = `${OUT}/hashes.json`;
const hashes = fs.existsSync(hashFile) ? JSON.parse(fs.readFileSync(hashFile, 'utf8')) : {};
if (!key) { console.log('No ELEVENLABS_API_KEY'); process.exit(1); }
async function tts(text, attempt = 1) {
  const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voice}?output_format=mp3_44100_128`, {
    method: 'POST', headers: { 'xi-api-key': key, 'content-type': 'application/json', accept: 'audio/mpeg' },
    body: JSON.stringify({ text, model_id: model, voice_settings: { stability: 0.5, similarity_boost: 0.75, style: 0.25, use_speaker_boost: true } }),
  });
  if (r.status === 429 && attempt < 5) { await new Promise((res) => setTimeout(res, 3000 * attempt)); return tts(text, attempt + 1); }
  if (!r.ok) throw new Error(`ElevenLabs ${r.status}: ${(await r.text()).slice(0, 200)}`);
  return Buffer.from(await r.arrayBuffer());
}
let n = 0;
for (const l of lines) {
  const h = crypto.createHash('sha1').update(voice + model + l.text).digest('hex');
  const f = `${OUT}/${l.id}.mp3`;
  if (hashes[l.id] === h && fs.existsSync(f)) continue;
  fs.writeFileSync(f, await tts(l.text)); hashes[l.id] = h; n++; console.log('recorded', l.id);
}
fs.writeFileSync(hashFile, JSON.stringify(hashes, null, 1));
console.log(`recorded ${n} clip(s)`);
