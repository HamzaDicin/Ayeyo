// Makes one quiet music loop per land: plucked strings and a soft hand drum on five-note scales. Original.
// Run with: node art/music.mjs [land] (needs ffmpeg). To use your own music, replace public/music/<land>.ogg.
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { rng } from './lib.mjs';
const R = 44100, BARS = 16;
const _ = null; const wave = [0, 1, 0, 3, 2, 1, 4, 3, 5, 1, 2, 3, 4, 5, 0, 3];
const LANDS = {
  reerka: { bpm: 84, seed: 21, scale: [196, 220, 261.6, 293.7, 329.6, 392, 440, 523.3, 587.3], // G A C D E
    phrases: [[4, _, 5, 4, 3, _, 2, _], [3, 4, 3, _, 2, 1, 0, _], [2, _, 3, 4, 5, _, 6, 5], [4, 3, 2, _, 2, _, _, _], [5, _, 7, 6, 5, _, 4, _], [6, 5, 4, _, 3, 4, 2, _]], song: wave, bass: [98, 130.8, 98, 130.8, 110, 98, 130.8, 98], beat: [[0, 82, 0.34], [1.5, 150, 0.14], [2, 82, 0.2], [3, 150, 0.17], [3.5, 150, 0.1]] },
  // The well: a work song that pulls on the first and third beat, with drops of water between.
  ceelka: { bpm: 92, seed: 34, scale: [220, 246.9, 293.7, 329.6, 370, 440, 493.9, 587.3, 659.3], drops: 0.3, // A B D E F#
    phrases: [[2, _, 2, 3, 5, _, 3, _], [5, _, 4, 3, 2, _, 1, _], [2, 3, 4, _, 5, 6, 5, _], [4, _, 3, _, 2, _, _, _], [7, _, 6, 5, 6, _, 5, _], [5, 4, 3, 4, 2, _, 0, _]], song: [0, 1, 0, 3, 2, 1, 2, 3, 4, 5, 4, 3, 2, 1, 0, 3], bass: [146.8, 110, 146.8, 110, 123.5, 146.8, 110, 146.8], beat: [[0, 76, 0.38], [1, 160, 0.1], [2, 76, 0.32], [2.5, 160, 0.12], [3.5, 160, 0.12]] },
  // The market: quicker, with a hand drum that skips.
  suuqa: { bpm: 104, seed: 55, scale: [196, 233.1, 261.6, 293.7, 349.2, 392, 466.2, 523.3, 587.3], // G Bb C D F
    phrases: [[5, 5, _, 4, 3, _, 2, 3], [4, _, 3, 2, 0, _, _, _], [2, 3, 4, 5, _, 4, 3, _], [3, _, 2, _, 0, _, _, _], [7, _, 6, 5, 6, 5, 4, _], [5, 4, _, 3, 4, 3, 2, _]], song: [0, 1, 0, 3, 2, 5, 4, 1, 4, 5, 2, 3, 0, 5, 2, 3], bass: [98, 98, 116.5, 98, 130.8, 116.5, 98, 98], beat: [[0, 88, 0.34], [0.75, 170, 0.12], [1.5, 170, 0.16], [2, 88, 0.24], [2.75, 170, 0.12], [3.25, 170, 0.12], [3.5, 170, 0.16]] },
  // The coast: long waves that rise and fall under a rowing song.
  xeebta: { bpm: 80, seed: 71, scale: [196, 220, 246.9, 293.7, 329.6, 392, 440, 493.9, 587.3], waves: 0.12, // G A B D E
    phrases: [[0, 2, 3, 4, 5, 4, 3, 2], [4, _, 5, _, 7, _, 5, _], [7, 6, 5, _, 4, 3, 4, _], [3, _, 2, _, 0, _, _, _], [5, _, 7, 8, 7, _, 6, _], [5, 4, 3, 4, 2, _, _, _]], song: [0, 1, 0, 3, 2, 5, 0, 3, 4, 2, 4, 5, 0, 1, 2, 3], bass: [98, 146.8, 98, 123.5, 130.8, 98, 146.8, 98], beat: [[0, 70, 0.36], [1, 130, 0.1], [2, 70, 0.22], [2.75, 130, 0.1], [3, 130, 0.12]] },
  // The road of stars: slow steps, much silence, and high notes like stars.
  jidka: { bpm: 66, seed: 89, scale: [220, 261.6, 293.7, 329.6, 392, 440, 523.3, 587.3, 659.3], drops: 0.14, // A C D E G
    phrases: [[0, _, _, 2, 3, _, _, _], [5, _, 4, _, 3, _, _, _], [7, _, _, 6, 5, _, 4, _], [3, _, 2, _, 0, _, _, _], [8, _, _, _, 7, _, 5, _], [4, 3, _, 2, 0, _, _, _]], song: [0, 1, 0, 3, 2, 1, 4, 5, 2, 3, 4, 1, 0, 5, 2, 3], bass: [110, 110, 146.8, 110, 130.8, 98, 146.8, 110], beat: [[0, 64, 0.26], [2, 64, 0.14]] },
};
for (const [land, { bpm, seed, scale, phrases, song, bass, beat, drops = 0, waves = 0 }] of Object.entries(LANDS)) {
if (process.argv[2] && process.argv[2] !== land) continue;
const BEAT = 60 / bpm, LEN = Math.round(BARS * 4 * BEAT * R), r = rng(seed);
const out = new Float32Array(LEN);
/** Plucked string (Karplus-Strong). Notes wrap around the end, so the loop has no gap. */
function pluck(at, freq, vol, soft = 0.5, len = 2.6) {
  const n = Math.round(R / freq); let prev = 0; const buf = Float32Array.from({ length: n }, () => (prev = prev * soft + (r() * 2 - 1) * (1 - soft)));
  const from = Math.round(at * R); const total = Math.round(len * R); let lp = 0;
  for (let i = 0; i < total; i++) { const k = i % n; const v = buf[k]; buf[k] = (v + buf[(k + 1) % n]) * 0.4985; lp += (v - lp) * 0.35; out[(from + i) % LEN] += lp * vol * Math.min(1, (total - i) / 4000); }
}
function drum(at, freq, vol, len) { const from = Math.round(at * R); for (let i = 0; i < len * R; i++) { const t = i / R; out[(from + i + LEN) % LEN] += Math.sin(2 * Math.PI * freq * (t + 0.012 * Math.exp(-t * 40))) * Math.exp(-t * (6 / len)) * vol + (r() * 2 - 1) * Math.exp(-t * 160) * vol * 0.25; } }
/** A drop that falls into deep water: a short tone that slides up. */
function drop(at, freq, vol) { const from = Math.round(at * R); let a = 0; for (let i = 0; i < 0.22 * R; i++) { const t = i / R; a += (2 * Math.PI * freq * (1 + t * 2.2)) / R; out[(from + i) % LEN] += Math.sin(a) * Math.exp(-t * 22) * vol; } }
for (let bar = 0; bar < BARS; bar++) {
  const t0 = bar * 4 * BEAT;
  phrases[song[bar]].forEach((n, i) => { if (n === null) return; const t = t0 + i * BEAT / 2 + r.range(0, 0.012) + (i % 2 ? 0.03 : 0); pluck(t, scale[n], 0.5 * r.range(0.8, 1)); if (r() < 0.18) pluck(t + BEAT / 4, scale[Math.max(0, n - 1)], 0.24); });
  pluck(t0, bass[bar % 8], 0.55, 0.8, 3); pluck(t0 + 2.5 * BEAT, bass[bar % 8] * 1.5, 0.32, 0.8, 2);
  if (bar > 1) for (const [b, f, v] of beat) drum(t0 + b * BEAT, f, v, f < 100 ? 0.4 : 0.16);
  if (drops) for (const b of [1.25, 2.75, 3.75]) if (r() < drops * 1.6) drop(t0 + b * BEAT, scale[5 + Math.floor(r() * 4)] * 1.5, 0.16);
}
// Water: soft noise that swells once every two bars.
if (waves) { let lp = 0; const T = 8 * BEAT; for (let i = 0; i < LEN; i++) { lp += ((r() * 2 - 1) - lp) * 0.06; out[i] += lp * waves * 3 * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / R / T)) ** 2; } }
// A little room, also wrapping around.
for (const [d, g] of [[0.083, 0.2], [0.127, 0.15], [0.211, 0.1]]) { const dry = out.slice(); const k = Math.round(d * R); for (let i = 0; i < LEN; i++) out[i] += dry[(i - k + LEN) % LEN] * g; }
const peak = out.reduce((m, v) => Math.max(m, Math.abs(v)), 0); const pcm = Int16Array.from(out, (v) => (v / peak) * 26000);
const dir = new URL('../public/music/', import.meta.url).pathname; mkdirSync(dir, { recursive: true });
writeFileSync(`${dir}t.raw`, Buffer.from(pcm.buffer)); execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 's16le', '-ar', String(R), '-ac', '1', '-i', `${dir}t.raw`, '-c:a', 'libopus', '-b:a', '56k', `${dir}${land}.ogg`]); rmSync(`${dir}t.raw`);
console.log(`${land}: ${(LEN / R).toFixed(1)} s`);
}
