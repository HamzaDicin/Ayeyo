export type Kind = 'ogg' | 'mp4' | 'mp3' | 'aac' | 'wav' | 'webm' | 'flac' | 'amr' | 'other' | 'empty';

/** Looks at the first bytes, because the name and type that other apps give are often wrong. */
export function sniff(d: Uint8Array): { kind: Kind; seconds?: number } {
  if (d.length < 12) return { kind: d.length ? 'other' : 'empty' };
  const s = String.fromCharCode(...d.subarray(0, 12));
  if (s.startsWith('OggS')) return { kind: 'ogg', seconds: oggSeconds(d) };
  if (s.slice(4, 8) === 'ftyp') return { kind: 'mp4' };
  if (s.startsWith('RIFF') && s.endsWith('WAVE')) return { kind: 'wav' };
  if (s.startsWith('fLaC')) return { kind: 'flac' };
  if (s.startsWith('#!AMR')) return { kind: 'amr' };
  if (s.startsWith('ID3')) return { kind: 'mp3' };
  if (d[0] === 0x1a && d[1] === 0x45 && d[2] === 0xdf && d[3] === 0xa3) return { kind: 'webm' };
  if (d[0] === 0xff && (d[1]! & 0xf6) === 0xf0) return { kind: 'aac' };
  if (d[0] === 0xff && (d[1]! & 0xe0) === 0xe0) return { kind: 'mp3' };
  return { kind: 'other' };
}
/** Length from the last page, so an hour-long note is refused before it fills the memory. */
function oggSeconds(d: Uint8Array): number | undefined {
  const opus = String.fromCharCode(...d.subarray(0, 200)).includes('OpusHead'); if (!opus) return undefined;
  for (let i = d.length - 27; i > 0; i--) if (d[i] === 0x4f && d[i + 1] === 0x67 && d[i + 2] === 0x67 && d[i + 3] === 0x53) {
    const v = new DataView(d.buffer, d.byteOffset + i, 14); return (v.getUint32(6, true) + v.getUint32(10, true) * 2 ** 32) / 48000;
  }
  return undefined;
}
