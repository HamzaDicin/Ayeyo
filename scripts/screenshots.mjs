// Opens the built game at phone size, plays with it, checks for errors and saves pictures in shots/. Usage: npm run shots [land]
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { preview } from 'vite';

const require = createRequire(import.meta.url);
let pw; try { pw = require('playwright'); } catch { pw = require(execSync('npm root -g').toString().trim() + '/playwright'); }
mkdirSync('shots', { recursive: true });
const only = process.argv[2];
const server = await preview({ preview: { port: 0, host: '127.0.0.1' }, logLevel: 'error' });
const url = server.resolvedUrls.local[0];
const browser = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const problems = [];
const tapWorld = (page, x, y, fixed = false) => page.evaluate(([x, y, fixed]) => { const g = window.__game; const s = g.scene.getScenes(true)[0]; const v = g.registry.get('view'); const c = g.canvas.getBoundingClientRect(); return [c.left + ((x - (fixed ? 0 : s.cameras.main.scrollX)) / v.w) * c.width, c.top + (y / 720) * c.height]; }, [x, y, fixed]).then(([a, b]) => page.touchscreen.tap(a, b));
const open = async (scene, [width, height]) => {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  page.on('pageerror', (e) => problems.push(`${scene}: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error') problems.push(`${scene}: ${m.text()}`); });
  page.on('requestfailed', (r) => problems.push(`${scene}: could not load ${r.url()}`));
  page.on('request', (r) => { if (!r.url().startsWith(url) && !/^(data|blob):/.test(r.url())) problems.push(`${scene}: asked the network for ${r.url()}`); });
  await page.goto(`${url}?scene=${scene}`);
  await page.waitForFunction((s) => window.__game?.scene.isActive(s), scene, { timeout: 30000 });
  return page;
};
/** Run the real game logic forward without drawing every frame: this machine has no graphics card, so drawing is slow. */
const cost = [];
const play = async (page, sec) => cost.push(await page.evaluate((sec) => { const g = window.__game; const n = Math.round(sec * 60); const t0 = performance.now(); for (let i = 0; i < n; i++) g.scene.update(g.loop.time, 1000 / 60); return (performance.now() - t0) / n; }, sec));
const check = (ok, what) => { if (!ok) problems.push(what); };
const shot = async (page, name) => { await page.waitForTimeout(700); await page.screenshot({ path: `shots/${name}.png` }); };
const runs = {
  async reerka(p) {
    await play(p, 1.2); await shot(p, 'reerka_title'); await play(p, 2.2); await shot(p, 'reerka');
    for (const [x, y] of [[1190, 600], [1355, 600], [850, 500]]) await tapWorld(p, x, y);
    await play(p, 0.4); await shot(p, 'reerka_happy');
    check(await p.evaluate(() => window.__game.scene.getScenes(true)[0].rigs.filter((r) => r.mood === 'happy').length) === 3, 'reerka: tapping 3 characters did not start 3 animations');
    await tapWorld(p, 1620, 705); await play(p, 1); await shot(p, 'reerka_walk'); await play(p, 2.2);
    const x = await p.evaluate(() => window.__game.scene.getScenes(true)[0].child.x); check(Math.abs(x - 1620) < 6, `reerka: child stopped at ${x}, not 1620`);
  },
  async xeebta(p) { await play(p, 3); await shot(p, 'xeebta'); await tapWorld(p, 1640, 680); await play(p, 2); await shot(p, 'xeebta_sail'); check(await p.evaluate(() => window.__game.scene.getScenes(true)[0].speed) > 20, 'xeebta: the dhow did not sail'); },
  async jidka(p) {
    await play(p, 3.5); await shot(p, 'jidka');
    const stars = await p.evaluate(() => window.__game.scene.getScenes(true)[0].stars.map((s) => [s.x, s.y]));
    for (const [x, y] of stars) await tapWorld(p, x, y, true);
    await play(p, 0.8); await shot(p, 'jidka_stars');
    check(await p.evaluate(() => window.__game.scene.getScenes(true)[0].lit.size) === stars.length, 'jidka: some stars could not be tapped');
  },
  async small(p) {
    await play(p, 3); await shot(p, 'small_4x3'); const t0 = Date.now(); await tapWorld(p, 24 + 130 + 58, 82, true);
    // First: was the tap received at all? Then: does the scene open? The second part is slow without a graphics card.
    check(await p.evaluate(() => { const g = window.__game; const s = g.scene.getScene('reerka'); return s.tweens.getTweens().some((t) => t.targets?.[0]?.input && t.duration <= 200) || g.scene.isActive('xeebta') || g.scene.isActive('reerka') === false; }), 'small: the button did not react to the tap');
    await p.waitForFunction(() => window.__game.scene.isActive('xeebta'), null, { timeout: 45000 });
    console.log(`Button to next scene: ${Date.now() - t0} ms, drawn in software`);
    await p.setViewportSize({ width: 960, height: 400 }); await play(p, 1); await shot(p, 'after_resize');
    const c = await p.evaluate(() => { const r = window.__game.canvas.getBoundingClientRect(); return [r.width, r.height]; });
    check(c[0] > 930 && c[1] > 395, `after a resize the game is ${c} on a 960 x 400 screen`);
  },
};
const queue = Object.entries(runs).filter(([k]) => !only || k === only);
const play1 = async ([k, run]) => { const p = await open(k === 'small' ? 'reerka' : k, k === 'small' ? [640, 480] : [915, 412]); await run(p); await p.close(); };
// Two at a time: four at once starve each other on a machine without a graphics card.
await Promise.all([0, 1].map(async () => { while (queue.length) await play1(queue.shift()); }));
await browser.close(); await server.close();
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log(`No errors, no missing files, no network requests. Game logic: ${Math.max(...cost).toFixed(2)} ms per frame at worst.`);
