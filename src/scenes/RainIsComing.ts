import Phaser from 'phaser';
import { approved } from '../content';
import { sound } from '../audio';
import type { Rig } from '../rig/Rig';
import { maxScroll } from '../view';
import { DEPTH } from './Land';
import { type Target } from './Level';
import { Errands } from './Errands';

type Side = 'bidix_u_leexo' | 'midig_u_leexo' | 'toos_u_soco';
/** The crossing: three ways that look alike. Left and right are those of the child who plays. */
const CROSS = 2080; const WAYS: Record<Side, { x: number; y: number; k: number }> = { bidix_u_leexo: { x: 1735, y: 700, k: 1 }, toos_u_soco: { x: CROSS, y: 528, k: 0.8 }, midig_u_leexo: { x: 2425, y: 700, k: 1 } };
const AQAL = 690, HEARTH = 935, DRY = 1105, AYEEYO = 1245, GREEN = 1385, HOME = 1010;
const isSide = (p: string): p is Side => p in WAYS;

/** Reerka 5. Clouds gather. Ayeeyo's voice leads the child home through the crossings, and then into the aqal before the rain. */
export class RainIsComing extends Errands {
  private crossing = true; private stones!: Record<Side, Phaser.GameObjects.Image>; private rolls: Phaser.GameObjects.Image[] = []; private dry!: Phaser.GameObjects.Image; private green!: Phaser.GameObjects.Image; private inside = false;
  constructor() { super('reerka_5'); }
  protected build(): void {
    this.crossing = true; this.inside = false; this.look = CROSS; this.spot = { ayeeyo: AYEEYO, home: HOME, nirig: HOME + 150 };
    this.camp({ hearth: HEARTH, aqal: AQAL, dhiil: 0, tree: 1640, lit: false }); this.gloom(0.25); this.setClouds(0.1, 0);
    // Flat stones to step on, the same on all three ways.
    for (const w of Object.values(WAYS)) for (let i = 1; i <= 4; i++) { const u = i / 5; const k = 1 - (1 - w.k) * u; this.prop('step', CROSS + (w.x - CROSS) * u, 722 + (w.y + 10 - 722) * u, 1, 0.95 * k, DEPTH.ground + 5).setFlipX(i % 2 === 0); }
    this.stones = Object.fromEntries(Object.entries(WAYS).map(([p, w]) => [p, this.prop('cairn', w.x, w.y, 1, w.k * 1.75)])) as Record<Side, Phaser.GameObjects.Image>;
    this.prop('rock', 1890, 610, 1, 0.5); this.prop('bush', 2290, 606, 1, 0.55);
    for (const p of Object.keys(WAYS) as Side[]) this.target({ phrase: p, at: () => ({ x: WAYS[p].x, y: WAYS[p].y - 74 * WAYS[p].k }), w: 190, h: 190 * WAYS[p].k, on: () => this.crossing });
    // The camp.
    this.dry = this.prop('tree_dry', DRY, 606, 1, 0.98); this.green = this.prop('tree_young', GREEN, 612, 1, 1.14);
    const home = () => !this.crossing;
    this.target({ phrase: 'aqalka_gal', at: () => ({ x: AQAL, y: 530 }), w: 270, h: 230, on: home });
    this.target({ phrase: 'dabka_shid', at: () => ({ x: HEARTH, y: 620 }), w: 130, h: 140, on: home });
    this.target({ phrase: 'dry_tree', at: () => ({ x: DRY, y: 480 }), w: 140, h: 260, on: home });
    this.target({ phrase: 'kaalay', at: () => ({ x: AYEEYO, y: 560 }), w: 120, h: 230, on: home });
    this.target({ phrase: 'geedka_cagaaran', at: () => ({ x: GREEN, y: 480 }), w: 150, h: 260, on: home });
    // The blue mat stays rolled up until the owner has corrected its sentence.
    if (approved('derinta_buluug')) this.rolls = (['derinta_buluug', 'red_mat'] as const).map((phrase, i) => { const x = 620 + i * 160; this.target({ phrase, at: () => ({ x, y: 690 }), w: 130, h: 112, on: home }); return this.prop(i ? 'roll_red' : 'roll_blue', x, 716, 1, 1); });
    this.ayeeyo = this.actor('ayeeyo', AYEEYO, 656, 0.88); this.nirig = this.actor('nirig', CROSS - 118, 700, 0.5); this.child = this.actor('child', CROSS, 714, 0.66);
    const tortoise = this.prop('tortoise', 1520, 714, 1, 0.72, DEPTH.actors + 716);
    this.secret(tortoise, 1500, 700, () => { sound.wonder(); this.tweens.add({ targets: tortoise, y: 712, angle: { from: -5, to: 5 }, duration: 170, yoyo: true, repeat: 5, onComplete: () => tortoise.setAngle(0) }); });
    this.plants([['fg_grass', 760, 0.8], ['fg_aloe', 3330, 1]]);
  }
  /** Goes anywhere on the ground, also away from us. */
  private stroll(r: Rig, x: number, y: number, k: number, ms: number): Promise<void> {
    this.halt(r); r.face(x - r.x || r.facing).play('walk'); const way = r.scaleX < 0 ? -1 : 1; const from = { x: r.x, y: r.y, s: r.scaleY };
    return new Promise((ok) => { this.tweens.addCounter({ from: 0, to: 1, duration: ms, onUpdate: (t) => { const u = t.getValue() ?? 1; r.setPosition(from.x + (x - from.x) * u, from.y + (y - from.y) * u).setDepth(DEPTH.actors + r.y); const s = from.s + (k - from.s) * u; r.setScale(way * s, s); r.emit('moved'); }, onComplete: () => { if (r.mood === 'walk') r.play('idle'); ok(); } }); });
  }
  private put(r: Rig, x: number, y: number, k: number): void { this.halt(r); r.setPosition(x, y).setScale(k, k).setDepth(DEPTH.actors + y).setAlpha(1).play('idle').emit('moved'); (r.getData('shadow') as Phaser.GameObjects.Image).setVisible(true); }
  private async curtain(change: () => void): Promise<void> { this.cameras.main.fadeOut(240, 90, 92, 120); await this.wait(280); change(); this.cameras.main.fadeIn(280, 90, 92, 120); await this.wait(300); }
  private atCrossing(): void { this.put(this.child, CROSS, 714, 0.66); this.put(this.nirig, CROSS - 118, 700, 0.5); }
  private async scenery(crossing: boolean): Promise<void> {
    if (this.crossing === crossing) return;
    await this.curtain(() => {
      this.crossing = crossing; this.look = crossing ? CROSS : 1000; this.cameras.main.scrollX = Phaser.Math.Clamp(this.look - this.view.w / 2, 0, maxScroll(this.view));
      if (crossing) this.atCrossing(); else { this.put(this.child, HOME, 706, 0.9); this.put(this.nirig, HOME + 150, 694, 0.66); }
    });
  }
  protected async before(phrase: string): Promise<void> {
    this.setClouds(0.15 + this.session.progress * 0.75); this.gloom(0.25 + this.session.progress * 0.75); if (this.session.progress > 0.55) this.setRain(true);
    await this.scenery(isSide(phrase)); await this.comeOut();
    if (this.crossing) { if (Math.abs(this.child.x - CROSS) > 8 || this.child.y !== 714) await this.stroll(this.child, CROSS, 714, 0.66, 800); if (Math.abs(this.nirig.x - (CROSS - 118)) > 8 || this.nirig.y !== 700) void this.stroll(this.nirig, CROSS - 118, 700, 0.5, 700); return; }
    if (phrase === 'dabka_shid') await this.gust();
    await this.home();
  }
  protected override async lead(t: Target): Promise<void> {
    if (!isSide(t.phrase)) { await super.lead(t); return; }
    const w = WAYS[t.phrase]; const straight = t.phrase === 'toos_u_soco'; await this.stroll(this.nirig, straight ? CROSS - 170 : CROSS + (w.x - CROSS) * 0.45, straight ? 600 : 692, straight ? 0.45 : 0.5, 800);
    this.nirig.face(straight ? 1 : w.x - CROSS).play('call'); sound.bell();
  }
  /** The nirig goes that way and comes back, delighted. */
  protected async demo(phrase: string): Promise<void> {
    const n = this.nirig; await this.say(phrase, false, true);
    if (isSide(phrase)) { const w = WAYS[phrase]; await this.stroll(n, w.x + (w.x > CROSS ? -110 : 110) * (phrase === 'toos_u_soco' ? 0 : 1), w.y + 4, 0.5 * w.k, 1100); await this.show(n, 'happy', 900); await this.stroll(n, CROSS - 118, 700, 0.5, 900); n.face(1); return; }
    if (phrase === 'dabka_shid') { await this.go(n, HEARTH + 190, 300); n.face(-1).play('call'); sound.wind(); await this.wait(700); this.setFire(true); await this.show(n, 'surprised', 1100); }
    else if (phrase === 'aqalka_gal') { await this.go(n, AQAL + 40, 330); n.play('happy'); await this.wait(500); this.tweens.add({ targets: n, alpha: 0, duration: 350 }); await this.wait(900); sound.bell(); this.tweens.add({ targets: n, alpha: 1, duration: 300 }); await this.show(n, 'happy', 800); }
    else if (phrase === 'geedka_cagaaran') { await this.go(n, GREEN - 90, 330); n.face(1).play('call'); this.shake(this.green); sound.rustle(); await this.wait(1300); }
    else { const x = phrase === 'kaalay' ? AYEEYO - 160 : 620; await this.go(n, x, 330); await this.show(n, 'happy', 900); }
    void this.home();
  }
  protected async right(phrase: string): Promise<void> {
    const c = this.child;
    if (isSide(phrase)) {
      // Safe and dry on this way: on to the next crossing, which looks a little different.
      const w = WAYS[phrase]; void this.wait(260).then(() => this.stroll(this.nirig, w.x - (w.x < CROSS ? -70 : 70), w.y - 4, 0.5 * w.k, 1100)); await this.stroll(c, w.x, w.y, 0.66 * w.k, 1100); await this.show(c, 'happy', 700);
      await this.curtain(() => { this.atCrossing(); for (const s of Object.values(this.stones)) s.setFlipX(Math.random() < 0.5); });
    } else if (phrase === 'dabka_shid') await this.rubFire(HEARTH);
    else if (phrase === 'aqalka_gal') { await this.goIn(); this.ayeeyo.play('happy', 1200); sound.star(4); await this.wait(900); await this.comeOut(); await this.show(c, 'happy', 700); }
    else if (phrase === 'geedka_cagaaran') { await this.go(c, GREEN - 20, 320); this.shake(this.green); sound.rustle(); this.leaves(GREEN, 0x86ab5c); await Promise.all([this.show(c, 'happy', 1300), this.show(this.ayeeyo, 'happy', 1300)]); }
    else if (phrase === 'derinta_buluug') await this.unroll(0); else await this.come();
  }
  private async goIn(): Promise<void> { const c = this.child; await this.go(c, AQAL + 18, 330); this.inside = true; (c.getData('shadow') as Phaser.GameObjects.Image).setVisible(false); this.tweens.add({ targets: c, alpha: 0, duration: 320 }); await this.wait(340); }
  private async comeOut(): Promise<void> { if (!this.inside) return; this.inside = false; (this.child.getData('shadow') as Phaser.GameObjects.Image).setVisible(true); this.tweens.add({ targets: this.child, alpha: 1, duration: 260 }); await this.wait(280); }
  private leaves(x: number, tint: number): void { for (let i = 0; i < 8; i++) { const l = this.add.image(x - 90 + i * 24, 380 + (i % 3) * 30, 'common', 'dot').setTint(tint).setScale(0.35, 0.2).setDepth(DEPTH.actors + 660); this.tweens.add({ targets: l, y: 660, x: l.x + (i % 2 ? 40 : -30), angle: 200, alpha: 0.2, duration: 1100 + i * 90, onComplete: () => l.destroy() }); } }
  private async unroll(i: number): Promise<void> { const r = this.rolls[i]!; await this.go(this.child, r.x + 90, 300); sound.rustle(); this.tweens.add({ targets: r, scaleX: r.scaleX * 1.5, duration: 420, yoyo: true, hold: 900 }); this.ayeeyo.play(i ? 'thinking' : 'happy', 1200); await this.show(this.child, i ? 'thinking' : 'happy', 1500); }
  protected async wrong(t: Target): Promise<void> {
    const c = this.child;
    if (isSide(t.phrase)) {
      // Splash! A puddle, and everybody laughs.
      const w = WAYS[t.phrase]; const x = CROSS + (w.x - CROSS) * 0.72, y = 714 + (w.y - 714) * 0.72, k = 1 - (1 - w.k) * 0.72; const p = this.prop('puddle', x, y + 16, 1, k, DEPTH.actors + y - 6).setAlpha(0); this.tweens.add({ targets: p, alpha: 1, duration: 260 });
      await this.stroll(c, x, y, 0.66 * k, 800); sound.splash(); for (let i = 0; i < 10; i++) { const d = this.add.image(x, y - 8, 'common', 'dot').setTint(0xa8dbe6).setScale(0.25).setDepth(c.depth + 2); this.tweens.add({ targets: d, x: x + (i - 4.5) * 24, y: { value: y - 90 - (i % 3) * 25, ease: 'Quad.out' }, alpha: 0, duration: 520, onComplete: () => d.destroy() }); }
      await Promise.all([this.show(c, 'surprised', 500).then(() => this.show(c, 'happy', 800)), this.show(this.nirig, 'happy', 1300)]); await this.stroll(c, CROSS, 714, 0.66, 700); this.tweens.add({ targets: p, alpha: 0, duration: 300, onComplete: () => p.destroy() }); return;
    }
    if (t.phrase === 'aqalka_gal') { await this.goIn(); await this.wait(500); await this.comeOut(); await this.show(c, 'thinking', 700); }
    else if (t.phrase === 'kaalay') await this.come(false); else if (t.phrase === 'red_mat') await this.unroll(1);
    else { await this.go(c, t.at().x - 40, 320); if (t.phrase === 'dry_tree') { this.shake(this.dry); sound.rustle(); this.leaves(DRY, 0xd98a3c); } await this.show(c, 'thinking', 1000); }
    await this.home();
  }
  protected async gather(): Promise<void> {
    await this.scenery(false); await this.comeOut(); this.setClouds(1); this.setRain(true); sound.thunder();
    // Everybody runs to the aqal, and from there the rain is lovely.
    void this.go(this.nirig, AQAL + 420, 330); void this.go(this.child, AQAL + 30, 330); await this.go(this.ayeeyo, AQAL + 158, 330); this.ayeeyo.face(-1); this.child.face(1); await this.show(this.child, 'happy', 900);
  }
}
