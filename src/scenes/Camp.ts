import Phaser from 'phaser';
import { app, IS_DEMO, IS_STUDIO } from '../app';
import { music, sound } from '../audio';
import { today } from '../learn/memory';
import { type LevelId } from '../levels/plan';
import { buy, canBuild, free, offered, type Item } from '../play/camp';
import { here } from '../play/here';
import { afterStory, isOpen, LANDS, levelsOf, toldStory, type LandId } from '../play/lands';
import { questToday } from '../play/quest';
import { isOver } from '../play/time';
import type { Rig } from '../rig/Rig';
import { FACES } from '../save/model';
import { css, font, size } from '../style/tokens';
import { CampSet, type Sky } from './CampSet';
import { DEPTH } from './Land';

const PICTURE: Record<LevelId, string> = { reerka_1: 'ico_ear', reerka_2: 'ico_goat', reerka_3: 'ico_fire', reerka_4: 'ico_camel', reerka_5: 'ico_rain', reerka_6: 'ico_story',
  ceelka_1: 'ico_bucket', ceelka_2: 'ico_three', ceelka_3: 'ico_sheep', ceelka_4: 'ico_cups', ceelka_5: 'ico_drop', ceelka_6: 'ico_story', suuqa_1: 'ico_wave', suuqa_2: 'ico_basket', suuqa_3: 'ico_mango', suuqa_4: 'ico_coin', suuqa_5: 'ico_tea', suuqa_6: 'ico_story',
  xeebta_1: 'ico_sail', xeebta_2: 'ico_ways', xeebta_3: 'ico_fog', xeebta_4: 'ico_wind', xeebta_5: 'ico_harbour', xeebta_6: 'ico_story', jidka_1: 'ico_lamp', jidka_2: 'ico_moonstar', jidka_3: 'ico_join', jidka_4: 'ico_turn', jidka_5: 'ico_blanket', jidka_6: 'ico_story' };
const SKIES: readonly Sky[] = ['day', 'dusk', 'night', 'rain']; const SKY_ICON: Record<Sky, string> = { day: 'ico_sun', dusk: 'ico_moon', night: 'ico_rain', rain: 'ico_sun', starlight: 'ico_sun' };
/** Stays as the child left it while the app is open; a new start begins in daylight. */
let sky: Sky = 'day';
type Thing = Phaser.GameObjects.Image | Rig;

/** Home. The child wanders about, builds with the beads from playing, or chooses a bead of the necklace to play. */
export class Camp extends CampSet {
  private goal = 0; private grazers!: { r: Rig; home: number; to: number; wait: number }[]; private asleep = false;
  private things!: Map<string, Thing[]>; private signs!: Map<string, Phaser.GameObjects.Container>; private building = false; private total?: Phaser.GameObjects.Text;
  constructor() { super('reerka', 'Codka Ayeeyo'); }
  protected build(): void {
    const c = app.store.child; this.titleY = 212; this.asleep = !IS_STUDIO && isOver(c, app.store.data.settings.limit, today()); this.building = false; this.things = new Map(); this.signs = new Map(); this.total = undefined;
    this.camp();
    this.ayeeyo = this.actor('ayeeyo', 850, 652, 0.92); this.grazers = [];
    this.animal('goat_black', 1690, 660, 0.9); this.animal('sheep_blackhead', 2240, 674, 0.9);
    for (const i of offered(c)) this.things.set(i.id, this.thing(i));
    this.nirig = this.actor('nirig', 1355, 684, 0.84); this.nirig.face(-1);
    this.child = this.actor('child', 1190, 692, 0.92); this.child.face(-1);
    this.goal = 1190; this.look = 1010;
    this.plants([['fg_aloe', 180, 1], ['fg_grass', 800, 0.8], ['fg_grass', 1900, 0.95], ['fg_aloe', 2460, 1.1], ['fg_grass', 2900, 1]]);
    if (this.asleep) { this.child.play('sleep'); this.nirig.play('sleep'); this.ayeeyo.play('sleep'); this.setSky('night'); }
    else { this.cycle(this.ayeeyo); this.cycle(this.nirig, sound.bell); this.cycle(this.child); if (sky !== 'day') this.setSky(sky); }
    this.refresh(); void music.play('reerka');
  }
  private animal(id: string, x: number, y: number, s: number): Rig {
    const i = this.grazers.length; const r = this.actor(id, x, y, s).play('thinking').face(i % 2 ? -1 : 1);
    r.tappable(() => { sound.bleat(i % 2 === 1); r.play('happy', 1100); }); this.grazers.push({ r, home: x, to: x, wait: 2 + i * 1.7 }); return r;
  }

