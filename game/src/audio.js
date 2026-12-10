// Willowmere Farm — a small WebAudio synth: hoe thud, water pour, plant pop, harvest chime,
// coin, chicken cluck and the day chime. One job: sound. No audio files, no network, built lazily
// on the first key or click so browsers allow it.

let ctx = null;
let master = null;
let noiseBuffer = null;
let muted = false;

function ensure() {
  if (ctx) return ctx;
  const AudioCtor = window.AudioContext ?? window.webkitAudioContext;
  if (!AudioCtor) return null;
  try {
    ctx = new AudioCtor();
  } catch {
    return null;
  }
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  const length = Math.floor(ctx.sampleRate * 0.4);
  noiseBuffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = noiseBuffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    last = 0.96 * last + 0.04 * white;
    data[i] = last;
  }
  return ctx;
}

export function unlockAudio() {
  const c = ensure();
  if (c && c.state === 'suspended') c.resume();
}

export function setMuted(value) {
  muted = value;
  if (master) master.gain.value = value ? 0 : 0.5;
}

export function isMuted() {
  return muted;
}

function tone(freq, duration, type = 'sine', gain = 0.18, slideTo = null, delay = 0) {
  const c = ensure();
  if (!c || muted) return;
  const start = c.currentTime + delay;
  const osc = c.createOscillator();
  const env = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), start + duration);
  env.gain.setValueAtTime(0.0001, start);
  env.gain.exponentialRampToValueAtTime(gain, start + Math.min(0.02, duration * 0.3));
  env.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(env);
  env.connect(master);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}

function noise(duration, gain = 0.16, filterFreq = 900, delay = 0) {
  const c = ensure();
  if (!c || muted || !noiseBuffer) return;
  const start = c.currentTime + delay;
  const src = c.createBufferSource();
  src.buffer = noiseBuffer;
  const filter = c.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = filterFreq;
  const env = c.createGain();
  env.gain.setValueAtTime(0.0001, start);
  env.gain.exponentialRampToValueAtTime(gain, start + 0.012);
  env.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  src.connect(filter);
  filter.connect(env);
  env.connect(master);
  src.start(start);
  src.stop(start + duration + 0.02);
}

export function sfx(name) {
  if (!ensure() || muted) return;
  switch (name) {
    case 'hoe':
      noise(0.16, 0.3, 420);
      tone(96, 0.14, 'triangle', 0.16, 58);
      break;
    case 'water':
      noise(0.4, 0.12, 1800);
      tone(520, 0.25, 'sine', 0.05, 300);
      break;
    case 'plant':
      tone(420, 0.09, 'sine', 0.14, 620);
      tone(620, 0.08, 'sine', 0.08, 760, 0.05);
      break;
    case 'harvest':
      tone(523, 0.12, 'triangle', 0.13);
      tone(659, 0.14, 'triangle', 0.12, null, 0.07);
      tone(784, 0.2, 'triangle', 0.1, null, 0.14);
      break;
    case 'coin':
      tone(880, 0.07, 'square', 0.06);
      tone(1174, 0.12, 'square', 0.05, null, 0.06);
      break;
    case 'cluck':
      tone(720, 0.05, 'sawtooth', 0.05, 420);
      tone(520, 0.06, 'sawtooth', 0.04, 300, 0.07);
      break;
    case 'day':
      tone(392, 0.5, 'sine', 0.12);
      tone(523, 0.6, 'sine', 0.1, null, 0.12);
      tone(659, 0.7, 'sine', 0.08, null, 0.24);
      break;
    case 'error':
      tone(180, 0.12, 'triangle', 0.1, 140);
      break;
    case 'sleep':
      tone(330, 0.5, 'sine', 0.08, 180);
      break;
    default:
      break;
  }
}
