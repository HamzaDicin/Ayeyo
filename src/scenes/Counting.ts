import Phaser from 'phaser';
import { app } from '../app';
import { sound } from '../audio';
import { countOf, fits, MOST } from '../levels/counts';
import { Errands } from './Errands';
import { DEPTH } from './Land';
import type { Target } from './Level';

type Pic = Phaser.GameObjects.Image;
/** Where things of one kind come from: a tap puts one more of them on the counting place. */
export interface Heap { kind: string; x: number; y: number; w: number; h: number; /** The pictures of single things, one after another. */ frames: string[]; scale: number; /** What a tap means while she is not asking for a number. */ phrase?: string; tint?: number; /** Where a thing appears; the middle of the heap if left out. */ from?: { x: number; y: number }; tap?: () => void }
interface Mat { x: number; y: number; gap: number; line: number; most: number }

/** Levels in which the child counts things out by hand, one tap each, and then says "ready" with the check mark. */
export abstract class Counting extends Errands {
  protected mat!: Mat; /** What the seller asks for. */ protected coins?: number;
  private heaps!: Map<string, { heap: Heap; target: Target }>; private laid!: { kind: string; pic: Pic; k: number }[]; private check?: Phaser.GameObjects.Container;

  /** Call this first while building. */
  protected counter(mat: Partial<Mat>, ready: { x: number; y: number }): void {
    this.mat = { x: 1330, y: 640, gap: 78, line: 76, most: MOST, ...mat }; this.heaps = new Map(); this.laid = []; this.coins = undefined; const m = this.mat; const rows = Math.ceil(m.most / 5);
    this.check = this.add.container(ready.x, ready.y, [this.add.image(0, 0, 'common', 'bead_btn').setScale(116 / 186), this.add.image(0, -1, 'common', 'ico_check').setScale(0.44)]).setDepth(DEPTH.front + 5).setVisible(false);
    this.tweens.add({ targets: this.check, scale: 1.07, duration: 620, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    const self = this; const on = (): boolean => this.counting && this.laid.length > 0;
    this.target({ get phrase() { const p = self.status.phrase ?? ''; return fits(p, self.have, self.coins) ? p : 'ready'; }, key: 'ready', at: () => ready, w: 120, h: 120, on });
    // One too many? A tap on the things takes the last one back.
    this.target({ phrase: 'take_back', key: 'mat', at: () => ({ x: m.x, y: m.y + ((rows - 1) * m.line) / 2 - 32 }), w: m.gap * 5, h: Math.max(112, rows * m.line), on, use: () => { this.takeOne(); return true; } });
  }
  protected heap(h: Heap): Target {
    const target = this.target({ phrase: h.phrase ?? `heap_${h.kind}`, key: `heap_${h.kind}`, at: () => ({ x: h.x, y: h.y }), w: h.w, h: h.h, use: () => { if (!this.counting) return false; h.tap?.(); this.addOne(h.kind); return true; } });
    this.heaps.set(h.kind, { heap: h, target }); return target;
  }
  protected asksCount(phrase: string): boolean { return !!countOf(phrase, this.coins); }
  private get counting(): boolean { return this.status.phase === 'asking' && this.asksCount(this.status.phrase ?? ''); }
  get have(): Record<string, number> { const n: Record<string, number> = {}; for (const l of this.laid) n[l.kind] = (n[l.kind] ?? 0) + 1; return n; }
  /** For the tests: where to tap, how often, and how many are there. */
  get need(): { key: string; n: number; have: number } | undefined { const c = this.counting ? countOf(this.status.phrase!, this.coins) : undefined; if (!c) return undefined; const kind = this.kindFor(this.status.phrase!); return { key: `heap_${kind}`, n: c.n, have: this.laid.length }; }
  /** Any kind will do for "count to ten": then the first one here. */
  private kindFor(phrase: string): string { return countOf(phrase, this.coins)?.kind ?? [...this.heaps.keys()][0]!; }
  private slot(i: number): { x: number; y: number } { return { x: this.mat.x + ((i % 5) - 2) * this.mat.gap, y: this.mat.y + Math.floor(i / 5) * this.mat.line }; }

  protected addOne(kind: string): void {
    if (this.laid.length && this.laid[0]!.kind !== kind) this.sweep();
    if (this.laid.length >= this.mat.most) { sound.hmm(); this.laid.forEach((l) => this.shake(l.pic)); return; }
    const h = this.heaps.get(kind)!.heap; const i = this.laid.length; const to = this.slot(i); const from = h.from ?? h; const k = h.scale / 1.5;
    const pic = this.add.image(from.x, from.y, `${this.id}_props`, h.frames[i % h.frames.length]!).setOrigin(0.5, 1).setScale(k * 0.7).setDepth(DEPTH.front + 2); if (h.tint) pic.setTint(h.tint); this.laid.push({ kind, pic, k });
    sound.star(i); this.tweens.add({ targets: pic, x: to.x, y: { value: to.y, ease: 'Back.in' }, scale: k, duration: 300, onComplete: () => pic.setDepth(DEPTH.actors + to.y) });
  }
  private back(l: { kind: string; pic: Pic }): void { const h = this.heaps.get(l.kind)!.heap; const to = h.from ?? h; this.tweens.killTweensOf(l.pic); this.tweens.add({ targets: l.pic, x: to.x, y: to.y, alpha: 0, duration: 260, onComplete: () => l.pic.destroy() }); }
  private takeOne(): void { const l = this.laid.pop(); if (l) { sound.rustle(); this.back(l); } }
  /** Everything goes back where it came from. */
  protected sweep(): void { this.laid.forEach((l) => this.back(l)); this.laid = []; }

  // ---------- Showing, praising, helping ----------
  /** Counted through once more, each with its own note. */
  protected async countThrough(ms = 230): Promise<void> { for (const [i, l] of this.laid.entries()) { sound.star(i); this.tweens.add({ targets: l.pic, y: l.pic.y - 22, duration: 110, yoyo: true, ease: 'Sine.out' }); await this.wait(ms); } }
  protected async counted(): Promise<void> { this.child.play('happy'); this.ayeeyo.play('happy'); this.nirig.play('happy'); await this.countThrough(); await this.wait(650); for (const r of [this.child, this.ayeeyo, this.nirig]) r.play('idle'); }
  /** Not the number she said. The things stay, so the child can add or take away; another kind of thing goes back. */
  protected async miscounted(asked: string): Promise<void> {
    this.laid.forEach((l) => this.shake(l.pic)); this.ayeeyo.play('thinking', 1100); await this.show(this.child, 'thinking', 1000);
    const kind = countOf(asked, this.coins)?.kind; if (kind && this.laid.length && this.laid[0]!.kind !== kind) { sound.rustle(); this.sweep(); await this.wait(300); }
  }
  protected async demoCount(phrase: string): Promise<void> {
    const kind = this.kindFor(phrase); const { heap, target } = this.heaps.get(kind)!; await super.lead(target);
    for (let i = countOf(phrase, this.coins)!.n; i > 0; i--) { heap.tap?.(); this.addOne(kind); await this.wait(330); }
    await this.wait(250); this.nirig.play('happy', 900); this.ayeeyo.play('happy', 900); await this.countThrough(120); await this.wait(600); this.sweep(); await this.wait(300);
  }
  protected override answerTo(phrase: string): Target | undefined { return this.asksCount(phrase) ? this.heaps.get(this.kindFor(phrase))!.target : super.answerTo(phrase); }
  /** The third help also shows an empty place for each thing. */
  protected override reveal(phrase: string): Phaser.GameObjects.GameObject[] {
    const n = countOf(phrase, this.coins)?.n ?? 0; return Array.from({ length: n }, (_, i) => { const at = this.slot(i); return this.add.image(at.x, at.y - 30, 'common', 'ring').setScale(0.48).setTint(0xd9661f).setDepth(DEPTH.actors + 500); });
  }
  protected override tick(dt: number): void { super.tick(dt); this.check?.setVisible(this.counting && this.laid.length > 0); }
  /** How well the child knows a phrase, for harder choices. */
  protected knows(phrase: string): number { return app.store.child.memory[phrase]?.strength ?? 0; }
}
