import './family.css';
import { app, IS_STUDIO } from '../app';
import { music, sound } from '../audio';
import content from '../../content/phrases.json';
import { learned } from '../learn/memory';
import { INBOX, shareFile, shareText } from '../native';
import { LANGS, type Lang } from '../save/model';
import { packBackup, readBackup } from '../voice/backup';
import { prepare } from '../voice/decode';
import { VoiceError, type Why } from '../voice/dsp';
import { Recorder } from '../voice/recorder';
import { DEFAULTS } from '../voice/speaker';
import { STUDIO, VOICES, type AnyVoice } from '../voice/voices';
import { add, button, el, icon, type Icon } from './dom';
import { TEXT, type Text } from './text';

type Phrase = (typeof content.phrases)[number];
type Tab = 'voices' | 'progress' | 'settings';
/** Only approved phrases. The studio lists all of them. */
const USED: Phrase[] = [...content.starters.map((id) => content.phrases.find((p) => p.id === id)!), ...content.phrases.filter((p) => !content.starters.includes(p.id) && (p.reviewed || IS_STUDIO))];
const ORDER = USED.map((p) => p.id);
const MAX_RECORDING_MS = 15000;
const LANGUAGE: Record<Lang, string> = { en: 'English', fr: 'Français' };
const why = (e: unknown): Why => (e instanceof VoiceError ? e.why : 'save');

/** The part for parents. Plain web page elements, so text can scroll, grow and be read aloud. */
export class Family {
  private root?: HTMLElement; private main!: HTMLElement; private tab: Tab = 'voices';
  /** What the back button does on this page. */
  private onBack: () => void = () => this.close();
  private recorder?: Recorder; private page = 0;
  constructor(private readonly changed: (open: boolean) => void) {}

  get isOpen(): boolean { return !!this.root; }
  private get t(): Text { return TEXT[this.lang]; }
  private get lang(): Lang { return app.store.data.settings.lang ?? (navigator.language.toLowerCase().startsWith('fr') ? 'fr' : 'en'); }
  private get voice(): AnyVoice { return IS_STUDIO ? STUDIO : app.store.data.settings.voice; }
  private meaning(p: Phrase): string { return this.lang === 'fr' ? p.french : p.english; }

  open(): void { this.start(); if (IS_STUDIO) this.home(); else this.gate(); }
  close(): void { this.leavePage(); this.root?.remove(); this.root = undefined; this.changed(false); }
  back(): void { this.onBack(); }

  private start(): void { if (this.root) return; this.root = el('div'); this.root.id = 'family'; this.root.setAttribute('role', 'dialog'); document.body.append(this.root); this.changed(true); }
  private leavePage(): void { this.page++; this.recorder?.cancel(); this.recorder = undefined; app.speaker.stop(); }
  /** Replace the page. `back` is where its back button and the phone's back button lead. */
  private show(title: string, back: (() => void) | undefined, kids: (Node | string | false | undefined)[], tools: Node[] = []): void {
    this.leavePage(); this.onBack = back ?? (() => this.close());
    this.main = el('main', '', ...kids); const t = this.t;
    this.root!.replaceChildren(el('header', '', back ? button('back', t.back, back, '', true) : false, el('h1', '', title), ...tools, button('close', t.close, () => this.close(), '', true)), this.main);
    this.root!.setAttribute('aria-label', title); this.root!.lang = this.lang;
  }

  // ---------- Parent gate ----------
  private gate(): void {
    const t = this.t; const a = 3 + Math.floor(Math.random() * 6), b = 12 + Math.floor(Math.random() * 7); let typed = '';
    const sum = el('div', 'sum', `${a} × ${b} = `); const out = el('span', '', '…'); sum.append(out);
    const press = (d: string) => { typed += d; out.textContent = typed; const right = String(a * b); if (typed === right) this.home(); else if (typed.length >= right.length) { typed = ''; setTimeout(() => { out.textContent = '…'; }, 350); } };
    this.show(t.gate, undefined, [el('div', 'center', el('p', '', t.gateHint), sum, el('div', 'pad', ...'1234567890'.split('').map((d) => button(undefined, d, () => press(d)))))]);
    sum.dataset.answer = String(a * b);
  }

