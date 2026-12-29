import { useState } from 'react';
import { phoneticGroups } from '../data/sounds.js';
import { ipaOf, keyOf, prefixesFor, prefixLetters, soundClip, spellingOf, withPhonetic, wordFor, wordsWith } from '../logic.js';
import { useSpeech } from '../useSpeech.js';

export default function Builder({ hidden, play }) {
  const [build, setBuild] = useState({ prefix: '', phonetic: 'at' });
  const [group, setGroup] = useState(phoneticGroups[0]);
  const [lit, setLit] = useState(''); // the block being sounded out
  const { prefix, phonetic } = build;
  const word = wordFor(build);
  const speech = useSpeech(word, hidden);
  const phoneticClip = keyOf({ prefix: '', phonetic });

  const say = (clip) => { setLit(''); play([clip]); };
  const show = (next) => { setBuild(next); say(keyOf(next)); };
  const soundOut = () => {
    const steps = prefix ? ['prefix', 'phonetic', 'all'] : ['phonetic'];
    play(prefix ? [soundClip(prefix), phoneticClip, keyOf(build)] : [phoneticClip], {
      gap: 0.3,
      onStep: (i) => setLit(steps[i] ?? ''),
    });
  };
  const block = (slot) => `block ${slot} ${lit === slot || lit === 'all' ? 'lit' : ''}`;

  return (
    <section aria-label="Make words" hidden={hidden}>
      <div className="stage">
        <div className="picture" aria-hidden="true">{word?.picture ?? '❓'}</div>
        <div className="blocks">
          {prefix ? (
            <button className={block('prefix')} onClick={() => say(soundClip(prefix))}
              aria-label={`Prefix ${prefixLetters(prefix, phonetic)}. Hear it.`}>
              {prefixLetters(prefix, phonetic)}
            </button>
          ) : <span className="block prefix empty" role="img" aria-label="Prefix is empty" />}
          <button className={block('phonetic')} onClick={() => say(phoneticClip)} aria-label={`Sound ${phonetic}. Hear it.`}>
            {phonetic}
          </button>
        </div>
        <p className="ipa" aria-live="polite"><span className="sr">{spellingOf(build)}</span> /{ipaOf(build)}/</p>
        <div className="actions">
          <button className="primary" onClick={() => say(keyOf(build))}>🔊 Hear it</button>
          <button onClick={soundOut}>🐢 Slowly</button>
          {speech.supported && word && (
            <button onClick={() => { setLit(''); speech.toggle(); }}>{speech.listening ? '✋ Stop' : '🎤 Say it'}</button>
          )}
        </div>
        <p className={`feedback ${speech.feedback.tone}`} role="status">{speech.feedback.text}</p>
      </div>

      <div className="pickers">
        <fieldset className="prefix">
          <legend>Add a prefix</legend>
          <div className="chips">
            {prefixesFor(phonetic).map((id) => (
              <button key={id} aria-pressed={prefix === id} onClick={() => show({ phonetic, prefix: prefix === id ? '' : id })}>
                {prefixLetters(id, phonetic)}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset className="phonetic">
          <legend>Pick a sound</legend>
          <div className="groups" role="group" aria-label="Sounds that start with">
            {phoneticGroups.map((g) => (
              <button key={g.letter} aria-pressed={group === g} onClick={() => setGroup(g)}>{g.letter}</button>
            ))}
          </div>
          <div className="chips">
            {group.phonetics.map(({ id }) => (
              <button key={id} aria-pressed={phonetic === id} onClick={() => show(withPhonetic(build, id))}>{id}</button>
            ))}
          </div>
        </fieldset>
      </div>

      <h2>Words you can make</h2>
      <div className="cards">
        {wordsWith(phonetic).map((w) => (
          <button key={w.word} onClick={() => { show({ prefix: w.prefix, phonetic }); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
            <span className="emoji" aria-hidden="true">{w.picture}</span>{w.word}
          </button>
        ))}
      </div>
    </section>
  );
}
