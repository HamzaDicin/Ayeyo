// Landscapes. Each layer is a strip as wide as the world; `f` is how fast it scrolls (0 = fixed, 1 = with the ground).
import { rng, curve, ridge, yAt, land, lin, rad, svg } from './lib.mjs';
import { moreIcons, moreProps, storyCards } from './reerka-more.mjs';
import { campExtras, ceelka } from './ceelka.mjs';
import { suuqa } from './suuqa.mjs';
import { landIcons } from './icons.mjs';
import { smallBoat, xeebtaMore } from './xeebta.mjs';
import { jidkaMore, starString } from './jidka.mjs';
export const W = 2560, H = 720;
const f1 = (v) => (+v).toFixed(1);
export const wrap = (body, filter = 'wash') => `<g filter="url(#${filter})">${body}</g>`;
export const poly = (pts, fill, x = '') => `<path d="M${pts.map((p) => p.map(f1).join(',')).join('L')}Z" fill="${fill}" ${x}/>`;

/** Flat-topped escarpment with layered rock, like the Golis range. */
export function mesa(r, x, base, w, h, c) {
  const top = [], steps = 12; let drop = 0; const cut = r.range(0.35, 0.8), side = r() < 0.5;
  for (let i = 0; i <= steps; i++) { const u = i / steps; if ((side ? u > cut : u < 1 - cut)) drop = h * 0.2; else drop = 0; top.push([x + w * (0.2 + 0.6 * u), base - h + drop + r.range(-5, 6)]); }
  const j = () => r.range(0.8, 1.2);
  const pts = [[x - w * 0.12, base], [x + w * 0.02 * j(), base - h * 0.16 * j()], [x + w * 0.09 * j(), base - h * 0.36 * j()], [x + w * 0.14, base - h * 0.5 * j()], ...top, [x + w * 0.86, base - h * 0.5 * j()], [x + w * 0.92, base - h * 0.32 * j()], [x + w * 0.99, base - h * 0.14 * j()], [x + w * 1.12, base]];
  let s = poly(pts, c[0]);
  s += poly([[x + w * 0.5, base], [x + w * 0.56, base - h * 0.5], [x + w * 0.6, top[8][1]], ...top.slice(8), ...pts.slice(-4)], c[1], 'opacity=".55"');
  for (let k = 1; k <= 3; k++) { const y = base - h * 0.8 + k * h * 0.12; s += `<path d="${curve([[x + w * 0.19, y + 3], [x + w * 0.4, y + r.range(-3, 3)], [x + w * 0.65, y + 2], [x + w * 0.81, y + r.range(-2, 4)]])}" stroke="${c[2]}" stroke-width="${f1(r.range(2, 5))}" fill="none" opacity=".6"/>`; }
  for (let k = 0; k < 9; k++) { const gx = x + w * r.range(0.14, 0.86); s += `<path d="M${f1(gx)},${f1(base - h * 0.62)}q${f1(r.range(-8, 8))},${f1(h * 0.25)} ${f1(r.range(-14, 14))},${f1(h * 0.55)}" stroke="${c[1]}" stroke-width="${f1(r.range(2, 6))}" fill="none" opacity=".45"/>`; }
  return s;
}
/** Umbrella thorn tree with flat, layered crowns. */
export function acacia(r, x, y, h, c) {
  const lean = r.range(-0.12, 0.12) * h; let s = '';
  const crowns = [];
  const k = h > 130 ? 5 : 4;
  for (let i = 0; i < k; i++) { const u = i / (k - 1) - 0.5; crowns.push([x + lean + u * h * 1.15 + r.range(-6, 6), y - h * (0.86 - Math.abs(u) * 0.24 + r.range(-0.04, 0.04)), h * r.range(0.3, 0.42)]); }
  const fork = [x + lean * 0.5, y - h * 0.38];
  s += `<path d="M${f1(x - h * 0.05)},${y}Q${f1(x - h * 0.01)},${f1(y - h * 0.2)} ${f1(fork[0] - h * 0.025)},${f1(fork[1])}h${f1(h * 0.05)}Q${f1(x + h * 0.05)},${f1(y - h * 0.2)} ${f1(x + h * 0.06)},${y}Z" fill="${c.trunk}"/>`;
  for (const [cx, cy, cr] of crowns) s += `<path d="M${f1(fork[0])},${f1(fork[1] + 4)}Q${f1((fork[0] * 1.4 + cx * 0.6) / 2)},${f1((fork[1] + cy) / 2)} ${f1(cx)},${f1(cy)}" stroke="${c.trunk}" stroke-width="${f1(h * 0.028)}" fill="none" stroke-linecap="round"/>` + (cr ? '' : '');
  const blob = (cx, cy, cr, col, dy, q) => { const pts = []; const m = 13; for (let i = 0; i < m; i++) { const a = i / m * Math.PI * 2; const rr = 1 + r.range(-0.13, 0.13); pts.push([cx + Math.cos(a) * cr * rr * q, cy + dy + Math.sin(a) * cr * rr * (Math.sin(a) > 0 ? 0.2 : 0.42) * q]); } return `<path d="${curve(pts, true)}" fill="${col}"/>`; };
  for (const [cx, cy, cr] of crowns) s += blob(cx, cy, cr, c.dark, 4, 1.06);
  for (const [cx, cy, cr] of crowns) s += blob(cx, cy, cr, c.mid, -1, 0.95);
  for (const [cx, cy, cr] of crowns) s += blob(cx - cr * 0.14, cy, cr, c.light, -cr * 0.17, 0.62);
  for (const [cx, cy, cr] of crowns) for (let i = 0; i < Math.min(16, h / 9); i++) s += `<circle cx="${f1(cx + r.range(-1, 1) * cr * 0.95)}" cy="${f1(cy + r.range(-0.4, 0.22) * cr)}" r="${f1(r.range(0.8, 2.2) * h / 130)}" fill="${r.pick([c.light, c.dark, c.mid])}"/>`;
  return s;
}
export function tuft(r, x, y, h, cols, k = 9) {
  let s = '';
  for (let i = 0; i < k; i++) { const a = r.range(-0.7, 0.7), hh = h * r.range(0.55, 1); const tx = x + Math.sin(a) * hh * 0.8, ty = y - Math.cos(a) * hh; const w = h * 0.045 + 0.6; s += `<path d="M${f1(x + i - k / 2 - w)},${f1(y)}Q${f1(x + (tx - x) * 0.25)},${f1(y - hh * 0.6)} ${f1(tx)},${f1(ty)}Q${f1(x + (tx - x) * 0.4)},${f1(y - hh * 0.5)} ${f1(x + i - k / 2 + w)},${f1(y)}Z" fill="${r.pick(cols)}"/>`; }
  return s;
}
/** Aloe with a flower spike. */
export function aloe(r, x, y, h, leaf, leafD, flower) {
  let s = `<path d="M${x},${y}Q${f1(x + h * 0.05)},${f1(y - h * 0.6)} ${f1(x + h * 0.08)},${f1(y - h)}" stroke="${leafD}" stroke-width="${f1(h * 0.03)}" fill="none"/>`;
  for (let i = 0; i < 13; i++) { const q = i / 13; const yy = y - h * (0.68 + q * 0.34), xx = x + h * 0.075; for (const d of [-1, 1]) s += `<ellipse cx="${f1(xx + d * h * 0.03 * (1.2 - q))}" cy="${f1(yy)}" rx="${f1(h * 0.028 * (1.3 - q))}" ry="${f1(h * 0.05 * (1.25 - q))}" transform="rotate(${d * 28} ${f1(xx)} ${f1(yy)})" fill="${flower}"/>`; }
  for (let i = 0; i < 11; i++) { const a = (i / 10 - 0.5) * 2.5; const l = h * r.range(0.42, 0.56); const tx = x + Math.sin(a) * l, ty = y - Math.cos(a) * l * 0.85; s += `<path d="M${f1(x - h * 0.05)},${f1(y)}Q${f1(x + (tx - x) * 0.35 - h * 0.05)},${f1(y - l * 0.45)} ${f1(tx)},${f1(ty)}Q${f1(x + (tx - x) * 0.5 + h * 0.05)},${f1(y - l * 0.3)} ${f1(x + h * 0.05)},${f1(y)}Z" fill="${i % 2 ? leaf : leafD}"/>`; }
  return s;
}
export function rocks(r, x, y, s0, c) { let s = ''; for (let i = 0; i < 3; i++) { const w = s0 * r.range(0.5, 1), h = w * r.range(0.45, 0.7), cx = x + r.range(-1, 1) * s0 * 0.7; const p = [[cx - w / 2, y], [cx - w * 0.42, y - h * 0.6], [cx - w * 0.1, y - h], [cx + w * 0.3, y - h * 0.8], [cx + w / 2, y]]; s += poly(p, c[0]) + poly([[cx - w * 0.1, y - h], [cx + w * 0.3, y - h * 0.8], [cx + w / 2, y], [cx + w * 0.06, y]], c[1]); } return s; }
/** Tall, chimney-like termite mound. */
export const mound = (x, y, h, c) => `<path d="M${x - h * 0.24},${y}C${x - h * 0.2},${y - h * 0.4} ${x - h * 0.1},${y - h * 0.7} ${x - h * 0.05},${y - h}C${x + h * 0.02},${y - h * 1.04} ${x + h * 0.07},${y - h} ${x + h * 0.08},${y - h * 0.9}C${x + h * 0.12},${y - h * 0.5} ${x + h * 0.2},${y - h * 0.3} ${x + h * 0.26},${y}Z" fill="${c[0]}"/><path d="M${x + h * 0.02},${y - h}C${x + h * 0.07},${y - h} ${x + h * 0.08},${y - h * 0.95} ${x + h * 0.08},${y - h * 0.9}C${x + h * 0.12},${y - h * 0.5} ${x + h * 0.2},${y - h * 0.3} ${x + h * 0.26},${y}H${x + h * 0.06}C${x + h * 0.09},${y - h * 0.4} ${x + h * 0.02},${y - h * 0.7} ${x + h * 0.02},${y - h}Z" fill="${c[1]}"/>`;
export function cloud(r, x, y, w, col, op) { let s = ''; for (let i = 0; i < 9; i++) { const u = i / 8 - 0.5; s += `<ellipse cx="${f1(x + u * w)}" cy="${f1(y - r.range(0, w * 0.05) * (1 - Math.abs(u) * 1.6))}" rx="${f1(w * r.range(0.1, 0.19))}" ry="${f1(w * r.range(0.025, 0.055) * (1.4 - Math.abs(u)))}" fill="${col}"/>`; } return `<g filter="url(#b6)" opacity="${op}">${s}</g>`; }
export const speckle = (r, k, x0, x1, y0, y1, cols, a = 1, b = 3) => Array.from({ length: k }, () => { const y = r.range(y0, y1); return `<ellipse cx="${f1(r.range(x0, x1))}" cy="${f1(y)}" rx="${f1(r.range(a, b) * 1.7)}" ry="${f1(r.range(a, b) * 0.6)}" fill="${r.pick(cols)}" opacity="${f1(r.range(0.4, 0.9))}"/>`; }).join('');

