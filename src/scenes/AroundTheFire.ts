import type Phaser from 'phaser';
import { sound } from '../audio';
import type { Rig } from '../rig/Rig';
import { DEPTH } from './Land';
import type { Target } from './Level';
import { OnTheRoad } from './OnTheRoad';

const TENT = 606, JAR = 738, AYEEYO = 812, POT = 884, FIRE = 996, MAT = 1120, SHEEP = 1172, HOME = 1258, NIRIG = 1400;
/** Jidka 5. The caravan rests. Everybody is looked after before they sleep. */
export class AroundTheFire extends OnTheRoad {
  private sheep!: Rig; private jar!: Phaser.GameObjects.Image; private pot!: Phaser.GameObjects.Image; private blanket!: Phaser.GameObjects.Image; private folded!: Phaser.GameObjects.Image; private bubbleOfSleep!: Phaser.GameObjects.Image; private inside = false;
  constructor() { super('jidka_5'); }
  protected build(): void {
    this.look = 1000; this.bubbleY = 236; this.inside = false; this.road({ x: 1180, y: 150 }); this.spot = { ayeeyo: AYEEYO, home: HOME, nirig: NIRIG };
    this.prop('tent', TENT, 628, 1, 0.92, DEPTH.actors + 560).setTint(0xb9b4e0); this.fireplace(FIRE, false); this.jar = this.prop('jar', JAR, 672, 1, 0.82); this.pot = this.prop('teapot', POT, 676, 1, 0.66); this.prop('mat', MAT, 738, 1, 0.86, DEPTH.actors + 600); this.folded = this.prop('folded', 1316, 706, 1, 0.5);
    this.target({ phrase: 'habeen_wanaagsan', key: 'tent', at: () => ({ x: TENT, y: 520 }), w: 170, h: 210 }); this.target({ phrase: 'biyo_ii_keen', key: 'jar', at: () => ({ x: JAR, y: 624 }), w: 112, h: 124 }); this.target({ phrase: 'shaah_ii_shub', key: 'pot', at: () => ({ x: POT, y: 640 }), w: 112, h: 112 }); this.target({ phrase: 'dabka_shid', key: 'fire', at: () => ({ x: FIRE, y: 622 }), w: 116, h: 130 });
    this.target({ phrase: 'dabka_ag_fadhiiso', key: 'mat', at: () => ({ x: MAT, y: 690 }), w: 140, h: 112 }); this.target({ phrase: 'ugu_dambayn_idaha', key: 'sheep', at: () => ({ x: SHEEP - 4, y: 556 }), w: 140, h: 124 }); this.target({ phrase: 'sheeko_ii_sheeg', key: 'child', at: () => ({ x: HOME, y: 610 }), w: 116, h: 170 }); this.target({ phrase: 'nirigga_dabool', key: 'nirig', at: () => ({ x: NIRIG, y: 632 }), w: 150, h: 130 });
    this.sheep = this.dim(this.actor('sheep_blackhead', SHEEP, 616, 0.72)).face(-1); this.nirig = this.dim(this.actor('nirig', NIRIG, 700, 0.62)).face(-1).play('sleep'); this.child = this.dim(this.actor('child', HOME, 704, 0.8)).face(-1); this.ayeeyo = this.dim(this.actor('ayeeyo', AYEEYO, 652, 0.84)); this.carry();
    this.blanket = this.prop('blanket', NIRIG + 26, 700, 1, 0.62, DEPTH.actors + 702).setVisible(false);
    const z = this.bubbleOfSleep = this.add.image(1366, 494, 'common', 'dot').setTint(0xcfe4ff).setScale(0.8).setAlpha(0.75).setDepth(DEPTH.actors + 703); this.tweens.add({ targets: z, scale: 1.7, duration: 1500, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    this.secret(z, 1366, 494, () => { sound.gulp(); z.setVisible(false); this.nirig.play('surprised', 900); void this.wait(1300).then(() => { z.setVisible(true); if (this.nirig.mood === 'idle') this.nirig.play('sleep'); }); });
  }
  protected override async home(): Promise<void> { if (this.child.mood === 'sit') this.child.play('idle'); if (Math.abs(this.child.x - HOME) > 12) await this.go(this.child, HOME, 290); this.child.face(-1); if (Math.abs(this.nirig.x - NIRIG) > 12) await this.go(this.nirig, NIRIG, 300); this.nirig.face(-1).play('sleep'); }
  protected async before(phrase: string): Promise<void> { await this.comeOut(); this.blanket.setVisible(false); this.folded.setVisible(true); this.bubbleOfSleep.setVisible(true); if (this.sheep.mood === 'sleep') this.sheep.play('idle'); if (phrase === 'dabka_shid') await this.gust(); else if (!this.fireOn && this.passed > 0) this.setFire(true); await this.home(); }
  private async goIn(r: Rig): Promise<void> { await this.go(r, TENT + 20, 340); this.inside = true; (r.getData('shadow') as Phaser.GameObjects.Image).setVisible(false); this.tweens.add({ targets: r, alpha: 0, duration: 320 }); await this.wait(340); }
  private async comeOut(): Promise<void> { if (!this.inside) return; this.inside = false; for (const r of [this.child, this.nirig]) if (r.alpha < 1) { (r.getData('shadow') as Phaser.GameObjects.Image).setVisible(true); this.tweens.add({ targets: r, alpha: 1, duration: 260 }); } await this.wait(280); }
  private async cover(): Promise<void> { const f = this.folded; const { x, y } = f; sound.rustle(); await new Promise<void>((ok) => { this.tweens.add({ targets: f, x: NIRIG, y: 600, angle: 12, duration: 420, ease: 'Sine.out', onComplete: () => { f.setPosition(x, y).setAngle(0).setVisible(false); ok(); } }); }); this.nirig.play('sleep'); const k = this.blanket.scaleX; this.blanket.setVisible(true); this.tweens.add({ targets: this.blanket, scaleY: { from: k * 0.3, to: k }, duration: 300, ease: 'Back.out' }); sound.star(3); await this.wait(700); }
  private async act(phrase: string, r: Rig): Promise<void> {
    const mine = r === this.child;
    switch (phrase) {
      case 'dabka_shid': if (mine) await this.rubFire(FIRE); else { await this.go(r, FIRE + 170, 320); r.face(-1).play('call'); sound.wind(); await this.wait(600); this.setFire(true); await this.show(r, 'happy', 1000); } break;
      case 'biyo_ii_keen': await this.fetch(r, this.jar, true); break; case 'shaah_ii_shub': await this.fetch(r, this.pot, true); break;
      case 'dabka_ag_fadhiiso': if (mine) await this.sitDown(MAT); else { await this.go(r, MAT, 320); await this.show(r, 'sit', 1400); } break;
      case 'ugu_dambayn_idaha': await this.go(r, SHEEP + (mine ? 80 : 150), 280); r.face(-1); sound.bleat(true); this.sheep.play('sleep'); await this.wait(500); await this.show(r, 'happy', 1100); break;
      case 'nirigga_dabool': if (mine) await this.go(r, 1300, 260); r.face(1); await this.cover(); this.ayeeyo.play('happy', 1000); if (mine) await this.show(r, 'happy', 1000); else await this.wait(900); break;
      // The child tells, and Ayeeyo listens.
      case 'sheeko_ii_sheeg': this.child.play('talk'); for (let i = 0; i < 7; i++) { sound.star([0, 2, 1, 3, 2, 4, 5][i]!); const s = this.add.image(this.child.x - 30, this.child.y - 170, 'common', 'star').setScale(0.3).setDepth(DEPTH.front); this.tweens.add({ targets: s, x: this.ayeeyo.x + 60, y: this.ayeeyo.y - 200, scale: 0.1, duration: 1100, ease: 'Sine.inOut', onComplete: () => s.destroy() }); await this.wait(230); } this.child.play('idle'); this.ayeeyo.play('happy', 1200); await this.show(this.child, 'happy', 1200); break;
      default: await this.goIn(r); sound.star(1); this.ayeeyo.play('sleep'); await this.wait(1100); this.ayeeyo.play('idle'); await this.comeOut();
    }
  }
  protected async demo(phrase: string): Promise<void> { await this.say(phrase, false, true); this.bubbleOfSleep.setVisible(false); this.nirig.play('call'); sound.bell(); await this.wait(450); await this.act(phrase, this.nirig); }
  protected async right(phrase: string): Promise<void> { await this.act(phrase, this.child); }
  protected async wrong(t: Target): Promise<void> {
    if (t.key === 'child') { await this.show(this.child, 'surprised', 700); } else { const at = t.at(); await this.go(this.child, at.x + (at.x > HOME ? -100 : 86), 320); this.child.face(at.x - this.child.x); if (t.key === 'jar') this.shake(this.jar); if (t.key === 'pot') this.shake(this.pot); if (t.key === 'sheep') { sound.bleat(true); this.sheep.play('surprised', 900); } }
    this.ayeeyo.play('thinking', 1000); await this.show(this.child, 'thinking', 1000); await this.home();
  }
  protected override async lead(t: Target): Promise<void> {
    this.bubbleOfSleep.setVisible(false); if (t.key === 'nirig') { this.nirig.play('call'); this.shake(this.folded); sound.bell(); await this.wait(1000); this.nirig.play('sleep'); return; }
    if (t.key === 'child') { await this.go(this.nirig, HOME + 130, 300); this.nirig.face(-1).play('call'); sound.bell(); return; } await super.lead(t);
  }
  protected async gather(): Promise<void> { await this.comeOut(); this.setFire(true); await this.home(); await this.go(this.child, MAT + 20, 260); this.child.face(-1); }
}
