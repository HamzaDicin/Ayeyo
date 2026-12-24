import { sound } from '../audio';
import { AtWell } from './AtWell';
import { DEPTH } from './Land';
import type { Target } from './Level';

/** Ceelka 3. The herd arrives: let the right number through the thorn gate, then draw their water. */
export class HerdArrives extends AtWell {
  constructor() { super('ceelka_3'); }
  protected build(): void {
    this.look = 1300; this.spot = { ayeeyo: 890, home: 1010, nirig: 1695 }; this.scenery();
    this.counter({ x: 1310, y: 648, gap: 82, line: 70 }, { x: 1600, y: 660 });
    for (const [x, k] of [[1100, 0.62], [1395, 0.62]] as const) this.prop('xero', x, 592, 1, k, DEPTH.actors + 575); this.dig(1610, 566, 0.68);
    const goats = this.prop('goats', 1130, 566, 1, 0.78), sheep = this.prop('sheep_herd', 1370, 566, 1, 0.78);
    this.ayeeyo = this.actor('ayeeyo', 890, 648, 0.88); this.nirig = this.actor('nirig', 1712, 640, 0.52).face(-1); this.child = this.actor('child', 1010, 712, 0.82).face(1);
    this.target({ phrase: 'kaalay', at: () => ({ x: 890, y: 500 }), w: 140, h: 280 });
    this.heap({ kind: 'goat', x: 1130, y: 500, w: 220, h: 130, frames: ['goat', 'goat_b', 'goat_c'], scale: 0.46, from: { x: 1130, y: 560 }, tap: () => { sound.bleat(); this.shake(goats); } });
    this.heap({ kind: 'sheep', x: 1370, y: 500, w: 220, h: 130, frames: ['sheep'], scale: 0.46, from: { x: 1370, y: 560 }, tap: () => { sound.bleat(true); this.shake(sheep); } });
    const { x, y, k } = this.well; this.heap({ kind: 'bucket', x, y: y - 170 * k, w: 210, h: 230, frames: ['bucket_full'], scale: 0.54, phrase: 'ceelka', from: { x, y: y - 110 * k }, tap: () => sound.splash() });
    // Among the sheep stands a goat in a borrowed fleece.
    this.hide('goat_dressed', 1255, 540, 0.52, { x: 1255, y: 505 }, (g) => { sound.bleat(); this.jump(g, 50); }, DEPTH.actors + 560);
    this.plants([['fg_grass', 1000, 0.7], ['fg_rocks', 2560, 0.8]]);
  }
  protected async before(): Promise<void> { this.sweep(); await this.home(); this.child.face(1); }
  protected async demo(phrase: string): Promise<void> { await this.say(phrase, false, true); await this.commonDemo(phrase); void this.home(); }
  protected async right(phrase: string): Promise<void> { if (this.asksCount(phrase)) { await this.counted(); sound.gulp(); } else await this.common(phrase, true); }
  protected async wrong(t: Target, asked: string): Promise<void> { if (t.key === 'ready') await this.miscounted(asked); else if (!(await this.common(t.phrase, false))) { sound.bleat(); await this.show(this.child, 'thinking', 900); } await this.home(); this.child.face(1); }
}
