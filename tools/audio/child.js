import { RATE, stretch } from './dsp.js';

// Turns the grown-up voice into a little girl's. Kokoro has no child voice.
// A child's voice is higher, and also sounds "smaller" because the mouth and throat are smaller.
// Both are moved, but by different amounts: moving the second one too far makes vowels hard to tell apart.
const PITCH = 1.4, SIZE = 1.15;
const N = 1024, HOP = N / 4, LIFTER = 60; // LIFTER: how finely the mouth shape is traced, below one pitch period

function fft(re, im) {
  for (let i = 1, j = 0; i < N; i++) {
    let bit = N >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
  }
  for (let len = 2; len <= N; len <<= 1) {
    for (let k = 0; k < len / 2; k++) {
      const c = Math.cos((2 * Math.PI * k) / len), s = -Math.sin((2 * Math.PI * k) / len);
      for (let i = k; i < N; i += len) {
        const j = i + len / 2, a = re[j] * c - im[j] * s, b = re[j] * s + im[j] * c;
        re[j] = re[i] - a; im[j] = im[i] - b; re[i] += a; im[i] += b;
      }
    }
  }
}

// Plays x faster by `ratio`, which raises pitch and mouth size together. Filtered, so no hiss folds back.
function faster(x, ratio) {
  const W = 24, y = new Float32Array(Math.floor(x.length / ratio));
  for (let i = 0; i < y.length; i++) {
    const t = i * ratio, m = Math.floor(t);
    for (let j = Math.max(0, m - W + 1); j <= Math.min(x.length - 1, m + W); j++) {
      const d = t - j, q = (Math.PI * d) / ratio;
      y[i] += (x[j] * (d ? Math.sin(q) / q : 1) * (0.5 + 0.5 * Math.cos((Math.PI * d) / W))) / ratio;
    }
  }
  return y;
}

// The length stays the same. After changing a number here, read the list of unclear words `npm run audio` prints.
export function childVoice(x, low = 0.8) {
  const y = faster(stretch(x, PITCH), PITCH), out = new Float32Array(y.length + 2 * N);
  // The lowest resonance tells vowels apart (sit/set, bed/bad), so below 1 kHz it is moved by `low` instead.
  // 0.8 was the clearest of the values tried with the recogniser.
  const from = Float64Array.from({ length: N / 2 + 1 }, (_, i) => {
    const hz = (i * RATE) / N, up = Math.max(0, Math.min(1, (hz - 1000) / 1000));
    return Math.min(N / 2 - 1, (i * PITCH) / (low + (SIZE - low) * up));
  });
  const win = Float64Array.from({ length: N }, (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N));
  for (let at = -N + HOP; at < y.length; at += HOP) {
    const re = win.map((w, i) => w * (y[at + i] ?? 0)), im = new Float64Array(N);
    fft(re, im);
    // Smooth log spectrum = the mouth shape.
    const env = Float64Array.from(re, (v, i) => Math.log(1e-5 + Math.hypot(v, im[i]))), zero = new Float64Array(N);
    fft(env, zero);
    for (let i = 0; i < N; i++) {
      const q = Math.min(i, N - i), keep = q < LIFTER ? 0.5 + 0.5 * Math.cos((Math.PI * q) / LIFTER) : 0;
      env[i] *= keep / N; zero[i] = 0;
    }
    fft(env, zero);
    for (let i = 0; i <= N / 2; i++) {
      const f = from[i], k = f | 0;
      const g = Math.exp(Math.max(-4, Math.min(3, env[k] + (env[k + 1] - env[k]) * (f - k) - env[i])));
      re[i] *= g; im[i] *= g;
      if (i && i < N / 2) { re[N - i] = re[i]; im[N - i] = -im[i]; }
    }
    for (let i = 0; i < N; i++) im[i] = -im[i]; // inverse
    fft(re, im);
    for (let i = 0; i < N; i++) if (at + i >= 0) out[at + i] += (re[i] / N) * win[i] / 1.5;
  }
  return out.slice(0, y.length);
}
