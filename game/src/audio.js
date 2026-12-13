// audio.js — tiny synthesized sound effects for SCRAPFORGE.
//
// No audio files: every sound is a few oscillators and noise bursts
// shaped in code, so the game stays fully offline in a handful of
// bytes. Sounds are short and quiet; a mute toggle lives on the top
// bar. The context is created lazily on the first user gesture.

let ctx = null;
let muted = false;

function ac() {
  if (muted) return null;
  if (!ctx) {
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      return null;
    }
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, dur, type = "square", vol = 0.05, slideTo = null, delay = 0) {
  const a = ac();
  if (!a) return;
  const t0 = a.currentTime + delay;
  const osc = a.createOscillator();
  const gain = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(a.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noise(dur, vol = 0.06, delay = 0) {
  const a = ac();
  if (!a) return;
  const t0 = a.currentTime + delay;
  const len = Math.max(1, Math.floor(a.sampleRate * dur));
  const buffer = a.createBuffer(1, len, a.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = a.createBufferSource();
  src.buffer = buffer;
  const gain = a.createGain();
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  const filter = a.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 900;
  src.connect(filter).connect(gain).connect(a.destination);
  src.start(t0);
}

export const sfx = {
  play() {
    tone(520, 0.07, "square", 0.04, 760);
  },
  hit(big = false) {
    noise(big ? 0.22 : 0.12, big ? 0.1 : 0.06);
    tone(big ? 140 : 190, 0.12, "sawtooth", 0.05, 60);
  },
  block() {
    tone(300, 0.08, "triangle", 0.05, 210);
  },
  hurt() {
    tone(220, 0.16, "sawtooth", 0.06, 70);
    noise(0.1, 0.05);
  },
  draw() {
    tone(700, 0.05, "sine", 0.03, 900);
  },
  coin() {
    tone(880, 0.06, "square", 0.035);
    tone(1320, 0.09, "square", 0.035, null, 0.055);
  },
  forge() {
    tone(196, 0.2, "sawtooth", 0.06, 98);
    noise(0.25, 0.05, 0.05);
    tone(784, 0.14, "square", 0.04, null, 0.22);
  },
  victory() {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.16, "square", 0.045, null, i * 0.11));
  },
  defeat() {
    [392, 330, 262, 196].forEach((f, i) => tone(f, 0.2, "sawtooth", 0.045, null, i * 0.13));
  },
  click() {
    tone(440, 0.04, "sine", 0.025, 500);
  },
};

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}
