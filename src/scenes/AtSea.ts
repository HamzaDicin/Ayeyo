import Phaser from 'phaser';
import { sound } from '../audio';
import { rockWay } from '../levels/sea';
import type { Rig } from '../rig/Rig';
import { WORLD } from '../view';
import { Errands } from './Errands';
import { DEPTH } from './Land';
import type { Target } from './Level';

type Pic = Phaser.GameObjects.Image;
interface Boat { x: number; y: number; k: number; /** The size it was drawn at; everybody aboard shrinks with it. */ size: number; hull: Pic; sail: Pic; mast?: Pic; /** How far the sail is up now, and where it is going. */ up: number; to: number; crew: Map<Rig, { dx: number; s: number }> }
const MIST = [150, 178, 186] as const;
/** The three ways of a boat, seen from behind it. */
const WAY: Record<string, { x: number; y: number; k: number }> = { bidix_u_leexo: { x: 738, y: 552, k: 1 }, toos_u_soco: { x: 1000, y: 456, k: 0.66 }, midig_u_leexo: { x: 1262, y: 552, k: 1 } };
const START = { x: 1000, y: 690, k: 0.64 };

/** What the levels at the coast share: moving water, the dhow with its crew, the harbour wall, and steering between buoys. */
export abstract class AtSea extends Errands {
  protected boat!: Boat; protected rock?: string; protected things!: Map<string, Pic>;
  private gulls!: { i: Pic; v: number; p: number }[]; private wet = 0; private marks!: Map<string, Pic>; private reef?: Pic;

  /** Water, gulls and light. `wet` is where the near water lies in front of things. */
  protected sea(wet: number): void {
    this.air(); this.wet = wet; this.things = new Map(); this.marks = new Map(); this.reef = undefined; this.rock = undefined;
    for (const k of ['sea1', 'sea2', 'sea3']) { const l = this.layer[k]!; l.setX(-70); l.scaleX *= 1.07; } if (wet) this.layer['sea3']!.setDepth(DEPTH.actors + wet);
    this.particles('star', { x: { min: 700, max: 1900 }, y: { onEmit: () => 440 + Math.random() ** 1.6 * 130 }, scale: { onEmit: () => 0.1, onUpdate: (_p, _k, t) => Math.sin(t * Math.PI) * 0.22 }, lifespan: 1200, frequency: 70, tint: 0xfffbe6, blendMode: 'ADD' }, 49, 0.5);
    this.gulls = [0, 1, 2].map((n) => ({ i: this.add.image(200 + n * 420, 170 + (n % 3) * 50, 'xeebta_props', 'gull').setScale(0.36 + (n % 2) * 0.12).setScrollFactor(0.4, 0).setDepth(45), v: 30 + n * 9, p: n * 2 }));
  }
  // ---------- The dhow ----------
  /** Seen from the side, beside the harbour wall. */
  protected moor(x: number, y = 664): void {
    const d = DEPTH.actors + this.wet; const pic = (f: string, ox: number, s: number, z: number) => this.add.image(x, y, 'xeebta_props', f).setOrigin(ox, 1).setScale(s / 1.5).setDepth(d + z);
    this.boat = { x, y, k: 1, size: 1, mast: pic('mast', 0.5, 0.84, -8), sail: pic('sail', 0.46, 0.84, -7), hull: pic('dhow_hull', 0.5, 0.94, -2), up: 0.5, to: 0.5, crew: new Map() }; this.steady();
  }
  /** Seen from behind: this is how the child steers. */
  protected helm(at = START): void {
    const pic = (f: string) => this.add.image(at.x, at.y, 'xeebta_props', f).setOrigin(0.5, 1); this.boat = { ...at, size: at.k, sail: pic('sail_back'), hull: pic('dhow_back'), up: 1, to: 1, crew: new Map() }; this.steady();
  }
  protected hoist(to: number): void { this.boat.to = to; }
  private readonly lift = (): number => (this.boat.mast ? 62 : 34 * this.boat.k);
  protected aboard(r: Rig, dx: number): void { this.halt(r); (r.getData('shadow') as Pic).setVisible(false); this.boat.crew.set(r, { dx, s: r.scaleY }); this.steady(); }
  /** A jump in an arc, onto the boat or off it. */
  private leap(r: Rig, x: number, y: number): Promise<void> { const from = { x: r.x, y: r.y }; r.face(x - r.x).play('surprised'); sound.tap(); return new Promise((ok) => { this.tweens.addCounter({ from: 0, to: 1, duration: 520, onUpdate: (t) => { const u = t.getValue() ?? 1; r.setPosition(from.x + (x - from.x) * u, from.y + (y - from.y) * u - Math.sin(u * Math.PI) * 90); }, onComplete: () => ok() }); }); }
  protected async board(r: Rig, dx: number): Promise<void> { (r.getData('shadow') as Pic).setVisible(false); this.halt(r); r.setDepth(DEPTH.actors + this.wet + 30); await this.leap(r, this.boat.x + dx, this.boat.y - this.lift()); this.aboard(r, dx); this.rockBoat(); sound.splash(); r.play('idle'); }
  protected async ashore(r: Rig, x: number, y: number): Promise<void> { if (!this.boat.crew.delete(r)) return; r.setRotation(0).setDepth(DEPTH.actors + this.wet + 30); await this.leap(r, x, y); r.setDepth(DEPTH.actors + y).play('idle').emit('moved'); (r.getData('shadow') as Pic).setVisible(true); }
  private sway = 0;
  /** The boat rocks for a moment. */
  protected rockBoat(): void { this.sway = 1; }
  private steady(): void {
    const b = this.boat; const t = this.clock ?? 0; const bob = (Math.sin(t * 1.5) * 4 + Math.sin(t * 2.3) * 2 + Math.sin(t * 14) * 9 * this.sway) * (b.mast ? 1 : 0.7); const tilt = (Math.sin(t * 1.5 + 0.9) * 0.014 + Math.sin(t * 12) * 0.05 * this.sway); const y = b.y + bob; const d = b.mast ? DEPTH.actors + this.wet : DEPTH.actors + b.y;
    b.hull.setPosition(b.x, y).setRotation(tilt); const open = 0.14 + 0.86 * b.up; const puff = 1 + Math.sin(t * 1.9) * 0.018;
    if (b.mast) { b.mast.setPosition(b.x, y - 58).setRotation(tilt); b.sail.setPosition(b.x, y - 74).setRotation(tilt).setScale((0.84 / 1.5) * puff, (0.84 / 1.5) * open); }
    else { b.hull.setScale(b.k / 1.5).setDepth(d); b.sail.setPosition(b.x, y - 54 * b.k).setRotation(tilt).setScale((b.k / 1.5) * puff, (b.k / 1.5) * open).setDepth(d - 3); }
    for (const [r, c] of b.crew) { const s = c.s * (b.k / b.size); r.setPosition(b.x + (c.dx * b.k) / b.size, y - this.lift() + c.dx * tilt).setRotation(tilt).setScale(s * r.facing, s).setDepth(d - (b.mast ? 4 : 1)); }
  }
  /** Sails somewhere, also away from us. */
  protected sail(x: number, y: number, k: number, ms: number): Promise<void> { return new Promise((ok) => { this.tweens.add({ targets: this.boat, x, y, k, duration: ms, ease: 'Sine.inOut', onComplete: () => ok() }); }); }
  protected spray(x: number, y: number, n = 12): void { sound.splash(); for (let i = 0; i < n; i++) { const d = this.add.image(x, y, 'common', 'dot').setTint(0xe6f8f6).setScale(0.28).setDepth(DEPTH.front + 2); this.tweens.add({ targets: d, x: x + (i - n / 2) * 17, y: { value: y - 60 - (i % 4) * 24, ease: 'Quad.out' }, alpha: 0, duration: 620, onComplete: () => d.destroy() }); } }

