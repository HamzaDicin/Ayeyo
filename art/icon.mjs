// App icon: the nirig, with one amber bead. Run with: npm run icon
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import sharp from 'sharp';
import { characters } from './characters.mjs';
import { svg, rad } from './lib.mjs';
const require = createRequire(import.meta.url);
let pw; try { pw = require('playwright'); } catch { pw = require(execSync('npm root -g').toString().trim() + '/playwright'); }
const RES = new URL('../android/app/src/main/res/', import.meta.url).pathname;
const head = characters.nirig.parts.filter((p) => ['neck', 'collar', 'earF', 'head', 'tuft', 'ear', 'eyes', 'mouth'].includes(p.name))
  .map((p) => `<g filter="url(#soft)">${p.alts ? p.alts[p.name === 'eyes' ? 'open' : 'smile'] : p.art}</g>`).join('');
const bead = '<circle cx="219" cy="172" r="19" fill="#E8851C"/><path d="M200,175a19,19 0 0 0 38,0a20,16 0 0 1 -38,0Z" fill="#A9500F" opacity=".6"/><ellipse cx="212" cy="163" rx="7" ry="4" fill="#FFE2A0"/>';
// Adaptive icons may be cropped to a circle of 66 out of 108, so everything important stays inside it.
const art = (k) => `<g transform="translate(216 216) scale(${k}) translate(-241 -101)">${head}${bead}</g>`;
const bg = '<rect width="432" height="432" fill="#1F6F78"/><circle cx="216" cy="216" r="216" fill="url(#g)"/>';
const defs = rad('g', [[0, '#6DB6BA'], [1, '#1F6F78']]);
const browser = await pw.chromium.launch(); const page = await browser.newPage({ viewport: { width: 432, height: 432 } });
const draw = async (body) => { await page.setContent(`<style>body{margin:0}svg{display:block}</style>${svg(432, 432, body, defs)}`); return page.screenshot({ omitBackground: true }); };
const [fg, full] = [await draw(art(1.55)), await draw(bg + art(2.1))];
await browser.close();
const round = (n) => Buffer.from(`<svg width="${n}" height="${n}"><rect width="${n}" height="${n}" rx="${n / 2}"/></svg>`);
const soft = (n) => Buffer.from(`<svg width="${n}" height="${n}"><rect width="${n}" height="${n}" rx="${n / 5}"/></svg>`);
for (const [d, k] of [['mdpi', 1], ['hdpi', 1.5], ['xhdpi', 2], ['xxhdpi', 3], ['xxxhdpi', 4]]) {
  const n = 48 * k; const dir = `${RES}mipmap-${d}/`;
  await sharp(fg).resize(108 * k).png().toFile(`${dir}ic_launcher_foreground.png`);
  await sharp(await sharp(full).resize(n).png().toBuffer()).composite([{ input: soft(n), blend: 'dest-in' }]).png().toFile(`${dir}ic_launcher.png`);
  await sharp(await sharp(full).resize(n).png().toBuffer()).composite([{ input: round(n), blend: 'dest-in' }]).png().toFile(`${dir}ic_launcher_round.png`);
}
