import './family.css';
import { app, IS_DEMO, IS_STUDIO } from '../app';
import { music, sound } from '../audio';
import content from '../../content/phrases.json';
import home from '../../content/home.json';
import { usedPhrases, type Saying } from '../content';
import { JOURNEY, LANDS, type LandId } from '../play/lands';
import { learned, today } from '../learn/memory';
import { letterPath, messageId, secondsFor } from '../play/letter';
import { isOver, more } from '../play/time';
import { suggestion } from '../play/weekly';
import { INBOX, shareFile, shareText } from '../native';
import { FACES, LANGS, LIMITS, MAX_CHILDREN, MAX_NAME, type Child, type Lang } from '../save/model';
import { packBackup, readBackup } from '../voice/backup';
import { prepare } from '../voice/decode';
import { MAX_SECONDS, RATE, VoiceError, type Why } from '../voice/dsp';
import { bytesOf } from '../voice/bytes';
import { Recorder } from '../voice/recorder';
import { DEFAULTS } from '../voice/speaker';
import { STUDIO, VOICES, type AnyVoice } from '../voice/voices';
import { button, el, fill, icon, type Icon } from './dom';
import { language, TEXT, type Text } from './text';

type Phrase = Saying;
type Tab = 'voices' | 'progress' | 'settings';
/** Only approved phrases. The studio lists all of them. */
const USED: Phrase[] = usedPhrases(IS_DEMO, IS_STUDIO);
const HERE: readonly LandId[] = IS_DEMO ? ['reerka'] : LANDS;
const ORDER = USED.map((p) => p.id);
const MAX_RECORDING_MS = 15000;
const isMessage = (p: { id: string }): boolean => p.id.startsWith(messageId(''));
/** Names of places, the same in every language. */
/** A message from the family for the end of a land. */
const MESSAGE_SECONDS = secondsFor('reerka');
const NAME: Record<string, string> = { reerka: 'Reerka', ceelka: 'Ceelka', suuqa: 'Suuqa', xeebta: 'Xeebta', jidka: 'Jidka Xiddigaha' };
const seconds = (wav: Uint8Array): number => (wav.length - 44) / 2 / RATE;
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
  private get lang(): Lang { return language(); }
  private get voice(): AnyVoice { return IS_STUDIO ? STUDIO : app.store.data.settings.voice; }
  /** The personal messages, one for each land, are recorded and stored like phrases. */
  private get messages(): Phrase[] { const t = this.t; return HERE.map((land) => ({ id: messageId(land), somali: t.message(NAME[land]!), english: t.messageNote, french: t.messageNote, reviewed: true, land })); }
  private who(c: Child): string { return c.name || this.t.child(app.store.data.profiles.indexOf(c) + 1); }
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
    fill(this.root!, el('header', '', back ? button('back', t.back, back, '', true) : false, el('h1', '', title), ...tools, button('close', t.close, () => this.close(), '', true)), this.main);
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
      el('h2', '', t.starters), el('div', 'list', ...starters.map(phrase)), ...JOURNEY.map((land) => [land, rest.filter((p) => p.land === land)] as const).filter(([, l]) => l.length).map(([land, l]) => el('section', '', el('h2', '', `${t.more}: ${NAME[land]}`), el('div', 'list', ...l.map(phrase)))),
      el('h2', '', t.messages), el('p', '', t.messageHow), el('div', 'list', ...this.messages.map(phrase)),
      el('h2', '', t.backup), el('p', '', t.backupHow), el('div', 'row', button('box', t.backupMake, () => void this.backup()), button('file', t.backupLoad, () => pick.click()), pick),
    ];
  }
  /** Only the phrases that are still missing in this voice, or all when none is. */
  private async sendList(): Promise<void> {
    const t = this.t; const open = USED.filter((p) => !app.clips.has(this.voice, p.id)); const list = open.length ? open : USED;
    // A blank line and the name of the land between the groups, so a long list can be done in parts.
    let last = ''; const lines = list.map((p, i) => { const land = content.starters.includes(p.id) ? '' : NAME[p.land]!; const head = land !== last ? `\n${land}\n` : ''; last = land; return `${head}${i + 1}. ${p.somali} (${this.meaning(p)})`; });
    await shareText(`${t.shareText}\n\n${lines.join('\n')}`, t.shareTitle).catch(() => undefined);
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
      kids.push(el('div', 'row', button('mic', has ? t.again : t.record, () => void this.record(p), 'main'), has ? button('play', t.play, play) : el('span'), has ? button('trash', t.remove, () => { fill(sure, this.note(t.removeSure, true), button('trash', t.remove, () => void app.clips.remove(v, p.id).then(home, home), 'stop'), button(undefined, t.cancel, () => fill(sure))); }) : el('span')), sure);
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
    await new Promise<void>((ok) => { stop = ok; setTimeout(ok, isMessage(p) ? MESSAGE_SECONDS * 1000 - 1000 : MAX_RECORDING_MS); });
    if (!here()) return; // Left the page: the recording was cancelled.
    status.textContent = t.working;
    try { const wav = await prepare(await r.stop(), isMessage(p) ? MESSAGE_SECONDS : undefined); if (here()) { this.recorder = undefined; this.edit(p, wav); } } catch (e) { if (here()) { this.recorder = undefined; this.edit(p, undefined, why(e)); } }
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
    try { const raw = await app.files.read(path); if (!raw) throw new VoiceError('damaged'); wav = await prepare(raw, MESSAGE_SECONDS); } catch (e) {
      if (this.page !== page) return;
      this.show(t.shared, undefined, [this.note(t.why[why(e)], true), el('div', 'row', button('close', t.skip, () => next(), 'main')), rest.length > 0 && el('p', '', t.left(rest.length))]); return;
    }
    if (this.page !== page) return;
    // Longer than any phrase: then it can only be a personal message.
    const long = seconds(wav) > MAX_SECONDS; if (long && IS_STUDIO) { this.show(t.shared, undefined, [this.note(t.why.long, true), el('div', 'row', button('close', t.skip, () => next(), 'main'))]); return; }
    const messages = this.messages; const offer = long ? messages : IS_STUDIO ? USED : [...USED, ...messages]; const first = messages.map((m) => m.id);
    const suggested = app.clips.next(this.voice, long ? first : ORDER); let choice = suggested ?? (long ? first : ORDER)[0]!;
    const warn = el('p', '', ''); const listen = () => { app.speaker.stop(); void app.speaker.play(new Blob([wav as BlobPart], { type: 'audio/wav' })); };
    const items = offer.map((p) => { const b = el('button', '', el('span', '', p.somali, el('small', '', this.meaning(p) + (p.id === suggested ? ` · ${t.suggested}` : ''))), app.clips.has(this.voice, p.id) && icon('check')); b.type = 'button'; b.dataset.phrase = p.id; b.onclick = () => { choice = p.id; mark(); }; return b; });
    const mark = () => { items.forEach((b) => b.setAttribute('aria-selected', String(b.dataset.phrase === choice))); warn.textContent = app.clips.has(this.voice, choice) ? t.replaces : ''; };
    const whose = IS_STUDIO ? [] : [el('div', 'row', ...VOICES.map((id) => { const b = button(undefined, t.names[id], () => { app.store.data.settings.voice = id; void app.store.save(); void this.incoming(waiting); }); b.setAttribute('aria-pressed', String(id === this.voice)); return b; }))];
    const save = () => { const p = offer.find((q) => q.id === choice)!; void this.keep(p, wav, () => next(this.note(t.done(app.clips.count(this.voice, content.starters), content.starters.length)))); };
    this.show(t.shared, undefined, [error && this.note(t.why[error], true), el('div', 'row', button('play', t.play, listen), button('check', t.keep, save, 'main'), button('trash', t.skip, () => next())), warn, rest.length > 0 && el('p', '', t.left(rest.length)), ...whose, el('h2', '', t.which), long && this.note(t.onlyMessage), el('div', 'list', ...items)]);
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
    try { if (f.size > 400_000_000) throw new VoiceError('backup'); r = readBackup(await bytesOf(f)); } catch { this.home(this.note(t.why.backup, true)); return; }
    const go = async () => { let n = 0; try { for (const c of r.clips) { await app.clips.put(c.voice, c.phrase, c.wav); n++; } this.home(this.note(t.backupDone(n) + (r.skipped ? t.backupSkipped(r.skipped) : ''))); } catch { this.home(this.note(t.backupPart(n), true)); } };
    this.show(t.backup, () => this.home(), [this.note(t.backupAsk(r.clips.length)), el('div', 'row', button('check', t.restore, () => void go(), 'main'), button(undefined, t.cancel, () => this.home()))]);
  }

  // ---------- Progress ----------
  private progress(): Node[] {
    const t = this.t; const c = app.store.child; const m = c.memory; const met = USED.filter((p) => m[p.id]?.seen); const out: Node[] = [];
    if (app.store.data.profiles.length > 1) out.push(el('h2', '', this.who(c)));
    const idea = suggestion(m, today()); const said = idea && USED.find((p) => p.id === idea);
    if (said) out.push(el('div', 'week', el('h2', '', t.week), el('div', 'big', said.somali, el('small', '', this.meaning(said))), el('p', '', (home as Record<string, { english: string; french: string }>)[said.id]![this.lang === 'fr' ? 'french' : 'english'])));
    if (!met.length) out.push(el('p', '', t.nothing));
    else {
      const known = met.filter((p) => learned(m[p.id])); const weak = met.filter((p) => m[p.id]!.strength <= 1 && !learned(m[p.id])); const chips = (l: Phrase[]) => el('ul', '', ...l.map((p) => el('li', '', `${p.somali} (${this.meaning(p)})`)));
      out.push(el('div', 'big', t.understands(known.length), el('small', '', t.learning(met.length - known.length)))); if (known.length) out.push(chips(known));
      if (weak.length) out.push(el('h2', '', t.needs), chips(weak)); out.push(el('p', '', t.learnedNote));
    }
    out.push(el('h2', '', t.letters)); const letters = el('div', '', el('p', '', t.letterNone)); out.push(letters); const page = this.page + 1;
    void Promise.all(app.store.data.profiles.map((q) => HERE.map((land) => ({ q, land }))).reduce((a, b) => a.concat(b), []).map(async ({ q, land }) => ({ q, land, wav: await app.files.read(letterPath(q, land)).catch(() => undefined) }))).then((all) => {
      const have = all.filter((a) => a.wav); if (this.page !== page || !have.length) return;
      fill(letters, ...have.map(({ q, land, wav }) => el('div', '', el('p', '', t.letterHow(this.who(q), NAME[land]!)), el('div', 'row', button('play', t.play, () => { app.speaker.stop(); void app.speaker.play(new Blob([wav! as BlobPart], { type: 'audio/wav' })); }), button('send', t.letterSend, () => void this.sendLetter(wav!), 'main')))));
    });
    return out;
  }
  private async sendLetter(wav: Uint8Array): Promise<void> { try { await shareFile(app.files, 'warqad.wav', wav, this.t.letterTitle, 'audio/wav'); } catch { this.home(this.note(this.t.why.full, true)); } }

  // ---------- Settings ----------
  private settings(): Node[] {
    const t = this.t; const s = app.store.data.settings; const pressed = (b: HTMLButtonElement, on: boolean) => { b.setAttribute('aria-pressed', String(on)); return b; };
    /** A row of choices, of which one is on. */
    const choice = <T>(all: readonly T[], now: T, label: (v: T) => string, set: (v: T) => void) => el('div', 'row', ...all.map((v) => pressed(button(undefined, label(v), () => { set(v); void app.store.save(); this.home(); }), v === now)));
    const c = app.store.child; const day = today(); const sec = c.played?.day === day ? c.played.sec : 0; const yes = [true, false]; const word = (on: boolean) => (on ? t.on : t.off);
    return [
      el('h2', '', t.children), el('p', '', t.childrenHow), ...this.children(),
      el('h2', '', t.limit), el('p', '', t.limitHow), choice(LIMITS, s.limit as (typeof LIMITS)[number], (n) => (n ? t.minutes(n) : t.off), (n) => { s.limit = n; }), el('p', '', t.played(Math.round(sec / 60))),
      isOver(c, s.limit, day) ? el('div', 'row', button(undefined, t.moreTime, () => { more(c, s.limit, 15, day); void app.store.save(); this.home(); }, 'main')) : el('span'),
      el('h2', '', t.language), choice(LANGS, this.lang, (l) => LANGUAGE[l], (l) => { s.lang = l; }),
      el('h2', '', t.music), choice(yes, s.music, word, (on) => { s.music = on; music.enable(on); }),
      el('h2', '', t.contrast), el('p', '', t.contrastHow), choice(yes, s.contrast, word, (on) => { s.contrast = on; }),
      el('h2', '', t.erase), el('p', '', t.eraseHow), el('div', 'row', button('trash', t.erase, () => this.erase())),
    ];
  }
  private children(): Node[] {
    const t = this.t; const st = app.store; const all = st.data.profiles;
    const rows = all.map((c, i) => {
      const name = el('input'); name.type = 'text'; name.maxLength = MAX_NAME; name.value = c.name; name.placeholder = t.child(i + 1); name.setAttribute('aria-label', `${t.name}: ${t.child(i + 1)}`); name.autocomplete = 'off'; name.oninput = () => { c.name = name.value.trim(); }; name.onchange = () => void st.save();
      const now = button(undefined, i === st.data.active ? t.playing : t.choose, () => { st.choose(i); void st.save(); this.home(); }); now.setAttribute('aria-pressed', String(i === st.data.active)); now.dataset.child = String(i);
      const face = el('img', 'face'); face.alt = ''; face.src = `art/face_${FACES[c.face]}.webp`;
      return el('div', 'row', face, name, now, all.length > 1 && button('trash', t.removeChild, () => this.show(t.children, () => this.home(), [this.note(t.removeChildSure(this.who(c)), true), el('div', 'row', button('trash', t.removeChild, () => void st.removeChild(i).then(() => st.save()).then(() => this.home()), 'stop'), button(undefined, t.cancel, () => this.home()))]), '', true));
    });
    if (all.length < MAX_CHILDREN) rows.push(el('div', 'row', button(undefined, t.add, () => { st.addChild(''); void st.save(); this.home(); })));
    return rows;
  }
  /** Asked twice, because nothing brings a grandmother's recordings back. */
  private erase(): void {
    const t = this.t; const cancel = () => button(undefined, t.cancel, () => this.home(), 'main');
    const really = () => this.show(t.erase, () => this.home(), [this.note(t.eraseReally, true), el('div', 'row', cancel(), button('trash', t.eraseYes, () => void app.store.erase().then(() => location.reload(), () => this.home(this.note(t.why.save, true))), 'stop'))]);
    this.show(t.erase, () => this.home(), [this.note(t.eraseSure, true), el('div', 'row', cancel(), button('box', t.backupMake, () => void this.backup()), button('trash', t.erase, really, 'stop'))]);
  }
}
