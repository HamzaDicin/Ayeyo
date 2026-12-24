// Plays every level from start to end by tapping the screen, like a child. Usage: npm run play [name]
import { check, goTo, openBrowser, play, report, scene, shot, slow, tap } from './browser.mjs';

const { page, close } = await openBrowser(); const only = process.argv.slice(2);
const status = (p) => scene(p, '(s) => ({ ...s.status, free: s.isFree, ear: undefined })');
/** The places that can be tapped now, as points on the screen, and whether a finger there really reaches them. */
const targets = (p) => scene(p, `(s) => { const list = s.waitingFor; const cam = s.cameras.main.scrollX; const w = window.__game.registry.get('view').w;
  return list.map((t) => { const at = t.at(); const box = { x: at.x - cam, y: at.y, w: t.zone.width, h: t.zone.height };
    // A point of this target that no other target covers.
const top = (x, y) => s.under(x, y);
    let free = null; let n = 0; for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) { const x = box.x + (i / 9) * box.w, y = box.y + (j / 9) * box.h; if (x > 6 && x < w - 6 && top(x, y) === t) { n++; if (!free || Math.hypot(i, j) < free.d) free = { x, y, d: Math.hypot(i, j) }; } }
    return { phrase: t.phrase, key: t.key, tool: !!t.use, ...box, free, share: n / 81 }; }); }`);

/** The hidden friend of a level: it answers a tap, is remembered, and does not lie over anything the child has to tap. */
async function friend(p, id) {
  const z = await scene(p, `(s) => { const z = s.children.list.find((o) => o.name === 'friend'); return z && { x: z.x - s.cameras.main.scrollX, y: z.y, w: z.width, h: z.height }; }`); check(z, `${id}: no hidden friend`); if (!z) return;
  if (!id.endsWith('_6')) for (const t of await targets(p)) { const over = Math.max(0, Math.min(z.x + z.w / 2, t.x + t.w / 2) - Math.max(z.x - z.w / 2, t.x - t.w / 2)) * Math.max(0, Math.min(z.y + z.h / 2, t.y + t.h / 2) - Math.max(z.y - z.h / 2, t.y - t.h / 2)); check(over / (t.w * t.h) < 0.35, `${id}: the hidden friend covers ${Math.round((over / (t.w * t.h)) * 100)}% of ${t.phrase} ${t.key ?? ''}`); }
  // A finger goes where the friend can be seen, also when its area reaches below the edge.
  await tap(p, z.x, Math.min(z.y, 700)); await play(p, 0.5); check((await child(p)).found.includes(id), `${id}: the hidden friend was not found`); await shot(p, `${id}_friend`);
}

