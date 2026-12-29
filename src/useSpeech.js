import { useEffect, useRef, useState } from 'react';
import { stop } from './audio.js';
import { heardMatches } from './logic.js';

const Recognition = globalThis.SpeechRecognition ?? globalThis.webkitSpeechRecognition;
const ERRORS = {
  'not-allowed': 'Microphone access is blocked. Allow it in the browser to practise speaking.',
  'service-not-allowed': 'Speech recognition is turned off in this browser.',
  'no-speech': 'I did not hear you. Try again!',
  'audio-capture': 'No microphone was found.',
  network: 'Speech recognition needs an internet connection in this browser.',
};
const EMPTY = { text: '', tone: '' };

// Listens for the word `word` (an entry of words.js, or undefined). Resets when the word changes or the view is hidden.
export function useSpeech(word, hidden) {
  const active = useRef(null);
  const [listening, setListening] = useState(false);
  const [feedback, setFeedback] = useState(EMPTY);

  const cancel = () => {
    const r = active.current;
    active.current = null; // makes any late events from r be ignored
    r?.abort();
    setListening(false);
  };
  useEffect(() => () => { cancel(); setFeedback(EMPTY); }, [word, hidden]);

  const toggle = () => {
    if (active.current) { cancel(); setFeedback(EMPTY); return; }
    stop(); // do not let the microphone hear the app
    const r = new Recognition();
    const finish = (text, tone = 'bad') => {
      if (active.current !== r) return;
      active.current = null;
      setListening(false);
      setFeedback({ text, tone });
    };
    r.lang = 'en-US';
    r.maxAlternatives = 5;
    r.onresult = (e) => {
      const heard = [...e.results[0]].map((a) => a.transcript);
      if (heardMatches(word, heard)) finish(`Great! You said “${word.word}”! ⭐`, 'good');
      else finish('Nearly! Hear it, then try again.', 'soft');
    };
    r.onerror = (e) => finish(ERRORS[e.error] ?? 'Speech recognition failed. Try again.');
    r.onend = () => finish(ERRORS['no-speech']);
    active.current = r;
    setListening(true);
    setFeedback({ text: `Say “${word.word}”!`, tone: '' });
    try { r.start(); } catch { finish('Could not start listening. Try again.'); }
  };
  return { supported: Boolean(Recognition), listening, feedback, toggle };
}
