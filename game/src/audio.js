// audio.js — every sound in the game, synthesised with WebAudio.
// One job: a music-box melody, storm ambience, and small effects. No audio
// files ship with the game; the browser builds each sound from oscillators
// and filtered noise. Audio starts on the first click (browsers demand it).

let ctx = null;
let master = null;
let musicTimer = null;
let muted = false;

// A music-box lullaby in A minor, original: a slow waltz the keeper's wife
// used to hum. Notes are [midi, beats]; the loop is 8 bars.
const MELODY = [
  [69, 1], [72, 1], [76, 1], [79, 1], [76, 1], [72, 1],
  [74, 1], [77, 1], [81, 1], [77, 1], [74, 1], [71, 1],
  [72, 1], [76, 1], [79, 1], [84, 1], [79, 1], [76, 1],
  [77, 2], [74, 1], [71, 1], [69, 2], [0, 2],
];
const BASS = [45, 0, 0, 52, 0, 0, 41, 0, 0, 52, 0, 0, 45, 0, 0, 52, 0, 0, 41, 0, 0, 52, 0, 0];
const BEAT_SEC = 0.42;

function midiToFreq(m) {
  return 440 * Math.pow(2, (m - 69) / 12);
}

export function ensureAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') void ctx.resume();
    return;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.5;
  master.connect(ctx.destination);
  startMusic();
  startStorm();
}

function pluck(freq, when, dur, vol, type = 'sine') {
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.setValueAtTime(0, when);
  g.gain.linearRampToValueAtTime(vol, when + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
  osc.connect(g);
  g.connect(master);
  osc.start(when);
  osc.stop(when + dur + 0.05);
  // A music box rings twice: a faint octave shimmer above the note.
  const shimmer = ctx.createOscillator();
  const sg = ctx.createGain();
  shimmer.type = 'sine';
  shimmer.frequency.value = freq * 2;
  sg.gain.setValueAtTime(0, when);
  sg.gain.linearRampToValueAtTime(vol * 0.25, when + 0.01);
  sg.gain.exponentialRampToValueAtTime(0.0001, when + dur * 0.6);
  shimmer.connect(sg);
  sg.connect(master);
  shimmer.start(when);
  shimmer.stop(when + dur);
}

function startMusic() {
  let step = 0;
  let nextTime = ctx.currentTime + 0.1;
  const schedule = () => {
    if (!ctx) return;
    while (nextTime < ctx.currentTime + 0.6) {
      const [note, beats] = MELODY[step % MELODY.length];
      if (note > 0) pluck(midiToFreq(note), nextTime, BEAT_SEC * beats * 1.8, 0.16);
      const bass = BASS[step % BASS.length];
      if (bass > 0) pluck(midiToFreq(bass - 12), nextTime, BEAT_SEC * 2.4, 0.10, 'triangle');
      nextTime += BEAT_SEC * beats;
      step += 1;
    }
  };
  musicTimer = window.setInterval(schedule, 200);
  schedule();
}

// The storm: looped brown noise, low and soft, with an occasional thunder roll.
let noiseBuf = null;
function startStorm() {
  const len = ctx.sampleRate * 3;
  noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = noiseBuf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02; // brown-ish
    data[i] = last * 3;
  }
  const src = ctx.createBufferSource();
  src.buffer = noiseBuf;
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 320;
  const g = ctx.createGain();
  g.gain.value = 0.05;
  src.connect(filter);
  filter.connect(g);
  g.connect(master);
  src.start();
  window.setInterval(() => {
    if (muted || !ctx) return;
    if (Math.random() < 0.3) thunder();
  }, 9000);
}

function thunder() {
  if (!ctx || !noiseBuf) return;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuf;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(120, ctx.currentTime);
  filter.frequency.exponentialRampToValueAtTime(50, ctx.currentTime + 2.5);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.22, ctx.currentTime + 0.15);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 2.8);
  src.connect(filter);
  filter.connect(g);
  g.connect(master);
  src.start();
  src.stop(ctx.currentTime + 3);
}

// One-shot effects. Each is a few oscillators, nothing more.
export function sfx(name) {
  if (!ctx || muted) return;
  const t = ctx.currentTime;
  if (name === 'click') pluck(660, t, 0.08, 0.10, 'triangle');
  else if (name === 'pickup') { pluck(523, t, 0.25, 0.14); pluck(784, t + 0.09, 0.3, 0.14); }
  else if (name === 'creak') {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(90, t);
    osc.frequency.linearRampToValueAtTime(60, t + 0.5);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.06, t + 0.1);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
    osc.connect(g); g.connect(master);
    osc.start(t); osc.stop(t + 0.6);
  } else if (name === 'strike') {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 2500;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.18, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
    src.connect(filter); filter.connect(g); g.connect(master);
    src.start(t); src.stop(t + 0.3);
  } else if (name === 'success') {
    [523, 659, 784, 1047].forEach((f, i) => pluck(f, t + i * 0.09, 0.5, 0.15));
  } else if (name === 'squawk') {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(1400, t);
    osc.frequency.exponentialRampToValueAtTime(700, t + 0.18);
    g.gain.setValueAtTime(0.05, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
    osc.connect(g); g.connect(master);
    osc.start(t); osc.stop(t + 0.22);
  } else if (name === 'step') {
    pluck(180, t, 0.05, 0.05, 'triangle');
  }
}

export function setMuted(m) {
  muted = m;
  if (master) master.gain.value = m ? 0 : 0.5;
}

export function isMuted() {
  return muted;
}
