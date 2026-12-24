import Phaser from 'phaser';
import { sound } from '../audio';
import type { Rig } from '../rig/Rig';
import { DEPTH } from './Land';
import { Level, type Target } from './Level';

type Pic = Phaser.GameObjects.Image;
/** What the levels with small jobs around the camp have in common: fetching, milking, lighting the fire. */
export abstract class Errands extends Level {
  /** Where Ayeeyo stands, and where the child waits for the next words. */
  protected spot = { ayeeyo: 0, home: 0, nirig: 0 };

  protected shake(o: Pic): void { this.tweens.add({ targets: o, angle: { from: -4, to: 4 }, duration: 75, yoyo: true, repeat: 3, onComplete: () => o.setAngle(0) }); }
  protected async home(): Promise<void> {
    if (this.child.mood === 'sit') this.child.play('idle');
    if (Math.abs(this.nirig.x - this.spot.nirig) > 12 || this.nirig.mood === 'call') void this.go(this.nirig, this.spot.nirig, 300).then((ok) => { if (ok) this.nirig.play('idle').face(-1); });
    if (Math.abs(this.child.x - this.spot.home) > 12) await this.go(this.child, this.spot.home, 290);
  }
  /** Someone brings a thing to Ayeeyo, she drinks or looks, and the thing goes back to its place. */
  protected async fetch(by: Rig, img: Pic, like: boolean): Promise<void> {
    const { x, y } = img; const depth = img.depth; const side = this.spot.ayeeyo < this.spot.home ? 1 : -1;
    await this.go(by, x + side * (by === this.nirig ? 110 : 60), 290); by.face(x - by.x); sound.bead(); this.hold(by, img); await this.wait(250);
    await this.go(by, this.spot.ayeeyo + side * (by === this.nirig ? 215 : 135), 250); by.face(-side); this.letGo();
    this.tweens.add({ targets: img, x: this.spot.ayeeyo + side * 52, y: this.ayeeyo.y - 96, duration: 320 }); await this.wait(420);
    if (like) { this.ayeeyo.play('happy', 1200); by.play('happy', 1200); await this.wait(1200); } else { this.ayeeyo.play('thinking', 1000); by.play('surprised', 1000); await this.wait(1050); }
    this.tweens.add({ targets: img, x, y, duration: 420, ease: 'Sine.inOut', onComplete: () => img.setDepth(depth) }); await this.wait(430);
  }
  protected async sitDown(x: number): Promise<void> { await this.go(this.child, x, 260); this.child.play('sit'); this.ayeeyo.play('happy', 1200); await this.wait(1300); this.child.play('idle'); }
  protected async come(like = true): Promise<void> {
    const side = this.spot.ayeeyo < this.spot.home ? 1 : -1; await this.go(this.child, this.spot.ayeeyo + side * 130, 280); this.child.face(-side);
    await Promise.all([this.show(this.ayeeyo, like ? 'happy' : 'thinking', 1100), this.show(this.child, like ? 'happy' : 'surprised', 1100)]);
  }
  /** Turning the fire stick between the hands: smoke, a spark, a flame. */
  protected async rubFire(x: number): Promise<void> {
    await this.go(this.child, x + 92, 290); this.child.face(-1);
    const drill = this.add.image(x, 668, `${this.id}_props`, 'drill').setOrigin(0.5, 1).setScale(0.8).setDepth(DEPTH.actors + 672);
    await this.work(x, 610, 6, (i) => {
      sound.rustle(); this.tweens.add({ targets: drill, angle: i % 2 ? 5 : -5, duration: 120, yoyo: true });
      for (let k = 0; k < 2 + i; k++) { const s = this.add.image(x + Phaser.Math.Between(-14, 14), 640, 'common', 'dot').setTint(i > 3 ? 0xffb050 : 0xf4e6dd).setScale(i > 3 ? 0.22 : 0.9).setAlpha(0.6).setDepth(DEPTH.actors + 673); this.tweens.add({ targets: s, y: 640 - Phaser.Math.Between(50, 110), x: s.x + Phaser.Math.Between(-20, 30), alpha: 0, scale: i > 3 ? 0 : 2.2, duration: 700, onComplete: () => s.destroy() }); }
    }, true);
    drill.destroy(); this.setFire(true); sound.wonder(); this.ayeeyo.play('happy', 1300); await this.show(this.child, 'happy', 1300);
  }
  /** A gust puts the fire out again, so it can be lit once more. */
  protected async gust(): Promise<void> {
    if (!this.fireOn) return; sound.wind();
    for (let i = 0; i < 9; i++) { const s = this.add.image(this.cameras.main.scrollX - 80 - i * 60, 470 + (i * 53) % 220, 'common', 'dot').setTint(0xfff6e0).setScale(4, 0.12).setAlpha(0.7).setDepth(DEPTH.front); this.tweens.add({ targets: s, x: s.x + this.view.w + 700, duration: 1100, onComplete: () => s.destroy() }); }
    await this.wait(450); this.setFire(false); await this.wait(650);
  }
  /** Goes anywhere on the ground, also away from us. */
  protected roam(r: Rig, x: number, y: number, k: number, ms: number): Promise<void> {
    this.halt(r); r.face(x - r.x || r.facing).play('walk'); const way = r.scaleX < 0 ? -1 : 1; const from = { x: r.x, y: r.y, s: r.scaleY };
    return new Promise((ok) => { this.tweens.addCounter({ from: 0, to: 1, duration: ms, onUpdate: (t) => { const u = t.getValue() ?? 1; r.setPosition(from.x + (x - from.x) * u, from.y + (y - from.y) * u).setDepth(DEPTH.actors + r.y); const s = from.s + (k - from.s) * u; r.setScale(way * s, s); r.emit('moved'); }, onComplete: () => { if (r.mood === 'walk') r.play('idle'); ok(); } }); });
  }
  protected put(r: Rig, x: number, y: number, k: number): void { this.halt(r); r.setPosition(x, y).setScale(k, k).setDepth(DEPTH.actors + y).setAlpha(1).play('idle').emit('moved'); (r.getData('shadow') as Phaser.GameObjects.Image).setVisible(true); }
  /** The picture goes dark for a moment while everything changes. */
  protected async curtain(change: () => void, [r, g, b]: readonly [number, number, number] = [90, 92, 120]): Promise<void> { this.cameras.main.fadeOut(240, r, g, b); await this.wait(280); change(); this.cameras.main.fadeIn(280, r, g, b); await this.wait(300); }
  /** Taps outside a question: the thing answers with a small movement. */
  protected override poke(_t: Target): void { sound.tap(); }
}
