import Phaser from 'phaser';
import { app } from '../app';
import { sound } from '../audio';
import { goatsFor, isGoatPhrase } from '../levels/plan';
import type { Rig } from '../rig/Rig';
import { DEPTH } from './Land';
import { Level, type Target } from './Level';

const AYEEYO = 1412, MAT = 1562, HOME = 1700, AWAY = 2720;
/** The pasture, from left to right. */
const FIRST = 1840, LAST = 2180;
const PLACES = [['bush', 1830, 632, 0.9], ['cloth', 2010, 622, 0.94], ['rock', 2180, 640, 0.84]] as const;
interface Goat { id: string; r: Rig; target: Target }

/** Reerka 2. The goats hide, the child finds them, and Ayeeyo names the one she wants. */
export class LostGoats extends Level {
  private goats!: Goat[]; private places!: { img: Phaser.GameObjects.Image; x: number; target: ReturnType<LostGoats['target']>; full: boolean }[]; private strolling = false; private hidden = false; private peek = 0;
  constructor() { super('reerka_2'); }
  protected build(): void {
    this.strolling = false; this.goats = []; this.hidden = false; this.peek = 0; this.look = 1772;
    this.camp(1010);
    this.prop('mat', MAT, 718, 1, 0.85, DEPTH.actors + 600);
    this.ayeeyo = this.actor('ayeeyo', AYEEYO, 652, 0.92);
    this.nirig = this.actor('nirig', HOME + 20, 616, 0.72).face(-1);
    this.child = this.actor('child', HOME, 696, 0.92);
    this.target({ phrase: 'kaalay', at: () => ({ x: AYEEYO, y: 510 }), w: 180, h: 300 });
    this.target({ phrase: 'fadhiiso', at: () => ({ x: MAT - 10, y: 694 }), w: 190, h: 112 });
    this.target({ phrase: 'istaag', at: () => ({ x: this.child.x, y: 590 }), w: 130, h: 220 });
    this.places = PLACES.map(([f, x, y, s]) => ({ img: this.prop(f, x, y, 1, s, DEPTH.actors + y), x, full: false, target: this.target({ phrase: 'riyaha_raadi', at: () => ({ x, y: y - 80 }), w: 172, h: 180, on: () => this.hidden, key: f }) }));
    const top = this.actor('goat_white', 1730, 262, 0.42); (top.getData('shadow') as Phaser.GameObjects.Image).setVisible(false); top.setDepth(DEPTH.actors + 559);
    this.secret(top, 1730, 230, () => { sound.bleat(); top.play('happy', 1200); });
    this.plants([['fg_grass', 2690, 0.8], ['fg_aloe', 2960, 1]]);
  }
  protected override poke(t: Target): void { if (t.phrase === 'riyaha_raadi') sound.rustle(); else if (t.key) sound.bleat(); else sound.tap(); }

