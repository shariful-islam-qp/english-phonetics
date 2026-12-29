// Plays clips through Web Audio. The service worker keeps every clip for offline use.
async function load(name) {
  const res = await fetch(new URL(`audio/${name}.m4a`, document.baseURI));
  // Some hosts answer a missing file with the index page and status 200.
  if (!res.ok || res.headers.get('content-type')?.includes('text/html')) throw new Error(`Missing clip: ${name}`);
  return res.arrayBuffer();
}

let ctx, sources = [], timers = [], token = 0;
export function stop() {
  token++;
  sources.forEach((s) => s.stop());
  timers.forEach(clearTimeout);
  sources = [];
  timers = [];
}
// Plays clips one after another; a newer call replaces an older one.
// onStep(i) runs as clip i starts, and onStep(-1) when all have finished.
export async function play(names, { gap = 0, onStep } = {}) {
  stop();
  const mine = token;
  if (!ctx) {
    if (navigator.audioSession) navigator.audioSession.type = 'playback'; // ignore the iPhone mute switch
    ctx = new AudioContext();
  }
  const resumed = ctx.resume(); // must be called during the tap, before any await
  const buffers = await Promise.all(names.map(async (n) => ctx.decodeAudioData(await load(n))));
  await resumed;
  if (mine !== token) return;
  let wait = 0.02;
  buffers.forEach((buffer, i) => {
    const s = new AudioBufferSourceNode(ctx, { buffer });
    s.connect(ctx.destination);
    s.start(ctx.currentTime + wait);
    sources.push(s);
    if (onStep) timers.push(setTimeout(onStep, wait * 1000, i));
    wait += buffer.duration + gap;
  });
  if (onStep) timers.push(setTimeout(onStep, wait * 1000, -1));
}
