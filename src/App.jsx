import { useCallback, useState } from 'react';
import { play as playClips } from './audio.js';
import Builder from './components/Builder.jsx';
import Sounds from './components/Sounds.jsx';
import Quiz from './components/Quiz.jsx';
import PwaStatus from './components/PwaStatus.jsx';

const VIEWS = { build: ['🧱', 'Make words'], sounds: ['🔤', 'Letters'], quiz: ['👂', 'Listen'] };

export default function App() {
  const [view, setView] = useState('build');
  const [audioError, setAudioError] = useState(false);

  const play = useCallback((names, options) => {
    setAudioError(false);
    playClips(names, options).catch(() => { setAudioError(true); options?.onStep?.(-1); });
  }, []);

  return (
    <>
      <header>
        <h1>Sound Blocks</h1>
        <nav aria-label="Games">
          {Object.entries(VIEWS).map(([id, [icon, label]]) => (
            <button key={id} aria-current={view === id ? 'page' : undefined} onClick={() => setView(id)}>
              <span aria-hidden="true">{icon}</span> {label}
            </button>
          ))}
        </nav>
      </header>
      <main>
        {audioError && <p role="alert" className="bad">The sound could not play. Check the connection and try again.</p>}
        {/* Kept mounted so a child's work and stars survive switching games. */}
        <Builder hidden={view !== 'build'} play={play} />
        <Sounds hidden={view !== 'sounds'} play={play} />
        <Quiz hidden={view !== 'quiz'} play={play} />
      </main>
      <PwaStatus />
    </>
  );
}
