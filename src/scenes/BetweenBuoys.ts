import { sound } from '../audio';
import { AtSea } from './AtSea';
import type { Target } from './Level';

/** Xeebta 2. Clear water: her voice steers the dhow between the buoys. */
export class BetweenBuoys extends AtSea {
  constructor() { super('xeebta_2'); }
  protected build(): void {
    this.look = 1000; this.bubbleY = 226; this.sea(0); this.helm(); this.ways(() => true, (way) => way);
    this.prop('point', 584, 742, 1, 1); this.things.set('anchor', this.prop('anchor', 1290, 712, 1, 0.92));
    this.target({ phrase: 'istaag', key: 'anchor', at: () => ({ x: 1290, y: 654 }), w: 124, h: 124 }); this.target({ phrase: 'shiraaca_kor', key: 'sail', at: () => ({ x: 1000, y: 540 }), w: 168, h: 150 }); this.target({ phrase: 'kaalay', at: () => ({ x: 590, y: 628 }), w: 136, h: 130 });
    this.ayeeyo = this.actor('ayeeyo', 590, 652, 0.52).setDepth(2000); this.nirig = this.actor('nirig', 975, 660, 0.36); this.child = this.actor('child', 1028, 660, 0.42); this.aboard(this.nirig, -38); this.aboard(this.child, 32);
    const d = this.prop('dolphin', 1165, 640, 1, 0.62); d.setCrop(0, 0, d.frame.width, d.frame.height * 0.42);
    this.secret(d, 1165, 612, () => { d.setCrop(); this.spray(1165, 632); this.tweens.add({ targets: d, y: 560, angle: { from: -16, to: 20 }, duration: 520, yoyo: true, ease: 'Sine.out', onComplete: () => { d.setY(640).setAngle(0).setCrop(0, 0, d.frame.width, d.frame.height * 0.42); this.spray(1165, 632, 6); } }); });
  }
  protected async before(phrase: string): Promise<void> { this.hoist(phrase === 'shiraaca_kor' ? 0 : 1); await this.reset(); this.child.play('idle').face(1); this.nirig.play('idle').face(1); if (phrase === 'shiraaca_kor') await this.wait(500); }
  protected async demo(phrase: string): Promise<void> {
    await this.say(phrase, false, true); this.nirig.play('call'); sound.bell(); this.bob(phrase); await this.wait(700);
    if (this.isWay(phrase)) await this.steer(phrase); else { await this.act(phrase); await this.wait(300); }
  }
  private async act(phrase: string): Promise<void> {
    if (phrase === 'istaag') { const a = this.things.get('anchor')!; sound.splash(); this.tweens.add({ targets: a, y: 742, duration: 260, yoyo: true, hold: 500, ease: 'Sine.in' }); this.hoist(0.2); this.rockBoat(); this.cheer(1200); await this.wait(1200); this.hoist(1); }
    else if (phrase === 'shiraaca_kor') { this.hoist(1); this.streaks(); await this.wait(700); this.cheer(1100); await this.wait(1000); }
    else { const h = this.berth; await this.sail(780, 700, h.k, 900); this.cheer(1100); await this.wait(1000); await this.sail(h.x, h.y, h.k, 700); }
  }
  protected async right(phrase: string): Promise<void> { if (this.isWay(phrase)) await this.steer(phrase); else await this.act(phrase); }
  protected async wrong(t: Target): Promise<void> {
    if (this.isWay(t.key)) { await this.stray(t.key, false); return; }
    const o = this.things.get(t.key ?? ''); if (o) this.shake(o); else this.rockBoat(); this.ayeeyo.play('thinking', 1000); await this.show(this.child, 'thinking', 1000);
  }
  protected async gather(): Promise<void> { await this.sail(800, 706, 0.7, 1100); this.child.face(-1); }
}