  // ---------- Goats ----------
  private bring(id: string, x: number): Goat {
    const r = this.actor(id, x, 0, 0.8); const g: Goat = { id, r, target: undefined as unknown as Target };
    r.setY(690); r.setDepth(DEPTH.actors + 690); r.emit('moved');
    g.target = this.target({ phrase: id === 'goat_white' ? 'rida_cad' : id === 'goat_black' ? 'rida_madow' : `not_${id}`, at: () => ({ x: r.x, y: 626 }), w: 128, h: 150, on: () => !this.hidden && this.goats.includes(g), key: id });
    this.goats.push(g); return g;
  }
  private remove(g: Goat): void { this.goats = this.goats.filter((q) => q !== g); this.drop(g.target); }
  private async leave(g: Goat, x: number, speed = 330): Promise<void> { this.remove(g); await this.go(g.r, x, speed); this.rigs.splice(this.rigs.indexOf(g.r), 1); g.r.destroy(); }
  /** Exactly these animals stand in the pasture, in a random order. */
  private async cast(ids: string[]): Promise<void> {
    const order = Phaser.Utils.Array.Shuffle([...ids]); const spare = [...this.goats]; const keep: Goat[] = [];
    for (const id of order) { const at = spare.findIndex((g) => g.id === id); keep.push(at >= 0 ? spare.splice(at, 1)[0]! : this.bring(id, AWAY - 160 + keep.length * 60)); }
    spare.forEach((g) => void this.leave(g, AWAY)); const gap = Math.min(190, (LAST - FIRST) / Math.max(1, keep.length - 1));
    await Promise.all(keep.map(async (g, i) => { await this.go(g.r, (FIRST + LAST) / 2 + (i - (keep.length - 1) / 2) * gap, 300); g.r.face(-1).play('thinking'); }));
  }
  private async hide(): Promise<void> {
    if (this.hidden) return;
    if (this.goats.length) { sound.bleat(); this.goats.forEach((g) => g.r.play('surprised')); await this.wait(450); }
    await Promise.all([...this.goats].map((g, i) => { g.r.setDepth(DEPTH.actors + 600); return this.leave(g, this.places[i % 3]!.x, 380); }));
    this.hidden = true; this.places.forEach((p) => { p.full = true; });
  }
  /** One goat comes out from behind its hiding place. */
  private async out(place: number): Promise<void> {
    const p = this.places[place]!; p.full = false; sound.rustle(); this.shake(p.img); await this.wait(260); sound.bleat(place === 1);
    const g = this.bring((['goat_white', 'goat_black', 'sheep_red'] as const)[place]!, p.x); g.r.setDepth(DEPTH.actors + 600); g.r.y = 600; g.r.face(-1);
    this.tweens.add({ targets: g.r, y: 690, duration: 480, ease: 'Back.out', onStart: () => g.r.setDepth(DEPTH.actors + 690), onUpdate: () => g.r.emit('moved') }); g.r.play('happy'); await this.wait(900); g.r.play('thinking');
  }
  private shake(o: Phaser.GameObjects.Image): void { this.tweens.add({ targets: o, angle: { from: -2.5, to: 2.5 }, duration: 80, yoyo: true, repeat: 3, onComplete: () => o.setAngle(0) }); }

  // ---------- The level ----------
  protected async before(phrase: string): Promise<void> {
    if (this.nirig.mood === 'call' || Math.abs(this.nirig.x - HOME) > 80) void this.go(this.nirig, HOME + 20, 280);
    if (phrase === 'riyaha_raadi') { await this.hide(); await this.home(); return; }
    if (isGoatPhrase(phrase)) { this.hidden = false; const g = goatsFor(phrase, app.store.child.memory[phrase]?.strength ?? 0); await Promise.all([this.cast([g.right, ...g.wrong]), this.home()]); return; }
    if (phrase === 'istaag') { this.stroll(); return; }
    await this.home();
  }
  private async home(): Promise<void> { this.stopStroll(); if (this.child.mood === 'sit') this.child.play('idle'); if (Math.abs(this.child.x - HOME) > 40) await this.go(this.child, HOME, 270); this.child.face(1); }
  private stroll(): void {
    this.strolling = true; let far = true; if (this.child.mood === 'sit') this.child.play('idle');
    const next = (): void => { if (!this.strolling) return; void this.go(this.child, far ? HOME + 40 : HOME - 40, 110).then((ok) => { if (ok) { far = !far; next(); } }); };
    next();
  }
  private stopStroll(): void { this.strolling = false; this.halt(this.child); }

