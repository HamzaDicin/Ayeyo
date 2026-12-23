import Phaser from 'phaser';
import { sound } from '../audio';
import type { Rig } from '../rig/Rig';
import { DEPTH, Land } from './Land';

/** A camel in the stars. Points are on a 590 x 212 card; links say which stars join. */
const STARS: [number, number][] = [[0, 205], [70, 100], [185, 20], [300, 100], [415, 105], [470, 0], [590, 30], [400, 210], [135, 212]];
const LINKS: [number, number][] = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [4, 7], [1, 8]];

/** The road of stars: a night caravan led by one lantern. */
export class Jidka extends Land {
  private child!: Rig; private train!: Rig[]; private goal = 0;
  private lantern!: Phaser.GameObjects.Image; private halo!: Phaser.GameObjects.Image; private pool!: Phaser.GameObjects.Image;
  private ropes!: Phaser.GameObjects.Graphics; private lines!: Phaser.GameObjects.Graphics;
  private lit!: Set<number>; private stars!: Phaser.GameObjects.Image[]; private drawn!: Map<string, number>;
  private twinkle!: { i: Phaser.GameObjects.Image; p: number }[];
  constructor() { super('jidka', 'Jidka Xiddigaha'); }

  protected build(): void {
    this.shade = 0.45; const n = this.palette.night;
    this.prop('moon', this.view.w - 175, 300, 0, 1.25, 1);
    this.twinkle = Array.from({ length: 34 }, (_, i) => ({ i: this.add.image(Math.random() * this.view.w, Math.random() * 330, 'common', 'star').setScale(0.12 + Math.random() * 0.2).setScrollFactor(0).setDepth(2).setBlendMode(Phaser.BlendModes.ADD), p: i * 1.7 }));
    this.lit = new Set(); this.drawn = new Map();
    this.lines = this.add.graphics().setScrollFactor(0).setDepth(3);
    const [ox, oy] = [Math.max(430, this.view.w / 2 - 295), 60];
    this.stars = STARS.map(([x, y], i) => {
      const s = this.add.image(ox + x, oy + y, 'common', 'star').setScale(0.42).setScrollFactor(0).setDepth(4);
      // The visible star is small; the touch area is a full 56 dp or more.
      const hit = this.add.zone(ox + x, oy + y, 124, 124).setScrollFactor(0).setDepth(DEPTH.ui - 50).setInteractive();
      hit.on('pointerdown', () => this.light(i));
      return s;
    });
    this.ropes = this.add.graphics().setDepth(DEPTH.actors + 650);
    this.pool = this.glow(0, 0, 330, 0xffb861, 0.34).setDepth(DEPTH.actors - 1);
    this.train = [this.actor('nirig', 1020, 676, 0.78).tint(n.near), this.actor('geel', 740, 664, 1.02).tint(n.mid), this.actor('geel', 375, 660, 0.98).tint(n.far)];
    this.child = this.actor('child', 1220, 688, 0.88).tint(n.near);
    this.cycle(this.child); this.cycle(this.train[0]!, sound.bell);
    for (const g of this.train.slice(1)) g.tappable(() => { sound.bell(); g.play('happy', 1200); });
    this.lantern = this.add.image(0, 0, 'jidka_props', 'lantern').setOrigin(0.5, 0.06).setScale(0.42).setDepth(DEPTH.actors + 695);
    this.halo = this.glow(0, 0, 230, 0xffc877, 0.6).setDepth(DEPTH.front - 20);
    this.goal = 1500; this.look = 1100;
    this.particles('dot', { x: { min: 0, max: 2560 }, y: { min: 500, max: 690 }, speedX: { min: -14, max: 14 }, speedY: { min: -12, max: 8 }, scale: { min: 0.12, max: 0.22 }, alpha: { onEmit: () => 0, onUpdate: (_p, _k, t) => Math.max(0, Math.sin(t * Math.PI * 5)) * 0.9 }, lifespan: 6000, frequency: 260, tint: 0xf2ff9a, blendMode: 'ADD' }, DEPTH.front);
    for (const [x, s] of [[260, 1], [1040, 0.85], [2000, 1.05], [2800, 0.95]] as const) this.prop('fg_night', x, 768, 1.35, s, DEPTH.front + 10);
    this.time.addEvent({ delay: 6500, loop: true, callback: () => this.shoot() });
  }
  private shoot(): void {
    const x = 200 + Math.random() * this.view.w * 0.6; const s = this.add.image(x, 60 + Math.random() * 80, 'common', 'dot').setScale(3.4, 0.12).setRotation(0.35).setScrollFactor(0).setDepth(2).setAlpha(0);
    this.tweens.add({ targets: s, x: x + 420, y: s.y + 154, duration: 700, onUpdate: (tw) => s.setAlpha(Math.sin(tw.progress * Math.PI)), onComplete: () => s.destroy() });
  }
  private light(i: number): void {
    sound.star(i); const s = this.stars[i]!; this.lit.add(i);
    this.tweens.add({ targets: s, scale: { from: 1.5, to: 0.85 }, duration: 420, ease: 'Back.out' });
    if (this.lit.size === STARS.length) { sound.wonder(); this.child.play('happy', 2600); this.train[0]!.play('happy', 2600); }
  }
  protected tapWorld(x: number, y: number): void {
    if (y < 400) { sound.tap(); return; }
    sound.sand(); this.goal = this.clampX(x, 160);
  }
  protected tick(dt: number): void {
    const t = this.clock;
    if (this.child.mood !== 'happy' && !this.walk(this.child, this.goal, 120, dt)) this.look = this.child.x - this.child.facing * 170;
    let lead = this.child as Rig;
    this.train.forEach((r, i) => {
      const gap = [205, 285, 370][i]!; const to = lead.x - this.child.facing * gap;
      if (r.mood !== 'happy') { if (Math.abs(to - r.x) > (r.mood === 'walk' ? 4 : 40)) this.walk(r, to, 132, dt); else if (r.mood === 'walk') { r.play('idle'); r.face(this.child.facing); } }
      lead = r;
    });
    const hand = this.child.point('armF', 128, 192); const swing = Math.sin(t * 2.4) * 0.12;
    const flick = 1 + Math.sin(t * 11) * 0.03 + Math.sin(t * 17) * 0.02;
    this.lantern.setPosition(hand.x, hand.y).setRotation(swing); this.halo.setPosition(hand.x, hand.y + 22).setScale(1.2 * flick); this.pool.setPosition(hand.x, 690).setScale(2.5 * flick, 0.6);
    // Halters: each animal follows the one in front on a loose rope.
    this.ropes.clear().lineStyle(3, 0x4a3550, 1); let from = this.child.point('armN', 82, 190);
    for (const r of this.train) {
      const nose = r.id === 'nirig' ? r.point('collar', 236, 146) : r.point('head', 334, 104);
      new Phaser.Curves.QuadraticBezier(new Phaser.Math.Vector2(from.x, from.y), new Phaser.Math.Vector2((from.x + nose.x) / 2, Math.max(from.y, nose.y) + 34), new Phaser.Math.Vector2(nose.x, nose.y)).draw(this.ropes, 14);
      from = r.id === 'nirig' ? r.point('body', 60, 165) : r.point('body', 62, 200);
    }
    for (const w of this.twinkle) w.i.setAlpha(0.35 + 0.6 * Math.abs(Math.sin(t * 0.9 + w.p)));
    this.stars.forEach((s, i) => s.setAlpha(this.lit.has(i) ? 1 : 0.55 + 0.45 * Math.sin(t * 2.2 + i)));
    this.lines.clear(); const whole = this.lit.size === STARS.length;
    for (const [a, b] of LINKS) {
      if (!this.lit.has(a) || !this.lit.has(b)) continue;
      const k = `${a}-${b}`; const p = Math.min(1, (this.drawn.get(k) ?? 0) + dt * 2.5); this.drawn.set(k, p);
      const [s, e] = [this.stars[a]!, this.stars[b]!];
      this.lines.lineStyle(whole ? 7 : 4, 0xffe9b0, whole ? 0.75 + 0.2 * Math.sin(t * 3) : 0.7).lineBetween(s.x, s.y, s.x + (e.x - s.x) * p, s.y + (e.y - s.y) * p);
    }
  }
}
