import Phaser from 'phaser';
import { motion } from '../style/tokens';
import { posers, type Mood, type Poser } from './poses';

interface FrameRef { frame: string; x: number; y: number }
interface PartDef { name: string; parent: string | null; pivot: [number, number]; frames: Record<string, FrameRef> }
interface RigDef { feet: [number, number]; size: [number, number]; parts: PartDef[] }
export interface RigFile { scale: number; rigs: Record<string, RigDef> }
interface Joint { a: number; x: number; y: number; s: number }
interface World { x: number; y: number; a: number; s: number }

/** A character made of parts that turn around their pivots. Position is where the feet touch the ground. */
export class Rig extends Phaser.GameObjects.Container {
  mood: Mood = 'idle';
  private clock = Math.random() * 3;
  private readonly def: RigDef;
  private readonly poser: Poser;
  private readonly unit: number;
  private readonly sprites = new Map<string, Phaser.GameObjects.Image>();
  private readonly joints = new Map<string, Joint>();
  private readonly world = new Map<string, World>();
  private readonly order: PartDef[];
  private timer?: Phaser.Time.TimerEvent;
  /** Drawings chosen by hand: what the nirig wears at each stage. Without a choice, only 'default' is drawn. */
  private readonly worn = new Map<string, string>();
  /** Lasting proportions on top of the movements. */
  private readonly build = new Map<string, number>();

  constructor(scene: Phaser.Scene, readonly id: string, x: number, y: number, scale = 1) {
    super(scene, x, y);
    const file = scene.cache.json.get('rigs') as RigFile;
    const def = file.rigs[id];
    const poser = posers[id];
    if (!def || !poser) throw new Error(`No rig called ${id}`);
    this.def = def;
    this.poser = poser;
    this.unit = 1 / file.scale;
    for (const p of def.parts) {
      const img = scene.add.image(0, 0, 'actors', Object.values(p.frames)[0]!.frame);
      this.sprites.set(p.name, img);
      this.add(img);
    }
    this.order = parentsFirst(def.parts);
    this.setScale(scale);
    this.setSize(def.size[0], def.size[1]);
    scene.add.existing(this);
    this.step(0, true);
  }

  /** The nirig at one of its 5 stages: a big head and a small body at first, then longer legs, beads and a blanket. */
  grow(stage: number): this {
    const i = Math.min(5, Math.max(1, stage)) - 1; this.build.set('root', [0.9, 0.97, 1.03, 1.09, 1.15][i]!).set('head', [1.16, 1.08, 1, 0.96, 0.93][i]!);
    if (i > 0) this.worn.set('collar', 'beads'); const cloth = ['', '', 'first', 'big', 'grown'][i]!; if (cloth) this.worn.set('cloth', cloth);
    this.step(0, true); return this;
  }
  /** Change animation; with `ms`, go back to idle afterwards. */
  play(mood: Mood, ms?: number): this {
    if (mood !== this.mood) { this.mood = mood; if (mood !== 'walk') this.clock = 0; }
    this.timer?.remove();
    if (ms) this.timer = this.scene.time.delayedCall(ms, () => this.play('idle'));
    return this;
  }
  face(dir: number): this { this.scaleX = Math.abs(this.scaleX) * (dir < 0 ? -1 : 1); return this; }
  get facing(): number { return this.scaleX < 0 ? -1 : 1; }
  tint(c: number): this { this.sprites.forEach((s) => s.setTint(c)); return this; }

  /** Makes the whole body tappable, with a generous margin for small fingers. */
  tappable(fn: () => void): this {
    const [w, h] = this.def.size; const [fx, fy] = this.def.feet; const m = 10;
    // Containers place their hit area from the top left of their size box.
    this.setInteractive(new Phaser.Geom.Rectangle(-fx - m + w / 2, -fy - m + h / 2, w + m * 2, h + m * 2), Phaser.Geom.Rectangle.Contains);
    this.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, e: Phaser.Types.Input.EventData) => { e.stopPropagation(); fn(); });
    return this;
  }

  /** Where a point of the drawing is now, in the scene. Used to hold a lantern or attach a halter. */
  point(part: string, x: number, y: number): { x: number; y: number } {
    const w = this.world.get(part); const d = this.def.parts.find((p) => p.name === part);
    if (!w || !d) throw new Error(`${this.id} has no part ${part}`);
    const dx = (x - d.pivot[0]) * w.s, dy = (y - d.pivot[1]) * w.s;
    return { x: this.x + (w.x + dx * Math.cos(w.a) - dy * Math.sin(w.a)) * this.scaleX, y: this.y + (w.y + dx * Math.sin(w.a) + dy * Math.cos(w.a)) * this.scaleY };
  }

  step(dt: number, snap = false): void {
    this.clock += dt;
    const pose = this.poser(this.mood, this.clock);
    const k = snap ? 1 : 1 - Math.exp(-dt / motion.mood);
    const ease = (name: string): Joint => {
      const j = this.joints.get(name) ?? { a: 0, x: 0, y: 0, s: 1 }; const b = pose.bones[name] ?? {}; const size = this.build.get(name) ?? 1;
      j.a += ((b.a ?? 0) - j.a) * k; j.x += ((b.x ?? 0) - j.x) * k; j.y += ((b.y ?? 0) - j.y) * k; j.s += ((b.s ?? 1) * size - j.s) * k;
      this.joints.set(name, j);
      return j;
    };
    const root = ease('root'); const [fx, fy] = this.def.feet;
    for (const p of this.order) {
      const up = p.parent && p.parent !== 'root' ? this.def.parts.find((q) => q.name === p.parent) : undefined;
      const base: World = up ? this.world.get(up.name)! : { x: root.x, y: root.y, a: root.a, s: root.s };
      const [px, py] = up ? up.pivot : [fx, fy];
      const j = ease(p.name);
      const ox = (p.pivot[0] - px + j.x) * base.s, oy = (p.pivot[1] - py + j.y) * base.s;
      const w = { x: base.x + ox * Math.cos(base.a) - oy * Math.sin(base.a), y: base.y + ox * Math.sin(base.a) + oy * Math.cos(base.a), a: base.a + j.a, s: base.s * j.s };
      this.world.set(p.name, w);
      const img = this.sprites.get(p.name)!;
      const choice = this.worn.get(p.name) ?? 'default'; const face = p.name === 'eyes' ? pose.eyes : p.name === 'mouth' ? pose.mouth : undefined;
      const f = p.frames[face ?? choice] ?? (face ? Object.values(p.frames)[0]! : undefined); img.setVisible(!!f); if (!f) continue;
      if (snap || img.frame.name !== f.frame) { img.setFrame(f.frame); img.setOrigin((p.pivot[0] - f.x) / (img.frame.width * this.unit), (p.pivot[1] - f.y) / (img.frame.height * this.unit)); }
      img.setPosition(w.x, w.y).setRotation(w.a).setScale(w.s * this.unit);
    }
  }
}
function parentsFirst(parts: PartDef[]): PartDef[] {
  const out: PartDef[] = []; const done = new Set<string>(['root']);
  while (out.length < parts.length) {
    const before = out.length;
    for (const p of parts) if (!done.has(p.name) && (!p.parent || done.has(p.parent))) { out.push(p); done.add(p.name); }
    if (out.length === before) throw new Error('Rig has a part with a missing parent');
  }
  return out;
}
