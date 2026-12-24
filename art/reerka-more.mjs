// Things for levels 3 to 6 of Reerka, what the child can build in the camp, and the story pictures.
import { characters } from './characters.mjs';
import { rng, svg, lin } from './lib.mjs';
const P = (d, c, x = '') => `<path d="${d}" fill="${c}" ${x}/>`;
const L = (d, c, w, x = '') => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
const E = (x, y, rx, ry, f, t = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${t}/>`;
const f1 = (v) => (+v).toFixed(1);
const g = (w, h, s, filter = 'gouache', defs = '') => svg(w, h, `<g filter="url(#${filter})">${s}</g>`, defs);

export function moreProps({ acacia, rocks, tuft, aqal }) {
  const r = rng(303);
  let wood = E(86, 78, 80, 10, '#4a2f2c', 'opacity=".35"');
  for (const [x, y, a, w] of [[78, 70, 3, 140], [92, 60, -5, 130], [70, 50, 6, 120], [96, 41, -3, 112], [82, 31, 4, 96]]) wood += `<g transform="rotate(${a} ${x} ${y})"><rect x="${x - w / 2}" y="${y - 7}" width="${w}" height="14" rx="7" fill="${r.pick(['#7C5140', '#6B4433', '#8A5F48'])}"/><path d="M${x - w / 2 + 12},${y - 2}h${w - 40}" stroke="#A57A5C" stroke-width="2.4" opacity=".7"/><circle cx="${x + w / 2 - 5}" cy="${y}" r="6.6" fill="#D9A06B"/><circle cx="${x + w / 2 - 5}" cy="${y}" r="3" fill="#A8703F"/></g>`;
  // A round, shiny dung beetle, fast asleep.
  const beetle = L('M22,40l-9,8M34,44l-3,11M50,44l4,11M62,38l9,8', '#1d2a3a', 4) + E(42, 32, 27, 19, '#24506B') + P('M42,13C58,14 69,22 69,33C69,44 56,51 42,51Z', '#1B3D55') + L('M42,14V50', '#13293b', 2.6) + E(33, 23, 9, 4.4, '#7FC0CE', 'opacity=".8" transform="rotate(-20 33 23)"') + E(16, 33, 11, 11, '#1B3D55') + L('M10,34q4,4 8,0', '#F8DDB0', 2.4) + L('M8,24l-5,-7M14,22l-1,-9', '#1d2a3a', 2.6);
  // A long upright stick turning in a board: how a fire is rubbed.
  const drill = P('M14,126L26,112H150L162,126L156,136H20Z', '#8A5F48') + P('M20,130H156L156,136H20Z', '#5b3a2a') + E(88, 119, 13, 5, '#2b1a16') + `<rect x="81" y="8" width="13" height="112" rx="6" fill="#C98B4E"/>` + L('M84,14V112', '#EBC08A', 3) + P('M70,121q-22,-8 -34,2q14,8 34,3Z', '#D9C07A') + L('M40,120q12,-10 26,-2M48,126q12,-8 24,-4', '#A88F4C', 2.4);
  // Vessels: milk in the woven dhiil, water in a dark clay jar. The shape tells them apart, not only the colour.
  const milk = P('M22,112C8,96 10,66 24,54C28,50 28,46 28,42H62C62,46 62,50 66,54C80,66 82,96 68,112C58,118 32,118 22,112Z', '#A9683A') + P('M22,112C8,96 10,66 24,54C27,51 28,48 28,44C34,62 26,92 38,116C32,116 26,115 22,112Z', '#7B4526', 'opacity=".6"') + P('M24,44C22,34 32,30 45,30C58,30 68,34 66,44Z', '#7B4526') + E(45, 34, 20, 7.5, '#FFFDF6') + P('M27,35C28,46 32,56 34,50C35,44 37,42 40,46C42,52 45,50 45,42L62,38Z', '#FFFDF6') + L('M12,78Q45,92 78,78M12,90Q45,104 78,90', '#F3D6A2', 4) + L('M16,85l7,6l7,-4l8,7l8,-6l8,6l7,-7l8,5l6,-6', '#8C2F2A', 3);
  const water = E(56, 120, 40, 6, '#3A1F33', 'opacity=".25"') + P('M16,76C16,104 34,120 56,120C78,120 96,104 96,76C96,58 84,48 80,42H32C28,48 16,58 16,76Z', '#6E4A46') + P('M16,76C16,104 34,120 56,120C40,110 30,94 30,74C30,60 36,50 40,42H32C28,48 16,58 16,76Z', '#4F3234', 'opacity=".7"') + E(56, 40, 32, 10, '#8A5F58') + E(56, 40, 25, 7, '#3FA3C4') + E(50, 38, 11, 2.6, '#CDEFF6') + P('M86,30C94,40 98,46 98,52A9,9 0 0 1 80,52C80,46 82,38 86,30Z', '#3FA3C4') + E(86, 50, 2.6, 4, '#CDEFF6') + L('M24,70Q56,82 88,70', '#D9A06B', 4, 'stroke-dasharray="2 9"');
  const bowl = E(60, 62, 46, 6, '#3A1F33', 'opacity=".25"') + P('M8,22C10,46 32,60 60,60C88,60 110,46 112,22Z', '#9C6233') + P('M8,22C10,46 32,60 60,60C42,52 28,38 26,22Z', '#74451F', 'opacity=".6"') + E(60, 22, 52, 13, '#C98B4E') + E(60, 23, 44, 9.5, '#5b3320');
  // The dry tree next to the green one.
  const dry = rng(41); let dead = '';
  const limb = (x, y, a, l, w) => { const x2 = x + Math.cos(a) * l, y2 = y + Math.sin(a) * l; dead += L(`M${f1(x)},${f1(y)}Q${f1((x + x2) / 2 + dry.range(-9, 9))},${f1((y + y2) / 2 + dry.range(-9, 9))} ${f1(x2)},${f1(y2)}`, w > 7 ? '#8A6A58' : '#A08372', f1(w)); if (w > 3) { limb(x2, y2, a - dry.range(0.25, 0.75), l * dry.range(0.6, 0.82), w * 0.62); limb(x2, y2, a + dry.range(0.25, 0.75), l * dry.range(0.6, 0.82), w * 0.62); } };
  dead += P('M118,330C126,290 128,250 124,206L150,204C150,250 152,292 164,330Z', '#8A6A58') + L('M132,318Q138,270 134,220', '#C3A48F', 4); limb(137, 212, -1.95, 74, 15); limb(137, 214, -1.1, 78, 14);
  for (let i = 0; i < 7; i++) dead += P(`M${f1(dry.range(50, 230))},${f1(dry.range(70, 170))}q8,-7 14,2q-7,8 -14,-2Z`, dry.pick(['#D98A3C', '#C46A33']));
  const tortoise = P('M20,66q-4,16 8,18h14l2,-14ZM96,66q-2,16 8,18h14l-2,-18Z', '#8FA05A') + P('M116,58C132,56 138,42 134,32C142,24 158,28 160,40C160,54 146,60 136,64C130,70 120,72 114,70Z', '#A7B66C') + `<circle cx="149" cy="38" r="3.6" fill="#2A1715"/>` + L('M150,48q5,1 8,-3', '#5E6B36', 2.6) + P('M10,68C12,34 38,14 66,14C96,14 120,36 122,68C90,78 40,78 10,68Z', '#9A6A3C') + P('M10,68C12,34 38,14 66,14C46,26 34,46 34,74C24,73 16,71 10,68Z', '#6F4826', 'opacity=".55"') + P('M50,26h28l12,20l-14,18h-26l-14,-18Z', '#D9A868') + L('M50,26l-10,-6M78,26l10,-5M90,46l24,2M36,46l-20,4M50,64l-6,10M76,64l6,10', '#6F4826', 3.4) + P('M10,68l-9,3l10,4Z', '#8FA05A');
  // A white egret, as they ride on camels.
  const bird = L('M40,70V88M48,70V88', '#E8B23A', 4) + P('M18,60C22,40 40,38 50,42C60,34 58,24 54,20C56,8 74,6 80,16C84,28 72,38 68,52C62,72 38,78 26,70L4,76Z', '#FFFDF7') + P('M18,60C28,56 44,58 54,50C50,64 36,70 26,70L4,76Z', '#D7D2DA') + P('M79,14L100,18L80,23Z', '#E8A03A') + P('M56,14C62,4 74,6 79,13C72,10 64,12 56,14Z', '#EDBE8A') + `<circle cx="72" cy="16" r="3" fill="#2A1715"/>`;
  // Three heaps of stones mark three ways. They look alike on purpose.
  const cairn = E(65, 122, 56, 8, '#3A1F33', 'opacity=".25"') + P('M12,120C10,102 26,92 44,92L88,92C108,92 120,104 118,120Z', '#B98570') + P('M12,120C10,102 26,92 44,92C34,104 32,112 36,120Z', '#8E5F52') + P('M28,94C26,76 40,66 62,66C86,66 102,76 100,94Z', '#CFA38C') + P('M28,94C26,76 40,66 62,66C48,76 44,86 46,94Z', '#A5786A') + P('M40,68C40,52 50,44 66,44C82,44 90,54 88,68Z', '#B98570') + P('M50,46C50,34 58,28 68,28C78,28 82,36 80,46Z', '#DDB299') + E(66, 22, 9, 8, '#A5786A');
  const puddle = E(110, 34, 104, 28, '#8E5A41') + E(110, 32, 96, 24, '#5E93A6') + E(96, 26, 62, 13, '#8CC0CB') + E(80, 22, 26, 5, '#DDF1F1') + E(158, 38, 18, 4, '#BFE0E3');
  const roll = (c, d) => E(74, 52, 66, 7, '#3A1F33', 'opacity=".25"') + P('M20,12H118C134,12 134,52 118,52H20Z', c) + P('M20,36H126C125,46 122,52 118,52H20Z', d, 'opacity=".7"') + E(20, 32, 11, 20, d) + L('M20,20a8,12 0 1 0 5,12a5,7 0 1 0 -6,5', '#FFF3DB', 2.8) + L('M46,13V51M96,13V51', '#F2C14E', 5) + L('M60,24h24M60,38h24', '#FFF3DB', 3, 'stroke-dasharray="4 6"');
  const small = rng(12); const young = acacia(small, 170, 244, 190, { trunk: '#6B4A3C', dark: '#3F6B4B', mid: '#6C9B5C', light: '#A9C46B' }) + [110, 160, 190, 240].map((x) => tuft(small, x, 248, 26, ['#5C8650', '#86AB5C', '#A9C46B'], 7)).join('');
  const pot = L('M10,96L62,4L114,96M62,4V30', '#6B4433', 7) + L('M62,28V46', '#4a322c', 4) + P('M32,50C26,76 38,92 62,92C86,92 98,76 92,50Z', '#4A3B40') + P('M32,50C26,76 38,92 62,92C48,84 42,68 44,50Z', '#2F2529') + E(62, 50, 31, 7, '#6A565C') + E(62, 50, 24, 4.5, '#E3B06A') + L('M34,54C40,40 84,40 90,54', '#2F2529', 3.4);
  const lantern = L('M30,4V14M16,30C16,6 44,6 44,30', '#4a322c', 4) + P('M12,30H48L44,42H16Z', '#8C2F2A') + P('M15,42H45L49,82H11Z', '#FFD27A') + P('M30,48C38,58 40,64 36,72C34,78 26,78 24,72C20,64 28,58 30,48Z', '#F2762E') + L('M15,42L11,82M45,42L49,82M30,42V50', '#8C2F2A', 4) + P('M8,82H52L48,94H12Z', '#8C2F2A');
  const raincloud = [[70, 70, 52, 34], [130, 50, 60, 42], [200, 58, 62, 40], [256, 74, 46, 30], [160, 82, 110, 26]].map(([x, y, a, b]) => E(x, y, a, b, '#6F7891')).join('') + [[118, 40, 40, 22], [190, 46, 44, 24], [70, 60, 32, 18]].map(([x, y, a, b]) => E(x, y, a, b, '#97A0B4')).join('');
  const moon = '<circle cx="50" cy="50" r="42" fill="#FFF6DC"/><circle cx="36" cy="42" r="8" fill="#EADFC0"/><circle cx="60" cy="62" r="11" fill="#EADFC0"/><circle cx="62" cy="32" r="5" fill="#EADFC0"/>';
  const letter = P('M8,18H132V96H8Z', '#FFF3DB') + P('M8,18L70,66L132,18V28L70,78L8,28Z', '#E6C89A') + L('M8,18H132V96H8ZM8,18L70,66L132,18', '#A9500F', 4) + '<circle cx="70" cy="64" r="15" fill="#E8851C"/><circle cx="66" cy="59" r="4.5" fill="#FFE2A0"/>';
  return {
    woodpile: g(172, 92, wood), beetle: svg(84, 60, `<g filter="url(#soft)">${beetle}</g>`), drill: g(176, 142, drill), milk: g(90, 120, milk), water: g(112, 130, water), bowl: g(120, 72, bowl), tree_dry: g(280, 336, dead), tortoise: svg(166, 90, `<g filter="url(#soft)">${tortoise}</g>`), bird: svg(104, 92, `<g filter="url(#soft)">${bird}</g>`),
    cairn: g(130, 132, cairn), step: g(110, 44, E(55, 25, 50, 16, '#8A5646', 'opacity=".5"') + P('M6,20C10,8 34,4 58,5C84,5 104,11 104,20C104,31 82,35 54,35C26,35 4,31 6,20Z', '#F3D3A8') + P('M6,20C4,31 26,35 54,35C82,35 104,31 104,20C98,27 78,30 54,30C30,30 12,27 6,20Z', '#C98F6B') + L('M30,15q14,-4 30,-3', '#FFF0D2', 4)), puddle: g(220, 66, puddle, 'soft'), roll_blue: g(150, 62, roll('#2F63A8', '#1F4478')), roll_red: g(150, 62, roll('#B5392B', '#7E2320')), tree_young: g(340, 256, young), pot: g(124, 102, pot), lantern: svg(60, 100, `<g filter="url(#soft)">${lantern}</g>`), raincloud: svg(320, 116, `<g filter="url(#b2)">${raincloud}</g>`), moon: svg(100, 100, moon), letter: g(140, 106, letter, 'soft'), aqal_plain: aqal(true),
  };
}

/** A whole character standing still, for pictures. */
export const still = (id, x, y, s, { eyes = 'open', mouth = 'smile', flip = false, turn = {}, joined = false } = {}) => { const c = characters[id];
  // `joined`: a part also follows the parts it hangs on, as in the game.
  const bend = (p, a) => { for (let q = p; q; q = joined ? c.parts.find((o) => o.name === q.parent) : undefined) if (turn[q.name]) a = `<g transform="rotate(${turn[q.name]} ${q.pivot[0]} ${q.pivot[1]})">${a}</g>`; return a; };
  return `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s}) translate(${-c.feet[0]} ${-c.feet[1]})">${c.parts.filter((p) => !(p.name === 'load' || p.name === 'cloth')).map((p) => { const a = p.alts ? p.alts[p.name === 'eyes' ? eyes : mouth] ?? Object.values(p.alts)[0] : p.art; return bend(p, a); }).join('')}</g>`; };

