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
const PENTA = [392, 440, 523, 587, 659, 784, 880, 1047, 1175];
export const sound = {
  tap: () => tone(520, 0.09, 0.5, 'triangle', 760),
  sand: () => hiss(0.12, 0.35, 900),
  bell: () => { tone(330, 0.16, 0.8, 'triangle', 300); tone(870, 0.07, 0.3, 'square', 840); tone(300, 0.14, 0.6, 'triangle', 280, 0.13); },
  splash: () => { hiss(0.5, 0.8, 2200); tone(300, 0.2, 0.3, 'sine', 700); },
  star: (i: number) => { const f = PENTA[i % PENTA.length]!; tone(f, 1.3, 0.45); tone(f * 2, 0.9, 0.16, 'sine', f * 2, 0.02); },
  wonder: () => PENTA.slice(0, 7).forEach((f, i) => tone(f, 0.9, 0.35, 'sine', f, i * 0.09)),
};
