import { app } from '../app';
import { music, sound } from '../audio';
import { size } from '../style/tokens';
import { CampSet } from './CampSet';
import { DEPTH } from './Land';

export const COLORS = [0xe8851c, 0x3aa6bd, 0xd2473a, 0x9a4080, 0x55a060];
/** Shown once: the great wind takes the beads of Ayeeyo's necklace to five lands. Without words, so every child understands it. */
export class Opening extends CampSet {
  private gone = false;
  constructor() { super('opening'); }
  protected build(): void {
    this.look = 1000; this.gone = false; this.camp({ hearth: 1000 });
    this.ayeeyo = this.actor('ayeeyo', 830, 656, 0.95); this.nirig = this.actor('nirig', 1360, 690, 0.8).face(-1); this.child = this.actor('child', 1170, 700, 0.92).face(-1);
    this.plants([['fg_grass', 700, 0.8], ['fg_aloe', 2010, 1]]); void music.play('reerka'); void this.tell();
  }
  protected override buttons(): void { this.button(this.edgeRight() - size.button / 2, size.edge + size.button / 2, 'ico_play', () => this.leave()); }
  private leave(): void { if (this.gone) return; this.gone = true; app.store.child.intro = true; void app.store.save(); this.scene.start('reerka'); }
  private wait(ms: number): Promise<void> { return new Promise((ok) => { this.time.delayedCall(ms, () => ok()); }); }
  private gust(n: number): void { sound.wind(); for (let i = 0; i < n; i++) { const s = this.add.image(-200 - (i * 97) % 700 + this.cameras.main.scrollX, 180 + (i * 131) % 520, 'common', 'dot').setTint(0xfff2d6).setScale(5 + (i % 3) * 2, 0.14).setAlpha(0.75).setAngle(-3).setDepth(DEPTH.front + (i % 2 ? 5 : -900)); this.tweens.add({ targets: s, x: s.x + this.view.w + 1500, duration: 1000 + (i % 5) * 160, onComplete: () => s.destroy() }); } }
  private async tell(): Promise<void> {
    // The necklace, large, so that everyone sees what this is about.
    await this.wait(700); const at = { x: this.ayeeyo.x + 20, y: this.ayeeyo.y - 145 }; this.ayeeyo.play('happy', 1500); this.child.play('happy', 1400);
    const beads = COLORS.map((c, i) => { const k = i - 2; const b = this.add.image(at.x, at.y, 'common', 'bead_white').setTint(c).setScale(0.2).setDepth(DEPTH.front + 30); this.tweens.add({ targets: b, x: at.x + 170 + k * 74, y: 300 + (4 - k * k) * 11, scale: 0.95, delay: 500 + i * 220, duration: 600, ease: 'Back.out', onStart: () => sound.star(i) }); return b; });
    await this.wait(2600); this.setClouds(0.5, 1600); this.gust(14); this.ayeeyo.play('surprised'); this.child.play('surprised'); this.nirig.play('surprised'); this.tweens.add({ targets: this.hut, angle: { from: -0.8, to: 0.8 }, duration: 110, yoyo: true, repeat: 12, onComplete: () => this.hut.setAngle(0) });
    beads.forEach((b) => this.tweens.add({ targets: b, angle: { from: -25, to: 25 }, y: '+=10', duration: 90, yoyo: true, repeat: 6 })); await this.wait(1300); this.gust(26);
    // Five beads fly to five places, far away.
    beads.forEach((b, i) => { this.tweens.killTweensOf(b); this.tweens.add({ targets: b, x: { value: this.cameras.main.scrollX + this.view.w * (0.3 + i * 0.17), ease: 'Quad.in' }, y: { value: 330 - (i % 2) * 130, ease: 'Sine.out' }, scale: 0.12, angle: 900, delay: i * 210, duration: 1700, onComplete: () => { sound.star(8 - i); const s = this.glow(b.x, b.y, 60, COLORS[i]!, 0.7).setDepth(DEPTH.front + 29); b.destroy(); this.tweens.add({ targets: s, alpha: 0.35, duration: 500, yoyo: true, repeat: 5, onComplete: () => s.destroy() }); } }); });
    this.nirig.play('tumble'); sound.bell(); await this.wait(3000); this.setClouds(0, 1500);
    // "Will you help me?" The child and the nirig are ready to go.
    this.ayeeyo.face(1).play('call'); await this.wait(1500); this.nirig.play('happy'); this.child.play('happy'); this.ayeeyo.play('happy'); sound.wonder(); await this.wait(1900); this.leave();
  }
  protected tick(): void { this.flicker(); }
  protected tapWorld(x: number): void { sound.sand(); this.dust(x); }
}
