// Makes every voice clip with Kokoro, an open neural voice, and checks the words with Whisper.
// macOS only (uses afconvert). First run downloads about 600 MB of models.
// With --missing it keeps the clips that exist and only makes new ones (quick, after adding a word).
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { KokoroTTS } from 'kokoro-js';
import { pipeline } from '@huggingface/transformers';
import { alphabet, letterGroups, vowels } from '../../src/data/sounds.js';
import * as L from '../../src/logic.js';
import { words } from '../../src/data/words.js';
import { RATE, afterPause, consonantEnd, fade, holdThenGo, normalise, steadyPart, wav } from './dsp.js';

const [tts, asr] = await Promise.all([
  KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', { dtype: 'fp32', device: 'cpu' }),
  pipeline('automatic-speech-recognition', 'onnx-community/whisper-small.en', { dtype: 'q8', device: 'cpu' }),
]);

// Very short texts make the voice stumble, so it says "Listen." first and that is cut off.
async function say(ipa, speed) {
  const kokoro = ipa.replaceAll('oʊ', 'O').replaceAll('aɪ', 'I').replaceAll('aʊ', 'W').replaceAll('dʒ', 'ʤ').replaceAll('tʃ', 'ʧ').replaceAll('r', 'ɹ');
  const { input_ids } = tts.tokenizer(`lˈɪsən. ${kokoro}.`, { truncation: true });
  const { audio } = await tts.generate_from_ids(input_ids, { voice: 'af_heart', speed });
  return fade(afterPause(audio), 0.005, 0.03);
}
async function hear(x) {
  const pad = 8000, n = Math.floor(x.length / 1.5), y = new Float32Array(n + 2 * pad); // 24 to 16 kHz
  for (let i = 0; i < n; i++) { const t = i * 1.5, j = t | 0; y[pad + i] = x[j] * (1 - t + j) + (x[j + 1] ?? 0) * (t - j); }
  return (await asr(y)).text.trim();
}

const SPEEDS = [0.75, 0.85, 0.65];
const unclear = [];
// Tries a few speeds and keeps the first take the recogniser understands.
async function clearest(name, ipa, understood) {
  const heard = [];
  for (const speed of SPEEDS) {
    const x = await say(ipa, speed), text = await hear(x);
    if (understood(text)) return x;
    heard.push(text);
  }
  unclear.push(`${name}: heard ${heard.join(' | ')}`);
  return say(ipa, 0.8);
}

const HUM = ['m', 'n', 'l', 'r', 'v']; // too quiet on phone speakers alone, so they end in a short vowel: "mmmuh"
async function letterSound({ id, ipa }) {
  if (id === 'ks') { // no vowel here: just "ks", slowed down
    const x = await say('ks', 0.6), [, b] = steadyPart(x, 0, x.length);
    return holdThenGo(x, 0, b - 720, 0.4, 0.03);
  }
  const syllable = `${ipa}ˈʌ`;
  if (!HUM.includes(id)) return say(syllable, 0.65);
  const x = await say(syllable, 0.6), end = consonantEnd(x), [a, b] = steadyPart(x, 0, end - 240);
  return holdThenGo(x, a, b, 0.4, 0.3);
}

const jobs = new Map();
const taught = [...alphabet, ...letterGroups];
for (const s of taught) {
  jobs.set(L.soundClip(s.id), () => (vowels.includes(s) ? say(`ˈ${s.ipa}`, 0.7) : letterSound(s)));
  if (s.exampleIpa) jobs.set(`example_${s.example}`, () => clearest(s.example, s.exampleIpa, (t) => t.toLowerCase().replace(/[^a-z]/g, '') === s.example.replace('-', '')));
}
const wordAt = new Map(words.map((w) => [L.keyOf(w), w]));
for (const name of L.allClipNames()) {
  if (jobs.has(name)) continue;
  const [prefix, phonetic] = name.split('_');
  const ipa = L.ipaOf({ prefix, phonetic }).replace(/[æɛɪɑɔʌiao]/, 'ˈ$&'), word = wordAt.get(name);
  jobs.set(name, () => (word ? clearest(word.word, ipa, (t) => L.heardMatches(word, [t])) : say(ipa, 0.7)));
}

const out = fileURLToPath(new URL('../../public/audio', import.meta.url));
const tmp = mkdtempSync(join(tmpdir(), 'sound-blocks-'));
mkdirSync(join(tmp, 'audio'));
for (const [name, make] of jobs) {
  const old = join(out, `${name}.m4a`);
  if (process.argv.includes('--missing') && existsSync(old)) { copyFileSync(old, join(tmp, 'audio', `${name}.m4a`)); continue; }
  const x = normalise(await make(), 0.26);
  if (x.length < RATE * 0.3) throw new Error(`Clip too short: ${name}`);
  writeFileSync(join(tmp, 'clip.wav'), wav(x));
  execFileSync('afconvert', [join(tmp, 'clip.wav'), '-f', 'm4af', '-d', 'aac', '-b', '64000', join(tmp, 'audio', `${name}.m4a`)]);
}
// Replace the old clips only once every new one exists.
rmSync(out, { recursive: true, force: true });
renameSync(join(tmp, 'audio'), out);
rmSync(tmp, { recursive: true });
console.log(`${jobs.size} clips ready. Words the recogniser did not get: ${unclear.length}`);
unclear.forEach((u) => console.log('  ' + u));
await Promise.all([tts.model.dispose(), asr.dispose()]);
