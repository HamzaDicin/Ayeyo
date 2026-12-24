import Phaser from 'phaser';
import { sound } from '../audio';
import type { Rig } from '../rig/Rig';
import { Counting } from './Counting';
import { DEPTH } from './Land';

type Pic = Phaser.GameObjects.Image; type Point = readonly [number, number];
export interface StarPicture { x: number; y: number; k: number; points: readonly Point[]; links: readonly Point[] }
/** A camel in the stars, and a fish. */
export const CAMEL = { points: [[0, 205], [70, 100], [185, 20], [300, 100], [415, 105], [470, 0], [590, 30], [400, 210], [135, 212]], links: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [4, 7], [1, 8]] } as const;
export const FISH = { points: [[0, 110], [150, 20], [330, 40], [440, 110], [330, 180], [150, 200], [580, 20], [580, 200]], links: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [3, 6], [6, 7], [7, 3]] } as const;

/** What the levels on the road of stars share: night, one lantern, fireflies, and stars that can be joined. */
export abstract class OnTheRoad extends Counting {
  private lantern!: Pic; private halo!: Pic; private pool!: Pic; private twinkle!: { i: Pic; p: number }[]; protected lines!: Phaser.GameObjects.Graphics;

  protected road(moon?: { x: number; y: number }): Pic | undefined {
    this.air(); this.setSky('starlight'); this.shade = 0.45;
    this.twinkle = Array.from({ length: 30 }, (_, i) => ({ i: this.add.image(((i * 397) % 1000) / 1000 * this.view.w, 16 + ((i * 211) % 330), 'common', 'star').setScale(0.1 + (i % 5) * 0.035).setScrollFactor(0).setDepth(2).setBlendMode(Phaser.BlendModes.ADD), p: i * 1.7 }));
    this.lines = this.add.graphics().setDepth(DEPTH.back + 48);
    this.particles('dot', { x: { min: 400, max: 1700 }, y: { min: 480, max: 690 }, speedX: { min: -14, max: 14 }, speedY: { min: -12, max: 8 }, scale: { min: 0.1, max: 0.2 }, alpha: { onEmit: () => 0, onUpdate: (_p, _k, t) => Math.max(0, Math.sin(t * Math.PI * 5)) * 0.9 }, lifespan: 6000, frequency: 340, tint: 0xf2ff9a, blendMode: 'ADD' }, DEPTH.front);
    for (const [x, s] of [[420, 0.75], [1640, 0.8]] as const) this.prop('fg_night', x, 790, 1.35, s, DEPTH.front + 10);
    return moon ? this.prop('moon', moon.x, moon.y + 120, 1, 1, DEPTH.back + 46) : undefined;
  }
  /** Somebody who stands in the light of the lantern (0), a little away from it (1), or far away (2). */
  protected dim(r: Rig, far: 0 | 1 | 2 = 0): Rig { const n = this.palette.night; return r.tint([n.near, n.mid, n.far][far]!); }
  /** Call this once Ayeeyo is there: she carries the lantern. */
  protected carry(): void {
    this.pool = this.glow(0, 0, 330, 0xffb861, 0.34).setDepth(DEPTH.actors - 1); this.halo = this.glow(0, 0, 230, 0xffc877, 0.55).setDepth(DEPTH.front - 20);
    this.lantern = this.add.image(0, 0, 'jidka_props', 'lantern').setOrigin(0.5, 0.06).setScale(0.4);
  }
  protected star(x: number, y: number, k: number): Pic { return this.add.image(x, y, 'common', 'star').setScale(k).setDepth(DEPTH.back + 49); }
  protected flash(s: Pic, k = 1.7): void { this.tweens.add({ targets: s, scale: s.scaleX * k, duration: 230, yoyo: true, repeat: 2, ease: 'Sine.inOut' }); }
  protected cheer(ms = 1100): void { for (const r of [this.child, this.nirig, this.ayeeyo]) r.play('happy', ms); }
  protected trace(p: StarPicture, seen = p.links.length, alpha = 0.75): void { this.lines.lineStyle(Math.max(2.5, 6 * p.k), 0xffe9b0, alpha); for (const [a, b] of p.links.slice(0, seen)) { const s = p.points[a]!, e = p.points[b]!; this.lines.lineBetween(p.x + s[0] * p.k, p.y + s[1] * p.k, p.x + e[0] * p.k, p.y + e[1] * p.k); } }
  /** The child taps from star to star, or strokes over them, and a picture appears. The next star waits for as long as it takes. */
  protected async join(p: StarPicture): Promise<void> {
    const at = (i: number) => ({ x: p.x + p.points[i]![0] * p.k, y: p.y + p.points[i]![1] * p.k }); const stars = p.points.map((_, i) => this.star(at(i).x, at(i).y, 0.42).setDepth(DEPTH.front + 30)); const g = this.add.graphics().setDepth(DEPTH.front + 29); const task = this.task = { x: 0, y: 0, left: stars.length }; const lit = new Set<number>();
    const next = this.add.image(0, 0, 'common', 'ring').setTint(0xffe08a).setDepth(DEPTH.front + 31); this.tweens.add({ targets: next, scale: { from: 0.45, to: 0.85 }, alpha: { from: 1, to: 0.35 }, duration: 620, repeat: -1 });
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i]!; Object.assign(task, { x: s.x, y: s.y }); next.setPosition(s.x, s.y); const zone = this.add.zone(s.x, s.y, 140, 140).setInteractive().setDepth(DEPTH.front + 40);
      await new Promise<void>((ok) => { zone.on('pointerdown', (q: Phaser.Input.Pointer, _x: number, _y: number, e: Phaser.Types.Input.EventData) => { e.stopPropagation(); this.ripple(q.x / this.view.res, q.y / this.view.res); ok(); }); zone.on('pointermove', (q: Phaser.Input.Pointer) => { if (q.isDown) ok(); }); });
      zone.destroy(); lit.add(i); task.left--; sound.star(i); this.tweens.add({ targets: s, scale: { from: 1.4, to: 0.8 }, duration: 380, ease: 'Back.out' }); g.clear().lineStyle(6, 0xffe9b0, 0.85); for (const [a, b] of p.links) if (lit.has(a) && lit.has(b)) g.lineBetween(at(a).x, at(a).y, at(b).x, at(b).y);
    }
    this.task = undefined; next.destroy(); sound.wonder(); this.cheer(1500); this.tweens.add({ targets: g, alpha: 0.5, duration: 260, yoyo: true, repeat: 2 }); await this.wait(1700); [...stars, g].forEach((o) => o.destroy());
  }
  protected override dust(x: number, y = 694): void { const p = this.add.image(x, y, 'common', 'dot').setTint(0x6d7fb8).setScale(0.6, 0.25).setDepth(DEPTH.actors + y - 4); this.tweens.add({ targets: p, scaleX: 3.2, scaleY: 0.9, alpha: 0, duration: 500, onComplete: () => p.destroy() }); }
  protected override tick(dt: number): void {
    super.tick(dt); const t = this.clock; for (const w of this.twinkle) w.i.setAlpha(0.3 + 0.55 * Math.abs(Math.sin(t * 0.9 + w.p))); if (!this.lantern) return;
    const r = this.ayeeyo; const hand = r.point('armF', 174, 226); const k = 1 + Math.sin(t * 11) * 0.03 + Math.sin(t * 17) * 0.02; const s = r.scaleY;
    this.lantern.setPosition(hand.x, hand.y).setScale(0.46 * s).setRotation(Math.sin(t * 2.4) * 0.1).setDepth(r.depth + 2); this.halo.setPosition(hand.x, hand.y + 24 * s).setScale(1.25 * k * s); this.pool.setPosition(hand.x, r.y + 8).setScale(2.4 * k * s, 0.55 * s);
  }
}
