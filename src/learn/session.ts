export interface Step { phrase: string; /** Shown by the nirig first. */ intro?: boolean; /** Asked again after the answer was shown. */ again?: boolean; /** Steps with the same number are said together, as one list to remember. */ list?: number; /** The list must be done in this order. */ inOrder?: true }
export interface Answer { right: boolean; firstTry: boolean; /** False for a repeat inside the level: the child was just shown it. */ counts: boolean }

/** The run through one level: what to ask, how much to help, and what comes back. */
export class Session {
  private misses = 0;
  private constructor(public left: Step[], private total: number, public passed: number, private shown: string[]) {}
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
  /** The steps she says together: one, or what is left of a list. */
  private get together(): Step[] { const first = this.left[0]; if (!first) return []; if (first.list === undefined) return [first]; const end = this.left.findIndex((s) => s.list !== first.list); return end < 0 ? [...this.left] : this.left.slice(0, end); }
  /** Everything she is asking for now. */
  get asked(): string[] { return this.together.map((s) => s.phrase); }
  /** What may be answered next. */
  get open(): string[] { return this.current?.inOrder ? [this.current.phrase] : this.asked; }
  get progress(): number { return this.passed / this.total; }
  /** 0 none, 1 slower repeat, 2 the nirig looks toward the answer, 3 the answer glows. */
  get help(): number { return Math.min(3, this.misses); }

  answer(phrase: string): Answer {
    if (!this.current) throw new Error('The level is over');
    const at = this.open.indexOf(phrase); const step = this.left[Math.max(0, at)]!; const counts = !step.again;
    if (at < 0) { this.misses++; return { right: false, firstTry: false, counts }; }
    const firstTry = this.misses === 0; const wasShown = this.help === 3;
    this.misses = 0; this.left.splice(at, 1);
    if (counts) this.passed++;
    // Once per phrase and level, so a level always ends.
    if (wasShown && !this.shown.includes(phrase)) {
      let to = Math.min(2, this.left.length); while (to > 0 && to < this.left.length && this.left[to]!.list !== undefined && this.left[to]!.list === this.left[to - 1]!.list) to++;
      this.shown.push(phrase); this.left.splice(to, 0, { phrase, again: true });
    }
    return { right: true, firstTry, counts };
  }
}
