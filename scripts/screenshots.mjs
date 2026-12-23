// Opens the camp and the sample lands at phone size, plays with them, checks for errors and saves pictures in shots/. Usage: npm run shots [land]
import { check, openBrowser, play, report, scene, shot, slow, tap, tapWorld } from './browser.mjs';

const { page, close } = await openBrowser(); const only = process.argv[2];
/** The middle of bead number i of the camp. */
const bead = (p, i) => scene(p, '(s, i) => { const gap = Math.min(150, (s.edgeRight() - s.edgeLeft() - 174) / 6); return s.edgeRight() - 58 - gap * (5 - i); }', i);
const runs = {
  async reerka() {
    const p = await page('reerka'); await play(p, 1.2); await shot(p, 'reerka_title'); await play(p, 2.2); await shot(p, 'reerka');
    for (const [x, y] of [[1190, 600], [1355, 600], [850, 500]]) await tapWorld(p, x, y);
    await play(p, 0.3); check(await scene(p, "(s) => [s.child, s.nirig, s.ayeeyo].filter((r) => r.mood === 'happy').length") === 3, 'camp: tapping 3 characters did not start 3 animations'); await shot(p, 'reerka_happy');
    await tapWorld(p, 1620, 705); await play(p, 3.4); const x = await scene(p, '(s) => s.child.x'); check(Math.abs(x - 1620) < 6, `camp: child stopped at ${x}, not 1620`);
    // A closed bead stays closed, the first one opens its level.
    await tap(p, await bead(p, 1), 82); await play(p, 1); check(await p.evaluate(() => window.__game.scene.isActive('reerka')), 'camp: a closed level opened');
    await tap(p, await bead(p, 0), 82); await play(p, 0.5); await p.waitForFunction(() => { window.__game.scene.update(0, 33); return window.__game.scene.isActive('reerka_1'); }, null, { timeout: slow * 20000 });
  },
  async xeebta() { const p = await page('xeebta', { scene: 'xeebta' }); await play(p, 3); await shot(p, 'xeebta'); await tapWorld(p, 1640, 680); await play(p, 2); check(await scene(p, '(s) => s.speed') > 20, 'xeebta: the dhow did not sail'); },
  async jidka() {
    const p = await page('jidka', { scene: 'jidka' }); await play(p, 3.5); await shot(p, 'jidka'); const stars = await scene(p, '(s) => s.stars.map((q) => [q.x, q.y])');
    for (const [x, y] of stars) await tap(p, x, y);
    await play(p, 0.8); check(await scene(p, '(s) => s.lit.size') === stars.length, 'jidka: some stars could not be tapped');
  },
  async small() {
    const p = await page('small', { size: [640, 480] }); await play(p, 3); await shot(p, 'small_4x3');
    await p.setViewportSize({ width: 960, height: 400 }); await p.waitForTimeout(300); await play(p, 1); await shot(p, 'after_resize');
    const c = await p.evaluate(() => { const r = window.__game.canvas.getBoundingClientRect(); return [r.width, r.height]; }); check(c[0] > 930 && c[1] > 395, `after a resize the game is ${c} on a 960 x 400 screen`);
  },
};
const queue = Object.entries(runs).filter(([k]) => !only || k === only);
await Promise.all([0, 1].map(async () => { while (queue.length) { const [k, f] = queue.shift(); try { await f(); } catch (e) { check(false, `${k}: ${e.message}`); } } }));
await close(); report();
