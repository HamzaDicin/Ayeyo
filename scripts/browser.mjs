// Shared by the checks that play the built game in a browser at phone size.
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { preview } from 'vite';

const require = createRequire(import.meta.url);
let pw; try { pw = require('playwright'); } catch { pw = require(execSync('npm root -g').toString().trim() + '/playwright'); }
export const problems = [];
/** GitHub's machines are sometimes very busy: wait longer there. */
export const slow = process.env.CI ? 4 : 1;
export const check = (ok, what) => { if (!ok) problems.push(what); };
/** Takes away what the web engine of an Android 10 phone without updates (Chrome 74) does not have. */
const old = () => { for (const [o, names] of [[Element.prototype, ['replaceChildren']], [Document.prototype, ['replaceChildren']], [Blob.prototype, ['arrayBuffer', 'text', 'stream']], [Array.prototype, ['flat', 'flatMap', 'at', 'findLast', 'findLastIndex', 'toSorted', 'toReversed', 'with', 'toSpliced']], [String.prototype, ['at', 'replaceAll']], [Object, ['hasOwn', 'fromEntries']], [Promise, ['any', 'allSettled', 'withResolvers']]]) for (const n of names) delete o[n]; delete window.structuredClone; };
export async function openBrowser(extra = []) {
  mkdirSync('shots', { recursive: true });
  const server = await preview({ preview: { port: 0, host: '127.0.0.1' }, logLevel: 'error' }); const url = server.resolvedUrls.local[0];
  const args = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required', ...extra];
  const browser = await pw.chromium.launch({ args });
  /** Each page gets its own empty storage, unless a context is passed. */
  const page = async (name, { scene = 'reerka', size = [915, 412], context, init, locale = 'en-GB' } = {}) => {
    const ctx = context ?? await browser.newContext({ viewport: { width: size[0], height: size[1] }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, locale });
    const p = await ctx.newPage(); p.setDefaultTimeout(slow * 9000); await p.addInitScript(old); if (init) await p.addInitScript(init);
    p.on('pageerror', (e) => problems.push(`${name}: ${e.message}`));
    p.on('console', (m) => { if (m.type() === 'error' || /missing|Failed/i.test(m.text())) problems.push(`${name}: ${m.text()}`); });
    // A page that is closed or opened again stops loading its own pictures; that is no missing file.
    p.on('requestfailed', (r) => r.url().startsWith('blob:') && /ABORTED/.test(r.failure()?.errorText ?? '') || problems.push(`${name}: could not load ${r.url()} (${r.failure()?.errorText})`));
    p.on('request', (r) => { if (!r.url().startsWith(url) && !/^(data|blob):/.test(r.url())) problems.push(`${name}: asked the network for ${r.url()}`); });
    await p.goto(`${url}?scene=${scene}`); await p.waitForFunction((s) => window.__game?.scene.isActive(s), scene, { timeout: slow * 40000 });
    // Drawing is slow without a graphics card, so the game only draws when a picture is taken.
    await p.evaluate(() => { window.__game.loop.sleep(); }); return p;
  };
  return { url, browser, page, close: async () => { await browser.close(); await server.close(); } };
}
export const scene = (p, f, arg) => p.evaluate(`(${f})(window.__game.scene.getScenes(true)[0], ${JSON.stringify(arg ?? null)})`);
/** Run the game's own logic forward without drawing. Phaser's tweens follow the wall clock, so they are given the same steps; tapping needs an up-to-date camera, which normally happens when drawing. Stops early when `until` holds. */
export const play = (p, sec, until) => p.evaluate(`(async () => { const g = window.__game; const until = ${until ?? 'null'}; const c = new MessageChannel(); const limit = performance.now() + ${slow * 30000}; let go; c.port1.onmessage = () => go(); const turn = () => new Promise((r) => { go = r; c.port2.postMessage(0); });
  for (let i = 0; i < ${Math.round(sec * 30)}; i++) { const all = g.scene.getScenes(true); if (until && !all.length && performance.now() < limit) i--; /* A scene that loads needs real time, so it does not count. */ for (const s of all) s.tweens.getDelta = () => 1000 / 30; g.scene.update(g.loop.time, 1000 / 30); for (const s of all) { if (s.tweens) delete s.tweens.getDelta; s.cameras?.main?.preRender(); } await turn(); const now = g.scene.getScenes(true)[0]; if (until && now && until(now)) return i / 30; } return until ? -1 : ${sec}; })()`);
/** Open another scene and wait until it is really there: loading takes real time. */
export async function goTo(p, key) { for (let i = 0; i < 100; i++) { await play(p, 0.1); if (await p.evaluate(() => window.__game.scene.getScenes(true).length > 0 && !window.__game.scene.isActive('boot'))) break; await p.waitForTimeout(30); } await p.evaluate((k) => { window.__game.scene.getScenes(true)[0].scene.start(k); }, key); for (let i = 0; i < 200; i++) { await play(p, 0.1); if (await p.evaluate((k) => window.__game.scene.isActive(k) && !window.__game.scene.isActive('boot'), key)) break; await p.waitForTimeout(30); } await play(p, 0.4); }
export const shot = async (p, name) => { await p.evaluate(() => window.__game.loop.wake()); await p.waitForTimeout(900); await p.screenshot({ path: `shots/${name}.png` }); await p.evaluate(() => window.__game.loop.sleep()); };
/** Tap a point of the stage with a finger. */
export const tap = async (p, x, y) => { const [a, b] = await p.evaluate(([x, y]) => { const g = window.__game;
  // Phaser finds the topmost thing in the list it made while drawing. Nothing is drawn here, so the list is made now.
  for (const s of g.scene.getScenes(true)) { s.children.depthSort(); s.cameras.main.renderList = s.children.list.filter((o) => o.visible && o.alpha !== 0); }
  const v = g.registry.get('view'); const c = g.canvas.getBoundingClientRect(); return [c.left + (x / v.w) * c.width, c.top + (y / 720) * c.height]; }, [x, y]); await p.touchscreen.tap(a, b); };
export const tapWorld = async (p, x, y) => tap(p, x - await scene(p, '(s) => s.cameras.main.scrollX'), y);
export function report(extra = '') { if (problems.length) { console.error([...new Set(problems)].join('\n')); process.exit(1); } console.log(`No errors, no missing files, no network requests. ${extra}`); }
