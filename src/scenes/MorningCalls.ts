import Phaser from 'phaser';
import { sound } from '../audio';
import { DEPTH } from './Land';
import { Level, type Target } from './Level';

const AYEEYO = 720, MAT = 1120, HOME = 1345, NIRIG = 1240, BASKET = 545;

/** Reerka 1. Ayeeyo calls across the camp and the child does what she says. The nirig joins in, late, and falls over. */
export class MorningCalls extends Level {
  private basket!: Phaser.GameObjects.Image; private lizard!: Phaser.GameObjects.Image; private strolling = false; private turns = 0;
  constructor() { super('reerka_1'); }
  protected build(): void {
    this.strolling = false; this.turns = 0; this.look = 1000;
    this.camp({ hearth: 905 });
    this.prop('mat', MAT, 716, 1, 1.35, DEPTH.actors + 600);
    this.basket = this.prop('basket', BASKET, 690, 1, 1.2);
    this.ayeeyo = this.actor('ayeeyo', AYEEYO, 652, 0.92);
    this.nirig = this.actor('nirig', NIRIG, 634, 0.76).face(-1);
    this.child = this.actor('child', HOME, 694, 0.92).face(-1);
    this.target({ phrase: 'kaalay', at: () => ({ x: AYEEYO, y: 510 }), w: 190, h: 300 });
    this.target({ phrase: 'fadhiiso', at: () => ({ x: MAT, y: 684 }), w: 330, h: 112 });
    this.target({ phrase: 'aad_u_fiican', at: () => ({ x: BASKET, y: 625 }), w: 140, h: 150 });
    this.target({ phrase: 'istaag', at: () => ({ x: this.child.x, y: 590 }), w: 140, h: 220 });
    this.lizard = this.add.image(624, 350, 'reerka_props', 'lizard').setScale(0.5).setAngle(16).setDepth(DEPTH.actors + 591);
    this.secret(this.lizard, 624, 350, () => { sound.rustle(); this.tweens.add({ targets: this.lizard, x: 590, y: 340, duration: 220, yoyo: true, hold: 900, ease: 'Quad.out' }); });
    this.plants([['fg_grass', 1580, 0.8], ['fg_aloe', 2010, 1]]);
  }
  protected override poke(t: Target): void {
    if (t.phrase === 'aad_u_fiican') this.rattle(); else sound.tap();
  }
  private rattle(): void { sound.rustle(); this.tweens.add({ targets: this.basket, angle: { from: -6, to: 6 }, duration: 70, yoyo: true, repeat: 3, onComplete: () => this.basket.setAngle(0) }); }

  protected async before(phrase: string): Promise<void> {
    if (this.nirig.mood === 'call' || Math.abs(this.nirig.x - NIRIG) > 60) void this.go(this.nirig, NIRIG, 260).then((ok) => { if (ok) this.nirig.face(this.child.x - this.nirig.x); });
    if (phrase === 'istaag') { if (this.child.mood !== 'sit') this.stroll(); return; }
    // Not already where she is going to ask the child to be.
    if (phrase === 'fadhiiso' ? this.child.mood === 'sit' || Math.abs(this.child.x - MAT) < 160 : phrase === 'kaalay' && Math.abs(this.child.x - AYEEYO) < 330) { this.child.play('idle'); await this.go(this.child, HOME); this.child.face(-1); }
  }
  /** Back and forth beside the mat, for as long as it takes. */
  private stroll(): void {
    this.strolling = true; let far = this.child.x < HOME;
    const next = (): void => { if (!this.strolling) return; void this.go(this.child, far ? HOME + 60 : HOME - 50, 130).then((ok) => { if (ok) { far = !far; next(); } }); };
    next();
  }
  private stopStroll(): void { this.strolling = false; this.halt(this.child); }

