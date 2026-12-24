// Goes through the parents' area in a browser: gate, recording, voice notes, bad files, full storage, backup. Usage: npm run family
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { check, goTo, openBrowser, play, report, scene, shot, slow, tap } from './browser.mjs';

// The microphone hears a tone for a moment, then silence, again and again.
const mic = join(tmpdir(), 'mic.wav'); { const n = 48000 * 3; const b = Buffer.alloc(44 + n * 2); b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(48000, 24); b.writeUInt32LE(96000, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40); for (let i = 0; i < n; i++) { const t = i / 48000; b.writeInt16LE(Math.round(t % 1.5 > 0.3 && t % 1.5 < 1.2 ? 9000 * Math.sin(t * 1400) : 0), 44 + i * 2); } writeFileSync(mic, b); }
const { page, browser, close } = await openBrowser(['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', `--use-file-for-fake-audio-capture=${mic}`]);
const context = (locale = 'en-GB', permissions = ['microphone'], size = [915, 412]) => browser.newContext({ viewport: { width: size[0], height: size[1] }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, locale, permissions, acceptDownloads: true });
const sound = (n) => readFileSync(new URL(`../tests/sounds/${n}`, import.meta.url)).toString('base64');
const enter = async (p) => { const at = await scene(p, '(s) => s.edgeLeft() + 58'); await tap(p, at, 82); await play(p, 0.5); await p.waitForSelector('#family .sum', { timeout: slow * 5000 }); for (const d of await p.getAttribute('.sum', 'data-answer')) await p.click(`.pad button:has(span:text-is("${d}"))`); await p.waitForSelector('[data-phrase]'); };
const press = (p, label) => p.click(`#family button:has-text("${label}")`);
const clips = (p) => p.evaluate(() => window.__app.clips.all().map((c) => `${c.voice}/${c.phrase}`).sort());
/** The land has loaded all its pictures. */
const ready = (p) => p.waitForFunction(() => window.__game?.scene.isActive('reerka') || window.__game?.scene.isPaused('reerka'), null, { timeout: slow * 40000 });
/** Another app shares files: they wait in the inbox when the game opens. */
const share = async (p, names) => { await ready(p); await p.evaluate(async (list) => { let i = 0; for (const b of list) await window.__app.files.write(`inbox/${i++}`, Uint8Array.from(atob(b), (c) => c.charCodeAt(0))); }, names.map(sound)); await p.reload(); await ready(p); await p.waitForSelector('#family .list, #family .note', { timeout: slow * 15000 }); await p.evaluate(() => window.__game.loop.sleep()); };
const pic = (p, n) => p.screenshot({ path: `shots/${n}.png` });
/** Every button is big enough and nothing sticks out of the screen. */
const layout = async (p, where) => { const bad = await p.evaluate(() => [...document.querySelectorAll('#family button')].filter((b) => { const r = b.getBoundingClientRect(); return r.height < 55.5 || r.width < 55.5 || r.left < -1 || r.right > innerWidth + 1; }).map((b) => b.textContent)); check(!bad.length, `${where}: too small or off screen: ${bad.join(', ')}`);
  // Text must stand out from what is behind it (4.5 to 1).
  const faint = await p.evaluate(() => { const rgb = (c) => c.match(/[\d.]+/g).map(Number); const lum = (c) => { const [r, g, b] = rgb(c).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; }; const out = []; const w = document.createTreeWalker(document.querySelector('#family'), NodeFilter.SHOW_TEXT);
    while (w.nextNode()) { if (!w.currentNode.textContent.trim()) continue; let e = w.currentNode.parentElement; const a = lum(getComputedStyle(e).color); while (e && rgb(getComputedStyle(e).backgroundColor)[3] === 0) e = e.parentElement; const b = lum(getComputedStyle(e).backgroundColor); const k = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); if (k < 4.5) out.push(`${w.currentNode.textContent} ${k.toFixed(1)}`); } return out; });
  check(!faint.length, `${where}: hard to read: ${faint.join(', ')}`); };