  // ---------- Main page ----------
  private home(message?: Node): void {
    const t = this.t; const tabs: [Tab, Icon, string][] = [['voices', 'voice', t.voices], ['progress', 'chart', t.progress], ['settings', 'gear', t.settings]];
    const body = this.tab === 'voices' ? this.voices() : this.tab === 'progress' ? this.progress() : this.settings();
    this.show(IS_STUDIO ? 'Codka Studio' : t.title, undefined, [message, ...body], tabs.map(([id, ic, label]) => { const b = button(ic, label, () => { this.tab = id; this.home(); }); b.setAttribute('aria-pressed', String(this.tab === id)); return b; }));
  }
  private note(text: string, bad = false): HTMLElement { const n = el('p', bad ? 'note bad' : 'note', text); n.setAttribute('role', bad ? 'alert' : 'status'); return n; }

  private voices(): Node[] {
    const t = this.t; const v = this.voice; const goal = IS_STUDIO ? ORDER : content.starters; const n = app.clips.count(v, goal);
    const bar = el('div', 'bar', el('i')); (bar.firstChild as HTMLElement).style.width = `${(n / goal.length) * 100}%`;
    const phrase = (p: Phrase) => { const has = app.clips.has(v, p.id); const b = el('button', '', el('span', '', p.somali, el('small', '', this.meaning(p))), icon(has ? 'check' : 'mic')); b.type = 'button'; b.dataset.phrase = p.id; b.lastElementChild!.setAttribute('class', has ? 'yes' : ''); b.setAttribute('aria-label', `${p.somali}. ${this.meaning(p)}. ${has ? t.recorded : t.none}`); b.onclick = () => this.edit(p); return b; };
    if (IS_STUDIO) return [el('p', '', 'Record the default voice here. Phrases marked “not approved” are not used in the game yet. When you are done, export the file and add it to the project.'), el('p', '', `${n} / ${ORDER.length}`), bar, el('div', 'row', button('file', 'Export', () => void this.exportStudio(), 'main')), el('div', 'list', ...USED.map((p) => { const b = phrase(p); if (!p.reviewed) b.querySelector('small')!.textContent += ' (not approved)'; return b; }))];
    const choose = VOICES.map((id) => { const b = button(undefined, t.names[id], () => { app.store.data.settings.voice = id; void app.store.save(); this.home(); }); b.setAttribute('aria-pressed', String(v === id)); return b; });
    const starters = USED.filter((p) => content.starters.includes(p.id)), rest = USED.filter((p) => !content.starters.includes(p.id));
    const pick = el('input'); pick.type = 'file'; pick.accept = '.zip,application/zip,application/octet-stream'; pick.hidden = true; pick.onchange = () => { const f = pick.files?.[0]; if (f) void this.restore(f); };
    return [
      el('h2', '', t.whose), el('div', 'row', ...choose), el('p', '', t.ready(n, goal.length)), bar, el('p', '', n === goal.length ? t.personal : DEFAULTS.length ? t.missing : t.missingNone),
      el('p', '', t.shareHow), el('div', 'row', button('send', t.share, () => void this.sendList(), 'main')),
      el('h2', '', t.starters), el('div', 'list', ...starters.map(phrase)), rest.length ? el('h2', '', t.more) : el('span'), el('div', 'list', ...rest.map(phrase)),
      el('h2', '', t.backup), el('p', '', t.backupHow), el('div', 'row', button('box', t.backupMake, () => void this.backup()), button('file', t.backupLoad, () => pick.click()), pick),
    ];
  }
  /** Only the phrases that are still missing in this voice, or all when none is. */
  private async sendList(): Promise<void> {
    const t = this.t; const open = USED.filter((p) => !app.clips.has(this.voice, p.id)); const list = open.length ? open : USED;
    await shareText(`${t.shareText}\n\n${list.map((p, i) => `${i + 1}. ${p.somali} (${this.meaning(p)})`).join('\n')}`, t.shareTitle).catch(() => undefined);
  }

