import type Phaser from 'phaser';
import { sound } from '../audio';
import { meaning } from '../levels/sea';
import { AtSea } from './AtSea';
import { DEPTH } from './Land';
import type { Target } from './Level';

const HARBOUR = ['halkan_ku_joogso', 'dhakhso_kaalay', 'xeebta_tag'];
/** Xeebta 5. The sun goes down. Out on the water she steers, and in the harbour she says where to stop. */
export class HomeBeforeDark extends AtSea {
  private harbour = true; private port!: Phaser.GameObjects.Image[]; private lamp!: Phaser.GameObjects.Image; private zone!: Phaser.GameObjects.Zone;
  constructor() { super('xeebta_5'); }
  protected build(): void {
    this.look = 1000; this.bubbleY = 226; this.harbour = true; this.sea(0); this.setSky('dusk'); this.helm(); const out = () => !this.harbour, home = () => this.harbour;
    this.ways(out, (way) => meaning(way, this.rock ?? '', this.status.phrase ?? '')); this.placeRocks('');
    this.things.set('turtle', this.prop('turtle', 1275, 712, 1, 0.8)); this.things.set('pennant', this.prop('pennant', 1034, 512, 1, 0.5, DEPTH.actors + 700));
    this.target({ phrase: 'tartiib_u_soco', key: 'turtle', at: () => ({ x: 1275, y: 666 }), w: 150, h: 112 }); this.target({ phrase: 'dabayl_dhacaysa', key: 'pennant', at: () => ({ x: 1006, y: 540 }), w: 150, h: 130, on: out });
    // The harbour: the beach with the old house, the wall where Ayeeyo stands, and the post to tie the boat to.
    const shore = this.prop('point', 660, 566, 1, 1.25), house = this.prop('house', 640, 436, 1, 0.86, DEPTH.actors + 567), wall = this.prop('quay', 1136, 566, 1, 0.24), post = this.prop('mooring', 1330, 560, 1, 1.05); this.port = [house, shore, wall, post]; this.things.set('shore', shore); this.things.set('post', post);
    this.lamp = this.glow(697, 354, 26, 0xffc25a, 0).setDepth(DEPTH.actors + 568);
    this.target({ phrase: 'xeebta_tag', key: 'shore', at: () => ({ x: 654, y: 476 }), w: 270, h: 210, on: home }); this.target({ phrase: 'dhakhso_kaalay', at: () => ({ x: 1134, y: 446 }), w: 150, h: 170, on: home }); this.target({ phrase: 'halkan_ku_joogso', key: 'post', at: () => ({ x: 1330, y: 500 }), w: 160, h: 150, on: home });
    this.ayeeyo = this.actor('ayeeyo', 1134, 528, 0.5); this.nirig = this.actor('nirig', 975, 660, 0.36); this.child = this.actor('child', 1028, 660, 0.42); this.aboard(this.nirig, -38); this.aboard(this.child, 32);
    this.zone = this.secret(this.lamp, 697, 336, () => { sound.star(4); this.tweens.add({ targets: this.lamp, alpha: { from: 0.2, to: 1 }, scale: { from: 0.2, to: 0.7 }, duration: 380, yoyo: true, repeat: 1, onComplete: () => this.lamp.setAlpha(0.95).setScale(0.34) }); });
    this.showWays(false);
  }
  private async move(harbour: boolean): Promise<void> {
    if (harbour === this.harbour) return;
    await this.curtain(() => { this.harbour = harbour; this.showWays(!harbour); [...this.port, this.lamp].forEach((o) => o.setVisible(harbour)); if (harbour) { this.zone.setInteractive(); this.put(this.ayeeyo, 1134, 528, 0.5); } else { this.zone.disableInteractive(); this.put(this.ayeeyo, 600, 672, 0.46); } this.spitHere.setVisible(!harbour); }, [120, 100, 120]);
  }
  private get spitHere(): Phaser.GameObjects.Image { return (this.spit ??= this.prop('point', 592, 760, 1, 0.9, DEPTH.actors + 660)); } private spit?: Phaser.GameObjects.Image;
  protected async before(phrase: string): Promise<void> { this.hoist(1); await this.reset(); await this.move(HARBOUR.includes(phrase) || (this.harbour && phrase === 'tartiib_u_soco')); if (!this.harbour) this.placeRocks(phrase); this.child.play('idle').face(1); this.nirig.play('idle').face(1); }
  private openWay(): string { return ['midig_u_leexo', 'bidix_u_leexo', 'toos_u_soco'].find((w) => w !== this.rock)!; }
  protected async demo(phrase: string): Promise<void> {
    await this.say(phrase, false, true); this.nirig.play('call'); sound.bell(); this.bob(phrase === 'xeebta_tag' ? 'shore' : phrase === 'halkan_ku_joogso' ? 'post' : phrase); await this.wait(700);
    if (phrase === 'dhagaxa_ka_fogow') await this.steer(this.openWay()); else if (this.isWay(phrase)) await this.steer(phrase); else await this.act(phrase); await this.wait(200);
  }
  private async act(phrase: string): Promise<void> {
    const b = this.berth; const visit = async (x: number, y: number, k: number, ms: number, stay = 1100): Promise<void> => { await this.sail(x, y, k, ms); this.rockBoat(); this.cheer(stay); sound.bell(); await this.wait(stay); await this.sail(b.x, b.y, b.k, 800); };
    if (phrase === 'halkan_ku_joogso') { this.time.delayedCall(700, () => this.hoist(0.1)); await visit(1240, 590, 0.46, 1100); this.hoist(1); }
    else if (phrase === 'dhakhso_kaalay') { this.streaks(); await visit(1120, 612, 0.46, 480); } else if (phrase === 'xeebta_tag') await visit(760, 600, 0.46, 1300);
    else if (phrase === 'dabayl_dhacaysa') { await this.flag(); this.cheer(); await this.wait(800); } else await this.slowly();
  }
  protected async right(phrase: string, t: Target): Promise<void> { if (this.isWay(t.key)) await this.steer(t.key); else await this.act(phrase); }
  protected async wrong(t: Target): Promise<void> {
    if (this.isWay(t.key)) { await this.stray(t.key, t.key === this.rock); return; }
    const o = this.things.get(t.key ?? ''); if (o) this.shake(o); else this.rockBoat(); this.ayeeyo.play('thinking', 1000); await this.show(this.child, 'thinking', 1000);
  }
  protected async gather(): Promise<void> { await this.reset(); await this.move(true); this.tweens.add({ targets: this.lamp, alpha: 0.95, duration: 800 }); this.lamp.setScale(0.34); await this.sail(1000, 620, 0.5, 1200); this.hoist(0.1); this.child.face(1); }
  /** The little flag sits on the mast, wherever the boat is and however high the sail. */
  protected override tick(dt: number): void { super.tick(dt); const p = this.things.get('pennant')!, b = this.boat, u = b.k / b.size; p.setPosition(b.x + 34 * u, b.hull.y - 54 * b.k - 146 * u * (0.14 + 0.86 * b.up)).setDepth(b.hull.depth - 4); if (!this.tweens.isTweening(p)) p.setScale((0.5 / 1.5) * u); }
}
