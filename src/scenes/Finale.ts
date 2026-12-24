import type Phaser from 'phaser';
import { app } from '../app';
import { sayings } from '../content';
import { sound } from '../audio';
import type { Rig } from '../rig/Rig';
import { css, font, size } from '../style/tokens';
import { DEPTH } from './Land';
import { Letter } from './Letter';
import { COLORS } from './Opening';

const HERS = { x: 745, y: 656 }, CHILDS = { x: 1180, y: 690 };
/** The end of the journey. The necklace is whole again, the two change places, and now the child tells Ayeeyo a story. */
export class Finale extends Letter {
  private skip?: () => void; private words?: Phaser.GameObjects.Text; private homeward?: Phaser.GameObjects.Container;
  constructor() { super('finale'); }
  override init(): void { this.land = 'jidka'; this.skip = undefined; this.words = undefined; this.homeward = undefined; }
  protected override cast(): void { this.ayeeyo = this.actor('ayeeyo', HERS.x, HERS.y, 0.85); this.child = this.actor('child', CHILDS.x, CHILDS.y, 0.9).face(-1); this.setSky('dusk'); }
  /** Until this time has passed, or until somebody taps. */
  private hurry = false;
  private rest(ms: number): Promise<void> { return new Promise((ok) => { if (this.hurry) { ok(); return; } this.skip = ok; this.time.delayedCall(ms, () => ok()); }); }
  protected override async start(): Promise<void> {
    const page = this.page; const here = () => page === this.page; this.hurry = false; this.paper.setVisible(false); const mid = this.cameras.main.scrollX + this.view.w / 2; await this.rest(700); if (!here()) return;
    // From five lands the beads come home.
    const beads = COLORS.map((c, i) => { const k = i - 2; const b = this.add.image(mid + k * this.view.w * 0.3, -60, 'common', 'bead_white').setTint(c).setScale(0.3).setDepth(DEPTH.front + 30); this.tweens.add({ targets: b, x: mid + k * 88, y: 214 + (4 - k * k) * 15, scale: 1.05, angle: 720, delay: i * 420, duration: 950, ease: 'Sine.out', onComplete: () => sound.star(i + 2) }); return b; });
    const cord = this.add.graphics().setDepth(DEPTH.front + 29).setAlpha(0); cord.lineStyle(7, 0x5b2b19, 1).beginPath(); for (let i = 0; i <= 30; i++) { const k = i / 7.5 - 2; const [x, y] = [mid + k * 1.18 * 88, 214 + (4 - k * k * 1.39) * 15]; if (i) cord.lineTo(x, y); else cord.moveTo(x, y); } cord.strokePath();
    await this.rest(3100); if (!here()) return; this.tweens.add({ targets: cord, alpha: 1, duration: 300 }); const shine = this.glow(mid, 240, 330, 0xffe08a, 0.1).setDepth(DEPTH.front + 28); this.tweens.add({ targets: shine, alpha: 0.9, duration: 700, yoyo: true, repeat: 1 }); sound.wonder(); for (const r of [this.child, this.ayeeyo, this.nirig]) r.play('happy'); await this.rest(2300); if (!here()) return;
    const n = this.ayeeyo.point('necklace', 134, 178); this.tweens.add({ targets: [...beads, cord, shine], alpha: 0, duration: 650 }); beads.forEach((b) => this.tweens.add({ targets: b, x: n.x, y: n.y, scale: 0.2, duration: 650, ease: 'Sine.in' })); sound.bead(); await this.rest(800); if (!here()) return; [...beads, cord, shine].forEach((o) => { this.tweens.killTweensOf(o); o.destroy(); });
    // They change places: the child stands where the stories are told, and Ayeeyo listens.
    this.move(this.ayeeyo, CHILDS.x, CHILDS.y - 8); this.move(this.child, HERS.x + 20, HERS.y + 34); await this.rest(1900); if (!here()) return; this.settle(this.ayeeyo, CHILDS.x, CHILDS.y - 8, -1); this.settle(this.child, HERS.x + 20, HERS.y + 34, 1);
    this.hurry = false; this.skip = undefined; this.paper.setVisible(true); await this.ask(); if (here()) await super.start();
  }
  private move(r: Rig, x: number, y: number): void { r.face(x - r.x).play('walk'); this.tweens.add({ targets: r, x, y, duration: 1700, onUpdate: () => { r.setDepth(DEPTH.actors + r.y); r.emit('moved'); } }); }
  private settle(r: Rig, x: number, y: number, way: number): void { this.tweens.killTweensOf(r); r.setPosition(x, y).setDepth(DEPTH.actors + y).face(way).play('idle').emit('moved'); }
  /** "Tell me a story." Without a recording the words are written, as everywhere in the game. */
  private async ask(): Promise<void> {
    const page = this.page; const id = 'sheeko_ii_sheeg'; if (app.speaker.source(id) === 'placeholder') this.words = this.add.text(this.view.w / 2, 470, sayings.get(id)!.somali, { fontFamily: font.body, fontStyle: '700', fontSize: '42px', color: css.ink, backgroundColor: css.cream, padding: { x: 26, y: 12 } }).setOrigin(0.5).setResolution(this.view.res).setScrollFactor(0).setDepth(DEPTH.ui - 3);
    this.ayeeyo.play('talk'); await app.speaker.say(id, false, (ms) => new Promise<void>((ok) => { this.time.delayedCall(ms, () => ok()); })); if (page !== this.page) return; this.ayeeyo.play('idle'); this.words?.destroy(); this.words = undefined;
  }
  /** The story is safe. Everybody is happy, and a button leads home. */
  protected override kept(): void {
    sound.wonder(); this.nirig.play('happy', 2600); this.particles('star', { x: { min: 500, max: 1500 }, y: { min: 60, max: 420 }, speedY: { min: 20, max: 80 }, scale: { start: 0.55, end: 0 }, lifespan: 1700, frequency: 55, duration: 4200 }, DEPTH.front + 31);
    if (this.homeward) return; this.homeward = this.button(this.edgeRight() - size.button / 2, 720 - size.edge - size.button / 2, 'ico_reerka', () => this.scene.start('reerka'), 1.15); this.tweens.add({ targets: this.homeward, angle: { from: -4, to: 4 }, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  }
  protected override tapWorld(x: number): void { if (this.skip) { this.hurry = true; this.skip(); } super.tapWorld(x); }
}
