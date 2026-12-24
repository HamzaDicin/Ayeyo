import { sound } from '../audio';
import { AtMarket } from './AtMarket';
import { DEPTH } from './Land';
import type { Target } from './Level';

/** Suuqa 2. Ayeeyo waits at the edge of the market. The child keeps in mind what she wants and buys it. */
export class TwoThings extends AtMarket {
  constructor() { super('suuqa_2'); }
  protected build(): void {
    this.look = 1300; this.scenery(); this.spot = { ayeeyo: 890, home: 1010, nirig: 1735 }; this.counter({}, { x: 0, y: 0 });
    const top = this.stall(1395, 700, 0.98, 'seller_woman'); this.basket = this.prop('dambiil', 1085, 716, 1, 0.66, DEPTH.actors + 716);
    // The three things of this level, and others that look alike once the child knows them.
    this.good('timir_soo_iibso', 'dates', 1210, top, 0.82); this.good('rooti_soo_iibso', 'bread', 1335, top, 0.82); this.good('bariis_soo_iibso', 'rice', 1460, top, 0.76);
    const well = Math.min(this.knows('timir_soo_iibso'), this.knows('bariis_soo_iibso')) >= 2; this.good('other_good', well ? 'sugar' : 'mangoes', 1582, top, well ? 0.84 : 0.8);
    this.ayeeyo = this.actor('ayeeyo', 890, 648, 0.88); this.nirig = this.actor('nirig', 1735, 690, 0.56).face(-1); this.child = this.actor('child', 1010, 712, 0.82).face(1);
    this.toAyeeyo(); this.thank(392, 170);
    // A sack of rice on the ground, with somebody in it.
    this.prop('rice', 1588, 716, 1, 0.7); this.friend('mouse', 1600, 652, 0.6, { x: 1588, y: 662 }, (m) => { sound.star(6); this.peep(m, 0, -30); }, DEPTH.actors + 715);
    this.plants([['fg_sacks', 790, 0.95], ['fg_goods', 2270, 0.95]]);
  }
  protected async before(): Promise<void> { this.refill(); this.basket!.setFrame('dambiil'); await this.home(); this.child.face(1); }
  protected async demo(phrase: string): Promise<void> { await this.say(phrase, false, true); await this.commonDemo(phrase); void this.home(); }
  protected async right(phrase: string): Promise<void> {
    const g = this.goods.find((q) => q.phrase === phrase); if (!g) { await this.common(phrase, true); return; }
    await this.buy(g); if (this.rest) return; this.basket!.setFrame('dambiil_full'); sound.star(5); this.ayeeyo.play('happy', 1100); await this.show(this.child, 'happy', 1100);
  }
  protected async wrong(t: Target): Promise<void> { const g = this.goods.find((q) => q.target === t); if (g) await this.notThat(g.pic); else await this.common(t.phrase, false); await this.home(); this.child.face(1); }
}
