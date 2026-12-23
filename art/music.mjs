// Makes the quiet music loop of the camp: plucked strings and a soft hand drum on a five-note scale. Original.
// Run with: node art/music.mjs (needs ffmpeg). To use your own music, replace public/music/reerka.ogg.
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { rng } from './lib.mjs';
const R = 44100, BPM = 84, BEAT = 60 / BPM, BARS = 16, LEN = Math.round(BARS * 4 * BEAT * R), r = rng(21);
const out = new Float32Array(LEN);
/** Plucked string (Karplus-Strong). Notes wrap around the end, so the loop has no gap. */
function pluck(at, freq, vol, soft = 0.5, len = 2.6) {
  const n = Math.round(R / freq); let prev = 0; const buf = Float32Array.from({ length: n }, () => (prev = prev * soft + (r() * 2 - 1) * (1 - soft)));
  const from = Math.round(at * R); const total = Math.round(len * R); let lp = 0;
  for (let i = 0; i < total; i++) { const k = i % n; const v = buf[k]; buf[k] = (v + buf[(k + 1) % n]) * 0.4985; lp += (v - lp) * 0.35; out[(from + i) % LEN] += lp * vol * Math.min(1, (total - i) / 4000); }
}
function drum(at, freq, vol, len) { const from = Math.round(at * R); for (let i = 0; i < len * R; i++) { const t = i / R; out[(from + i + LEN) % LEN] += Math.sin(2 * Math.PI * freq * (t + 0.012 * Math.exp(-t * 40))) * Math.exp(-t * (6 / len)) * vol + (r() * 2 - 1) * Math.exp(-t * 160) * vol * 0.25; } }
const scale = [196, 220, 261.6, 293.7, 329.6, 392, 440, 523.3, 587.3]; // G A C D E
const phrases = [[4, null, 5, 4, 3, null, 2, null], [3, 4, 3, null, 2, 1, 0, null], [2, null, 3, 4, 5, null, 6, 5], [4, 3, 2, null, 2, null, null, null], [5, null, 7, 6, 5, null, 4, null], [6, 5, 4, null, 3, 4, 2, null]];
const song = [0, 1, 0, 3, 2, 1, 4, 3, 5, 1, 2, 3, 4, 5, 0, 3]; const bass = [98, 130.8, 98, 130.8, 110, 98, 130.8, 98];
for (let bar = 0; bar < BARS; bar++) {
  const t0 = bar * 4 * BEAT;
  phrases[song[bar]].forEach((n, i) => { if (n === null) return; const t = t0 + i * BEAT / 2 + r.range(0, 0.012) + (i % 2 ? 0.03 : 0); pluck(t, scale[n], 0.5 * r.range(0.8, 1)); if (r() < 0.18) pluck(t + BEAT / 4, scale[Math.max(0, n - 1)], 0.24); });
  pluck(t0, bass[bar % 8], 0.55, 0.8, 3); pluck(t0 + 2.5 * BEAT, bass[bar % 8] * 1.5, 0.32, 0.8, 2);
  if (bar > 1) for (const [b, f, v] of [[0, 82, 0.34], [1.5, 150, 0.14], [2, 82, 0.2], [3, 150, 0.17], [3.5, 150, 0.1]]) drum(t0 + b * BEAT, f, v, f < 100 ? 0.4 : 0.16);
}
// A little room, also wrapping around.
for (const [d, g] of [[0.083, 0.2], [0.127, 0.15], [0.211, 0.1]]) { const dry = out.slice(); const k = Math.round(d * R); for (let i = 0; i < LEN; i++) out[i] += dry[(i - k + LEN) % LEN] * g; }
const peak = out.reduce((m, v) => Math.max(m, Math.abs(v)), 0); const pcm = Int16Array.from(out, (v) => (v / peak) * 26000);
const dir = new URL('../public/music/', import.meta.url).pathname; mkdirSync(dir, { recursive: true });
writeFileSync(`${dir}t.raw`, Buffer.from(pcm.buffer)); execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 's16le', '-ar', String(R), '-ac', '1', '-i', `${dir}t.raw`, '-c:a', 'libopus', '-b:a', '56k', `${dir}reerka.ogg`]); rmSync(`${dir}t.raw`);
console.log(`${(LEN / R).toFixed(1)} s`);
