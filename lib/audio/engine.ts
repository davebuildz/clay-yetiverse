"use client";

// Lightweight procedural lo-fi engine using the Web Audio API.
// Generates a warm chord pad + soft kick + vinyl-crackle so the player
// produces real sound without shipping audio files. Each track id seeds a
// different chord progression and tempo.

type Engine = {
  ctx: AudioContext;
  master: GainNode;
  stop: () => void;
};

const CHORDS: Record<string, number[][]> = {
  default: [
    [220.0, 261.63, 329.63], // Am
    [196.0, 246.94, 293.66], // G
    [174.61, 220.0, 261.63], // F
    [196.0, 246.94, 329.63], // G/E
  ],
};

function progressionFor(seed: string): number[][] {
  // rotate a base progression by a seed-derived offset for variety
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  const base = CHORDS.default;
  const off = h % base.length;
  return base.slice(off).concat(base.slice(0, off));
}

function tempoFor(seed: string): number {
  let h = 7;
  for (let i = 0; i < seed.length; i++) h = (h * 17 + seed.charCodeAt(i)) >>> 0;
  return 70 + (h % 22); // 70–92 BPM
}

let current: Engine | null = null;

export function isPlaying(): boolean {
  return current !== null;
}

export function stopAudio() {
  if (current) {
    try {
      current.stop();
      current.ctx.close();
    } catch {
      /* noop */
    }
    current = null;
  }
}

export function startAudio(seed: string, volume = 0.7) {
  stopAudio();
  const AC =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext })
      .webkitAudioContext;
  const ctx = new AC();
  const master = ctx.createGain();
  master.gain.value = volume * 0.5;

  // gentle lowpass for the warm, muffled lo-fi tone
  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 1800;
  lp.Q.value = 0.6;
  lp.connect(master);
  master.connect(ctx.destination);

  const prog = progressionFor(seed);
  const bpm = tempoFor(seed);
  const beat = 60 / bpm;
  const barLen = beat * 4;

  let stopped = false;
  let chordIndex = 0;
  const timers: number[] = [];

  // vinyl crackle via a quiet noise buffer
  const noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const data = noiseBuf.getChannelData(0);
  for (let i = 0; i < data.length; i++) {
    data[i] = (Math.random() * 2 - 1) * (Math.random() > 0.96 ? 0.5 : 0.04);
  }
  const noise = ctx.createBufferSource();
  noise.buffer = noiseBuf;
  noise.loop = true;
  const noiseGain = ctx.createGain();
  noiseGain.gain.value = 0.015;
  const noiseHp = ctx.createBiquadFilter();
  noiseHp.type = "highpass";
  noiseHp.frequency.value = 2000;
  noise.connect(noiseHp);
  noiseHp.connect(noiseGain);
  noiseGain.connect(master);
  noise.start();

  function playChord(freqs: number[], at: number) {
    freqs.forEach((f, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = i === 0 ? "triangle" : "sine";
      osc.frequency.value = f;
      // slight detune for warmth
      osc.detune.value = (Math.random() - 0.5) * 8;
      g.gain.setValueAtTime(0, at);
      g.gain.linearRampToValueAtTime(0.18, at + 0.4);
      g.gain.linearRampToValueAtTime(0.12, at + barLen * 0.7);
      g.gain.linearRampToValueAtTime(0, at + barLen);
      osc.connect(g);
      g.connect(lp);
      osc.start(at);
      osc.stop(at + barLen + 0.1);
    });
  }

  function kick(at: number) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.frequency.setValueAtTime(120, at);
    osc.frequency.exponentialRampToValueAtTime(45, at + 0.18);
    g.gain.setValueAtTime(0.5, at);
    g.gain.exponentialRampToValueAtTime(0.001, at + 0.25);
    osc.connect(g);
    g.connect(master);
    osc.start(at);
    osc.stop(at + 0.3);
  }

  function scheduleBar() {
    if (stopped) return;
    const now = ctx.currentTime + 0.05;
    const chord = prog[chordIndex % prog.length];
    playChord(chord, now);
    // soft beat on 1 and 3
    kick(now);
    kick(now + beat * 2);
    chordIndex++;
    const id = window.setTimeout(scheduleBar, barLen * 1000);
    timers.push(id);
  }

  scheduleBar();

  current = {
    ctx,
    master,
    stop: () => {
      stopped = true;
      timers.forEach((t) => clearTimeout(t));
      try {
        noise.stop();
      } catch {
        /* noop */
      }
    },
  };

  // resume in case of autoplay policy
  if (ctx.state === "suspended") ctx.resume();
}

export function setAudioVolume(volume: number) {
  if (current) current.master.gain.value = volume * 0.5;
}
