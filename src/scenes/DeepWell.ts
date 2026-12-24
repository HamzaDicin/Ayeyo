import { AtWell } from './AtWell';
import type { Target } from './Level';

/** Ceelka 1. The deep well: the child goes to it, pulls the rope hand over hand, and brings water. */
export class DeepWell extends AtWell {
  private strolling = false;
  constructor() { super('ceelka_1'); }
  protected build(): void {
    this.strolling = false; this.look = 1300; this.spot = { ayeeyo: 900, home: 1085, nirig: 1385 }; this.scenery(960);
    this.counter({}, { x: 0, y: 0 }); this.dig(1590, 672); this.waterJar(1262, 640);
    this.ayeeyo = this.actor('ayeeyo', 900, 652, 0.92); this.nirig = this.actor('nirig', 1385, 612, 0.64).face(-1); this.child = this.actor('child', 1085, 704, 0.9).face(1);
    this.target({ phrase: 'kaalay', at: () => ({ x: 900, y: 510 }), w: 150, h: 290 }); this.target(this.wellTarget()); this.target(this.ropeTarget());
    this.target({ phrase: 'istaag', at: () => ({ x: this.child.x, y: 600 }), w: 130, h: 200 });
    // A second bucket that nobody uses, because somebody lives in it.
    this.hide('frog', 1440, 668, 0.8, { x: 1440, y: 655 }, (f) => this.jump(f, 46), 1690); this.prop('bucket', 1440, 712, 1, 0.72);
    this.plants([['fg_grass', 1000, 0.8], ['fg_rocks', 2560, 0.9]]);
  }
  protected async before(phrase: string): Promise<void> { await this.letDown(); if (phrase === 'istaag') { await this.home(); this.stroll(); } else { this.strolling = false; await this.home(); this.child.face(1); } }
  /** Up and down in front of Ayeeyo until she is heard. */
  private stroll(): void { this.strolling = true; let far = false; const next = (): void => { if (!this.strolling) return; void this.go(this.child, far ? 1130 : 1045, 120).then((ok) => { if (ok) { far = !far; next(); } }); }; next(); }
  private stop(): void { this.strolling = false; this.halt(this.child); }
  protected async demo(phrase: string): Promise<void> { this.stop(); await this.say(phrase, false, true); await this.commonDemo(phrase); void this.home(); }
  protected async right(phrase: string): Promise<void> {
    this.stop(); if (await this.common(phrase, true)) return;
    this.child.play('surprised'); this.ayeeyo.play('happy', 1200); await this.go(this.nirig, this.child.x + 150, 340); this.nirig.play('tumble'); await this.wait(1500); this.nirig.play('idle'); this.child.play('idle');
  }
  protected async wrong(t: Target, asked: string): Promise<void> { this.stop(); if (!(await this.common(t.phrase, false))) await this.show(this.child, 'thinking', 1000); await this.home(); if (asked === 'istaag') this.stroll(); }
}
