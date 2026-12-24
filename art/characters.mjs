// Characters are drawn whole, in one shared space, as separate parts with a pivot.
// The game bends them at the pivots, so one drawing gives every animation.
import { rng, curve } from './lib.mjs';
const P = (d, fill, x = '') => `<path d="${d}" fill="${fill}" ${x}/>`;
const L = (d, c, w, x = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
const E = (x, y, rx, ry, f, t = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${t}/>`;
const part = (name, parent, pivot, art, more = {}) => ({ name, parent, pivot, art, ...more });

/* Eyes and mouths are swapped, not bent. */
function eyes(list, ink, lash) {
  const each = (f) => list.map(([x, y, r]) => f(x, y, r)).join('');
  const ball = (x, y, r, dx, dy, k = 1) => E(x, y, r * 0.86 * k, r * k, ink) + E(x + r * (0.28 + dx), y - r * (0.36 - dy), r * 0.3, r * 0.34, '#fff') + E(x - r * 0.3, y + r * 0.4, r * 0.15, r * 0.15, '#fff', 'opacity=".7"');
  const lid = (x, y, r) => lash ? L(`M${x - r * 1.05},${y - r * 0.35}Q${x - r * 0.1},${y - r * 1.75} ${x + r * 1.05},${y - r * 0.35}M${x - r * 0.75},${y - r * 0.85}l${-r * 0.42},${-r * 0.4}M${x - r * 0.25},${y - r * 1.05}l${-r * 0.22},${-r * 0.5}`, ink, r * 0.22) : '';
  return {
    open: each((x, y, r) => ball(x, y, r, 0, 0) + lid(x, y, r)),
    closed: each((x, y, r) => L(`M${x - r},${y}Q${x},${y + r * 0.8} ${x + r},${y}`, ink, r * 0.36) + (lash ? L(`M${x + r},${y}l${r * 0.45},${r * 0.2}`, ink, r * 0.26) : '')),
    happy: each((x, y, r) => L(`M${x - r},${y + r * 0.4}Q${x},${y - r * 1.1} ${x + r},${y + r * 0.4}`, ink, r * 0.4)),
    wide: each((x, y, r) => E(x, y, r * 1.25, r * 1.35, '#fffaf0') + ball(x, y, r, 0, 0, 0.92)),
    think: each((x, y, r) => E(x, y, r * 1.02, r * 1.08, '#fffaf0') + E(x + r * 0.3, y - r * 0.36, r * 0.62, r * 0.68, ink) + E(x + r * 0.5, y - r * 0.6, r * 0.2, r * 0.2, '#fff') + L(`M${x - r},${y - r * 0.5}Q${x},${y - r * 1.4} ${x + r},${y - r * 0.5}`, ink, r * 0.26)),
  };
}
function mouths(x, y, s, ink, tongue) {
  return {
    smile: L(`M${x - 9 * s},${y}Q${x},${y + 8 * s} ${x + 9 * s},${y - 1 * s}`, ink, 2.8 * s),
    open: P(`M${x - 11 * s},${y - 2 * s}Q${x},${y + 2 * s} ${x + 11 * s},${y - 3 * s}Q${x + 9 * s},${y + 13 * s} ${x},${y + 13 * s}Q${x - 10 * s},${y + 12 * s} ${x - 11 * s},${y - 2 * s}Z`, ink) + E(x, y + 9 * s, 6 * s, 3.4 * s, tongue),
    o: E(x, y + 3 * s, 5 * s, 6.5 * s, ink) + E(x, y + 6.4 * s, 3 * s, 2.4 * s, tongue),
    hm: L(`M${x - 6 * s},${y + 2 * s}Q${x},${y - 1 * s} ${x + 7 * s},${y + 1 * s}`, ink, 2.8 * s),
  };
}

/* ---------- Nirig, the baby camel ---------- */
const C = { base: '#E6B57D', light: '#F8DDB0', shade: '#C98D58', deep: '#A66B41', hoof: '#6B4330', ink: '#3A221C' };
function fluff(r, cx, cy, rx, ry, k, col, len) {
  let s = '';
  for (let i = 0; i < k; i++) { const a = r() * 6.3, q = Math.sqrt(r()); const x = cx + rx * q * Math.cos(a), y = cy + ry * q * Math.sin(a); s += L(`M${x.toFixed(1)},${y.toFixed(1)}q${r.range(-3, 0).toFixed(1)},${(len * 0.6).toFixed(1)} ${r.range(-6, -1).toFixed(1)},${len}`, r.pick(col), r.range(1.4, 2.6).toFixed(1), 'opacity=".75"'); }
  return s;
}
function camelLeg(x, far, thick = 1) {
  const a = far ? C.shade : C.base, b = far ? C.deep : C.shade;
  const u = 13 * thick;
  return {
    up: P(`M${x - u},188 C${x - u - 2},215 ${x - 8 * thick},235 ${x - 7 * thick},252 L${x + 7 * thick},252 C${x + 9 * thick},232 ${x + u + 1},212 ${x + u},188Z`, a) + (far ? '' : P(`M${x - u},188C${x - u - 2},215 ${x - 8 * thick},235 ${x - 7 * thick},252L${x - 1},252C${x - 4},230 ${x - 6},210 ${x - 4},188Z`, b, 'opacity=".45"')),
    low: E(x, 251, 9.5 * thick, 9, a) + P(`M${x - 6.5 * thick},252L${x - 5 * thick},290L${x + 5.5 * thick},290L${x + 7 * thick},252Z`, a) + P(`M${x - 6.5 * thick},252L${x - 5 * thick},290L${x - 1},290L${x - 2},252Z`, b, 'opacity=".45"') + P(`M${x - 8},300C${x - 9},288 ${x - 4},284 ${x + 2},284C${x + 10},285 ${x + 15},292 ${x + 15},300Z`, far ? C.hoof : '#7d5139'),
  };
}
function nirig() {
  const r = rng(11);
  const [fb, ff, nb, nf] = [camelLeg(104, 1), camelLeg(184, 1), camelLeg(82, 0), camelLeg(166, 0)];
  const eye = eyes([[248, 71, 13]], C.ink, true);
  const m = mouths(278, 97, 0.9, C.ink, '#D9756B');
  return {
    size: [330, 320], feet: [130, 300],
    parts: [
      part('legFB', 'body', [104, 196], fb.up), part('legFB2', 'legFB', [104, 250], fb.low),
      part('legFF', 'body', [184, 196], ff.up), part('legFF2', 'legFF', [184, 250], ff.low),
      part('tail', 'body', [58, 164], L('M60,162C46,172 42,190 44,206', C.shade, 7) + P('M38,202C34,216 38,228 44,232C52,226 53,212 50,202Z', C.deep)),
      part('neck', 'body', [186, 172], P('M160,158C180,166 190,150 198,126C204,108 206,94 208,78L244,86C247,116 242,150 226,176C212,198 178,204 164,190Z', C.base) + P('M160,158C180,166 190,150 198,126C204,108 206,94 208,78L218,80C216,112 208,140 198,160C188,178 172,180 162,176Z', C.light, 'opacity=".5"') + P('M244,100C245,126 240,152 226,176C214,194 190,202 172,196C196,190 214,172 222,150C230,130 234,112 236,98Z', C.shade, 'opacity=".55"') + fluff(r, 214, 172, 13, 16, 26, [C.shade, C.light, C.base], 13)),
      part('body', null, [130, 180], P('M54,182C48,152 66,138 90,133C100,108 122,96 137,99C151,102 154,120 162,133C188,136 206,150 207,174C208,204 188,218 160,217C132,226 92,224 74,213C60,205 56,196 54,182Z', C.base) + P('M58,192C64,214 92,226 124,223C150,222 176,220 192,210C168,212 150,206 122,208C96,210 74,206 58,192Z', C.shade, 'opacity=".7"') + P('M98,130C106,110 122,101 135,103C146,106 147,118 152,130C134,122 116,122 98,130Z', C.light, 'opacity=".75"') + fluff(r, 128, 112, 20, 11, 34, [C.deep, C.shade, C.light], 11) + fluff(r, 120, 170, 58, 24, 40, [C.light, C.shade], 9)),
      part('cloth', 'body', [136, 120], null, { alts: Object.fromEntries([['first', 168, 104, 170], ['big', 190, 88, 186], ['grown', 198, 82, 192]].map(([k, y, x0, x1], n) => [k, P(`M${x0},${y}C${x0 + 4},150 ${x0 + 12},124 112,108C122,92 146,92 154,108C160,124 ${x1 - 10},134 ${x1},${y - 8}C${x1 - 24},${y + 8} ${x0 + 24},${y + 10} ${x0},${y}Z`, '#8C2F2A') + L(`M${x0 + 3},${y - 10}C${x0 + 26},${y} ${x1 - 26},${y - 2} ${x1 - 3},${y - 17}`, '#F2C14E', 5) + L(`M${x0 + 7},${y - 23}C${x0 + 26},${y - 14} ${x1 - 26},${y - 16} ${x1 - 7},${y - 30}`, '#1F6F78', 6) + (n ? L(`M${x0 + 11},${y - 38}C${x0 + 30},${y - 30} ${x1 - 30},${y - 31} ${x1 - 13},${y - 44}`, '#F8DDB0', 4, 'stroke-dasharray="7 7"') : '') + Array.from({ length: 5 + n * 2 }, (_, i, m = 4 + n * 2) => { const x = x0 + 6 + (i / m) * (x1 - x0 - 12), yy = y + 3 + Math.sin((i / m) * Math.PI) * 4 - (i / m) * 6; return L(`M${x.toFixed(1)},${yy.toFixed(1)}v11`, i % 2 ? '#F2C14E' : '#7A2E5D', 5); }).join('') + (n === 2 ? P('M112,108C120,88 148,88 154,108C142,116 124,116 112,108Z', '#7A2E5D') + [[118, 106], [128, 110], [139, 110], [149, 105]].map(([x, y]) => E(x, y, 4.4, 4.4, '#E8851C')).join('') : '')])) }),
      part('legNB', 'body', [82, 196], nb.up), part('legNB2', 'legNB', [82, 250], nb.low),
      part('legNF', 'body', [166, 196], nf.up), part('legNF2', 'legNF', [166, 250], nf.low),
      // What the nirig wears as it grows, over the 5 stages: beads, a first blanket, a bigger one, and the dress of a grown camel.
      part('collar', 'neck', [218, 140], null, { alts: { default: L('M193,140C204,152 224,154 241,144', '#1F6F78', 11) + L('M195,141C206,152 224,154 239,145', '#F2C14E', 3, 'stroke-dasharray="1 8"'),
        beads: L('M193,140C204,152 224,154 241,144', '#1F6F78', 13) + [[194, 145], [203, 152], [213, 156], [224, 156], [234, 152], [241, 147]].map(([x, y], i) => E(x, y, 6, 6, i % 2 ? '#F2C14E' : '#E8851C') + E(x - 2, y - 2, 1.8, 1.8, '#fff', 'opacity=".7"')).join('') } }),
      part('bell', 'collar', [222, 151], L('M222,150v7', '#5a3424', 3) + P('M209,158C208,170 206,178 207,182C216,187 230,187 238,182C238,176 236,168 235,158C228,154 216,154 209,158Z', '#8A5230') + P('M209,158C208,170 206,178 207,182L214,184C213,176 214,166 216,156Z', '#B77A48') + L('M217,184v8M228,184v7', '#5a3424', 4)),
      part('earF', 'head', [216, 52], P('M214,56C202,48 196,34 200,22C212,26 224,38 224,52Z', C.shade)),
      part('head', 'neck', [224, 88], P('M200,76C196,46 220,32 243,38C258,42 266,54 276,62C298,66 308,82 302,100C296,116 274,120 252,115C226,119 203,106 200,76Z', C.base) + P('M262,86C262,72 276,64 288,68C302,74 307,90 301,102C294,115 274,118 260,114C254,106 260,96 262,86Z', C.light) + P('M204,92C212,110 232,118 252,115C262,116 274,117 284,113C262,112 238,108 224,92C216,84 206,84 204,92Z', C.shade, 'opacity=".5"') + L('M292,78q5,1 6,6', C.ink, 3.4) + E(236, 92, 9, 6, '#E8906F', 'opacity=".5"')),
      part('tuft', 'head', [222, 42], [[212, 44, -34], [220, 40, -14], [228, 38, 6], [236, 39, 26]].map(([x, y, a]) => `<path transform="rotate(${a} ${x} ${y})" d="M${x - 8},${y + 4}C${x - 10},${y - 10} ${x - 4},${y - 20} ${x + 5},${y - 22}C${x + 2},${y - 14} ${x + 9},${y - 6} ${x + 8},${y + 5}Z" fill="${a > 0 ? C.shade : C.deep}"/>`).join('')),
      part('ear', 'head', [208, 58], P('M213,62C198,60 184,50 180,36C196,34 212,42 218,56Z', C.base) + P('M208,58C198,55 191,48 187,40C197,41 206,47 211,55Z', '#D98E75')),
      part('eyes', 'head', [250, 70], null, { alts: eye }),
      part('mouth', 'head', [278, 97], null, { alts: m }),
    ],
  };
}

/* ---------- The child ---------- */
const K = { skin: '#8E5735', skinL: '#AD7048', skinD: '#6E3F26', hair: '#2A1A1B', hairL: '#4A2F2C', coral: '#DE5239', coralD: '#B5392B', cream: '#F6E6C6', creamD: '#D9BE92', teal: '#1F6F78', sun: '#F2B63C' };
function child() {
  const r = rng(5);
  const leg = (x, far) => P(`M${x - 9},188L${x - 7},232L${x + 7},232L${x + 9},188Z`, far ? K.skinD : K.skin) + P(`M${x - 9},250C${x - 11},236 ${x - 6},229 ${x},229C${x + 9},230 ${x + 19},240 ${x + 20},250Z`, far ? K.skinD : K.skin) + P(`M${x - 11},248h32q1,5 -3,5h-27q-3,-1 -2,-5Z`, '#5a3424') + L(`M${x - 6},236L${x + 10},242`, '#5a3424', 4);
  const arm = (x, far) => P(`M${x - 9},134C${x - 11},156 ${x - 8},172 ${x - 6},184L${x + 6},184C${x + 8},170 ${x + 11},154 ${x + 9},134Z`, far ? K.skinD : K.skin) + E(x, 188, 8.5, 9, far ? K.skinD : K.skin) + P(`M${x - 12},130C${x - 15},142 ${x - 15},152 ${x - 13},160L${x + 13},160C${x + 15},150 ${x + 14},140 ${x + 11},130C${x + 6},123 ${x - 7},123 ${x - 12},130Z`, far ? K.coralD : K.coral) + L(`M${x - 13},157h26`, K.sun, 4);
  const hairPts = []; for (let i = 0; i < 17; i++) { const a = Math.PI * (0.80 + (i / 16) * 1.36); hairPts.push([102 + Math.cos(a) * 45, 66 + Math.sin(a) * 41]); }
  const curls = hairPts.map(([x, y], i) => E(x.toFixed(1), y.toFixed(1), 15 + (i % 3) * 1.5, 15, K.hair)).join('') + E(100, 56, 50, 40, K.hair) + Array.from({ length: 26 }, () => { const a = r() * 6.3, q = Math.sqrt(r()); return L(`M${(98 + 44 * q * Math.cos(a)).toFixed(1)},${(44 + 26 * q * Math.sin(a)).toFixed(1)}q4,-6 8,-1`, K.hairL, 2.4, 'opacity=".8"'); }).join('');
  return {
    size: [210, 265], feet: [102, 252],
    parts: [
      part('armF', 'body', [128, 134], arm(128, 1)),
      part('legF', 'root', [116, 190], leg(116, 1)), part('legN', 'root', [90, 190], leg(90, 0)),
      part('hairB', 'head', [102, 70], curls),
      part('body', 'root', [102, 186], P('M80,126C90,118 116,118 126,126C132,150 136,178 142,204C118,214 86,214 62,204C68,178 74,150 80,126Z', K.coral) + P('M80,126C74,150 68,178 62,204C70,208 78,210 86,211C86,184 88,152 92,121C87,122 83,123 80,126Z', K.coralD, 'opacity=".6"') + L('M64,197C88,207 116,207 140,197', K.sun, 5) + L('M66,188C88,198 116,198 138,188', K.cream, 2.4) + P('M92,120C98,132 110,132 115,120Z', K.skinD) + L('M116,124C106,150 88,170 72,180', '#7A4A2C', 6)),
      part('bag', 'body', [74, 174], P('M50,172C48,190 50,202 56,206C68,210 82,208 90,203C94,192 94,180 92,171C78,166 62,167 50,172Z', K.cream) + L('M51,182C64,186 80,186 93,181M52,194C64,198 80,198 92,193', K.teal, 4) + L('M56,188l6,-4l6,4l6,-4l6,4l6,-4', K.coral, 2.6)),
      part('head', 'body', [102, 122], P('M94,108h18v18q-9,7 -18,0Z', K.skinD) + E(66, 84, 9, 11, K.skin) + E(66, 85, 4, 6, K.skinD) + P('M64,72C64,48 84,38 106,38C132,38 146,56 146,78C146,104 128,120 106,120C82,120 65,102 64,72Z', K.skin) + P('M66,86C70,106 86,119 106,120C120,120 132,113 139,101C126,110 104,112 88,102C78,96 72,86 66,86Z', K.skinD, 'opacity=".45"') + E(86, 97, 8, 5.5, '#D9694A', 'opacity=".42"') + E(135, 95, 6, 5, '#D9694A', 'opacity=".42"') + L('M117,88q6,3 2,7', K.skinD, 3)),
      part('hair', 'head', [102, 70], P('M58,78C54,48 72,24 104,24C134,24 150,44 147,66C142,56 136,54 130,58C124,48 114,50 110,57C102,48 92,50 88,59C80,54 73,60 72,72C70,80 60,86 58,78Z', K.hair) + L('M80,42q10,-9 22,-8M112,34q12,2 18,10', K.hairL, 3)),
      part('brows', 'head', [112, 66], L('M88,67q7,-5 14,-2M121,65q7,-3 12,2', K.hair, 3.6)),
      part('eyes', 'head', [112, 82], null, { alts: eyes([[97, 82, 8.5], [127, 82, 8]], '#2A1715', false) }),
      part('mouth', 'head', [115, 103], null, { alts: mouths(115, 102, 0.95, '#4b1a18', '#E2766A') }),
      part('armN', 'body', [82, 134], arm(82, 0)),
    ],
  };
}

/* ---------- Ayeeyo ---------- */
const AYEEYO = { skin: '#7C4A30', skinL: '#9A6344', skinD: '#5E3522', plum: '#7A2E5D', plumD: '#571E44', plumL: '#A14A7E', gold: '#F0B541', saff: '#E9A23B', saffD: '#C57A25', cream: '#F9EACB', amber: '#E8851C', grey: '#D8CFC8' };
/** Grown-ups share one drawing. `old`: wrinkles and grey hair; `man`: a cap, a beard and a shirt instead of scarf and shawl. */
function ayeeyo(A = AYEEYO, { old = true, man = false } = {}) {
  const eye = eyes([[118, 82, 5.6], [146, 82, 5.2]], '#2A1715', false);
  const hand = (x, y, c) => E(x, y, 8.5, 9.5, c);
  const bead = (x, y, q) => E(x, y, q, q * 0.92, A.amber) + E(x - q * 0.3, y - q * 0.35, q * 0.3, q * 0.25, '#FFE2A0');
  return {
    size: [270, 345], feet: [130, 326],
    parts: [
      part('footF', 'root', [146, 300], P('M136,326C134,314 140,308 148,308C160,310 168,318 168,326Z', A.skinD) + P('M134,324h36q0,5 -4,5h-30q-3,-1 -2,-5Z', '#4a2a1e')),
      part('footN', 'root', [112, 300], P('M102,326C100,314 106,308 114,308C126,310 134,318 134,326Z', A.skin) + P('M100,324h36q0,5 -4,5h-30q-3,-1 -2,-5Z', '#4a2a1e')),
      part('armF', 'body', [164, 158], P('M154,152C166,150 176,160 178,178L182,218L166,222L154,184Z', A.plumD) + hand(174, 226, A.skinD) + L('M166,217l17,-3', man ? A.plumD : A.gold, 4.5)),
      part('body', 'root', [130, 300],
        P('M98,142C112,128 148,128 162,142C178,180 186,250 192,314C160,326 100,326 68,314C74,250 82,180 98,142Z', A.saff) +
        P('M98,142C82,180 74,250 68,314C80,319 94,322 108,323C104,262 104,196 116,136C109,137 102,138 98,142Z', A.saffD, 'opacity=".55"') +
        L('M126,190C124,232 122,280 124,322M150,190C156,232 162,276 164,320', A.saffD, 3, 'opacity=".55"') +
        L('M71,292C104,306 156,306 189,292', A.plum, 9) + L('M70,304C104,317 156,317 191,304', A.cream, 4) + L('M73,281C106,294 154,294 187,281', A.cream, 3, 'stroke-dasharray="2 9"')),
      part('shawl', 'body', [130, 150], man ? shirt(A) :
        P('M84,152C88,132 104,122 130,122C156,122 172,132 177,152C184,180 184,206 178,232C164,222 150,204 134,178C122,210 104,240 78,262C70,226 74,184 84,152Z', A.plum) +
        P('M84,152C74,184 70,226 78,262C86,256 94,249 100,241C94,212 96,168 108,126C94,130 87,138 84,152Z', A.plumD, 'opacity=".6"') +
        P('M108,140C120,150 146,150 156,138C152,160 142,172 133,180C122,170 112,158 108,140Z', A.saffD) + P('M114,128C116,144 124,150 132,150C141,150 148,143 150,128Z', A.skinD) +
        L('M80,256C104,236 122,208 134,180C148,204 162,220 177,230', A.gold, 4) +
        L('M96,160q-6,28 -6,60M160,150q10,24 11,52', A.plumL, 3, 'opacity=".7"')),
      part('necklace', 'shawl', [133, 142], !old ? E(134, 150, 3, 3, A.gold) : L('M106,142C110,166 122,178 134,179C146,176 155,160 158,140', '#5b2b19', 2.2) + bead(112, 160, 5.5) + bead(121, 171, 6.5) + bead(134, 178, 8.5) + bead(153, 157, 5.5)),
      part('scarfTail', 'head', [92, 92], man ? E(98, 86, 5, 8, A.skin) : P('M88,72C70,92 64,118 70,150C80,158 94,154 100,144C96,124 100,104 108,90Z', A.plumD) + L('M71,146q12,8 26,-3', A.gold, 4)),
      part('head', 'body', [130, 126], P('M118,108h26v24q-13,9 -26,0Z', A.skinD) +
        P('M96,78C96,54 110,42 132,42C154,42 166,56 166,78C166,104 152,122 133,122C112,122 97,104 96,78Z', A.skin) +
        P('M98,88C102,108 114,121 133,122C146,121 156,113 161,101C148,110 130,112 116,104C107,98 102,90 98,88Z', A.skinD, 'opacity=".45"') +
        E(110, 97, 7, 5, '#C9573F', 'opacity=".4"') + E(154, 96, 6, 4.6, '#C9573F', 'opacity=".4"') +
        (old ? L('M106,82l-5,-2M106,86l-5,2M157,81l4,-2M157,85l4,2', A.skinD, 1.8) + L('M112,92q6,3 11,1M141,93q5,2 10,-1', A.skinD, 1.8) : '') +
        L('M138,86q7,5 1,9q-3,1 -5,0', A.skinD, 2.8) + (old ? L('M118,100q-3,5 -1,10M153,100q3,5 1,9', A.skinD, 2) : '') + (man ? P('M97,86C100,112 114,130 134,130C152,129 163,114 166,90C160,102 154,110 148,112C140,107 128,107 121,112C110,108 102,98 97,86Z', A.grey) : '')),
      part('scarf', 'head', [130, 60], man ? cap(A) : P('M104,66C112,56 122,53 130,54C142,53 154,58 160,66L158,58C150,48 112,48 106,58Z', A.grey) +
        P('M88,82C80,46 100,20 134,18C164,18 180,42 172,78C168,64 158,56 146,53C126,50 108,58 100,76C98,86 90,90 88,82Z', A.plum) +
        P('M88,82C80,46 100,20 134,18C112,28 100,46 98,78C97,86 90,90 88,82Z', A.plumD, 'opacity=".6"') +
        L('M94,70C102,46 124,36 148,40C160,43 168,54 171,66', A.gold, 5) + L('M96,52C106,36 122,28 142,28', A.plumL, 3) + L('M100,74C108,56 126,50 146,53C158,56 167,64 171,76', A.gold, 3)),
      part('brows', 'head', [132, 68], L('M111,71q7,-5 14,-2M140,69q6,-3 12,1', old ? '#b9aca5' : '#2A1715', 3)),
      part('eyes', 'head', [132, 82], null, { alts: eye }),
      part('mouth', 'head', [135, 105], null, { alts: mouths(135, 105, 0.82, '#4b1a18', '#D8695F') }),
      part('armN', 'body', [98, 158], P('M110,150C98,146 86,156 82,174L72,216L90,222L106,188Z', A.plum) + P('M96,152C89,158 84,166 82,174L72,216L79,218L92,184Z', A.plumD, 'opacity=".5"') + hand(80, 226, A.skin) + L('M71,214l19,6', man ? A.plumD : A.gold, 4.5) + (man ? '' : L('M72,220l16,5', A.amber, 3))),
    ],
  };
}

/** A light shirt with a shoulder cloth, over the checked macawis. */
const shirt = (A) => P('M98,140C112,126 148,126 162,140C174,166 180,198 180,226C150,238 108,238 80,226C82,196 86,166 98,140Z', A.plum) + P('M98,140C86,166 82,196 80,226C88,230 98,232 108,234C102,200 104,164 116,134C108,135 102,137 98,140Z', A.plumD, 'opacity=".5"') + P('M112,128C116,146 124,152 132,152C142,152 150,144 152,128Z', A.skinD) + L('M132,154V206', A.plumD, 3) + [168, 184, 200].map((y) => E(136, y, 2.6, 2.6, A.gold)).join('') + P('M150,130C166,136 172,150 174,166L182,236L160,240L152,170C150,156 146,142 140,134Z', A.plumL) + L('M157,170l19,-4M160,196l19,-3M162,222l19,-3', A.gold, 4) + P('M79,250L184,250L185,261L77,261Z', A.cream, 'opacity=".45"') + [86, 112, 138, 164].map((x) => L(`M${x},232L${x - 4},318`, A.cream, 5, 'opacity=".35"')).join('');
/** A koofiyad with stitched pattern. */
const cap = (A) => P('M96,72C92,66 92,58 96,52C112,46 150,46 168,54C171,60 170,68 166,74C150,62 114,62 96,72Z', A.hair) + P('M94,62C94,44 96,30 102,24C120,16 146,16 160,26C168,36 170,48 169,62C150,52 114,52 94,62Z', A.cream) + P('M94,62C94,44 96,30 102,24C108,21 114,20 120,19C110,30 108,42 109,55Z', '#C9B58F', 'opacity=".6"') + L('M96,54C114,45 150,45 168,54', A.gold, 4) + L('M104,40l6,-7l7,6l7,-7l7,7l7,-7l7,7l7,-6l7,7', A.plumL, 3);

/* ---------- Herd: one builder, several animals ---------- */
function goat({ coat, shade, light, headCol = coat, fat = false, horns = true, seed, spots = '' }) {
  const r = rng(seed); const ink = '#2b1a1a';
  const leg = (x, far) => P(`M${x - 6},122L${x - 4},158L${x + 4},158L${x + 6},122Z`, far ? shade : coat) + P(`M${x - 5},158h10l2,8h-13Z`, '#4a322c');
  const wool = fat ? Array.from({ length: 30 }, () => { const x = r.range(48, 138), y = r.range(78, 120); return L(`M${x},${y}q4,-5 8,0`, r.pick([shade, light]), 2.4, 'opacity=".6"'); }).join('') : fluff(r, 94, 108, 42, 14, 26, [shade, light], 9);
  return {
    size: [200, 175], feet: [92, 166],
    parts: [
      part('legFB', 'root', [62, 122], leg(62, 1)), part('legFF', 'root', [130, 122], leg(130, 1)),
      part('tail', 'body', [42, 92], fat ? E(42, 104, 13, 17, coat) + E(38, 108, 7, 11, shade, 'opacity=".5"') : P('M46,92C38,86 34,76 36,68C46,72 52,82 52,90Z', coat)),
      part('body', 'root', [92, 110], P('M40,102C38,82 56,76 78,77C102,79 128,72 142,80C152,90 150,116 138,124C112,132 74,132 52,126C43,121 41,112 40,102Z', coat) + P('M42,110C46,122 52,126 58,127C82,131 112,131 138,124C143,120 146,113 147,106C120,118 70,120 42,110Z', shade, 'opacity=".65"') + (spots ? P('M58,80C70,74 88,78 90,92C90,106 74,112 62,106C52,100 50,86 58,80Z', spots) + P('M104,96C114,92 126,98 124,110C120,120 106,120 102,112C99,106 99,99 104,96Z', spots) + P('M112,76C120,74 130,75 132,81C128,87 116,87 112,82Z', spots) : '') + wool),
      part('legNB', 'root', [54, 122], leg(54, 0)), part('legNF', 'root', [122, 122], leg(122, 0)),
      part('neck', 'body', [136, 94], P('M122,82C132,76 138,62 144,48L166,58C166,78 160,100 146,112C134,112 124,98 122,82Z', headCol === coat ? coat : headCol) + (headCol !== coat ? P('M118,84C126,92 140,100 152,102C148,112 140,116 132,112C122,106 118,94 118,84Z', coat) : '')),
      part('head', 'neck', [152, 56], (horns ? P('M146,38C140,26 132,20 122,20C130,28 134,36 139,44Z', '#6b5a50') + P('M153,36C150,24 144,16 134,14C142,22 145,30 147,40Z', '#8a7768') : '') +
        P('M138,48C138,36 152,32 162,38C172,46 184,56 187,66C187,76 176,79 166,76C152,74 138,64 138,48Z', headCol) + P('M170,58C180,58 187,64 187,68C186,77 176,79 166,76C164,68 164,62 170,58Z', light, headCol === coat ? 'opacity=".8"' : 'opacity=".25"') + L('M181,65l3,2', ink, 2.6)),
      part('ear', 'head', [144, 50], P('M148,50C138,46 126,48 120,56C130,62 142,60 149,56Z', headCol) + P('M143,52C136,50 129,52 125,56C132,58 139,57 144,55Z', '#c98672', 'opacity=".7"')),
      part('eyes', 'head', [161, 51], null, { alts: Object.fromEntries(Object.entries(eyes([[161, 51, 5]], headCol === '#2E2426' ? '#0f0a0b' : ink, false)).map(([k, v]) => [k, (headCol === '#2E2426' || coat === '#3A2E31' ? E(161, 51, 6, 6.4, '#F1D9A8') : '') + v])) }),
      part('mouth', 'head', [176, 72], null, { alts: { smile: L('M170,72q6,3 11,0', ink, 2.2), open: E(175, 74, 5, 5, ink), o: E(176, 74, 3.6, 4.4, ink), hm: L('M171,72q4,-1.5 9,0.5', ink, 2.2) } }),
    ],
  };
}

/* ---------- Loaded camel, as Somali families move house: the aqal's bent poles and mats ride on top ---------- */
function geel() {
  const r = rng(23);
  const c = { b: '#C99660', s: '#A06E44', d: '#7E5233', l: '#E4BC87' };
  const leg = (x, far) => [P(`M${x - 17},222C${x - 18},256 ${x - 10},276 ${x - 8},300L${x + 9},300C${x + 11},274 ${x + 17},252 ${x + 16},222Z`, far ? c.s : c.b), E(x, 299, 12, 11, far ? c.s : c.b) + P(`M${x - 8},300L${x - 6},362L${x + 7},362L${x + 9},300Z`, far ? c.s : c.b) + P(`M${x - 11},374C${x - 12},360 ${x - 5},355 ${x + 3},355C${x + 13},356 ${x + 20},364 ${x + 20},374Z`, '#5b3a2a')];
  const [a, b, d, e] = [leg(112, 1), leg(226, 1), leg(90, 0), leg(206, 0)];
  const poles = [0, 1, 2, 3].map((i) => L(`M${70 + i * 9},${168 - i * 3}C${92 + i * 10},${52 + i * 9} ${196 + i * 6},${40 + i * 10} ${246 + i * 4},${150 + i * 3}`, i % 2 ? '#8A5A36' : '#6d4429', 5)).join('');
  return {
    size: [380, 390], feet: [160, 374],
    parts: [
      part('legFB', 'root', [112, 228], a[0]), part('legFB2', 'legFB', [112, 298], a[1]), part('legFF', 'root', [226, 228], b[0]), part('legFF2', 'legFF', [226, 298], b[1]),
      part('tail', 'body', [58, 188], L('M60,186C46,204 44,226 46,250', c.s, 8) + P('M40,246C36,264 40,276 47,280C56,272 57,258 53,246Z', c.d)),
      part('neck', 'body', [236, 200], P('M206,172C232,196 254,192 268,164C278,142 280,112 286,84L318,92C320,130 314,176 292,206C272,232 232,236 208,222Z', c.b) + P('M318,104C318,142 310,180 292,206C272,232 236,236 210,224C244,222 270,204 286,172C298,148 304,124 308,102Z', c.s, 'opacity=".55"') + fluff(r, 278, 206, 14, 16, 22, [c.s, c.d], 15)),
      part('body', 'root', [160, 230], P('M54,200C50,170 76,158 108,154C126,128 150,118 168,122C186,128 196,144 208,158C236,164 254,178 254,204C254,236 230,248 196,248C156,258 106,254 78,244C60,236 56,220 54,200Z', c.b) + P('M58,216C68,246 110,256 150,253C190,252 226,250 244,232C210,242 170,238 134,240C100,240 74,232 58,216Z', c.s, 'opacity=".7"')),
      part('load', 'body', [160, 180], poles + P('M84,182C76,152 98,126 128,124L196,120C222,122 236,142 230,176C236,204 232,220 224,226C184,234 128,236 92,228C84,214 82,200 84,182Z', '#D8A657') +
        [0, 1, 2, 3, 4].map((i) => L(`M${86 + (i % 2)},${148 + i * 17}C130,${156 + i * 17} 186,${154 + i * 17} 231,${144 + i * 17}`, ['#8F2F2B', '#2F5D50', '#8F2F2B', '#4a2a1e', '#8F2F2B'][i], i === 3 ? 4 : 8, i % 2 ? 'stroke-dasharray="10 7"' : '')).join('') +
        L('M120,124C112,160 114,200 122,233M198,121C206,156 206,196 200,230', '#5b3a2a', 5) + P('M196,176C190,196 192,214 202,220C214,222 226,216 230,204C232,190 228,180 222,174Z', '#7b4a2b') + L('M194,190q18,6 38,0M193,204q18,7 38,1', '#e0b36c', 3)),
      part('legNB', 'root', [90, 228], d[0]), part('legNB2', 'legNB', [90, 298], d[1]), part('legNF', 'root', [206, 228], e[0]), part('legNF2', 'legNF', [206, 298], e[1]),
      part('head', 'neck', [302, 92], P('M282,82C278,54 298,40 320,45C334,48 342,58 352,66C370,70 376,82 372,96C366,108 346,110 330,106C304,110 285,102 282,82Z', c.b) + P('M340,82C340,72 352,66 361,70C373,76 376,86 371,97C364,107 348,109 338,106C334,98 339,90 340,82Z', c.l) + L('M364,78q4,1 5,5', '#3A221C', 3) + L('M340,97C350,101 362,100 371,94', '#3A221C', 2.4) + L('M298,48C304,72 306,92 300,108M296,82C314,86 326,92 334,106', '#8F2F2B', 4)),
      part('ear', 'head', [296, 56], P('M300,62C288,58 278,48 276,38C288,38 300,46 304,56Z', c.s)),
      part('eyes', 'head', [326, 66], null, { alts: eyes([[326, 66, 7]], '#2b1916', true) }),
    ],
  };
}

export const characters = {
  nirig: nirig(), child: child(), ayeeyo: ayeeyo(), geel: geel(),
  // People of the market. The same movements, other clothes and faces.
  seller_woman: ayeeyo({ skin: '#8A5636', skinL: '#A8714C', skinD: '#653B24', plum: '#1F6F78', plumD: '#134A54', plumL: '#4FA3A5', gold: '#F2C14E', saff: '#E0607E', saffD: '#B23F60', cream: '#FBE9D0', amber: '#F2C14E', grey: '#2A1A1B' }, { old: false }),
  guest: ayeeyo({ skin: '#93603F', skinL: '#B07C57', skinD: '#6B4229', plum: '#C24A68', plumD: '#8C2F4B', plumL: '#E58A9E', gold: '#F6E3B4', saff: '#3F5F9E', saffD: '#2A4274', cream: '#F6EBD6', amber: '#F2C14E', grey: '#2A1A1B' }, { old: false }),
  seller_man: ayeeyo({ skin: '#6F432B', skinL: '#8D5B3D', skinD: '#50301F', plum: '#F4EBDC', plumD: '#C9B8A0', plumL: '#3F4F9A', gold: '#E9A23B', saff: '#34508F', saffD: '#22376B', cream: '#F6EBD6', amber: '#E8851C', grey: '#3A2A28', hair: '#2A1A1B' }, { old: false, man: true }),
  goat_white: goat({ coat: '#F7F0E4', shade: '#CDBFB4', light: '#FFFFFF', seed: 2 }),
  goat_black: goat({ coat: '#3A2E31', shade: '#221A1D', light: '#6A5759', seed: 3 }),
  goat_spotted: goat({ coat: '#F3E9DB', shade: '#CBB9A8', light: '#FFFFFF', seed: 8, spots: '#3A2E31' }),
  sheep_blackhead: goat({ coat: '#F6ECDD', shade: '#CDBCA9', light: '#fff', headCol: '#2E2426', fat: true, horns: false, seed: 4 }),
  sheep_red: goat({ coat: '#A9512F', shade: '#7C3621', light: '#CC7A50', fat: true, horns: false, seed: 6 }),
};