/* =============== REERKA: early morning, after the gu rains =============== */
function reerka() {
  const r = rng(71);
  const g = { trunk: '#6B4A3C', dark: '#3F6B4B', mid: '#5F8F57', light: '#9DBB6A' };
  const gFar = { trunk: '#8A7F7A', dark: '#7C9F88', mid: '#93B394', light: '#B4CBA2' };
  const sky = svg(W, H, `<rect width="${W}" height="${H}" fill="url(#s)"/><ellipse cx="1750" cy="400" rx="900" ry="300" fill="url(#sun)"/>` + [[300, 130, 420, .8], [900, 85, 520, .6], [1500, 170, 380, .75], [2150, 110, 520, .7], [650, 240, 300, .5], [1900, 265, 360, .5]].map(([x, y, w, o]) => cloud(r, x, y + 12, w, '#E7B9B2', o * 0.7) + cloud(r, x, y, w, '#FFF6EA', o)).join(''),
    lin('s', [[0, '#8FC1D4'], [.28, '#B9D8DA'], [.5, '#F3E2CF'], [.68, '#F8CFA9']]) + rad('sun', [[0, '#FFF3CF', .95], [.35, '#FFE2AE', .5], [1, '#FFE2AE', 0]]));
  let far = ''; for (const [x, w, h] of [[-80, 700, 150], [470, 560, 105], [1050, 820, 185], [1780, 460, 120], [2130, 620, 160]]) far += mesa(r, x, 445, w, h, ['#A9AFC6', '#8E96B5', '#C9C4CF']);
  far = svg(W, H, wrap(far) + `<rect y="370" width="${W}" height="90" fill="url(#m)"/>`, lin('m', [[0, '#F8DCC0', 0], [1, '#F8DCC0', .85]]));
  const hp = ridge(r, W, 430, 24, 40); let hills = land(hp, H, '#A7BC93');
  for (let i = 0; i < 90; i++) { const x = r.range(0, W); hills += `<ellipse cx="${f1(x)}" cy="${f1(yAt(hp, x) + r.range(2, 40))}" rx="${f1(r.range(5, 13))}" ry="${f1(r.range(2.5, 5))}" fill="${r.pick(['#86A383', '#92AE86', '#BBC99C'])}"/>`; }
  for (let i = 0; i < 13; i++) { const x = r.range(0, W); hills += acacia(r, x, yAt(hp, x) + 8, r.range(28, 46), gFar); }
  hills = svg(W, H, wrap(hills));
  const pp = ridge(r, W, 472, 9, 60); let plain = land(pp, H, 'url(#p)');
  for (let i = 0; i < 160; i++) { const y = r.range(478, 560); plain += `<ellipse cx="${f1(r.range(0, W))}" cy="${f1(y)}" rx="${f1((y - 460) * r.range(.5, 1.6))}" ry="${f1((y - 465) * .06 + 1)}" fill="${r.pick(['#8FAF66', '#A9BF70', '#E3B27F', '#D99C6C'])}" opacity=".6"/>`; }
  for (const x of [120, 390, 640, 980, 1220, 1590, 1890, 2230, 2480]) plain += acacia(r, x + r.range(-40, 40), r.range(480, 505), r.range(70, 120), { trunk: '#7A5C4C', dark: '#56805A', mid: '#76A065', light: '#A9C479' });
  for (const [x, h] of [[520, 50], [1420, 64], [2080, 46]]) plain += mound(x, 500, h, ['#CC8A63', '#AD6D4E']);
  plain = svg(W, H, wrap(plain), lin('p', [[0, '#BBCB86'], [.4, '#CDB57A'], [1, '#D89C6A']]));
  const gp = ridge(r, W, 540, 10, 80); let ground = land(gp, H, 'url(#g)');
  ground += `<path d="${curve([[-40, 640], [400, 610], [900, 632], [1400, 604], [1900, 628], [2600, 600]])}L2600,660${curve([[2600, 660], [1900, 690], [1400, 668], [900, 700], [400, 676], [-40, 705]]).replace('M', 'L')}Z" fill="#E9AE80" opacity=".75" filter="url(#b6)"/>`;
  for (let i = 0; i < 70; i++) { const x = r.range(0, W), y = r.pick([r.range(548, 596), r.range(690, 720)]); ground += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(r.range(24, 90))}" ry="${f1(r.range(4, 9))}" fill="${r.pick(['#7FA35A', '#93B261', '#6E9455'])}" opacity=".7"/>`; }
  ground += speckle(r, 420, 0, W, 560, 718, ['#A85E3E', '#F4CDA0', '#8E4C35', '#E7B083']);
  for (let i = 0; i < 90; i++) ground += tuft(r, r.range(0, W), r.range(552, 600), r.range(12, 24), ['#5C8650', '#86AB5C', '#A9C46B'], 7);
  for (const [x, y, s] of [[1010, 575, 34], [1720, 588, 46], [2330, 572, 38]]) ground += rocks(r, x, y, s, ['#C79A80', '#9C6F5F']);
  ground = svg(W, H, wrap(ground), lin('g', [[0, '#A9B768'], [.18, '#D79A66'], [.5, '#CF8557'], [1, '#B86A47']]));
  const tree = svg(900, 470, wrap(acacia(rng(9), 450, 462, 400, g)));
  const fg = (seed, flower) => { const q = rng(seed); return svg(420, 260, wrap((flower ? aloe(q, 210, 262, 215, '#4E8069', '#2F5F55', '#E8583A') + aloe(q, 300, 264, 130, '#5A8C70', '#37685A', '#F0803F') : '') + [60, 110, 160, 250, 330, 370].map((x) => tuft(q, x, 262, q.range(90, 150), ['#2F5A46', '#3E6F4B', '#568551', '#7CA35A'], 11)).join(''), 'gouache')); };
  return { layers: [['sky', 0, sky, .5], ['far', .12, far], ['hills', .3, hills], ['plain', .55, plain], ['ground', 1, ground]], props: { tree_big: tree, fg_aloe: fg(3, true), fg_grass: fg(4, false), aqal: aqal(), xero: xero(), hearth: hearth(), dhiil: dhiil(), ...play(), ...moreProps({ acacia, rocks, tuft, aqal }), ...campExtras(), boat: svg(300, 280, wrap(smallBoat(dhowHull()), 'gouache')), stars: svg(300, 120, wrap(starString(), 'soft')) }, story: storyCards({ acacia, tuft, rocks, aqal, xero: xero() }) };
}
/** The aqal: bent poles, layered woven mats, ropes; carried by camel when the family moves. */
function aqal(plain = false) {
  const r = rng(31); let s = '';
  const dome = 'M40,300C34,190 82,70 230,58C378,70 428,190 420,300Z';
  s += `<path d="${dome}" fill="#C9935C"/><clipPath id="d"><path d="${dome}"/></clipPath><g clip-path="url(#d)">`;
  const band = (y, h, c) => `<path d="M20,${y + 26}Q230,${y - 26} 440,${y + 26}V${y + h + 26}Q230,${y + h - 26} 20,${y + h + 26}Z" fill="${c}"/>`;
  s += band(44, 60, '#B27A48') + band(96, 46, '#D9A868') + (plain ? band(140, 52, '#C08A55') + band(186, 66, '#CB9558') : band(140, 14, '#8C2F2A') + band(154, 30, '#E6BE84') + band(184, 10, '#2F5D50') + band(194, 40, '#CB9558') + band(234, 14, '#8C2F2A')) + band(248, 70, '#B98250');
  for (let row = 0; row < 24; row++) for (let i = 0; i < 46; i++) { const x = 24 + i * 9.4 + (row % 2) * 4.7; const y0 = 60 + row * 11; const y = y0 + 26 * (((x - 230) / 210) ** 2) * 1; s += `<path d="M${f1(x)},${f1(y)}l4,${f1(4 + r.range(-1, 1))}" stroke="${r.pick(['#8A5830', '#F3D6A2', '#A36C3C'])}" stroke-width="1.7" opacity=".5"/>`; }
  if (!plain) for (let i = 0; i < 15; i++) { const x = 40 + i * 27, y = 158 + 26 * (((x - 230) / 210) ** 2); s += `<path d="M${x},${y + 6}l9,-10l9,10l-9,10Z" fill="${i % 2 ? '#8C2F2A' : '#2F5D50'}"/>`; }
  s += '<path d="M300,40C400,90 440,200 430,310H350C376,220 360,110 300,40Z" fill="#5a2f2a" opacity=".28"/><path d="M60,220C80,130 140,80 210,66C150,110 110,170 100,300H40Z" fill="#fff0cc" opacity=".22"/></g>';
  for (const [a, b, c, d] of [[120, 98, 96, 300], [230, 58, 226, 180], [334, 94, 366, 300]]) s += `<path d="M${a},${b}Q${(a + c) / 2 + (a < 230 ? -20 : 20)},${(b + d) / 2} ${c},${d}" stroke="#6b452b" stroke-width="4" fill="none"/>`;
  s += '<path d="M168,302C166,226 190,184 230,182C270,184 294,226 292,302Z" fill="#3A2022"/><path d="M168,302C166,226 190,184 230,182C206,206 198,250 200,302Z" fill="#9C4A32"/><path d="M174,262q14,6 26,2M172,284q14,6 28,2M182,232q10,5 20,1" stroke="#F0B541" stroke-width="4" fill="none"/><path d="M165,302C163,222 188,178 230,177C272,178 297,222 295,302" stroke="#6b452b" stroke-width="6" fill="none"/>';
  for (let i = 0; i < 14; i++) s += rocks(r, 44 + r.pick([r.range(0, 110), r.range(260, 370)]), 306, 20, ['#D3B097', '#A47C69']);
  return svg(460, 320, wrap(s, 'gouache'));
}
export function xero() { const r = rng(44); let s = ''; for (let i = 0; i < 210; i++) { const x = r.range(16, 504), y = r.range(60, 122), a = r.range(-2.6, -0.5), l = r.range(24, 58); s += `<path d="M${f1(x)},${f1(y)}q${f1(Math.cos(a) * l * .5 + r.range(-8, 8))},${f1(Math.sin(a) * l * .5)} ${f1(Math.cos(a) * l)},${f1(Math.sin(a) * l * .9)}" stroke="${r.pick(['#6B4B3E', '#8A6451', '#A98268', '#5A3D35', '#7E8F5E'])}" stroke-width="${f1(r.range(1.6, 4))}" fill="none" stroke-linecap="round"/>`; } return svg(520, 130, wrap(s, 'gouache')); }
function hearth() { let s = '<ellipse cx="90" cy="66" rx="66" ry="15" fill="#4a2f2c" opacity=".55"/>'; for (const [x, y, a] of [[60, 60, 14], [92, 56, -12], [112, 62, 24]]) s += `<rect x="${x - 34}" y="${y - 6}" width="70" height="12" rx="6" fill="#6B4433" transform="rotate(${a} ${x} ${y})"/><circle cx="${x + 34}" cy="${y + a / 3 + 4}" r="6" fill="#D9A06B"/>`; for (const [x, y, w] of [[28, 66, 30], [58, 78, 32], [96, 82, 32], [132, 76, 32], [154, 64, 28]]) s += `<ellipse cx="${x}" cy="${y}" rx="${w / 2}" ry="${w / 3}" fill="#A8877A"/><ellipse cx="${x - 3}" cy="${y - 3}" rx="${w / 3}" ry="${w / 5}" fill="#D2B4A2"/>`; return svg(180, 96, wrap(s, 'gouache')); }
function dhiil() { return svg(80, 110, wrap('<path d="M22,100C8,84 10,54 24,42C28,38 28,34 28,30H52C52,34 52,38 56,42C70,54 72,84 58,100C48,106 32,106 22,100Z" fill="#8A5230"/><path d="M26,30C24,14 32,8 40,8C48,8 56,14 54,30Z" fill="#B77A48"/><path d="M14,62Q40,74 66,62M13,76Q40,88 67,76" stroke="#F3D6A2" stroke-width="4" fill="none"/><path d="M16,69l7,6l7,-4l7,6l7,-6l7,5l7,-6" stroke="#8C2F2A" stroke-width="3" fill="none"/><path d="M22,40C2,20 20,2 40,4C62,2 78,22 58,42" stroke="#4a2a1e" stroke-width="3" fill="none"/><path d="M22,48C14,62 14,84 24,96" stroke="#D9A06B" stroke-width="4" fill="none" opacity=".7"/>', 'gouache')); }

