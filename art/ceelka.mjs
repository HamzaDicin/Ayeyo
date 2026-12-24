// CEELKA, the well: bright midday, heat haze, white-gold stone and deep cool water.
import { rng, curve, ridge, yAt, land, lin, rad, svg } from './lib.mjs';
import { W, H, wrap, mesa, acacia, tuft, rocks, cloud, speckle, xero } from './scenes.mjs';
import { at, cardMaker, still } from './reerka-more.mjs';
const P = (d, c, x = '') => `<path d="${d}" fill="${c}" ${x}/>`;
const L = (d, c, w, x = '') => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
const E = (x, y, rx, ry, f, t = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${t}/>`;
const f1 = (v) => (+v).toFixed(1);
export const g = (w, h, s) => svg(w, h, wrap(s, 'gouache'));
const soft = (w, h, s) => svg(w, h, wrap(s, 'soft'));
const S = { l: '#FBF0D4', m: '#E9D3A2', d: '#C3A06B', dd: '#8F6F47' }; const WATER = '#1F6F9C', DEEP = '#134A70', FOAM = '#8FD3E3';

/* ---- Things ---- */
/** A leather bucket (wadaan) with a wooden hoop. */
const pail = (full) => E(60, 122, 40, 6, '#3A1F33', 'opacity=".22"') + L('M18,42C20,-6 100,-6 102,42', '#5b3a2a', 6) + P('M14,42H106C106,72 98,98 88,114C72,124 48,124 32,114C22,98 14,72 14,42Z', '#A9683A') + P('M14,42H36C34,74 42,102 54,120C46,120 38,118 32,114C22,98 14,72 14,42Z', '#7B4526', 'opacity=".6"') + L('M22,72C44,82 78,82 99,72M30,98C48,106 74,106 91,98', '#5b3320', 4) + L('M84,56C82,76 78,92 72,104', '#D39A62', 5, 'opacity=".8"') + E(60, 42, 48, 13, '#7B4526') + E(60, 42, 40, 9, full ? WATER : '#3a2118') + (full ? E(52, 40, 22, 3.6, FOAM, 'opacity=".9"') : '');
export const frog = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})">` + E(-22, 10, 14, 9, '#4E8550') + E(22, 10, 14, 9, '#4E8550') + P('M-30,8C-34,-18 -16,-28 0,-28C16,-28 34,-18 30,8C22,18 -22,18 -30,8Z', '#6FA83F') + E(0, 6, 19, 9, '#D7E59A') + E(-15, -28, 10, 10, '#6FA83F') + E(15, -28, 10, 10, '#6FA83F') + E(-15, -29, 6.4, 7, '#fff') + E(15, -29, 6.4, 7, '#fff') + E(-14, -28, 3.6, 4.4, '#2A1715') + E(14, -28, 3.6, 4.4, '#2A1715') + L('M-15,-8Q0,4 15,-8', '#2F5A2F', 3.2) + '</g>';
/** The stone ring of the well. The back half stands behind the bucket, the front half before it. */
function well() {
  const r = rng(61); let front = P('M10,54C10,86 24,152 40,166C100,184 220,184 280,166C296,152 310,86 310,54C290,84 30,84 10,54Z', S.m);
  for (let row = 0; row < 4; row++) for (let i = 0; i < 9; i++) {
    const u = (i + (row % 2) * 0.5) / 8.6; if (u > 1) continue; const x = 18 + u * 284 - row * (u - 0.5) * 12, y = 68 + row * 25 + 12 * Math.sin(u * Math.PI); const w = 31, h = 21;
    front += P(`M${f1(x - w / 2)},${f1(y + 3)}q2,-${h / 2} ${w / 2},-${h / 2}q${w / 2},1 ${w / 2},${h / 2}q0,${h / 2} -${w / 2},${h / 2}q-${w / 2},0 -${w / 2},-${h / 2}Z`, r.pick([S.l, S.m, '#F3E0B4', '#DCC08A'])) + L(`M${f1(x - w / 2 + 2)},${f1(y + h / 2)}q${w / 2},6 ${w - 4},0`, S.d, 2.4, 'opacity=".8"');
  }
  front += P('M10,54C12,82 24,150 40,166C56,170 74,174 92,176C62,150 48,110 46,76C30,70 16,64 10,54Z', S.dd, 'opacity=".28"') + P('M8,50C30,86 290,86 312,50L312,62C290,98 30,98 8,62Z', S.l) + L('M12,62C40,94 280,94 308,62', S.d, 3);
  const back = E(160, 52, 152, 34, S.l) + E(160, 54, 130, 25, S.dd) + E(160, 58, 122, 21, DEEP) + E(150, 64, 82, 11, WATER) + E(136, 63, 34, 4, FOAM, 'opacity=".8"') + L('M12,46C40,16 280,16 308,46', '#fff', 3, 'opacity=".7"');
  // Three poles tied together, with a wheel for the rope.
  let frame = L('M60,372L172,34', '#6B4A3C', 15) + L('M284,372L168,34', '#7C5847', 15) + L('M176,316L170,34', '#5b3d31', 12) + L('M66,352L166,54M278,352L176,54', '#A98268', 4, 'opacity=".8"') + L('M106,250H242', '#7C5847', 10) + L('M152,42l36,-12M152,30l36,16M154,52l32,-2', '#D9C07A', 6) + `<circle cx="170" cy="84" r="27" fill="#8A5F48"/><circle cx="170" cy="84" r="17" fill="#C98B4E"/><circle cx="170" cy="84" r="5" fill="#4a322c"/>` + L('M170,40V60', '#4a322c', 7);
  return { well_back: g(320, 92, back), well: g(320, 186, front), well_frame: g(340, 384, frame) };
}
/** A long trough cut from a tree, as herders use. */
const trough = E(190, 104, 182, 10, '#3A1F33', 'opacity=".22"') + P('M6,34H374C374,72 354,98 330,102H50C26,98 6,72 6,34Z', '#8A5F48') + P('M6,34H374L372,50H8Z', '#A57A5C') + P('M18,34C40,24 340,24 362,34C340,46 40,46 18,34Z', DEEP) + P('M40,34C70,28 300,28 340,34C300,41 80,41 40,34Z', WATER) + L('M70,33q40,-5 90,-1M200,36q50,4 90,-1', FOAM, 3.4) + L('M40,66q60,8 120,2M200,74q60,6 130,-6M60,86q70,8 140,2', '#6B4433', 3.4, 'opacity=".8"');
export const vessel = (full) => E(48, 124, 34, 5, '#3A1F33', 'opacity=".22"') + P('M22,116C8,96 10,62 26,48L30,34H66L70,48C86,62 88,96 74,116C62,124 34,124 22,116Z', '#B98A4E') + P('M22,116C8,96 10,62 26,48L30,34H38C34,60 32,96 42,121C34,121 26,119 22,116Z', '#7F5A2C', 'opacity=".6"') + [60, 74, 88, 102].map((y, i) => L(`M${15 + i},${y}Q48,${y + 12} ${81 - i},${y}`, i % 2 ? '#8C2F2A' : '#F0DDAF', 4)).join('') + (full ? E(48, 34, 20, 7, '#7F5A2C') + E(48, 34, 15, 4.6, WATER) + E(44, 33, 8, 1.8, FOAM) : P('M28,34C28,18 36,12 48,12C60,12 68,18 68,34Z', '#8A5F33') + L('M30,28Q48,34 66,28', '#F0DDAF', 3)) + L('M14,70C-2,44 10,20 30,26M82,70C98,44 86,20 66,26', '#5b3a2a', 3.4);
const cup = (full) => E(36, 74, 24, 4, '#3A1F33', 'opacity=".22"') + P('M6,16H66L56,68C48,74 24,74 16,68Z', '#C4563A') + P('M6,16H22L30,72C24,72 20,70 16,68Z', '#8E3727', 'opacity=".6"') + L('M10,34H62M13,48H59', '#F6E6C6', 4) + E(36, 16, 30, 8, '#8E3727') + E(36, 16, 24, 5.4, full ? WATER : '#4b1f18') + (full ? E(31, 15, 12, 2.2, FOAM) : '');
const stone = (a = '#CDB994', b = '#97815E') => P('M8,40C4,24 18,8 38,8C58,8 74,22 72,38C70,50 54,54 38,54C22,54 10,50 8,40Z', a) + P('M8,40C10,50 22,54 38,54C54,54 70,50 72,38C60,46 28,48 8,40Z', b, 'opacity=".7"') + E(30, 20, 13, 5, '#F5E9CC', 'opacity=".9" transform="rotate(-12 30 20)"');
const shell = P('M10,44C8,24 24,8 44,8C64,8 80,24 78,44C70,54 18,54 10,44Z', '#B7A27C') + P('M10,44C18,54 70,54 78,44C62,50 28,50 10,44Z', '#857152') + L('M30,16L38,28L52,28L60,16M38,28L30,44M52,28L58,44M38,28H52', '#8F7B58', 3);
const mouse = L('M10,40C-6,36 0,18 12,22', '#A8877A', 4) + P('M12,44C10,24 30,14 48,20C62,20 74,32 78,40C76,48 60,50 40,50C24,52 14,50 12,44Z', '#9C8C86') + E(46, 16, 10, 10, '#9C8C86') + E(46, 16, 5.6, 5.6, '#E3AFA0') + E(60, 32, 3.2, 3.6, '#2A1715') + E(78, 40, 3, 2.6, '#C4563A') + L('M68,42l12,4M68,44l10,8', '#6d5f5b', 1.6);
const birdBath = P('M20,44C18,26 34,16 50,22C54,10 72,8 78,20L92,24L80,30C78,46 62,56 44,54C32,54 22,52 20,44Z', '#3E8FB0') + P('M24,46C30,34 48,32 60,40C52,52 32,54 24,46Z', '#F0803F') + P('M20,40L4,30L22,30Z', '#2C6C88') + E(72, 20, 3, 3.4, '#1d1210') + [[10, 14], [24, 6], [40, 4], [96, 44], [104, 34]].map(([x, y]) => E(x, y, 3.6, 4.6, FOAM)).join('');

export function campExtras() {
  // What the family brings home from the well and from the market.
  const jars = E(110, 128, 98, 8, '#3A1F33', 'opacity=".22"') + at(g(96, 132, vessel(false)), 6, 0, 1) + at(g(96, 132, vessel(true)), 110, 0, 1) + at(g(76, 82, cup(true)), 74, 62, 0.85);
  let aw = L('M20,250L34,30M280,250L266,30', '#6b452b', 10) + L('M34,34H266', '#6b452b', 8);
  for (let i = 0; i < 6; i++) aw += P(`M${f1(22 + i * 42.7)},22H${f1(64.7 + i * 42.7)}L${f1(68 + i * 41)},84q-20,16 -41,0Z`, ['#D9456B', '#FBF0D4', '#34508F', '#FBF0D4', '#F2A33C', '#FBF0D4'][i]);
  aw += L('M22,24H278', '#8C2F2A', 6);
  return { jars: g(220, 140, jars), awning: g(300, 256, aw) };
}

/* ---- The story ---- */
function cards() {
  const card = cardMaker(tuft, ['#A9B26A', '#C7C684', '#8E9C58']); const day = [[0, '#7FC4DC'], [.5, '#D6ECE6'], [.72, '#FFF1CF']];
  const w = well(); const theWell = (x, y, k) => at(w.well_frame, x - 170 * k, y - 408 * k, k) + at(w.well_back, x - 160 * k, y - 176 * k, k) + at(w.well, x - 160 * k, y - 184 * k, k);
  const p = (full) => g(120, 130, pail(full)); const dry = Array.from({ length: 7 }, (_, i) => L(`M${40 + i * 44},${212 + (i % 3) * 14}l16,-6l8,8l14,-4`, '#B98A58', 2.4, 'opacity=".8"')).join('');
  const fell = (extra) => card(day, '#E4D9A6', '#E8CB94', () => at(w.well_frame, 214 - 170 * .52, 232 - 408 * .52, .52) + at(w.well_back, 214 - 160 * .52, 232 - 176 * .52, .52) + L('M216,82C206,96 232,104 222,122', '#7c5847', 4) + `<g transform="rotate(38 214 146)">${at(p(true), 184, 112, .5)}</g>` + at(w.well, 214 - 160 * .52, 232 - 184 * .52, .52) + [[-52, -26], [-40, -48], [-20, -62], [22, -58], [36, -36], [48, -18]].map(([dx, dy]) => P(`M${222 + dx},${156 + dy}q-7,10 0,14q7,-4 0,-14Z`, '#3FA3C4')).join('') + still('nirig', 78, 242, 0.55, { eyes: 'wide', mouth: 'o', turn: { neck: -10, ear: 28 } }) + extra, 25);
  return {
    // The camel is very thirsty: dry cracked ground, a hot sun, a hanging tongue.
    story_thirsty: card(day, '#E9DDAE', '#E9C88E', () => dry + still('geel', 180, 240, 0.54, { joined: true, eyes: 'closed', turn: { neck: 26, head: 8 } }) + E(64, 236, 34, 8, '#8E6E4A') + E(64, 234, 27, 5, '#C9A871'), 21, E(70, 56, 46, 46, '#FFE9A8', 'opacity=".7"') + E(70, 56, 28, 28, '#FFF8DC')),
    story_pull: card(day, '#E4D9A6', '#E8CB94', () => theWell(248, 232, 0.52) + L('M252,66L136,150', '#7c5847', 4) + still('nirig', 84, 240, 0.55, { joined: true, eyes: 'think', mouth: 'open', turn: { neck: -8, legNF: -24, legFF: -18, legNB: -14, legFB: -16 } }), 23),
    story_fell: fell(''), story_fell_found: fell(frog(318, 226, 0.6) + at(p(false), 298, 176, 0.32)),
    story_drink: card(day, '#E4D9A6', '#E8CB94', () => still('child', 190, 208, 0.52, { eyes: 'happy', mouth: 'open', turn: { armN: 130, armF: -130 } }) + still('geel', 66, 226, 0.4, { joined: true, eyes: 'happy', turn: { neck: 40, head: 16 } }) + at(g(380, 118, trough), 104, 186, 0.44) + still('nirig', 302, 240, 0.48, { joined: true, eyes: 'happy', mouth: 'open', flip: true, turn: { neck: 26, head: 4 } }), 27),
    // Does not belong: the rain comes instead.
    story_rain: card([[0, '#65708C'], [.5, '#97A5B4'], [.75, '#C9C7BE']], '#A3AE96', '#B99A74', () => [[70, 46], [150, 34], [240, 44], [310, 36]].map(([x, y]) => E(x, y, 56, 24, '#5E6880')).join('') + Array.from({ length: 34 }, (_, i) => L(`M${14 + ((i * 53) % 336)},${70 + ((i * 37) % 120)}l-5,18`, '#D9ECFF', 3, 'opacity=".8"')).join('') + still('goat_white', 116, 236, 0.66, { eyes: 'closed' }) + still('sheep_blackhead', 248, 238, 0.66, { eyes: 'closed', flip: true }), 29),
  };
}

export function ceelka() {
  const r = rng(83); const green = { trunk: '#7A5F4C', dark: '#5B7D4B', mid: '#83A05B', light: '#C3CB7E' };
  const sky = svg(W, H, `<rect width="${W}" height="${H}" fill="url(#s)"/><circle cx="1500" cy="90" r="420" fill="url(#sun)"/>` + [[260, 150, 380, .8], [860, 90, 300, .7], [2120, 150, 420, .8], [1180, 250, 260, .5]].map(([x, y, w, o]) => cloud(r, x, y + 10, w, '#C9DDE0', o * .6) + cloud(r, x, y, w, '#FFFFFF', o)).join(''),
    lin('s', [[0, '#4FA9CE'], [.3, '#93CFDF'], [.52, '#DDF0E4'], [.68, '#FFF0C8']]) + rad('sun', [[0, '#FFFFFF', 1], [.12, '#FFFBE6', .95], [.3, '#FFF3C4', .5], [1, '#FFF3C4', 0]]));
  let far = ''; for (const [x, w, h] of [[-60, 620, 100], [520, 700, 140], [1220, 520, 90], [1660, 760, 150], [2320, 420, 100]]) far += mesa(r, x, 446, w, h, ['#CFC8C0', '#B5AEAE', '#E8E0CC']);
  far = svg(W, H, wrap(far) + `<rect y="380" width="${W}" height="80" fill="url(#m)"/>`, lin('m', [[0, '#FFF1CE', 0], [1, '#FFF1CE', .9]]));
  // Long pale dunes, with the shaded side in lilac.
  const d1 = ridge(r, W, 436, 22, 60); let dunes = land(d1, H, '#EBDCB2');
  for (let i = 0; i < 11; i++) { const x = r.range(-60, W), w = r.range(200, 420), y = yAt(d1, Math.max(0, Math.min(W, x + w / 2))) + r.range(14, 40); dunes += P(`M${f1(x)},${f1(y + 24)}Q${f1(x + w * .45)},${f1(y - 26)} ${f1(x + w)},${f1(y + 24)}Q${f1(x + w * .6)},${f1(y + 6)} ${f1(x + w * .45)},${f1(y - 1)}Q${f1(x + w * .3)},${f1(y + 16)} ${f1(x)},${f1(y + 24)}Z`, r.pick(['#D9C79C', '#CDBB9C', '#F6EBC8']), 'opacity=".85"'); }
  for (let i = 0; i < 9; i++) { const x = r.range(0, W); dunes += acacia(r, x, yAt(d1, x) + 10, r.range(24, 40), { trunk: '#A09484', dark: '#A5B08A', mid: '#B9C197', light: '#D3D5A8' }); }
  dunes = svg(W, H, wrap(dunes));
  const p1 = ridge(r, W, 478, 8, 70); let plain = land(p1, H, 'url(#p)');
  for (let i = 0; i < 90; i++) { const y = r.range(484, 560); plain += E(f1(r.range(0, W)), f1(y), f1((y - 460) * r.range(.5, 1.5)), f1((y - 465) * .06 + 1), r.pick(['#C8BE82', '#F7E9BE', '#D9BF86', '#B9B878']), 'opacity=".6"'); }
  for (const x of [90, 430, 760, 1300, 1640, 2050, 2440]) plain += acacia(r, x + r.range(-50, 50), r.range(486, 508), r.range(66, 112), { trunk: '#8A6E58', dark: '#7D9560', mid: '#9DB06C', light: '#CBD18C' });
  for (const [x, s] of [[600, 40], [1120, 34], [1860, 46], [2260, 36]]) plain += rocks(r, x, 506, s, ['#F0DFB6', '#C6AA7A']);
  plain = svg(W, H, wrap(plain), lin('p', [[0, '#DCD09A'], [.5, '#EBD59E'], [1, '#E0BE82']]));
  const g1 = ridge(r, W, 542, 8, 90); let ground = land(g1, H, 'url(#g)');
  // White stone slabs, worn smooth by hooves, on the way to the water.
  for (let i = 0; i < 46; i++) { const x = r.range(0, W), y = r.range(566, 712), w = r.range(40, 130) * (.5 + (y - 540) / 220); ground += P(`M${f1(x)},${f1(y)}q${f1(w * .2)},${f1(-w * .13)} ${f1(w * .55)},${f1(-w * .11)}q${f1(w * .4)},${f1(w * .02)} ${f1(w * .45)},${f1(w * .1)}q${f1(-w * .2)},${f1(w * .11)} ${f1(-w * .5)},${f1(w * .1)}q${f1(-w * .4)},0 ${f1(-w * .5)},${f1(-w * .09)}Z`, r.pick(['#FFF6DE', '#F8E9C2', '#F1DDB0']), 'opacity=".75"'); }
  ground += speckle(r, 380, 0, W, 560, 718, ['#B8935E', '#FFF6DC', '#9C7848', '#E9CD94']);
  for (let i = 0; i < 40; i++) ground += tuft(r, r.range(0, W), r.range(552, 588), r.range(10, 20), ['#A9A85E', '#C9C27C', '#8E9450'], 7);
  for (const [x, y, s] of [[220, 574, 44], [1580, 580, 50], [2180, 576, 40]]) ground += rocks(r, x, y, s, ['#F6E7C2', '#C4A673']);
  ground = svg(W, H, wrap(ground), lin('g', [[0, '#DCC78A'], [.2, '#EFD6A0'], [.55, '#E8C78C'], [1, '#CBA067']]));
  const fg = (seed) => { const q = rng(seed); return svg(420, 260, wrap(rocks(q, 120, 262, 120, ['#E7D2A2', '#A98B5C']) + [50, 200, 270, 340, 380].map((x) => tuft(q, x, 262, q.range(80, 130), ['#7D7F43', '#9A9A56', '#B9B36E'], 11)).join(''), 'gouache')); };
  // A goat under a borrowed fleece, sure that nobody can tell.
  const q = rng(7); const dressed = soft(200, 185, still('goat_spotted', 96, 176, 1, { eyes: 'happy' }) + Array.from({ length: 24 }, () => E(f1(q.range(44, 136)), f1(q.range(74, 112)), f1(q.range(13, 20)), f1(q.range(11, 17)), q.pick(['#F6ECDD', '#E6D8C4', '#FFFFFF']))).join('') + [[150, 34], [140, 40], [162, 40]].map(([x, y]) => E(x, y, 12, 9, '#F6ECDD')).join(''));
  // Single animals for counting, and the herds they come from.
  const one = Object.fromEntries([['goat', 'goat_white'], ['goat_b', 'goat_spotted'], ['goat_c', 'goat_black'], ['sheep', 'sheep_blackhead']].map(([n, id]) => [n, soft(200, 185, still(id, 96, 176, 1))]));
  const herd = (a, b, c) => E(150, 180, 130, 8, '#3A1F33', 'opacity=".2"') + still(b, 74, 148, .68) + still(c, 222, 144, .68, { flip: true }) + still(a, 150, 152, .7) + still(c, 104, 180, .74) + still(b, 200, 182, .74, { flip: true });
  const wellParts = well(); const tree = svg(900, 470, wrap(acacia(rng(15), 450, 462, 400, green)));
  const many = (one, list) => list.map(([x, y, k]) => at(one, x, y, k)).join('');
  const st = [g(80, 60, stone()), g(80, 60, stone('#E9DBB8', '#B09A72')), g(80, 60, stone('#B9A78A', '#7F6D52'))];
  return {
    layers: [['sky', 0, sky, .5], ['far', .12, far], ['dunes', .3, dunes], ['plain', .55, plain], ['ground', 1, ground]],
    props: {
      ...wellParts, bucket: g(120, 130, pail(false)), bucket_full: g(120, 130, pail(true)), trough: g(380, 118, trough), jar: g(96, 132, vessel(true)), vessel: g(96, 132, vessel(true)), cup: g(76, 82, cup(true)), stone: st[0], stone_b: st[1], stone_c: st[2],
      vessels: g(176, 146, many(g(96, 132, vessel(false)), [[4, 0, .8], [94, 0, .8], [44, 28, .88]])), cups: g(150, 140, many(g(76, 82, cup(false)), [[8, 58, .95], [70, 58, .95], [40, 0, .95]])), stones: g(170, 124, at(st[2], 4, 62, 1) + at(st[0], 84, 64, 1) + at(st[1], 44, 58, 1.05) + at(st[1], 20, 24, 1) + at(st[2], 74, 24, 1) + at(st[0], 46, 0, .9)),
      peg: g(70, 130, L('M36,122L30,16', '#6B4A3C', 14) + L('M34,110L29,24', '#A98268', 4) + L('M18,46q18,-8 30,2M18,58q18,-8 32,2M20,70q18,-8 30,2', '#D9C07A', 7)),
      frog: soft(90, 70, frog(45, 48, 1)), shell: soft(90, 60, shell), shell_awake: soft(130, 74, P('M18,56q-2,14 8,14h10l2,-12ZM70,56q-2,14 8,14h10l2,-12Z', '#8FA05A') + P('M80,44C94,42 98,30 96,22C104,16 118,20 118,32C118,44 106,48 98,50C92,54 84,56 80,54Z', '#A7B66C') + E(109, 29, 3.4, 3.8, '#2A1715') + L('M108,38q5,1 8,-3', '#5E6B36', 2.4) + `<g transform="translate(6 8)">${shell}</g>`),
      mouse: soft(90, 58, mouse), bird_bath: soft(112, 64, birdBath), goat_dressed: dressed, ...one, goats: soft(300, 190, herd('goat_white', 'goat_spotted', 'goat_black')), sheep_herd: soft(300, 190, herd('sheep_blackhead', 'sheep_blackhead', 'sheep_blackhead')), xero: xero(), tree_big: tree, fg_rocks: fg(3), fg_grass: fg(9), moon: svg(100, 100, '<circle cx="50" cy="50" r="42" fill="#FFF6DC"/><circle cx="36" cy="42" r="8" fill="#EADFC0"/><circle cx="60" cy="62" r="11" fill="#EADFC0"/><circle cx="62" cy="32" r="5" fill="#EADFC0"/>'),
    },
    story: cards(),
  };
}
