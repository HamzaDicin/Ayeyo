import { sound } from '../audio';
import type { Rig } from '../rig/Rig';
import { AtWell } from './AtWell';
import type { Target } from './Level';

const TROUGH = 1235;
interface Herd { phrase: string; rigs: Rig[]; at: number; done: boolean }
/** Ceelka 5. Who drinks first? The child leads the animals to the water in the order she gives. */
export class WhoDrinksFirst extends AtWell {
  private herds!: Herd[];
  constructor() { super('ceelka_5'); }
  protected build(): void {
    this.look = 1300; this.spot = { ayeeyo: 890, home: 1015, nirig: 1130 }; this.scenery(1000);
    this.counter({}, { x: 0, y: 0 }); this.prop('trough', TROUGH, 640, 1, 0.8);
    this.ayeeyo = this.actor('ayeeyo', 890, 648, 0.88); this.nirig = this.actor('nirig', 1130, 580, 0.55).face(1); this.child = this.actor('child', 1015, 712, 0.84).face(1);
    const herd = (phrase: string, at: number, list: [string, number, number, number][]): Herd => ({ phrase, at, done: false, rigs: list.map(([id, dx, y, k]) => { const r = this.actor(id, at + dx, y, k).face(-1).play('thinking'); r.setData('dx', dx); return r; }) });
    this.herds = [herd('geela_hore', 1680, [['geel', 0, 640, 0.72]]), herd('dabadeed_riyaha', 1545, [['goat_white', 18, 600, 0.56], ['goat_spotted', -14, 636, 0.62]]), herd('ugu_dambayn_idaha', 1470, [['sheep_blackhead', 20, 686, 0.58], ['sheep_red', -16, 712, 0.62]])];
    const self = this; const [camel, goats, sheep] = this.herds as [Herd, Herd, Herd];
    this.target({ phrase: 'kaalay', at: () => ({ x: 890, y: 500 }), w: 140, h: 280 });
    // Looking at the camel and leading it to the water both begin with a tap on the camel.
    this.target({ get phrase() { return self.status.asked.includes('geela_eeg') ? 'geela_eeg' : 'geela_hore'; }, at: () => ({ x: camel.rigs[0]!.x + 8, y: 545 }), w: 150, h: 230, on: () => !camel.done });
    this.target({ phrase: goats.phrase, at: () => ({ x: goats.rigs[1]!.x + 14, y: 565 }), w: 130, h: 118, on: () => !goats.done });
    this.target({ phrase: sheep.phrase, at: () => ({ x: sheep.rigs[1]!.x + 16, y: 682 }), w: 140, h: 114, on: () => !sheep.done });
    // Long before all of them, somebody small is already waiting.
    this.hide('mouse', 1385, 706, 0.62, { x: 1385, y: 680 }, (m) => { sound.star(6); this.tweens.add({ targets: m, x: 1340, duration: 260, yoyo: true, hold: 600, ease: 'Sine.inOut' }); });
    this.plants([['fg_grass', 1000, 0.7], ['fg_rocks', 2600, 0.8]]);
  }
  private async walkTo(h: Herd, x: number, speed = 240): Promise<void> { await Promise.all(h.rigs.map((r) => this.go(r, x + (r.getData('dx') as number), speed))); h.rigs.forEach((r) => r.face(-1)); }
  /** Everyone is thirsty again and stands in the queue. */
  protected async before(): Promise<void> {
    const away = this.herds.filter((h) => h.done || Math.abs(h.rigs[0]!.x - h.at) > 40); await Promise.all([this.home(), ...away.map((h) => this.walkTo(h, h.at, 380))]);
    this.herds.forEach((h) => { h.done = false; h.rigs.forEach((r) => r.play('thinking')); }); this.child.face(1);
  }
  private async drink(h: Herd): Promise<void> {
    void this.go(this.child, TROUGH - 175, 290).then(() => this.child.face(1)); await this.walkTo(h, TROUGH + (h.phrase === 'geela_hore' ? 195 : 165)); h.rigs.forEach((r) => r.play('call'));
    for (let i = 0; i < 2; i++) { sound.gulp(); this.splash(TROUGH + 90, 560); await this.wait(480); } h.rigs.forEach((r) => r.play('happy')); if (h.phrase === 'geela_hore') sound.camel(); else sound.bleat(); await this.wait(700);
  }
  /** Then it rests on the far side, so the others have room. */
  private async leave(h: Herd): Promise<void> { h.done = true; await this.walkTo(h, 1960, 420); h.rigs.forEach((r) => r.play('idle')); }
  protected async demo(phrase: string): Promise<void> {
    await this.say(phrase, false, true); const h = this.herds.find((q) => q.phrase === phrase); if (!h) { if (phrase === 'geela_eeg') await this.look2(this.nirig); else await this.commonDemo(phrase); void this.home(); return; }
    await this.go(this.nirig, h.at - 150, 340); this.nirig.face(1).play('call'); sound.bell(); await this.wait(400); void this.go(this.nirig, this.spot.nirig, 300); await this.drink(h); await this.walkTo(h, h.at, 330); h.rigs.forEach((r) => r.play('thinking'));
  }
  private async look2(by: Rig): Promise<void> { const c = this.herds[0]!.rigs[0]!; await this.go(by, c.x - 210, 320); by.face(1); c.play('happy', 1300); sound.camel(); this.ayeeyo.play('happy', 1300); await this.show(by, 'happy', 1300); c.play('thinking'); }
  protected async right(phrase: string): Promise<void> {
    const h = this.herds.find((q) => q.phrase === phrase); if (!h) { if (phrase === 'geela_eeg') await this.look2(this.child); else await this.common(phrase, true); return; }
    await this.drink(h); if (this.rest) { await this.leave(h); await this.go(this.child, this.spot.home, 300); this.child.face(1); } else { this.ayeeyo.play('happy', 1000); await this.show(this.child, 'happy', 1000); }
  }
  /** Not its turn yet: it takes two steps, and politely goes back into the queue. */
  protected async wrong(t: Target): Promise<void> {
    const h = this.herds.find((q) => q.phrase === t.phrase || (t.phrase === 'geela_eeg' && q.phrase === 'geela_hore')); if (!h) { await this.common(t.phrase, false); await this.home(); this.child.face(1); return; }
    await this.walkTo(h, h.at - 45, 160); h.rigs.forEach((r) => r.play('surprised')); this.ayeeyo.play('thinking', 900); await this.show(this.child, 'thinking', 900); await this.walkTo(h, h.at, 200); h.rigs.forEach((r) => r.play('thinking'));
  }
}
