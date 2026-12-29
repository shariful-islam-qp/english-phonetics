// Small audio helpers. Samples are Float32Array at 24 kHz.
export const RATE = 24000;
const HOP = 120, WIN = 480; // 5 ms and 20 ms

const level = (x) => {
  const out = [];
  for (let i = 0; i + WIN <= x.length; i += HOP) {
    let s = 0;
    for (let j = 0; j < WIN; j++) s += x[i + j] ** 2;
    out.push(Math.sqrt(s / WIN));
  }
  return out;
};
const spectrum = (x) => {
  const out = [], K = 24;
  for (let i = 0; i + WIN <= x.length; i += HOP) {
    const row = [];
    for (let k = 0; k < K; k++) {
      const f = 120 * 75 ** (k / (K - 1)); // 120 Hz to 9 kHz
      let a = 0, b = 0;
      for (let j = 0; j < WIN; j++) {
        const w = 0.5 - 0.5 * Math.cos((2 * Math.PI * j) / WIN), p = (2 * Math.PI * f * j) / RATE;
        a += x[i + j] * w * Math.cos(p);
        b += x[i + j] * w * Math.sin(p);
      }
      row.push(Math.log(1e-3 + Math.hypot(a, b)));
    }
    out.push(row);
  }
  return out;
};

// The part after the longest pause, i.e. what follows the lead-in word.
export function afterPause(x) {
  const e = level(x), quiet = Math.max(...e) * 0.03;
  const first = e.findIndex((v) => v > quiet), last = e.findLastIndex((v) => v > quiet);
  let best = { end: 0, length: 0 }, run = 0;
  for (let i = first; i <= last; i++) {
    run = e[i] < quiet ? run + 1 : 0;
    if (run > best.length) best = { end: i + 1, length: run };
  }
  if (best.length * HOP < RATE * 0.1) throw new Error('No pause after the lead-in');
  return x.slice(Math.max(0, best.end - 5) * HOP, (last + 8) * HOP);
}

// Sample where a leading consonant turns into the vowel: the sharpest change of sound.
export function consonantEnd(x) {
  const B = spectrum(x), n = B.length;
  const mean = (a, b) => B[0].map((_, k) => { let s = 0; for (let i = a; i < b; i++) s += B[i][k]; return s / (b - a); });
  let best = 0, most = 0;
  for (let t = 16; t < n * 0.6; t++) {
    const p = mean(t - 8, t), q = mean(t, t + 8);
    const d = Math.hypot(...p.map((v, k) => v - q[k]));
    if (d > most) { most = d; best = t; }
  }
  return best * HOP;
}
export function steadyPart(x, a, b) {
  const l = level(x.slice(a, b)), th = Math.max(...l) * 0.45;
  return [a + l.findIndex((v) => v > th) * HOP, Math.min(b, a + l.findLastIndex((v) => v > th) * HOP + WIN)];
}

// Time-stretch without changing pitch (WSOLA): map(o) is the input sample to sound at output sample o.
function warp(x, length, map) {
  const N = 720, H = N / 2, SEARCH = 200, span = x.length - N, y = new Float32Array(length + N);
  let prev = null;
  for (let o = 0; o < length; o += H) {
    const centre = Math.max(0, Math.min(span, Math.round(map(o))));
    let at = centre, top = -Infinity;
    for (let p = centre - SEARCH; prev !== null && p <= centre + SEARCH; p++) {
      if (p < 0 || p > span) continue;
      let s = 0, e = 1e-9;
      for (let j = 0; j < H; j += 2) { s += (x[prev + H + j] ?? 0) * x[p + j]; e += x[p + j] ** 2; }
      if (s / Math.sqrt(e) > top) { top = s / Math.sqrt(e); at = p; }
    }
    for (let j = 0; j < N; j++) y[o + j] += x[at + j] * (0.5 - 0.5 * Math.cos((2 * Math.PI * (j + 0.5)) / N));
    prev = at;
  }
  return fade(y.slice(0, length), 0.02, 0.1);
}
export function fade(x, inSec, outSec) {
  const a = inSec * RATE | 0, b = outSec * RATE | 0;
  for (let i = 0; i < a; i++) x[i] *= i / a;
  for (let i = 0; i < b; i++) x[x.length - 1 - i] *= Math.sin((Math.PI / 2) * (i / b));
  return x;
}
// "mmmuh": hold samples a..b, then carry on naturally for up to `tail` seconds.
export const holdThenGo = (x, a, b, sec, tail) => {
  const h = sec * RATE | 0, length = Math.min(h + tail * RATE, h + x.length - b) | 0;
  return warp(x, length, (o) => (o < h ? a + (o / h) * (b - a) : b + o - h));
};

// Brings the loudest 0.2 s to `target` and rounds off peaks, so every clip sounds equally loud.
export function loudness(x) {
  const l = level(x), n = Math.min(40, l.length);
  let best = 0;
  for (let i = 0; i + n <= l.length; i++) {
    let s = 0;
    for (let j = 0; j < n; j++) s += l[i + j] ** 2;
    best = Math.max(best, Math.sqrt(s / n));
  }
  return best;
}
export function normalise(x, target) {
  const gain = target / loudness(x);
  return x.map((v) => { const s = Math.abs(v * gain); return Math.sign(v) * (s < 0.6 ? s : 0.6 + 0.35 * Math.tanh((s - 0.6) / 0.35)); });
}
export function wav(x) {
  const b = Buffer.alloc(44 + x.length * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + x.length * 2, 4); b.write('WAVEfmt ', 8);
  b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(RATE, 24);
  b.writeUInt32LE(RATE * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(x.length * 2, 40);
  x.forEach((v, i) => b.writeInt16LE(Math.round(v * 32767), 44 + i * 2));
  return b;
}
export const stretch = (x, ratio) => warp(x, x.length * ratio | 0, (o) => o / ratio);