  protected async demo(phrase: string): Promise<void> {
    const n = this.nirig; this.stopStroll(); this.child.face(-1);
    if (phrase === 'istaag') { void this.go(n, MAT - 60, 300); await this.wait(350); const s = this.say(phrase, false, true); await this.wait(500); this.halt(n); await this.show(n, 'surprised', 900); await s; void this.go(n, NIRIG, 260); return; }
    this.ayeeyo.play(phrase === 'kaalay' ? 'call' : 'talk');
    const s = this.say(phrase, false, true).then(() => { if (phrase === 'kaalay') this.ayeeyo.play('call', 1500); });
    await this.wait(300);
    if (phrase === 'kaalay') { n.play('surprised'); await s; await this.go(n, AYEEYO + 190, 300); await Promise.all([this.show(n, 'happy', 1100), this.show(this.ayeeyo, 'happy', 1100)]); }
    if (phrase === 'fadhiiso') { await s; await this.go(n, MAT - 10, 260); await this.show(n, 'sit', 1700); }
    if (phrase === 'aad_u_fiican') { await s; this.ayeeyo.play('happy', 1400); await this.go(n, BASKET + 230, 340); await this.gift(n.x + 30, 540); await this.show(n, 'happy', 1000); }
    await this.go(n, NIRIG, 300); n.face(-1);
  }
  private async gift(x: number, y: number): Promise<void> {
    this.basket.setFrame('basket_open'); sound.bead();
    const b = this.add.image(BASKET, 610, 'common', 'bead').setDepth(DEPTH.front); this.tweens.add({ targets: b, x: { value: x, ease: 'Linear' }, y: { value: y, ease: 'Back.in' }, duration: 620, onComplete: () => { b.destroy(); sound.bead(); } });
    await this.wait(760); this.basket.setFrame('basket');
  }

  protected async right(phrase: string): Promise<void> {
    const c = this.child, n = this.nirig; this.turns++;
    if (phrase === 'kaalay') { c.play('idle'); void this.wait(550).then(() => this.go(n, AYEEYO + 290, 300)); await this.go(c, AYEEYO + 125, 270); await Promise.all([this.show(c, 'happy', 1200), this.show(this.ayeeyo, 'happy', 1200)]); await this.funny(); }
    else if (phrase === 'fadhiiso') { this.stopStroll(); await this.go(c, MAT, 250); c.face(1).play('sit'); this.ayeeyo.play('happy', 1300); await this.wait(500); await this.funny(); }
    else if (phrase === 'istaag') {
      const sat = c.mood === 'sit'; this.stopStroll(); c.play(sat ? 'happy' : 'surprised'); sound.sand(); this.ayeeyo.play('happy', 1200);
      // The nirig stops too, a little late.
      if (!sat) await this.go(n, c.x - 130, 360); await this.funny(); c.play('idle');
    } else { await this.go(c, Math.max(AYEEYO + 110, Math.min(c.x, AYEEYO + 110)), 300); await this.gift(c.x, 540); this.ayeeyo.play('happy', 1200); await this.show(c, 'happy', 1300); }
  }
  private async funny(): Promise<void> {
    if (this.turns % 2 === 0) { await this.wait(500); return; }
    sound.bell(); this.nirig.play('tumble'); this.dust(this.nirig.x, 660); await this.wait(1700); this.nirig.play('happy', 700); await this.wait(400);
  }
  /** The child does what was tapped. Nothing bad happens; it is simply not what she asked. */
  protected async wrong(t: Target, asked: string): Promise<void> {
    const c = this.child; this.stopStroll();
    if (t.phrase === 'kaalay') { c.play('idle'); await this.go(c, AYEEYO + 125, 280); await Promise.all([this.show(this.ayeeyo, 'thinking', 900), this.show(c, 'surprised', 900)]); }
    else if (t.phrase === 'fadhiiso') { await this.go(c, MAT, 260); c.play('sit'); await this.show(this.ayeeyo, 'thinking', 900); if (asked !== 'istaag') c.play('idle'); }
    else if (t.phrase === 'aad_u_fiican') { this.rattle(); await this.show(c, 'thinking', 900); }
    else { await this.show(c, 'thinking', 1000); }
    if (asked === 'istaag' && c.mood !== 'sit') { await this.go(c, HOME, 280); this.stroll(); }
    if (asked === 'kaalay' && c.x < AYEEYO + 330) { await this.go(c, HOME, 300); c.face(-1); }
  }
  protected async gather(): Promise<void> { this.stopStroll(); this.child.play('idle'); void this.go(this.nirig, AYEEYO + 300, 280); await this.go(this.child, AYEEYO + 125, 260); this.child.face(-1); }
}
