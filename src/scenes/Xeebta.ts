import Phaser from 'phaser';
import { sound } from '../audio';
import type { Rig } from '../rig/Rig';
import { WORLD } from '../view';
import { DEPTH, Land } from './Land';

/** The coast: a dhow, a coral-stone town and fog lifting off the sea. */
export class Xeebta extends Land {
  private dhow!: Phaser.GameObjects.Container; private sail!: Phaser.GameObjects.Image; private rigging!: Phaser.GameObjects.Container; private crew!: Rig[];
  private goal = 0; private speed = 0; private heading = 1;
  private fog!: { i: Phaser.GameObjects.Image; v: number; a: number; p: number }[];
  private gulls!: { i: Phaser.GameObjects.Image; v: number; p: number }[];
  private spray!: Phaser.GameObjects.Particles.ParticleEmitter; private burst!: Phaser.GameObjects.Particles.ParticleEmitter;
  private rocksFoam!: Phaser.GameObjects.Image[];
  constructor() { super('xeebta', 'Xeebta', 'cliffs'); }

  protected build(): void {
    // Waves slide sideways, so each strip is a little wider than the world.
    for (const k of ['sea1', 'sea2', 'sea3']) { const l = this.layer[k]!; l.setX(-70); l.scaleX *= 1.07; }
    this.layer['sea3']!.setDepth(DEPTH.front - 100);
    const hull = this.add.image(0, 0, 'xeebta_props', 'dhow_hull').setOrigin(0.5, 1).setScale(0.8);
    this.sail = this.add.image(-8, -92, 'xeebta_props', 'dhow_sail').setOrigin(0.44, 1).setScale(0.8);
    // The crew stands between the sail and the side of the boat.
    this.rigging = this.add.container(1000, 640, [this.sail]).setDepth(DEPTH.actors - 2);
    this.dhow = this.add.container(1000, 640, [hull]).setDepth(DEPTH.actors);
    this.crew = [this.actor('nirig', 1000, 0, 0.6), this.actor('child', 1000, 0, 0.68)];
    this.cycle(this.crew[0]!, sound.bell); this.cycle(this.crew[1]!);
    this.children.list.filter((c): c is Phaser.GameObjects.Image => c instanceof Phaser.GameObjects.Image && c.frame.name === 'shadow').forEach((s) => s.setVisible(false));
    this.goal = 1180; this.look = 1000; this.speed = 0;

    this.prop('sea_rock', 380, 650, 1, 0.9, DEPTH.front - 90); this.prop('sea_rock', 2230, 668, 1, 1.15, DEPTH.front - 90);
    this.rocksFoam = [[380, 640], [2230, 656]].map(([x, y]) => this.add.image(x!, y!, 'xeebta_props', 'foam').setScale(1.15, 0.8).setDepth(DEPTH.front - 80));
    const drops = { speed: { min: 60, max: 190 }, angle: { min: 215, max: 325 }, gravityY: 320, scale: { start: 0.26, end: 0.06 }, alpha: { start: 0.95, end: 0 }, lifespan: 900 };
    this.spray = this.particles('dot', { ...drops, frequency: 45, quantity: 2, emitting: false }, DEPTH.front - 70);
    this.burst = this.particles('dot', { ...drops, speed: { min: 90, max: 280 }, emitting: false }, DEPTH.front - 60);
    for (const x of [340, 2190]) this.particles('dot', { ...drops, x: { min: x, max: x + 90 }, y: 610, frequency: 2600, quantity: 16 }, DEPTH.front - 95);
    this.particles('star', { x: { min: 1100, max: 2100 }, y: { onEmit: () => 440 + Math.random() ** 1.6 * 150 }, scale: { onEmit: () => 0.1, onUpdate: (_p, _k, t) => Math.sin(t * Math.PI) * 0.24 }, lifespan: 1200, frequency: 50, tint: 0xfffbe6, blendMode: 'ADD' }, 49, 0.5);
    this.gulls = [0, 1, 2, 3].map((n) => ({ i: this.add.image(200 + n * 420, 180 + (n % 3) * 60, 'xeebta_props', 'gull').setScale(0.5 + (n % 2) * 0.16).setScrollFactor(0.4, 0).setDepth(45), v: 34 + n * 9, p: n * 2 }));
    this.fog = Array.from({ length: 11 }, (_, n) => {
      const near = n > 6; const y = near ? 520 + (n % 3) * 44 : 390 + (n % 4) * 34;
      return { i: this.add.image(Math.random() * WORLD, y, 'common', 'fog').setScale(near ? 1.5 : 1.15, near ? 0.9 : 0.7).setTint(0xf6f4ec).setScrollFactor(near ? 1.15 : 0.45, 0).setDepth(near ? DEPTH.front : 44), v: (near ? 17 : 9) * (n % 2 ? 1 : 0.6), a: near ? 0.62 : 0.85, p: n * 1.3 };
    });
  }
  protected tapWorld(x: number, y: number): void {
    if (y < 420) { sound.tap(); return; }
    sound.splash(); this.goal = this.clampX(x, 560); this.burst.explode(16, x, Math.max(560, y));
  }
  protected tick(dt: number): void {
    const t = this.clock; const d = this.goal - this.dhow.x;
    if (Math.abs(d) > 30) this.heading = Math.sign(d);
    const want = Math.abs(d) < 8 ? 0 : Phaser.Math.Clamp(d * 0.9, -150, 150);
    this.speed += (want - this.speed) * (1 - Math.exp(-dt * 1.8));
    this.dhow.x += this.speed * dt; this.look = this.dhow.x + this.speed * 0.6;
    const bob = Math.sin(t * 1.5) * 7 + Math.sin(t * 2.3) * 3; const tilt = Math.sin(t * 1.5 + 0.9) * 0.026 - (Math.abs(this.speed) / 150) * 0.025 * this.heading;
    this.dhow.y = 646 + bob; this.dhow.rotation = tilt;
    this.dhow.scaleX += (this.heading - this.dhow.scaleX) * (1 - Math.exp(-dt * 6));
    this.sail.scaleX = 0.8 * (1 + Math.sin(t * 1.9) * 0.018 + (Math.abs(this.speed) / 150) * 0.05); this.sail.rotation = Math.sin(t * 1.2) * 0.012;
    this.rigging.setPosition(this.dhow.x, this.dhow.y).setRotation(tilt).setScale(this.dhow.scaleX, 1);
    this.crew.forEach((r, i) => {
      const along = (i ? 108 : -112) * this.dhow.scaleX; r.face(this.heading);
      r.setPosition(this.dhow.x + along * Math.cos(tilt) + 40 * Math.sin(tilt), this.dhow.y - 26 + along * Math.sin(tilt)).setRotation(tilt).setDepth(DEPTH.actors - 1);
    });
    const [s1, s2, s3] = [this.layer['sea1']!, this.layer['sea2']!, this.layer['sea3']!];
    const base = (this.cache.json.get('xeebta') as { layers: { key: string; y: number }[] }).layers;
    const y0 = (k: string) => base.find((l) => l.key === `xeebta_${k}`)!.y;
    s1.setPosition(-70 + Math.sin(t * 0.4) * 14, y0('sea1') + Math.sin(t * 0.8) * 1.5);
    s2.setPosition(-70 + Math.sin(t * 0.55 + 1) * 24, y0('sea2') + Math.sin(t * 1.1 + 1) * 4);
    s3.setPosition(-70 + Math.sin(t * 0.7 + 2) * 36, y0('sea3') + Math.sin(t * 1.5) * 6);
    this.spray.emitting = Math.abs(this.speed) > 45; this.spray.setPosition(this.dhow.x + 205 * this.heading, 606 + bob);
    this.rocksFoam.forEach((f, i) => f.setAlpha(0.6 + Math.sin(t * 1.5 + i) * 0.35).setScale(1.15 + Math.sin(t * 1.5 + i) * 0.1, 0.8));
    for (const g of this.gulls) { g.i.x = (g.i.x + g.v * dt) % (WORLD * 0.85); g.i.scaleY = Math.abs(g.i.scaleX) * (0.75 + Math.max(0, Math.sin(t * 0.7 + g.p)) * Math.sin(t * 9 + g.p) * 0.55); g.i.y += Math.sin(t * 0.8 + g.p) * 0.25; }
    const lift = 0.62 + 0.38 * Math.sin(t * 0.16);
    for (const f of this.fog) { f.i.x += f.v * dt; if (f.i.x > WORLD + 700) f.i.x = -700; f.i.setAlpha(f.a * lift * (0.75 + 0.25 * Math.sin(t * 0.5 + f.p))); }
  }
}
