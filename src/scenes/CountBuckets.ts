import { sound } from '../audio';
import { AtWell } from './AtWell';
import type { Target } from './Level';

/** Ceelka 2. One, two, three: exactly as many buckets as she says. Too many, and the nirig tips them over. */
export class CountBuckets extends AtWell {
  constructor() { super('ceelka_2'); }
  protected build(): void {
    this.look = 1300; this.spot = { ayeeyo: 895, home: 1030, nirig: 1712 }; this.scenery(1700);
    this.counter({ x: 1520, y: 632, gap: 76, line: 82 }, { x: 1400, y: 470 }); this.dig(1215, 660, 0.86);
    this.prop('trough', 1560, 560, 1, 0.72); this.waterJar(1700, 716, 0.86);
    this.ayeeyo = this.actor('ayeeyo', 895, 648, 0.9); this.nirig = this.actor('nirig', 1712, 575, 0.56).face(-1); this.child = this.actor('child', 1030, 708, 0.86).face(1);
    this.target({ phrase: 'kaalay', at: () => ({ x: 895, y: 510 }), w: 150, h: 290 });
    const { x, y, k } = this.well; const rope = this.ropeTarget(); this.heap({ kind: 'bucket', x, y: rope.at().y, w: rope.w, h: rope.h, frames: ['bucket_full'], scale: 0.56, phrase: 'xarigga_jiid', from: { x, y: y - 110 * k }, tap: () => sound.splash() });
    this.target({ ...this.wellTarget(), use: () => { if (!this.need) return false; sound.splash(); this.addOne('bucket'); return true; } });
    this.hide('bird_bath', 1590, 508, 0.8, { x: 1590, y: 486 }, (b) => { sound.splash(); this.splash(1590, 490); this.jump(b, 60); }, 1556);
    this.plants([['fg_rocks', 1000, 0.8], ['fg_grass', 2560, 0.8]]);
  }
  protected async before(): Promise<void> { this.sweep(); await this.letDown(); await this.home(); this.child.face(1); }
  protected async demo(phrase: string): Promise<void> { await this.say(phrase, false, true); await this.commonDemo(phrase); void this.home(); }
  protected async right(phrase: string): Promise<void> { if (this.asksCount(phrase)) await this.counted(); else await this.common(phrase, true); }
  protected async wrong(t: Target, asked: string): Promise<void> {
    if (t.key === 'ready') { const over = this.need === undefined && (this.have.bucket ?? 0) > 3; await this.miscounted(asked); if (over) { this.nirig.play('tumble'); sound.splash(); this.splash(1520, 600); this.sweep(); await this.wait(900); } }
    else if (!(await this.common(t.phrase, false))) await this.show(this.child, 'thinking', 900);
    await this.home(); this.child.face(1);
  }
}
