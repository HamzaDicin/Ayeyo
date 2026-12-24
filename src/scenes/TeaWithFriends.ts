import { sound } from '../audio';
import { AtMarket, type Good } from './AtMarket';
import { DEPTH } from './Land';
import type { Target } from './Level';

/** Suuqa 5. Tea with friends: up to four wishes at once, and nobody forgets the sugar. */
export class TeaWithFriends extends AtMarket {
  constructor() { super('suuqa_5'); }
  protected build(): void {
    this.look = 1300; this.scenery(); this.spot = { ayeeyo: 890, home: 1035, nirig: 1740 }; this.counter({}, { x: 0, y: 0 });
    const top = this.stall(1375, 612, 0.92, 'seller_man'); this.prop('mat', 1375, 714, 1, 1.05, DEPTH.actors + 600); this.target({ phrase: 'fadhiiso', at: () => ({ x: 1375, y: 682 }), w: 330, h: 112 });
    this.good('shaah_ii_shub', 'teapot', 1192, top, 0.72); this.good('sonkorta_iloobin', 'sugar', 1314, top, 0.8); this.good('fadlan_biyo', 'water', 1436, top, 0.68); this.good('rooti_soo_iibso', 'bread', 1558, top, 0.8);
    this.ayeeyo = this.actor('ayeeyo', 890, 648, 0.88); this.nirig = this.actor('nirig', 1740, 660, 0.52).face(-1).play('sit'); this.child = this.actor('child', 1035, 712, 0.82).face(1); this.toAyeeyo();
    this.friend('ant', 1650, 706, 0.66, { x: 1650, y: 686 }, (a) => { sound.star(7); this.tweens.add({ targets: a, x: 1590, duration: 700, yoyo: true, hold: 300, ease: 'Sine.inOut' }); });
    this.plants([['fg_sacks', 790, 0.95], ['fg_goods', 2270, 0.95]]);
  }
  protected async before(): Promise<void> { this.refill(); if (this.child.mood === 'sit') this.child.play('idle'); await this.home(); this.child.face(1); }
  /** It goes to Ayeeyo: poured, dropped in or handed over. */
  private async serve(g: Good, stay: boolean): Promise<void> {
    const { pic } = g; const k = pic.scaleX; pic.setData('k', k); g.gone = true; const depth = pic.depth; pic.setDepth(DEPTH.front + 4); sound.bead(); const glass = this.add.image(972, 604, 'suuqa_props', 'glass').setOrigin(0.5, 1).setScale(0.7).setDepth(DEPTH.front + 3); const liquid = g.phrase === 'shaah_ii_shub' || g.phrase === 'fadlan_biyo'; glass.setVisible(g.phrase !== 'rooti_soo_iibso'); if (g.phrase === 'fadlan_biyo') glass.setTint(0x9fdcf0);
    this.tweens.add({ targets: pic, x: 1035, y: 545, duration: 560, ease: 'Sine.inOut' }); await this.wait(580); this.tweens.add({ targets: pic, angle: liquid ? -38 : -14, duration: 220, yoyo: true, hold: 420 });
    for (let i = 0; i < 5; i++) { const d = this.add.image(995, 508, 'common', 'dot').setTint({ shaah_ii_shub: 0xb5532b, fadlan_biyo: 0x6fc4e0, sonkorta_iloobin: 0xffffff }[g.phrase] ?? 0xe0a860).setScale(0.24).setDepth(DEPTH.front + 2); this.tweens.add({ targets: d, x: 974, y: 566, duration: 260, delay: 160 + i * 80, onComplete: () => d.destroy() }); }
    if (liquid) sound.milk(); else sound.star(3); await this.wait(700); this.ayeeyo.play('happy', 900); this.child.play('happy', 700); await this.wait(500); glass.destroy(); pic.setDepth(depth);
    if (stay) this.tweens.add({ targets: pic, alpha: 0, duration: 200 }); else { this.tweens.add({ targets: pic, x: g.x, y: g.y, duration: 420, ease: 'Sine.inOut' }); await this.wait(440); g.gone = false; }
  }
  protected async demo(phrase: string): Promise<void> {
    await this.say(phrase, false, true); const g = this.goods.find((q) => q.phrase === phrase); const n = this.nirig;
    if (g) { n.play('call'); sound.bell(); this.tweens.add({ targets: g.pic, y: g.y - 26, duration: 180, yoyo: true, repeat: 2, ease: 'Sine.out' }); await this.wait(1100); await this.serve(g, false); n.play('idle'); } else if (phrase === 'fadhiiso') { await this.go(n, 1375, 280); await this.show(n, 'sit', 1500); } else await this.commonDemo(phrase); void this.home();
  }
  protected async right(phrase: string): Promise<void> {
    const g = this.goods.find((q) => q.phrase === phrase); if (g) { await this.serve(g, this.rest > 0); if (!this.rest) { this.seller!.play('happy', 1100); this.ayeeyo.play('happy', 1100); await this.show(this.child, 'happy', 1100); } } else if (phrase === 'fadhiiso') { await this.sitDown(1375); this.nirig.play('sit'); await this.wait(300); } else await this.common(phrase, true);
  }
  protected async wrong(t: Target): Promise<void> { const g = this.goods.find((q) => q.target === t); if (g) await this.notThat(g.pic); else if (t.phrase === 'fadhiiso') { await this.go(this.child, 1375, 280); this.child.play('sit'); await this.show(this.ayeeyo, 'thinking', 900); this.child.play('idle'); } else await this.common(t.phrase, false); await this.home(); this.child.face(1); }
}
