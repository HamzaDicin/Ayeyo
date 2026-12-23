import Phaser from 'phaser';
import { app } from '../app';
import { sound } from '../audio';
import type { Rig } from '../rig/Rig';
import { DEPTH } from './Land';
import { type Target } from './Level';
import { Errands } from './Errands';

const AYEEYO = 600, MILK = 738, WATER = 852, MAT = 795, HEARTH = 962;
const GOATS = { rida_lis: ['goat_spotted', 1182], rida_cad: ['goat_white', 1310], rida_madow: ['goat_black', 1436] } as const;
type GoatPhrase = keyof typeof GOATS;

/** Reerka 3. Milk the goat, bring the milk, light the fire: the child hears which job is meant. */
export class MilkAndFire extends Errands {
  private goats!: Record<GoatPhrase, Rig>; private milk!: Phaser.GameObjects.Image; private water!: Phaser.GameObjects.Image; private busy = '';
  constructor() { super('reerka_3'); }
  protected build(): void {
    this.look = 1000; this.busy = ''; this.spot = { ayeeyo: AYEEYO, home: 1066, nirig: 1560 };
    this.camp({ hearth: HEARTH, aqal: 640, dhiil: 0, lit: false, tree: 1760 });
    this.prop('mat', MAT, 720, 1, 1, DEPTH.actors + 600);
    this.milk = this.prop('milk', MILK, 622, 1, 0.95); this.water = this.prop('water', WATER, 624, 1, 0.92);
    this.prop('bowl', GOATS.rida_lis[1] - 4, 696, 1, 0.8, DEPTH.actors + 672);
    this.ayeeyo = this.actor('ayeeyo', AYEEYO, 652, 0.92); this.nirig = this.actor('nirig', this.spot.nirig, 640, 0.74).face(-1); this.child = this.actor('child', this.spot.home, 700, 0.92).face(-1);
    this.goats = Object.fromEntries(Object.entries(GOATS).map(([p, [id, x]]) => [p, this.actor(id, x, 676, 0.8).face(-1).play('thinking')])) as Record<GoatPhrase, Rig>;
    this.target({ phrase: 'kaalay', at: () => ({ x: AYEEYO, y: 510 }), w: 150, h: 290 });
    this.target({ phrase: 'caano_ii_keen', at: () => ({ x: MILK, y: 570 }), w: 114, h: 120 });
    // Water looks much like milk in the evening light: a harder choice, only for those who know the milk already.
    const hard = (app.store.child.memory.caano_ii_keen?.strength ?? 0) >= 2; if (!hard) this.water.setVisible(false);
    this.target({ phrase: 'biyo_ii_keen', at: () => ({ x: WATER, y: 570 }), w: 114, h: 120, on: () => hard });
    this.target({ phrase: 'fadhiiso', at: () => ({ x: MAT, y: 694 }), w: 250, h: 112 });
    this.target({ phrase: 'dabka_shid', at: () => ({ x: HEARTH, y: 620 }), w: 128, h: 140 });
    for (const p of Object.keys(GOATS) as GoatPhrase[]) this.target({ phrase: p, at: () => ({ x: GOATS[p][1], y: 610 }), w: 126, h: 170, key: GOATS[p][0], on: () => this.busy !== p });
    this.prop('woodpile', 1300, 736, 1, 0.72, DEPTH.actors + 712); const beetle = this.add.image(1318, 694, 'reerka_props', 'beetle').setScale(0.42).setDepth(DEPTH.actors + 713);
    this.secret(beetle, 1310, 738, () => { sound.rustle(); this.tweens.add({ targets: beetle, y: 678, angle: { from: -14, to: 14 }, duration: 110, yoyo: true, repeat: 5, onComplete: () => beetle.setAngle(0) }); });
    this.plants([['fg_grass', 1690, 0.8], ['fg_aloe', 2010, 1]]);
  }
  protected override poke(t: Target): void { if (t.key) sound.bleat(); else if (t.phrase === 'caano_ii_keen') this.shake(this.milk); else sound.tap(); }
  protected async before(phrase: string): Promise<void> {
    if (phrase === 'dabka_shid') await this.gust();
    if (phrase === 'kaalay' && this.child.x < AYEEYO + 300) await this.go(this.child, 1066, 280);
    await this.home(); this.child.face(-1);
  }
  private squirt(n: number): void {
    const g = this.goats.rida_lis; sound.milk(); g.play(n % 3 ? 'idle' : 'surprised');
    for (let i = 0; i < 4; i++) { const d = this.add.image(g.x + 2 + i, 642, 'common', 'dot').setTint(0xffffff).setScale(0.12, 0.3).setDepth(DEPTH.actors + 677); this.tweens.add({ targets: d, y: 672, delay: i * 45, duration: 130, onComplete: () => d.destroy() }); }
  }
  protected async demo(phrase: string): Promise<void> {
    const n = this.nirig; await this.say(phrase, false, true);
    if (phrase === 'rida_lis') { await this.go(n, GOATS.rida_lis[1] + 175, 300); n.face(-1).play('call'); await this.wait(500); for (let i = 1; i < 4; i++) { this.squirt(i); await this.wait(330); } await this.show(n, 'surprised', 900); }
    else if (phrase === 'caano_ii_keen') await this.fetch(n, this.milk, true);
    else if (phrase === 'dabka_shid') { await this.go(n, HEARTH + 190, 300); n.face(-1).play('call'); sound.wind(); await this.wait(800); this.setFire(true); await this.show(n, 'surprised', 1200); }
    else if (phrase in GOATS) { const g = this.goats[phrase as GoatPhrase]; await this.go(n, g.x + 170, 320); n.face(-1).play('call'); g.play('happy'); await this.wait(1100); g.play('thinking'); }
    else if (phrase === 'fadhiiso') { await this.go(n, MAT + 30, 300); await this.show(n, 'sit', 1500); }
    else { this.ayeeyo.play('call', 1500); await this.go(n, AYEEYO + 210, 300); await this.show(n, 'happy', 900); }
    void this.go(n, this.spot.nirig, 320);
  }
  protected async right(phrase: string): Promise<void> {
    const c = this.child;
    if (phrase === 'rida_lis') {
      const g = this.goats.rida_lis; await this.go(c, g.x + 74, 290); c.face(-1); g.play('idle');
      await this.work(g.x, 610, 6, (i) => { this.squirt(i); this.tweens.add({ targets: c, scaleY: { from: 0.89, to: 0.92 }, duration: 160 }); });
      g.play('happy', 1100); this.ayeeyo.play('happy', 1200); sound.bleat(); await this.show(c, 'happy', 1200); g.play('thinking');
    } else if (phrase === 'caano_ii_keen') await this.fetch(c, this.milk, true);
    else if (phrase === 'biyo_ii_keen') await this.fetch(c, this.water, true);
    else if (phrase === 'dabka_shid') await this.rubFire(HEARTH);
    else if (phrase in GOATS) await this.walkGoat(phrase as GoatPhrase, true);
    else if (phrase === 'fadhiiso') await this.sitDown(MAT); else await this.come();
  }
  private async walkGoat(p: GoatPhrase, like: boolean): Promise<void> {
    const g = this.goats[p]; const x = GOATS[p][1]; this.busy = p; await this.go(this.child, x - 90, 300); sound.bleat(p === 'rida_madow');
    if (like) { void this.go(this.child, AYEEYO + 240, 250); await this.go(g, AYEEYO + 130, 240); await Promise.all([this.show(this.ayeeyo, 'happy', 1000), this.show(g, 'happy', 1000)]); await this.go(g, x, 330); }
    else { g.play('surprised'); await this.show(this.child, 'thinking', 900); }
    g.face(-1).play('thinking'); this.busy = '';
  }
  protected async wrong(t: Target): Promise<void> {
    const c = this.child;
    if (t.phrase in GOATS) await this.walkGoat(t.phrase as GoatPhrase, false);
    else if (t.phrase === 'caano_ii_keen') await this.fetch(c, this.milk, false); else if (t.phrase === 'biyo_ii_keen') await this.fetch(c, this.water, false);
    else if (t.phrase === 'dabka_shid') { await this.go(c, HEARTH + 90, 300); c.face(-1); await this.show(c, 'thinking', 900); }
    else if (t.phrase === 'fadhiiso') { await this.go(c, MAT, 290); await this.show(c, 'sit', 900); } else await this.come(false);
    await this.home(); c.face(-1);
  }
  protected async gather(): Promise<void> { void this.go(this.nirig, AYEEYO + 330, 330); await this.go(this.child, AYEEYO + 130, 280); this.child.face(-1); }
}
