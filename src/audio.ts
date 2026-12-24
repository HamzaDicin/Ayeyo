/** Small sounds made in code, so taps answer at once and nothing has to load. No voices: those come from recordings only. */
let ctx: AudioContext | undefined;
let out: GainNode | undefined;
let noise: AudioBuffer | undefined;

function ready(): AudioContext | undefined {
  try {
    if (!ctx) {
      ctx = new AudioContext({ latencyHint: 'interactive' });
      out = ctx.createGain(); out.gain.value = 0.35; out.connect(ctx.destination);
      noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch { return undefined; } // A phone without working audio must still run the game.
}
function tone(freq: number, len: number, vol: number, type: OscillatorType = 'sine', to = freq, delay = 0): void {
  const c = ready(); if (!c || !out) return;
  const t = c.currentTime + delay; const o = c.createOscillator(); const g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g).connect(out); o.start(t); o.stop(t + len + 0.02);
}
function hiss(len: number, vol: number, freq: number): void {
  const c = ready(); if (!c || !out || !noise) return;
  const s = c.createBufferSource(); const f = c.createBiquadFilter(); const g = c.createGain(); const t = c.currentTime;
  s.buffer = noise; f.type = 'bandpass'; f.frequency.setValueAtTime(freq, t); f.frequency.exponentialRampToValueAtTime(freq * 0.35, t + len);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  s.connect(f).connect(g).connect(out); s.start(t, Math.random() * 0.3, len);
}
/** Stand-in for a phrase that nobody has recorded yet: a soft hum with one note per syllable. Clearly not speech. Returns its length in ms. */
export function murmur(text: string, slow: boolean): number {
  const beats = text.toLowerCase().split(' ').map((w) => w.match(/[aeiou]+/g)?.map((v) => v.length > 1) ?? [false]); const k = slow ? 1.45 : 1; let t = 0.05;
  beats.forEach((word, i) => { word.forEach((long, j) => { const len = (long ? 0.3 : 0.19) * k; const f = [262, 294, 330, 294, 247][(i * 2 + j) % 5]!; tone(f, len, 0.7, 'triangle', f * 0.97, t); tone(f * 2, len * 0.8, 0.12, 'sine', f * 2, t); t += len * 0.92; }); t += 0.1 * k; });
  return t * 1000 + 250;
}

/** One quiet loop per land, from public/music. Replace a file there to change the music. */
class Music {
  private gain?: GainNode; private node?: AudioBufferSourceNode; private name = ''; private low = false; private on = true;
  private readonly loaded = new Map<string, AudioBuffer>();
  async play(name: string): Promise<void> {
    const c = ready(); if (!c || name === this.name) return; this.halt(); this.name = name;
    try {
      if (!this.loaded.has(name)) { const r = await fetch(`music/${name}.ogg`); this.loaded.set(name, await c.decodeAudioData(await r.arrayBuffer())); }
      if (this.name !== name) return;
      this.gain = c.createGain(); this.gain.gain.value = 0; this.gain.connect(c.destination);
      this.node = c.createBufferSource(); this.node.buffer = this.loaded.get(name)!; this.node.loop = true; this.node.connect(this.gain); this.node.start(); this.level(1.5);
    } catch { this.name = ''; }
  }
  halt(): void { try { this.node?.stop(); } catch { /* not started */ } this.node = undefined; this.gain = undefined; this.name = ''; }
  duck(low: boolean): void { this.low = low; this.level(low ? 0.12 : 0.6); }
  enable(on: boolean): void { this.on = on; this.level(0.2); }
  private level(sec: number): void { if (ctx && this.gain) this.gain.gain.setTargetAtTime(this.on ? (this.low ? 0.05 : 0.3) : 0, ctx.currentTime, sec / 3); }
}
export const music = new Music();
/** Silence everything while the app is in the background. */
export const sleep = (asleep: boolean): void => { if (ctx) void (asleep ? ctx.suspend() : ctx.resume()).catch(() => undefined); };

const PENTA = [392, 440, 523, 587, 659, 784, 880, 1047, 1175];
export const sound = {
  tap: () => tone(520, 0.09, 0.5, 'triangle', 760),
  sand: () => hiss(0.12, 0.35, 900),
  bell: () => { tone(330, 0.16, 0.8, 'triangle', 300); tone(870, 0.07, 0.3, 'square', 840); tone(300, 0.14, 0.6, 'triangle', 280, 0.13); },
  splash: () => { hiss(0.5, 0.8, 2200); tone(300, 0.2, 0.3, 'sine', 700); },
  star: (i: number) => { const f = PENTA[i % PENTA.length]!; tone(f, 1.3, 0.45); tone(f * 2, 0.9, 0.16, 'sine', f * 2, 0.02); },
  bleat: (low = false) => { const f = low ? 330 : 440; for (let i = 0; i < 7; i++) tone(f + (i % 2) * 38, 0.07, 0.32, 'sawtooth', f - 12, i * 0.055); },
  rustle: () => { hiss(0.1, 0.4, 3200); setTimeout(() => hiss(0.14, 0.35, 2500), 110); },
  wind: () => { hiss(1.3, 0.5, 700); hiss(0.9, 0.3, 1500); },
  /** Milk in a wooden bowl. */
  milk: () => { hiss(0.16, 0.3, 2600); tone(620, 0.12, 0.25, 'sine', 420, 0.09); },
  camel: () => tone(150, 0.7, 0.4, 'sawtooth', 95),
  /** An owl, far away in the night, and crickets. */
  owl: () => { tone(392, 0.22, 0.4, 'sine', 370); tone(370, 0.5, 0.45, 'sine', 330, 0.34); for (let i = 0; i < 6; i++) tone(2900, 0.05, 0.08, 'triangle', 2900, 0.9 + i * 0.09); },
  gulp: () => [0, 0.17, 0.34].forEach((d) => tone(210, 0.12, 0.6, 'sine', 130, d)),
  thunder: () => { hiss(1.6, 0.35, 160); tone(70, 1.1, 0.4, 'sine', 45); },
  /** A gentle "not that one": never a buzzer. */
  hmm: () => { tone(330, 0.16, 0.4, 'triangle', 311); tone(294, 0.24, 0.4, 'triangle', 277, 0.17); },
  yes: () => [523, 659, 784].forEach((f, i) => tone(f, 0.35, 0.45, 'triangle', f, i * 0.08)),
  bead: () => { tone(1047, 0.5, 0.4); tone(1568, 0.6, 0.25, 'sine', 1568, 0.07); },
  wonder: () => PENTA.slice(0, 7).forEach((f, i) => tone(f, 0.9, 0.35, 'sine', f, i * 0.09)),
};
