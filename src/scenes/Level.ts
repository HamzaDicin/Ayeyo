import Phaser from 'phaser';
import { app } from '../app';
import { music, sound } from '../audio';
import levelFile from '../../content/levels.json';
import content from '../../content/phrases.json';
import { today } from '../learn/memory';
import { Session } from '../learn/session';
import { BUILT, plan, type LevelId } from '../levels/plan';
import type { Rig } from '../rig/Rig';
import type { Mood } from '../rig/poses';
import { css, font, size } from '../style/tokens';
import { CampSet } from './CampSet';
import { DEPTH } from './Land';

/** Something the child can answer with. `at` is asked again all the time, because some of them walk about. */
export interface Target { phrase: string; at: () => { x: number; y: number }; w: number; h: number; on?: () => boolean; key?: string }
interface Placed extends Target { zone: Phaser.GameObjects.Zone }
const SOMALI = new Map(content.phrases.map((p) => [p.id, p.somali]));
/** After this long without a tap she says it again. There is no other clock: nobody is hurried. */
const REPEAT_MS = 11000;
/** Used by the tests to see what is going on. */
export interface Status { phase: 'busy' | 'asking' | 'over'; phrase?: string; help: number; progress: number }

export abstract class Level extends CampSet {
  status!: Status;
  protected session!: Session;
  private targets!: Placed[]; private walks!: Map<Rig, { x: number; speed: number; done: (arrived: boolean) => void }>;
  private choose?: (t: Placed) => void; private beads!: Phaser.GameObjects.Image[]; private beadsOn!: number;
  private repeat?: Phaser.Time.TimerEvent; private hint!: Phaser.GameObjects.GameObject[]; private bubble?: Phaser.GameObjects.Container; private ear!: Phaser.GameObjects.Container; private free = false;
  protected constructor(private readonly level: LevelId) { super(level); }

  /** Get the scene ready for this phrase, for example by letting the child run before she says stop. */
  protected abstract before(phrase: string): Promise<void>;
  /** The nirig acts out a new phrase. */
  protected abstract demo(phrase: string): Promise<void>;
  protected abstract right(phrase: string, t: Target): Promise<void>;
  protected abstract wrong(t: Target, asked: string): Promise<void>;
  /** Where the child, the nirig and Ayeeyo come together at the end. */
  protected abstract gather(): Promise<void>;

