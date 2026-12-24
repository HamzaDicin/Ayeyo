import Phaser from 'phaser';
import { sound } from '../audio';
import { Counting } from './Counting';
import { DEPTH } from './Land';
import type { Target } from './Level';

type Pic = Phaser.GameObjects.Image;
/** What the levels at the well share: the stone ring with its rope and bucket, and the water jar for Ayeeyo. */
export abstract class AtWell extends Counting {
  protected well = { x: 0, y: 0, k: 1 }; protected bucket!: Pic; private rope!: Phaser.GameObjects.Rectangle; protected jar?: Pic; private deep = 0;

  protected scenery(tree?: number): void { this.air(); if (tree) this.prop('tree_big', tree, 596, 1, 1, DEPTH.actors + 540); this.jar = undefined; }
  protected dig(x: number, y: number, k = 1): void {
    this.well = { x, y, k }; this.deep = 0; const p = (f: string, dy: number, order: number) => this.prop(f, x, y + dy * k, 1, k, DEPTH.actors + y + order);
    p('well_frame', -24, -8); p('well_back', -84, -7); this.rope = this.add.rectangle(x, y - 322 * k, 5, 10, 0x6b4a3c).setOrigin(0.5, 0).setDepth(DEPTH.actors + y - 6); this.bucket = p('bucket', -6, -5); p('well', 2, -3); this.hang(0);
  }
  /** How far the bucket is up: 0 in the water, 1 at the top. */
  protected hang(up: number): void { const { y, k } = this.well; this.deep = up; this.bucket.y = y - (6 + 150 * up) * k; this.bucket.setVisible(up > 0.02); this.rope.height = (322 - 116 - 150 * up) * k; this.rope.setSize(5, this.rope.height); }
  protected raise(to: number, ms: number): Promise<void> { return new Promise((ok) => { this.tweens.addCounter({ from: this.deep, to, duration: ms, ease: 'Sine.inOut', onUpdate: (t) => this.hang(t.getValue() ?? to), onComplete: () => { this.hang(to); ok(); } }); }); }
  protected ropeTarget(): Target { const { x, y, k } = this.well; return { phrase: 'xarigga_jiid', at: () => ({ x, y: y - 278 * k }), w: 150, h: 128 }; }
  protected wellTarget(): Target { const { x, y, k } = this.well; return { phrase: 'ceelka_u_soco', at: () => ({ x, y: y - 82 * k }), w: 290 * k, h: 164 * k }; }
  protected waterJar(x: number, y: number, k = 0.9): void { this.jar = this.prop('jar', x, y, 1, k); this.target({ phrase: 'biyo_ii_keen', at: () => ({ x, y: y - 52 }), w: 114, h: 124 }); }

  /** Hand over hand until the bucket is up. */
  protected async haul(): Promise<void> {
    const { x, y, k } = this.well; const side = this.child.x < x ? -1 : 1; await this.go(this.child, x + side * 175 * k, 290); this.child.face(-side); this.bucket.setFrame('bucket_full'); sound.splash();
    await this.work(x, y - 250 * k, 5, (i) => { sound.rustle(); this.child.play(i % 2 ? 'call' : 'idle'); void this.raise(i / 5, 220); });
    this.splash(x, y - 190 * k); sound.wonder(); this.ayeeyo.play('happy', 1300); await this.show(this.child, 'happy', 1200);
  }
  /** The nirig drinks from the full bucket, with its whole face. */
  protected async slurp(): Promise<void> { const { x, k } = this.well; const n = this.nirig; const side = n.x < x ? -1 : 1; await this.go(n, x + side * 215 * k, 300); n.face(-side).play('call'); for (let i = 0; i < 2; i++) { sound.gulp(); await this.wait(380); } this.splash(n.x - side * 90, 520); sound.splash(); n.play('surprised'); this.child.play('happy', 900); await this.wait(900); n.play('idle'); }
  protected splash(x: number, y: number): void { for (let i = 0; i < 10; i++) { const d = this.add.image(x, y, 'common', 'dot').setTint(0x8fd3e3).setScale(0.35).setDepth(DEPTH.front); this.tweens.add({ targets: d, x: x + Phaser.Math.Between(-90, 90), y: { value: y + Phaser.Math.Between(20, 90), ease: 'Back.in' }, scale: 0.05, duration: 520, onComplete: () => d.destroy() }); } }
  protected letDown(): Promise<void> { return this.deep > 0.02 ? this.raise(0, 420).then(() => { this.bucket.setFrame('bucket'); sound.splash(); }) : Promise.resolve(); }

