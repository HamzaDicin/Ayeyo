import type Phaser from 'phaser';
import { sound } from '../audio';
import type { Rig } from '../rig/Rig';
import { DEPTH } from './Land';
import type { Target } from './Level';
import { OnTheRoad } from './OnTheRoad';

const X = 1000, Y = 640; interface Place { x: number; y: number; k: number }
const LEFT: Place = { x: 690, y: 690, k: 0.92 }, STRAIGHT: Place = { x: X, y: 506, k: 0.62 }, RIGHT: Place = { x: 1290, y: 700, k: 0.95 }, BEYOND: Place = { x: 1404, y: 520, k: 0.66 };
const WAYS: Record<string, Place[]> = { bidix_u_leexo: [LEFT], toos_u_soco: [STRAIGHT], midig_u_leexo: [RIGHT], midig_kadib_toos: [RIGHT, BEYOND] };
/** Jidka 4. The valley is dark. Now a way can have two parts: first right, then straight on. */
export class DarkValley extends OnTheRoad {
  private bright!: Phaser.GameObjects.Image; private away = false; private marks!: Map<string, Phaser.GameObjects.Image>;
  constructor() { super('jidka_4'); }
  protected build(): void {
    this.look = X; this.bubbleY = 330; this.away = false; this.marks = new Map(); this.road(); this.spot = { ayeeyo: 1140, home: X, nirig: 862 };
    this.add.rectangle(0, 0, this.view.w, 720, 0x0b1030, 0.28).setOrigin(0).setScrollFactor(0).setDepth(DEPTH.ground + 2);
    const path = (a: Place, b: Place) => { for (let i = 1; i <= 4; i++) { const u = i / 5; this.prop('step', a.x + (b.x - a.x) * u, a.y + 12 + (b.y - a.y) * u, 1, 0.8 * (a.k + (b.k - a.k) * u), DEPTH.ground + 5).setTint(0x9aa6d8).setFlipX(i % 2 === 0); } };
    const here: Place = { x: X, y: Y, k: 0.85 }; path(here, LEFT); path(here, STRAIGHT); path(here, RIGHT); path(RIGHT, BEYOND);
    for (const [phrase, way] of Object.entries(WAYS)) { const w = way[way.length - 1]!; this.marks.set(phrase, this.prop('milestone', w.x, w.y, 1, 1.1 * w.k)); this.glow(w.x, w.y - 58 * w.k, 100 * w.k, 0xffc877, 0.4).setDepth(DEPTH.actors + w.y + 1); this.target({ phrase, at: () => ({ x: w.x, y: w.y - 66 * w.k - 4 }), w: 160, h: Math.max(118, 160 * w.k) }); }
    this.prop('steps', X, 722, 1, 0.8, DEPTH.ground + 6); this.target({ phrase: 'gadaal_u_noqo', key: 'steps', at: () => ({ x: X, y: 684 }), w: 150, h: 112 });
    this.glow(710, 226, 110, 0xffe9b0, 0.6).setDepth(DEPTH.ground + 3); this.bright = this.star(710, 226, 1.35).setDepth(DEPTH.ground + 4); this.target({ phrase: 'xiddigta_dhalaalka', key: 'bright', at: () => ({ x: 710, y: 226 }), w: 150, h: 150 });
    this.nirig = this.dim(this.actor('nirig', 862, 634, 0.42)); this.child = this.dim(this.actor('child', X, Y, 0.56)); this.ayeeyo = this.dim(this.actor('ayeeyo', 1140, 606, 0.62)); this.carry();
    this.target({ phrase: 'ha_baqin', at: () => ({ x: 862, y: 580 }), w: 124, h: 130 }); this.target({ phrase: 'i_raac', at: () => ({ x: 1140, y: 520 }), w: 124, h: 170 });
    const f = this.glow(858, 416, 60, 0xf2ff9a, 0.75).setDepth(DEPTH.front); this.tweens.add({ targets: f, alpha: 0.35, scale: f.scale * 0.7, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    for (const [i, [x, y]] of ([[-26, -14], [18, -30], [30, 12], [-10, 24], [2, -4]] as const).entries()) { const d = this.add.image(858 + x, 416 + y, 'common', 'dot').setTint(0xf2ff9a).setScale(0.2).setDepth(DEPTH.front); this.tweens.add({ targets: d, x: d.x + 14 - i * 6, y: d.y - 10 + i * 4, alpha: 0.4, duration: 700 + i * 140, yoyo: true, repeat: -1, ease: 'Sine.inOut' }); }
    this.secret(f, 858, 416, () => { sound.star(8); for (let i = 0; i < 9; i++) { const d = this.add.image(858, 416, 'common', 'dot').setTint(0xf2ff9a).setScale(0.3).setDepth(DEPTH.front); const a = i * 0.7; this.tweens.add({ targets: d, x: this.child.x + Math.cos(a) * 90, y: this.child.y - 110 + Math.sin(a) * 70, duration: 900, ease: 'Sine.inOut' }); this.tweens.add({ targets: d, alpha: 0, delay: 1500, duration: 700, onComplete: () => d.destroy() }); } });
  }
  private regroup(): void { this.put(this.child, X, Y, 0.56); this.put(this.nirig, 862, 634, 0.42); this.put(this.ayeeyo, 1140, 606, 0.62); for (const m of this.marks.values()) m.setFlipX(Math.random() < 0.5); }
  protected async before(): Promise<void> { if (this.away) { this.away = false; await this.curtain(() => this.regroup(), [14, 18, 48]); } if (Math.abs(this.child.x - X) > 6 || Math.abs(this.child.y - Y) > 3) await this.roam(this.child, X, Y, 0.56, 700); if (Math.abs(this.nirig.x - 862) > 6 || Math.abs(this.nirig.y - 634) > 3) await this.roam(this.nirig, 862, 634, 0.42, 600); this.nirig.play('idle').face(1); this.child.play('idle').face(1); }
  private async walkWay(r: Rig, way: Place[], k: number): Promise<void> { for (const w of way) await this.roam(r, w.x - Math.sign(w.x - X) * (w === RIGHT && way.length > 1 ? 40 : 86), w.y + 4, k * w.k, 1000); }
  private async act(phrase: string, r: Rig): Promise<void> {
    const mine = r === this.child; const k = mine ? 0.62 : 0.46; const way = WAYS[phrase];
    if (way) { this.away = true; if (mine) void this.wait(300).then(() => this.walkWay(this.nirig, way.map((w) => ({ ...w, y: w.y - 8 })), 0.44)); await this.walkWay(r, way, k); this.flash(this.marks.get(phrase)!, 1.12); await this.show(r, 'happy', 1000); }
    else if (phrase === 'gadaal_u_noqo') { this.away = true; await this.roam(r, X, 716, k * 1.12, 700); await this.show(r, 'happy', 900); }
    else if (phrase === 'ha_baqin') { if (mine) await this.roam(r, 930, 646, 0.56, 500); r.face(-1); const g = this.glow(890, 580, 170, 0xffb861, 0).setDepth(DEPTH.front - 6); this.tweens.add({ targets: g, alpha: 0.8, duration: 700, yoyo: true, onComplete: () => g.destroy() }); sound.wonder(); this.nirig.play('happy', 1300); await this.show(r, 'happy', 1300); }
    else if (phrase === 'i_raac') { this.away = true; void this.roam(this.ayeeyo, 1310, 640, 0.64, 1500); await this.wait(420); if (mine) void this.roam(this.nirig, 1010, 640, 0.42, 1300); await this.roam(r, 1190, 662, k * 0.95, 1400); this.cheer(900); await this.wait(900); }
    else { sound.star(7); this.flash(this.bright, 1.9); this.away = true; const g = this.add.graphics().setDepth(DEPTH.ground + 3); g.fillStyle(0xffe9b0, 0.2).fillTriangle(710, 226, 740, 640, 900, 640); await this.roam(r, 820, 660, k * 0.95, 1000); this.cheer(1000); await this.wait(1000); g.destroy(); }
  }
  protected async demo(phrase: string): Promise<void> { await this.say(phrase, false, true); this.nirig.play('call'); sound.bell(); await this.wait(450); await this.act(phrase, this.nirig); }
  protected async right(phrase: string): Promise<void> { await this.act(phrase, this.child); }
  protected async wrong(t: Target): Promise<void> {
    const way = WAYS[t.phrase]; if (way) { const w = way[0]!; await this.roam(this.child, X + (w.x - X) * 0.5, Y + (w.y - Y) * 0.5, 0.56, 600); } else if (t.key === 'bright') sound.star(0); this.ayeeyo.play('thinking', 1000); await this.show(this.child, 'thinking', 1000); if (way) await this.roam(this.child, X, Y, 0.56, 600);
  }
  protected override async lead(t: Target): Promise<void> {
    if (t.key === 'bright') { this.nirig.face(-1).play('call'); sound.bell(); this.flash(this.bright, 1.8); await this.wait(1000); this.nirig.play('idle'); return; }
    if (t.phrase === 'ha_baqin') { sound.bell(); await this.show(this.nirig, 'happy', 1000); return; }
    const way = WAYS[t.phrase]; const at = t.at(); this.away = true;
    if (way) await this.walkWay(this.nirig, way, 0.44); else if (t.key === 'steps') await this.roam(this.nirig, X - 110, 706, 0.46, 700); else await this.roam(this.nirig, at.x - 100, 640, 0.42, 900); this.nirig.face(at.x - this.nirig.x || 1).play('call'); sound.bell();
  }
  protected async gather(): Promise<void> { await this.before(); }
}