  // ---------- Steering ----------
  /** Three buoys that look alike, and rocks that can be beside any of them. */
  protected ways(on: () => boolean, phrase: (way: string) => string): void {
    for (const [way, w] of Object.entries(WAY)) {
      this.marks.set(way, this.prop('buoy_red', w.x, w.y, 1, w.k));
      this.target({ get phrase() { return phrase(way); }, key: way, at: () => ({ x: w.x, y: w.y - 76 * w.k - (way === 'toos_u_soco' ? 14 : 0) }), w: 176, h: 156 * (0.4 + w.k * 0.6), on });
    }
  }
  protected isWay(key?: string): key is string { return !!key && key in WAY; }
  /** Puts the rocks beside another way than the one she names. */
  protected placeRocks(asked: string): void {
    this.rock = rockWay(asked); const w = WAY[this.rock]!; this.reef?.destroy(); this.reef = this.prop('sea_rock', w.x + 6, w.y + 26 * w.k, 1, 0.46 * w.k, DEPTH.actors + w.y + 8);
  }
  protected showWays(on: boolean): void { this.marks.forEach((m) => m.setVisible(on)); this.reef?.setVisible(on); }
  protected async reset(): Promise<void> { const b = this.boat; if (Math.abs(b.x - START.x) < 4 && Math.abs(b.y - this.berth.y) < 4) return; await this.sail(this.berth.x, this.berth.y, this.berth.k, 700); }
  /** Where the boat waits for the next words. */
  protected berth = START;
  /** Past the buoy and on to the next three. */
  protected async steer(way: string): Promise<void> {
    const w = WAY[way]!; const side = Math.sign(w.x - START.x); for (const r of this.boat.crew.keys()) if (side) r.face(side); this.wake();
    await this.sail(w.x - side * 96, w.y + 6, 0.42 * w.k + 0.08, 1300); this.bob(way); sound.bell(); this.cheer(); await this.wait(800);
    await this.curtain(() => { Object.assign(this.boat, this.berth); this.child.play('idle').face(1); this.nirig.play('idle').face(1); }, MIST);
  }
  /** Not that way. The boat only bumps gently, everybody is surprised and laughs. */
  protected async stray(way: string, rocks: boolean): Promise<void> {
    const w = WAY[way]!; const side = Math.sign(w.x - START.x); const h = this.berth; this.wake(); await this.sail(h.x + (w.x - h.x) * 0.55, h.y + (w.y - h.y) * 0.5, h.k * 0.8, 900);
    if (rocks) { this.rockBoat(); this.spray(this.boat.x + side * 60, this.boat.y - 20); this.child.play('surprised'); this.nirig.play('surprised'); await this.wait(700); this.child.play('happy'); await this.wait(600); } else { this.child.play('thinking'); this.nirig.play('thinking'); await this.wait(1000); }
    await this.sail(h.x, h.y, h.k, 800); this.child.play('idle'); this.nirig.play('idle');
  }
  private wake(): void { for (let i = 0; i < 6; i++) this.time.delayedCall(i * 170, () => { const f = this.add.image(this.boat.x, this.boat.y - 4, 'xeebta_props', 'foam').setScale(this.boat.k * 0.8, this.boat.k * 0.5).setAlpha(0.8).setDepth(DEPTH.actors + this.boat.y - 6); this.tweens.add({ targets: f, alpha: 0, scaleX: f.scaleX * 1.6, duration: 900, onComplete: () => f.destroy() }); }); }
  protected bob(way: string): void { const m = this.marks.get(way) ?? this.things.get(way); if (!m) return; const y = m.y; this.tweens.killTweensOf(m); this.tweens.add({ targets: m, y: y - 18, angle: { from: -7, to: 7 }, duration: 190, yoyo: true, repeat: 2, ease: 'Sine.out', onComplete: () => m.setY(y).setAngle(0) }); }
  protected cheer(ms = 900): void { for (const r of [this.child, this.nirig, this.ayeeyo]) r.play('happy', ms); }
  /** On a boat the nirig cannot walk to the answer: it stretches its neck that way, and the thing there bobs. */
  protected override async lead(t: Target): Promise<void> { const at = t.at(); this.nirig.face(at.x - this.nirig.x || 1).play('call'); sound.bell(); this.bob(t.key ?? t.phrase); await this.wait(950); this.nirig.play('idle'); }