  // ---------- One phrase ----------
  private edit(p: Phrase, fresh?: Uint8Array, problem?: Why): void {
    const t = this.t; const v = this.voice; const has = app.clips.has(v, p.id); const home = () => this.home();
    const play = () => { void app.clips.get(v, p.id).then((w) => { if (w) void app.speaker.play(new Blob([(fresh ?? w) as BlobPart], { type: 'audio/wav' })); }); };
    const playFresh = () => { if (fresh) { app.speaker.stop(); void app.speaker.play(new Blob([fresh as BlobPart], { type: 'audio/wav' })); } };
    const kids: Node[] = [el('div', 'big', p.somali, el('small', '', this.meaning(p)))];
    if (problem) kids.push(this.note(t.why[problem], true));
    if (fresh) {
      kids.push(el('p', '', t.check), el('div', 'row', button('play', t.play, playFresh), button('check', t.keep, () => void this.keep(p, fresh, () => this.home(this.note(`${t.saved}: ${p.somali}`))), 'main'), button('again', t.again, () => void this.record(p))));
      if (has) kids.push(el('p', '', t.replaces));
    } else {
      const sure = el('div', 'row');
      kids.push(el('div', 'row', button('mic', has ? t.again : t.record, () => void this.record(p), 'main'), has ? button('play', t.play, play) : el('span'), has ? button('trash', t.remove, () => { sure.replaceChildren(this.note(t.removeSure, true), button('trash', t.remove, () => void app.clips.remove(v, p.id).then(home, home), 'stop'), button(undefined, t.cancel, () => sure.replaceChildren())); }) : el('span')), sure);
    }
    this.show(t.names[v], home, kids); playFresh();
  }
  private async record(p: Phrase): Promise<void> {
    const t = this.t; const status = el('p', '', t.working); const meter = el('div', 'meter', el('i')); let stop = () => {};
    this.show(t.names[this.voice], () => this.edit(p), [el('div', 'big', p.somali, el('small', '', this.meaning(p))), status, meter, el('div', 'row', button('stop', t.stop, () => stop(), 'stop'))]);
    const page = this.page; const here = () => this.page === page;
    let r: Recorder;
    try { r = await Recorder.start(); } catch (e) { if (here()) this.edit(p, undefined, why(e)); return; }
    if (!here()) { r.cancel(); return; }
    this.recorder = r; status.textContent = t.recording;
    const draw = () => { if (!here()) return; (meter.firstChild as HTMLElement).style.transform = `scaleX(${r.level()})`; requestAnimationFrame(draw); }; draw();
    await new Promise<void>((ok) => { stop = ok; setTimeout(ok, MAX_RECORDING_MS); });
    if (!here()) return; // Left the page: the recording was cancelled.
    status.textContent = t.working;
    try { const wav = await prepare(await r.stop()); if (here()) { this.recorder = undefined; this.edit(p, wav); } } catch (e) { if (here()) { this.recorder = undefined; this.edit(p, undefined, why(e)); } }
  }
  private async keep(p: Phrase, wav: Uint8Array, then: () => void): Promise<void> {
    try { await app.clips.put(this.voice, p.id, wav); sound.bead(); then(); } catch (e) { this.main.prepend(this.note(this.t.why[why(e)], true)); this.main.scrollTop = 0; }
  }

  // ---------- Voice notes from WhatsApp ----------
  /** Opens without the gate: sharing a voice note is something only a parent does. */
  async received(error?: Why): Promise<void> {
    const waiting = await app.files.list(INBOX).catch(() => [] as string[]);
    if (!waiting.length) { if (error) { this.start(); this.home(this.note(this.t.why[error], true)); } return; }
    this.start(); await this.incoming(waiting.sort(), error);
  }
  private async incoming(waiting: string[], error?: Why): Promise<void> {
    const t = this.t; const path = waiting[0]!; const rest = waiting.slice(1);
    const next = (done?: Node) => void app.files.remove(path).catch(() => undefined).then(() => (rest.length ? this.incoming(rest) : (this.tab = 'voices', this.home(done))));
    this.show(t.shared, undefined, [el('p', '', t.working)]); const page = this.page;
    let wav: Uint8Array;
    try { const raw = await app.files.read(path); if (!raw) throw new VoiceError('damaged'); wav = await prepare(raw); } catch (e) {
      if (this.page !== page) return;
      this.show(t.shared, undefined, [this.note(t.why[why(e)], true), el('div', 'row', button('close', t.skip, () => next(), 'main')), rest.length > 0 && el('p', '', t.left(rest.length))]); return;
    }
    if (this.page !== page) return;
    let choice = app.clips.next(this.voice, ORDER) ?? ORDER[0]!; const suggestion = app.clips.next(this.voice, ORDER);
    const warn = el('p', '', ''); const listen = () => { app.speaker.stop(); void app.speaker.play(new Blob([wav as BlobPart], { type: 'audio/wav' })); };
    const items = USED.map((p) => { const b = el('button', '', el('span', '', p.somali, el('small', '', this.meaning(p) + (p.id === suggestion ? ` · ${t.suggested}` : ''))), app.clips.has(this.voice, p.id) && icon('check')); b.type = 'button'; b.dataset.phrase = p.id; b.onclick = () => { choice = p.id; mark(); }; return b; });
    const mark = () => { items.forEach((b) => b.setAttribute('aria-selected', String(b.dataset.phrase === choice))); warn.textContent = app.clips.has(this.voice, choice) ? t.replaces : ''; };
    const whose = IS_STUDIO ? [] : [el('div', 'row', ...VOICES.map((id) => { const b = button(undefined, t.names[id], () => { app.store.data.settings.voice = id; void app.store.save(); void this.incoming(waiting); }); b.setAttribute('aria-pressed', String(id === this.voice)); return b; }))];
    const save = () => { const p = USED.find((q) => q.id === choice)!; void this.keep(p, wav, () => next(this.note(t.done(app.clips.count(this.voice, content.starters), content.starters.length)))); };
    this.show(t.shared, undefined, [error && this.note(t.why[error], true), el('div', 'row', button('play', t.play, listen), button('check', t.keep, save, 'main'), button('trash', t.skip, () => next())), warn, rest.length > 0 && el('p', '', t.left(rest.length)), ...whose, el('h2', '', t.which), el('div', 'list', ...items)]);
    mark(); listen();
  }