const inner = (s) => s.replace(/^<svg[^>]*><defs>.*?<\/defs>/s, '').replace(/<\/svg>$/, '');
/** A finished drawing inside another one. */
export const at = (s, x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})">${inner(s)}</g>`;
/** A framed picture: sky, hills, ground and whatever stands on it. */
export function cardMaker(tuft, grass = ['#5C8650', '#86AB5C', '#A9C46B']) { const w = 360, h = 264;
  return (sky, hill, ground, body, seed, behind = '') => { const r = rng(seed);
    const back = P(`M0,150C50,120 90,124 140,140C190,112 260,110 ${w},142V${h}H0Z`, hill) + P(`M0,176C90,164 220,170 ${w},160V${h}H0Z`, ground) + Array.from({ length: 16 }, () => tuft(r, r.range(0, w), r.range(176, 200), r.range(8, 16), grass, 5)).join('');
    return svg(w, h, `<clipPath id="c"><rect x="8" y="8" width="${w - 16}" height="${h - 16}" rx="22"/></clipPath><rect x="2" y="4" width="${w - 4}" height="${h - 6}" rx="28" fill="#7A3A12"/><rect x="2" y="1" width="${w - 4}" height="${h - 7}" rx="28" fill="#FFF3DB"/><g clip-path="url(#c)"><rect width="${w}" height="${h}" fill="url(#k)"/>${behind}<g filter="url(#soft)">${back}${body(r)}</g></g>`, lin('k', sky)); };
}

