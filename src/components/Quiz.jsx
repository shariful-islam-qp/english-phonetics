import { useState } from 'react';
import { keyOf, quizRound } from '../logic.js';

export default function Quiz({ hidden, play }) {
  const [round, setRound] = useState(() => quizRound());
  const [wrong, setWrong] = useState([]); // wrong pictures tapped this round
  const [done, setDone] = useState(false);
  const [stars, setStars] = useState(0);
  const { answer, options } = round;

  const tap = (option) => {
    if (option === answer) {
      setDone(true);
      if (!wrong.length) setStars(stars + 1);
      play([keyOf(answer)]);
    } else {
      setWrong([...wrong, option]);
      play([keyOf(option), keyOf(answer)], { gap: 0.5 }); // what they tapped, then what to find
    }
  };
  const next = () => {
    const r = quizRound(answer);
    setRound(r);
    setWrong([]);
    setDone(false);
    play([keyOf(r.answer)]);
  };

  return (
    <section id="quiz" aria-label="Listen" hidden={hidden}>
      <h2>Listen. Tap the picture.</h2>
      <button className="primary big" onClick={() => play([keyOf(answer)])}>🔊 Hear it</button>
      <div className="cards options">
        {options.map((o) => (
          <button key={o.word} disabled={done || wrong.includes(o)} onClick={() => tap(o)}
            aria-label={`Picture: ${o.word}`}
            className={done && o === answer ? 'right' : wrong.includes(o) ? 'wrong' : ''}>
            <span className="emoji" aria-hidden="true">{o.picture}</span>
            <span>{done || wrong.includes(o) ? o.word : '\u00a0'}</span>
          </button>
        ))}
      </div>
      <p role="status" className={`feedback ${done ? 'good' : ''}`}>
        {done ? `Yes! ${answer.word}!` : wrong.length ? 'Listen and try again.' : ''}
      </p>
      {done && <button autoFocus className="big" onClick={next}>Next ➜</button>}
      {stars > 0 && <p className="stars">⭐ {stars}</p>}
    </section>
  );
}
