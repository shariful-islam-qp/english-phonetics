// Makes every voice clip, and checks the words with Whisper. Three steps, repeated for the clips that fail a check:
//   say     Kokoro, an open neural voice, speaks the exact sounds (a grown-up voice)
//   convert convert.py gives them the little girl's voice in voice.wav
//   hear    checks the pitch is a child's and that a speech recogniser understands the word
// macOS only (uses afconvert); needs uv (brew install uv). First run downloads about 3 GB of tools and models.
// With --missing it keeps the clips that exist and only makes new ones (quick, after adding a word).
// Names after that (`-- --only=k_at,sound_ee`) remake just those clips.
import { execFileSync, spawn } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { alphabet, letterGroups, vowels, vowelTeams } from '../../src/data/sounds.js';
import * as L from '../../src/logic.js';
import { words } from '../../src/data/words.js';
import { RATE, afterPause, consonantEnd, fade, holdThenGo, normalise, steadyPart, wav } from './dsp.js';

const WORKERS = 3; // each needs about 1 GB of memory
const LISTEN = 'lˈɪsən.', READY = 'ɑr ju rˈɛdi?';
// Each round tries another voice, speed, lead-in or a longer vowel. The converter makes them all the same girl.
const TAKES = [
  ['af_heart', 0.75], ['af_bella', 0.75], ['af_heart', 0.8, READY], ['af_heart', 0.85],
  ['af_bella', 0.8, READY], ['af_bella', 1, LISTEN, 'long'], ['af_heart', 0.55],
];
const CHILD_PITCH = [290, 520]; // Hz. The grown-up voice is near 200.
const out = fileURLToPath(new URL('../../public/audio', import.meta.url));
const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'));

// What each clip says, and how to tell whether a word was understood.
function clipJobs() {
  const jobs = new Map(), wordAt = new Map(words.map((w) => [L.keyOf(w), w]));
  for (const s of [...alphabet, ...letterGroups, ...vowelTeams]) {
    const isVowel = vowels.includes(s) || vowelTeams.includes(s);
    jobs.set(L.soundClip(s.id), { say: () => (isVowel ? say(`ˈ${s.ipa}`, ['af_heart', 0.7]) : letterSound(s)) });
    if (s.exampleIpa) {
      const word = { word: s.example.replace('-', ''), alsoHeard: s.example === 'eight' ? ['8'] : [] };
      jobs.set(`example_${s.example}`, { say: (take) => say(s.exampleIpa, take), understood: (t) => L.heardMatches(word, [t.replace('-', '').replace('â', 'a')]) });
    }
  }
  for (const name of L.allClipNames()) {
    if (jobs.has(name)) continue;
    const [prefix, phonetic] = name.split('_'), word = wordAt.get(name);
    const ipa = L.ipaOf({ prefix, phonetic }).replace(/[æɛɪɑɔʌɜʊiaoeu]/, 'ˈ$&');
    jobs.set(name, word
      ? { say: (take) => say(ipa, take), understood: (t) => L.heardMatches(word, [t]) }
      : { say: () => say(ipa, ['af_heart', 0.7]) });
  }
  return jobs;
}

let tts, asr;
// Very short texts make the voice stumble, so it says a lead-in first and that is cut off.
async function say(ipa, [voice, speed, lead = LISTEN, long]) {
  const kokoro = `${lead} ${long ? ipa.replace(/[ɪʊɔʌ]/, '$&ː') : ipa}.`.replaceAll('eɪ', 'A').replaceAll('ɔɪ', 'Y').replaceAll('oʊ', 'O').replaceAll('aɪ', 'I').replaceAll('aʊ', 'W').replaceAll('dʒ', 'ʤ').replaceAll('tʃ', 'ʧ').replaceAll('r', 'ɹ');
  const { input_ids } = tts.tokenizer(kokoro, { truncation: true });
  // Some voices now and then run on after the lead-in; the main one, a little slower, does not.
  for (const [v, s] of [[voice, speed], ['af_heart', speed - 0.05], ['af_heart', 0.6]]) {
    const { audio } = await tts.generate_from_ids(input_ids, { voice: v, speed: s });
    try { return fade(afterPause(audio), 0.005, 0.03); } catch { /* try the next */ }
  }
  throw new Error(`No pause after the lead-in: ${ipa}`);
}
const HUM = ['m', 'n', 'l', 'r', 'v']; // too quiet on phone speakers alone, so they end in a short vowel: "mmmuh"
async function letterSound({ id, ipa }) {
  if (id === 'ks') { // no vowel here: just "ks", slowed down
    const x = await say('ks', ['af_heart', 0.6]), [, b] = steadyPart(x, 0, x.length);
    return holdThenGo(x, 0, b - 720, 0.4, 0.03);
  }
  const syllable = `${ipa}ˈʌ`;
  if (!HUM.includes(id)) return say(syllable, ['af_heart', 0.65]);
  const x = await say(syllable, ['af_heart', 0.6]), end = consonantEnd(x), [a, b] = steadyPart(x, 0, end - 240);
  return holdThenGo(x, a, b, 0.4, 0.3);
}
async function hear(x) {
  const pad = 8000, n = Math.floor(x.length / 1.5), y = new Float32Array(n + 2 * pad); // 24 to 16 kHz
  for (let i = 0; i < n; i++) { const t = i * 1.5, j = t | 0; y[pad + i] = x[j] * (1 - t + j) + (x[j + 1] ?? 0) * (t - j); }
  return (await asr(y)).text.trim();
}
const readWav = (path) => {
  const b = readFileSync(path), at = b.indexOf('data') + 8;
  return Float32Array.from({ length: (b.length - at) >> 1 }, (_, i) => b.readInt16LE(at + 2 * i) / 32768);
};

