import type Phaser from 'phaser';
import { sound } from '../audio';
import type { Rig } from '../rig/Rig';
import type { Mood } from '../rig/poses';
import { AtMarket } from './AtMarket';
import { DEPTH } from './Land';
import type { Target } from './Level';

interface Person { phrase: string; rig: Rig; mood: Mood; x: number }
/** Suuqa 1. Who gets which greeting? One seller is just waking up, one looks thoughtful, and one is on her way home. */
export class GoodMorningMarket extends AtMarket {
  private people!: Person[]; private rooster!: Phaser.GameObjects.Image; private arch!: Phaser.GameObjects.Image;
  constructor() { super('suuqa_1'); }
  protected build(): void {
    this.look = 1300; this.scenery(); this.spot = { ayeeyo: 890, home: 1015, nirig: 1085 }; this.counter({}, { x: 0, y: 0 });
    this.arch = this.prop('arch', 1690, 640, 1, 0.92, DEPTH.actors + 560);
    this.stall(1190, 668, 0.68, 'seller_woman', false); const sleepy = this.seller!; this.stall(1395, 668, 0.68, 'seller_man', false); const pensive = this.seller!; this.seller = undefined;
    this.rooster = this.prop('rooster', 1120, 452, 1, 0.62, DEPTH.actors + 670); const guest = this.actor('guest', 1545, 676, 0.72).face(1);
    this.people = [{ phrase: 'subax_wanaagsan', rig: sleepy, mood: 'sleep', x: 1190 }, { phrase: 'iska_warran', rig: pensive, mood: 'thinking', x: 1395 }, { phrase: 'nabad_gelyo', rig: guest, mood: 'call', x: 1545 }];
    this.ayeeyo = this.actor('ayeeyo', 890, 648, 0.88); this.nirig = this.actor('nirig', 1085, 600, 0.5).face(1); this.child = this.actor('child', 1015, 712, 0.84).face(1);
    this.toAyeeyo(); for (const p of this.people) this.target({ phrase: p.phrase, at: () => ({ x: p.x, y: 535 }), w: p.phrase === 'nabad_gelyo' ? 128 : 170, h: 230 }); this.target({ phrase: 'aan_suuqa_aadno', at: () => ({ x: 1692, y: 470 }), w: 160, h: 310 });
    this.friend('cat', 1300, 702, 0.6, { x: 1300, y: 676 }, (c) => { sound.star(6); this.peep(c, 0, -26); }, DEPTH.actors + 640);
    this.plants([['fg_sacks', 790, 0.95], ['fg_goods', 2270, 0.95]]);
  }
  protected async before(): Promise<void> { await this.home(); this.child.face(1); for (const p of this.people) if (p.rig.mood !== p.mood) p.rig.play(p.mood); }
  private crow(): void { sound.star(7); this.tweens.add({ targets: this.rooster, y: 436, angle: -8, duration: 160, yoyo: true, repeat: 1, onComplete: () => this.rooster.setPosition(1120, 452).setAngle(0) }); }
  /** Someone greets, and the one who is greeted answers with a smile. */
  private async greet(by: Rig, p: Person): Promise<void> {
    await this.go(by, p.x - (by === this.nirig ? 135 : 100), 290); by.face(1).play('call'); if (p.phrase === 'subax_wanaagsan') this.crow(); await this.wait(600); p.rig.play('happy'); by.play('happy'); sound.star(3); await this.wait(1100);
    if (p.phrase === 'nabad_gelyo') { by.play('call'); await this.go(p.rig, 1700, 210); this.tweens.add({ targets: p.rig, alpha: 0, duration: 260 }); await this.wait(420); p.rig.setPosition(p.x, p.rig.y).setAlpha(1).face(1).play('idle').emit('moved'); }
    by.play('idle');
  }
  private async enter(by: Rig): Promise<void> { await this.go(by, 1640, 330); by.face(1).play('happy'); sound.bell(); for (const p of this.people) p.rig.play('happy', 1000); this.ayeeyo.play('happy', 1200); await this.wait(1200); by.play('idle'); }
  protected async demo(phrase: string): Promise<void> { await this.say(phrase, false, true); const p = this.people.find((q) => q.phrase === phrase); if (p) await this.greet(this.nirig, p); else if (phrase === 'aan_suuqa_aadno') await this.enter(this.nirig); else await this.commonDemo(phrase); void this.home(); }
  protected async right(phrase: string): Promise<void> { const p = this.people.find((q) => q.phrase === phrase); if (p) { await this.greet(this.child, p); this.ayeeyo.play('happy', 900); } else if (phrase === 'aan_suuqa_aadno') await this.enter(this.child); else await this.common(phrase, true); }
  /** The wrong greeting: a puzzled look, and then everyone laughs kindly. */
  protected async wrong(t: Target): Promise<void> {
    const p = this.people.find((q) => q.phrase === t.phrase); if (p) { await this.go(this.child, p.x - 100, 290); this.child.face(1).play('call'); await this.wait(450); p.rig.play('surprised'); this.child.play('surprised'); await this.wait(700); p.rig.play('happy'); this.child.play('happy'); await this.wait(700); p.rig.play(p.mood); }
    else if (t.phrase === 'aan_suuqa_aadno') { this.shake(this.arch); await this.show(this.child, 'thinking', 900); } else await this.common(t.phrase, false);
    await this.home(); this.child.face(1);
  }
  protected override poke(t: Target): void { const p = this.people.find((q) => q.phrase === t.phrase); if (t.phrase === 'subax_wanaagsan') this.crow(); else if (p) sound.star(2); else sound.tap(); }
}
