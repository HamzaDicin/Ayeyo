// JIDKA XIDDIGAHA, the road of stars: what stands beside the road at night, and the story of the shining star.
import { rng, svg } from './lib.mjs';
import { wrap, tuft } from './scenes.mjs';
import { at, cardMaker, still } from './reerka-more.mjs';
import { frog, vessel } from './ceelka.mjs';
import { cat, chameleon, rooster, teapot } from './suuqa.mjs';
import { crab, dolphin, gullAsleep } from './xeebta.mjs';
const P = (d, c, x = '') => `<path d="${d}" fill="${c}" ${x}/>`;
const L = (d, c, w, x = '') => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
const E = (x, y, rx, ry, f, t = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${t}/>`;
const f1 = (v) => (+v).toFixed(1);
const g = (w, h, s) => svg(w, h, wrap(s, 'gouache')); const soft = (w, h, s) => svg(w, h, wrap(s, 'soft'));

const starAt = (x, y, k, c = '#FFF3CF') => `<path transform="translate(${x} ${y}) scale(${k})" d="M0,-32C2,-9 9,-2 32,0C9,2 2,9 0,32C-2,9 -9,2 -32,0C-9,-2 -2,-9 0,-32Z" fill="${c}"/>`;
/** A star one can pick up and count: plump, with a soft edge. */
const plump = () => P('M40,4L51,28L77,31L58,49L63,75L40,62L17,75L22,49L3,31L29,28Z', '#F2B63C', 'stroke="#F2B63C" stroke-width="6" stroke-linejoin="round"') + P('M40,10L49,31L70,34L54,48L58,69L40,58Z', '#FFE08A') + E(31, 36, 5, 3.4, '#FFF8E4', 'transform="rotate(-24 31 36)"');
/** Looks like a star, but is a bead of the necklace. */
const beadStar = () => starAt(40, 40, 1.2, '#FFE9B0') + `<circle cx="40" cy="41" r="15" fill="#A9500F"/><circle cx="40" cy="39.500" r="15" fill="#E8851C"/>` + E(35, 34, 5, 3, '#FFE2A0', 'transform="rotate(-24 35 34)"');
/** The loose end of the camels' rope, over a peg in the ground. */
const rope = () => E(60, 132, 46, 6, '#0F1838', 'opacity=".5"') + P('M50,132L54,30Q60,22 66,30L70,132Z', '#8A5F48') + P('M50,132L54,30Q58,24 60,26L60,132Z', '#5b3a2a', 'opacity=".7"') + L('M56,48C20,54 14,104 44,112C78,118 100,96 90,70C82,50 66,44 58,46', '#E8D29A', 8) + L('M56,54C30,62 28,98 48,102C70,106 88,90 80,72', '#C9A45E', 6) + L('M48,42Q60,50 72,42M48,50Q60,58 72,50', '#E8D29A', 7);
const owl = () => P('M34,60C20,36 26,16 34,8L48,20C56,16 72,16 80,20L94,8C102,16 108,36 94,60C98,92 84,112 64,112C44,112 30,92 34,60Z', '#7C6A8E') + P('M44,66C44,92 52,106 64,106C76,106 84,92 84,66C76,74 52,74 44,66Z', '#CDBFD6') + L('M54,80q4,5 8,0M66,80q4,5 8,0M58,92q4,5 8,0', '#8E7CA0', 3) + E(50, 42, 17, 17, '#F6E9C8') + E(78, 42, 17, 17, '#F6E9C8') + E(51, 43, 9, 10, '#2A1715') + E(77, 43, 9, 10, '#2A1715') + E(48, 39, 3, 3, '#fff') + E(74, 39, 3, 3, '#fff') + P('M64,48L70,58L64,64L58,58Z', '#E8953A') + P('M34,60C26,76 28,94 40,104C42,90 42,74 38,62ZM94,60C102,76 100,94 88,104C86,90 86,74 90,62Z', '#5E4F72') + L('M54,112v6M60,113v6M70,113v6M76,112v6', '#E8953A', 4);
const owlAsleep = () => owl().replace(/<ellipse cx="(50|78)" cy="42"[^>]*>/g, '').replace(/<ellipse cx="(51|77)" cy="43"[^>]*>/g, '').replace(/<ellipse cx="(48|74)" cy="39"[^>]*>/g, '') + E(50, 42, 15, 15, '#A897B6') + E(78, 42, 15, 15, '#A897B6') + L('M38,44q12,9 24,0M66,44q12,9 24,0', '#3b2f4a', 4);
/** A bare tree with one long branch, where an owl can sit. */
const branch = () => E(80, 372, 66, 8, '#0F1838', 'opacity=".5"') + P('M58,372C72,300 62,240 70,180C74,120 66,70 86,20C90,70 96,120 94,180C96,250 92,310 108,372Z', '#3A3558') + P('M58,372C72,300 62,240 70,180C74,120 66,70 86,20C78,90 84,140 80,200C76,270 82,320 78,372Z', '#25223F') + L('M88,140C130,130 170,122 214,126M150,125C164,108 172,92 176,72M84,96C60,80 46,60 40,34M88,60C104,46 112,30 114,10M196,125C210,114 220,108 228,94', '#3A3558', 11) + L('M54,66C44,66 34,62 26,54M168,98C180,94 190,86 196,76', '#3A3558', 6);
/** A little stone tower with a light inside: people passed here before. */
const milestone = () => E(60, 146, 54, 7, '#0F1838', 'opacity=".5"') + P('M14,146C12,122 22,110 38,108H84C100,110 108,124 106,146Z', '#8E88AC') + P('M14,146C12,122 22,110 38,108C32,120 34,134 40,146Z', '#5C587E') + P('M26,110C24,88 34,78 46,78H76C88,78 96,90 94,110Z', '#A49EC0') + P('M26,110C24,88 34,78 46,78C40,90 42,102 46,110Z', '#6E6992') + P('M42,96C42,84 78,84 78,96V108H42Z', '#FFD27A') + P('M60,106q-8,-8 0,-18q8,10 0,18Z', '#FFF6D8') + P('M36,80C34,62 44,54 58,54C74,54 84,62 82,80Z', '#8E88AC') + P('M46,56C46,40 52,34 60,34C70,34 76,42 74,56Z', '#B4AECB');
const steps = () => [[36, 74, 10], [66, 52, 10], [38, 30, 8], [64, 12, 7]].map(([x, y, k]) => E(x, y, k, k * 1.5, '#93A5EA', 'opacity=".8"') + E(x - 1, y - k * 2, k * .7, k * .5, '#93A5EA', 'opacity=".8"')).join('');
/** The woven blanket, over the back of a nirig that lies down. */
const blanket = () => { const b = (d, c) => P(d, c); return b('M14,84C20,34 70,10 122,12C178,14 214,44 220,88C190,100 170,88 148,98C120,108 96,90 72,98C48,104 30,98 14,84Z', '#8C2F2A') + L('M24,70C40,34 82,20 122,22C168,24 200,44 210,74', '#E6BE84', 9) + L('M40,78C56,50 90,38 122,39C158,40 186,54 196,80', '#2F5D50', 9) + L('M60,84C74,62 98,54 122,55C150,56 170,66 180,84', '#F0B541', 7, 'stroke-dasharray="10 9"') + Array.from({ length: 9 }, (_, i) => L(`M${22 + i * 23},${i % 2 ? 96 : 92}l-1,12`, '#E6BE84', 4)).join('') + P('M14,84C20,34 70,10 122,12C70,30 48,56 44,98C32,98 22,92 14,84Z', '#3A1F33', 'opacity=".25"'); };
const folded = () => E(80, 74, 72, 7, '#0F1838', 'opacity=".45"') + P('M12,44H148V70Q80,78 12,70Z', '#8C2F2A') + P('M12,56Q80,64 148,56V66Q80,74 12,66Z', '#E6BE84') + P('M20,22H140Q150,34 146,46Q80,54 14,46Q10,34 20,22Z', '#A83B33') + L('M20,32Q80,40 142,32', '#2F5D50', 7) + L('M24,42Q80,49 138,42', '#F0B541', 4, 'stroke-dasharray="9 8"');

/* ---- The story ---- */
function cards(tent) {
  const card = cardMaker(tuft, ['#243560', '#34487A', '#1C2A52']); const night = [[0, '#10163D'], [.45, '#2C3F78'], [.72, '#6E86A8']], dawn = [[0, '#7FA0CF'], [.4, '#F2C3B0'], [.7, '#FFE3B8']];
  const q = rng(3); const sky = Array.from({ length: 46 }, () => E(f1(q.range(14, 346)), f1(q.range(12, 140)), f1(q.range(.7, 2)), f1(q.range(.7, 2)), '#FFF3DC', `opacity="${f1(q.range(.4, 1))}"`)).join('');
  const dim = (s) => s + '<rect width="360" height="264" fill="#26357A" opacity=".2"/>'; const lamp = (x, y, r = 46) => E(x, y, r, r, '#FFC877', 'opacity=".28" filter="url(#b6)"') + E(x, y, 9, 11, '#FFD27A') + E(x, y + 1, 4, 6, '#FFF6D8');
  const moon = (x, y) => E(x, y, 40, 40, '#FFF0CC', 'opacity=".22" filter="url(#b6)"') + P(`M${x + 6},${y - 24}A25,25 0 1 0 ${x + 24},${y + 12}A21,21 0 1 1 ${x + 6},${y - 24}Z`, '#FFF4D8'); const big = (x, y, k) => E(x, y, 46 * k, 46 * k, '#FFE9B0', 'opacity=".4" filter="url(#b6)"') + starAt(x, y, k) + starAt(x, y, k * .5, '#fff');
  const cloudOver = [[176, 66, 58, 24], [226, 58, 60, 28], [270, 70, 52, 22], [220, 80, 90, 18]].map(([x, y, a, b]) => E(x, y, a, b, '#4A5788')).join('') + [[196, 58, 34, 13], [250, 60, 36, 13]].map(([x, y, a, b]) => E(x, y, a, b, '#66749F')).join('');
  const camp = (extra) => card(dawn, '#D9A48C', '#C98F6A', () => at(tent, 188, 92, .36) + still('ayeeyo', 142, 236, .5, { eyes: 'happy', mouth: 'open', turn: { armN: 100 } }) + still('nirig', 58, 240, .44, { eyes: 'happy', mouth: 'open' }) + still('child', 222, 242, .46, { eyes: 'happy', mouth: 'open', flip: true, turn: { armN: 130 } }) + extra, 55, E(300, 150, 60, 50, '#FFF1C4', 'opacity=".8"') + E(300, 156, 28, 28, '#FFFBEA'));
  const tiny = (s, w, x, y, k) => at(s, x, y, k);
  return {
    story_set_out: card(night, '#33477C', '#3E4A7C', () => dim(still('geel', 84, 236, .5) + still('ayeeyo', 236, 240, .56, { eyes: 'open', turn: { armF: -70 } })) + lamp(276, 176), 51, sky + moon(300, 52)),
    story_moon_hid: card([[0, '#0C1130'], [.5, '#1F2C5C'], [.75, '#4A5D88']], '#263868', '#2C3768', () => dim(still('nirig', 128, 240, .6, { eyes: 'wide', mouth: 'o', turn: { neck: -10 } }) + still('child', 250, 242, .52, { eyes: 'wide', mouth: 'o', flip: true })), 52, sky + moon(236, 52) + cloudOver),
    story_saw_star: card(night, '#33477C', '#3E4A7C', () => dim(still('nirig', 130, 244, .8, { eyes: 'happy', mouth: 'open', turn: { neck: -14 } })), 53, sky + big(286, 62, 1.05)),
    story_follow_star: card(night, '#33477C', '#3E4A7C', () => dim(still('geel', 58, 226, .34) + still('geel', 142, 232, .36) + still('nirig', 206, 240, .32) + still('ayeeyo', 264, 242, .42, { turn: { armF: -80 } })) + lamp(294, 194, 34), 54, sky + big(318, 48, .8) + L('M296,74L250,116', '#FFE9B0', 3, 'stroke-dasharray="2 10" opacity=".8"')),
    story_arrived: camp(''),
    // Look closely: everybody who hid along the way has come home too.
    story_arrived_found: camp(tiny(soft(110, 78, crab()), 0, 16, 220, .34) + tiny(soft(116, 78, gullAsleep()), 0, 206, 74, .4) + tiny(soft(128, 84, cat()), 0, 278, 208, .46) + tiny(soft(108, 104, rooster()), 0, 300, 172, .36) + `<g transform="translate(176 246) scale(.5)">${frog(0, 0, 1)}</g>` + tiny(soft(132, 80, chameleon()), 0, 290, 134, .34) + tiny(soft(128, 122, owl()), 0, 246, 60, .32) + `<g transform="rotate(-18 60 120)">${tiny(soft(190, 116, dolphin()), 0, 24, 116, .4)}</g>`),
    // Does not belong: tea by the fire.
    story_tea: card(night, '#33477C', '#3E4A7C', () => dim(still('ayeeyo', 100, 238, .56, { eyes: 'happy', turn: { armF: -40 } }) + still('child', 280, 242, .52, { eyes: 'happy', flip: true })) + at(g(146, 132, teapot()), 150, 150, .4) + E(196, 232, 40, 9, '#2A2348') + P('M196,232C174,230 174,206 186,192C190,200 194,198 194,188C206,196 216,212 212,224C208,231 204,232 196,232Z', '#F2762E') + P('M196,231C186,228 188,214 196,206C204,216 206,228 196,231Z', '#FFC94D'), 56, sky),
  };
}
export const jidkaMore = (tent) => ({
  props: {
    star1: soft(80, 80, plump()), bead_star: soft(80, 80, beadStar()), rope: g(120, 140, rope()), owl: soft(128, 122, owl()), owl_asleep: soft(128, 122, owlAsleep()), branch: g(240, 382, branch()), milestone: g(120, 154, milestone()), steps: svg(100, 96, steps()),
    blanket: g(234, 114, blanket()), folded: g(160, 84, folded()), teapot: g(146, 132, teapot()), jar: g(96, 132, vessel(true)),
  },
  story: cards(tent),
});
/** Stars on a string, for the camp at home. */
export const starString = () => L('M6,18Q150,86 294,18', '#5b3a2a', 5) + [[40, 34], [96, 56], [150, 64], [204, 56], [260, 34]].map(([x, y], i) => L(`M${x},${y - 4}v16`, '#5b3a2a', 3) + `<g transform="translate(${x - 22} ${y + 6}) scale(.55)">${plump()}</g>` + (i % 2 ? '' : E(x, y + 28, 3, 3, '#fff'))).join('');
