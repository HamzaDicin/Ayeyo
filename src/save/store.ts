import { fresh, record, today } from '../learn/memory';
import type { Files } from './files';
import { repair, type Child, type Save } from './model';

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

  /** False when it could not be saved, for example because the phone is full. The game goes on either way. */
  save(): Promise<boolean> {
    const next = new TextEncoder().encode(JSON.stringify(this.data));
    const job = this.queue.then(async () => {
      try { if (this.last) await this.files.write(PREVIOUS, this.last); await this.files.write(MAIN, next); this.last = next; return true; } catch { return false; }
    });
    this.queue = job; return job;
  }
}