  // ---------- Building ----------
  /** The pictures of one thing. They are always there, and only shown when it is built or can be built. */
  private thing(i: Item): Thing[] {
    switch (i.id) {
      case 'mat': return [this.prop('mat', i.x, i.y, 1, 1.15, DEPTH.actors + 600)];
      case 'goats': return [this.animal('goat_white', 1580, 616, 0.8), this.animal('goat_spotted', 1770, 690, 0.86)];
      case 'sheep': return [this.animal('sheep_red', 1990, 668, 0.92), this.animal('sheep_blackhead', 2100, 690, 0.86)];
      case 'pot': return [this.prop('pot', i.x, i.y + 14, 1, 1.05, DEPTH.actors + 660)];
      case 'trees': return [this.prop('tree_young', 300, 612, 1, 1.05), this.prop('tree_young', 1050, 580, 1, 0.66, DEPTH.actors + 540)];
      case 'bands': return [this.prop('aqal', 560, 622, 1, 1.12, DEPTH.actors + 591)];
      case 'cloth': return [this.prop('cloth', i.x, i.y, 1, 0.95)];
      case 'fence': return [this.prop('xero', i.x + 20, i.y, 1, 1.05, DEPTH.actors + 555)];
      case 'lanterns': return [this.prop('lantern', 1400, 432, 1, 0.75, DEPTH.actors + 561), this.prop('lantern', 1500, 400, 1, 0.75, DEPTH.actors + 561), this.prop('lantern', 1680, 420, 1, 0.75, DEPTH.actors + 561)];
      case 'jars': return [this.prop('jars', i.x, i.y, 1, 0.8)];
      case 'awning': return [this.prop('awning', i.x, i.y, 1, 1.05, DEPTH.actors + 556)];
      case 'boat': return [this.prop('boat', i.x, i.y, 1, 1)];
      case 'stars': return [this.prop('stars', i.x, i.y, 1, 1, DEPTH.actors + 561)];
      default: return [this.actor('geel', i.x, i.y, 0.86).face(-1)];
    }
  }
  private refresh(): void {
    const c = app.store.child;
    for (const i of offered(c)) {
      const has = c.built.includes(i.id); const ghost = !has && this.building;
      for (const t of this.things.get(i.id)!) { t.setVisible(has || ghost).setAlpha(has ? 1 : 0.4); (t.getData('shadow') as Phaser.GameObjects.Image | undefined)?.setVisible(has); }
      const sign = this.signs.get(i.id); if (ghost && !sign) this.signs.set(i.id, this.sign(i)); else if (!ghost && sign) { sign.destroy(); this.signs.delete(i.id); }
      sign?.setAlpha(i.price <= free(c) ? 1 : 0.65);
    }
    this.total?.setText(String(free(c))).setFontSize(free(c) > 99 ? 30 : 40);
  }
  /** The price in beads, above the place where the thing will stand. */
  private sign(i: Item): Phaser.GameObjects.Container {
    const c = app.store.child; const y = Math.min(560, i.y - (i.id === 'camel' ? 250 : 60)); const n = this.add.text(-2, -2, String(i.price), { fontFamily: font.title, fontStyle: '800', fontSize: '46px', color: css.ink, padding: { x: 4, y: 4 } }).setOrigin(1, 0.5).setResolution(this.view.res);
    const s = this.add.container(i.x, y, [this.add.image(0, 0, 'common', 'bead_btn').setScale(116 / 186), n, this.add.image(22, 0, 'common', 'bead').setScale(0.48)]).setDepth(DEPTH.front + 30).setSize(size.button, size.button).setInteractive().setAlpha(i.price <= free(c) ? 1 : 0.65);
    s.on('pointerdown', (_p: unknown, _x: number, _y: number, e: Phaser.Types.Input.EventData) => {
      e.stopPropagation(); this.ripple(s.x - this.cameras.main.scrollX, s.y);
      if (!buy(app.store.child, i.id)) { sound.hmm(); this.tweens.add({ targets: s, angle: { from: -8, to: 8 }, duration: 80, yoyo: true, repeat: 2, onComplete: () => s.setAngle(0) }); return; }
      void app.store.save(); sound.wonder(); this.refresh();
      for (const t of this.things.get(i.id)!) { const k = t.scaleY; this.tweens.add({ targets: t, scaleY: { from: k * 0.2, to: k }, duration: 520, ease: 'Back.out' }); }
      for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2; const q = this.add.image(i.x, y, 'common', 'star').setScale(0.4).setDepth(DEPTH.front + 31); this.tweens.add({ targets: q, x: i.x + Math.cos(a) * 130, y: y + Math.sin(a) * 100, scale: 0, duration: 750, onComplete: () => q.destroy() }); }
      this.child.play('happy', 1300); this.nirig.play('happy', 1300); this.ayeeyo.play('happy', 1300);
    });
    return s;
  }

  // ---------- Buttons ----------
  /** The parent's button, then one bead per level on a cord. Below: building and weather on the left, quest and letter on the right. */
  protected override buttons(): void {
    const c = app.store.child; const left = this.edgeLeft() + size.button / 2, right = this.edgeRight() - size.button / 2; const y = size.edge + size.button / 2;
    this.button(left, y, IS_STUDIO ? 'ico_mic' : 'ico_family', () => app.openFamily());
    if (this.asleep) { this.button(right, y, 'ico_moon', () => { sound.star(2); this.nirig.play('sleep'); }); this.faces(); return; }
    const gap = Math.min(150, (this.edgeRight() - this.edgeLeft() - size.button * 1.5) / 6); const x0 = right - gap * 5;
    const cord = this.add.graphics().setScrollFactor(0).setDepth(DEPTH.ui - 2); cord.lineStyle(6, 0x5b2b19, 1).beginPath().moveTo(x0 - 40, y - 26);
    for (let i = 0; i <= 5; i++) cord.lineTo(x0 + i * gap, y); cord.lineTo(this.view.w + 30, y - 30).strokePath();
    const done = c.levels; let next = true;
    const land = this.land(); levelsOf(land).forEach((id, i) => {
      const x = x0 + i * gap; const finished = (done[id]?.done ?? 0) > 0;
      if (!(finished || next)) {
        const shut = this.add.image(x, y, 'common', 'bead').setScale(0.95).setTint(0xb39a8c).setScrollFactor(0).setDepth(DEPTH.ui - 1).setInteractive(new Phaser.Geom.Circle(42, 42, 60), Phaser.Geom.Circle.Contains);
        shut.on('pointerdown', () => { sound.hmm(); this.tweens.add({ targets: shut, angle: { from: -10, to: 10 }, duration: 80, yoyo: true, repeat: 2, onComplete: () => shut.setAngle(0) }); });
        return;
      }
      const b = this.button(x, y, PICTURE[id], () => { sound.wonder(); this.scene.start(id, {}); });
      if (finished) [-1, 0, 1].forEach((k) => this.add.image(x + k * 30, y + 66 - Math.abs(k) * 6, 'common', 'bead').setScale(0.36).setScrollFactor(0).setDepth(DEPTH.ui + 1));
      else { next = false; const halo = this.glow(x, y, 120, this.palette.white, 0.7, 0).setDepth(DEPTH.ui - 1); this.tweens.add({ targets: halo, scale: halo.scale * 1.35, alpha: 0.35, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' }); this.tweens.add({ targets: b, y: y + 6, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' }); }
    });
    if (c.beads) {
      const b = this.button(left, y + 132, 'ico_build', () => { this.building = !this.building; sound.bead(); this.refresh(); });
      if (canBuild(c) && !c.built.length) this.tweens.add({ targets: b, scale: 1.08, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      this.add.image(left + 82, y + 132, 'common', 'bead').setScale(0.5).setScrollFactor(0).setDepth(DEPTH.ui);
      this.total = this.add.text(left + 104, y + 132, String(free(c)), { fontFamily: font.title, fontStyle: '800', fontSize: free(c) > 99 ? '30px' : '40px', color: css.cream, stroke: css.ink, strokeThickness: 8 }).setOrigin(0, 0.5).setResolution(this.view.res).setScrollFactor(0).setDepth(DEPTH.ui);
      const w = this.button(left, y + 264, SKY_ICON[sky], () => { sky = SKIES[(SKIES.indexOf(sky) + 1) % SKIES.length]!; this.setSky(sky, 1200); (w.list[1] as Phaser.GameObjects.Image).setFrame(SKY_ICON[sky]); if (sky === 'rain') sound.thunder(); });
    }
    const q = questToday(c, today());
    if (q && q.done < q.list.length) {
      const b = this.button(right, y + 142, 'ico_quest', () => { sound.wonder(); this.scene.start(q.list[q.done]!.level, { quest: true }); }); this.tweens.add({ targets: b, angle: { from: -4, to: 4 }, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      for (let i = 0; i < q.done; i++) this.add.image(right - 26 + i * 26, y + 200, 'common', 'bead').setScale(0.36).setScrollFactor(0).setDepth(DEPTH.ui + 1);
    }
    if (toldStory(c, land)) this.button(right, y + 274, 'ico_letter', () => this.scene.start(afterStory(land), { land }));
    this.lands(land); this.faces();
  }
  /** The land whose levels hang on the necklace: where the child was last, or the newest one. */
  private land(): LandId { const c = app.store.child; const open = LANDS.filter((l) => isOpen(c, l)); return here.land && open.includes(here.land) ? here.land : open[open.length - 1]!; }
  /** One picture for each land, as soon as there is more than one to choose from. A land that is still closed is grey. */
  private lands(now: LandId): void {
    const c = app.store.child; if (IS_DEMO || !isOpen(c, 'ceelka')) return; this.titleY = 372; const y = size.edge + size.button * 1.5 + 30;
    // Between the beads on the left and the daily task on the right, also on a narrow screen.
    const lo = this.edgeLeft() + size.button / 2 + 218, hi = this.edgeRight() - size.button / 2 - 124, n = (LANDS.length - 1) / 2; const gap = Math.min(136, (hi - lo) / (2 * n)); const x = Math.min(hi - n * gap, Math.max(lo + n * gap, this.view.w / 2));
    LANDS.forEach((l, i) => {
      const at = x + (i - n) * gap; const open = isOpen(c, l); if (l === now) this.glow(at, y, 118, this.palette.white, 0.95, 0).setDepth(DEPTH.ui - 1);
      const b = this.button(at, y, `ico_${l}`, () => { if (!open) { sound.hmm(); return; } if (l === now) { sound.star(i); return; } here.land = l; sound.wonder(); this.scene.restart(); }).setAlpha(open ? 1 : 0.55); if (!open) b.list.forEach((o) => (o as Phaser.GameObjects.Image).setTint(0xb39a8c)); if (l === now) b.setScale(1.08);
    });
  }
  /** With brothers and sisters: a tap on an animal and it is that child's turn. */
  private faces(): void {
    const all = app.store.data.profiles; if (all.length < 2) return;
    all.forEach((c, i) => {
      const on = i === app.store.data.active; const x = this.edgeLeft() + 58 + i * 128; if (on) this.glow(x, 640, 110, this.palette.white, 0.9, 0).setDepth(DEPTH.ui - 1);
      this.button(x, 640, `ico_${FACES[c.face]}`, () => { if (on) { sound.bell(); return; } app.store.choose(i); void app.store.save(); sky = 'day'; here.land = undefined; this.scene.start(app.store.child.intro ? 'reerka' : 'opening'); }).setAlpha(on ? 1 : 0.75);
    });
  }

  // ---------- Life in the camp ----------
  protected tapWorld(x: number): void { if (this.asleep) { sound.star(3); return; } sound.sand(); this.goal = this.clampX(x, 130); this.dust(this.goal); void music.play('reerka'); }
  protected tick(dt: number): void {
    this.flicker(); if (this.asleep) return;
    if (isOver(app.store.child, app.store.data.settings.limit, today()) && !IS_STUDIO) { void app.store.save(); this.scene.restart(); return; }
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
  }
}
