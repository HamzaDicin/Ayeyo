import { sound } from '../audio';
import { AtWell } from './AtWell';
import type { Target } from './Level';

/** Ceelka 4. Cups and stones: a counting game with the nirig, who loses count every time. */
export class CupsAndStones extends AtWell {
  private turns = 0;
  constructor() { super('ceelka_4'); }
  protected build(): void {
    this.look = 1300; this.turns = 0; this.spot = { ayeeyo: 890, home: 1010, nirig: 1700 }; this.scenery(1760);
    this.counter({ x: 1320, y: 640, gap: 80, line: 68 }, { x: 1610, y: 655 });
    for (const [kind, frame, x, frames, scale] of [['stone', 'stones', 1150, ['stone', 'stone_b', 'stone_c'], 0.86], ['cup', 'cups', 1310, ['cup'], 0.7], ['vessel', 'vessels', 1475, ['vessel'], 0.5]] as const) { const p = this.prop(frame, x, 560, 1, 0.82); this.heap({ kind, x, y: 500, w: 140, h: 128, frames: [...frames], scale, tint: kind === 'stone' ? 0xb79a94 : undefined, from: { x, y: 540 }, tap: () => { this.shake(p); sound.sand(); } }); }
    this.waterJar(1620, 556, 0.86);
    this.ayeeyo = this.actor('ayeeyo', 890, 648, 0.88); this.nirig = this.actor('nirig', 1715, 600, 0.52).face(-1); this.child = this.actor('child', 1010, 712, 0.82).face(1);
    this.target({ phrase: 'kaalay', at: () => ({ x: 890, y: 500 }), w: 140, h: 280 });
    // The tenth stone has legs.
    this.hide('shell', 1062, 590, 0.72, { x: 1062, y: 565 }, (t) => { t.setFrame('shell_awake'); sound.star(4); this.tweens.add({ targets: t, x: 1040, duration: 900, yoyo: true, hold: 300, onComplete: () => t.setFrame('shell').setX(1062) }); });
    this.plants([['fg_rocks', 1000, 0.8], ['fg_grass', 2560, 0.8]]);
  }
  protected async before(): Promise<void> { this.sweep(); await this.home(); this.child.face(1); }
  protected async demo(phrase: string): Promise<void> { await this.say(phrase, false, true); await this.commonDemo(phrase); void this.home(); }
  protected async right(phrase: string): Promise<void> {
    if (!this.asksCount(phrase)) { await this.common(phrase, true); return; }
    await this.counted(); if (this.turns++ % 2) return;
    // Now the nirig counts: one, two ... and it sits down on the rest.
    const n = this.nirig; await this.go(n, 1560, 340); n.play('thinking'); sound.star(0); await this.wait(420); sound.star(1); await this.wait(420); n.play('tumble'); sound.bell(); await this.wait(1400); n.play('idle');
  }
  protected async wrong(t: Target, asked: string): Promise<void> { if (t.key === 'ready') await this.miscounted(asked); else if (!(await this.common(t.phrase, false))) await this.show(this.child, 'thinking', 900); await this.home(); this.child.face(1); }
}
