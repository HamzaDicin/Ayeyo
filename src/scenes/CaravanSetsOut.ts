import { sound } from '../audio';
import type { Rig } from '../rig/Rig';
import { DEPTH } from './Land';
import type { Target } from './Level';
import { OnTheRoad } from './OnTheRoad';

const CAMELS = 628, ROPE = 775, BELL = 890, HOME = 1004, AYEEYO = 1130, STONE = 1272, AHEAD = 1408;
/** Jidka 1. The caravan sets out by the light of one lantern, and sometimes everybody listens to the night. */
export class CaravanSetsOut extends OnTheRoad {
  private camels!: Rig[]; private rope!: Phaser.GameObjects.Image; private line!: Phaser.GameObjects.Graphics; private leading = false; private moved = false;
  constructor() { super('jidka_1'); }
  protected build(): void {
    this.look = 1000; this.bubbleY = 222; this.leading = false; this.moved = false; this.road({ x: 1560, y: 160 }); this.spot = { ayeeyo: AYEEYO, home: HOME, nirig: BELL };
    this.prop('branch', 1236, 606, 1, 1.02, DEPTH.actors + 540); const owl = this.prop('owl', 1300, 366, 1, 0.56, DEPTH.actors + 541);
    this.camels = [this.dim(this.actor('geel', CAMELS - 120, 622, 0.62), 2), this.dim(this.actor('geel', CAMELS, 640, 0.66), 1)]; this.rope = this.prop('rope', ROPE, 652, 1, 0.92); this.line = this.add.graphics().setDepth(DEPTH.actors + 660);
    this.prop('milestone', STONE, 648, 1, 0.95); this.glow(STONE, 590, 90, 0xffc877, 0.4).setDepth(DEPTH.actors + 649);
    // The road goes on: stones that get smaller, and a far light.
    for (const [x, y, k] of [[1350, 694, 0.8], [1384, 662, 0.66], [1406, 636, 0.52], [1416, 616, 0.4]] as const) this.prop('step', x, y, 1, k, DEPTH.ground + 5).setTint(0x9aa6d8); this.prop('cairn', 1420, 602, 1, 0.5, DEPTH.actors + 560).setTint(0x8a96cc);
    this.target({ phrase: 'geela_eeg', at: () => ({ x: CAMELS - 24, y: 520 }), w: 180, h: 200 }); this.target({ phrase: 'geela_hoggaami', key: 'rope', at: () => ({ x: ROPE, y: 594 }), w: 116, h: 140 }); this.target({ phrase: 'aamus_dhegayso', key: 'bell', at: () => ({ x: BELL, y: 580 }), w: 116, h: 150 });
    this.target({ phrase: 'i_raac', at: () => ({ x: AYEEYO, y: 530 }), w: 132, h: 250 }); this.target({ phrase: 'istaag', key: 'stone', at: () => ({ x: STONE, y: 590 }), w: 122, h: 140 }); this.target({ phrase: 'toos_u_soco', key: 'ahead', at: () => ({ x: AHEAD, y: 622 }), w: 130, h: 170 });
    this.nirig = this.dim(this.actor('nirig', BELL, 660, 0.52)); this.child = this.dim(this.actor('child', HOME, 690, 0.78)); this.ayeeyo = this.dim(this.actor('ayeeyo', AYEEYO, 654, 0.84)); this.carry();
    this.secret(owl, 1300, 330, () => { owl.setFrame('owl_asleep'); sound.owl(); this.tweens.add({ targets: owl, angle: { from: -7, to: 7 }, duration: 210, yoyo: true, repeat: 3, onComplete: () => owl.setAngle(0).setFrame('owl') }); });
  }
  protected async before(): Promise<void> {
    if (this.moved) { this.moved = false; await this.curtain(() => { this.line.clear(); this.put(this.child, HOME, 690, 0.78); this.put(this.nirig, BELL, 660, 0.52); this.put(this.ayeeyo, AYEEYO, 654, 0.84); this.put(this.camels[0]!, CAMELS - 120, 622, 0.62); this.put(this.camels[1]!, CAMELS, 640, 0.66); this.rope.setVisible(true); }, [22, 28, 66]); }
    await this.home(); this.child.face(1); this.nirig.face(1); this.bellRings();
  }
  /** The little bell never quite keeps still, until somebody asks for quiet. */
  private bellRings(): void { sound.bell(); this.tweens.add({ targets: this.nirig, angle: { from: -2, to: 2 }, duration: 90, yoyo: true, repeat: 3, onComplete: () => this.nirig.setAngle(0) }); }
  private async act(phrase: string, by: Rig): Promise<void> {
    const mine = by === this.child;
    if (phrase === 'geela_eeg') { await this.go(by, CAMELS + 150, 300); by.face(-1); this.camels.forEach((c) => c.play('happy', 1300)); sound.camel(); await this.show(by, 'happy', 1300); }
    else if (phrase === 'geela_hoggaami') {
      await this.go(by, ROPE + 40, 300); sound.rustle(); this.rope.setVisible(false); this.leading = mine; const go = mine ? by : this.camels[1]!; await this.wait(250); this.moved = true;
      void this.go(this.camels[0]!, CAMELS + 30, 95); void this.go(this.camels[1]!, CAMELS + 150, 95); if (mine) { sound.bell(); await this.go(go, HOME + 20, 120); } else { await this.go(by, HOME, 120); } this.leading = false; this.line.clear(); sound.camel(); this.camels.forEach((c) => c.play('happy', 1100)); await this.show(by, 'happy', 1100);
    } else if (phrase === 'aamus_dhegayso') {
      if (mine) { await this.go(by, BELL + 92, 260); by.face(-1); } this.nirig.play('sit'); await this.wait(900); sound.owl(); for (const r of [this.child, this.ayeeyo]) r.play('surprised', 900); await this.wait(1500); this.cheer(1000); await this.wait(1000);
    } else if (phrase === 'i_raac') { this.moved = true; void this.go(this.ayeeyo, AYEEYO + 260, 130); await this.wait(420); if (mine) void this.go(this.nirig, BELL + 230, 135); await this.go(by, HOME + 230, 135); this.cheer(1000); await this.wait(900); }
    else if (phrase === 'istaag') { await this.go(by, STONE - 78, 300); sound.star(2); by.face(1).play('idle'); await this.wait(1100); this.ayeeyo.play('happy', 1000); await this.show(by, 'happy', 1000); }
    else { this.moved = true; await this.go(by, 1340, 300); await this.roam(by, 1410, 616, by.scaleY * 0.62, 1100); await this.show(by, 'happy', 900); }
  }
  protected async demo(phrase: string): Promise<void> { await this.say(phrase, false, true); if (phrase !== 'aamus_dhegayso') this.nirig.play('call'); sound.bell(); await this.wait(350); await this.act(phrase, this.nirig); }
  protected async right(phrase: string): Promise<void> { await this.act(phrase, this.child); if (phrase === 'aamus_dhegayso') this.nirig.play('idle'); }
  protected async wrong(t: Target): Promise<void> {
    const at = t.at(); await this.go(this.child, at.x + (at.x > this.child.x ? -92 : 92), 300); this.child.face(at.x - this.child.x); if (t.key === 'rope') this.shake(this.rope); if (t.key === 'bell') this.bellRings();
    this.ayeeyo.play('thinking', 1000); await this.show(this.child, 'thinking', 1000); await this.home(); this.child.face(1);
  }
  protected async gather(): Promise<void> { await this.before(); void this.go(this.nirig, HOME - 210, 260); await this.show(this.child, 'happy', 700); }
  protected override tick(dt: number): void {
    super.tick(dt); if (!this.leading) return; const h = this.child.point('armN', 82, 190); const n = this.camels[1]!.point('head', 334, 104); this.line.clear().lineStyle(5, 0xe8d29a, 1).lineBetween(h.x, h.y, (h.x + n.x) / 2, Math.max(h.y, n.y) + 20).lineBetween((h.x + n.x) / 2, Math.max(h.y, n.y) + 20, n.x, n.y);
  }
}
