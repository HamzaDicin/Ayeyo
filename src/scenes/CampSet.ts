import Phaser from 'phaser';
import type { Rig } from '../rig/Rig';
import { DEPTH, Land } from './Land';

/** Everything that stands in the camp: used by the camp itself and by its levels. */
export abstract class CampSet extends Land {
  protected child!: Rig; protected nirig!: Rig; protected ayeeyo!: Rig;
  private flame!: Phaser.GameObjects.Image[]; private fire!: Phaser.GameObjects.Image; private rays!: Phaser.GameObjects.Image[];
  protected constructor(key: string, title = '') { super('reerka', title, 'far', key); }

  protected camp(hearthX = 1010): void {
    this.shade = 0.28;
    this.prop('tree_big', 1560, 606, 1, 1, DEPTH.actors + 560);
    this.prop('aqal', 560, 622, 1, 1.12, DEPTH.actors + 590);
    this.prop('dhiil', 806, 616, 1, 0.78);
    this.prop('hearth', hearthX, 664, 1, 0.9);
    this.fire = this.glow(hearthX, 620, 190, this.palette.fire, 0.35).setDepth(DEPTH.actors + 700);
    this.flame = [-16, 14, 0].map((dx, i) => this.add.image(hearthX + dx, 636, 'common', 'flame').setOrigin(0.5, 1).setScale(0.42 + i * 0.1).setDepth(DEPTH.actors + 640 + i));
    this.particles('dot', { x: { min: hearthX - 14, max: hearthX + 14 }, y: 585, speedY: { min: -46, max: -26 }, speedX: { min: 2, max: 16 }, scale: { start: 0.7, end: 2.6 }, alpha: { start: 0.2, end: 0 }, lifespan: 4200, frequency: 220, tint: 0xf4e6dd }, DEPTH.actors + 641);
    this.particles('dot', { x: { min: hearthX - 10, max: hearthX + 10 }, y: 600, speedY: { min: -120, max: -60 }, speedX: { min: -20, max: 26 }, scale: { start: 0.16, end: 0 }, lifespan: 1100, frequency: 260, tint: 0xffc060, blendMode: 'ADD' }, DEPTH.actors + 642);
    this.rays = [0, 1, 2, 3].map((i) => this.add.image(700 + i * 330, -80, 'common', 'ray').setOrigin(0.5, 0).setScale(1.1 + i * 0.12, 1).setRotation(0.42).setTint(0xfff0c4).setBlendMode(Phaser.BlendModes.ADD).setScrollFactor(0.4, 0).setDepth(DEPTH.front - 10));
    this.particles('dot', { x: { min: 0, max: 2560 }, y: { min: 260, max: 700 }, speedX: { min: 5, max: 22 }, speedY: { min: -7, max: 5 }, scale: { min: 0.08, max: 0.24 }, alpha: { onEmit: () => 0, onUpdate: (_p, _k, t) => Math.sin(t * Math.PI) * 0.75 }, lifespan: 7000, frequency: 90, tint: 0xfff2c8 }, DEPTH.front);
  }
  protected plants(list: readonly (readonly [string, number, number])[]): void { for (const [f, x, s] of list) this.prop(f, x, 772, 1.35, s, DEPTH.front + 10); }
  protected dust(x: number, y = 694): void {
    const puff = this.add.image(x, y, 'common', 'dot').setTint(0xf0c79c).setScale(0.6, 0.25).setDepth(DEPTH.actors + y - 4);
    this.tweens.add({ targets: puff, scaleX: 3.2, scaleY: 0.9, alpha: 0, duration: 500, onComplete: () => puff.destroy() });
  }
  protected flicker(): void {
    const t = this.clock;
    this.flame.forEach((f, i) => { f.scaleY = (0.42 + i * 0.1) * (1 + Math.sin(t * (11 + i * 3) + i) * 0.13); f.rotation = Math.sin(t * (7 + i) + i * 2) * 0.09; });
    this.fire.setAlpha(0.32 + Math.sin(t * 9) * 0.03 + Math.sin(t * 13.7) * 0.03);
    this.rays.forEach((r, i) => { r.setAlpha(0.1 + 0.07 * Math.sin(t * 0.35 + i * 1.8)); r.rotation = 0.42 + Math.sin(t * 0.12 + i) * 0.03; });
  }
}
