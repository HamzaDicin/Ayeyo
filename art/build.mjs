// Draws all art and writes compressed files to public/art. Run with: npm run art
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import sharp from 'sharp';
import { characters } from './characters.mjs';
import { scenes, common } from './scenes.mjs';
import { svg } from './lib.mjs';

const require = createRequire(import.meta.url);
let pw; try { pw = require('playwright'); } catch { pw = require(execSync('npm root -g').toString().trim() + '/playwright'); }
const OUT = new URL('../public/art/', import.meta.url).pathname;
mkdirSync(OUT, { recursive: true });
const LAYER_SCALE = 1.25, PART_SCALE = 1.5, only = process.argv[2];

const browser = await pw.chromium.launch();
/** Rasterise one SVG and cut away its empty edges. */
async function raster(markup, scale) {
  const [, w, h] = markup.match(/width="([\d.]+)" height="([\d.]+)"/).map(Number);
  const page = await browser.newPage({ viewport: { width: Math.ceil(w), height: Math.ceil(h) }, deviceScaleFactor: scale });
  await page.setContent(`<style>body{margin:0;background:transparent}svg{display:block}</style>${markup}`);
  const png = await page.screenshot({ omitBackground: true, type: 'png' });
  await page.close();
  const { data, info } = await sharp(png).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let [x0, y0, x1, y1] = [info.width, info.height, -1, -1];
  for (let y = 0; y < info.height; y++) for (let x = 0; x < info.width; x++) if (data[(y * info.width + x) * 4 + 3] > 3) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) throw new Error('empty drawing: ' + markup.slice(markup.indexOf('</defs>'), markup.indexOf('</defs>') + 300));
  const box = { left: x0, top: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 };
  return { png: await sharp(png).extract(box).png().toBuffer(), ...box, scale };
}
/** Run jobs a few at a time. */
async function pool(jobs, k = 4) { const out = Array(jobs.length); let i = 0; await Promise.all(Array.from({ length: k }, async () => { while (i < jobs.length) { const j = i++; out[j] = await jobs[j](); } })); return out; }

const saveAtlas = async (name, frames) => {
  const pad = 3; frames.sort((a, b) => b.height - a.height);
  const area = frames.reduce((s, f) => s + (f.width + pad) * (f.height + pad), 0);
  const maxW = Math.min(2048, Math.max(Math.ceil(Math.sqrt(area) * 1.15), ...frames.map((f) => f.width + pad * 2)));
  let x = pad, y = pad, row = 0; const json = {};
  for (const f of frames) { if (x + f.width + pad > maxW) { x = pad; y += row + pad; row = 0; } f.x = x; f.y = y; x += f.width + pad; row = Math.max(row, f.height); json[f.name] = { frame: { x: f.x, y: f.y, w: f.width, h: f.height }, rotated: false, trimmed: false, sourceSize: { w: f.width, h: f.height }, spriteSourceSize: { x: 0, y: 0, w: f.width, h: f.height } }; }
  const h = y + row + pad; if (h > 4096) throw new Error(`${name} atlas too tall: ${h}`);
  const info = await sharp({ create: { width: maxW, height: h, channels: 4, background: '#0000' } }).composite(frames.map((f) => ({ input: f.png, left: f.x, top: f.y }))).webp({ quality: 90, alphaQuality: 95 }).toFile(`${OUT}${name}.webp`);
  writeFileSync(`${OUT}${name}.json`, JSON.stringify({ frames: json, meta: { image: `${name}.webp`, scale: '1' } }));
  console.log(`${name}: ${maxW}x${h}, ${(info.size / 1024).toFixed(0)} KB`);
};
const prop = (k, m) => async () => ({ name: k, ...(await raster(m, PART_SCALE)) });

if (!only || only === 'actors') {
  const jobs = [], rigs = {};
  for (const [id, c] of Object.entries(characters)) {
    rigs[id] = { feet: c.feet, size: c.size, parts: [] };
    for (const p of c.parts) {
      const variants = p.alts ? Object.entries(p.alts) : [['', p.art]];
      const entry = { name: p.name, parent: p.parent, pivot: p.pivot, frames: {} }; rigs[id].parts.push(entry);
      for (const [v, art] of variants) jobs.push(async () => { const f = await raster(svg(...c.size, `<g filter="url(#soft)">${art}</g>`), PART_SCALE); const name = [id, p.name, v].filter(Boolean).join('/'); entry.frames[v || 'default'] = { frame: name, x: +(f.left / PART_SCALE).toFixed(2), y: +(f.top / PART_SCALE).toFixed(2) }; return { name, ...f }; });
    }
  }
  await saveAtlas('actors', await pool(jobs));
  writeFileSync(`${OUT}rigs.json`, JSON.stringify({ scale: PART_SCALE, rigs }));
}
if (!only || only === 'common') await saveAtlas('common', await pool(Object.entries(common).map(([k, m]) => prop(k, m))));
// The children's faces once more as single pictures, for the parents' area.
if (!only || only === 'common') for (const f of ['goat', 'camel', 'bird']) { const im = await raster(common[`ico_${f}`], 1.5); await sharp(im.png).resize(112, 112, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).webp({ quality: 90 }).toFile(`${OUT}face_${f}.webp`); }
for (const [id, s] of Object.entries(scenes)) {
  if (only && only !== id) continue;
  const layers = await pool(s.layers.map(([name, f, m, scale = 1]) => async () => { const im = await raster(m, scale * LAYER_SCALE); const info = await sharp(im.png).webp({ quality: name === 'sky' ? 95 : 82, alphaQuality: 90 }).toFile(`${OUT}${id}_${name}.webp`); console.log(`${id}_${name}: ${im.width}x${im.height}, ${(info.size / 1024).toFixed(0)} KB`); return { key: `${id}_${name}`, factor: f, x: im.left / im.scale, y: im.top / im.scale, scale: 1 / im.scale }; }));
  writeFileSync(`${OUT}${id}.json`, JSON.stringify({ width: 2560, layers }));
  await saveAtlas(`${id}_props`, await pool(Object.entries(s.props).map(([k, m]) => prop(k, m))));
  if (s.story) await saveAtlas(`${id}_story`, await pool(Object.entries(s.story).map(([k, m]) => prop(k, m))));
}
await browser.close();
