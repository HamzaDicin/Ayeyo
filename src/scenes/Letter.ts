import type Phaser from 'phaser';
import { app } from '../app';
import { sound } from '../audio';
import { TEXT, language } from '../family/text';
import { letterPath, messageId, secondsFor } from '../play/letter';
import { nextLand, type LandId } from '../play/lands';
import { css, font, size } from '../style/tokens';
import { prepare } from '../voice/decode';
import { VoiceError, type Why } from '../voice/dsp';
import { FullError } from '../save/files';
import { Recorder } from '../voice/recorder';
import { CampSet } from './CampSet';
import { DEPTH } from './Land';

/** After the story: a message from the family, and a voice letter back. A parent sends it from the family area. */
export class Letter extends CampSet {
  private shown: Phaser.GameObjects.GameObject[] = []; private rec?: Recorder; private fresh?: Uint8Array; protected page = 0; private level?: Phaser.GameObjects.Image; protected paper!: Phaser.GameObjects.Image;
  protected land: LandId = 'reerka';
  constructor(key = 'letter') { super(key); }
  init(data?: { land?: LandId }): void { this.land = data?.land ?? 'reerka'; }
  protected build(): void {
    this.look = 1000; this.shown = []; this.fresh = undefined; this.rec = undefined; this.level = undefined; this.page++;
    this.camp({ hearth: 1000 }); this.setSky('night');
    this.cast(); this.nirig = this.actor('nirig', 1370, 690, 0.7).face(-1).play('sit');
    this.paper = this.add.image(1000, 170, 'reerka_props', 'letter').setScale(1.35).setDepth(DEPTH.front + 30); this.tweens.add({ targets: this.paper, y: 182, duration: 1500, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    this.plants([['fg_grass', 700, 0.8], ['fg_aloe', 2010, 1]]);
    this.events.once('shutdown', () => { this.page++; this.rec?.cancel(); this.rec = undefined; app.speaker.stop(); });
  }
  /** Who sits where. */
  protected cast(): void { this.ayeeyo = this.actor('ayeeyo', 745, 656, 0.85); this.child = this.actor('child', 1180, 700, 0.9).face(-1).play('sit'); }
  protected override buttons(): void {
    super.buttons(); void this.start();
    // On to the next land. The letter can also be recorded another day.
    const next = nextLand(this.land); if (next) { const b = this.button(this.edgeRight() - size.button / 2, 720 - size.edge - size.button / 2, `ico_${next}`, () => this.scene.start(`${next}_1`, {}), 1.15); this.tweens.add({ targets: b, angle: { from: -4, to: 4 }, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' }); }
  }
  protected async start(): Promise<void> { const page = this.page; const old = await app.files.read(letterPath(app.store.child, this.land)).catch(() => undefined); if (this.page === page) this.menu(old, !!old); }
  private row(list: [string, () => void, number?][]): void {
    this.shown.forEach((o) => o.destroy()); this.shown = []; const x = this.view.w / 2;
    list.forEach(([icon, fn, big], i) => this.shown.push(this.button(x + (i - (list.length - 1) / 2) * 160, 348, icon, fn, big ?? 1.1)));
  }
  /** The family's message (an ear), the child's letter (play), and recording it. Icons only. */
  private menu(letter?: Uint8Array, kept = false): void {
    const items: [string, () => void, number?][] = []; const voice = app.store.data.settings.voice;
    if (app.clips.has(voice, messageId(this.land))) items.push(['ico_ear', () => void this.hear()]);
    if (letter) items.push(['ico_play', () => void this.listen(letter)]);
    items.push(['ico_mic', () => void this.record(), 1.3]); if (letter && !kept) items.push(['ico_check', () => void this.keep(letter)]);
    this.row(items);
  }
  private async hear(): Promise<void> { const page = this.page; const wav = await app.clips.get(app.store.data.settings.voice, messageId(this.land)); if (!wav || page !== this.page) return; this.ayeeyo.play('talk'); app.speaker.stop(); await app.speaker.play(new Blob([wav as BlobPart], { type: 'audio/wav' })); if (page === this.page) this.ayeeyo.play('happy', 1200); }
  private async listen(wav: Uint8Array): Promise<void> { const page = this.page; this.child.play('talk'); app.speaker.stop(); await app.speaker.play(new Blob([wav as BlobPart], { type: 'audio/wav' })); if (page === this.page) this.child.play('sit'); }
  private async record(): Promise<void> {
    const page = this.page; app.speaker.stop(); this.row([]); this.problem();
    try {
      const r = await Recorder.start(); if (page !== this.page) { r.cancel(); return; }
      this.rec = r; this.child.play('talk'); this.ayeeyo.play('idle').face(1);
      await new Promise<void>((ok) => { this.row([['ico_stop', ok, 1.3]]); this.level = this.add.image(this.view.w / 2, 348, 'common', 'ring').setTint(0xffb050).setScrollFactor(0).setDepth(DEPTH.ui - 1); this.shown.push(this.level); this.time.delayedCall(secondsFor(this.land) * 1000 - 1000, ok); });
      if (page !== this.page) return; this.row([]); this.level = undefined; this.rec = undefined; const wav = await prepare(await r.stop(), secondsFor(this.land)); if (page !== this.page) return;
      this.fresh = wav; this.child.play('happy', 900); sound.wonder(); this.menu(wav); void this.listen(wav);
    } catch (e) { if (page !== this.page) return; this.rec = undefined; this.child.play('sit'); sound.hmm(); this.problem(e instanceof VoiceError ? e.why : 'save'); await this.start(); }
  }
  private async keep(wav: Uint8Array): Promise<void> {
    const page = this.page;
    try { await app.files.write(letterPath(app.store.child, this.land), wav); } catch (e) { if (page === this.page) { sound.hmm(); this.problem(e instanceof FullError ? 'full' : 'save'); this.menu(wav); } return; }
    if (page !== this.page) return; this.fresh = undefined; this.problem(); sound.bead(); this.ayeeyo.play('happy', 1500); this.child.play('happy'); this.menu(wav, true); this.kept();
    this.tweens.add({ targets: this.paper, scale: 1.7, angle: { from: -6, to: 6 }, duration: 260, yoyo: true, repeat: 1, onComplete: () => this.paper.setAngle(0) });
  }
  /** What happens once the letter is safe. */
  protected kept(): void { /* At the end of a land nothing more. */ }
  get unsaved(): boolean { return !!this.fresh; }
  /** For the parent beside the child: what went wrong, in the language of the family area. */
  private note?: Phaser.GameObjects.Text;
  private problem(why?: Why): void {
    this.note?.destroy(); this.note = undefined; if (!why) return;
    this.note = this.add.text(this.view.w / 2, 600, TEXT[language()].why[why], { fontFamily: font.body, fontStyle: '700', fontSize: '26px', color: css.ink, backgroundColor: css.cream, align: 'center', padding: { x: 22, y: 14 }, wordWrap: { width: Math.min(820, this.view.w - 120) } }).setOrigin(0.5).setResolution(this.view.res).setScrollFactor(0).setDepth(DEPTH.ui + 5);
  }
  protected tick(): void { this.flicker(); if (this.level && this.rec) this.level.setScale(1 + this.rec.level() * 0.9).setAlpha(0.9); }
  protected tapWorld(x: number): void { sound.sand(); this.dust(x); }
}
