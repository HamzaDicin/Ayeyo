import Phaser from 'phaser';
import { app } from '../app';
import content from '../../content/phrases.json';
import { sound } from '../audio';
import { DEPTH } from './Land';
import { Level, type Target } from './Level';

const STORY = content.stories.find((s) => s.land === 'reerka')!; const IDS = STORY.sentences.map((s) => s.id);
/** Picture for each sentence, and one that belongs to no sentence, so the last answer is a choice too. */
const PICTURES = [...STORY.sentences.map((s) => [s.id, s.image] as const), ['story_other', 'story_dance'] as const];
const X = 1000, SLOT = { y: 176, w: 148, gap: 170 }, LOOSE = { y: 322, w: 172, gap: 184 };
interface Card { id: string; pic: Phaser.GameObjects.Image; target: Target; placed: boolean; x: number; y: number }

/** Reerka 6. Ayeeyo tells the story of the goat that got lost, and the child puts the pictures in order. */
export class StoryNight extends Level {
  private cards!: Card[]; private begun = false; private mixed = false; private skip?: () => void;
  constructor() { super('reerka_6'); }
  protected build(): void {
    this.look = X; this.begun = false; this.mixed = false; this.cards = []; this.bubbleY = 444; this.hintDepth = DEPTH.front + 27;
    this.camp({ hearth: X + 150, aqal: 520, dhiil: 0, tree: 1640 }); this.setSky('dusk');
    IDS.forEach((_, i) => { const x = this.slot(i); this.add.image(x, SLOT.y, 'common', 'bead_empty').setScale(0.62).setDepth(DEPTH.front + 24); const g = this.add.graphics().setDepth(DEPTH.front + 23); g.fillStyle(0xfff3db, 0.3).fillRect(x - 74, SLOT.y - 54, 148, 108); });
    this.ayeeyo = this.actor('ayeeyo', X - 20, 668, 0.66); this.child = this.actor('child', X + 292, 690, 0.66).face(-1).play('sit'); this.nirig = this.actor('nirig', X - 260, 690, 0.52).play('sit');
    for (const [id, image] of PICTURES) {
      const pic = this.add.image(X, LOOSE.y, 'reerka_story', image).setDepth(DEPTH.front + 25).setVisible(false); const card = { id, pic, placed: false, x: X, y: LOOSE.y } as Card;
      card.target = this.target({ phrase: id, key: image, at: () => ({ x: card.x, y: card.y }), w: 168, h: 128, on: () => !card.placed && pic.visible });
      // A picture that is already in its place tells its sentence again, as often as the child likes. Before that it must not cover its own answer area.
      pic.setInteractive().disableInteractive().on('pointerdown', (_p: unknown, _x: number, _y: number, e: Phaser.Types.Input.EventData) => { if (!card.placed) return; e.stopPropagation(); void this.retell(card); });
      this.cards.push(card);
    }
    this.input.on('pointerdown', () => this.skip?.());
    this.plants([['fg_grass', 700, 0.7], ['fg_aloe', 2010, 0.9]]);
  }
  override preload(): void { super.preload(); this.load.atlas('reerka_story', 'art/reerka_story.webp', 'art/reerka_story.json'); }
  private slot(i: number): number { return X + (i - 1.5) * SLOT.gap; }
  private move(c: Card, x: number, y: number, w: number, ms = 420): void { c.x = x; c.y = y; this.tweens.killTweensOf(c.pic); c.pic.setAngle(0); this.tweens.add({ targets: c.pic, x, y, displayWidth: w, displayHeight: w * 264 / 360, duration: ms, ease: 'Sine.inOut' }); }
  private settle(c: Card): void { c.placed = true; c.pic.setInteractive(); this.move(c, this.slot(IDS.indexOf(c.id)), SLOT.y, SLOT.w); }
  private loosen(c: Card): void { c.placed = false; c.pic.disableInteractive(); }
  /** All loose pictures in one row, in a new order. */
  private deal(): void {
    const loose = Phaser.Utils.Array.Shuffle(this.cards.filter((c) => !c.placed)); loose.forEach((c, i) => { if (!c.pic.visible) { c.pic.setVisible(true).setPosition(X, 470).setDisplaySize(60, 44); } this.move(c, X + (i - (loose.length - 1) / 2) * LOOSE.gap, LOOSE.y, LOOSE.w); }); sound.rustle();
  }
  private async retell(c: Card): Promise<void> {
    sound.tap(); this.tweens.add({ targets: c.pic, angle: { from: -3, to: 3 }, duration: 90, yoyo: true, repeat: 1, onComplete: () => c.pic.setAngle(0) });
    if (this.status.phase === 'busy') return; const asked = this.status.phrase; await this.say(c.id, false, true); if (this.status.phase === 'asking' && this.status.phrase === asked) { await this.wait(300); if (this.status.phase === 'asking' && this.status.phrase === asked) void this.say(asked!, false); }
  }
  /** The whole story, from start to end. A tap goes on to the pictures. */
  private async tell(show: boolean): Promise<void> {
    let stop = false; const enough = new Promise<void>((ok) => { this.skip = () => { if (!show) { stop = true; app.speaker.stop(); ok(); } }; }); await this.wait(300);
    for (const id of IDS) {
      if (stop) break; const c = this.cards.find((q) => q.id === id)!;
      if (show) { c.pic.setDepth(DEPTH.front + 26); this.tweens.add({ targets: c.pic, displayWidth: 330, displayHeight: 242, x: X, y: 285, duration: 420, ease: 'Sine.inOut' }); sound.star(IDS.indexOf(id) + 2); }
      await Promise.race([this.say(id, false, true), enough]); if (show) { this.move(c, this.slot(IDS.indexOf(id)), SLOT.y, SLOT.w); await this.wait(350); c.pic.setDepth(DEPTH.front + 25); }
    }
    this.skip = undefined;
  }
  protected async before(phrase: string): Promise<void> {
    if (!this.begun) {
      this.begun = true; const done = Math.min(this.passed, IDS.length); await this.tell(false);
      if (this.passed > IDS.length) this.mixed = true; else IDS.slice(0, done).forEach((id) => { const c = this.cards.find((q) => q.id === id)!; c.pic.setVisible(true); if (id !== phrase) this.settle(c); });
      this.deal(); await this.wait(450);
    }
    // Once the story is complete, the pictures get mixed up and she asks for them in another order.
    if (this.passed >= IDS.length && !this.mixed) { this.mixed = true; await this.wait(500); this.cards.forEach((c) => { this.loosen(c); }); this.nirig.play('tumble'); sound.bell(); this.deal(); await this.wait(900); this.nirig.play('sit'); }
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
    this.setSky('night', 2500); this.cards.forEach((c) => { if (c.id !== 'story_other') { if (!c.pic.visible) c.pic.setVisible(true); this.settle(c); } else { c.placed = true; this.tweens.add({ targets: c.pic, alpha: 0, duration: 400 }); } }); await this.wait(700);
    await this.tell(true);
    // Look closely at the second picture: the goat was there all along.
    const second = this.cards[1]!.pic.disableInteractive(); this.secret(second, this.slot(1), SLOT.y, () => { second.setFrame('story_nirig_wave'); sound.bleat(); void this.wait(1600).then(() => second.setFrame('story_nirig_search')); });
  }
}
