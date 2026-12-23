import { unzipSync, zipSync, strToU8 } from 'fflate';
import { describe, expect, it } from 'vitest';
import content from '../content/phrases.json';
import { MemoryFiles } from '../src/save/files';
import { packBackup, readBackup } from '../src/voice/backup';
import { Clips } from '../src/voice/clips';
import { clean, fromWav, RATE, toWav, VoiceError } from '../src/voice/dsp';
import { sniff } from '../src/voice/sniff';

const sec = (s: number) => new Float32Array(Math.round(s * RATE));
/** Quiet room noise with "speech" (a wobbling tone) from `from` to `to`. */
const speech = (len: number, from: number, to: number, vol: number, room = 0.001) => sec(len).map((_, i) => {
  const t = i / RATE; const n = (Math.sin(i * 12.9898) * 43758.5453 % 1) * room;
  return n + (t >= from && t < to ? Math.sin(t * 2 * Math.PI * 220) * vol * (0.7 + 0.3 * Math.sin(t * 25)) : 0);
});
const rms = (a: Float32Array) => Math.sqrt(a.reduce((s, v) => s + v * v, 0) / a.length);
const why = (f: () => unknown) => { try { f(); } catch (e) { return e instanceof VoiceError ? e.why : String(e); } return 'fine'; };

describe('cleaning a voice note', () => {
  it('cuts the silence before and after', () => {
    const out = clean(speech(5, 1.5, 3, 0.4)); const s = out.length / RATE;
    expect(s).toBeGreaterThan(1.5); expect(s).toBeLessThan(2);
  });
  it('keeps a pause in the middle of a phrase', () => {
    const a = speech(4, 0.5, 1.2, 0.4); speech(4, 2.2, 3, 0.4).forEach((v, i) => { a[i]! += v; });
    expect(clean(a).length / RATE).toBeGreaterThan(2.4);
  });
  it('makes quiet and loud notes about equally loud, never clipping', () => {
    const quiet = clean(speech(3, 1, 2, 0.03)); const loud = clean(speech(3, 1, 2, 0.95));
    expect(rms(quiet) / rms(loud)).toBeGreaterThan(0.7); expect(rms(quiet) / rms(loud)).toBeLessThan(1.4);
    for (const o of [quiet, loud]) expect(Math.max(...o.map(Math.abs))).toBeLessThanOrEqual(0.95);
  });
  it('works in a noisy room', () => { const s = clean(speech(5, 2, 3, 0.4, 0.03)).length / RATE; expect(s).toBeLessThan(1.8); expect(s).toBeGreaterThan(1); });
  it('explains what is wrong with a bad note', () => {
    expect(why(() => clean(sec(2)))).toBe('silent'); expect(why(() => clean(speech(3, 0, 0, 0, 0.002)))).toBe('silent');
    expect(why(() => clean(sec(0)))).toBe('silent'); expect(why(() => clean(speech(20, 1, 19, 0.4)))).toBe('long');
    expect(why(() => clean(speech(2, 0.5, 1.5, 0.4).fill(NaN)))).toBe('silent');
  });
  it('accepts a long note that is mostly silence', () => expect(clean(speech(25, 20, 21, 0.4)).length / RATE).toBeLessThan(2));
});

describe('stored sound', () => {
  it('comes back the same', () => {
    const a = speech(1, 0, 1, 0.5); const b = fromWav(toWav(a))!;
    expect(b.length).toBe(a.length); expect(Math.max(...a.map((v, i) => Math.abs(v - b[i]!)))).toBeLessThan(0.001);
  });
  it('is refused when damaged', () => {
    const w = toWav(speech(1, 0, 1, 0.5));
    for (const bad of [new Uint8Array(0), w.slice(0, 30), w.slice(0, 9000), strToU8('hello, this is not a sound at all, only some text to read')]) expect(fromWav(bad)).toBeUndefined();
  });
});

describe('recognising files before opening them', () => {
  const ogg = (codec: string, seconds: number) => {
    const page = (granule: number, body: Uint8Array) => { const p = new Uint8Array(28 + body.length); p.set(strToU8('OggS')); new DataView(p.buffer).setBigInt64(6, BigInt(granule), true); p[26] = 1; p[27] = body.length; p.set(body, 28); return p; };
    const a = page(0, strToU8(codec)), b = page(seconds * 48000, new Uint8Array(50)); const o = new Uint8Array(a.length + b.length); o.set(a); o.set(b, a.length); return o;
  };
  it('knows a WhatsApp voice note and its length', () => expect(sniff(ogg('OpusHead', 7))).toEqual({ kind: 'ogg', seconds: 7 }));
  it('knows other sound files', () => {
    expect(sniff(new Uint8Array([0, 0, 0, 24, ...strToU8('ftypM4A ')])).kind).toBe('mp4'); expect(sniff(strToU8('ID3aaaaaaaaaaa')).kind).toBe('mp3');
    expect(sniff(strToU8('RIFF0000WAVEfmt ')).kind).toBe('wav'); expect(sniff(new Uint8Array([0x1a, 0x45, 0xdf, 0xa3, 0, 0, 0, 0, 0, 0, 0, 0])).kind).toBe('webm'); expect(sniff(strToU8('#!AMR\n......')).kind).toBe('amr');
  });
  it('knows what is not a sound', () => { expect(sniff(new Uint8Array(0)).kind).toBe('empty'); expect(sniff(strToU8('%PDF-1.4 bla bla')).kind).toBe('other'); });
});