/** Things the child uses in the levels. */
function play() {
  const P = (d, c, x = '') => `<path d="${d}" fill="${c}" ${x}/>`; const L = (d, c, w, x = '') => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
  // Woven mat (derin), seen lying on the ground.
  const stripes = [['#8C2F2A', 0], ['#E6BE84', 1], ['#2F5D50', 2], ['#E6BE84', 3], ['#8C2F2A', 4], ['#E6BE84', 5], ['#7A2E5D', 6], ['#E6BE84', 7], ['#8C2F2A', 8]];
  let mat = P('M10,58L52,10H272L250,58Z', '#5b3a2a', 'transform="translate(0 5)" opacity=".45"');
  for (const [c, i] of stripes) { const a = 52 + i * 24.4, b = 10 + i * 26.7; mat += P(`M${f1(a)},10h24.6L${f1(b + 26.9)},58h-26.9Z`, c); }
  for (let i = 0; i < 8; i++) { const y = 15 + i * 5.6, k = (58 - y) / 48; mat += L(`M${f1(10 + 42 * k)},${f1(y)}Q140,${f1(y + 1)} ${f1(250 + 22 * k)},${f1(y)}`, i % 2 ? '#F3D6A2' : '#6b452b', 1.4, 'stroke-dasharray="5 6" opacity=".55"'); }
  for (let i = 0; i < 6; i++) { const y = 14 + i * 8, k = (58 - y) / 48; mat += L(`M${f1(10 + 42 * k)},${y}l-9,3M${f1(250 + 22 * k)},${y}l9,3`, '#E6BE84', 2.6); }
  // Lidded basket for the beads.
  const weave = (y0, y1, x0, x1) => { let s = ''; for (let y = y0, r = 0; y < y1; y += 7, r++) for (let x = x0 + (r % 2) * 5; x < x1; x += 10) s += L(`M${x},${y}l5,3`, r % 3 ? '#F3D6A2' : '#8a5830', 2, 'opacity=".6"'); return s; };
  const bowl = P('M18,62C20,96 34,116 70,116C106,116 120,96 122,62Z', '#C98B4E') + P('M18,62C20,96 34,116 70,116C52,108 40,92 38,62Z', '#9C6233', 'opacity=".6"') + weave(70, 108, 30, 108) + L('M22,80Q70,94 118,80', '#8C2F2A', 6) + L('M27,94Q70,107 113,94', '#2F5D50', 5);
  const basket = bowl + P('M12,62C16,40 40,28 70,26C100,28 124,40 128,62C110,72 30,72 12,62Z', '#D9A868') + P('M12,62C30,72 110,72 128,62C126,68 122,71 116,73C92,78 48,78 24,73C18,71 14,68 12,62Z', '#9C6233') + L('M28,52Q70,38 112,52', '#7A2E5D', 5) + L('M38,42Q70,31 102,42', '#8C2F2A', 4) + '<circle cx="70" cy="24" r="9" fill="#8C2F2A"/><circle cx="67" cy="21" r="3" fill="#E9A08C"/>';
  const beads = [[44, 60], [62, 55], [80, 55], [98, 60], [54, 48], [72, 44], [89, 49]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="11" fill="${['#E8851C', '#DE5239', '#F2B63C', '#1F6F78', '#E8851C', '#F2B63C', '#7A2E5D'][i]}"/><circle cx="${x - 3}" cy="${y - 4}" r="3.4" fill="#fff" opacity=".7"/>`).join('');
  const basket_open = '<ellipse cx="70" cy="62" rx="52" ry="12" fill="#5b3a2a"/>' + beads + bowl;
  // Hiding places, big enough for a goat.
  const q = rng(77); let bush = '';
  for (let i = 0; i < 26; i++) { const a = Math.PI * (1 + i / 25), x = 130 + Math.cos(a) * q.range(70, 104), y = 150 + Math.sin(a) * q.range(56, 104); bush += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(q.range(26, 38))}" ry="${f1(q.range(22, 32))}" fill="${q.pick(['#3F7346', '#4E8550', '#376742'])}"/>`; }
  bush += '<ellipse cx="130" cy="132" rx="104" ry="54" fill="#4A7F4C"/>';
  for (let i = 0; i < 90; i++) { const x = q.range(30, 230), y = q.range(52, 176); if (((x - 130) / 112) ** 2 + ((y - 128) / 82) ** 2 < 1) bush += `<path d="M${f1(x)},${f1(y)}q7,-10 14,-2q-6,8 -14,2Z" fill="${q.pick(['#6FA45A', '#8DBB66', '#5B9452', '#A9CB78'])}"/>`; }
  for (let i = 0; i < 12; i++) bush += `<circle cx="${f1(q.range(50, 212))}" cy="${f1(q.range(70, 165))}" r="4.6" fill="${q.pick(['#DE5239', '#F2B63C'])}"/>`;
  bush += [40, 80, 125, 170, 215].map((x) => tuft(q, x, 190, q.range(26, 40), ['#3F6F45', '#7FA95A', '#5C8650'], 7)).join('');
  let rock = P('M12,186C6,132 34,84 76,76C96,34 150,28 176,66C218,76 244,130 238,186C190,196 60,196 12,186Z', '#B98570') + P('M12,186C6,132 34,84 76,76C62,110 58,150 70,190C46,190 24,189 12,186Z', '#8E5F52', 'opacity=".7"') + P('M96,64C116,44 146,46 162,66C142,72 118,76 100,86Z', '#DDB299') + P('M176,66C218,76 236,120 238,160C214,138 190,104 176,66Z', '#D09E86', 'opacity=".8"') + L('M120,92q14,30 4,58M178,110q-10,26 6,48M70,112q12,12 8,30', '#7B5148', 3.4, 'opacity=".7"');
  rock += [20, 60, 200, 232].map((x) => tuft(q, x, 192, q.range(24, 40), ['#5C8650', '#86AB5C', '#A9C46B'], 6)).join('');
  // A sleeping mat airing on two poles.
  let cloth = L('M26,196L34,20M236,196L228,20', '#6b452b', 9) + L('M20,30Q130,42 242,30', '#4a2a1e', 5);
  const band = (y, h, c) => P(`M40,${y + 2}Q130,${y + 12} 222,${y + 2}L224,${y + h + 2}Q130,${y + h + 12} 38,${y + h + 2}Z`, c);
  [['#E6BE84', 30], ['#8C2F2A', 16], ['#E6BE84', 12], ['#2F5D50', 20], ['#E6BE84', 12], ['#7A2E5D', 16], ['#E6BE84', 20], ['#8C2F2A', 12], ['#D9A868', 12]].reduce((y, [c, h]) => { cloth += band(y, h + 1, c); return y + h; }, 32);
  for (let i = 0; i < 7; i++) cloth += P(`M${54 + i * 25},104l10,-9l10,9l-10,9Z`, '#F0B541');
  for (let i = 0; i < 16; i++) cloth += L(`M${42 + i * 12},186l${i % 2 ? 1 : -1},10`, '#E6BE84', 3);
  const lizard = L('M58,30C78,34 92,24 106,34C116,42 126,36 134,28', '#2F8C9A', 7) + P('M18,26C20,16 32,14 42,20C54,18 66,22 72,30C66,40 50,42 38,36C28,38 18,34 18,26Z', '#2F8C9A') + P('M18,26C20,16 32,14 40,20C40,28 36,36 30,36C22,36 18,32 18,26Z', '#F0803F') + L('M44,38l-6,10l-6,1M60,38l4,10l7,1M44,20l-4,-9l-6,-1M60,22l5,-9l6,0', '#24707C', 4) + '<circle cx="27" cy="22" r="3.4" fill="#2A1715"/><circle cx="26" cy="21" r="1.2" fill="#fff"/>';
  const g = (w, h, s) => svg(w, h, wrap(s, 'gouache'));
  return { mat: g(290, 72, mat), basket: g(140, 126, basket), basket_open: g(140, 126, basket_open), bush: g(260, 204, bush), rock: g(250, 204, rock), cloth: g(262, 206, cloth), lizard: svg(150, 60, wrap(lizard, 'soft')) };
}

