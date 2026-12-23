// Plays every level from start to end by tapping the screen, like a child. Usage: npm run play [name]
import { check, goTo, openBrowser, play, report, scene, shot, slow, tap } from './browser.mjs';

const { page, close } = await openBrowser(); const only = process.argv[2];
const status = (p) => scene(p, '(s) => ({ ...s.status, free: s.isFree, ear: undefined })');
/** The places that can be tapped now, as points on the screen, and whether a finger there really reaches them. */
const targets = (p) => scene(p, `(s) => { const list = s.waitingFor; const cam = s.cameras.main.scrollX; const w = window.__game.registry.get('view').w;
  return list.map((t) => { const at = t.at(); const box = { x: at.x - cam, y: at.y, w: t.zone.width, h: t.zone.height };
    // A point of this target that no other target covers.
const top = (x, y) => s.under(x, y);
    let free = null; let n = 0; for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) { const x = box.x + (i / 9) * box.w, y = box.y + (j / 9) * box.h; if (x > 6 && x < w - 6 && top(x, y) === t) { n++; if (!free || Math.hypot(i, j) < free.d) free = { x, y, d: Math.hypot(i, j) }; } }
    return { phrase: t.phrase, key: t.key, ...box, free, share: n / 81 }; }); }`);

async function finish(p, name, { misses = () => 0, shots = {}, stopAfter = Infinity }) {
  const asked = []; let taps = 0, helpSeen = 0;
  for (let round = 0; round < 60; round++) {
    if (await play(p, 40, `(s) => s.status?.phase === 'over' || (s.waitingFor?.length > 0)`) < 0) { check(false, `${name}: nothing to tap for 40 seconds after ${asked.join(', ')}`); return asked; }
    const s = await status(p); if (s.phase === 'over') return asked;
    if (s.free) { const t = (await scene(p, `(s) => s.places.filter((q) => q.full).map((q) => q.target.key)`))[0]; const it = (await targets(p)).find((q) => q.key === t); await tap(p, it.free.x, it.free.y); await play(p, 0.4); continue; }
    asked.push(s.phrase); if (asked.length > stopAfter) return asked;
    const list = await targets(p);
    for (const t of list) check(t.free && t.share > 0.3 && t.w >= 112 && t.h >= 112, `${name}: ${t.phrase} ${t.key ?? ''} is hard to tap while asking ${s.phrase} (${Math.round(t.share * 100)}% free, x ${Math.round(t.x)})`);
    check(new Set(list.map((t) => t.phrase)).size >= 2, `${name}: ${s.phrase} has no wrong choices`);
    check(list.some((t) => t.phrase === s.phrase), `${name}: no answer on screen for ${s.phrase}`);
    if (shots[asked.length]) await shot(p, shots[asked.length]);
    for (let k = misses(asked.length); k > 0; k--) {
      const wrong = (await targets(p)).filter((t) => t.phrase !== s.phrase && t.free); const w = wrong[(taps++ * 7) % wrong.length]; await tap(p, w.free.x, w.free.y);
      if (await play(p, 30, `(s) => s.status.phase === 'asking' && s.waitingFor.length > 0`) < 0) { check(false, `${name}: stuck after a wrong answer (${w.phrase} for ${s.phrase})`); return asked; }
      const h = await status(p); check(h.phrase === s.phrase && h.help >= 1, `${name}: no help after a mistake`); helpSeen = Math.max(helpSeen, h.help); if (h.help > 1 && shots[`help${h.help}`]) { await shot(p, shots[`help${h.help}`]); delete shots[`help${h.help}`]; }
    }
    const right = (await targets(p)).find((t) => t.phrase === s.phrase && t.free); check(right, `${name}: ${s.phrase} cannot be tapped`); if (!right) return asked;
    await tap(p, right.free.x, right.free.y); await play(p, 0.3);
    check((await status(p)).phase !== 'asking' || (await status(p)).phrase !== s.phrase, `${name}: the right answer to ${s.phrase} was not accepted: ${JSON.stringify([await status(p), right])}`);
  }
  check(false, `${name}: did not end`); return asked;
}
const sorted = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map((k) => [k, sorted(x[k])])) : x); const same = (a, b) => JSON.stringify(sorted(a)) === JSON.stringify(sorted(b));
const child = (p) => p.evaluate(() => JSON.parse(JSON.stringify(window.__app.store.child)));
const runs = {
  async level1(p0) {
    const p = await page('level 1', { scene: 'reerka_1' }); const asked = await finish(p, 'level 1', { shots: { 1: 'level1_ask', 4: 'level1_sit', 6: 'level1_praise' } }); await play(p, 1); await shot(p, 'level1_end');
    const c = await child(p); check(c.beads === 3 && c.levels.reerka_1.done === 1 && !c.place, `level 1: wrong reward ${JSON.stringify(c)}`); for (const id of ['kaalay', 'fadhiiso', 'istaag', 'aad_u_fiican']) check(c.memory[id]?.strength === 2, `level 1: ${id} has strength ${c.memory[id]?.strength}`);
    // On to the next level with its big button.
    await tap(p, (await scene(p, '() => window.__game.registry.get("view").w')) / 2 + 70, 330); await play(p, 2); await p.waitForFunction(() => window.__game.scene.isActive('reerka_2') || (window.__game.scene.update(0, 33), false), null, { timeout: slow * 20000 });
    await p.close(); return `level 1: ${asked.length} questions`;
  },
  async level2() {
    const p = await page('level 2', { scene: 'reerka_2' }); const asked = await finish(p, 'level 2', { shots: { 1: 'level2_hidden', 2: 'level2_white', 3: 'level2_black' } }); await play(p, 1); await shot(p, 'level2_end'); await p.close(); return `level 2: ${asked.length} questions`;
  },
  async mistakes1() { const p = await page('level 1 with mistakes', { scene: 'reerka_1' }); const asked = await finish(p, 'level 1 with mistakes', { misses: (n) => (n % 3 === 1 ? 3 : n % 3), shots: { help2: 'help2', help3: 'help3' } }); check(asked.length > 10, 'level 1 with mistakes: nothing came back later in the level'); await p.close(); return `level 1 with mistakes: ${asked.length} questions`; },
  async mistakes2() { const p = await page('level 2 with mistakes, small screen', { scene: 'reerka_2', size: [640, 480] }); const asked = await finish(p, 'level 2 with mistakes, small screen', { misses: (n) => (n % 2 ? 3 : 1), shots: { 2: 'level2_4x3', help3: 'level2_help3' } }); await p.close(); return `level 2 with mistakes: ${asked.length} questions`; },
  async closing() {
    // Close the app in the middle of a level and open it again.
    const p = await page('closing', { scene: 'reerka_1', size: [640, 480] }); await finish(p, 'closing', { stopAfter: 4, shots: { 2: 'level1_4x3' } }); const before = await child(p); const ctx = p.context(); await p.waitForTimeout(200); await p.close();
    const q = await page('closing', { scene: 'reerka_1', context: ctx }); check(same((await child(q)).memory, before.memory), 'closing: what the child learned was lost');
    check(Math.abs((await status(q)).progress - 0.4) < 0.11 || (await scene(q, '(s) => s.session.progress')) === 0.4, `closing: did not continue in the same place (${await scene(q, '(s) => s.session.progress')})`); const rest = await finish(q, 'closing', {}); check(rest.length === 6, `closing: ${rest.length} questions were left, not 6`);
    // Later visit, stronger phrases: harder choices, no demonstrations.
    await q.evaluate(() => { const m = window.__app.store.child.memory; for (const id of ['kaalay', 'istaag', 'riyaha_raadi', 'rida_cad', 'rida_madow']) m[id] = { strength: 5, days: ['2026-01-01', '2026-01-02', '2026-01-03'], due: '2026-01-01', seen: 9 }; m.fadhiiso = { strength: 0, days: [], due: '2026-01-01', seen: 3 }; });
    await goTo(q, 'reerka_2'); const again = await finish(q, 'level 2, later visit', { shots: { 3: 'level2_later' } }); check(again.includes('fadhiiso'), 'level 2, later visit: the weak phrase from level 1 did not come back'); await q.close(); return `closed and reopened, later visit: ${again.length} questions`;
  },
};
const queue = Object.entries(runs).filter(([k]) => !only || k === only); const said = [];
await Promise.all([0, 1, 2].map(async () => { while (queue.length) { const [k, f] = queue.shift(); try { said.push(await f()); } catch (e) { check(false, `${k}: ${e.message}`); } } }));
await close(); console.log(said.join('\n')); report('Every level can be finished.');
