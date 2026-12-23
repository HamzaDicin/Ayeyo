import Phaser from 'phaser';
import { app } from '../app';
import { sound } from '../audio';
import type { Rig } from '../rig/Rig';
import { DEPTH } from './Land';
import { type Target } from './Level';
import { Errands } from './Errands';

const AYEEYO = 1500, MILK = 1632, WATER = 1746, NIRIG = 1880, BUSH = 2095, CAMEL = 2280;
const FIELD = [2070, 2195] as const;

/** Reerka 4. The nirig is hungry. In the pasture the child finds the sheep, the goats and the camel that Ayeeyo names. */
export class HungryNirig extends Errands {
  private milk!: Phaser.GameObjects.Image; private water!: Phaser.GameObjects.Image; private bush!: Phaser.GameObjects.Image; private red!: Rig; private other!: Rig; private camel!: Rig; private bird!: Phaser.GameObjects.Image; private peek = 0; private out = false;
  constructor() { super('reerka_4'); }
  protected build(): void {
    this.look = 1900; this.peek = 0; this.out = false; this.spot = { ayeeyo: AYEEYO, home: 1978, nirig: NIRIG };
    this.camp({ hearth: 1010, tree: 1330 }); const m = app.store.child.memory;
    this.milk = this.prop('milk', MILK, 622, 1, 0.95); this.water = this.prop('water', WATER, 624, 1, 0.92);
    this.bush = this.prop('bush', BUSH, 590, 1, 0.86, DEPTH.actors + 588);
    this.ayeeyo = this.actor('ayeeyo', AYEEYO, 652, 0.92); this.nirig = this.actor('nirig', NIRIG, 650, 0.68).face(-1);
    this.camel = this.actor('geel', CAMEL, 640, 0.72).face(-1);
    // Beside it stands a goat at first; later a sheep of another colour, which only the last word tells apart.
    this.other = this.actor((m.laxda_cas?.strength ?? 0) >= 2 ? 'sheep_blackhead' : 'goat_spotted', FIELD[1], 704, 0.8).face(-1).play('thinking'); this.red = this.actor('sheep_red', FIELD[0], 704, 0.8).face(-1).play('thinking');
    this.child = this.actor('child', this.spot.home, 706, 0.9).face(1);
    this.target({ phrase: 'kaalay', at: () => ({ x: AYEEYO, y: 510 }), w: 150, h: 290 });
    this.target({ phrase: 'caano_ii_keen', at: () => ({ x: MILK, y: 575 }), w: 114, h: 124 });
    this.target({ phrase: 'biyo_ii_keen', at: () => ({ x: WATER, y: 575 }), w: 114, h: 124 });
    this.target({ phrase: 'nirigga_caano', at: () => ({ x: this.nirig.x, y: 560 }), w: 150, h: 200, on: () => Math.abs(this.nirig.x - NIRIG) < 30 });
    this.target({ phrase: 'riyaha_raadi', at: () => ({ x: BUSH, y: 520 }), w: 190, h: 120, on: () => !this.out });
    this.target({ phrase: 'laxda_cas', at: () => ({ x: this.red.x, y: 650 }), w: 128, h: 124 });
    this.target({ phrase: 'other_sheep', at: () => ({ x: this.other.x, y: 650 }), w: 128, h: 124 });
    this.target({ phrase: 'geela_eeg', at: () => ({ x: CAMEL, y: 575 }), w: 176, h: 200 });
    this.bird = this.add.image(CAMEL + 14, 442, 'reerka_props', 'bird').setScale(0.55).setOrigin(0.5, 1).setDepth(this.camel.depth + 1);
    this.secret(this.bird, CAMEL + 14, 408, () => { sound.star(6); this.tweens.add({ targets: this.bird, y: 370, angle: -12, duration: 340, yoyo: true, hold: 500, ease: 'Sine.inOut', onComplete: () => this.bird.setAngle(0) }); });
    this.plants([['fg_aloe', 1560, 0.9], ['fg_grass', 2920, 0.8]]);
  }
  protected override poke(t: Target): void { if (t.phrase === 'riyaha_raadi') { sound.rustle(); this.shake(this.bush); } else if (t.phrase === 'nirigga_caano') sound.bell(); else if (/sheep|laxda/.test(t.phrase)) sound.bleat(); else sound.tap(); }
  protected async before(phrase: string): Promise<void> {
    const c = this.child; const jobs: Promise<unknown>[] = [];
    // The two sheep change places, so a place never tells the answer.
    if (phrase === 'laxda_cas') { const swap = Math.random() < 0.5; const [a, b] = swap ? [FIELD[1], FIELD[0]] : FIELD; jobs.push(...([[this.red, a], [this.other, b]] as const).map(async ([r, x]) => { await this.go(r, x, 210); r.face(-1).play('thinking'); })); }
    await Promise.all([this.home(), ...jobs]);
    if (phrase === 'nirigga_caano') { await this.go(this.nirig, NIRIG, 300); this.nirig.face(-1).play('thinking'); sound.gulp(); }
    c.face(1);
  }
  /** The nirig cannot walk to itself. */
  protected override async lead(t: Target): Promise<void> { if (t.phrase === 'nirigga_caano') { await this.go(this.nirig, NIRIG, 330); this.nirig.face(-1).play('call'); sound.bell(); } else await super.lead(t); }
  protected async demo(phrase: string): Promise<void> {
    const n = this.nirig; await this.say(phrase, false, true);
    if (phrase === 'nirigga_caano') { n.play('call'); sound.bell(); await this.wait(700); await this.feed(this.ayeeyo, false); }
    else if (phrase === 'caano_ii_keen') await this.fetch(n, this.milk, true); else if (phrase === 'biyo_ii_keen') await this.fetch(n, this.water, true);
    else if (phrase === 'kaalay') { this.ayeeyo.play('call', 1500); await this.go(n, AYEEYO + 215, 300); await this.show(n, 'happy', 900); }
    else { const x = { geela_eeg: CAMEL - 190, laxda_cas: this.red.x - 150, riyaha_raadi: BUSH - 190 }[phrase] ?? NIRIG; await this.go(n, x, 300); n.face(1).play('call'); sound.bell(); if (phrase === 'laxda_cas') this.red.play('happy', 1100); if (phrase === 'geela_eeg') this.camel.play('happy', 1300); if (phrase === 'riyaha_raadi') { this.shake(this.bush); sound.bleat(); } await this.wait(1300); }
    void this.home();
  }
  /** The milk travels to the nirig and it drinks. */
  private async feed(by: Rig, hands: boolean): Promise<void> {
    const n = this.nirig; const { x, y } = this.milk; const depth = this.milk.depth;
    if (hands) { await this.go(by, x + 60, 300); by.face(-1); this.hold(by, this.milk); sound.bead(); await this.go(by, n.x - 175, 260); by.face(1); this.letGo(); }
    this.tweens.add({ targets: this.milk, x: n.x - 98, y: 668, duration: 380 }); this.milk.setDepth(n.depth + 3); await this.wait(420); n.face(-1);
    const sip = (i: number): void => { sound.gulp(); this.tweens.add({ targets: this.milk, angle: i % 2 ? 13 : 6, duration: 160, yoyo: true }); n.play(i % 2 ? 'call' : 'idle'); };
    if (hands) await this.work(n.x - 70, 610, 5, sip); else for (let i = 1; i < 4; i++) { sip(i); await this.wait(420); }
    n.play('happy'); this.milk.setAngle(0); this.tweens.add({ targets: this.milk, x, y, duration: 500, onComplete: () => this.milk.setDepth(depth) }); await this.wait(1100);
    if (hands) { n.play('tumble'); sound.bell(); await this.wait(1500); } n.play('idle');
  }
  protected async right(phrase: string): Promise<void> {
    const c = this.child;
    if (phrase === 'nirigga_caano') await this.feed(c, true);
    else if (phrase === 'caano_ii_keen') await this.fetch(c, this.milk, true); else if (phrase === 'biyo_ii_keen') await this.fetch(c, this.water, true);
    else if (phrase === 'laxda_cas') { const x = this.red.x; await this.go(c, x - 90, 290); sound.bleat(); void this.go(c, AYEEYO + 240, 270); await this.go(this.red, AYEEYO + 135, 260); await Promise.all([this.show(this.ayeeyo, 'happy', 1000), this.show(this.red, 'happy', 1000)]); void this.go(this.red, x, 330).then(() => this.red.face(-1).play('thinking')); }
    else if (phrase === 'geela_eeg') { await this.go(c, CAMEL - 170, 300); c.face(1); this.camel.play('happy', 1500); sound.camel(); await Promise.all([this.show(c, 'happy', 1400), this.show(this.ayeeyo, 'happy', 1400)]); }
    else if (phrase === 'riyaha_raadi') await this.found(); else await this.come();
  }
  private async found(): Promise<void> {
    this.out = true; void this.go(this.child, BUSH - 150, 300); this.shake(this.bush); sound.rustle(); await this.wait(500);
    const goats = (['goat_white', 'goat_black'] as const).map((id, i) => { const g = this.actor(id, BUSH + (i ? 40 : -40), 590, 0.62); g.setDepth(DEPTH.actors + 587); this.tweens.add({ targets: g, y: 545, duration: 260, ease: 'Back.out', delay: i * 220 }); return g; });
    sound.bleat(); await this.wait(450); sound.bleat(true); goats.forEach((g) => g.play('happy')); this.ayeeyo.play('happy', 1200); await this.show(this.child, 'happy', 1300);
    goats.forEach((g) => { g.play('idle'); this.tweens.add({ targets: g, y: 600, duration: 260 }); }); await this.wait(280); goats.forEach((g) => { this.rigs.splice(this.rigs.indexOf(g), 1); g.destroy(); }); this.out = false;
  }
  protected async wrong(t: Target): Promise<void> {
    const c = this.child;
    if (t.phrase === 'caano_ii_keen') await this.fetch(c, this.milk, false); else if (t.phrase === 'biyo_ii_keen') await this.fetch(c, this.water, false); else if (t.phrase === 'kaalay') await this.come(false);
    else { const r = { laxda_cas: this.red, other_sheep: this.other, geela_eeg: this.camel, nirigga_caano: this.nirig }[t.phrase]; if (t.phrase === 'riyaha_raadi') { this.shake(this.bush); sound.rustle(); } await this.go(c, t.at().x - 120, 300); c.face(1); if (r) { r.play('surprised'); if (r !== this.camel && r !== this.nirig) sound.bleat(true); } await this.show(c, 'thinking', 900); if (r) r.play(r === this.camel || r === this.nirig ? 'idle' : 'thinking'); }
    await this.home(); c.face(1);
  }
  protected async gather(): Promise<void> { void this.go(this.nirig, AYEEYO + 330, 300); await this.go(this.child, AYEEYO + 130, 280); this.child.face(-1); }
  protected override tick(dt: number): void {
    super.tick(dt); this.peek += dt;
    if (this.peek > 3.4 && !this.out) { this.peek = 0; this.shake(this.bush); }
  }
}
