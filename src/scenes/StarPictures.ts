import type Phaser from 'phaser';
import { riddles } from '../content';
import { sound } from '../audio';
import type { Rig } from '../rig/Rig';
import { DEPTH } from './Land';
import type { Target } from './Level';
import { CAMEL, FISH, OnTheRoad, type StarPicture } from './OnTheRoad';

const LOOSE: StarPicture = { x: 566, y: 212, k: 0.27, ...CAMEL }, DONE: StarPicture = { x: 1172, y: 196, k: 0.28, ...FISH }, BIG: StarPicture = { x: 705, y: 170, k: 1, ...CAMEL };
const FEW = { x: 846, y: 236 }, BRIGHT = { x: 1030, y: 232 };
/** Jidka 3. Join the stars into a camel, find the brightest one, and see what is already up there. */
export class StarPictures extends OnTheRoad {
  private goat!: Rig; private sheep!: Rig; private few!: Phaser.GameObjects.Image[]; private dots!: Phaser.GameObjects.Image[]; private fish!: Phaser.GameObjects.Image[]; private bright!: Phaser.GameObjects.Image; private sky: Phaser.GameObjects.Image[] = [];
  constructor() { super('jidka_3'); }
  protected build(): void {
    this.look = 1000; this.bubbleY = 384; this.spot = { ayeeyo: 600, home: 728, nirig: 850 }; this.counter({ x: 1244, y: 712, gap: 72, most: 5 }, { x: 1412, y: 560 }); this.road();
    const put = (p: StarPicture) => p.points.map(([x, y], i) => this.star(p.x + x * p.k, p.y + y * p.k, 0.24 + (i % 2) * 0.05));
    this.dots = put(LOOSE); this.fish = put(DONE); this.few = [[-34, 20], [0, -30], [36, 16], [-8, 34], [30, -20]].map(([x, y]) => this.add.image(FEW.x + x!, FEW.y + y!, 'jidka_props', 'star1').setScale(0.3).setDepth(DEPTH.back + 49)); this.glow(BRIGHT.x, BRIGHT.y, 110, 0xffe9b0, 0.6).setDepth(DEPTH.back + 48); this.bright = this.star(BRIGHT.x, BRIGHT.y, 1.35); this.sky = [...this.dots, ...this.fish, ...this.few, this.bright]; this.trace(DONE);
    this.target({ phrase: 'xiddigaha_isku_xir', key: 'dots', at: () => ({ x: 646, y: 240 }), w: 180, h: 140 }); this.heap({ kind: 'star', ...FEW, w: 150, h: 140, frames: ['star1'], scale: 0.72 }); this.target({ phrase: 'xiddigta_dhalaalka', key: 'bright', at: () => BRIGHT, w: 150, h: 150 }); this.target({ phrase: 'maxaad_aragtaa', key: 'fish', at: () => ({ x: 1253, y: 228 }), w: 196, h: 140 });
    this.goat = this.dim(this.actor('goat_black', 1010, 646, 0.74), 0); this.sheep = this.dim(this.actor('sheep_red', 1170, 640, 0.74), 0).face(-1); this.glow(1090, 600, 230, 0xffc877, 0.32).setDepth(DEPTH.actors + 600);
    this.target({ phrase: 'rida_madow', at: () => ({ x: 1010, y: 580 }), w: 140, h: 130 }); this.target({ phrase: 'laxda_cas', at: () => ({ x: 1170, y: 580 }), w: 140, h: 130 });
    this.ayeeyo = this.dim(this.actor('ayeeyo', 600, 654, 0.84)); this.child = this.dim(this.actor('child', 728, 690, 0.78)); this.nirig = this.dim(this.actor('nirig', 850, 664, 0.5)); this.carry();
    const b = this.add.image(1424, 408, 'jidka_props', 'bead_star').setScale(0.42).setDepth(DEPTH.back + 49);
    this.secret(b, 1424, 408, () => { sound.bead(); this.tweens.add({ targets: b, scale: 0.9, angle: 180, duration: 480, yoyo: true, ease: 'Sine.inOut', onComplete: () => b.setScale(0.42).setAngle(0) }); });
  }
  protected async before(): Promise<void> { this.sweep(); await this.home(); this.child.face(1); this.nirig.face(1); }
  private dimSky(on: boolean): void { this.sky.forEach((s) => s.setVisible(!on)); this.lines.setVisible(!on); }
  private async visit(r: Rig, a: Rig): Promise<void> { await this.go(r, a.x - 96, 300); r.face(1); sound.bleat(a === this.sheep); a.play('happy', 1200); await this.show(r, 'happy', 1200); }
  private async marvel(phrase: string): Promise<void> {
    if (phrase === 'xiddigta_dhalaalka') { sound.star(7); this.flash(this.bright, 1.8); } else { this.fish.forEach((s, i) => this.time.delayedCall(i * 80, () => { sound.star(i); this.flash(s, 2); })); this.tweens.add({ targets: this.lines, alpha: 0.35, duration: 260, yoyo: true, repeat: 2 }); sound.splash(); }
    await this.wait(900); this.cheer(); await this.wait(1100);
  }
  protected async demo(phrase: string): Promise<void> {
    await this.say(phrase, false, true); if (this.asksCount(phrase)) { await this.demoCount(phrase); return; } this.nirig.play('call'); sound.bell(); await this.wait(400);
    if (phrase === 'rida_madow' || phrase === 'laxda_cas') await this.visit(this.nirig, phrase === 'rida_madow' ? this.goat : this.sheep);
    else if (phrase === 'xiddigaha_isku_xir') { for (const [i, s] of this.dots.entries()) { sound.star(i); this.flash(s, 2); this.lines.clear(); this.trace(DONE); this.trace(LOOSE, i); await this.wait(190); } this.cheer(); await this.wait(1100); this.lines.clear(); this.trace(DONE); } else await this.marvel(phrase);
    void this.home();
  }
  protected async right(phrase: string): Promise<void> {
    if (this.asksCount(phrase)) { await this.counted(); return; }
    if (phrase === 'xiddigaha_isku_xir') { this.dimSky(true); await this.join(BIG); this.dimSky(false); } else if (phrase === 'rida_madow' || phrase === 'laxda_cas') await this.visit(this.child, phrase === 'rida_madow' ? this.goat : this.sheep); else await this.marvel(phrase);
  }
  protected async wrong(t: Target, asked: string): Promise<void> {
    if (this.asksCount(asked) && t.key === 'ready') { await this.miscounted(asked); return; }
    const a = t.phrase === 'rida_madow' ? this.goat : t.phrase === 'laxda_cas' ? this.sheep : undefined; if (a) { await this.go(this.child, a.x - 96, 300); a.play('surprised', 900); } else sound.star(0);
    this.ayeeyo.play('thinking', 1000); await this.show(this.child, 'thinking', 1000); await this.home(); this.child.face(1);
  }
  protected override async lead(t: Target): Promise<void> {
    const list = { dots: this.dots, bright: [this.bright], fish: this.fish, heap_star: this.few }[t.key ?? '']; if (!list) { await super.lead(t); return; } this.nirig.face(t.at().x - this.nirig.x || 1).play('call'); sound.bell(); list.forEach((s) => this.flash(s, 1.7)); await this.wait(1000); this.nirig.play('idle');
  }
  protected async gather(): Promise<void> { this.sweep(); await this.home(); this.child.face(-1); }
  /** The place for the family's riddles, told under the stars. Until the owner has written them, nothing is said here. */
  protected override async after(): Promise<void> { for (const r of riddles) { await this.say(r.id, false, true); await this.wait(900); } }
}