/* =============== XEEBTA: pearl morning, fog lifting off the Gulf =============== */
function water(r, y0, col, tones, amp, k, crest) {
  const p = ridge(r, W, y0, amp, 26); let s = land(p, H, col);
  for (let i = 0; i < k; i++) { const x = r.range(0, W), y = r.range(y0 + 6, Math.min(H, y0 + 130)), w = r.range(20, 110) * (0.4 + (y - y0) / 130); s += `<path d="M${f1(x)},${f1(y)}q${f1(w / 2)},${f1(-r.range(2, 7))} ${f1(w)},0q${f1(-w / 2)},${f1(r.range(1, 5))} ${f1(-w)},0Z" fill="${r.pick(tones)}" opacity="${f1(r.range(.4, .9))}"/>`; }
  return s + `<path d="${curve(p)}" stroke="${crest}" stroke-width="3" fill="none" opacity=".75"/>`;
}
export function house(r, x, y, w, h, c) {
  let s = `<rect x="${x}" y="${y - h}" width="${w}" height="${h}" fill="${c[0]}"/><rect x="${x + w * .66}" y="${y - h}" width="${w * .34}" height="${h}" fill="${c[1]}" opacity=".7"/><rect x="${x - 2}" y="${y - h - 5}" width="${w + 4}" height="7" fill="${c[0]}"/>`;
  // Flat roofs with a low wall, pots and wooden balconies, as in the old towns of the coast.
  if (r() < 0.55) s += `<rect x="${x + w * 0.2}" y="${y - h - 22}" width="${w * 0.42}" height="20" fill="${c[1]}"/><rect x="${x + w * 0.17}" y="${y - h - 25}" width="${w * 0.48}" height="5" fill="${c[0]}"/>`;
  if (h > 66) s += `<path d="M${x + w * 0.3},${y - h * 0.5}h${w * 0.4}v14h${-w * 0.4}Z" fill="#8A5F48"/><path d="M${x + w * 0.27},${y - h * 0.5 + 14}h${w * 0.46}v4h${-w * 0.46}Z" fill="#6B4636"/>`;
  for (let i = 0; i < Math.floor(w / 24); i++) for (let j = 0; j < Math.floor(h / 34); j++) { const xx = x + 9 + i * 24, yy = y - h + 14 + j * 32; s += `<path d="M${f1(xx)},${f1(yy + 16)}v-9q5,-8 10,0v9Z" fill="${r.pick(c[2])}"/>`; }
  return s;
}
function xeebta() {
  const r = rng(202);
  const sky = svg(W, H, `<rect width="${W}" height="${H}" fill="url(#s)"/><circle cx="1500" cy="205" r="330" fill="url(#sun)"/><circle cx="1500" cy="205" r="52" fill="#FFFBEA" opacity=".95"/>` + [[200, 120, 600, .7], [900, 70, 700, .6], [1900, 130, 640, .7], [2400, 230, 500, .7], [500, 270, 700, .6], [1250, 320, 800, .7]].map(([x, y, w, o]) => cloud(r, x, y + 10, w, '#B9C9D6', o * .6) + cloud(r, x, y, w, '#FFFDF6', o)).join(''),
    lin('s', [[0, '#9FC3CE'], [.3, '#C9DEDD'], [.52, '#F4EDDF']]) + rad('sun', [[0, '#FFF9E2', 1], [.3, '#FFF0CC', .55], [1, '#FFF0CC', 0]]));
  let cliffs = ''; for (const [x, w, h] of [[-120, 760, 150], [500, 480, 95], [1650, 560, 110], [2060, 700, 175]]) cliffs += mesa(r, x, 425, w, h, ['#B9C6CE', '#9DB0BE', '#D8DAD6']);
  cliffs = svg(W, H, wrap(cliffs) + `<rect y="340" width="${W}" height="100" fill="url(#m)"/>`, lin('m', [[0, '#F4EFE3', 0], [1, '#F4EFE3', .9]]));
  let town = `<path d="M560,440C640,404 760,398 900,402C1120,396 1300,404 1420,440Z" fill="#E7CFAE"/>`;
  let x = 650; while (x < 1330) { const w = r.range(44, 92), h = r.range(40, 92); town += house(r, f1(x) * 1, 420 + r.range(-6, 8), w, h, [r.pick(['#FBF3E2', '#F3E2C8', '#F7EADB', '#EBD6C0']), '#C9B6AE', ['#4E8C94', '#7C5A4C', '#3E7480']]); x += w + r.range(-8, 22); }
  town += '<path d="M986,412v-128q14,-16 28,0v128Z" fill="#FFF9EC"/><path d="M1004,412v-133q6,0 10,5v128Z" fill="#C9B6AE" opacity=".7"/><path d="M982,318h36v7h-36ZM984,284q16,-34 32,0Z" fill="#E9D8BE"/>';
  town = svg(W, H, wrap(town, 'gouache'));
  const sea1 = svg(W, H, wrap(water(r, 432, 'url(#w)', ['#D9EDE7', '#8DC3C4', '#F9F1DC'], 1.5, 150, '#F4F6EC')), lin('w', [[0, '#B9DBD8'], [.4, '#7FBDC0'], [1, '#4F9BA6']]));
  const sea2 = svg(W, H, wrap(water(r, 505, 'url(#w)', ['#BFE3DC', '#3F8E9B', '#8ACBC9'], 7, 170, '#E6F5EE')), lin('w', [[0, '#6DB6BA'], [.5, '#3E909E'], [1, '#2B7486']]));
  const sea3 = svg(W, H, wrap(water(r, 604, 'url(#w)', ['#9AD4CF', '#1F6676', '#5FB0B5'], 12, 190, '#F1FBF6')), lin('w', [[0, '#3D93A0'], [.5, '#256F80'], [1, '#174F61']]));
  const q = rng(8); let rk = ''; for (const [a, b, s] of [[90, 250, 150], [210, 255, 190], [320, 250, 130]]) rk += rocks(q, a, b, s, ['#5F6C78', '#3C4957']);
  rk += `<path d="M22,248C30,230 60,226 96,236C140,226 170,232 200,238C240,228 280,230 310,238C340,228 384,230 396,246C390,258 370,258 350,256H60C40,258 26,258 22,248Z" fill="#F4FBF7" opacity=".85" filter="url(#b2)"/>`;
  const more = xeebtaMore(dhowHull());
  return { story: more.story, layers: [['sky', 0, sky, .5], ['cliffs', .1, cliffs], ['town', .2, town], ['sea1', .32, sea1], ['sea2', .6, sea2], ['sea3', 1.1, sea3]], props: { ...more.props, dhow_hull: dhowHull(), dhow_sail: dhowSail(), sea_rock: svg(420, 262, wrap(rk, 'gouache')), gull: gull(), foam: svg(260, 60, `<g filter="url(#b2)" fill="#F7FDFA">${Array.from({ length: 34 }, () => `<ellipse cx="${f1(q.range(20, 240))}" cy="${f1(q.range(24, 44))}" rx="${f1(q.range(6, 20))}" ry="${f1(q.range(3, 8))}" opacity="${f1(q.range(.5, 1))}"/>`).join('')}</g>`) } };
}
function dhowHull() {
  let s = '<path d="M30,60C70,96 150,104 260,102C390,100 470,84 560,20C566,16 574,22 570,32C540,120 470,172 380,178H170C96,174 48,128 30,60Z" fill="#8B5637"/>';
  s += '<path d="M44,98C70,146 116,172 170,178H380C470,172 530,126 562,54C520,112 450,138 370,142H180C116,140 72,124 44,98Z" fill="#5F3727"/>';
  s += '<path d="M30,60C70,96 150,104 260,102C390,100 470,84 560,20" stroke="#F2E3C2" stroke-width="9" fill="none"/><path d="M36,78C80,114 160,122 262,120C390,118 474,100 554,46" stroke="#1F6F78" stroke-width="9" fill="none"/>';
  for (let i = 0; i < 9; i++) s += `<path d="M${96 + i * 48},122q3,26 ${i < 5 ? 6 : -4},50" stroke="#48281c" stroke-width="2.5" fill="none" opacity=".6"/>`;
  s += '<path d="M60,132C110,156 180,158 260,158C360,158 440,154 516,116" stroke="#48281c" stroke-width="2.5" fill="none" opacity=".6"/>';
  s += '<path d="M470,96l9,-9l9,9l-9,9ZM496,82l9,-9l9,9l-9,9ZM522,64l9,-9l9,9l-9,9Z" fill="#F0B541"/>';
  return svg(600, 190, wrap(s, 'gouache'));
}
function dhowSail() {
  let s = '<path d="M222,470L236,30L246,30L246,470Z" fill="#7A4D33"/>';
  s += '<path d="M60,392C120,240 260,90 420,14C452,130 440,270 398,392C300,418 170,420 60,392Z" fill="#FBF0D9"/><path d="M260,408C360,300 410,150 420,14C452,130 440,270 398,392C352,404 306,408 260,408Z" fill="#E0C39C" opacity=".75"/>';
  s += '<path d="M150,410C214,280 316,130 420,14M96,402C160,270 280,120 420,14M330,404C390,290 424,150 420,14" stroke="#C9A67C" stroke-width="3" fill="none" opacity=".7"/>';
  s += '<path d="M74,366C180,392 300,390 405,364" stroke="#DE5239" stroke-width="13" fill="none"/><path d="M84,344C186,368 304,366 410,342" stroke="#1F6F78" stroke-width="5" fill="none"/>';
  s += '<path d="M50,402C130,230 270,76 432,4" stroke="#5F3727" stroke-width="10" fill="none" stroke-linecap="round"/>';
  s += '<path d="M240,34L540,470M240,34L30,470" stroke="#6b4a38" stroke-width="2.4" opacity=".8"/>';
  return svg(560, 480, wrap(s, 'soft'));
}
const gull = () => svg(110, 50, wrap('<path d="M4,18C22,4 40,10 54,28C66,8 86,2 106,12C88,14 74,24 62,38C56,43 50,43 46,38C36,24 22,18 4,18Z" fill="#FFFDF7"/><path d="M4,18C10,13 16,11 22,11L26,18C18,17 11,17 4,18ZM106,12C99,8 92,7 86,8L83,16C90,13 98,12 106,12Z" fill="#53606B"/>', 'soft'));

