import content from '../../content/phrases.json';
import defaults from '../../content/default-voice.json';
import { murmur, music } from '../audio';
import type { Clips, Source } from './clips';
import { STUDIO, type AnyVoice } from './voices';

type Wait = (ms: number) => Promise<unknown>;
export const DEFAULTS = defaults as string[];
const somali = new Map(content.phrases.map((p) => [p.id, p.somali]));

/** Plays Ayeeyo's phrases: always one whole recording. */
export class Speaker {
  private el?: HTMLAudioElement; private url?: string; private turn = 0;
  constructor(private readonly clips: Clips, private readonly voice: () => AnyVoice) {}
  source(id: string): Source { return this.clips.source(id, this.voice()); }

  /** Resolves when she has finished. `wait` is the scene's clock, so a paused game also pauses her. */
  async say(id: string, slow: boolean, wait: Wait): Promise<void> {
    this.stop(); const turn = this.turn; music.duck(true);
    try {
      const wav = await this.clips.get(this.voice(), id) ?? await this.clips.get(STUDIO, id);
      if (turn !== this.turn) return;
      if (wav) await this.play(new Blob([wav as BlobPart], { type: 'audio/wav' }), slow);
      else if (DEFAULTS.includes(id)) await this.play(`voice/${id}.ogg`, slow);
      else await wait(murmur(somali.get(id) ?? id, slow));
    } finally { if (turn === this.turn) music.duck(false); }
  }
  /** Used for playback in the family area too. Never rejects and always ends, so the game cannot get stuck on a sound. */
  play(what: Blob | string, slow = false): Promise<void> {
    const el = new Audio(); this.el = el;
    if (typeof what !== 'string') this.url = URL.createObjectURL(what);
    el.src = typeof what === 'string' ? what : this.url!; el.playbackRate = slow ? 0.75 : 1;
    return new Promise((ok) => {
      const done = () => { clearTimeout(limit); if (this.el === el) this.release(); ok(); }; let limit = setTimeout(done, 5000);
      el.onloadedmetadata = () => { clearTimeout(limit); limit = setTimeout(done, ((Number.isFinite(el.duration) ? el.duration : 12) / el.playbackRate) * 1000 + 2500); };
      el.onended = el.onerror = el.onpause = done; el.play().catch(done);
    });
  }
  stop(): void { this.turn++; this.el?.pause(); this.release(); music.duck(false); }
  private release(): void { if (this.url) URL.revokeObjectURL(this.url); this.url = undefined; this.el = undefined; }
}
