import Phaser from 'phaser';
import { app } from '../app';
import { sound } from '../audio';
import { today } from '../learn/memory';
import { finished, stage } from '../play/companion';
import { tick } from '../play/time';
import { Rig } from '../rig/Rig';
import { PLAYFUL, type Mood } from '../rig/poses';
import { color, css, font, motion, size } from '../style/tokens';
import { H, maxScroll, WORLD, type View } from '../view';

interface LayerFile { width: number; layers: { key: string; factor: number; x: number; y: number; scale: number }[] }
export const DEPTH = { back: 0, ground: 100, actors: 1000, front: 5000, ui: 9000 } as const;

/** Shared parts of every land: painted layers, camera, tap feedback and the picture buttons. */
export abstract class Land extends Phaser.Scene {
  protected view!: View;
  protected layer!: Record<string, Phaser.GameObjects.Image | Phaser.GameObjects.Rope>;
  protected rigs!: Rig[];
  protected clock!: number;
  protected look!: number;
  protected shade?: number;
  protected titleY = 212;

  /** `id` names the pictures; several scenes can share them. */
  protected constructor(protected readonly id: string, private readonly title: string, private readonly hazeLayer?: string, key = id) { super(key); }

  preload(): void {
    // The list of layers is read first, and it then queues the pictures it names.
    this.load.json(this.id, `art/${this.id}.json`);
    this.load.atlas(`${this.id}_props`, `art/${this.id}_props.webp`, `art/${this.id}_props.json`);
    const queue = (file: LayerFile) => file.layers.forEach((l) => this.load.image(l.key, `art/${l.key}.webp`));
    if (this.cache.json.exists(this.id)) queue(this.cache.json.get(this.id) as LayerFile);
    else this.load.once(`filecomplete-json-${this.id}`, (_k: string, _t: string, file: LayerFile) => queue(file));
  }

  create(): void {
    this.view = this.registry.get('view') as View;
    this.rigs = []; this.layer = {}; this.clock = 0; this.look = 0;
    this.cameras.main.setOrigin(0, 0).setZoom(this.view.res);
    const file = this.cache.json.get(this.id) as LayerFile;
    file.layers.forEach((l, i) => {
      const depth = l.factor >= 1 ? DEPTH.ground : DEPTH.back + i * 10;
      const name = l.key.slice(this.id.length + 1);
      if (name === this.hazeLayer && this.game.renderer.type === Phaser.WEBGL) {
        const tex = this.textures.get(l.key).getSourceImage(); const n = 160;
        const pts = Array.from({ length: n }, (_, k) => new Phaser.Math.Vector2((tex.width * k) / (n - 1), 0));
        this.layer[name] = this.add.rope(l.x, l.y + (tex.height * l.scale) / 2, l.key, undefined, pts, true).setScale(l.scale).setScrollFactor(l.factor, 0).setDepth(depth);
      } else this.layer[name] = this.add.image(l.x, l.y, l.key).setOrigin(0).setScale(l.scale).setScrollFactor(l.factor, 0).setDepth(depth);
    });
    // Overlap the bottom edge a little, so moving water and rounding never leave a gap.
    for (const l of file.layers) if (l.factor >= 1) this.layer[l.key.slice(this.id.length + 1)]!.scaleY *= 1.08;
    // For children who see little: the land behind the characters turns pale, so they stand out.
    if (app.store.data.settings.contrast) this.add.rectangle(0, 0, this.view.w, H, color.cream, 0.55).setOrigin(0).setScrollFactor(0).setDepth(DEPTH.ground + 1);
    this.build();
    this.cameras.main.scrollX = Phaser.Math.Clamp(this.look - this.view.w / 2, 0, maxScroll(this.view));
    this.buttons();
    this.showTitle();
    this.input.on('pointerdown', (p: Phaser.Input.Pointer, over: unknown[]) => {
      this.ripple(p.x / this.view.res, p.y / this.view.res);
      if (over.length === 0) this.tapWorld(p.x / this.view.res + this.cameras.main.scrollX, p.y / this.view.res, p.x / this.view.res);
    });
    this.cameras.main.fadeIn(350, 30, 43, 99);
    this.game.events.emit('booted');
  }

  protected abstract build(): void;
  protected abstract tick(dt: number): void;
  protected abstract tapWorld(worldX: number, y: number, screenX: number): void;

  override update(_t: number, ms: number): void {
    const dt = Math.min(0.05, ms / 1000);
    this.clock += dt; tick(app.store.child, Math.min(1, ms / 1000), today());
    this.tick(dt);
    for (const r of this.rigs) r.step(dt);
    const cam = this.cameras.main;
    const target = Phaser.Math.Clamp(this.look - this.view.w / 2, 0, maxScroll(this.view));
    cam.scrollX += (target - cam.scrollX) * (1 - Math.exp(-dt * 2.6));
    const haze = this.hazeLayer ? this.layer[this.hazeLayer] : undefined;
    if (haze instanceof Phaser.GameObjects.Rope) {
      haze.points.forEach((p, i) => { p.y = Math.sin(this.clock * 3.1 + i * 1.9) * 1.1 + Math.sin(this.clock * 5.3 + i * 0.7) * 0.9; });
      haze.setDirty();
    }
  }

