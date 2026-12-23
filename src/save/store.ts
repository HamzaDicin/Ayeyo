import { fresh, record, today } from '../learn/memory';
import { lettersOf } from '../play/letter';
import type { Files } from './files';
import { emptyChild, emptySave, FACES, MAX_CHILDREN, MAX_NAME, repair, type Child, type Save } from './model';

const MAIN = 'save.json', PREVIOUS = 'save.prev.json';

export class Store {
  private queue: Promise<unknown> = Promise.resolve();
  private last?: Uint8Array;
  private constructor(private readonly files: Files, public data: Save) {}
  static async open(files: Files): Promise<Store> {
    for (const path of [MAIN, PREVIOUS]) {
      try {
        const raw = await files.read(path); if (!raw) continue;
        const s = new Store(files, repair(JSON.parse(new TextDecoder().decode(raw)))); s.last = raw; return s;
      } catch { /* Damaged: try the previous copy. */ }
    }
    return new Store(files, repair(undefined));
  }
  get child(): Child { return this.data.profiles[this.data.active]!; }
  answered(phrase: string, firstTry: boolean, day = today()): void { this.child.memory[phrase] = record(this.child.memory[phrase] ?? fresh(), firstTry, day); }
  choose(i: number): void { if (this.data.profiles[i]) this.data.active = i; }
  addChild(name: string): boolean {
    const all = this.data.profiles; if (all.length >= MAX_CHILDREN) return false;
    all.push({ ...emptyChild(), name: name.trim().slice(0, MAX_NAME), face: Math.max(0, FACES.findIndex((_, i) => !all.some((c) => c.face === i))) }); this.data.active = all.length - 1; return true;
  }
  /** There is always at least one child, if need be a new one. */
  async removeChild(i: number): Promise<void> {
    const now = this.child; const all = this.data.profiles; const [gone] = all.splice(i, 1); if (!all.length) all.push(emptyChild());
    this.data.active = Math.max(0, all.indexOf(now));
    if (gone) for (const p of await this.files.list(lettersOf(gone))) await this.files.remove(p);
  }
  /** Deletes all progress, settings and recordings from this phone. */
  async erase(): Promise<void> {
    await this.queue; this.data = emptySave(); this.last = undefined;
    for (const p of await this.files.list('')) await this.files.remove(p);
  }

  /** False when it could not be saved, for example because the phone is full. The game goes on either way. */
  save(): Promise<boolean> {
    const next = new TextEncoder().encode(JSON.stringify(this.data));
    const job = this.queue.then(async () => {
      try { if (this.last) await this.files.write(PREVIOUS, this.last); await this.files.write(MAIN, next); this.last = next; return true; } catch { return false; }
    });
    this.queue = job; return job;
  }
}
