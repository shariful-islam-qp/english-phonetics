# Sound Blocks

A React progressive web app that helps kindergarten children sound out their first words.

- **Make words**: pick a phonetic, which can be one letter (`o`) or several (`at`, `ing`), and add a prefix (`g`, `c`, `sh`) in front to make a picture word. Nothing is added after the phonetic, and only prefixes that make a real word are offered.
- **Letters**: tap a letter, or letters that go together (`sh`, `tr`), to hear the sound and an example.
- **Listen**: hear a word, tap its picture.

## Run it

    npm install
    npm run dev        # development; the service worker is off here
    npm run build && npm run preview    # the real PWA, at http://localhost:4173
    npm test

Host `dist/` on any static host with **HTTPS**. The whole app, sounds included, works offline after the first visit.
On iPhone and iPad install it with Share, then "Add to Home Screen".

## Change the words

Edit `src/data/words.js` (and `src/data/sounds.js` for a new prefix or phonetic), then run `npm run audio` (macOS with Xcode tools) and `npm test`.

## Notes

- "Say it" uses the browser's speech recognition. Some browsers, including Chrome, may send the child's recording to their own servers.
- The voice is [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M) (`af_heart`, Apache 2.0), changed to sound like a little girl in `tools/audio/child.js` (raise `PITCH` for a younger voice). `npm run audio` makes every clip and lists words a speech recogniser did not understand, so you know which ones to listen to.
- `archive/full-version.zip` is the earlier, larger version (39 sounds, 1,374 words). It is not part of the app.
# english-phonetics