  protected prop(frame: string, x: number, y: number, factor = 1, scale = 1, depth: number = DEPTH.actors + y): Phaser.GameObjects.Image {
    return this.add.image(x, y, `${this.id}_props`, frame).setOrigin(0.5, 1).setScale(scale / 1.5).setScrollFactor(factor, 0).setDepth(depth);
  }
  protected actor(id: string, x: number, y: number, scale: number): Rig {
    const shadow = this.add.image(x, y, 'common', 'shadow').setAlpha(this.shade ?? 0.3).setDepth(DEPTH.actors + y - 1);
    const r = new Rig(this, id, x, y, scale).setDepth(DEPTH.actors + y);
    shadow.setScale((r.width / 250) * scale * 0.62, scale * 0.5);
    r.on('moved', () => shadow.setPosition(r.x, r.y)); r.once('destroy', () => shadow.destroy()); r.setData('shadow', shadow);
    if (id === 'nirig') r.grow(stage(finished(app.store.child)));
    this.rigs.push(r);
    return r;
  }
  /** Tapping a character shows its next animation. */
  protected cycle(r: Rig, voice: () => void = sound.tap): void {
    r.tappable(() => { voice(); r.play(this.nextMood(r.mood), 2600); });
  }
  private nextMood(m: Mood): Mood { return PLAYFUL[(PLAYFUL.indexOf(m) + 1) % PLAYFUL.length]!; }

  /** Walk toward x at `speed`; true once there. */
  protected walk(r: Rig, x: number, speed: number, dt: number): boolean {
    const d = x - r.x;
    if (Math.abs(d) < 4) { if (r.mood === 'walk') r.play('idle'); return true; }
    if (r.mood !== 'walk') r.play('walk');
    r.face(d); r.x += Math.sign(d) * Math.min(Math.abs(d), speed * dt); r.emit('moved');
    return false;
  }
  protected glow(x: number, y: number, r: number, tint: number, alpha: number, factor = 1): Phaser.GameObjects.Image {
    return this.add.image(x, y, 'common', 'glow').setScale(r / 192).setTint(tint).setAlpha(alpha).setBlendMode(Phaser.BlendModes.ADD).setScrollFactor(factor, 0);
  }
  protected ripple(x: number, y: number): void {
    const ring = this.add.image(x, y, 'common', 'ring').setScrollFactor(0).setDepth(DEPTH.ui + 10).setScale(0.25);
    this.tweens.add({ targets: ring, scale: 0.95, alpha: 0, duration: 380, ease: 'Quad.out', onComplete: () => ring.destroy() });
  }

  /** Buttons that stay on screen. A land opened by itself only leads back to the camp. */
  protected buttons(): void { this.button(this.edgeLeft() + size.button / 2, size.edge + size.button / 2, 'ico_reerka', () => this.scene.start('reerka')); }
  protected edgeLeft(): number { return (this.registry.get('insets') as { left: number }).left + size.edge; }
  protected edgeRight(): number { return this.view.w - (this.registry.get('insets') as { right: number }).right - size.edge; }
  /** A round picture button, at a place on the screen. */
  protected button(x: number, y: number, icon: string, fn: () => void, big = 1): Phaser.GameObjects.Container {
    const bg = this.add.image(0, 0, 'common', 'bead_btn').setScale((size.button * big) / 186); const pic = this.add.image(0, -1, 'common', icon).setScale(0.44 * big);
    const b = this.add.container(x, y, [bg, pic]).setScrollFactor(0).setDepth(DEPTH.ui).setSize(size.button * big, size.button * big).setInteractive();
    let busy = false;
    b.on('pointerdown', (_p: unknown, _x: number, _y: number, e: Phaser.Types.Input.EventData) => {
      e.stopPropagation(); this.ripple(b.x, b.y); sound.tap(); if (busy) return; busy = true;
      this.tweens.add({ targets: [bg, pic], scale: '*=0.88', duration: motion.press, yoyo: true, onComplete: () => { busy = false; fn(); } });
    });
    // Input ignores the container's scroll factor for its children, so they follow it explicitly.
    bg.setScrollFactor(0); pic.setScrollFactor(0);
    return b;
  }
  private showTitle(): void {
    if (!this.title) return;
    const t = this.add.text(this.view.w / 2, this.titleY + 20, this.title, { fontFamily: font.title, fontStyle: '800', fontSize: '92px', color: css.cream, stroke: css.ink, strokeThickness: 14, padding: { x: 20, y: 16 } })
      .setOrigin(0.5).setResolution(this.view.res).setScrollFactor(0).setDepth(DEPTH.ui - 1).setAlpha(0);
    this.tweens.chain({ targets: t, tweens: [{ alpha: 1, y: this.titleY, duration: motion.titleIn, ease: 'Back.out' }, { alpha: 0, delay: motion.titleHold, duration: motion.titleIn }] });
  }
  protected clampX(x: number, m = 90): number { return Phaser.Math.Clamp(x, m, WORLD - m); }
  protected particles(frame: string, cfg: Phaser.Types.GameObjects.Particles.ParticleEmitterConfig, depth: number, factor = 1): Phaser.GameObjects.Particles.ParticleEmitter {
    return this.add.particles(0, 0, 'common', { frame, ...cfg }).setDepth(depth).setScrollFactor(factor, 0);
  }
  protected readonly bottom = H;
  protected readonly palette = color;
}