async function finish(p, name, { misses = () => 0, shots = {}, stopAfter = Infinity, until }) {
  const asked = []; let taps = 0, helpSeen = 0;
  for (let round = 0; round < 60; round++) {
    if (await play(p, 40, `(s) => s.status?.phase === 'over' || s.waitingFor?.length > 0 || s.task`) < 0) { check(false, `${name}: nothing to tap for 40 seconds after ${asked.join(', ')} ${await p.evaluate(() => { const g = window.__game; return JSON.stringify({ quest: window.__app.store.child.quest?.done, scenes: g.scene.scenes.filter((s) => s.sys.settings.status > 0 && s.sys.settings.status < 8).map((s) => ({ key: s.scene.key, status: s.sys.settings.status, loading: s.load?.totalToLoad - s.load?.totalComplete, phase: s.status?.phase, phrase: s.status?.phrase, child: [s.child?.x, s.child?.mood], tweens: s.tweens?.getTweens?.().length, waits: s.time?._active?.length })) }); })}`); return asked; }
    const s = await status(p); if (until ? await p.evaluate(until) : s.phase === 'over') return asked; if (s.phase === 'over') { await play(p, 0.5); continue; }
    const job = await scene(p, '(s) => s.task && { ...s.task, x: s.task.x - s.cameras.main.scrollX }'); if (job) { if (shots.task) { await shot(p, shots.task); delete shots.task; } await tap(p, job.x, job.y); await play(p, 0.4); round--; if (++taps > 400) { check(false, `${name}: the work never ends`); return asked; } continue; }
    if (s.free) { const t = (await scene(p, `(s) => s.places.filter((q) => q.full).map((q) => q.target.key)`))[0]; const it = (await targets(p)).find((q) => q.key === t); await tap(p, it.free.x, it.free.y); await play(p, 0.4); continue; }
    asked.push(s.phrase); if (asked.length > stopAfter) return asked;
    const list = await targets(p);
    for (const t of list) check(t.free && t.share > 0.3 && t.w >= 112 && t.h >= 112, `${name}: ${t.phrase} ${t.key ?? ''} is hard to tap while asking ${s.phrase} (${Math.round(t.share * 100)}% free, x ${Math.round(t.x)})`);
    check(new Set(list.map((t) => t.phrase)).size >= 2, `${name}: ${s.phrase} has no wrong choices`);
    const need = await scene(p, '(s) => s.need ?? null'); check(need ? list.some((t) => t.key === need.key) : list.some((t) => t.phrase === s.phrase), `${name}: no answer on screen for ${s.phrase}`);
    if (shots[asked.length]) await shot(p, shots[asked.length]);
    for (let k = misses(asked.length); k > 0; k--) {
      // Counting: one thing alone is a wrong number, or too few of them.
      if (need && k % 2 === 0) { const src = (await targets(p)).find((t) => t.key === need.key); for (let i = (await scene(p, '(s) => s.need.have')); i < (need.n === 1 ? 2 : 1); i++) { await tap(p, src.free.x, src.free.y); await play(p, 0.35); } }
      const seen = await targets(p); const wrong = need && k % 2 === 0 ? seen.filter((t) => t.key === 'ready') : seen.filter((t) => !s.asked.includes(t.phrase) && t.free && !(need && (t.tool || t.key === 'ready'))); const w = wrong[(taps++ * 7) % wrong.length]; await tap(p, w.free.x, w.free.y);
      if (await play(p, 30, `(s) => s.status.phase === 'asking' && s.waitingFor.length > 0`) < 0) { check(false, `${name}: stuck after a wrong answer (${w.phrase} for ${s.phrase})`); return asked; }
      const h = await status(p); check(h.phrase === s.phrase && h.help >= 1, `${name}: no help after a mistake`); helpSeen = Math.max(helpSeen, h.help); if (h.help > 1 && shots[`help${h.help}`]) { await shot(p, shots[`help${h.help}`]); delete shots[`help${h.help}`]; }
    }
    if (need) { for (let i = 0; i < 30; i++) { const have = await scene(p, '(s) => s.need.have'); if (have === need.n) break; const all = await targets(p); const t = all.find((q) => q.key === (have > need.n ? 'mat' : need.key)); check(t?.free, `${name}: cannot count ${s.phrase} (${have} of ${need.n})`); await tap(p, t.free.x, t.free.y); await play(p, 0.35); } if (shots[`count${asked.length}`]) await shot(p, shots[`count${asked.length}`]); }
    const right = (await targets(p)).find((t) => t.phrase === s.phrase && t.free && (!need || t.key === 'ready')); check(right, `${name}: ${s.phrase} cannot be tapped`); if (!right) return asked;
    await tap(p, right.free.x, right.free.y); await play(p, 0.3);
    check((await status(p)).phase !== 'asking' || (await status(p)).phrase !== s.phrase, `${name}: the right answer to ${s.phrase} was not accepted: ${JSON.stringify([await status(p), right])}`);
  }
  check(false, `${name}: did not end`); return asked;
}
const sorted = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map((k) => [k, sorted(x[k])])) : x); const same = (a, b) => JSON.stringify(sorted(a)) === JSON.stringify(sorted(b));
const child = (p) => p.evaluate(() => JSON.parse(JSON.stringify(window.__app.store.child)));
/** A level from start to end without mistakes on a phone, or with many mistakes on a narrow screen. */
const whole = (id, shots) => async () => { const p = await page(id, { scene: id }); const story = id.endsWith('_6'); if (!story) { await play(p, 40, '(s) => s.waitingFor?.length > 0'); await friend(p, id); } const asked = await finish(p, id, { shots }); await play(p, 1); await shot(p, `${id}_end`); if (story) await friend(p, id); const c = await child(p); check(c.levels[id].done === 1 && !c.place, `${id}: not finished`); await p.close(); return `${id}: ${asked.length} questions`; };
const hard = (id, shots = { 2: `${id}_4x3`, help3: `${id}_help3` }) => async () => { const p = await page(`${id} with mistakes`, { scene: id, size: [640, 480] }); const asked = await finish(p, `${id} with mistakes`, { misses: (n) => (n % 2 ? 3 : 1), shots }); await p.close(); return `${id} with mistakes: ${asked.length} questions`; };
const SHOTS = { ceelka_1: { 1: 'ceelka_1_ask', task: 'ceelka_1_rope' }, ceelka_2: { 1: 'ceelka_2_ask', count5: 'ceelka_2_count' }, ceelka_3: { 1: 'ceelka_3_ask', count4: 'ceelka_3_count' }, ceelka_4: { 1: 'ceelka_4_ask', count6: 'ceelka_4_count' }, ceelka_5: { 1: 'ceelka_5_ask', 5: 'ceelka_5_list' }, ceelka_6: { 1: 'ceelka_6_ask', 6: 'ceelka_6_mixed' }, suuqa_1: { 1: 'suuqa_1_ask', 5: 'suuqa_1_later' }, suuqa_2: { 1: 'suuqa_2_ask', 5: 'suuqa_2_list' }, suuqa_3: { 1: 'suuqa_3_ask', count3: 'suuqa_3_count', task: 'suuqa_3_fill' }, suuqa_4: { 1: 'suuqa_4_ask', count5: 'suuqa_4_count' }, suuqa_5: { 1: 'suuqa_5_ask', 9: 'suuqa_5_list' }, suuqa_6: { 1: 'suuqa_6_ask', 6: 'suuqa_6_mixed' },
  xeebta_1: { 1: 'xeebta_1_ask', 5: 'xeebta_1_later', task: 'xeebta_1_rope' }, xeebta_2: { 1: 'xeebta_2_ask', 5: 'xeebta_2_later' }, xeebta_3: { 1: 'xeebta_3_ask', 5: 'xeebta_3_later' }, xeebta_4: { 1: 'xeebta_4_ask', 5: 'xeebta_4_later' }, xeebta_5: { 1: 'xeebta_5_ask', 6: 'xeebta_5_later' }, xeebta_6: { 1: 'xeebta_6_ask', 6: 'xeebta_6_mixed' },
  jidka_1: { 1: 'jidka_1_ask', 5: 'jidka_1_later' }, jidka_2: { 1: 'jidka_2_ask', count5: 'jidka_2_count' }, jidka_3: { 1: 'jidka_3_ask', task: 'jidka_3_join' }, jidka_4: { 1: 'jidka_4_ask', 5: 'jidka_4_later' }, jidka_5: { 1: 'jidka_5_ask', 5: 'jidka_5_later' }, jidka_6: { 1: 'jidka_6_ask', 7: 'jidka_6_mixed' } };