const runs = {
  async record() {
    const p = await page('record', { context: await context() }); check(await p.evaluate(() => navigator.permissions.query({ name: 'microphone' }).then((q) => q.state)) === 'granted', 'test set-up: no microphone');
    let asked = 0; await p.exposeFunction('micAsked', () => { asked++; }); await p.evaluate(() => { const m = navigator.mediaDevices; const real = m.getUserMedia.bind(m); m.getUserMedia = (c) => { window.micAsked(); return real(c); }; });
    await shot(p, 'camp'); await enter(p); await pic(p, 'family_voices'); await layout(p, 'voices'); check(asked === 0, 'the microphone was used before anyone pressed record');
    await p.click('[data-phrase=kaalay]'); await press(p, 'Record'); await p.waitForSelector('text=Speak now'); await p.waitForTimeout(1900); await pic(p, 'family_recording'); await press(p, 'Stop'); await p.waitForSelector('text=Keep', { timeout: slow * 8000 }); await pic(p, 'family_check'); check((await clips(p)).length === 0, 'saved before Keep was pressed');
    await press(p, 'Keep'); await p.waitForSelector('text=1 of 12'); check(asked === 1, `the microphone was asked ${asked} times`); check((await clips(p)).join() === 'ayeeyo/kaalay', 'recording not saved');
    const s = await p.evaluate(async () => { const w = await window.__app.clips.get('ayeeyo', 'kaalay'); return (w.length - 44) / 48000; }); check(s > 0.6 && s < 8, `recording is ${s} s long`);
    // The game now speaks with the family voice, and shows no words.
    await p.click('#family [aria-label=Close]'); const said = await p.evaluate(async () => { const a = window.__app; const src = a.speaker.source('kaalay'); const t = performance.now(); await a.speaker.say('kaalay', false, () => Promise.reject(new Error('placeholder'))); return [src, performance.now() - t, a.speaker.source('istaag')]; });
    check(said[0] === 'family' && said[1] > 500 && said[1] < slow * 4000 && said[2] === 'placeholder', `family voice did not play: ${said}`);
    await goTo(p, 'reerka_1'); for (let i = 0; i < 40 && !(await scene(p, '(s) => s.waitingFor?.length')); i++) { await play(p, 1.5); await p.waitForTimeout(150); }
    check(await scene(p, "(s) => s.status.phrase === 'kaalay' && !s.bubble"), 'words are shown although there is a real voice');
    // Switch the voice, delete the recording.
    await goTo(p, 'reerka'); await enter(p); await press(p, 'Awoowe'); await p.waitForSelector('text=0 of 12'); await press(p, 'Ayeeyo'); await p.click('[data-phrase=kaalay]'); await layout(p, 'phrase'); await press(p, 'Delete'); check((await clips(p)).length === 1, 'deleted without asking'); await p.click('#family button.stop'); await p.waitForSelector('text=0 of 12'); check((await clips(p)).length === 0, 'not deleted');
    // Leave in the middle of a recording.
    await p.click('[data-phrase=istaag]'); await press(p, 'Record'); await p.waitForSelector('text=Speak now'); await p.evaluate(() => window.dispatchEvent(new Event('goback'))); await p.waitForTimeout(200); await p.evaluate(() => window.dispatchEvent(new Event('goback'))); await p.waitForSelector('[data-phrase=istaag]'); check((await clips(p)).length === 0, 'a cancelled recording was saved');
    await press(p, 'Settings'); await layout(p, 'settings'); await press(p, 'Français'); await p.waitForSelector('text=Réglages'); await pic(p, 'family_french'); await press(p, 'Progrès'); await p.waitForSelector('text=Rien pour'); await p.evaluate(() => window.dispatchEvent(new Event('goback'))); check(await p.evaluate(() => !document.querySelector('#family')), 'back did not close the family area'); await p.close(); return 'recording';
  },
  /** While the parents' area covers the game, nothing is drawn behind it. */
  async rest() {
    const p = await page('rest', { context: await context() }); const frames = () => p.evaluate(async () => { const g = window.__game; const a = g.getFrame(); await new Promise((r) => setTimeout(r, 700)); return g.getFrame() - a; });
    await p.evaluate(() => { window.__app.store.child.intro = true; window.__game.loop.wake(); }); check(await frames() > 0, 'test set-up: the game does not draw');
    const at = await scene(p, '(s) => s.edgeLeft() + 58'); await tap(p, at, 82); await p.waitForSelector('#family', { timeout: slow * 8000 }); await p.waitForTimeout(400); const n = await frames(); check(n === 0, `the game drew ${n} pictures behind the parents' area`);
    await p.click('#family [aria-label=Close]'); await p.waitForTimeout(500); check(await frames() > 0, 'the game does not draw again after the parents\' area'); await p.close(); return 'rest behind the parents\' area';
  },
  async refused() {
    const p = await page('refused', { context: await context('fr-FR', []) }); await p.evaluate(() => { window.__app.store.child.intro = true; }); await p.evaluate(() => { navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException('no', 'NotAllowedError')); }); await enter(p); await p.click('[data-phrase=kaalay]'); await press(p, 'Enregistrer'); await p.waitForSelector('text=Le microphone n’est pas disponible'); await pic(p, 'family_refused');
    await p.click('#family [aria-label=Fermer]'); await play(p, 0.7); await tap(p, 500, 690); await play(p, 0.5); check(await scene(p, "(s) => s.child.mood === 'walk'"), 'after a refused microphone the game does not go on'); await p.close(); return 'microphone refused';
  },
  async whatsapp() {
    const ctx = await context(); const p = await page('whatsapp', { context: ctx }); await share(p, ['note.ogg']); await p.waitForSelector('text=Which phrase'); await pic(p, 'family_note'); await layout(p, 'voice note'); check(await p.getAttribute('[aria-selected=true]', 'data-phrase') === 'kaalay', 'the next missing phrase is not suggested'); await press(p, 'Keep'); await p.waitForSelector('text=Saved: 1 of 12');
    const s = await p.evaluate(async () => ((await window.__app.clips.get('ayeeyo', 'kaalay')).length - 44) / 48000); check(s > 1.2 && s < 1.6, `silence was not cut from the voice note: ${s} s`);
    // Several at once, in the order of the list; other file types; choosing another phrase.
    await share(p, ['note.m4a', 'note.mp3']); await p.waitForSelector('text=1 more waiting'); check(await p.getAttribute('[aria-selected=true]', 'data-phrase') === 'fadhiiso', 'does not suggest the second phrase'); await press(p, 'Keep'); await p.waitForFunction(() => document.querySelector('[aria-selected=true]')?.dataset.phrase === 'istaag'); await p.click('[data-phrase=biyo_ii_keen]'); await press(p, 'Keep'); await p.waitForSelector('text=Saved: 3 of 12');
    check((await clips(p)).join() === 'ayeeyo/biyo_ii_keen,ayeeyo/fadhiiso,ayeeyo/kaalay', `wrong phrases saved: ${await clips(p)}`);
    // Closing the app before deciding keeps the note.
    await share(p, ['note.ogg']); await p.reload(); await p.waitForSelector('text=Which phrase', { timeout: slow * 40000 }); await p.click('[data-phrase=kaalay]'); await p.waitForSelector('text=This replaces'); await press(p, 'Do not use'); await p.waitForSelector('text=3 of 12'); check((await p.evaluate(() => window.__app.files.list('inbox/'))).length === 0, 'the inbox was not emptied');
    // Backup, then restore on an empty phone.
    const [file] = await Promise.all([p.waitForEvent('download'), press(p, 'Save a backup')]); const zip = join(tmpdir(), 'backup.zip'); await file.saveAs(zip); await p.close();
    const q = await page('new phone', { context: await context() }); await enter(q); await q.setInputFiles('#family input[type=file]', new URL('../tests/sounds/words.ogg', import.meta.url).pathname); await q.waitForSelector('text=not a Codka Ayeeyo backup'); await q.setInputFiles('#family input[type=file]', zip); await q.waitForSelector('text=Restore 3 recordings'); await press(q, 'Restore'); await q.waitForSelector('text=3 recordings restored'); check((await clips(q)).length === 3, 'backup not restored'); await q.close(); return 'WhatsApp notes, backup';
  },
  async bad() {
    const p = await page('bad files', { context: await context() });
    for (const [f, text] of [['silent.ogg', 'could not hear'], ['old.amr', 'cannot be used'], ['words.ogg', 'cannot be used'], ['cut.ogg', 'damaged'], ['empty.ogg', 'damaged']]) { await share(p, [f]); try { await p.waitForSelector(`#family .note:has-text("${text}")`, { timeout: slow * 6000 }); } catch { check(false, `${f}: expected "${text}", got "${await p.textContent('#family main')}"`); } if (f === 'silent.ogg') await pic(p, 'family_silent'); await press(p, 'Do not use'); await p.waitForSelector('[data-phrase]'); }
    // A bad one between good ones does not stop the rest.
    await share(p, ['note.ogg', 'words.ogg', 'note.ogg']); await press(p, 'Keep'); await p.waitForSelector('text=cannot be used'); await press(p, 'Do not use'); await p.waitForSelector('text=Which phrase'); await press(p, 'Keep'); await p.waitForSelector('text=Saved: 2 of 12'); await p.close(); return 'bad files';
  },
  /** Longer than a phrase: only as the message for the end of the land. */
  async message() {
    const p = await page('message', { context: await context() }); await share(p, ['long.ogg']); await p.waitForSelector('text=only be a message'); await pic(p, 'family_message'); await layout(p, 'message'); check(await p.locator('#family [aria-selected]').count() === 5 && await p.locator('#family [data-phrase=kaalay]').count() === 0, 'a long note can be used as a phrase'); await press(p, 'Keep'); await p.waitForFunction(() => window.__app.clips.has('ayeeyo', 'message_reerka'));
    await p.reload(); await p.waitForFunction(() => window.__app?.clips.has('ayeeyo', 'message_reerka'), null, { timeout: slow * 40000 });
    // The next long note is suggested for the next land.
    await share(p, ['long.ogg']); await p.waitForSelector('text=only be a message'); check(await p.getAttribute('[aria-selected=true]', 'data-phrase') === 'message_ceelka', 'the message for the next land is not suggested'); await p.close(); return 'message for the end of the land';
  },
  async settings() {
    const p = await page('settings', { context: await context() }); await enter(p); await p.evaluate(async () => { await window.__app.files.write('voices/ayeeyo/kaalay.wav', new Uint8Array(100)); await window.__app.files.write('letters/1_reerka.wav', new Uint8Array(100)); });
    await press(p, 'Settings'); await pic(p, 'family_settings'); await layout(p, 'settings'); await press(p, 'Add a child'); await p.waitForSelector('[data-child="1"][aria-pressed=true]'); await p.fill('#family .row:has([data-child="1"]) input', 'Ayaan'); await p.press('#family .row:has([data-child="1"]) input', 'Tab'); await press(p, 'Add a child'); check(await p.locator('text=Add a child').count() === 0, 'more than 3 children'); await pic(p, 'family_children'); await layout(p, 'children');
    await press(p, '15 min'); await p.evaluate(() => { const c = window.__app.store.child; const d = new Date(); c.played = { day: [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-'), sec: 1000, extra: 0 }; }); await press(p, '15 min'); await p.waitForSelector('text=15 more minutes today'); await press(p, '15 more minutes today'); check(await p.locator('text=15 more minutes today').count() === 0, 'more time was not given');
    await p.click('#family .row:has([data-child="1"]) [aria-label=Remove]'); await p.waitForSelector('text=Remove Ayaan?'); await pic(p, 'family_remove'); check((await p.evaluate(() => window.__app.store.data.profiles.length)) === 3, 'removed without asking'); await p.click('#family button.stop'); await p.waitForFunction(() => window.__app.store.data.profiles.length === 2); await p.waitForTimeout(200); check((await p.evaluate(() => window.__app.files.list('letters/'))).length === 0, 'the letter of a removed child is still there'); check((await p.evaluate(() => window.__app.files.list('voices/'))).length === 1, 'removing a child deleted a voice');
    // Progress with a phrase, the idea for home and a letter.
    await p.evaluate(async () => { const c = window.__app.store.child; c.name = 'Hodan'; c.memory.kaalay = { strength: 3, days: ['2026-01-01', '2026-01-02', '2026-01-03'], due: '2026-12-01', seen: 9 }; c.memory.istaag = { strength: 1, days: [], due: '2026-01-01', seen: 2 }; await window.__app.files.write(`letters/${c.face}_reerka.wav`, new Uint8Array(100)); }); await press(p, 'Progress'); await p.waitForSelector('text=Send the letter'); await p.waitForSelector('text=This week at home'); await pic(p, 'family_progress'); await layout(p, 'progress');
    // Delete everything: asked twice, and then it is really gone.
    await press(p, 'Settings'); await press(p, 'Delete all data'); await p.waitForSelector('text=cannot be undone'); await pic(p, 'family_erase'); await layout(p, 'erase'); await p.click('#family button.stop'); await p.waitForSelector('text=Are you sure'); check((await p.evaluate(() => window.__app.files.list(''))).length > 1, 'deleted too early'); await Promise.all([p.waitForNavigation(), press(p, 'Yes, delete everything')]); await p.waitForFunction(() => window.__app && window.__game?.scene.getScenes(true).length, null, { timeout: slow * 40000 });
    check((await p.evaluate(() => window.__app.files.list('voices/').then(async (a) => a.length + (await window.__app.files.list('letters/')).length))) === 0, 'recordings are left after deleting everything'); check(await p.evaluate(() => window.__app.store.data.profiles.length === 1 && !window.__app.store.child.name), 'children are left after deleting everything'); await p.close(); return 'settings, children, delete all';
  },
  async full() {
    const ctx = await context(); const p = await page('full', { context: ctx }); await share(p, ['note.ogg']); await press(p, 'Keep'); await p.waitForSelector('text=Saved: 1 of 12'); const old = await p.evaluate(async () => (await window.__app.clips.get('ayeeyo', 'kaalay')).join().length);
    await p.click('[data-phrase=istaag]'); await press(p, 'Record'); await p.waitForSelector('text=Speak now'); await p.waitForTimeout(1700); await press(p, 'Stop'); await p.waitForSelector('text=Keep'); await p.evaluate(() => { const put = IDBObjectStore.prototype.put; window.room = () => { IDBObjectStore.prototype.put = put; }; IDBObjectStore.prototype.put = function () { throw new DOMException('full', 'QuotaExceededError'); }; }); await press(p, 'Keep'); await p.waitForSelector('text=The phone is full').catch(async () => check(false, 'full: ' + (await p.textContent('#family main')).slice(0, 300))); await pic(p, 'family_full');
    check((await clips(p)).join() === 'ayeeyo/kaalay', 'full storage changed the list'); check(await p.evaluate(async () => (await window.__app.clips.get('ayeeyo', 'kaalay')).join().length) === old, 'full storage damaged an old recording'); check(await p.evaluate(() => window.__app.store.save()) === false, 'test set-up: storage was not full');
    await p.evaluate(() => window.room()); await press(p, 'Keep'); await p.waitForSelector('[data-phrase]'); check((await clips(p)).length === 2, 'after making room it cannot be saved'); await p.close(); return 'full storage';
  },
  /** Needs a studio build: VITE_STUDIO=1 npm run build && npm run family studio */
  async studio() {
    const p = await page('studio', { context: await context() }); const at = await scene(p, '(s) => s.edgeLeft() + 58'); await tap(p, at, 82); await play(p, 0.5); await p.waitForSelector('text=Codka Studio'); await pic(p, 'studio'); await layout(p, 'studio');
    const n = await p.locator('#family [data-phrase]').count(); check(n >= 80, `the studio lists only ${n} phrases`); check(await p.locator('text=not approved').count() > 1, 'the studio does not mark unapproved phrases');
    for (const id of ['kaalay', 'istaag']) { await p.click(`[data-phrase=${id}]`); await press(p, 'Record'); await p.waitForSelector('text=Speak now'); await p.waitForTimeout(1700); await press(p, 'Stop'); await p.waitForSelector('text=Keep'); await press(p, 'Keep'); await p.waitForSelector('[data-phrase=fadhiiso]'); }
    const [file] = await Promise.all([p.waitForEvent('download'), press(p, 'Export')]); await file.saveAs('shots/default-voice.zip'); await p.close(); return 'studio';
  },
};
mkdirSync('shots', { recursive: true }); const only = process.argv[2]; const queue = Object.entries(runs).filter(([k]) => (only ? k === only : k !== 'studio')); const said = [];
await Promise.all([0, 1, 2].map(async () => { while (queue.length) { const [k, f] = queue.shift(); try { said.push(await f()); } catch (e) { check(false, `${k}: ${e.message.split('\n').slice(0, 3).join(' ')} ${e.stack.match(/family-check\.mjs:\d+:\d+/)?.[0]}`); } } }));
await close(); console.log(`Checked: ${said.join('; ')}`); report();