/* =============== JIDKA XIDDIGAHA: night caravan =============== */
function jidka() {
  const r = rng(909);
  let st = ''; for (let i = 0; i < 1100; i++) { const x = r.range(0, W), y = Math.pow(r(), 1.3) * 470; const q = Math.pow(r(), 5) * 2.1 + .5; st += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(q)}" fill="${r.pick(['#fff', '#FFE9C4', '#CFE6FF', '#fff'])}" opacity="${f1(r.range(.35, 1))}"/>`; }
  let way = ''; const wy = (x) => 330 - x * .16 + 40 * Math.sin(x / 400);
  for (let i = 0; i < 80; i++) { const x = i * 33; way += `<ellipse cx="${x}" cy="${f1(wy(x) + r.range(-22, 22))}" rx="${f1(r.range(50, 130))}" ry="${f1(r.range(22, 56))}" fill="${r.pick(['#5F6FB0', '#8C74B8', '#4F8FA8', '#B98BB0'])}" opacity=".3"/>`; }
  let core = ''; for (let i = 0; i < 60; i++) { const x = i * 44; core += `<ellipse cx="${x}" cy="${f1(wy(x) + r.range(-9, 9))}" rx="${f1(r.range(30, 70))}" ry="${f1(r.range(7, 19))}" fill="#FCE6D2" opacity=".36"/>`; }
  let rift = ''; for (let i = 0; i < 46; i++) { const x = i * 58; rift += `<ellipse cx="${x}" cy="${f1(wy(x) + 10 + r.range(-8, 8))}" rx="${f1(r.range(24, 60))}" ry="${f1(r.range(3, 9))}" fill="#1B2350" opacity=".55"/>`; }
  let dust = ''; for (let i = 0; i < 2400; i++) { const x = r.range(0, W); const o = (r() + r() + r() - 1.5) * 90; dust += `<circle cx="${f1(x)}" cy="${f1(wy(x) + o)}" r="${f1(r.range(.4, 1.2))}" fill="#FFF3DC" opacity="${f1(r.range(.3, .9))}"/>`; }
  const sky = svg(W, H, `<rect width="${W}" height="${H}" fill="url(#s)"/><g filter="url(#b50)">${way}</g><g filter="url(#b20)">${core}</g><g filter="url(#b6)">${rift}</g>${dust}${st}`, lin('s', [[0, '#10163D'], [.35, '#1E2B63'], [.55, '#36508A'], [.68, '#6E86A8']]));
  let far = ''; for (const [x, w, h] of [[-60, 620, 120], [440, 720, 170], [1240, 520, 100], [1660, 860, 190], [2400, 400, 120]]) far += mesa(r, x, 470, w, h, ['#33477C', '#263868', '#4C6293']);
  far = svg(W, H, wrap(far) + `<rect y="390" width="${W}" height="90" fill="url(#m)"/>`, lin('m', [[0, '#6E86A8', 0], [1, '#6E86A8', .6]]));
  const dp = ridge(r, W, 462, 22, 50); let dunes = land(dp, H, 'url(#d)');
  for (let i = 0; i < 16; i++) { const x = r.range(0, W); dunes += acacia(r, x, yAt(dp, x) + 6, r.range(26, 50), { trunk: '#1F2B54', dark: '#22315E', mid: '#2B3D6C', light: '#3F5583' }); }
  dunes = svg(W, H, wrap(dunes), lin('d', [[0, '#3E568A'], [.5, '#2C3F70']]));
  const pp = ridge(r, W, 508, 11, 60); let plain = land(pp, H, 'url(#d)');
  for (const x of [200, 560, 900, 1330, 1700, 2060, 2420]) plain += acacia(r, x + r.range(-60, 60), r.range(518, 534), r.range(90, 150), { trunk: '#161F42', dark: '#18244C', mid: '#213160', light: '#38507F' });
  for (const [x, h] of [[760, 70], [1870, 84]]) plain += mound(x, 530, h, ['#2A3767', '#1B2650']);
  plain = svg(W, H, wrap(plain), lin('d', [[0, '#34497A'], [1, '#1D2A55']]));
  const gp = ridge(r, W, 572, 8, 80); let ground = land(gp, H, 'url(#d)');
  ground += `<path d="${curve([[-40, 640], [500, 626], [1100, 648], [1700, 624], [2600, 640]])}L2600,676${curve([[2600, 676], [1700, 664], [1100, 690], [500, 668], [-40, 684]]).replace('M', 'L')}Z" fill="#7C7FA6" opacity=".6" filter="url(#b6)"/>`;
  ground += speckle(r, 380, 0, W, 585, 718, ['#1B2550', '#8A93BE', '#5A6699']);
  for (let i = 0; i < 70; i++) ground += tuft(r, r.range(0, W), r.range(582, 616), r.range(12, 26), ['#1D2B54', '#2B3F6E', '#4C6590'], 7);
  for (const [x, y, s] of [[820, 610, 44], [1560, 604, 36], [2240, 612, 50]]) ground += rocks(r, x, y, s, ['#5A6699', '#2A3767']);
  ground = svg(W, H, wrap(ground), lin('d', [[0, '#4B5C8E'], [.4, '#3E4A7C'], [1, '#232D58']]));
  const q = rng(12); const fg = svg(420, 260, wrap(aloe(q, 210, 262, 200, '#18244A', '#101A3A', '#4A3F70') + [40, 90, 150, 280, 330, 380].map((x) => tuft(q, x, 262, q.range(80, 150), ['#0F1838', '#152147', '#1C2A55'], 11)).join(''), 'gouache'));
  const moon = svg(240, 240, '<circle cx="120" cy="120" r="118" fill="url(#h)"/><path d="M134,62A58,58 0 1 0 176,146A48,48 0 1 1 134,62Z" fill="#FFF4D8"/><path d="M96,92A58,58 0 0 0 100,166A62,62 0 0 1 96,92Z" fill="#F0D6A8" opacity=".7"/>', rad('h', [[0, '#FFF0CC', .5], [.5, '#CFE0FF', .16], [1, '#CFE0FF', 0]]));
  const lantern = svg(70, 100, wrap('<path d="M22,30C22,8 48,8 48,30" stroke="#3b2a2a" stroke-width="4" fill="none"/><path d="M20,30h30l5,10h-40Z" fill="#7A4D33"/><path d="M17,40h36v40h-36Z" fill="#FFD27A"/><path d="M35,72q-11,-9 0,-26q11,17 0,26Z" fill="#FFF6D8"/><path d="M17,40v40M35,40v6M53,40v40M14,80h42l3,9h-48Z" stroke="#5F3727" stroke-width="4" fill="#7A4D33"/>', 'soft'));
  const { cairn, drill, step } = moreProps({ acacia, rocks, tuft, aqal }); const more = jidkaMore(aqal(true));
  return { story: more.story, layers: [['sky', 0, sky, 1], ['far', .12, far], ['dunes', .3, dunes], ['plain', .55, plain], ['ground', 1, ground]], props: { ...more.props, cairn, drill, step, hearth: hearth(), mat: play().mat, tent: aqal(true), fg_night: fg, moon, lantern } };
}

