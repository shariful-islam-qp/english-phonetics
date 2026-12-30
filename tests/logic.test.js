import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { alphabet, letterGroups, phonetics, prefixes, vowels, vowelTeams } from '../src/data/sounds.js';
import { words } from '../src/data/words.js';
import * as L from '../src/logic.js';
const clips = readdirSync(new URL('../public/audio', import.meta.url)).map((f) => f.replace('.m4a', ''));

test('words are spelled the way their blocks are', () => {
  for (const w of words) assert.equal(L.spellingOf(w), w.word);
});
test('a word is one known prefix plus one known phonetic, once each', () => {
  for (const w of words) assert.ok(prefixes.some((p) => p.id === w.prefix) && phonetics.some((p) => p.id === w.phonetic), w.word);
  assert.equal(new Set(words.map(L.keyOf)).size, words.length);
  const differ = (list) => assert.deepEqual(list.map((w) => w.picture).filter((x, i, all) => all.indexOf(x) !== i), []);
  differ(words.filter((w) => w.quiz !== false));
  for (const p of phonetics) differ(L.wordsWith(p.id));
});
test('phonetics have one letter or several, and all blocks are useful', () => {
  assert.ok(phonetics.some((p) => p.id.length === 1) && phonetics.some((p) => p.id.length > 1));
  for (const p of phonetics) assert.ok(L.wordsWith(p.id).length >= 2, p.id);
  for (const p of prefixes) assert.ok(words.some((w) => w.prefix === p.id), p.id);
});
test('every offered prefix makes a word, and every word can be made', () => {
  const made = phonetics.flatMap(({ id }) => L.prefixesFor(id).map((prefix) => L.wordFor({ prefix, phonetic: id })));
  assert.ok(made.every(Boolean));
  assert.deepEqual(new Set(made), new Set(words));
});
test('changing the phonetic keeps the prefix only if it still makes a word', () => {
  assert.deepEqual(L.withPhonetic({ prefix: 'k', phonetic: 'at' }, 'ing'), { prefix: 'k', phonetic: 'ing' });
  assert.deepEqual(L.withPhonetic({ prefix: 'k', phonetic: 'at' }, 'ee'), { prefix: '', phonetic: 'ee' });
});
test('the audio folder holds exactly the clips the app uses', () => {
  assert.deepEqual([...clips].sort(), L.allClipNames().sort());
});
test('all 26 letters have a sound and an example that contains the letter', () => {
  assert.equal(alphabet.map((s) => s.letter).join(''), 'abcdefghijklmnopqrstuvwxyz');
  for (const s of [...alphabet, ...letterGroups, ...vowelTeams]) {
    assert.ok(s.example.includes(s.letter), s.letter);
    if (s.letter !== 'x' && !vowels.includes(s) && !vowelTeams.includes(s)) assert.ok(s.example.startsWith(s.letter), s.letter);
    for (const c of L.letterClips(s)) assert.ok(clips.includes(c), c);
    if (!s.exampleIpa) assert.equal(words.find((w) => w.word === s.example).picture, s.picture);
  }
});
test('the basic vowel teams are taught, and no two sounds share a clip', () => {
  const taught = new Set(vowelTeams.map((s) => s.letter));
  for (const t of ['ee', 'ea', 'oa', 'oo', 'au', 'aw', 'eau', 'ai', 'ay', 'oi', 'oy', 'ou', 'ow']) assert.ok(taught.has(t), t);
  const ipa = new Map();
  for (const s of [...alphabet, ...letterGroups, ...vowelTeams]) {
    assert.equal(ipa.get(s.id) ?? s.ipa, s.ipa, s.id);
    ipa.set(s.id, s.ipa);
  }
});
test('quiz offers three different clear pictures and does not repeat', () => {
  let previous;
  for (let i = 0; i < 200; i++) {
    const { answer, options } = L.quizRound(previous);
    assert.equal(new Set(options).size, 3);
    assert.ok(options.includes(answer) && answer !== previous && options.every((o) => o.quiz !== false));
    previous = answer;
  }
});
test('speech check accepts sound-alikes and rejects other words', () => {
  const find = (x) => words.find((w) => w.word === x);
  assert.ok(L.heardMatches(find('sun'), ['Son.']) && L.heardMatches(find('ten'), ['10']));
  assert.ok(!L.heardMatches(find('sun'), ['fun']));
});
