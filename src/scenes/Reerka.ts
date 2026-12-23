import Phaser from 'phaser';
import { sound } from '../audio';
import type { Rig } from '../rig/Rig';
import { DEPTH, Land } from './Land';

/** The camp, early in the morning, after the gu rains. */
export class Reerka extends Land {
  private child!: Rig; private nirig!: Rig; private goal = 0;
  private flame!: Phaser.GameObjects.Image[]; private fire!: Phaser.GameObjects.Image;
  private rays!: Phaser.GameObjects.Image[];
  private grazers!: { r: Rig; home: number; to: number; wait: number }[];
  constructor() { super('reerka', 'Reerka', 'far'); }

  protected build(): void {
    this.shade = 0.28;
    this.prop('tree_big', 1560, 606, 1, 1, DEPTH.actors + 560);
    this.prop('aqal', 560, 622, 1, 1.12, DEPTH.actors + 590);
    this.prop('xero', 2130, 606, 1, 1.05, DEPTH.actors + 555);
    this.prop('dhiil', 742, 640, 1, 0.78);
    this.prop('hearth', 1010, 664, 1, 0.9);
    this.fire = this.glow(1010, 620, 190, this.palette.fire, 0.35).setDepth(DEPTH.actors + 700);
    this.flame = [-16, 14, 0].map((dx, i) => this.add.image(1010 + dx, 636, 'common', 'flame').setOrigin(0.5, 1).setScale(0.42 + i * 0.1).setDepth(DEPTH.actors + 640 + i));
    this.particles('dot', { x: { min: 996, max: 1024 }, y: 585, speedY: { min: -46, max: -26 }, speedX: { min: 2, max: 16 }, scale: { start: 0.7, end: 2.6 }, alpha: { start: 0.2, end: 0 }, lifespan: 4200, frequency: 220, tint: 0xf4e6dd }, DEPTH.actors + 641);
    this.particles('dot', { x: { min: 1000, max: 1020 }, y: 600, speedY: { min: -120, max: -60 }, speedX: { min: -20, max: 26 }, scale: { start: 0.16, end: 0 }, lifespan: 1100, frequency: 260, tint: 0xffc060, blendMode: 'ADD' }, DEPTH.actors + 642);

    const ayeeyo = this.actor('ayeeyo', 850, 652, 0.92);
    this.cycle(ayeeyo);
    this.grazers = ([['goat_white', 1580, 616, 0.8], ['goat_black', 1690, 660, 0.9], ['sheep_blackhead', 1880, 640, 0.86], ['sheep_red', 2050, 664, 0.92], ['goat_white', 2230, 640, 0.84], ['sheep_blackhead', 2380, 672, 0.94]] as const).map(([id, x, y, s], i) => {
      const r = this.actor(id, x, y, s).play('thinking').face(i % 2 ? -1 : 1);
      r.tappable(() => { sound.tap(); r.play('happy', 1100); });
      return { r, home: x, to: x, wait: 2 + i * 1.7 };
    });
    this.nirig = this.actor('nirig', 1355, 684, 0.84); this.nirig.face(-1); this.cycle(this.nirig, sound.bell);
    this.child = this.actor('child', 1190, 692, 0.92); this.cycle(this.child);
    this.child.face(-1);
    this.goal = 1190; this.look = 1010;

    this.rays = [0, 1, 2, 3].map((i) => this.add.image(700 + i * 330, -80, 'common', 'ray').setOrigin(0.5, 0).setScale(1.1 + i * 0.12, 1).setRotation(0.42).setTint(0xfff0c4).setBlendMode(Phaser.BlendModes.ADD).setScrollFactor(0.4, 0).setDepth(DEPTH.front - 10));
    this.particles('dot', { x: { min: 0, max: 2560 }, y: { min: 260, max: 700 }, speedX: { min: 5, max: 22 }, speedY: { min: -7, max: 5 }, scale: { min: 0.08, max: 0.24 }, alpha: { onEmit: () => 0, onUpdate: (_p, _k, t) => Math.sin(t * Math.PI) * 0.75 }, lifespan: 7000, frequency: 90, tint: 0xfff2c8 }, DEPTH.front);
    for (const [f, x, s] of [['fg_aloe', 180, 1], ['fg_grass', 800, 0.8], ['fg_grass', 1900, 0.95], ['fg_aloe', 2460, 1.1], ['fg_grass', 2900, 1]] as const) this.prop(f, x, 772, 1.35, s, DEPTH.front + 10);
  }
  protected tapWorld(x: number): void {
    sound.sand();
    this.goal = this.clampX(x, 130);
    const puff = this.add.image(this.goal, 694, 'common', 'dot').setTint(0xf0c79c).setScale(0.6, 0.25).setDepth(DEPTH.actors + 690);
    this.tweens.add({ targets: puff, scaleX: 3.2, scaleY: 0.9, alpha: 0, duration: 500, onComplete: () => puff.destroy() });
  }
  protected tick(dt: number): void {
    const t = this.clock;
    if (this.walk(this.child, this.goal, 190, dt)) this.look += 0; else this.look = this.child.x;
    const behind = this.child.x - this.child.facing * 165;
    if (Math.abs(behind - this.nirig.x) > (this.nirig.mood === 'walk' ? 4 : 60)) this.walk(this.nirig, this.clampX(behind, 100), 205, dt);
    else if (this.nirig.mood === 'walk') { this.nirig.play('idle'); this.nirig.face(this.child.x - this.nirig.x); }
    for (const g of this.grazers) {
      g.wait -= dt;
      if (g.r.mood === 'happy') continue;
      if (g.wait <= 0 && this.walk(g.r, g.to, 42, dt)) { g.r.play('thinking'); g.wait = 4 + Math.random() * 6; g.to = g.home + (Math.random() - 0.5) * 120; }
      else if (g.wait > 0 && g.r.mood === 'idle') g.r.play('thinking');
    }
    this.flame.forEach((f, i) => { f.scaleY = (0.42 + i * 0.1) * (1 + Math.sin(t * (11 + i * 3) + i) * 0.13); f.rotation = Math.sin(t * (7 + i) + i * 2) * 0.09; });
    this.fire.setAlpha(0.32 + Math.sin(t * 9) * 0.03 + Math.sin(t * 13.7) * 0.03);
    this.rays.forEach((r, i) => { r.setAlpha(0.1 + 0.07 * Math.sin(t * 0.35 + i * 1.8)); r.rotation = 0.42 + Math.sin(t * 0.12 + i) * 0.03; });
  }
}