/* Small effects and icons shared by all lands */
function shared() {
  const icon = (inner) => svg(100, 100, inner);
  return {
    dot: svg(32, 32, '<circle cx="16" cy="16" r="16" fill="url(#g)"/>', rad('g', [[0, '#fff'], [.4, '#fff', .6], [1, '#fff', 0]])),
    glow: svg(256, 256, '<circle cx="128" cy="128" r="128" fill="url(#g)"/>', rad('g', [[0, '#fff', .9], [.3, '#fff', .45], [.65, '#fff', .12], [1, '#fff', 0]])),
    ray: svg(200, 600, '<path d="M70,0H130L190,600H10Z" fill="url(#g)" filter="url(#b20)"/>', lin('g', [[0, '#fff', .8], [1, '#fff', 0]])),
    fog: svg(700, 220, `<g filter="url(#b20)">${(() => { const r = rng(5); return Array.from({ length: 16 }, () => `<ellipse cx="${f1(r.range(130, 570))}" cy="${f1(r.range(90, 140))}" rx="${f1(r.range(60, 120))}" ry="${f1(r.range(16, 40))}" fill="#fff" opacity=".45"/>`).join(''); })()}</g>`),
    flame: svg(60, 100, '<path d="M30,98C6,96 2,72 14,52C18,60 22,60 22,52C20,34 28,18 36,4C36,24 56,44 56,68C56,88 46,98 30,98Z" fill="#F2762E"/><path d="M30,97C14,95 13,78 22,64C24,70 28,70 28,62C29,52 34,44 36,38C38,54 48,62 47,76C46,90 40,97 30,97Z" fill="#FFC94D"/><path d="M31,96C22,94 22,84 30,72C38,82 42,92 31,96Z" fill="#FFF3C4"/>'),
    star: svg(80, 80, '<circle cx="40" cy="40" r="38" fill="url(#g)"/><path d="M40,8C42,32 48,38 72,40C48,42 42,48 40,72C38,48 32,42 8,40C32,38 38,32 40,8Z" fill="#FFF8E4"/>', rad('g', [[0, '#FFEFC2', .7], [1, '#FFEFC2', 0]])),
    ring: svg(120, 120, '<circle cx="60" cy="60" r="50" fill="none" stroke="#fff" stroke-width="7"/>'),
    shadow: svg(200, 50, '<ellipse cx="100" cy="25" rx="96" ry="21" fill="#3A1F33" filter="url(#b2)"/>'),
    bead_btn: svg(140, 140, wrap('<circle cx="70" cy="74" r="62" fill="#7A3A12"/><circle cx="70" cy="68" r="62" fill="#E8851C"/><path d="M12,84A62,62 0 0 0 128,84A64,56 0 0 1 12,84Z" fill="#A9500F" opacity=".6"/><ellipse cx="50" cy="38" rx="24" ry="12" fill="#FFE2A0" opacity=".85" transform="rotate(-24 50 38)"/>', 'soft') + '<circle cx="70" cy="70" r="46" fill="#FFF3DB"/>'),
    ico_reerka: icon('<path d="M14,78C12,44 30,22 50,22C70,22 88,44 86,78Z" fill="#B27A48"/><path d="M15,62Q50,50 85,62M20,46Q50,34 80,46" stroke="#8C2F2A" stroke-width="6" fill="none"/><path d="M38,78C38,60 44,54 50,54C56,54 62,60 62,78Z" fill="#3A2022"/>'),
    ico_xeebta: icon('<path d="M18,60C40,20 60,10 74,8C80,28 78,46 72,60Z" fill="#DE5239"/><path d="M48,14V68" stroke="#5F3727" stroke-width="5"/><path d="M12,66H88C82,82 72,86 62,86H32C22,86 14,78 12,66Z" fill="#1F6F78"/>'),
    ico_jidka: icon('<path d="M50,8C54,40 60,46 92,50C60,54 54,60 50,92C46,60 40,54 8,50C40,46 46,40 50,8Z" fill="#2F4A8C"/><circle cx="80" cy="20" r="7" fill="#E8851C"/><circle cx="20" cy="80" r="5" fill="#E8851C"/>'),
    ico_ear: icon('<path d="M30,44C26,20 44,8 58,10C78,12 86,32 78,48C72,60 64,62 62,74C60,88 46,94 36,84" stroke="#7A2E5D" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M44,42C42,30 50,24 58,26C68,28 68,42 60,46C54,50 52,54 54,60" stroke="#7A2E5D" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M18,36Q12,48 18,60" stroke="#E8851C" stroke-width="7" fill="none" stroke-linecap="round"/>'),
    ico_play: icon('<path d="M32,18C30,14 34,10 39,13L84,44C88,47 88,53 84,56L39,87C34,90 30,86 32,82Z" fill="#7A2E5D"/>'),
    ico_again: icon('<path d="M78,34A34,34 0 1 0 84,56" stroke="#7A2E5D" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M86,14L84,42L58,34Z" fill="#7A2E5D"/>'),
    ico_family: icon('<circle cx="32" cy="28" r="14" fill="#7A2E5D"/><path d="M8,86C8,58 18,46 32,46C46,46 56,58 56,86Z" fill="#7A2E5D"/><circle cx="70" cy="44" r="11" fill="#E8851C"/><path d="M52,86C52,66 60,58 70,58C81,58 90,66 90,86Z" fill="#E8851C"/>'),
    ico_mic: icon('<rect x="36" y="8" width="28" height="50" rx="14" fill="#7A2E5D"/><path d="M22,44C22,82 78,82 78,44M50,74V92M34,92H66" stroke="#7A2E5D" stroke-width="8" fill="none" stroke-linecap="round"/>'),
    ico_goat: icon('<path d="M40,24C32,8 20,4 10,8C22,12 28,22 32,32ZM52,20C50,6 40,-2 30,0C40,8 42,16 44,26Z" fill="#8a7768"/><path d="M34,34C36,18 58,14 70,26C82,36 96,48 94,60C92,72 78,74 66,70C46,66 32,52 34,34Z" fill="#F7F0E4" stroke="#7A2E5D" stroke-width="5"/><path d="M38,38C26,32 12,36 6,46C18,54 32,52 42,46Z" fill="#c98672" stroke="#7A2E5D" stroke-width="5" stroke-linejoin="round"/><circle cx="62" cy="38" r="5.5" fill="#3A1F33"/><path d="M80,60q6,1 9,-3M52,68C50,78 52,86 58,94C64,86 66,78 64,71Z" stroke="#7A2E5D" stroke-width="4" fill="#F7F0E4"/>'),
    ...moreIcons, ...landIcons,
    ico_novoice: icon('<path d="M10,38H26L46,20V80L26,62H10Z" fill="#7A2E5D"/><path d="M62,38l26,26M88,38l-26,26" stroke="#DE5239" stroke-width="9" stroke-linecap="round"/>'),
    bead: svg(56, 56, wrap('<circle cx="28" cy="29" r="23" fill="#A9500F"/><circle cx="28" cy="27" r="23" fill="#E8851C"/><path d="M6,33A23,23 0 0 0 50,33A26,21 0 0 1 6,33Z" fill="#A9500F" opacity=".6"/><ellipse cx="20" cy="17" rx="8" ry="5" fill="#FFE2A0" transform="rotate(-24 20 17)"/>', 'soft')),
    bead_white: svg(56, 56, wrap('<circle cx="28" cy="29" r="23" fill="#8C8078"/><circle cx="28" cy="27" r="23" fill="#F2EDE8"/><path d="M6,33A23,23 0 0 0 50,33A26,21 0 0 1 6,33Z" fill="#8C8078" opacity=".6"/><ellipse cx="20" cy="17" rx="8" ry="5" fill="#FFFFFF" transform="rotate(-24 20 17)"/>', 'soft')),
    bead_empty: svg(56, 56, '<circle cx="28" cy="28" r="21" fill="#3A1F33" fill-opacity=".4" stroke="#FFF3DB" stroke-width="4"/>'),
    ico_sound: icon('<path d="M14,38H32L54,18V82L32,62H14Z" fill="#7A2E5D"/><path d="M64,36Q74,50 64,64M74,24Q92,50 74,76" stroke="#7A2E5D" stroke-width="7" fill="none" stroke-linecap="round"/>'),
  };
}
export const scenes = { reerka: reerka(), ceelka: ceelka(), suuqa: suuqa(), xeebta: xeebta(), jidka: jidka() };
export const common = shared();
