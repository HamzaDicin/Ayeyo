export interface Step { phrase: string; /** Shown by the nirig first. */ intro?: boolean; /** Asked again after the answer was shown. */ again?: boolean }
export interface Answer { right: boolean; firstTry: boolean; /** False for a repeat inside the level: the child was just shown it. */ counts: boolean }

/** The run through one level: what to ask, how much to help, and what comes back. */
export class Session {
  private misses = 0;
  private constructor(public left: Step[], private total: number, private passed: number, private shown: string[]) {}
  static start(steps: Step[]): Session { return new Session(steps.map((s) => ({ ...s })), steps.length, 0, []); }
  /** Continue from a saved place; undefined when there is none or it is damaged. */
  static from(x: unknown): Session | undefined {
    const o = x as { left?: Step[]; total?: number; passed?: number; shown?: string[] } | null;
    if (!o || !Array.isArray(o.left) || !o.left.length || !o.left.every((s) => s && typeof s.phrase === 'string')) return undefined;
    if (!Number.isInteger(o.total) || !Number.isInteger(o.passed) || o.passed! < 0 || o.passed! > o.total! || o.total! < 1) return undefined;
    return new Session(o.left, o.total!, o.passed!, Array.isArray(o.shown) ? o.shown : []);
  }
  toJSON(): object { return { left: this.left, total: this.total, passed: this.passed, shown: this.shown }; }

  get current(): Step | undefined { return this.left[0]; }
  get progress(): number { return this.passed / this.total; }
  /** 0 none, 1 slower repeat, 2 the nirig looks toward the answer, 3 the answer glows. */
  get help(): number { return Math.min(3, this.misses); }

  answer(phrase: string): Answer {
    const step = this.current; if (!step) throw new Error('The level is over');
    const counts = !step.again;
    if (phrase !== step.phrase) { this.misses++; return { right: false, firstTry: false, counts }; }
    const firstTry = this.misses === 0; const wasShown = this.help === 3;
    this.misses = 0; this.left.shift();
    if (counts) this.passed++;
    // Once per phrase and level, so a level always ends.
    if (wasShown && !this.shown.includes(phrase)) { this.shown.push(phrase); this.left.splice(2, 0, { phrase, again: true }); }
    return { right: true, firstTry, counts };
  }
}
