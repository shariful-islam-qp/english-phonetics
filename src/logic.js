// Pure functions: no DOM, no audio. Shared by the app, the audio tool and the tests.
// A "build" is { prefix, phonetic }; prefix may be ''. There is never anything after the phonetic.
import { phonetics, prefixes, alphabet, letterGroups, vowelTeams } from './data/sounds.js';
import { words } from './data/words.js';

const phoneticById = new Map(phonetics.map((s) => [s.id, s]));
const prefixById = new Map(prefixes.map((s) => [s.id, s]));
export const keyOf = (b) => `${b.prefix}_${b.phonetic}`;
const wordByKey = new Map(words.map((w) => [keyOf(w), w]));
export const wordFor = (b) => wordByKey.get(keyOf(b));

export const ipaOf = (b) => (prefixById.get(b.prefix)?.ipa ?? '') + phoneticById.get(b.phonetic).ipa;

// The /k/ sound is written "k" before e and i, otherwise "c".
export const prefixLetters = (id, phonetic) => (id === 'k' && /^[ei]/.test(phonetic) ? 'k' : prefixById.get(id)?.letter ?? '');
export const spellingOf = (b) => prefixLetters(b.prefix, b.phonetic) + b.phonetic;

export const wordsWith = (phonetic) => words.filter((w) => w.phonetic === phonetic);
// Only prefixes that make a real word are offered.
export const prefixesFor = (phonetic) => prefixes.filter((p) => wordFor({ prefix: p.id, phonetic })).map((p) => p.id);
// Changes the phonetic, and keeps the prefix if the two still make a word.
export const withPhonetic = (b, phonetic) => {
  const next = { ...b, phonetic };
  return wordFor(next) ? next : { prefix: '', phonetic };
};

export const soundClip = (id) => `sound_${id}`;

// The Letters game plays the sound, then its example word.
export const letterClips = (s) => [
  soundClip(s.id),
  s.exampleIpa ? `example_${s.example}` : keyOf(words.find((w) => w.word === s.example)),
];

// Every audio file the app can ask for.
export const allClipNames = () => [...new Set([
  ...[...alphabet, ...letterGroups, ...vowelTeams].flatMap(letterClips),
  ...phonetics.map((p) => keyOf({ prefix: '', phonetic: p.id })),
  ...words.map(keyOf),
])];

const shuffle = (list, rnd) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
// One word to hear and three pictures to choose from. `previous` is not asked twice in a row.
export const quizRound = (previous, rnd = Math.random) => {
  const options = shuffle(words.filter((w) => w.quiz !== false && w !== previous), rnd).slice(0, 3);
  return { answer: options[0], options: shuffle(options, rnd) };
};

export const heardMatches = (word, transcripts) => {
  const ok = new Set([word.word, ...(word.alsoHeard ?? [])]);
  return transcripts.some((t) => t.toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/).some((x) => ok.has(x)));
};
