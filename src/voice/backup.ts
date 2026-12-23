import { strToU8, unzipSync, zipSync } from 'fflate';
import { PHRASE_ID, type Clips } from './clips';
import { fromWav, VoiceError } from './dsp';
import { VOICES, type AnyVoice, type Voice } from './voices';

const LABEL = 'codka-ayeeyo.json';
const NAME = /^voices\/([a-z]+)\/([a-z0-9_]+)\.wav$/;
// A message of one minute, with room to spare.
const MAX_CLIP = 3_500_000;

/** One zip with every recording. Also used by the studio, to export the default voice. */
export async function packBackup(clips: Clips, voices: readonly AnyVoice[] = VOICES): Promise<Uint8Array> {
  const out: Record<string, Uint8Array> = { [LABEL]: strToU8(JSON.stringify({ app: 'codka-ayeeyo', version: 1 })) };
  for (const { voice, phrase } of clips.all(voices)) { const d = await clips.get(voice, phrase); if (d) out[`voices/${voice}/${phrase}.wav`] = d; }
  return zipSync(out, { level: 1 });
}
/** Reads a backup without changing anything. Unknown or damaged entries are counted, never saved. */
export function readBackup(file: Uint8Array): { clips: { voice: Voice; phrase: string; wav: Uint8Array }[]; skipped: number } {
  let skipped = 0; let z: Record<string, Uint8Array>;
  try { z = unzipSync(file, { filter: (f) => { if (f.name.endsWith('/')) return false; const ok = f.originalSize <= MAX_CLIP; if (!ok) skipped++; return ok; } }); } catch { throw new VoiceError('backup'); }
  if (!z[LABEL]) throw new VoiceError('backup');
  delete z[LABEL];
  const clips = [];
  for (const [name, wav] of Object.entries(z)) {
    const m = NAME.exec(name);
    if (m && VOICES.includes(m[1] as Voice) && PHRASE_ID.test(m[2]!) && fromWav(wav)) clips.push({ voice: m[1] as Voice, phrase: m[2]!, wav }); else skipped++;
  }
  return { clips, skipped };
}