describe('family voices', () => {
  const wav = () => toWav(clean(speech(2, 0.5, 1.5, 0.4)));
  it('plays the family voice, then the default voice, then the placeholder', async () => {
    const c = await Clips.open(new MemoryFiles(), ['kaalay', 'istaag']);
    expect(c.source('kaalay', 'ayeeyo')).toBe('default'); expect(c.source('fadhiiso', 'ayeeyo')).toBe('placeholder');
    await c.put('ayeeyo', 'kaalay', wav());
    expect(c.source('kaalay', 'ayeeyo')).toBe('family'); expect(c.source('kaalay', 'hooyo')).toBe('default');
  });
  it('suggests the next missing phrase, starters first, and starts over from none', async () => {
    const c = await Clips.open(new MemoryFiles(), []); const order = ['a_a', 'b_b', 'c_c'];
    await c.put('ayeeyo', 'a_a', wav()); expect(c.next('ayeeyo', order)).toBe('b_b');
    await c.put('ayeeyo', 'c_c', wav()); await c.put('ayeeyo', 'b_b', wav()); expect(c.next('ayeeyo', order)).toBeUndefined();
  });
  it('still has every recording after a restart, and after an update that knows other phrases', async () => {
    const f = new MemoryFiles(); const c = await Clips.open(f, []); await c.put('awoowe', 'kaalay', wav());
    const d = await Clips.open(f, ['new_one']); expect(d.has('awoowe', 'kaalay')).toBe(true); expect(await d.get('awoowe', 'kaalay')).toEqual(await c.get('awoowe', 'kaalay'));
  });
  it('keeps the old recording when a new one does not fit', async () => {
    const f = new MemoryFiles(); const c = await Clips.open(f, []); const old = wav(); await c.put('ayeeyo', 'kaalay', old); f.room = 0;
    await expect(c.put('ayeeyo', 'kaalay', toWav(clean(speech(4, 0.2, 3.5, 0.4))))).rejects.toMatchObject({ why: 'full' });
    expect(await c.get('ayeeyo', 'kaalay')).toEqual(old); await expect(c.put('ayeeyo', 'istaag', wav())).rejects.toMatchObject({ why: 'full' }); expect(c.has('ayeeyo', 'istaag')).toBe(false);
  });
  it('falls back when a recording is damaged on the phone', async () => {
    const f = new MemoryFiles(); await f.write('voices/ayeeyo/kaalay.wav', strToU8('broken')); const c = await Clips.open(f, ['kaalay']);
    expect(await c.get('ayeeyo', 'kaalay')).toBeUndefined(); expect(c.source('kaalay', 'ayeeyo')).toBe('default');
  });
  it('covers the 12 starter phrases with one voice', async () => {
    const c = await Clips.open(new MemoryFiles(), []); for (const id of content.starters) await c.put('ayeeyo', id, wav());
    expect(c.count('ayeeyo', content.starters)).toBe(12);
  });
});

describe('backup in one file', () => {
  const wav = (v = 0.4) => toWav(clean(speech(2, 0.5, 1.5, v)));
  it('restores every voice', async () => {
    const a = await Clips.open(new MemoryFiles(), []); await a.put('ayeeyo', 'kaalay', wav()); await a.put('hooyo', 'istaag', wav());
    const file = await packBackup(a); const b = await Clips.open(new MemoryFiles(), []);
    const r = readBackup(file); for (const c of r.clips) await b.put(c.voice, c.phrase, c.wav);
    expect(await b.get('ayeeyo', 'kaalay')).toEqual(await a.get('ayeeyo', 'kaalay')); expect(b.has('hooyo', 'istaag')).toBe(true); expect(r.skipped).toBe(0);
  });
  it('refuses a file that is not a backup, without crashing', () => {
    for (const bad of [new Uint8Array(0), strToU8('nonsense'), zipSync({ 'photo.jpg': strToU8('x') })]) expect(why(() => readBackup(bad))).toBe('backup');
  });
  it('skips damaged and suspicious entries but keeps the good ones', async () => {
    const a = await Clips.open(new MemoryFiles(), []); await a.put('ayeeyo', 'kaalay', wav());
    const z = unzipSync(await packBackup(a));
    const r = readBackup(zipSync({ ...z, 'voices/ayeeyo/istaag.wav': strToU8('broken'), 'voices/../../save.json': strToU8('{}'), 'voices/stranger/kaalay.wav': wav() }));
    expect(r.clips.map((c) => c.phrase)).toEqual(['kaalay']); expect(r.skipped).toBe(3);
  });
  it('refuses a file cut off halfway', async () => {
    const a = await Clips.open(new MemoryFiles(), []); await a.put('ayeeyo', 'kaalay', wav()); const f = await packBackup(a);
    expect(why(() => readBackup(f.slice(0, f.length / 2)))).toBe('backup');
  });
});
