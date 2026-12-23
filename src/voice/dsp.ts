/** Cleaning and storing recordings. Pure functions, so they can be tested without a phone. */
export const RATE = 24000;
/** Longest phrase kept, after trimming. */
export const MAX_SECONDS = 12;
export type Why = 'silent' | 'long' | 'damaged' | 'format' | 'full' | 'save' | 'mic' | 'backup';
export class VoiceError extends Error { constructor(readonly why: Why) { super(why); } }

const FRAME = RATE / 100;
const level = (a: Float32Array, i: number): number => { let s = 0; const end = Math.min(a.length, i + FRAME); for (let k = i; k < end; k++) s += a[k]! * a[k]!; return Math.sqrt(s / Math.max(1, end - i)); };

/** Cut silence from both ends and even the volume. Throws a VoiceError that says what is wrong. */
export function clean(input: Float32Array, most = MAX_SECONDS): Float32Array {
  const a = input.map((v) => (Number.isFinite(v) ? v : 0));
  const frames: number[] = []; for (let i = 0; i < a.length; i += FRAME) frames.push(level(a, i));
  const top = frames.reduce((m, v) => Math.max(m, v), 0);
  if (top < 0.006) throw new VoiceError('silent');
  const room = [...frames].sort((x, y) => x - y)[Math.floor(frames.length * 0.1)]!;
  // Above the noise of the room, yet never so high that a phrase without pauses loses its soft ends.
  const gate = Math.min(top * 0.25, Math.max(0.003, room * 2.2, top * 0.04));
  const loud = frames.map((v) => v > gate);
  // A single click is not speech: it takes 50 ms of sound within 80 ms.
  const speech = (i: number) => { let n = 0; for (let k = i; k < i + 8; k++) if (loud[k]) n++; return n >= 5; };
  let first = 0; while (first < frames.length && !(loud[first] && speech(first))) first++;
  let last = frames.length - 1; while (last >= first && !(loud[last] && speech(Math.max(0, last - 7)))) last--;
  if (last - first < 8) throw new VoiceError('silent');
  const from = Math.max(0, first * FRAME - RATE * 0.08), to = Math.min(a.length, (last + 1) * FRAME + RATE * 0.16);
  if ((to - from) / RATE > most) throw new VoiceError('long');
  const out = a.slice(from, to);

  let s = 0, n = 0, peak = 0;
  for (let i = first; i <= last; i++) if (loud[i]) { s += frames[i]! ** 2; n++; }
  for (const v of out) peak = Math.max(peak, Math.abs(v));
  const gain = Math.min(20, 0.13 / Math.sqrt(s / n));
  // Soft limit above 0.6, so a loud syllable does not hold the whole phrase down.
  const limit = (v: number) => { const x = Math.abs(v); return x <= 0.6 ? v : Math.sign(v) * (0.6 + 0.35 * Math.tanh((x - 0.6) / 0.35)); };
  const fade = RATE * 0.008;
  for (let i = 0; i < out.length; i++) out[i] = limit(out[i]! * gain) * Math.min(1, i / fade, (out.length - 1 - i) / fade);
  return out;
}

export function toWav(a: Float32Array): Uint8Array {
  const b = new ArrayBuffer(44 + a.length * 2); const v = new DataView(b);
  const put = (at: number, s: string) => { for (let i = 0; i < s.length; i++) v.setUint8(at + i, s.charCodeAt(i)); };
  put(0, 'RIFF'); v.setUint32(4, 36 + a.length * 2, true); put(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, RATE, true); v.setUint32(28, RATE * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); put(36, 'data'); v.setUint32(40, a.length * 2, true);
  a.forEach((x, i) => v.setInt16(44 + i * 2, Math.round(Math.max(-1, Math.min(1, x)) * 32767), true));
  return new Uint8Array(b);
}
/** Reads files made by toWav. Anything else, or a file cut short, gives undefined. */
export function fromWav(d: Uint8Array): Float32Array | undefined {
  if (d.length <= 44) return undefined;
  const v = new DataView(d.buffer, d.byteOffset, d.length); const tag = (at: number) => String.fromCharCode(d[at]!, d[at + 1]!, d[at + 2]!, d[at + 3]!);
  if (tag(0) !== 'RIFF' || tag(8) !== 'WAVE' || tag(36) !== 'data' || v.getUint32(24, true) !== RATE || v.getUint32(40, true) !== d.length - 44) return undefined;
  const out = new Float32Array((d.length - 44) / 2); for (let i = 0; i < out.length; i++) out[i] = v.getInt16(44 + i * 2, true) / 32767;
  return out;
}
