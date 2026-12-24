import { sound } from '../audio';
import { AtSea } from './AtSea';
import { DEPTH } from './Land';
import type { Target } from './Level';

const BOAT = 1255;
/** Xeebta 4. She tells what the sky is about to do, and the crew gets ready: the flag, the cover, the washing line. */
export class WindRainSun extends AtSea {
  private cover!: Phaser.GameObjects.Image; private outside?: 'rain' | 'sun';
  constructor() { super('xeebta_4'); }
  protected build(): void {
    this.look = 1000; this.bubbleY = 214; this.outside = undefined; this.sea(500); this.spot = { ayeeyo: 566, home: 648, nirig: 0 }; this.moor(BOAT); this.hoist(0.62); this.boat.up = 0.62; this.prop('quay', 510, 770, 1, 1, DEPTH.actors + 520); this.setClouds(0, 0);
    const put = (id: string, x: number, y: number, k: number, depth?: number) => this.things.set(id, this.prop(id, x, y, 1, k, depth));
    put('line', 752, 628, 0.78); put('roll', 866, 640, 0.7); put('rod', 972, 634, 0.76); put('turtle', 1140, 712, 0.72, DEPTH.actors + 640); put('pennant', BOAT + 38, 246, 0.72, DEPTH.actors + 496);
    this.cover = this.prop('cover', BOAT, 606, 1, 1.06, DEPTH.actors + 499).setVisible(false);
    this.target({ phrase: 'qorraxdu_soo_baxday', key: 'line', at: () => ({ x: 748, y: 566 }), w: 116, h: 140 }); this.target({ phrase: 'roob_daaya', key: 'roll', at: () => ({ x: 866, y: 604 }), w: 118, h: 124 }); this.target({ phrase: 'kalluun_soo_qabo', key: 'rod', at: () => ({ x: 984, y: 576 }), w: 118, h: 134 });
    this.target({ phrase: 'dabayl_dhacaysa', key: 'pennant', at: () => ({ x: BOAT + 26, y: 222 }), w: 160, h: 132 }); this.target({ phrase: 'shiraaca_deji', key: 'foot', at: () => ({ x: BOAT, y: 486 }), w: 230, h: 126 }); this.target({ phrase: 'tartiib_u_soco', key: 'turtle', at: () => ({ x: 1140, y: 674 }), w: 140, h: 112 });
    this.ayeeyo = this.actor('ayeeyo', 566, 624, 0.8); this.child = this.actor('child', 648, 636, 0.7); this.nirig = this.actor('nirig', BOAT + 110, 600, 0.44).face(-1); this.aboard(this.nirig, 118);
    const fish = this.prop('hatfish', 1372, 716, 1, 0.74, DEPTH.actors + 640);
    this.secret(fish, 1372, 672, () => { this.spray(1372, 690, 8); this.tweens.add({ targets: fish, y: 660, angle: { from: -10, to: 14 }, duration: 380, yoyo: true, repeat: 1, ease: 'Sine.out', onComplete: () => fish.setY(716).setAngle(0) }); });
  }
  protected override async home(): Promise<void> { if (Math.abs(this.child.x - this.spot.home) > 12) await this.go(this.child, this.spot.home, 290); this.child.face(1); }
  /** Before she speaks the sky says nothing. */
  protected async before(phrase: string): Promise<void> {
    if (this.outside) { this.outside = undefined; this.setSky('day', 500); this.cover.setVisible(false); this.things.get('roll')!.setVisible(true); }
    this.hoist(phrase === 'shiraaca_deji' ? 0.8 : 0.62); this.nirig.play('idle').face(-1); await this.home();
  }
  private async act(phrase: string, by: 'child' | 'nirig'): Promise<void> {
    const child = by === 'child'; const near = (x: number) => (child ? this.go(this.child, x, 300) : this.wait(300));
    if (phrase === 'dabayl_dhacaysa') { this.hoist(1); await this.flag(); }
    else if (phrase === 'roob_daaya') {
      const roll = this.things.get('roll')!; await near(806); const { x, y } = roll; sound.rustle(); this.tweens.add({ targets: roll, x: BOAT, y: 540, duration: 480, ease: 'Sine.out', onComplete: () => roll.setPosition(x, y).setVisible(false) }); await this.wait(500);
      this.hoist(0.1); this.cover.setVisible(true); const k = 1.06 / 1.5; this.tweens.add({ targets: this.cover, scaleX: { from: 0.1, to: k }, duration: 420, ease: 'Back.out' }); this.outside = 'rain'; this.setSky('rain', 600); sound.thunder(); await this.wait(1500);
    } else if (phrase === 'qorraxdu_soo_baxday') {
      const line = this.things.get('line')!; await near(694); this.outside = 'sun'; this.setClouds(0, 700); const sun = this.glow(this.cameras.main.scrollX + this.view.w * 0.55, 190, 60, 0xfff0b0, 1).setDepth(DEPTH.back + 7); this.tweens.add({ targets: sun, scale: 2.6, duration: 1100, yoyo: true, hold: 700, onComplete: () => sun.destroy() }); sound.wonder(); this.tweens.add({ targets: line, angle: { from: -3, to: 3 }, duration: 300, yoyo: true, repeat: 3, onComplete: () => line.setAngle(0) }); await this.wait(1500);
    } else if (phrase === 'kalluun_soo_qabo') {
      await near(912); const reel = (i: number): void => { sound.rustle(); this.spray(1078, 646, 3 + i * 2); this.bob('rod'); }; if (child) await this.work(1078, 560, 3, reel); else for (const i of [1, 2]) { reel(i); await this.wait(450); }
      const f = this.add.image(1078, 650, 'xeebta_props', 'fish').setScale(0.5).setDepth(DEPTH.front); sound.splash(); this.tweens.add({ targets: f, x: 958, duration: 700 }); this.tweens.add({ targets: f, y: 470, duration: 350, yoyo: true, ease: 'Sine.out', angle: -200, onComplete: () => f.destroy() }); await this.wait(750); sound.bead();
    } else if (phrase === 'shiraaca_deji') { await near(700); sound.rustle(); this.hoist(0); this.rockBoat(); await this.wait(900); } else await this.slowly();
  }
  protected async demo(phrase: string): Promise<void> { await this.say(phrase, false, true); this.nirig.play('call'); sound.bell(); this.bob(this.keyOf(phrase)); await this.wait(800); await this.act(phrase, 'nirig'); await this.show(this.nirig, 'happy', 900); }
  private keyOf(phrase: string): string { return { dabayl_dhacaysa: 'pennant', roob_daaya: 'roll', qorraxdu_soo_baxday: 'line', kalluun_soo_qabo: 'rod', tartiib_u_soco: 'turtle' }[phrase] ?? 'foot'; }
  protected async right(phrase: string): Promise<void> { await this.act(phrase, 'child'); this.cheer(1100); await this.wait(1100); }
  protected async wrong(t: Target): Promise<void> { const o = this.things.get(t.key!); if (o) this.shake(o); else { this.hoist(0.35); this.rockBoat(); } this.ayeeyo.play('thinking', 1000); await this.show(this.child, 'thinking', 1000); }
  protected async gather(): Promise<void> { await this.before(''); this.setClouds(0); await this.go(this.child, 700, 280); this.child.face(-1); }
}
