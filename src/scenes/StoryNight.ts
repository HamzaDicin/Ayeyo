import Phaser from 'phaser';
import { app } from '../app';
import content from '../../content/phrases.json';
import { sound } from '../audio';
import type { LevelId } from '../levels/plan';
import { landOf, type LandId } from '../play/lands';
import { DEPTH } from './Land';
import { Level, type Target } from './Level';

/** For each land: a picture that belongs to no sentence, so the last answer is a choice too, and the picture in which somebody hides. */
const EXTRA: Record<LandId, { other: string; at: number; found: string; voice: () => void }> = {
  reerka: { other: 'story_dance', at: 1, found: 'story_nirig_wave', voice: () => sound.bleat() }, ceelka: { other: 'story_rain', at: 2, found: 'story_fell_found', voice: () => sound.splash() }, suuqa: { other: 'story_nap', at: 2, found: 'story_ate_found', voice: () => sound.gulp() },
  xeebta: { other: 'story_catch', at: 3, found: 'story_shore_found', voice: () => sound.splash() }, jidka: { other: 'story_tea', at: 4, found: 'story_arrived_found', voice: () => sound.owl() },
};
/** The places on top and the loose pictures below. A story of five is set a little closer. */
const X = 1000, FOUR = { slot: { y: 176, w: 148, gap: 170 }, loose: { y: 322, w: 172, gap: 184 } }, FIVE = { slot: { y: 196, w: 140, gap: 154 }, loose: { y: 330, w: 150, gap: 158 } };
interface Card { id: string; pic: Phaser.GameObjects.Image; target: Target; placed: boolean; x: number; y: number }