/** The story of the goat that got lost: four pictures, and one that does not belong. */
export function storyCards({ acacia, tuft, rocks, aqal, xero }) {
  const G = { trunk: '#6B4A3C', dark: '#3F6B4B', mid: '#5F8F57', light: '#9DBB6A' };
  const card = cardMaker(tuft);
  const prints = (list, c = '#A85E3E') => list.map(([x, y]) => E(x, y, 5, 2.6, c, 'opacity=".75"') + E(x + 9, y + 6, 5, 2.6, c, 'opacity=".75"')).join('');
  const day = [[0, '#8FC1D4'], [.45, '#D9E6DC'], [.7, '#F8CFA9']];
  const search = (goat) => card(day, '#A7BC93', '#DB9A68', (r) => prints([[18, 226], [52, 236], [88, 228]]) + goat + Array.from({ length: 16 }, (_, i) => E(286 + Math.cos(i) * 40, 178 + Math.sin(i * 2) * 26, 24, 20, r.pick(['#3F7346', '#4E8550', '#6FA45A']))).join('') + [250, 280, 320].map((x) => tuft(r, x, 214, 26, ['#3F6F45', '#7FA95A', '#5C8650'], 6)).join('') + still('nirig', 122, 238, 0.62, { eyes: 'think', mouth: 'hm', turn: { neck: 14, legNF: -20, legFB: 16 } }), 5);
  return {
    // At dawn the gate of thorn branches stands open, and one goat walks off.
    story_goat_gone: card([[0, '#8E86B8'], [.35, '#E7A9A6'], [.62, '#FFD9A0']], '#9A93A0', '#CF8F68', () => still('goat_black', 58, 196, 0.5, { eyes: 'closed' }) + still('goat_spotted', 122, 190, 0.5, { eyes: 'closed', flip: true }) + at(xero, -90, 150, 0.52) + prints([[190, 232], [216, 226]]) + still('goat_white', 272, 236, 0.72, { turn: { legNF: -22, legFB: -18, legNB: 18, legFF: 18 } }), 3, E(214, 122, 58, 52, '#FFE9B0', 'opacity=".55"') + E(214, 120, 25, 25, '#FFF6D6')),
    story_nirig_search: search(still('goat_white', 306, 176, 0.42, { eyes: 'happy' })),
    story_nirig_wave: search(still('goat_white', 300, 158, 0.52, { eyes: 'happy', mouth: 'open', turn: { ear: -20 } })),
    story_under_tree: card(day, '#A7BC93', '#DB9A68', (r) => acacia(r, 232, 214, 186, G) + E(236, 222, 92, 13, '#7A4634', 'opacity=".35"') + still('goat_white', 262, 232, 0.62, { eyes: 'happy', mouth: 'open', flip: true }) + still('nirig', 98, 240, 0.56, { eyes: 'happy', mouth: 'open', turn: { neck: 8 } }), 8),
    // In the evening they are both back at the house.
    story_home: card([[0, '#3E4A86'], [.4, '#A06C98'], [.68, '#F2A277']], '#6E6488', '#B77558', () => `<circle cx="306" cy="46" r="17" fill="#FFF6DC"/>` + [[40, 30], [110, 22], [200, 44], [250, 24]].map(([x, y]) => E(x, y, 2.4, 2.4, '#FFF6DC')).join('') + at(aqal(), 14, 40, 0.5) + still('nirig', 292, 238, 0.52, { eyes: 'happy', flip: true }) + still('goat_white', 206, 244, 0.52, { eyes: 'happy', flip: true }), 11),
    story_dance: card([[0, '#151C48'], [.5, '#2F3F7C'], [.75, '#6B5C8C']], '#28345F', '#6A4A58', (r) => Array.from({ length: 26 }, () => E(f1(r.range(10, 350)), f1(r.range(10, 120)), 1.6, 1.6, '#FFF3DC')).join('') + E(180, 206, 120, 40, '#FFA94D', 'opacity=".3"') + rocks(r, 180, 226, 60, ['#A8877A', '#6c5450']) + P('M180,222C152,220 148,192 164,170C168,180 172,180 172,170C170,152 178,136 188,120C188,142 210,160 210,190C210,212 198,222 180,222Z', '#F2762E') + P('M181,221C164,219 164,200 174,186C178,194 182,188 184,178C196,192 200,214 181,221Z', '#FFD66B') + still('child', 80, 240, 0.62, { eyes: 'happy', mouth: 'open', turn: { armN: 138, armF: -140, legN: 10, legF: -14 } }) + still('goat_black', 288, 236, 0.66, { eyes: 'happy', mouth: 'open', flip: true, turn: { legNF: -40, legFF: -26 } }), 14),
  };
}