const runs = {
  /** The levels of Reerka have their own runs; here only their friends. */
  async 'friends of Reerka'() { for (let i = 1; i <= 5; i++) { const id = `reerka_${i}`; const p = await page(`${id} friend`, { scene: id }); await play(p, 40, '(s) => s.waitingFor?.length > 0'); await friend(p, id); await p.close(); } return 'friends of Reerka'; },
  ...Object.fromEntries(Object.entries(SHOTS).flatMap(([id, s]) => [[id, whole(id, s)], [`${id}_hard`, hard(id)]])),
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
  async level3() { const p = await page('level 3', { scene: 'reerka_3' }); const asked = await finish(p, 'level 3', { shots: { 1: 'level3_ask', 6: 'level3_later', task: 'level3_milking' } }); await play(p, 1); await shot(p, 'level3_end'); await p.close(); return `level 3: ${asked.length} questions`; },
  async level4() { const p = await page('level 4', { scene: 'reerka_4' }); const asked = await finish(p, 'level 4', { shots: { 1: 'level4_ask', 5: 'level4_later', task: 'level4_feeding' } }); await play(p, 1); await shot(p, 'level4_end'); await p.close(); return `level 4: ${asked.length} questions`; },
  async level5() { const p = await page('level 5', { scene: 'reerka_5' }); const asked = await finish(p, 'level 5', { shots: { 1: 'level5_crossing', 5: 'level5_camp', task: 'level5_fire' } }); await shot(p, 'level5_end'); await p.close(); return `level 5: ${asked.length} questions`; },
  async level6() { const p = await page('level 6', { scene: 'reerka_6' }); const asked = await finish(p, 'level 6', { shots: { 1: 'level6_ask', 3: 'level6_third', 6: 'level6_mixed' } }); await shot(p, 'level6_end'); const c = await child(p); check(c.beads === 5, `level 6: ${c.beads} beads instead of 5`); await tap(p, (await scene(p, '() => window.__game.registry.get("view").w')) / 2 + 70, 330); await play(p, 0.5); await p.waitForFunction(() => window.__game.scene.isActive('letter') || (window.__game.scene.update(0, 33), false), null, { timeout: slow * 20000 }); await p.close(); return `level 6: ${asked.length} questions`; },
  async mistakes3() { const p = await page('level 3 with mistakes, small screen', { scene: 'reerka_3', size: [640, 480] }); const asked = await finish(p, 'level 3 with mistakes', { misses: (n) => (n % 2 ? 3 : 1), shots: { 2: 'level3_4x3', help3: 'level3_help3' } }); await p.close(); return `level 3 with mistakes: ${asked.length} questions`; },
  async mistakes4() { const p = await page('level 4 with mistakes, small screen', { scene: 'reerka_4', size: [640, 480] }); const asked = await finish(p, 'level 4 with mistakes', { misses: (n) => (n % 2 ? 3 : 1), shots: { 2: 'level4_4x3', help3: 'level4_help3' } }); await p.close(); return `level 4 with mistakes: ${asked.length} questions`; },
  async mistakes5() { const p = await page('level 5 with mistakes, small screen', { scene: 'reerka_5', size: [640, 480] }); const asked = await finish(p, 'level 5 with mistakes', { misses: (n) => (n % 2 ? 3 : 1), shots: { 2: 'level5_4x3', 6: 'level5_camp_4x3', help3: 'level5_help3' } }); await p.close(); return `level 5 with mistakes: ${asked.length} questions`; },
  async mistakes6() { const p = await page('level 6 with mistakes, small screen', { scene: 'reerka_6', size: [640, 480] }); const asked = await finish(p, 'level 6 with mistakes', { misses: (n) => (n % 2 ? 3 : 1), shots: { 2: 'level6_4x3', help3: 'level6_help3' } }); await p.close(); return `level 6 with mistakes: ${asked.length} questions`; },
  async mistakes1() { const p = await page('level 1 with mistakes', { scene: 'reerka_1' }); const asked = await finish(p, 'level 1 with mistakes', { misses: (n) => (n % 3 === 1 ? 3 : n % 3), shots: { help2: 'help2', help3: 'help3' } }); check(asked.length > 10, 'level 1 with mistakes: nothing came back later in the level'); await p.close(); return `level 1 with mistakes: ${asked.length} questions`; },
  async mistakes2() { const p = await page('level 2 with mistakes, small screen', { scene: 'reerka_2', size: [640, 480] }); const asked = await finish(p, 'level 2 with mistakes, small screen', { misses: (n) => (n % 2 ? 3 : 1), shots: { 2: 'level2_4x3', help3: 'level2_help3' } }); await p.close(); return `level 2 with mistakes: ${asked.length} questions`; },
  /** Three short challenges out of three levels, stopped after the first and continued. */
  async quest() {
    const p = await page('quest'); await p.evaluate(() => { const c = window.__app.store.child; for (let i = 1; i <= 6; i++) c.levels['reerka_' + i] = { done: 1, best: 3 }; c.beads = 9; c.intro = true; for (const id of ['kaalay', 'fadhiiso', 'istaag', 'riyaha_raadi', 'rida_lis', 'dabka_shid', 'caano_ii_keen', 'geela_eeg', 'midig_u_leexo', 'bidix_u_leexo', 'toos_u_soco']) c.memory[id] = { strength: 2, days: ['2026-01-01'], due: '2026-01-02', seen: 3 }; }); await goTo(p, 'reerka'); await play(p, 0.5);
    const start = async () => { const at = await scene(p, "(s) => { const c = s.children.list.find((o) => o.type === 'Container' && o.list.some((k) => k.frame?.name === 'ico_quest')); return c && { x: c.x, y: c.y }; }"); check(at, 'no button for the daily task'); await tap(p, at.x, at.y); for (let i = 0; i < 100; i++) { await play(p, 0.2); if (await p.evaluate(() => window.__game.scene.getScenes(true)[0]?.scene.key.startsWith('reerka_'))) return; } check(false, 'the daily task did not start'); };
    await start(); const plan = (await child(p)).quest.list.map((q) => q.level); check(new Set(plan).size === 3, `daily task: not three different places: ${plan}`); check(await p.evaluate((l) => window.__game.scene.isActive(l), plan[0]), 'daily task: does not begin with its first part');
    let n = (await finish(p, 'daily task, first part', { until: () => window.__app.store.child.quest.done === 1 })).length; check((await child(p)).beads === 9, 'daily task: beads before the end'); await goTo(p, 'reerka'); await play(p, 0.4); await shot(p, 'quest_camp');
    await start(); check(await p.evaluate((l) => window.__game.scene.isActive(l), plan[1]), 'daily task: does not go on with its second part'); n += (await finish(p, 'daily task, rest', { until: () => window.__app.store.child.quest.done === 3 })).length; await play(p, 2); await shot(p, 'quest_end');
    const c = await child(p); check(c.beads === 12, `daily task: ${c.beads} beads instead of 12`); check(c.levels.reerka_1.done === 1, 'daily task: counted as a level'); await p.close(); return `daily task: ${plan.join(', ')}, ${n} questions`;
  },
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
const queue = Object.entries(runs).filter(([k]) => !only.length || only.some((o) => (o === 'first' ? !/^(ceelka|suuqa|xeebta|jidka)/.test(k) : k.startsWith(o)))); const said = []; check(queue.length, `no run is called ${only}`);
await Promise.all([0, 1, 2, 3].map(async () => { while (queue.length) { const [k, f] = queue.shift(); try { said.push(await f()); } catch (e) { check(false, `${k}: ${e.message}`); } } }));
await close(); console.log(said.join('\n')); report('Every level can be finished.');