/** The sixth level of each land. Ayeeyo tells the story of its bead in the evening, and the child puts the pictures in order. */
export class StoryNight extends Level {
  private cards!: Card[]; private begun = false; private mixed = false; private skip?: () => void;
  private readonly land: LandId; private readonly ids: string[]; private readonly size: typeof FOUR; private readonly pictures: (readonly [string, string])[];
  constructor(level: LevelId) {
    super(level); this.land = landOf(level); const story = content.stories.find((s) => s.land === this.land)!; this.ids = story.sentences.map((s) => s.id); this.size = this.ids.length > 4 ? FIVE : FOUR; this.pictures = [...story.sentences.map((s) => [s.id, s.image] as const), ['story_other', EXTRA[this.land].other] as const];
  }
  protected build(): void {
    this.look = X; this.begun = false; this.mixed = false; this.cards = []; this.bubbleY = 444; this.hintDepth = DEPTH.front + 27;
    this.evening(); if (this.land !== 'jidka') this.setSky('dusk'); const { slot: SLOT, loose: LOOSE } = this.size;
    this.ids.forEach((_, i) => { const x = this.slot(i); this.add.image(x, SLOT.y, 'common', 'bead_empty').setScale(0.62).setDepth(DEPTH.front + 24); const g = this.add.graphics().setDepth(DEPTH.front + 23); g.fillStyle(0xfff3db, this.land === 'suuqa' ? 0.62 : 0.3).fillRect(x - SLOT.w / 2, SLOT.y - SLOT.w * 0.365, SLOT.w, SLOT.w * 0.73); });
    this.ayeeyo = this.actor('ayeeyo', X - 20, 668, 0.66); this.child = this.actor('child', X + 292, 690, 0.66).face(-1).play('sit'); this.nirig = this.actor('nirig', X - 260, 690, 0.52).play('sit');
    for (const [id, image] of this.pictures) {
      const pic = this.add.image(X, LOOSE.y, `${this.land}_story`, image).setDepth(DEPTH.front + 25).setVisible(false); const card = { id, pic, placed: false, x: X, y: LOOSE.y } as Card;
      card.target = this.target({ phrase: id, key: image, at: () => ({ x: card.x, y: card.y }), w: Math.min(168, LOOSE.gap - 6), h: 128, on: () => !card.placed && pic.visible });
      // A picture that is already in its place tells its sentence again, as often as the child likes. Before that it must not cover its own answer area.
      pic.setInteractive().disableInteractive().on('pointerdown', (_p: unknown, _x: number, _y: number, e: Phaser.Types.Input.EventData) => { if (!card.placed) return; e.stopPropagation(); void this.retell(card); });
      this.cards.push(card);
    }
    this.input.on('pointerdown', () => this.skip?.());
  }
  override preload(): void { super.preload(); this.load.atlas(`${this.land}_story`, `art/${this.land}_story.webp`, `art/${this.land}_story.json`); }
  /** Where the story is told: by the fire at home, beside the well, or under a stall that is already closed. */
  private evening(): void {
    if (this.land === 'reerka') { this.camp({ hearth: X + 150, aqal: 520, dhiil: 0, tree: 1640 }); this.plants([['fg_grass', 700, 0.7], ['fg_aloe', 2010, 0.9]]); return; }
    this.air();
    if (this.land === 'ceelka') { this.prop('tree_big', 1560, 606, 1, 1, DEPTH.actors + 540); this.prop('well_frame', 500, 606, 1, 1, DEPTH.actors + 590); this.prop('well_back', 500, 546, 1, 1, DEPTH.actors + 591); this.prop('well', 500, 632, 1, 1, DEPTH.actors + 592); this.prop('trough', 1330, 640, 1, 0.8); this.prop('jar', 1150, 664, 1, 0.8); this.plants([['fg_grass', 700, 0.7], ['fg_rocks', 2100, 0.8]]); }
    else if (this.land === 'xeebta') { this.prop('dhow', 1420, 640, 1, 0.62, DEPTH.actors + 100); this.prop('quay', 860, 930, 1, 1.75, DEPTH.actors + 300); this.prop('coil', 590, 684, 1, 0.9); this.prop('mooring', 1390, 700, 1, 0.8); }
    else if (this.land === 'jidka') { this.setSky('starlight'); this.prop('moon', 1390, 520, 1, 0.8, DEPTH.back + 46); this.prop('tent', 560, 640, 1, 0.8, DEPTH.actors + 500).setTint(0xb9b4e0); this.fireplace(X + 150); this.plants([['fg_night', 640, 0.7], ['fg_night', 2050, 0.8]]); return; }
    else { this.prop('roof', 1000, 640, 1, 1.5, DEPTH.actors + 400); this.prop('mat', 1140, 712, 1, 1.5, DEPTH.actors + 600); this.prop('teapot', 1150, 690, 1, 0.6); this.plants([['fg_sacks', 700, 0.6], ['fg_goods', 2100, 0.6]]); }
    this.glow(X + 150, 640, 330, this.palette.fire, 0.45).setDepth(DEPTH.front + 21);
  }
  private slot(i: number): number { return X + (i - (this.ids.length - 1) / 2) * this.size.slot.gap; }
  private move(c: Card, x: number, y: number, w: number, ms = 420): void { c.x = x; c.y = y; this.tweens.killTweensOf(c.pic); c.pic.setAngle(0); this.tweens.add({ targets: c.pic, x, y, displayWidth: w, displayHeight: w * 264 / 360, duration: ms, ease: 'Sine.inOut' }); }
  private settle(c: Card): void { c.placed = true; c.pic.setInteractive(); this.move(c, this.slot(this.ids.indexOf(c.id)), this.size.slot.y, this.size.slot.w); }
  private loosen(c: Card): void { c.placed = false; c.pic.disableInteractive(); }
  /** All loose pictures in one row, in a new order. */
  private deal(): void {
    const loose = Phaser.Utils.Array.Shuffle(this.cards.filter((c) => !c.placed)); loose.forEach((c, i) => { if (!c.pic.visible) { c.pic.setVisible(true).setPosition(X, 470).setDisplaySize(60, 44); } this.move(c, X + (i - (loose.length - 1) / 2) * this.size.loose.gap, this.size.loose.y, this.size.loose.w); }); sound.rustle();
  }
  private async retell(c: Card): Promise<void> {
    sound.tap(); this.tweens.add({ targets: c.pic, angle: { from: -3, to: 3 }, duration: 90, yoyo: true, repeat: 1, onComplete: () => c.pic.setAngle(0) });
    if (this.status.phase === 'busy') return; const asked = this.status.phrase; await this.say(c.id, false, true); if (this.status.phase === 'asking' && this.status.phrase === asked) { await this.wait(300); if (this.status.phase === 'asking' && this.status.phrase === asked) void this.say(asked!, false); }
  }
  /** The whole story, from start to end. A tap goes on to the pictures. */
  private async tell(show: boolean): Promise<void> {
    let stop = false; const enough = new Promise<void>((ok) => { this.skip = () => { if (!show) { stop = true; app.speaker.stop(); ok(); } }; }); await this.wait(300);
    for (const id of this.ids) {
      if (stop) break; const c = this.cards.find((q) => q.id === id)!;
      if (show) { c.pic.setDepth(DEPTH.front + 26); this.tweens.add({ targets: c.pic, displayWidth: 330, displayHeight: 242, x: X, y: 285, duration: 420, ease: 'Sine.inOut' }); sound.star(this.ids.indexOf(id) + 2); }
      await Promise.race([this.say(id, false, true), enough]); if (show) { this.move(c, this.slot(this.ids.indexOf(id)), this.size.slot.y, this.size.slot.w); await this.wait(350); c.pic.setDepth(DEPTH.front + 25); }
    }
    this.skip = undefined;
  }
  protected async before(phrase: string): Promise<void> {
    if (!this.begun) {
      this.begun = true; const done = Math.min(this.passed, this.ids.length); await this.tell(false);
      if (this.passed > this.ids.length) this.mixed = true; else this.ids.slice(0, done).forEach((id) => { const c = this.cards.find((q) => q.id === id)!; c.pic.setVisible(true); if (id !== phrase) this.settle(c); });
      this.deal(); await this.wait(450);
    }
    // Once the story is complete, the pictures get mixed up and she asks for them in another order.
    if (this.passed >= this.ids.length && !this.mixed) { this.mixed = true; await this.wait(500); this.cards.forEach((c) => { this.loosen(c); }); this.nirig.play('tumble'); sound.bell(); this.deal(); await this.wait(900); this.nirig.play('sit'); }
    const c = this.cards.find((q) => q.id === phrase)!; if (c.placed) { this.loosen(c); this.deal(); await this.wait(450); }
    if (this.child.mood !== 'sit') this.child.play('sit'); if (this.nirig.mood !== 'sit') this.nirig.play('sit');
  }
  protected async demo(): Promise<void> { /* Acting it out would give the answer away. */ }
  /** There is no room to walk between the pictures: the nirig stretches its neck, and the picture hops. */
  protected override async lead(t: Target): Promise<void> {
    const c = this.cards.find((q) => q.target.phrase === t.phrase)!; this.nirig.face(1).play('call'); sound.bell();
    this.tweens.add({ targets: c.pic, y: c.y - 14, duration: 200, yoyo: true, repeat: 3, ease: 'Sine.out' }); await this.wait(900);
  }
  protected async right(phrase: string): Promise<void> {
    const c = this.cards.find((q) => q.id === phrase)!; this.settle(c); this.ayeeyo.play('happy', 1000); this.child.play('happy'); this.nirig.play('happy'); await this.wait(1000); this.child.play('sit'); this.nirig.play('sit');
  }
  protected async wrong(t: Target): Promise<void> {
    const c = this.cards.find((q) => q.id === t.phrase)!; this.tweens.add({ targets: c.pic, angle: { from: -5, to: 5 }, duration: 90, yoyo: true, repeat: 3, onComplete: () => c.pic.setAngle(0) }); this.child.play('thinking'); await this.show(this.ayeeyo, 'thinking', 900); this.child.play('sit');
  }
  protected async gather(): Promise<void> {
    if (this.land !== 'jidka') this.setSky('night', 2500); this.cards.forEach((c) => { if (c.id !== 'story_other') { if (!c.pic.visible) c.pic.setVisible(true); this.settle(c); } else { c.placed = true; this.tweens.add({ targets: c.pic, alpha: 0, duration: 400 }); } }); await this.wait(700);
    await this.tell(true);
    // Look closely at one of the pictures: somebody was there all along.
    const e = EXTRA[this.land]; const pic = this.cards[e.at]!.pic.disableInteractive(); this.secret(pic, this.slot(e.at), this.size.slot.y, () => { pic.setFrame(e.found); e.voice(); void this.wait(1600).then(() => pic.setFrame(this.pictures[e.at]![1])); });
  }
}