  /** What every level here does with the phrases they share. True when it was one of them. */
  protected async common(phrase: string, like: boolean): Promise<boolean> {
    if (phrase === 'kaalay') await this.come(like); else if (phrase === 'biyo_ii_keen' && this.jar) await this.fetch(this.child, this.jar, like);
    else if (phrase === 'xarigga_jiid') { if (like) { await this.haul(); await this.slurp(); } else { void this.raise(0.25, 260).then(() => this.raise(0, 260)); sound.rustle(); await this.show(this.child, 'thinking', 900); } }
    else if (phrase === 'ceelka_u_soco') { const { x, k } = this.well; const side = this.child.x < x ? -1 : 1; await this.go(this.child, x + side * 185 * k, 290); this.child.face(-side); if (like) { sound.splash(); this.splash(x, this.well.y - 110 * k); this.ayeeyo.play('happy', 1200); await this.show(this.child, 'happy', 1300); } else { this.ayeeyo.play('thinking', 900); await this.show(this.child, 'surprised', 900); } }
    else return false; return true;
  }
  /** The nirig shows a phrase that all levels share. */
  protected async commonDemo(phrase: string): Promise<void> {
    const n = this.nirig, { x, k } = this.well; const side = n.x < x ? -1 : 1;
    if (this.asksCount(phrase)) { await this.demoCount(phrase); return; }
    if (phrase === 'biyo_ii_keen' && this.jar) await this.fetch(n, this.jar, true);
    else if (phrase === 'xarigga_jiid') { await this.go(n, x + side * 200 * k, 300); n.face(-side).play('call'); this.bucket.setFrame('bucket_full'); for (let i = 1; i <= 4; i++) { sound.rustle(); await this.raise(i / 4, 280); } await this.show(n, 'happy', 900); await this.letDown(); }
    else if (phrase === 'ceelka_u_soco') { await this.go(n, x + side * 215 * k, 300); n.face(-side).play('surprised'); sound.splash(); this.splash(x, this.well.y - 110 * k); await this.wait(900); await this.show(n, 'happy', 900); }
    else if (phrase === 'kaalay') { this.ayeeyo.play('call', 1400); await this.go(n, this.spot.ayeeyo + 215, 300); await this.show(n, 'happy', 900); }
    else { await this.go(n, n.x - 60, 260); await this.show(n, 'surprised', 900); }
  }
  /** A small hidden friend that comes up when it is tapped. */
  protected hide(frame: string, x: number, y: number, k: number, at: { x: number; y: number }, react: (p: Pic) => void, depth?: number): Pic { const p = this.prop(frame, x, y, 1, k, depth); this.secret(p, at.x, at.y, () => react(p)); return p; }
  protected jump(p: Pic, h: number): void { sound.star(5); const y = p.y; this.tweens.killTweensOf(p); this.tweens.add({ targets: p, y: y - h, duration: 300, yoyo: true, hold: 700, ease: 'Sine.out', onComplete: () => p.setY(y) }); }
  protected async gather(): Promise<void> { this.sweep(); if (this.child.mood !== 'walk') this.child.play('idle'); void this.go(this.nirig, this.spot.ayeeyo + 300, 300); await this.go(this.child, this.spot.ayeeyo + 130, 280); this.child.face(-1); }
  protected override poke(t: Target): void { if (t.phrase === 'xarigga_jiid') sound.rustle(); else if (t.phrase === 'ceelka_u_soco') sound.splash(); else sound.tap(); }
}
