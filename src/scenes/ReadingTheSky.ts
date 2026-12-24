import type Phaser from 'phaser';
import { sound } from '../audio';
import { DEPTH } from './Land';
import type { Target } from './Level';
import { OnTheRoad } from './OnTheRoad';

const MANY = { x: 745, y: 236 }, ONE = { x: 1015, y: 236 }, MOON = { x: 1300, y: 236 };
/** Jidka 2. The sky is a map: many stars, one star, the moon. Stars can also be picked and counted. */
export class ReadingTheSky extends OnTheRoad {
  private moon!: Phaser.GameObjects.Image; private one!: Phaser.GameObjects.Image; private many!: Phaser.GameObjects.Image[];
  constructor() { super('jidka_2'); }
  protected build(): void {
    this.look = 1000; this.bubbleY = 372; this.spot = { ayeeyo: 610, home: 742, nirig: 872 }; this.counter({ x: 1130, y: 646, gap: 76, line: 74 }, { x: 1408, y: 640 }); this.moon = this.road(MOON)!;
    this.prop('mat', 1130, 730, 1, 1.45, DEPTH.actors + 560);
    this.many = Array.from({ length: 12 }, (_, i) => { const a = i * 2.4, r = 14 + i * 6.2; return this.star(MANY.x + Math.cos(a) * r * 1.35, MANY.y + Math.sin(a) * r * 0.85, 0.3 + (i % 3) * 0.1); });
    this.one = this.star(ONE.x, ONE.y, 0.95); this.glow(ONE.x, ONE.y, 80, 0xffe9b0, 0.35).setDepth(DEPTH.back + 48);
    this.heap({ kind: 'star', ...MANY, w: 230, h: 170, frames: ['star1'], scale: 0.78, phrase: 'xiddigaha_eeg', tap: () => this.flash(this.many[Math.floor(Math.random() * this.many.length)]!) });
    this.target({ phrase: 'xiddigtu_xaggee', key: 'one', at: () => ONE, w: 140, h: 140 }); this.target({ phrase: 'dayaxa_raac', key: 'moon', at: () => ({ x: this.moon.x - 8, y: MOON.y }), w: 160, h: 160 }); this.target({ phrase: 'kaalay', at: () => ({ x: 610, y: 530 }), w: 140, h: 240 });
    this.ayeeyo = this.dim(this.actor('ayeeyo', 610, 654, 0.84)); this.child = this.dim(this.actor('child', 742, 690, 0.78)); this.nirig = this.dim(this.actor('nirig', 872, 664, 0.52)); this.carry();
    // It comes by again and again. Quick fingers catch its place.
    const s = this.add.image(1160, 170, 'common', 'dot').setScale(2.4, 0.14).setRotation(0.35).setDepth(DEPTH.back + 47).setAlpha(0.5); this.tweens.add({ targets: s, alpha: { from: 0.12, to: 0.75 }, duration: 1300, yoyo: true, repeat: -1 });
    this.secret(s, 1160, 170, () => { sound.wonder(); const f = this.add.image(1160, 170, 'common', 'dot').setScale(3.6, 0.16).setRotation(0.35).setDepth(DEPTH.back + 49); this.tweens.add({ targets: f, x: 1560, y: 316, alpha: 0, duration: 900, onComplete: () => f.destroy() }); });
  }
  protected async before(phrase: string): Promise<void> { this.sweep(); if (this.child.y !== 690) await this.roam(this.child, 742, 690, 0.78, 500); await this.home(); this.child.face(1); this.nirig.face(this.asksCount(phrase) ? 1 : -1); }
  private async act(phrase: string, by: 'child' | 'nirig'): Promise<void> {
    const r = by === 'child' ? this.child : this.nirig;
    if (phrase === 'xiddigaha_eeg') { this.many.forEach((s, i) => this.time.delayedCall(i * 90, () => { sound.star(i % 8); this.flash(s, 2); })); await this.wait(1300); this.cheer(); await this.wait(1100); }
    else if (phrase === 'xiddigtu_xaggee') { sound.star(6); this.flash(this.one, 1.8); const g = this.glow(ONE.x, ONE.y, 120, 0xffe9b0, 0.9).setDepth(DEPTH.back + 48); this.tweens.add({ targets: g, scale: g.scale * 2, alpha: 0, duration: 1500, onComplete: () => g.destroy() }); await this.wait(900); this.cheer(); await this.wait(1100); }
    else if (phrase === 'dayaxa_raac') { const x = this.moon.x; this.tweens.add({ targets: this.moon, x: x + 60, duration: 2200, ease: 'Sine.inOut' }); sound.bell(); await this.go(r, 1280, 260); await this.show(r, 'happy', 1000); this.tweens.add({ targets: this.moon, x, duration: 900, ease: 'Sine.inOut' }); await this.wait(250); }
    else if (by === 'child') await this.come(); else { await this.go(r, 760, 280); await this.show(r, 'happy', 1000); }
  }
  protected async demo(phrase: string): Promise<void> { await this.say(phrase, false, true); if (this.asksCount(phrase)) await this.demoCount(phrase); else { this.nirig.play('call'); sound.bell(); await this.wait(500); await this.act(phrase, 'nirig'); } void this.home(); }
  protected async right(phrase: string): Promise<void> { if (this.asksCount(phrase)) await this.counted(); else await this.act(phrase, 'child'); }
  protected async wrong(t: Target, asked: string): Promise<void> {
    if (this.asksCount(asked) && t.key === 'ready') { await this.miscounted(asked); return; }
    if (t.phrase === 'kaalay') await this.come(false); else { sound.star(0); this.ayeeyo.play('thinking', 1000); await this.show(this.child, 'thinking', 1000); } await this.home(); this.child.face(1);
  }
  /** Too high to walk to: the nirig looks up, and the thing in the sky twinkles. */
  protected override async lead(t: Target): Promise<void> {
    if (t.phrase === 'kaalay') { await super.lead(t); return; } const at = t.at(); this.nirig.face(at.x - this.nirig.x || 1).play('call'); sound.bell(); const list = t.key === 'one' ? [this.one] : t.key === 'moon' ? [this.moon] : this.many; list.forEach((s) => this.flash(s, t.key === 'moon' ? 1.15 : 1.8)); await this.wait(1000); this.nirig.play('idle');
  }
  protected async gather(): Promise<void> { this.sweep(); await this.home(); this.child.face(-1); }
}
