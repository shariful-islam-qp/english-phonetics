import { useState } from 'react';
import { alphabet, letterGroups, vowels, vowelTeams } from '../data/sounds.js';
import { letterClips } from '../logic.js';

// Neither is unique alone: c and k share a sound, and "oo" has two.
const cardKey = (s) => `${s.letter}-${s.id}`;
const isVowel = (s) => vowels.includes(s) || vowelTeams.includes(s);

export default function Sounds({ hidden, play }) {
  const [current, setCurrent] = useState(null);
  const tap = (s) => {
    setCurrent(cardKey(s));
    play(letterClips(s), { gap: 0.35 }); // "b … bat"
  };
  const cards = (list) => (
    <div className="cards letters">
      {list.map((s) => (
        <button key={cardKey(s)} className={isVowel(s) ? 'vowel' : 'prefix'} aria-pressed={current === cardKey(s)} onClick={() => tap(s)}>
          <b>{s.letter}</b><small>/{s.ipa}/</small>
          <span><span aria-hidden="true">{s.picture}</span> {s.example}</span>
        </button>
      ))}
    </div>
  );
  return (
    <section aria-label="Letters" hidden={hidden}>
      <h2>Tap a letter</h2>
      {cards(alphabet)}
      <h2>Vowels together</h2>
      {cards(vowelTeams)}
      <h2>Letters together</h2>
      {cards(letterGroups)}
    </section>
  );
}
