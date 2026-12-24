import Phaser from 'phaser';
import { sound } from '../audio';
import type { Rig } from '../rig/Rig';
import { Counting } from './Counting';
import { DEPTH } from './Land';
import type { Target } from './Level';

type Pic = Phaser.GameObjects.Image;
/** Something on a stall, and what is said when somebody wants it. */
export interface Good { phrase: string; pic: Pic; target: Target; x: number; y: number; gone: boolean }

/** What the levels at the market share: stalls, the seller, and goods that travel to Ayeeyo's basket. */
export abstract class AtMarket extends Counting {
  protected goods!: Good[]; protected seller?: Rig; protected basket?: Pic;

  protected scenery(): void {
    this.air(); this.goods = []; this.seller = undefined; this.basket = undefined; this.bubbleY = 214;
    this.add.image(this.look - 420, -14, `${this.id}_props`, 'canopy').setOrigin(0.5, 0).setScale(0.8 / 1.5 * 1.15).setScrollFactor(1.15, 0).setDepth(DEPTH.front + 11); this.add.image(this.look + 420, -22, `${this.id}_props`, 'canopy').setOrigin(0.5, 0).setScale(-0.8 / 1.5 * 1.15, 0.8 / 1.5 * 1.15).setScrollFactor(1.15, 0).setDepth(DEPTH.front + 11);
  }
  /** A stall with its seller. `y` is where the table stands; returns the height of its top. */
  protected stall(x: number, y: number, k: number, who: string, wide = true): number {
    this.prop(wide ? 'roof' : 'roof_small', x, y - 12, 1, k, DEPTH.actors + y - 60); if (who) this.seller = this.actor(who, x, y - 22, 0.95 * k).setDepth(DEPTH.actors + y - 40);
    this.prop(wide ? 'table' : 'table_small', x, y, 1, k, DEPTH.actors + y - 6); return y - 142 * k;
  }
  protected good(phrase: string, frame: string, x: number, y: number, k = 0.8): Good {
    const pic = this.prop(frame, x, y, 1, k, DEPTH.actors + y + 150); const g: Good = { phrase, pic, x, y, gone: false, target: undefined as unknown as Target };
    g.target = this.target({ phrase, key: frame, at: () => ({ x, y: y - 46 }), w: 118, h: 122, on: () => !g.gone }); this.goods.push(g); return g;
  }
  protected thank(y: number, w = 150): void { const s = this.seller!; this.target({ phrase: 'mahadsanid', at: () => ({ x: s.x, y }), w, h: 126 }); }
  protected toAyeeyo(h = 280): void { this.target({ phrase: 'kaalay', at: () => ({ x: this.spot.ayeeyo, y: 640 - h / 2 }), w: 140, h }); }

  /** Everything is back on the stall. */
  protected refill(): void { for (const g of this.goods) if (g.gone) { g.gone = false; const k = g.pic.scaleX; g.pic.setPosition(g.x, g.y).setAlpha(1).setAngle(0).setScale(g.pic.getData('k') as number ?? k); } }
  /** The child buys it: it flies in an arc into the basket. */
  protected async buy(g: Good): Promise<void> {
    const b = this.basket!; const { pic } = g; const k = pic.scaleX; pic.setData('k', k); g.gone = true; const depth = pic.depth; pic.setDepth(DEPTH.front + 4); this.seller?.play('happy', 1000); sound.bead();
    this.tweens.add({ targets: pic, x: b.x, duration: 620, ease: 'Linear' }); this.tweens.add({ targets: pic, y: b.y - 60, scale: k * 0.55, duration: 620, ease: 'Back.in' }); await this.wait(660); pic.setDepth(depth).setAlpha(0); this.shake(b); sound.rustle(); this.child.play('happy', 700); await this.wait(500);
  }
  /** The nirig takes it to the basket, and it comes back. */
  protected async demoBuy(g: Good): Promise<void> { const n = this.nirig; n.play('call'); sound.bell(); this.tweens.add({ targets: g.pic, y: g.y - 26, duration: 180, yoyo: true, repeat: 2, ease: 'Sine.out' }); await this.wait(1100); await this.buy(g); n.play('happy', 900); this.ayeeyo.play('happy', 900); await this.wait(900); this.refill(); }
  /** Not on her list. The seller holds it up, and puts it down again. */
  protected async notThat(o: Pic): Promise<void> { const y = o.y; this.seller?.play('surprised', 1000); this.tweens.add({ targets: o, y: y - 26, duration: 200, yoyo: true, hold: 300, ease: 'Sine.out', onComplete: () => o.setY(y) }); this.ayeeyo.play('thinking', 1000); await this.show(this.child, 'thinking', 1000); }
  protected async thanks2(who: Rig): Promise<void> { this.seller?.play('happy', 1400); who.play('happy'); sound.star(4); await this.wait(1300); who.play('idle'); }

  protected async common(phrase: string, like: boolean): Promise<boolean> {
    if (phrase === 'kaalay') { await this.come(like); return true; }
    if (phrase === 'mahadsanid' && this.seller) { if (like) await this.thanks2(this.child); else { this.seller.play('surprised', 900); sound.hmm(); await this.show(this.child, 'thinking', 900); } return true; }
    return false;
  }
  protected async commonDemo(phrase: string): Promise<void> {
    const n = this.nirig; const g = this.goods.find((q) => q.phrase === phrase);
    if (this.asksCount(phrase)) await this.demoCount(phrase); else if (g) await this.demoBuy(g);
    else if (phrase === 'mahadsanid' && this.seller) { const x = this.seller.x; await this.go(n, x + (n.x < x ? -1 : 1) * 160, 300); n.face(x - n.x).play('call'); sound.bell(); await this.wait(600); await this.thanks2(n); }
    else { await this.go(n, this.spot.ayeeyo + 215, 320); await this.show(n, 'happy', 900); }
  }
  protected friend(frame: string, x: number, y: number, k: number, at: { x: number; y: number }, react: (p: Pic) => void, depth?: number): Pic { const p = this.prop(frame, x, y, 1, k, depth); this.secret(p, at.x, at.y, () => react(p)); return p; }
  protected peep(p: Pic, dx: number, dy: number): void { const { x, y } = p; this.tweens.killTweensOf(p); this.tweens.add({ targets: p, x: x + dx, y: y + dy, duration: 280, yoyo: true, hold: 800, ease: 'Sine.out', onComplete: () => p.setPosition(x, y) }); }
  protected async gather(): Promise<void> { this.sweep(); if (this.child.mood !== 'walk') this.child.play('idle'); void this.go(this.nirig, this.spot.ayeeyo + 300, 300); await this.go(this.child, this.spot.ayeeyo + 130, 280); this.child.face(-1); }
}