async function sayStep(tmp, names, jobs, round) {
  const { KokoroTTS } = await import('kokoro-js');
  tts = await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', { dtype: 'fp32', device: 'cpu' });
  for (const name of names) writeFileSync(join(tmp, 'said', `${name}.wav`), wav(await jobs.get(name).say(TAKES[round])));
  await tts.model.dispose();
}
async function hearStep(tmp, names, jobs, part) {
  const { pipeline } = await import('@huggingface/transformers');
  asr = await pipeline('automatic-speech-recognition', 'onnx-community/whisper-small.en', { dtype: 'q8', device: 'cpu' });
  const pitch = readJson(join(tmp, 'child', 'pitch.json')), failed = {};
  for (const name of names) {
    const x = normalise(readWav(join(tmp, 'child', `${name}.wav`)), 0.26), { understood } = jobs.get(name), hz = pitch[name];
    if (x.length < RATE * 0.3) throw new Error(`Clip too short: ${name}`);
    const text = understood ? await hear(x) : '', clear = !understood || understood(text);
    // "ks" has no pitch, and a vowel as short as in "cut" can be too short to measure.
    const childlike = (hz >= CHILD_PITCH[0] && hz <= CHILD_PITCH[1]) || name === 'sound_ks' || (hz === 0 && understood && clear);
    if (!childlike || !clear) failed[name] = { score: childlike ? 1 : 0, note: `${text} ${Math.round(hz)} Hz`.trim() };
    writeFileSync(join(tmp, 'child', `${name}.wav`), wav(x));
  }
  writeFileSync(join(tmp, `failed-${part}.json`), JSON.stringify(failed));
  await asr.dispose();
}

const run = (command, args, env) => new Promise((done, fail) => {
  spawn(command, args, { stdio: 'inherit', env: { ...process.env, ...env } })
    .on('error', (e) => fail(e.code === 'ENOENT' ? new Error(`${command} is not installed`) : e))
    .on('exit', (code) => (code === 0 ? done() : fail(new Error(`${command} ${args[0]} failed`))));
});
// Splits a step between copies of this script.
const inParallel = (step, tmp, round) => Promise.all(Array.from({ length: WORKERS }, (_, i) =>
  run(process.execPath, [fileURLToPath(import.meta.url)], { CLIP_STEP: step, CLIP_PART: String(i), CLIP_TMP: tmp, CLIP_ROUND: String(round) })));
const encode = (from, to) => execFileSync('afconvert', [from, '-f', 'm4af', '-d', 'aac', '-b', '64000', to]);

// Replaces the old clips only once every new one exists.
async function main() {
  const missingOnly = process.argv.includes('--missing');
  const only = process.argv.find((a) => a.startsWith('--only='))?.slice(7).split(',');
  const wanted = L.allClipNames(), tmp = mkdtempSync(join(tmpdir(), 'sound-blocks-'));
  const unknown = only?.filter((n) => !wanted.includes(n)) ?? [];
  if (unknown.length) throw new Error(`No such clip: ${unknown.join(', ')}`);
  const keep = (n) => existsSync(join(out, `${n}.m4a`)) && (only ? !only.includes(n) : missingOnly);
  mkdirSync(join(tmp, 'audio'));
  try {
    wanted.filter(keep).forEach((n) => copyFileSync(join(out, `${n}.m4a`), join(tmp, 'audio', `${n}.m4a`)));
    let todo = wanted.filter((n) => !keep(n));
    const best = {}, notes = {};
    for (let round = 0; round < TAKES.length && todo.length; round++) {
      for (const dir of ['said', 'child']) { rmSync(join(tmp, dir), { recursive: true, force: true }); mkdirSync(join(tmp, dir)); }
      writeFileSync(join(tmp, 'todo.json'), JSON.stringify(todo));
      const t = [Date.now()];
      await inParallel('say', tmp, round); t.push(Date.now());
      await run('uv', ['run', '--quiet', '--script', fileURLToPath(new URL('convert.py', import.meta.url)), join(tmp, 'said'), join(tmp, 'child'), String(round)]); t.push(Date.now());
      await inParallel('hear', tmp, round); t.push(Date.now());
      const failed = Object.assign({}, ...Array.from({ length: WORKERS }, (_, i) => readJson(join(tmp, `failed-${i}.json`))));
      for (const name of todo) {
        const score = failed[name]?.score ?? 2;
        if (failed[name]) (notes[name] ??= []).push(failed[name].note);
        if (score > (best[name] ?? -1)) { best[name] = score; encode(join(tmp, 'child', `${name}.wav`), join(tmp, 'audio', `${name}.m4a`)); }
      }
      todo = Object.keys(failed);
      console.log(`Round ${round + 1}: ${todo.length} left (say, convert, hear: ${t.slice(1).map((v, i) => Math.round((v - t[i]) / 1000)).join(', ')} s)`);
    }
    const made = readdirSync(join(tmp, 'audio')).length;
    if (made !== wanted.length) throw new Error(`Made ${made} clips, expected ${wanted.length}`);
    rmSync(out, { recursive: true, force: true });
    renameSync(join(tmp, 'audio'), out);
    console.log(`${made} clips ready. Clips that never passed a check, to listen to: ${todo.length}`);
    todo.forEach((n) => console.log(`  ${n}: ${notes[n].join(' | ')}`));
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}

const { CLIP_STEP: step, CLIP_TMP: tmp, CLIP_PART: part, CLIP_ROUND: round } = process.env;
if (!step) await main();
else {
  const jobs = clipJobs(), names = readJson(join(tmp, 'todo.json')).filter((_, i) => i % WORKERS === Number(part));
  if (step === 'say') await sayStep(tmp, names, jobs, Number(round));
  else await hearStep(tmp, names, jobs, part);
}
