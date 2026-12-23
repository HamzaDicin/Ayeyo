/** Small files that survive updates. A write either finishes completely or leaves the old file as it was. */
export interface Files {
  read(path: string): Promise<Uint8Array | undefined>;
  write(path: string, data: Uint8Array): Promise<void>;
  remove(path: string): Promise<void>;
  /** Paths that start with `prefix`. */
  list(prefix: string): Promise<string[]>;
}
export class FullError extends Error { constructor() { super('No room left on this phone'); } }

/** Used in tests, and when a browser refuses storage. */
export class MemoryFiles implements Files {
  room = Infinity;
  private readonly all = new Map<string, Uint8Array>();
  async read(p: string) { return this.all.get(p)?.slice(); }
  async write(p: string, d: Uint8Array) { if (d.length > this.room) throw new FullError(); this.all.set(p, d.slice()); }
  async remove(p: string) { this.all.delete(p); }
  async list(prefix: string) { return [...this.all.keys()].filter((k) => k.startsWith(prefix)); }
}

/** For the browser version used in development and tests. The phone uses real files, see native.ts. */
export class BrowserFiles implements Files {
  private constructor(private readonly db: IDBDatabase) {}
  static open(): Promise<Files> {
    return new Promise((done) => {
      try {
        const r = indexedDB.open('codka-ayeeyo', 1);
        r.onupgradeneeded = () => r.result.createObjectStore('files');
        r.onsuccess = () => done(new BrowserFiles(r.result)); r.onerror = () => done(new MemoryFiles());
      } catch { done(new MemoryFiles()); }
    });
  }
  private run<T>(mode: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
    return new Promise((ok, no) => {
      const fail = (e: unknown) => no((e as Error | null)?.name === 'QuotaExceededError' ? new FullError() : e);
      try {
        const t = this.db.transaction('files', mode); const r = f(t.objectStore('files'));
        t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => fail(t.error ?? r.error);
      } catch (e) { fail(e); }
    });
  }
  read(p: string) { return this.run('readonly', (s) => s.get(p) as IDBRequest<Uint8Array | undefined>); }
  async write(p: string, d: Uint8Array) { await this.run('readwrite', (s) => s.put(d, p)); }
  async remove(p: string) { await this.run('readwrite', (s) => s.delete(p)); }
  async list(prefix: string) { return (await this.run('readonly', (s) => s.getAllKeys())).map(String).filter((k) => k.startsWith(prefix)); }
}
