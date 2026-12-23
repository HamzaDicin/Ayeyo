import Phaser from 'phaser';
import { app, IS_STUDIO } from '../app';
import { music, sound } from '../audio';
import levelFile from '../../content/levels.json';
import { BUILT, type LevelId } from '../levels/plan';
import type { Rig } from '../rig/Rig';
import { css, font, size } from '../style/tokens';
import { CampSet } from './CampSet';
import { DEPTH } from './Land';

const LEVELS = levelFile.levels.filter((l) => l.land === 'reerka');
const PICTURE: Record<LevelId, string> = { reerka_1: 'ico_ear', reerka_2: 'ico_goat' };

/** Home: the camp early in the morning. The child can wander about, or choose a bead of the necklace to play. */
export class Camp extends CampSet {
  private goal = 0; private grazers!: { r: Rig; home: number; to: number; wait: number }[];
  constructor() { super('reerka', 'Codka Ayeeyo'); }
  protected build(): void {
    this.camp();
    this.prop('xero', 2130, 606, 1, 1.05, DEPTH.actors + 555);
    this.ayeeyo = this.actor('ayeeyo', 850, 652, 0.92); this.cycle(this.ayeeyo);
    this.grazers = ([['goat_white', 1580, 616, 0.8], ['goat_black', 1690, 660, 0.9], ['sheep_blackhead', 1880, 640, 0.86], ['sheep_red', 2050, 664, 0.92], ['goat_spotted', 2230, 640, 0.84], ['sheep_blackhead', 2380, 672, 0.94]] as const).map(([id, x, y, s], i) => {
      const r = this.actor(id, x, y, s).play('thinking').face(i % 2 ? -1 : 1);
      r.tappable(() => { sound.bleat(i % 2 === 1); r.play('happy', 1100); });
      return { r, home: x, to: x, wait: 2 + i * 1.7 };
    });
    this.nirig = this.actor('nirig', 1355, 684, 0.84); this.nirig.face(-1); this.cycle(this.nirig, sound.bell);
    this.child = this.actor('child', 1190, 692, 0.92); this.cycle(this.child); this.child.face(-1);
    this.goal = 1190; this.look = 1010;
    this.plants([['fg_aloe', 180, 1], ['fg_grass', 800, 0.8], ['fg_grass', 1900, 0.95], ['fg_aloe', 2460, 1.1], ['fg_grass', 2900, 1]]);
    void music.play('reerka');
  }
  /** The parent's button, then one bead per level on a cord. */
  protected override buttons(): void {
    this.button(this.edgeLeft() + size.button / 2, size.edge + size.button / 2, IS_STUDIO ? 'ico_mic' : 'ico_family', () => app.openFamily());
    const y = size.edge + size.button / 2; const gap = Math.min(150, (this.edgeRight() - this.edgeLeft() - size.button * 1.5) / 6); const x0 = this.edgeRight() - size.button / 2 - gap * 5;
    const cord = this.add.graphics().setScrollFactor(0).setDepth(DEPTH.ui - 2); cord.lineStyle(6, 0x5b2b19, 1).beginPath().moveTo(x0 - 40, y - 26);
    for (let i = 0; i <= 5; i++) cord.lineTo(x0 + i * gap, y); cord.lineTo(this.view.w + 30, y - 30).strokePath();
    const done = app.store.child.levels; let next = true;
    LEVELS.forEach((l, i) => {
      const x = x0 + i * gap; const id = l.id as LevelId; const built = BUILT.includes(id); const finished = (done[id]?.done ?? 0) > 0;
      if (!built || !(finished || next)) {
        const shut = this.add.image(x, y, 'common', 'bead').setScale(0.95).setTint(0xb39a8c).setScrollFactor(0).setDepth(DEPTH.ui - 1).setInteractive(new Phaser.Geom.Circle(42, 42, 60), Phaser.Geom.Circle.Contains);
        shut.on('pointerdown', () => { sound.hmm(); this.tweens.add({ targets: shut, angle: { from: -10, to: 10 }, duration: 80, yoyo: true, repeat: 2, onComplete: () => shut.setAngle(0) }); });
        return;
      }
      const b = this.button(x, y, PICTURE[id], () => { sound.wonder(); this.scene.start(id); });
      if (finished) [-1, 0, 1].forEach((k) => this.add.image(x + k * 30, y + 66 - Math.abs(k) * 6, 'common', 'bead').setScale(0.36).setScrollFactor(0).setDepth(DEPTH.ui + 1));
      else { next = false; const halo = this.glow(x, y, 120, this.palette.white, 0.7, 0).setDepth(DEPTH.ui - 1); this.tweens.add({ targets: halo, scale: halo.scale * 1.35, alpha: 0.35, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' }); this.tweens.add({ targets: b, y: y + 6, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' }); }
    });
    if (app.store.child.beads) {
      const total = this.add.text(this.edgeLeft() + size.button / 2 + 16, y + 92, String(app.store.child.beads), { fontFamily: font.title, fontStyle: '800', fontSize: '40px', color: css.cream, stroke: css.ink, strokeThickness: 8 }).setOrigin(0, 0.5).setResolution(this.view.res).setScrollFactor(0).setDepth(DEPTH.ui);
      this.add.image(total.x - 26, y + 92, 'common', 'bead').setScale(0.5).setScrollFactor(0).setDepth(DEPTH.ui);
    }
  }
  protected tapWorld(x: number): void { sound.sand(); this.goal = this.clampX(x, 130); this.dust(this.goal); void music.play('reerka'); }
  protected tick(dt: number): void {
    if (!this.walk(this.child, this.goal, 190, dt)) this.look = this.child.x;
    const behind = this.child.x - this.child.facing * 165;
    if (Math.abs(behind - this.nirig.x) > (this.nirig.mood === 'walk' ? 4 : 60)) this.walk(this.nirig, this.clampX(behind, 100), 205, dt);
    else if (this.nirig.mood === 'walk') { this.nirig.play('idle'); this.nirig.face(this.child.x - this.nirig.x); }
    for (const g of this.grazers) {
      g.wait -= dt;
      if (g.r.mood === 'happy') continue;
      if (g.wait <= 0 && this.walk(g.r, g.to, 42, dt)) { g.r.play('thinking'); g.wait = 4 + Math.random() * 6; g.to = g.home + (Math.random() - 0.5) * 120; }
      else if (g.wait > 0 && g.r.mood === 'idle') g.r.play('thinking');
    }
    this.flicker();
  }
}