const icon = (s) => svg(100, 100, s); const plum = '#7A2E5D', amber = '#E8851C', teal = '#1F6F78';
export const moreIcons = {
  ico_fire: icon('<path d="M50,92C22,90 18,60 32,38C37,48 43,48 42,38C40,24 50,12 60,4C60,26 82,42 82,62C82,82 68,92 50,92Z" fill="#DE5239"/><path d="M51,90C34,88 34,68 44,54C47,62 53,58 54,48C66,60 72,84 51,90Z" fill="#F2B63C"/>'),
  ico_camel: icon('<path d="M10,82V56C10,40 24,40 32,26C42,40 58,40 60,50C68,50 68,36 68,24C68,12 84,10 92,20L90,28L78,30C80,48 78,58 70,64V82H60V66H26V82Z" fill="#C98D58" stroke="#7A2E5D" stroke-width="5" stroke-linejoin="round"/><circle cx="78" cy="20" r="3" fill="#3A1F33"/>'),
  ico_bird: icon('<path d="M8,74L30,62C20,44 38,30 52,36C62,28 58,16 70,10C82,8 88,18 82,30C78,44 78,72 50,74C36,76 28,72 8,74Z" fill="#fff" stroke="#7A2E5D" stroke-width="5" stroke-linejoin="round"/><path d="M84,16L98,22L84,26Z" fill="#E8851C"/><circle cx="74" cy="20" r="3.4" fill="#3A1F33"/><path d="M44,76V92M56,74V92" stroke="#E8851C" stroke-width="5" stroke-linecap="round"/>'),
  ico_rain: icon(`<path d="M24,56C6,56 6,32 24,32C28,10 60,8 66,28C90,24 94,56 74,56Z" fill="#6F7891"/><path d="M30,66l-7,18M50,66l-7,22M70,66l-7,18" stroke="#3FA3C4" stroke-width="8" stroke-linecap="round"/>`),
  ico_story: icon(`<rect x="8" y="24" width="46" height="56" rx="8" fill="#F2B63C" stroke="${plum}" stroke-width="6" transform="rotate(-10 31 52)"/><rect x="44" y="20" width="46" height="60" rx="8" fill="#fff" stroke="${plum}" stroke-width="6" transform="rotate(7 67 50)"/><circle cx="72" cy="40" r="6" fill="${amber}"/><path d="M50,68L62,50L72,62L78,56L86,72Z" fill="${teal}"/>`),
  ico_build: icon(`<path d="M8,80C7,50 22,34 40,34C58,34 73,50 72,80Z" fill="#B27A48"/><path d="M9,64Q40,54 71,64" stroke="#8C2F2A" stroke-width="6" fill="none"/><path d="M31,80C31,64 35,58 40,58C45,58 49,64 49,80Z" fill="#3A2022"/><path d="M76,10V42M60,26H92" stroke="${plum}" stroke-width="10" stroke-linecap="round"/>`),
  ico_quest: icon(`<path d="M50,6L61,34L91,36L68,55L76,84L50,68L24,84L32,55L9,36L39,34Z" fill="${amber}" stroke="${plum}" stroke-width="5" stroke-linejoin="round"/><circle cx="36" cy="93" r="5" fill="${plum}"/><circle cx="50" cy="93" r="5" fill="${plum}"/><circle cx="64" cy="93" r="5" fill="${plum}"/>`),
  ico_sun: icon(`<circle cx="50" cy="50" r="20" fill="${amber}"/><path d="M50,8V20M50,80V92M8,50H20M80,50H92M20,20L29,29M71,71L80,80M80,20L71,29M29,71L20,80" stroke="${amber}" stroke-width="8" stroke-linecap="round"/>`),
  ico_moon: icon('<path d="M62,10C36,14 20,34 24,58C28,80 54,94 78,80C54,78 40,58 44,38C46,26 52,16 62,10Z" fill="#2F4A8C"/><circle cx="76" cy="32" r="5" fill="#E8851C"/><circle cx="64" cy="54" r="3.6" fill="#E8851C"/>'),
  ico_letter: icon(`<path d="M8,24H92V78H8Z" fill="#fff" stroke="${plum}" stroke-width="7" stroke-linejoin="round"/><path d="M10,27L50,56L90,27" stroke="${plum}" stroke-width="7" fill="none" stroke-linejoin="round"/><circle cx="50" cy="56" r="9" fill="${amber}"/>`),
  ico_stop: icon(`<rect x="24" y="24" width="52" height="52" rx="10" fill="#B5392B"/>`),
  ico_check: icon(`<path d="M16,54L40,78L86,24" stroke="${teal}" stroke-width="14" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`),
  ico_trash: icon(`<path d="M18,28H82M40,26V14H60V26M27,30L32,88H68L73,30M44,44V74M56,44V74" stroke="${plum}" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`),
  hand: svg(100, 120, '<path d="M36,112C24,98 14,84 10,72C8,62 20,58 26,68L34,78V20C34,6 52,6 52,20V52C54,44 66,46 66,54C70,48 80,50 80,58C86,54 94,58 94,66C96,88 90,102 82,112Z" fill="#FFF3DB" stroke="#3A1F33" stroke-width="6" stroke-linejoin="round"/>'),
};
