import Phaser from 'phaser';
import { app } from '../app';
import type { Rig } from '../rig/Rig';
import { H, WORLD } from '../view';
import { landOf } from '../play/lands';
import { DEPTH, Land } from './Land';

export type Sky = 'day' | 'dusk' | 'night' | 'rain' | 'starlight';
/** What the light does to all colours, how many stars there are, and how much the fire shines. */
const LIGHT: Record<Sky, { tint: number; stars: number; fire: number }> = { day: { tint: 0xffffff, stars: 0, fire: 0 }, dusk: { tint: 0xf0b4a4, stars: 0.35, fire: 0.45 }, night: { tint: 0x6470b8, stars: 1, fire: 0.8 }, rain: { tint: 0xa9b3c8, stars: 0, fire: 0.2 },
  // The road of stars is painted as night already: only the fire shines more.
  starlight: { tint: 0xffffff, stars: 0, fire: 0.7 } };

/** Light, weather and dust of every land, and everything that stands in the camp: used by the camp itself and by all levels. */
export abstract class CampSet extends Land {
  protected child!: Rig; protected nirig!: Rig; protected ayeeyo!: Rig;
  protected hut!: Phaser.GameObjects.Image;
  private flame!: Phaser.GameObjects.Image[]; private fire!: Phaser.GameObjects.Image; private warm!: Phaser.GameObjects.Image; private rays!: Phaser.GameObjects.Image[]; private smoke!: Phaser.GameObjects.Particles.ParticleEmitter[];
  private burning = true; private flameSize = 1; private light!: Phaser.GameObjects.Rectangle; private night!: Phaser.GameObjects.Image[]; private clouds!: Phaser.GameObjects.Image[]; private drops!: Phaser.GameObjects.Particles.ParticleEmitter[]; private shine = 0;
  protected constructor(key: string, title = '') { super(landOf(key), title, 'far', key); }

  override create(): void { this.flame = []; super.create(); }
  protected camp({ hearth = 1010, aqal = 560, tree = 1560, dhiil = 806, lit = true }: { hearth?: number; aqal?: number; tree?: number; /** 0: none. */ dhiil?: number; lit?: boolean } = {}): void {
    this.shade = 0.28;
    this.prop('tree_big', tree, 606, 1, 1, DEPTH.actors + 560);
    this.hut = this.prop(app.store.child.built.includes('bands') ? 'aqal' : 'aqal_plain', aqal, 622, 1, 1.12, DEPTH.actors + 590);
    if (dhiil) this.prop('dhiil', dhiil, 616, 1, 0.78);
    this.fireplace(hearth, lit);
    this.air();
  }
  /** Three stones and a fire, burning or not yet. */
  protected fireplace(hearth: number, lit = true): void {
    this.prop('hearth', hearth, 664, 1, 0.9);
    this.fire = this.glow(hearth, 620, 190, this.palette.fire, 0.35).setDepth(DEPTH.actors + 700);
    this.warm = this.glow(hearth, 610, 420, this.palette.fire, 0).setDepth(DEPTH.front + 21);
    this.flame = [-16, 14, 0].map((dx, i) => this.add.image(hearth + dx, 636, 'common', 'flame').setOrigin(0.5, 1).setScale(0.42 + i * 0.1).setDepth(DEPTH.actors + 640 + i));
    this.smoke = [
      this.particles('dot', { x: { min: hearth - 14, max: hearth + 14 }, y: 585, speedY: { min: -46, max: -26 }, speedX: { min: 2, max: 16 }, scale: { start: 0.7, end: 2.6 }, alpha: { start: 0.2, end: 0 }, lifespan: 4200, frequency: 220, tint: 0xf4e6dd }, DEPTH.actors + 641),
      this.particles('dot', { x: { min: hearth - 10, max: hearth + 10 }, y: 600, speedY: { min: -120, max: -60 }, speedX: { min: -20, max: 26 }, scale: { start: 0.16, end: 0 }, lifespan: 1100, frequency: 260, tint: 0xffc060, blendMode: 'ADD' }, DEPTH.actors + 642)];
    this.burning = lit; this.flameSize = lit ? 1 : 0; if (!lit) this.smoke.forEach((s) => s.stop());
  }
  /** Sun rays, floating dust, and the light and weather that can change. */
  protected air(): void {
    this.shade = 0.28;
    this.rays = [0, 1, 2, 3].map((i) => this.add.image(700 + i * 330, -80, 'common', 'ray').setOrigin(0.5, 0).setScale(1.1 + i * 0.12, 1).setRotation(0.42).setTint(0xfff0c4).setBlendMode(Phaser.BlendModes.ADD).setScrollFactor(0.4, 0).setDepth(DEPTH.front - 10));
    this.particles('dot', { x: { min: 0, max: WORLD }, y: { min: 260, max: 700 }, speedX: { min: 5, max: 22 }, speedY: { min: -7, max: 5 }, scale: { min: 0.08, max: 0.24 }, alpha: { onEmit: () => 0, onUpdate: (_p, _k, t) => Math.sin(t * Math.PI) * 0.75 }, lifespan: 7000, frequency: 90, tint: 0xfff2c8 }, DEPTH.front);
    // Light and weather. The colour of the light is multiplied over the whole picture, below the buttons.
    this.light = this.add.rectangle(0, 0, this.view.w, H, 0xffffff).setOrigin(0).setScrollFactor(0).setBlendMode(Phaser.BlendModes.MULTIPLY).setDepth(DEPTH.front + 20).setVisible(false); this.shine = 0;
    this.night = [this.add.image(this.view.w * 0.68, 215, `${this.id}_props`, 'moon').setScale(0.6), ...Array.from({ length: 60 }, (_, i) => this.add.image(((i * 397) % 1000) / 1000 * this.view.w, 20 + ((i * 211) % 330), 'common', 'star').setScale(0.1 + (i % 4) * 0.05))].map((o) => o.setScrollFactor(0).setDepth(DEPTH.back + 5).setAlpha(0));
    this.clouds = !this.textures.get(`${this.id}_props`).has('raincloud') ? [] : [0, 1, 2, 3, 4, 5].map((i) => this.add.image((i + 0.5) * this.view.w / 6, -90 - (i % 2) * 24, `${this.id}_props`, 'raincloud').setScale(1.25 + (i % 3) * 0.2, 1.1).setScrollFactor(0).setDepth(DEPTH.back + 6));
    this.drops = [
      this.particles('dot', { x: { min: -100, max: WORLD }, y: { min: -20, max: 60 }, speedY: { min: 900, max: 1150 }, speedX: { min: 130, max: 170 }, scaleX: 0.05, scaleY: 0.85, rotate: -8, alpha: 0.55, lifespan: 760, frequency: 6, quantity: 2, tint: 0xd9ecff }, DEPTH.front + 12),
      this.particles('dot', { x: { min: 0, max: WORLD }, y: { min: 620, max: 716 }, scaleX: { start: 0.1, end: 0.7 }, scaleY: { start: 0.05, end: 0.18 }, alpha: { start: 0.6, end: 0 }, lifespan: 300, frequency: 14, tint: 0xe6f4ff }, DEPTH.actors + 610)];
    this.drops.forEach((d) => d.stop());
  }
  protected plants(list: readonly (readonly [string, number, number])[]): void { for (const [f, x, s] of list) this.prop(f, x, 772, 1.35, s, DEPTH.front + 10); }
  protected dust(x: number, y = 694): void {
    const puff = this.add.image(x, y, 'common', 'dot').setTint(0xf0c79c).setScale(0.6, 0.25).setDepth(DEPTH.actors + y - 4);
    this.tweens.add({ targets: puff, scaleX: 3.2, scaleY: 0.9, alpha: 0, duration: 500, onComplete: () => puff.destroy() });
  }

