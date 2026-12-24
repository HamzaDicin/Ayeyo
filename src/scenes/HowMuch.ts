import type Phaser from 'phaser';
import { sound } from '../audio';
import { price } from '../levels/counts';
import { AtMarket } from './AtMarket';
import { DEPTH } from './Land';
import type { Target } from './Level';

const BOARD = { x: 1655, y: 400 };
/** Suuqa 4. Ask for the price, see it on the board as coins, and count out exactly as many. */
export class HowMuch extends AtMarket {
  private shown!: Phaser.GameObjects.Image[];
  constructor() { super('suuqa_4'); }
  protected build(): void {
    this.look = 1300; this.shown = []; this.scenery(); this.spot = { ayeeyo: 890, home: 1010, nirig: 1735 }; this.counter({ x: 1285, y: 652, gap: 74, line: 62 }, { x: 1540, y: 668 });
    const top = this.stall(1330, 588, 0.86, 'seller_woman'); const pile = this.prop('mangoes', 1180, top, 1, 0.84, DEPTH.actors + top + 150); const purse = this.prop('purse', 1478, top, 1, 0.9, DEPTH.actors + top + 150);
    this.prop('board', BOARD.x, BOARD.y + 54, 1, 1, DEPTH.actors + 540); this.add.rectangle(BOARD.x, 0, 5, BOARD.y - 62, 0x5b3a2a).setOrigin(0.5, 0).setDepth(DEPTH.actors + 539); this.target({ phrase: 'waa_meeqa', at: () => BOARD, w: 150, h: 128 });
    this.heap({ kind: 'coin', x: 1478, y: top - 46, w: 124, h: 122, frames: ['coin'], scale: 0.82, phrase: 'lacagta_tiri', from: { x: 1478, y: top - 40 }, tap: () => this.shake(purse) }); this.heap({ kind: 'mango', x: 1180, y: top - 46, w: 124, h: 122, frames: ['mango'], scale: 0.72, from: { x: 1180, y: top - 20 }, tap: () => this.shake(pile) });
    this.ayeeyo = this.actor('ayeeyo', 890, 648, 0.88); this.nirig = this.actor('nirig', 1735, 640, 0.52).face(-1); this.child = this.actor('child', 1010, 712, 0.82).face(1); this.toAyeeyo(); this.thank(350, 160);
    this.friend('coin_camel', 1330, top, 0.62, { x: 1330, y: top - 34 }, (c) => { sound.camel(); this.peep(c, 0, -40); this.tweens.add({ targets: c, angle: 360, duration: 700, onComplete: () => c.setAngle(0) }); }, DEPTH.actors + top + 151);
    this.plants([['fg_sacks', 790, 0.95], ['fg_goods', 2270, 0.95]]); this.write();
  }
  /** The price as a picture: that many coins on the board. */
  private write(): void {
    this.shown.forEach((c) => c.destroy()); const n = this.coins = price(this.knows('lacagta_tiri')); const first = Math.min(n, 4);
    this.shown = Array.from({ length: n }, (_, i) => { const row = i < 4 ? 0 : 1; const of = row ? n - 4 : first; const c = this.add.image(BOARD.x + ((i % 4) - (of - 1) / 2) * 25, BOARD.y + (n > 4 ? (row ? 20 : -8) : 6), 'suuqa_props', 'coin').setScale(0.22).setDepth(DEPTH.actors + 541); return c; });
  }
  private async askPrice(by: 'child' | 'nirig'): Promise<void> {
    const r = by === 'child' ? this.child : this.nirig; await this.go(r, by === 'child' ? 1590 : 1735, 320); r.face(-1).play('call'); this.seller!.play('call', 1200); this.write(); for (const [i, c] of this.shown.entries()) { c.setScale(0); this.tweens.add({ targets: c, scale: 0.22, duration: 240, ease: 'Back.out', delay: i * 170 }); this.time.delayedCall(i * 170, () => sound.star(i)); }
    await this.wait(this.shown.length * 170 + 500); this.ayeeyo.play('happy', 900); await this.show(r, 'happy', 900);
  }
  protected async before(): Promise<void> { this.sweep(); await this.home(); this.child.face(1); }
  protected async demo(phrase: string): Promise<void> { await this.say(phrase, false, true); if (phrase === 'waa_meeqa') await this.askPrice('nirig'); else await this.commonDemo(phrase); void this.home(); }
  protected async right(phrase: string): Promise<void> { if (phrase === 'waa_meeqa') await this.askPrice('child'); else if (this.asksCount(phrase)) { this.seller!.play('happy', 1400); await this.counted(); } else await this.common(phrase, true); }
  protected async wrong(t: Target, asked: string): Promise<void> {
    if (t.key === 'ready') await this.miscounted(asked); else if (!(await this.common(t.phrase, false))) { this.seller!.play('surprised', 900); this.ayeeyo.play('thinking', 900); await this.show(this.child, 'thinking', 900); } await this.home(); this.child.face(1);
  }
}
