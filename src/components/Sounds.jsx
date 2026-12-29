import { useState } from 'react';
import { alphabet, letterGroups, vowels } from '../data/sounds.js';
import { letterClips } from '../logic.js';

export default function Sounds({ hidden, play }) {
  const [current, setCurrent] = useState(null);
  const tap = (s) => {
    setCurrent(s.letter);
    play(letterClips(s), { gap: 0.35 }); // "b … bat"
  };
  const cards = (list) => (
    <div className="cards letters">
      {list.map((s) => (
        <button key={s.letter} className={vowels.includes(s) ? 'vowel' : 'prefix'} aria-pressed={current === s.letter} onClick={() => tap(s)}>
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
      <h2>Letters together</h2>
      {cards(letterGroups)}
    </section>
  );
}
