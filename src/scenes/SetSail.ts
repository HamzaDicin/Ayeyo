import { sound } from '../audio';
import { AtSea } from './AtSea';
import { DEPTH } from './Land';
import type { Target } from './Level';

const BOAT = 1250;
/** Xeebta 1. Climb aboard, sail up, sail down. The sail always starts half way, so only her words say which way it goes. */
export class SetSail extends AtSea {
  constructor() { super('xeebta_1'); }
  protected build(): void {
    this.look = 1000; this.sea(500); this.spot = { ayeeyo: 662, home: 915, nirig: 745 }; this.bubbleY = 214; this.moor(BOAT); this.prop('quay', 510, 770, 1, 1, DEPTH.actors + 520); this.prop('seat', 806, 640, 1, 0.84, DEPTH.actors + 560);
    // The two ends of the rope: the block at the top of the mast, and the one at its foot.
    const rope = this.add.graphics().setDepth(DEPTH.actors + 494); rope.lineStyle(4, 0xe8d29a, 1).lineBetween(BOAT + 6, 226, BOAT + 6, 560); for (const y of [226, 540]) this.add.image(BOAT + 6, y, 'common', 'bead_white').setTint(0xc98b4e).setScale(0.62).setDepth(DEPTH.actors + 495);
    this.target({ phrase: 'shiraaca_kor', key: 'top', at: () => ({ x: BOAT, y: 262 }), w: 210, h: 150 }); this.target({ phrase: 'shiraaca_deji', key: 'foot', at: () => ({ x: BOAT, y: 476 }), w: 230, h: 122 }); this.target({ phrase: 'doonta_fuul', at: () => ({ x: BOAT + 20, y: 604 }), w: 370, h: 124 });
    this.target({ phrase: 'kaalay', at: () => ({ x: this.spot.ayeeyo, y: 490 }), w: 132, h: 260 }); this.target({ phrase: 'fadhiiso', at: () => ({ x: 806, y: 632 }), w: 150, h: 114 });
    this.ayeeyo = this.actor('ayeeyo', 662, 624, 0.8); this.nirig = this.actor('nirig', 745, 610, 0.46); this.child = this.actor('child', 915, 634, 0.76);
    // Somebody lives in the coil of rope.
    const crab = this.prop('crab', 556, 616, 1, 0.8, DEPTH.actors + 640); this.prop('coil', 556, 648, 1, 0.8, DEPTH.actors + 645);
    this.secret(crab, 556, 604, () => { sound.star(6); this.tweens.add({ targets: crab, y: 582, angle: { from: -8, to: 8 }, duration: 210, yoyo: true, repeat: 3, onComplete: () => crab.setY(616).setAngle(0) }); });
  }
  protected async before(phrase: string): Promise<void> { if (phrase.startsWith('shiraaca')) this.hoist(0.5); await this.ashore(this.child, 965, 634); await this.home(); this.child.face(1); }
  /** Three pulls on the rope. */
  private async pull(to: number): Promise<void> { await this.go(this.child, 972, 280); this.child.face(1); await this.work(1110, 430, 3, (i) => { sound.rustle(); this.rockBoat(); this.hoist(0.5 + (to - 0.5) * (i / 3)); this.child.play(i % 2 ? 'call' : 'idle'); }); await this.wait(400); }
  protected async demo(phrase: string): Promise<void> {
    const n = this.nirig; await this.say(phrase, false, true);
    if (phrase === 'doonta_fuul') { await this.go(n, 960, 320); await this.board(n, 60); await this.show(n, 'happy', 1100); await this.ashore(n, 955, 610); }
    else if (phrase.startsWith('shiraaca')) { await this.go(n, 945, 320); n.play('call'); sound.rustle(); this.hoist(phrase === 'shiraaca_kor' ? 1 : 0); await this.wait(900); await this.show(n, 'happy', 1100); this.hoist(0.5); await this.wait(500); }
    else { await this.go(n, phrase === 'kaalay' ? 800 : 806, 300); await this.show(n, phrase === 'kaalay' ? 'happy' : 'sit', 1300); }
    void this.home();
  }
  protected async right(phrase: string): Promise<void> {
    if (phrase === 'doonta_fuul') { await this.go(this.child, 965, 290); await this.board(this.child, 70); this.ayeeyo.play('happy', 1200); await this.show(this.child, 'happy', 1300); }
    else if (phrase === 'fadhiiso') await this.sitDown(806); else if (phrase === 'kaalay') await this.come();
    else { await this.pull(phrase === 'shiraaca_kor' ? 1 : 0); if (phrase === 'shiraaca_kor') this.streaks(); this.cheer(1200); await this.wait(1200); }
  }
  protected async wrong(t: Target): Promise<void> {
    if (t.phrase === 'doonta_fuul') { await this.go(this.child, 965, 290); await this.board(this.child, 70); await this.show(this.child, 'thinking', 900); await this.ashore(this.child, 965, 634); }
    else if (t.phrase === 'kaalay') await this.come(false); else if (t.phrase === 'fadhiiso') { await this.go(this.child, 806, 280); this.child.play('sit'); await this.show(this.ayeeyo, 'thinking', 900); this.child.play('idle'); }
    else { sound.rustle(); this.hoist(t.phrase === 'shiraaca_kor' ? 0.68 : 0.32); await this.show(this.child, 'thinking', 900); this.hoist(0.5); }
    await this.home(); this.child.face(1);
  }
  protected async gather(): Promise<void> { await this.ashore(this.child, 965, 634); this.hoist(1); void this.go(this.nirig, 925, 300); await this.go(this.child, 795, 280); this.child.face(-1); }
}