  override create(): void {
    this.targets = []; this.walks = new Map(); this.hint = []; this.beads = []; this.beadsOn = 0; this.choose = undefined; this.free = false;
    this.status = { phase: 'busy', help: 0, progress: 0 };
    super.create();
    void music.play('reerka');
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => { app.speaker.stop(); this.bubble = undefined; });
    const c = app.store.child; const saved = c.place?.level === this.level ? Session.from(c.place.session) : undefined;
    this.session = saved ?? Session.start(plan(this.level, c.memory, today()));
    this.fill(true); void this.play();
  }
  protected override buttons(): void {
    this.button(this.edgeLeft() + size.button / 2, size.edge + size.button / 2, 'ico_reerka', () => this.scene.start('reerka'));
    this.ear = this.button(this.edgeRight() - size.button / 2, size.edge + size.button / 2, 'ico_ear', () => { if (this.status.phase === 'asking') void this.say(this.status.phrase!, false); });
    const x = this.view.w / 2, y = 62; const cord = this.add.graphics().setScrollFactor(0).setDepth(DEPTH.ui - 2);
    cord.lineStyle(6, 0x5b2b19, 1).beginPath().moveTo(x - 150, y - 34); for (let i = 0; i <= 20; i++) { const k = i / 10 - 1; cord.lineTo(x + k * 150, y + 6 - k * k * 40); } cord.strokePath();
    this.beads = [-1, 0, 1].map((k) => this.add.image(x + k * 78, y + (k ? -6 : 8), 'common', 'bead_empty').setScale(0.72).setScrollFactor(0).setDepth(DEPTH.ui - 1));
  }

  // ---------- The flow of a level ----------
  private async play(): Promise<void> {
    await this.wait(650);
    while (this.session.current) await this.ask();
    await this.finish();
  }
  private async ask(): Promise<void> {
    const step = this.session.current!; const phrase = step.phrase;
    this.status = { phase: 'busy', phrase, help: 0, progress: this.session.progress };
    await this.before(phrase);
    if (step.intro) { await this.demo(phrase); await this.wait(500); await this.before(phrase); }
    // The first time, she starts to speak and the child may answer at once; nobody has to wait for the end.
    this.status.phase = 'asking'; void this.say(phrase, false);
    for (;;) {
      const t = await this.pick();
      this.status.phase = 'busy'; app.speaker.stop(); this.quiet();
      const a = this.session.answer(t.phrase);
      if (a.right) {
        if (a.counts) app.store.answered(phrase, a.firstTry);
        // Saved before the celebration, so closing the app now loses nothing.
        app.store.child.place = this.session.current ? { level: this.level, session: this.session.toJSON() } : undefined;
        void app.store.save();
        this.clearHints(); sound.yes(); this.sparkle(t);
        await this.right(phrase, t); this.fill(); await this.wait(350);
        return;
      }
      sound.hmm();
      await this.wrong(t, phrase); await this.help(phrase);
      this.status.phase = 'asking'; void this.say(phrase, true);
    }
  }
  /** Mistake 1: she repeats it slowly. 2: the nirig goes and looks at the answer. 3: the answer glows. */
  private async help(phrase: string): Promise<void> {
    const level = this.session.help; this.status.help = level; if (level < 2) return;
    const t = this.targets.find((q) => q.phrase === phrase && (q.on?.() ?? true)); if (!t) return;
    const at = t.at(); const side = at.x > this.nirig.x ? -1 : 1;
    await this.go(this.nirig, at.x + side * (t.w / 2 + 120), 330); this.nirig.face(-side).play('call'); sound.bell();
    if (level < 3) return;
    this.clearHints();
    const glow = this.glow(at.x, at.y, Math.max(t.w, t.h) * 0.85, 0xffe08a, 0.95).setDepth(DEPTH.front - 20); const ring = this.add.image(at.x, at.y, 'common', 'ring').setTint(0xffe08a).setDepth(DEPTH.front - 19);
    this.tweens.add({ targets: glow, alpha: 0.45, duration: 520, yoyo: true, repeat: -1 }); this.tweens.add({ targets: ring, scale: { from: t.w / 200, to: t.w / 90 }, alpha: { from: 1, to: 0 }, duration: 1100, repeat: -1 });
    this.hint = [glow, ring];
  }
  private clearHints(): void { this.hint.forEach((h) => { this.tweens.killTweensOf(h); h.destroy(); }); this.hint = []; }

  private async finish(): Promise<void> {
    this.status = { phase: 'busy', help: 0, progress: 1 };
    const c = app.store.child; const l = levelFile.levels.find((q) => q.id === this.level)!; const first = !c.levels[this.level]?.done;
    c.levels[this.level] = { done: (c.levels[this.level]?.done ?? 0) + 1 }; c.beads += first ? l.beads : 1; c.place = undefined; void app.store.save();
    await this.gather();
    // The beads fly from the cord to Ayeeyo's necklace, and she says thank you.
    const n = this.ayeeyo.point('necklace', 134, 178); const s = this.cameras.main.scrollX;
    this.beads.forEach((b, i) => { const f = this.add.image(b.x + s, b.y, 'common', 'bead').setScale(0.72).setDepth(DEPTH.front); b.setTexture('common', 'bead_empty'); this.tweens.add({ targets: f, x: n.x, y: n.y, scale: 0.3, delay: i * 260, duration: 750, ease: 'Sine.inOut', onComplete: () => { sound.bead(); f.destroy(); } }); });
    await this.wait(1500); await this.say('mahadsanid', false, true);
    for (const r of [this.ayeeyo, this.child, this.nirig]) r.play('happy'); sound.wonder();
    this.particles('star', { x: { min: n.x - 340, max: n.x + 420 }, y: { min: 120, max: 420 }, speedY: { min: 30, max: 90 }, scale: { start: 0.5, end: 0 }, lifespan: 1600, frequency: 70, duration: 2600 }, DEPTH.front);
    await this.wait(1300); this.status.phase = 'over';
    const next = BUILT[BUILT.indexOf(this.level) + 1]; const x = this.view.w / 2;
    this.button(next ? x - 100 : x - 80, 330, 'ico_again', () => this.scene.restart());
    const go = this.button(next ? x + 70 : x + 80, 330, next ? 'ico_play' : 'ico_reerka', () => this.scene.start(next ?? 'reerka'), 1.35);
    this.tweens.add({ targets: go, y: 338, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  }

  // ---------- Speaking ----------
  /** While nobody has recorded a phrase, a hum plays and the words are written above her. A real voice needs no words. */
  protected async say(phrase: string, slow: boolean, alone = false): Promise<void> {
    this.quiet(); this.repeat?.remove();
    if (app.speaker.source(phrase) === 'placeholder') this.caption(SOMALI.get(phrase) ?? phrase);
    if (this.ayeeyo.mood !== 'walk') this.ayeeyo.play('talk');
    this.tweens.add({ targets: this.ear, scale: 1.1, duration: 160, yoyo: true, repeat: 1 });
    await app.speaker.say(phrase, slow, (ms) => this.wait(ms));
    if (this.ayeeyo.mood === 'talk') this.ayeeyo.play('idle');
    if (alone) { await this.wait(200); this.quiet(); }
    else if (this.status.phase === 'asking' && this.status.phrase === phrase) { this.repeat?.remove(); this.repeat = this.time.delayedCall(REPEAT_MS, () => { if (this.status.phase === 'asking') void this.say(phrase, false); }); }
  }
  private quiet(): void { this.repeat?.remove(); this.bubble?.destroy(); this.bubble = undefined; }
  /** The shape of the bubble, painted once per width. Phaser's own round corners turn ragged on phones. */
  private paper(w: number, h: number): string {
    const k = this.view.res; const key = `bubble_${Math.round(w)}_${k}`; if (this.textures.exists(key)) return key;
    const t = this.textures.createCanvas(key, Math.ceil((w + 8) * k), Math.ceil((h + 68) * k))!; const c = t.getContext(); c.scale(k, k); c.translate((w + 8) / 2, (h + 68) / 2);
    const shape = (dy: number, tail: boolean) => { const x = w / 2, y = h / 2, r = 40; c.beginPath(); c.moveTo(-x + r, -y + dy); for (const [ax, ay, bx, by] of [[x, -y, x, y], [x, y, -x, y], [-x, y, -x, -y], [-x, -y, x, -y]] as const) c.arcTo(ax, ay + dy, bx, by + dy, r); c.closePath(); c.fill(); if (tail) { c.beginPath(); c.moveTo(-26, y - 4 + dy); c.lineTo(14, y - 4 + dy); c.lineTo(-14, y + 26 + dy); c.closePath(); c.fill(); } };
    c.fillStyle = 'rgba(58,31,51,0.25)'; shape(6, false); c.fillStyle = css.cream; shape(0, true); t.refresh(); return key;
  }
  private caption(text: string): void {
    const t = this.add.text(20, 0, text, { fontFamily: font.body, fontStyle: '700', fontSize: '42px', color: css.ink, padding: { x: 4, y: 6 } }).setOrigin(0.5).setResolution(this.view.res); const w = t.width + 120, h = 84;
    const g = this.add.image(0, 0, this.paper(w, h)).setScale(1 / this.view.res);
    const icon = this.add.image(-w / 2 + 46, 0, 'common', 'ico_novoice').setScale(0.34);
    const s = this.cameras.main.scrollX; const x = Phaser.Math.Clamp(this.ayeeyo.x + 20, s + w / 2 + 16, s + this.view.w - w / 2 - 16);
    this.bubble = this.add.container(x, 262, [g, icon, t]).setDepth(DEPTH.ui - 3).setScale(0.8); this.tweens.add({ targets: this.bubble, scale: 1, duration: 160, ease: 'Back.out' });
  }

  // ---------- Answering ----------
  protected target(t: Target): Placed {
    const zone = this.add.zone(0, 0, Math.max(size.minTouch, t.w), Math.max(size.minTouch, t.h)).setInteractive(); const p: Placed = { ...t, zone };
    zone.on('pointerdown', (q: Phaser.Input.Pointer, _x: number, _y: number, e: Phaser.Types.Input.EventData) => {
      const hit = this.under(q.x / this.view.res, q.y / this.view.res); if (!hit) return; e.stopPropagation();
      const at = hit.at(); this.ripple(at.x - this.cameras.main.scrollX, at.y);
      if (this.choose) { sound.tap(); this.choose(hit); } else this.poke(hit);
    });
    this.targets.push(p); this.place(p); return p;
  }
  /** The target whose middle is closest to the finger, where several overlap. Phaser cannot tell, because these areas are not drawn. */
  under(x: number, y: number): Placed | undefined {
    const wx = x + this.cameras.main.scrollX; let best: Placed | undefined, near = 0.5;
    for (const t of this.targets) { if (!(t.on?.() ?? true)) continue; const at = t.at(); const d = Math.max(Math.abs(wx - at.x) / t.zone.width, Math.abs(y - at.y) / t.zone.height); if (d <= near) { near = d; best = t; } }
    return best;
  }
  protected drop(p: Target): void { const i = this.targets.findIndex((q) => q === p); if (i >= 0) { this.targets[i]!.zone.destroy(); this.targets.splice(i, 1); } }
  /** A tap while she is not asking anything still gets a small answer. */
  protected poke(_t: Target): void { sound.tap(); }
  private place(p: Placed): void { const on = p.on?.() ?? true; const at = p.at(); p.zone.setPosition(at.x, at.y); if (p.zone.input) p.zone.input.enabled = on; }
  private pick(): Promise<Placed> { this.targets.forEach((t) => this.place(t)); return new Promise((ok) => { this.choose = (t) => { this.choose = undefined; ok(t); }; }); }
  /** Lets the child tap these without a right or wrong, until each one was tapped once. */
  protected async all(list: Placed[], fn: (t: Placed) => Promise<void>): Promise<void> {
    const left = new Set(list); this.free = true;
    while (left.size) { const t = await new Promise<Placed>((ok) => { this.choose = (q) => { if (left.has(q)) { this.choose = undefined; ok(q); } else this.poke(q); }; }); left.delete(t); await fn(t); }
    this.free = false;
  }
  get waitingFor(): readonly Placed[] { return this.choose ? this.targets.filter((t) => t.on?.() ?? true) : []; }
  get isFree(): boolean { return this.free; }

  // ---------- Moving ----------
  protected wait(ms: number): Promise<void> { return new Promise((ok) => { this.time.delayedCall(ms, () => ok()); }); }
  /** Walk there. A new order replaces the old one, which then resolves to false. */
  protected go(r: Rig, x: number, speed = 230): Promise<boolean> { this.halt(r); return new Promise((done) => { this.walks.set(r, { x, speed, done }); }); }
  protected halt(r: Rig): void { const w = this.walks.get(r); this.walks.delete(r); w?.done(false); if (r.mood === 'walk') r.play('idle'); }
  protected async show(r: Rig, mood: Mood, ms: number): Promise<void> { r.play(mood); await this.wait(ms); if (r.mood === mood) r.play('idle'); }
  protected override tick(dt: number): void {
    this.flicker();
    for (const [r, w] of [...this.walks]) if (this.walks.get(r) === w && this.walk(r, w.x, w.speed, dt)) { this.walks.delete(r); w.done(true); }
    for (const t of this.targets) this.place(t);
  }
  protected tapWorld(x: number, y: number): void { sound.sand(); this.dust(x, Math.max(600, y)); }

  // ---------- Rewards ----------
  private fill(silent = false): void {
    const on = Math.floor(this.session.progress * 3 + 0.001);
    for (; this.beadsOn < on; this.beadsOn++) { const b = this.beads[this.beadsOn]!; b.setTexture('common', 'bead'); if (!silent) { sound.bead(); this.tweens.add({ targets: b, scale: { from: 1.5, to: 0.72 }, duration: 420, ease: 'Back.out' }); } }
  }
  private sparkle(t: Target): void { const at = t.at(); for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; const s = this.add.image(at.x, at.y, 'common', 'star').setScale(0.36).setDepth(DEPTH.front); this.tweens.add({ targets: s, x: at.x + Math.cos(a) * 95, y: at.y + Math.sin(a) * 78, scale: 0, angle: 120, duration: 620, ease: 'Quad.out', onComplete: () => s.destroy() }); } }
  /** The hidden thing of this level. */
  protected secret(o: Phaser.GameObjects.Image | Rig, x: number, y: number, react: () => void): void {
    const z = this.add.zone(x, y, size.minTouch, size.minTouch).setInteractive().setDepth(DEPTH.front);
    z.on('pointerdown', (_p: unknown, _x: number, _y: number, e: Phaser.Types.Input.EventData) => { e.stopPropagation(); this.ripple(x - this.cameras.main.scrollX, y); react(); const f = app.store.child.found; if (!f.includes(this.level)) { f.push(this.level); sound.wonder(); void app.store.save(); this.sparkle({ phrase: '', at: () => ({ x, y }), w: 1, h: 1 }); } });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => o.destroy());
  }
}