  // ---------- Fire, light and weather ----------
  get fireOn(): boolean { return this.burning; }
  protected setFire(on: boolean): void { if (on === this.burning) return; this.burning = on; this.smoke.forEach((s) => (on ? s.start() : s.stop())); }
  protected setSky(sky: Sky, ms = 0): void {
    const to = LIGHT[sky]; const from = Phaser.Display.Color.IntegerToColor(this.light.visible ? this.light.fillColor : 0xffffff), end = Phaser.Display.Color.IntegerToColor(to.tint); this.shine = to.fire;
    this.light.setVisible(true);
    const paint = (v: number) => { const c = Phaser.Display.Color.Interpolate.ColorWithColor(from, end, 100, v); this.light.setFillStyle(Phaser.Display.Color.GetColor(c.r, c.g, c.b)); if (v >= 100) this.light.setVisible(to.tint !== 0xffffff); };
    if (ms) this.tweens.addCounter({ from: 0, to: 100, duration: ms, onUpdate: (t) => paint(t.getValue() ?? 100) }); else paint(100);
    const calm = sky === 'day'; this.rays.forEach((r) => r.setVisible(calm));
    this.night.forEach((s) => { this.tweens.killTweensOf(s); if (ms) this.tweens.add({ targets: s, alpha: to.stars, duration: ms }); else s.setAlpha(to.stars); });
    this.setClouds(sky === 'rain' ? 1 : 0, ms); this.setRain(sky === 'rain');
  }
  /** From sunshine (0) to rainy light (1). */
  protected gloom(k: number): void { const c = Phaser.Display.Color.Interpolate.ColorWithColor(new Phaser.Display.Color(255, 255, 255), Phaser.Display.Color.IntegerToColor(LIGHT.rain.tint), 100, Math.min(1, k) * 100); this.light.setVisible(true).setFillStyle(Phaser.Display.Color.GetColor(c.r, c.g, c.b)); this.shine = LIGHT.rain.fire * k; this.rays.forEach((r) => r.setVisible(k < 0.3)); }
  /** 0: a clear sky, 1: covered. */
  protected setClouds(k: number, ms = 1500): void { this.clouds.forEach((c, i) => { const y = -90 - (i % 2) * 24 + k * 175; this.tweens.killTweensOf(c); if (ms) this.tweens.add({ targets: c, y, duration: ms, ease: 'Sine.inOut' }); else c.y = y; }); }
  protected setRain(on: boolean): void { this.drops.forEach((d) => (on ? d.start() : d.stop())); }

  protected flicker(): void {
    const t = this.clock; this.rays.forEach((r, i) => { r.setAlpha(0.1 + 0.07 * Math.sin(t * 0.35 + i * 1.8)); r.rotation = 0.42 + Math.sin(t * 0.12 + i) * 0.03; });
    if (!this.flame.length) return; const want = this.burning ? 1 : 0; this.flameSize += (want - this.flameSize) * 0.08; const k = this.flameSize;
    this.flame.forEach((f, i) => { f.setVisible(k > 0.03).setScale((0.42 + i * 0.1) * k, (0.42 + i * 0.1) * k * (1 + Math.sin(t * (11 + i * 3) + i) * 0.13)); f.rotation = Math.sin(t * (7 + i) + i * 2) * 0.09; });
    this.fire.setAlpha(k * (0.32 + Math.sin(t * 9) * 0.03 + Math.sin(t * 13.7) * 0.03)); this.warm.setAlpha(k * this.shine * (0.62 + Math.sin(t * 8) * 0.05));
  }
}
