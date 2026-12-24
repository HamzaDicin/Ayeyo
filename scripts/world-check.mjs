// Goes through everything around the levels: opening, building the camp, weather, voice letter, daily time, brothers and sisters. Usage: npm run world [name]
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { writeFileSync } from 'node:fs';
import { check, goTo, openBrowser, play, report, scene, shot, slow, tap, tapWorld } from './browser.mjs';

const mic = join(tmpdir(), 'mic-world.wav'); { const n = 48000 * 2; const b = Buffer.alloc(44 + n * 2); b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(48000, 24); b.writeUInt32LE(96000, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40); for (let i = 0; i < n; i++) b.writeInt16LE(Math.sin(i / 25) * 9000, 44 + i * 2); writeFileSync(mic, b); }
const { page, browser, close } = await openBrowser(['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', `--use-file-for-fake-audio-capture=${mic}`]);
const withMic = () => browser.newContext({ viewport: { width: 915, height: 412 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, locale: 'en-GB', permissions: ['microphone'] });
const now = (p) => p.evaluate(() => window.__game.scene.getScenes(true)[0]?.scene.key);
const reach = async (p, key) => { for (let i = 0; i < 300; i++) { await play(p, 0.1); if (await now(p) === key) return true; await p.waitForTimeout(20); } check(false, `did not get to ${key}, but is in ${await now(p)}`); return false; };
/** Where a button with this picture is on the stage, or null. */
const find = (p, icon) => scene(p, `(s, icon) => { const c = s.children.list.filter((o) => o.type === 'Container' && o.visible && o.scrollFactorX === 0 && o.list.some((k) => k.frame?.name === icon)).sort((a, b) => b.y - a.y)[0]; return c ? { x: c.x, y: c.y, w: c.width * c.scaleX } : null; }`, icon);
const hit = async (p, icon) => { const b = await find(p, icon); check(b, `no button ${icon}`); if (b) await tap(p, b.x, b.y); return b; };
/** Chooses a land on the camp, and waits until its necklace is there. */
const choose = async (p, icon) => { await hit(p, icon); await play(p, 0.5); for (let i = 0; i < 200 && (await now(p)) !== 'reerka'; i++) { await play(p, 0.1); await p.waitForTimeout(20); } await play(p, 0.8); };
/** Changes the child and opens the camp again. */
const give = async (p, f) => { await p.evaluate(`(${f})(window.__app.store)`); await goTo(p, 'reerka'); };
/** Buttons must be big enough, inside the screen and not over each other. */
const layout = async (p, where) => { const list = await scene(p, `(s) => { const w = window.__game.registry.get('view').w; const l = s.children.list.filter((o) => o.type === 'Container' && o.visible && o.scrollFactorX === 0 && o.input?.enabled).map((o) => ({ n: o.list.map((k) => k.frame?.name).filter((k) => /ico|bead/.test(k)).join('+'), x: o.x, y: o.y, r: (Math.min(o.width, o.height) * o.scaleX) / 2 })); return { w, l }; }`);
  for (const b of list.l) { check(b.r * 2 >= 109, `${where}: button ${b.n} is only ${b.r * 2} wide`); check(b.x - b.r > -4 && b.x + b.r < list.w + 4 && b.y - b.r > -4 && b.y + b.r < 726, `${where}: button ${b.n} sticks out`); for (const c of list.l) if (b !== c && b.n < c.n) check(Math.hypot(b.x - c.x, b.y - c.y) > (b.r + c.r) * 0.93, `${where}: buttons ${b.n} and ${c.n} overlap`); } };
const ALL = `(s) => { const c = s.child; for (let i = 1; i <= 6; i++) c.levels['reerka_' + i] = { done: 1, best: 3 }; c.beads = 30; c.intro = true; }`;
/** Everything in all five lands. */
const LANDS = `(s) => { (${ALL})(s); const c = s.child; for (const l of ['ceelka', 'suuqa', 'xeebta', 'jidka']) for (let i = 1; i <= 6; i++) c.levels[l + '_' + i] = { done: 1, best: 3 }; }`;

const runs = {
  async opening() {
    // Without a named scene, as on a phone: a new child sees the opening once.
    const p = await page('opening', { scene: 'opening' }); await play(p, 2.6); await shot(p, 'opening_necklace'); await play(p, 2.3); await shot(p, 'opening_wind'); await play(p, 1.2); await shot(p, 'opening_away'); await reach(p, 'reerka');
    check(await p.evaluate(() => window.__app.store.child.intro === true), 'opening: would be shown again'); const q = await p.context().newPage(); await q.goto(p.url().split('?')[0]); await q.waitForFunction(() => window.__game?.scene.isActive('reerka'), null, { timeout: slow * 40000 }); await p.context().close();
    const n = await page('skip', { scene: 'opening' }); await play(n, 1); await hit(n, 'ico_play'); await reach(n, 'reerka'); await n.close();
    const ctx = await withMic(); const r = await ctx.newPage(); await r.goto(p.url().split('?')[0]); await r.waitForFunction(() => window.__game?.scene.isActive('opening'), null, { timeout: slow * 40000 }); await ctx.close(); return 'opening, once';
  },
  async building() {
    const p = await page('building'); check(!(await find(p, 'ico_build')), 'building without beads'); await give(p, `(s) => { s.child.intro = true; s.child.beads = 5; s.child.levels.reerka_1 = { done: 1, best: 3 }; }`); await play(p, 1); await layout(p, 'camp'); await hit(p, 'ico_build'); await play(p, 0.6); await shot(p, 'camp_build');
    const signs = () => scene(p, '(s) => [...s.signs].map(([id, c]) => ({ id, x: c.x, y: c.y }))'); const at = Object.fromEntries((await signs()).map((q) => [q.id, q])); check(Object.keys(at).length === 10, `${Object.keys(at).length} things to build instead of 10`);
    await tapWorld(p, at.mat.x, at.mat.y); await play(p, 1); check(await p.evaluate(() => window.__app.store.child.built.join()) === 'mat', 'the mat was not built');
    await scene(p, '(s) => { s.goal = 2000; }'); await play(p, 6); await tapWorld(p, at.camel.x, at.camel.y); await play(p, 0.5); check(await p.evaluate(() => window.__app.store.child.built.join()) === 'mat', 'the camel was built without enough beads'); await shot(p, 'camp_build_right');
    // Every price can be reached and read: no two signs over each other.
    const list = await signs(); for (const a of list) for (const b of list) if (a.id < b.id) check(Math.hypot(a.x - b.x, a.y - b.y) > 104, `signs ${a.id} and ${b.id} overlap`);
    await p.waitForTimeout(200); await p.reload(); await p.waitForFunction(() => window.__game?.scene.isActive('reerka'), null, { timeout: slow * 40000 }); check(await p.evaluate(() => window.__app.store.child.built.join()) === 'mat', 'what was built is lost after closing'); await p.context().close(); return 'building';
  },
  async whole() {
    const p = await page('whole camp'); await give(p, `(s) => { (${ALL})(s); s.child.beads = 60; s.child.built = ['mat','goats','pot','trees','bands','sheep','cloth','fence','lanterns','camel']; }`); await play(p, 2); await layout(p, 'whole camp'); await shot(p, 'camp_whole');
    await scene(p, '(s) => { s.goal = 2100; }'); await play(p, 6); await shot(p, 'camp_whole_right'); await scene(p, '(s) => { s.goal = 400; }'); await play(p, 10); await shot(p, 'camp_whole_left');
    for (const [icon, name] of [['ico_sun', 'dusk'], ['ico_moon', 'night'], ['ico_rain', 'rain']]) { await hit(p, icon); await play(p, 1.6); await shot(p, `camp_${name}`); } await p.close(); return 'the whole camp in every weather';
  },
  /** The other lands: they open one after the other, each has its own necklace, letter and things to build. */
  async lands() {
    const p = await page('lands'); const frames = () => scene(p, "(s) => s.children.list.filter((o) => o.type === 'Container' && o.visible && o.scrollFactorX === 0).flatMap((o) => o.list.map((k) => k.frame?.name))");
    await give(p, `(s) => { (${ALL})(s); delete s.child.levels.reerka_6; }`); check(!(await find(p, 'ico_ceelka')), 'the well can be seen before Reerka is finished');
    await give(p, ALL); await play(p, 0.6); await shot(p, 'camp_ceelka_open_title'); await play(p, 4); await layout(p, 'the well is open'); await shot(p, 'camp_ceelka_open'); check((await frames()).includes('ico_bucket'), 'the necklace of the well is not shown first');
    await choose(p, 'ico_suuqa'); check((await frames()).includes('ico_bucket'), 'the market opens too early'); await choose(p, 'ico_reerka'); check(!(await frames()).includes('ico_bucket') && await find(p, 'ico_letter'), 'Reerka cannot be chosen'); await choose(p, 'ico_ceelka'); check(!(await find(p, 'ico_letter')), 'a letter without a story');
    await hit(p, 'ico_bucket'); await reach(p, 'ceelka_1'); await play(p, 0.5); await hit(p, 'ico_reerka'); await reach(p, 'reerka'); await play(p, 1); check((await frames()).includes('ico_bucket'), 'after a level at the well the camp shows another land');
    await give(p, `(s) => { (${LANDS})(s); s.child.beads = 140; s.child.built = ['mat','goats','pot','trees','bands','sheep','cloth','fence','lanterns','camel','jars','awning','boat','stars']; }`); await play(p, 4); await layout(p, 'all lands'); await shot(p, 'camp_lands'); await scene(p, '(s) => { s.goal = 1300; }'); await play(p, 5); await shot(p, 'camp_lands_built'); await scene(p, '(s) => { s.goal = 300; }'); await play(p, 7); await shot(p, 'camp_lands_left');
    for (const l of ['xeebta', 'jidka']) { await choose(p, `ico_${l}`); await play(p, 1); await shot(p, `camp_${l}`); }
    await choose(p, 'ico_suuqa'); await hit(p, 'ico_letter'); await reach(p, 'letter'); check(await scene(p, '(s) => s.land') === 'suuqa', 'the letter belongs to another land'); await goTo(p, 'reerka');
    await choose(p, 'ico_reerka'); await hit(p, 'ico_letter'); await reach(p, 'letter'); await play(p, 1); await layout(p, 'letter with the next land'); await shot(p, 'letter_next'); await hit(p, 'ico_ceelka'); await reach(p, 'ceelka_1'); await p.close();
    const q = await page('lands, small screen', { size: [640, 480] }); await give(q, `(s) => { (${LANDS})(s); s.child.beads = 140; s.child.built = ['mat']; s.addChild('B'); s.addChild('C'); s.choose(0); s.child.intro = true; }`); await play(q, 4); await layout(q, 'all lands, small screen'); await shot(q, 'camp_lands_small');
    await hit(q, 'ico_build'); await play(q, 1); const at = await scene(q, '(s) => [...s.signs].map(([id, c]) => ({ id, x: c.x, y: c.y }))'); check(at.length === 13, `${at.length} things left to build instead of 13`); for (const a of at) for (const b of at) if (a.id < b.id) check(Math.hypot(a.x - b.x, a.y - b.y) > 104, `signs ${a.id} and ${b.id} overlap`); await q.close(); return 'five lands';
  },
  async asleep() {
    const p = await page('asleep'); await give(p, `(s) => { (${ALL})(s); s.data.settings.limit = 15; const d = new Date(); s.child.played = { day: [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-'), sec: 880, extra: 0 }; }`);
    check(await find(p, 'ico_bucket'), 'the camp sleeps too early'); await p.evaluate(() => { window.__app.store.child.played.sec = 899; }); await play(p, 3); await play(p, 1); check(!(await find(p, 'ico_bucket')) && await find(p, 'ico_family'), 'the camp did not go to sleep'); await shot(p, 'camp_asleep'); await layout(p, 'asleep'); await p.close(); return 'daily time';
  },
  async children() {
    const p = await page('children', { size: [640, 480] }); await give(p, `(s) => { (${ALL})(s); s.addChild('B'); s.addChild('C'); s.child.intro = true; s.choose(0); }`); await play(p, 1); await layout(p, 'three children, small screen'); await shot(p, 'camp_children'); await hit(p, 'ico_camel'); await reach(p, 'opening'); check(await p.evaluate(() => window.__app.store.data.active) === 1, 'the second child was not chosen'); await p.close(); return 'three children';
  },
  async letter() {
    const ctx = await withMic(); const p = await page('letter', { context: ctx }); let asked = 0; await p.exposeFunction('micAsked', () => { asked++; }); await p.evaluate(() => { const m = navigator.mediaDevices; const real = m.getUserMedia.bind(m); m.getUserMedia = (c) => { window.micAsked(); return real(c); }; });
    await give(p, ALL); await play(p, 0.5); await choose(p, 'ico_reerka'); await hit(p, 'ico_letter'); await reach(p, 'letter'); await play(p, 1); await shot(p, 'letter'); check(asked === 0, 'the microphone was used too early'); check(!(await find(p, 'ico_ear')), 'offers a message that does not exist');
    const until = async (icon) => { for (let i = 0; i < 100; i++) { await play(p, 0.1); if (await find(p, icon)) return; await p.waitForTimeout(100); } check(false, `letter: ${icon} did not come`); };
    await hit(p, 'ico_mic'); await until('ico_stop'); await p.waitForTimeout(1800); await shot(p, 'letter_recording'); await hit(p, 'ico_stop'); await until('ico_check'); check(asked === 1, `microphone asked ${asked} times`); await shot(p, 'letter_listen'); await layout(p, 'letter');
    check((await p.evaluate(() => window.__app.files.list('letters/'))).length === 0, 'saved before the child chose'); await hit(p, 'ico_check'); await play(p, 1); await p.waitForTimeout(300); check((await p.evaluate(() => window.__app.files.list('letters/'))).join() === 'letters/0_reerka.wav', `the letter was not saved: ${await p.evaluate(() => window.__app.files.list('letters/'))}`);
    // The family's own message; a refused microphone; a full phone.
    await p.evaluate(async () => { const w = await window.__app.files.read('letters/0_reerka.wav'); await window.__app.clips.put('ayeeyo', 'message_reerka', w); navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException('no', 'NotAllowedError')); }); await goTo(p, 'letter'); await until('ico_ear'); await hit(p, 'ico_ear'); await play(p, 0.5); await hit(p, 'ico_mic'); await play(p, 0.5); await until('ico_mic'); await shot(p, 'letter_refused'); check(await scene(p, '(s) => !!s.note'), 'a refused microphone is not explained'); check((await p.evaluate(() => window.__app.files.list('letters/'))).length === 1, 'the old letter was lost');
    await p.close(); return 'voice letter';
  },
  /** The end of the journey: the necklace is whole, and the child tells a story that is kept apart from the letters of the other lands. */
  async finale() {
    const ctx = await withMic(); const p = await page('finale', { context: ctx }); await give(p, LANDS); await play(p, 0.5); await choose(p, 'ico_jidka'); await hit(p, 'ico_letter'); await reach(p, 'finale'); check(!(await find(p, 'ico_mic')), 'finale: recording starts before the necklace'); await play(p, 3.4); await shot(p, 'finale_necklace'); await play(p, 3.4); await shot(p, 'finale_change');
    const until = async (icon) => { for (let i = 0; i < 160; i++) { await play(p, 0.1); if (await find(p, icon)) return; await p.waitForTimeout(60); } check(false, `finale: ${icon} did not come`); };
    await until('ico_mic'); await play(p, 0.5); await shot(p, 'finale_ask'); await layout(p, 'finale'); check(await scene(p, '(s) => s.child.x < s.ayeeyo.x'), 'finale: they did not change places');
    await hit(p, 'ico_mic'); await until('ico_stop'); await p.waitForTimeout(1500); await hit(p, 'ico_stop'); await until('ico_check'); await hit(p, 'ico_check'); await play(p, 1); await p.waitForTimeout(300); check((await p.evaluate(() => window.__app.files.list('letters/'))).join() === 'letters/0_jidka.wav', 'finale: the story was not saved'); await shot(p, 'finale_kept'); await layout(p, 'finale, kept'); await hit(p, 'ico_reerka'); await reach(p, 'reerka'); await p.close();
    // In a hurry, on a small screen: a tap goes on at once.
    const q = await page('finale, small screen', { scene: 'finale', size: [640, 480] }); await play(q, 1); await tap(q, 480, 600); await play(q, 0.3); await tap(q, 480, 600); await play(q, 0.3); let ok = false; for (let i = 0; i < 60 && !ok; i++) { await play(q, 0.1); ok = !!(await find(q, 'ico_mic')); } check(ok, 'finale: a tap does not go on'); await play(q, 0.5); await shot(q, 'finale_small'); await layout(q, 'finale, small screen'); await q.close(); return 'finale';
  },
};
const only = process.argv[2]; const queue = Object.entries(runs).filter(([k]) => !only || k === only); const said = [];
await Promise.all([0, 1, 2].map(async () => { while (queue.length) { const [k, f] = queue.shift(); try { said.push(await f()); } catch (e) { check(false, `${k}: ${e.message.split('\n').slice(0, 3).join(' ')} ${e.stack.match(/world-check\.mjs:\d+:\d+/)?.[0]}`); } } }));
await close(); console.log(`Checked: ${said.join('; ')}`); report();
