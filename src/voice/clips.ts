import { FullError, type Files } from '../save/files';
import { fromWav, VoiceError } from './dsp';
import { STUDIO, VOICES, type AnyVoice } from './voices';

export type Source = 'family' | 'default' | 'placeholder';
export const PHRASE_ID = /^[a-z0-9_]{2,40}$/;
const path = (voice: string, phrase: string) => `voices/${voice}/${phrase}.wav`;

/** All recordings on this phone. The files themselves are the list, so there is no index that could get lost. */
export class Clips {
  private readonly there = new Set<string>();
  private constructor(private readonly files: Files, private readonly defaults: ReadonlySet<string>) {}
  static async open(files: Files, defaults: readonly string[]): Promise<Clips> {
    const c = new Clips(files, new Set(defaults));
    for (const p of await files.list('voices/')) c.there.add(p);
    return c;
  }
  has(voice: AnyVoice, phrase: string): boolean { return this.there.has(path(voice, phrase)); }
  source(phrase: string, voice: AnyVoice): Source {
    if (voice !== STUDIO && this.has(voice, phrase)) return 'family';
    return this.has(STUDIO, phrase) || this.defaults.has(phrase) ? 'default' : 'placeholder';
  }
  async get(voice: AnyVoice, phrase: string): Promise<Uint8Array | undefined> {
    if (!this.has(voice, phrase)) return undefined;
    const d = await this.files.read(path(voice, phrase)).catch(() => undefined);
    if (d && fromWav(d)) return d;
    this.there.delete(path(voice, phrase)); return undefined;
  }
  async put(voice: AnyVoice, phrase: string, wav: Uint8Array): Promise<void> {
    if (!PHRASE_ID.test(phrase)) throw new VoiceError('save');
    try { await this.files.write(path(voice, phrase), wav); } catch (e) { throw new VoiceError(e instanceof FullError ? 'full' : 'save'); }
    this.there.add(path(voice, phrase));
  }
  async remove(voice: AnyVoice, phrase: string): Promise<void> { await this.files.remove(path(voice, phrase)); this.there.delete(path(voice, phrase)); }
  next(voice: AnyVoice, order: readonly string[]): string | undefined { return order.find((id) => !this.has(voice, id)); }
  count(voice: AnyVoice, of: readonly string[]): number { return of.filter((id) => this.has(voice, id)).length; }
  all(voices: readonly AnyVoice[] = VOICES): { voice: AnyVoice; phrase: string }[] {
    return [...this.there].map((p) => p.slice(0, -4).split('/')).filter(([, v]) => voices.includes(v as AnyVoice)).map(([, v, id]) => ({ voice: v as AnyVoice, phrase: id! }));
  }
}