  // ---------- Backup ----------
  private async backup(): Promise<void> {
    const t = this.t; if (!app.clips.all().length) { this.home(this.note(t.backupNone)); return; }
    try { const d = new Date().toISOString().slice(0, 10); await shareFile(app.files, `codka-ayeeyo-${d}.zip`, await packBackup(app.clips), t.backup); } catch (e) { this.home(this.note(t.why[(e as { message?: string }).message?.includes('room') ? 'full' : 'save'], true)); }
  }
  private async exportStudio(): Promise<void> { await shareFile(app.files, 'default-voice.zip', await packBackup(app.clips, [STUDIO]), 'Export').catch(() => this.home(this.note(this.t.why.save, true))); }
  private async restore(f: File): Promise<void> {
    const t = this.t; let r: ReturnType<typeof readBackup>;
    try { if (f.size > 400_000_000) throw new VoiceError('backup'); r = readBackup(new Uint8Array(await f.arrayBuffer())); } catch { this.home(this.note(t.why.backup, true)); return; }
    const go = async () => { let n = 0; try { for (const c of r.clips) { await app.clips.put(c.voice, c.phrase, c.wav); n++; } this.home(this.note(t.backupDone(n) + (r.skipped ? t.backupSkipped(r.skipped) : ''))); } catch { this.home(this.note(t.backupPart(n), true)); } };
    this.show(t.backup, () => this.home(), [this.note(t.backupAsk(r.clips.length)), el('div', 'row', button('check', t.restore, () => void go(), 'main'), button(undefined, t.cancel, () => this.home()))]);
  }

  // ---------- Progress and settings ----------
  private progress(): Node[] {
    const t = this.t; const m = app.store.child.memory; const met = USED.filter((p) => m[p.id]?.seen); if (!met.length) return [el('p', '', t.nothing)];
    const known = met.filter((p) => learned(m[p.id])); const weak = met.filter((p) => m[p.id]!.strength <= 1 && !learned(m[p.id])); const chips = (l: Phrase[]) => el('ul', '', ...l.map((p) => el('li', '', `${p.somali} (${this.meaning(p)})`)));
    const out: Node[] = [el('div', 'big', t.understands(known.length), el('small', '', t.learning(met.length - known.length)))]; if (known.length) out.push(chips(known));
    if (weak.length) out.push(el('h2', '', t.needs), chips(weak)); out.push(el('p', '', t.learnedNote)); return out;
  }
  private settings(): Node[] {
    const t = this.t; const s = app.store.data.settings; const pressed = (b: HTMLButtonElement, on: boolean) => { b.setAttribute('aria-pressed', String(on)); return b; };
    const row = el('div', 'row'); add(row, LANGS.map((l) => pressed(button(undefined, LANGUAGE[l], () => { s.lang = l; void app.store.save(); this.home(); }), l === this.lang)));
    const tune = (on: boolean) => pressed(button(undefined, on ? t.on : t.off, () => { s.music = on; music.enable(on); void app.store.save(); this.home(); }), s.music === on);
    return [el('h2', '', t.language), row, el('h2', '', t.music), el('div', 'row', tune(true), tune(false))];
  }
}