  protected async demo(phrase: string): Promise<void> {
    const n = this.nirig; await this.say(phrase, false, true);
    if (phrase === 'riyaha_raadi') { await this.go(n, PLACES[0][1] - 190, 280); n.play('call'); sound.rustle(); this.shake(this.places[0]!.img); await this.wait(900); sound.bleat(); await this.show(n, 'surprised', 900); }
    else if (isGoatPhrase(phrase)) {
      // The nirig fetches one and brings it to Ayeeyo. Then another of the same kind arrives.
      const want = goatsFor(phrase, 0).right; const g = this.goats.find((q) => q.id === want)!;
      await this.go(n, g.r.x - 150, 320); n.play('call'); sound.bell(); await this.wait(500); g.r.play('happy'); await this.wait(500);
      void this.go(n, HOME - 120, 250); await this.leave(g, AYEEYO + 130, 260); await this.show(this.ayeeyo, 'happy', 900);
    } else if (phrase === 'kaalay') { this.ayeeyo.play('call', 1600); await this.go(n, AYEEYO + 200, 300); await this.show(n, 'happy', 900); }
    else if (phrase === 'istaag') { void this.go(n, HOME + 130, 280); await this.wait(350); this.halt(n); await this.show(n, 'surprised', 900); }
    else if (phrase === 'fadhiiso') { await this.go(n, MAT, 280); await this.show(n, 'sit', 1500); }
    void this.go(n, HOME + 20, 280);
  }
  protected async right(phrase: string, t: Target): Promise<void> {
    const c = this.child;
    if (phrase === 'riyaha_raadi') {
      this.ayeeyo.play('happy', 1200); await this.out(this.places.findIndex((p) => p.target === t));
      // The others may be found in any order; every tap is right now.
      const rest = this.places.filter((p) => p.full); this.peek = 1;
      await this.all(rest.map((p) => p.target), async (q) => { this.peek = 1; await this.out(this.places.findIndex((p) => p.target === q)); });
      this.peek = 0; this.hidden = false; await this.show(c, 'happy', 1000);
    } else if (isGoatPhrase(phrase)) {
      const g = this.goats.find((q) => q.target.key === t.key)!; g.r.play('happy'); sound.bleat(); await this.go(c, Math.min(g.r.x - 90, HOME + 60), 280); await this.wait(250);
      void this.go(c, AYEEYO + 230, 240); await this.leave(g, AYEEYO + 120, 230);
      await Promise.all([this.show(this.ayeeyo, 'happy', 1000), this.show(c, 'happy', 1000)]);
    } else if (phrase === 'kaalay') { void this.wait(400).then(() => this.go(this.nirig, AYEEYO + 290, 300)); await this.go(c, AYEEYO + 125, 270); c.face(-1); await Promise.all([this.show(this.ayeeyo, 'happy', 1100), this.show(c, 'happy', 1100)]); }
    else if (phrase === 'istaag') { this.stopStroll(); sound.sand(); this.ayeeyo.play('happy', 1200); await this.show(c, 'surprised', 700); this.nirig.play('tumble'); sound.bell(); await this.wait(1500); this.nirig.play('idle'); }
    else { await this.go(c, MAT, 250); c.play('sit'); this.ayeeyo.play('happy', 1200); await this.wait(1300); c.play('idle'); }
  }
  protected async wrong(t: Target, asked: string): Promise<void> {
    const c = this.child; const g = this.goats.find((q) => q.target.key === t.key && t.key);
    if (g) { sound.bleat(true); g.r.play('surprised'); await this.show(c, 'thinking', 900); g.r.play('thinking'); }
    else if (t.phrase === 'riyaha_raadi') { const p = this.places.find((q) => q.target === t); if (p) this.shake(p.img); sound.rustle(); await this.show(c, 'thinking', 900); }
    else if (t.phrase === 'kaalay') { this.stopStroll(); await this.go(c, AYEEYO + 125, 290); await Promise.all([this.show(this.ayeeyo, 'thinking', 800), this.show(c, 'surprised', 800)]); }
    else if (t.phrase === 'fadhiiso') { this.stopStroll(); await this.go(c, MAT, 260); await this.show(c, 'sit', 1000); }
    else await this.show(c, 'thinking', 900);
    if (asked === 'istaag') this.stroll(); else await this.home();
  }
  protected async gather(): Promise<void> { void this.go(this.nirig, AYEEYO + 300, 280); await this.go(this.child, AYEEYO + 125, 260); this.child.face(-1); }
  protected override tick(dt: number): void {
    super.tick(dt);
    // A little rustling shows that somebody is in there.
    if (this.hidden) { const before = this.peek; this.peek += dt; if (Math.floor(before / 2.6) !== Math.floor(this.peek / 2.6)) { const full = this.places.filter((p) => p.full); const p = full[Math.floor(this.peek / 2.6) % Math.max(1, full.length)]; if (p) this.shake(p.img); } }
  }
}