  /** The turtle shows what slowly means, and the boat follows it. */
  protected async slowly(): Promise<void> { const p = this.things.get('turtle')!; const x = p.x; for (const r of [this.child, this.nirig]) r.play('happy', 2600); sound.star(1); await new Promise<void>((ok) => { this.tweens.add({ targets: p, x: x + 90, duration: 1500, yoyo: true, hold: 120, ease: 'Sine.inOut', onYoyo: () => p.setFlipX(true), onComplete: () => { p.setX(x).setFlipX(false); ok(); } }); }); }
  protected streaks(): void { sound.wind(); for (let i = 0; i < 12; i++) { const s = this.add.image(this.cameras.main.scrollX - 80 - i * 60, 220 + (i * 71) % 380, 'common', 'dot').setTint(0xffffff).setScale(5, 0.13).setAlpha(0.8).setDepth(DEPTH.front); this.tweens.add({ targets: s, x: s.x + this.view.w + 900, duration: 1100 + (i % 4) * 120, onComplete: () => s.destroy() }); } }
  protected async flag(): Promise<void> { const p = this.things.get('pennant')!; const k = p.scaleX; this.streaks(); this.rockBoat(); await new Promise<void>((ok) => { this.tweens.add({ targets: p, scaleX: { from: k * 0.8, to: k * 1.18 }, angle: { from: -6, to: 5 }, duration: 130, yoyo: true, repeat: 6, onComplete: () => { p.setScale(k, p.scaleY).setAngle(0); ok(); } }); }); }

  protected override tapWorld(x: number, y: number): void { if (y < 440) { sound.tap(); return; } this.spray(x, Math.max(560, y), 6); }
  protected override dust(): void { /* No dust on water and wet stone. */ }
  protected override tick(dt: number): void {
    super.tick(dt); const t = this.clock; const b = this.boat; b.up += Phaser.Math.Clamp(b.to - b.up, -dt * 1.3, dt * 1.3); this.sway *= Math.exp(-dt * 2.4); this.steady();
    const base = (this.cache.json.get('xeebta') as { layers: { key: string; y: number }[] }).layers; const y0 = (k: string) => base.find((l) => l.key === `xeebta_${k}`)!.y;
    this.layer['sea1']!.setPosition(-70 + Math.sin(t * 0.4) * 14, y0('sea1') + Math.sin(t * 0.8) * 1.5); this.layer['sea2']!.setPosition(-70 + Math.sin(t * 0.55 + 1) * 24, y0('sea2') + Math.sin(t * 1.1 + 1) * 4); this.layer['sea3']!.setPosition(-70 + Math.sin(t * 0.7 + 2) * 36, y0('sea3') + Math.sin(t * 1.5) * 6);
    for (const g of this.gulls) { g.i.x = (g.i.x + g.v * dt) % (WORLD * 0.85); g.i.scaleY = Math.abs(g.i.scaleX) * (0.75 + Math.max(0, Math.sin(t * 0.7 + g.p)) * Math.sin(t * 9 + g.p) * 0.55); }
  }
}
