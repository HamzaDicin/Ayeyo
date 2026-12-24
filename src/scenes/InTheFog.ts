import Phaser from 'phaser';
import { sound } from '../audio';
import { meaning } from '../levels/sea';
import { WORLD } from '../view';
import { AtSea } from './AtSea';
import { DEPTH } from './Land';
import type { Target } from './Level';

/** Xeebta 3. In the fog nobody sees far. Only her voice knows the way past the rocks. */
export class InTheFog extends AtSea {
  private fog!: { i: Phaser.GameObjects.Image; v: number; a: number; p: number }[];
  constructor() { super('xeebta_3'); }
  protected build(): void {
    this.look = 1000; this.bubbleY = 214; this.sea(0); this.gloom(0.35); this.berth = { x: 1000, y: 640, k: 0.52 }; this.helm(this.berth);
    this.ways(() => true, (way) => meaning(way, this.rock ?? '', this.status.phrase ?? '')); this.placeRocks('');
    this.prop('point', 584, 742, 1, 1); this.things.set('turtle', this.prop('turtle', 1270, 712, 1, 0.8)); this.things.set('post', this.prop('mooring', 1000, 770, 1, 0.86));
    this.target({ phrase: 'tartiib_u_soco', key: 'turtle', at: () => ({ x: 1270, y: 666 }), w: 150, h: 112 }); this.target({ phrase: 'gadaal_u_noqo', key: 'post', at: () => ({ x: 1000, y: 690 }), w: 150, h: 112 });
    this.ayeeyo = this.actor('ayeeyo', 590, 652, 0.52).setDepth(2000); this.nirig = this.actor('nirig', 980, 620, 0.3); this.child = this.actor('child', 1022, 620, 0.35); this.aboard(this.nirig, -32); this.aboard(this.child, 26);
    this.prop('mooring', 1140, 604, 1, 0.5); const g = this.prop('gull_asleep', 1140, 560, 1, 0.62, DEPTH.actors + 606);
    this.secret(g, 1140, 548, () => { sound.star(5); this.tweens.add({ targets: g, y: 536, angle: { from: -8, to: 8 }, duration: 170, yoyo: true, repeat: 3, onComplete: () => g.setY(560).setAngle(0) }); });
    this.fog = Array.from({ length: 13 }, (_, n) => { const near = n > 7; const y = near ? 560 + (n % 3) * 50 : 350 + (n % 4) * 46; return { i: this.add.image(300 + ((n * 397) % 1500), y, 'common', 'fog').setScale(near ? 1.5 : 1.3, near ? 0.7 : 0.9).setTint(0xf2f3ee).setDepth(near ? DEPTH.front : DEPTH.actors + 560), v: (near ? 17 : 10) * (n % 2 ? 1 : 0.6), a: near ? 0.36 : 0.62, p: n * 1.3 }; });
  }
  protected async before(phrase: string): Promise<void> { await this.reset(); this.placeRocks(phrase); this.child.play('idle').face(1); this.nirig.play('idle').face(1); }
  private openWay(): string { return ['bidix_u_leexo', 'midig_u_leexo', 'toos_u_soco'].find((w) => w !== this.rock)!; }
  protected async demo(phrase: string): Promise<void> {
    await this.say(phrase, false, true); this.nirig.play('call'); sound.bell();
    if (phrase === 'dhagaxa_ka_fogow') { this.child.play('surprised', 900); this.bob(this.rock!); await this.wait(1000); await this.steer(this.openWay()); }
    else if (this.isWay(phrase)) await this.steer(phrase); else { this.bob(phrase === 'tartiib_u_soco' ? 'turtle' : 'post'); await this.wait(800); await this.act(phrase); }
  }
  private async act(phrase: string): Promise<void> {
    if (phrase === 'tartiib_u_soco') { await this.slowly(); return; }
    // Back to where the water is safe.
    await this.sail(1000, 700, 0.62, 1100); this.bob('post'); this.cheer(1100); await this.wait(1100); const b = this.berth; await this.sail(b.x, b.y, b.k, 700);
  }
  protected async right(phrase: string, t: Target): Promise<void> { if (this.isWay(t.key)) await this.steer(t.key); else await this.act(phrase); }
  protected async wrong(t: Target): Promise<void> {
    if (this.isWay(t.key)) { await this.stray(t.key, t.key === this.rock); return; }
    this.bob(t.key!); this.ayeeyo.play('thinking', 1000); await this.show(this.child, 'thinking', 1000);
  }
  /** The fog lifts, and there is the shore. */
  protected async gather(): Promise<void> { this.fog.forEach((f) => { f.a *= 0.15; }); this.gloom(0); await this.sail(800, 706, 0.6, 1300); this.child.face(-1); }
  protected override tick(dt: number): void {
    super.tick(dt); const thin = 1 - this.session.progress * 0.45;
    for (const f of this.fog) { f.i.x += f.v * dt; if (f.i.x > WORLD) f.i.x = 100; const a = f.a * thin * (0.8 + 0.2 * Math.sin(this.clock * 0.5 + f.p)); f.i.setAlpha(Phaser.Math.Linear(f.i.alpha, a, 0.05)); }
  }
}
