// Lantern Tide sound: every noise is synthesised with WebAudio —
// cast whoosh, splash, the bite ding, reel clicks, the catch chime.
// No audio files, nothing loaded. Created lazily on the first input
// so the browser's autoplay rules are respected.

let ctx = null;
let master = null;

export function wakeAudio() {
  if (ctx) {
    if (ctx.state === "suspended") ctx.resume();
    return;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
}

function tone(freq, dur, type, vol, slideTo) {
  if (!ctx) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(master);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function noiseBurst(dur, vol, filterFreq) {
  if (!ctx) return;
  const t = ctx.currentTime;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = filterFreq;
  filter.Q.value = 0.8;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(filter).connect(gain).connect(master);
  src.start(t);
}

export const sfx = {
  cast() { noiseBurst(0.35, 0.25, 900); },
  splash(big) { noiseBurst(big ? 0.5 : 0.28, big ? 0.5 : 0.3, 600); },
  nibble() { tone(660, 0.09, "sine", 0.12); },
  bite() { tone(1180, 0.16, "sine", 0.3); tone(1560, 0.22, "sine", 0.22); },
  hook() { tone(320, 0.14, "triangle", 0.3, 720); },
  reelClick() { noiseBurst(0.03, 0.1, 2400); },
  strain() { tone(180, 0.12, "sawtooth", 0.06, 240); },
  snap() { noiseBurst(0.18, 0.45, 3000); tone(1400, 0.25, "sine", 0.2, 300); },
  escape() { tone(520, 0.4, "sine", 0.18, 190); },
  catchFish() {
    [523, 659, 784, 1046].forEach((f, i) => {
      setTimeout(() => tone(f, 0.28, "triangle", 0.26), i * 95);
    });
  },
  coin() { tone(1568, 0.12, "square", 0.1); tone(2093, 0.2, "square", 0.08); },
  buy() { tone(784, 0.14, "triangle", 0.22); tone(1175, 0.22, "triangle", 0.2); },
  deny() { tone(220, 0.18, "square", 0.12, 180); },
};
