import { sound } from '../audio';
import { AtMarket } from './AtMarket';
import { DEPTH } from './Land';
import type { Target } from './Level';

/** Suuqa 3. Two mangoes, the yellow bananas and not the green ones, and a basket to fill. The nirig wants to taste everything. */
export class RipeOnes extends AtMarket {
  private turns = 0;
  constructor() { super('suuqa_3'); }
  protected build(): void {
    this.look = 1300; this.turns = 0; this.scenery(); this.spot = { ayeeyo: 890, home: 1010, nirig: 1735 }; this.counter({ x: 1270, y: 706, gap: 76, most: 5 }, { x: 1520, y: 676 });
    const top = this.stall(1370, 622, 0.9, 'seller_man'); const pile = this.prop('mangoes', 1195, top, 1, 0.84, DEPTH.actors + top + 150);
    this.heap({ kind: 'mango', x: 1195, y: top - 46, w: 120, h: 122, frames: ['mango'], scale: 0.8, from: { x: 1195, y: top - 20 }, tap: () => this.shake(pile) });
    this.good('muuska_jaalle', 'banana', 1318, top, 0.84); this.good('green_bananas', 'banana_green', 1441, top, 0.84); this.good('timir_soo_iibso', 'dates', 1564, top, 0.8);
    this.basket = this.prop('dambiil', 1650, 716, 1, 0.82, DEPTH.actors + 716); this.target({ phrase: 'dambiisha_buuxi', at: () => ({ x: 1650, y: 662 }), w: 136, h: 118 });
    this.ayeeyo = this.actor('ayeeyo', 890, 648, 0.88); this.nirig = this.actor('nirig', 1735, 612, 0.5).face(-1); this.child = this.actor('child', 1010, 712, 0.82).face(1); this.toAyeeyo();
    // Bananas hang from the roof, and one of them has eyes.
    this.prop('bunch', 1590, 432, 1, 0.8, DEPTH.actors + 600); this.friend('chameleon', 1640, 398, 0.62, { x: 1625, y: 372 }, (c) => { sound.star(6); c.setTint(0x9fdc6a); this.time.delayedCall(1300, () => c.clearTint()); this.peep(c, 18, 0); }, DEPTH.actors + 601);
    this.plants([['fg_sacks', 790, 0.95], ['fg_goods', 2270, 0.95]]);
  }
  protected async before(): Promise<void> { this.sweep(); this.refill(); this.basket!.setFrame('dambiil'); await this.home(); this.child.face(1); }
  private async fillBasket(by: 'child' | 'nirig'): Promise<void> {
    const b = this.basket!; const put = (i: number): void => { const f = ['mango', 'banana', 'mango', 'bread', 'mango'][i - 1]!; const p = this.add.image(b.x - 230, 520, 'suuqa_props', f).setScale(0.42).setDepth(DEPTH.front + 3); sound.star(i); this.tweens.add({ targets: p, x: b.x, duration: 380, ease: 'Linear' }); this.tweens.add({ targets: p, y: b.y - 60, duration: 380, ease: 'Back.in', onComplete: () => { p.destroy(); this.shake(b); } }); };
    if (by === 'child') { await this.go(this.child, b.x - 130, 300); this.child.face(1); await this.work(b.x, 640, 5, put); } else for (let i = 1; i <= 5; i++) { put(i); await this.wait(360); }
    b.setFrame('dambiil_full'); sound.wonder(); this.ayeeyo.play('happy', 1200); await this.show(by === 'child' ? this.child : this.nirig, 'happy', 1200);
  }
  protected async demo(phrase: string): Promise<void> { await this.say(phrase, false, true); if (phrase === 'dambiisha_buuxi') { await this.fillBasket('nirig'); this.basket!.setFrame('dambiil'); } else await this.commonDemo(phrase); void this.home(); }
  protected async right(phrase: string): Promise<void> {
    const g = this.goods.find((q) => q.phrase === phrase);
    if (this.asksCount(phrase)) await this.counted(); else if (phrase === 'dambiisha_buuxi') await this.fillBasket('child'); else if (g) await this.buy(g); else { await this.common(phrase, true); return; }
    // The nirig only wanted to try.
    if (this.turns++ % 2 === 0) { this.nirig.play('call'); sound.gulp(); await this.wait(800); this.nirig.play('surprised'); this.child.play('happy', 700); await this.wait(800); this.nirig.play('idle'); }
  }
  protected async wrong(t: Target, asked: string): Promise<void> {
    const g = this.goods.find((q) => q.target === t); if (t.key === 'ready') await this.miscounted(asked); else if (g) await this.notThat(g.pic); else if (t.phrase === 'dambiisha_buuxi') { this.shake(this.basket!); await this.show(this.child, 'thinking', 900); } else if (!(await this.common(t.phrase, false))) { this.ayeeyo.play('thinking', 900); await this.show(this.child, 'thinking', 900); }
    await this.home(); this.child.face(1);
  }
}
