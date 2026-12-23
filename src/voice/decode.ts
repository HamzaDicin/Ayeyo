import { clean, RATE, toWav, VoiceError } from './dsp';
import { sniff } from './sniff';

const MAX_BYTES = 6_000_000, MAX_NOTE_SECONDS = 65;

/** Any sound file from another app or the recorder, made ready to store. Every failure is a VoiceError. */
export async function prepare(file: Uint8Array, most?: number): Promise<Uint8Array> {
  const { kind, seconds } = sniff(file);
  if (kind === 'empty') throw new VoiceError('damaged');
  if (kind === 'other' || kind === 'amr') throw new VoiceError('format');
  if ((seconds ?? 0) > MAX_NOTE_SECONDS || file.length > MAX_BYTES) throw new VoiceError('long');
  let sound: AudioBuffer;
  try { sound = await new OfflineAudioContext(1, 1, RATE).decodeAudioData(file.slice().buffer as ArrayBuffer); } catch { throw new VoiceError('damaged'); }
  if (sound.duration > MAX_NOTE_SECONDS) throw new VoiceError('long');
  const mono = new Float32Array(sound.length);
  for (let c = 0; c < sound.numberOfChannels; c++) { const d = sound.getChannelData(c); for (let i = 0; i < d.length; i++) mono[i]! += d[i]! / sound.numberOfChannels; }
  return toWav(clean(mono, most));
}
