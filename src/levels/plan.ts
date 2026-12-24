import { comeBack, pickWrong, type Memory } from '../learn/memory';
import { approved } from '../content';
import type { Step } from '../learn/session';

/** Levels that can be played in this version, in the order of travel. */
export const BUILT = ['reerka_1', 'reerka_2', 'reerka_3', 'reerka_4', 'reerka_5', 'reerka_6', 'ceelka_1', 'ceelka_2', 'ceelka_3', 'ceelka_4', 'ceelka_5', 'ceelka_6', 'suuqa_1', 'suuqa_2', 'suuqa_3', 'suuqa_4', 'suuqa_5', 'suuqa_6',
  'xeebta_1', 'xeebta_2', 'xeebta_3', 'xeebta_4', 'xeebta_5', 'xeebta_6', 'jidka_1', 'jidka_2', 'jidka_3', 'jidka_4', 'jidka_5', 'jidka_6'] as const;
export type LevelId = (typeof BUILT)[number];
/** One phrase, or several that she says together as a list to remember. */
type Ask = string | string[];
interface Script { asks: Ask[]; /** Longer lists, once the child knows every phrase here. */ later?: Ask[]; /** Weak phrases this scene can bring back. */ can: string[]; /** A story is told in order first, and nobody acts it out: that would give it away. */ story?: number; /** The lists must be done in order. */ inOrder?: true }
/** Every sentence in order, and then some of them once more in another order. */
const story = (land: string, long = 4): Script => { const s = Array.from({ length: long }, (_, i) => `story_${land}_${i + 1}`); return { asks: [...s, s[2]!, s[0]!, s[long - 1]!, s[1]!], can: [], story: long }; };

/** The order of a first visit. A phrase is acted out by the nirig the first time it comes. Phrases that are not approved yet are left out. */
const SCRIPT: Record<LevelId, Script> = {
  reerka_1: { asks: ['kaalay', 'fadhiiso', 'kaalay', 'istaag', 'fadhiiso', 'aad_u_fiican', 'istaag', 'kaalay', 'fadhiiso', 'aad_u_fiican'], can: ['kaalay', 'fadhiiso', 'istaag', 'aad_u_fiican'] },
  reerka_2: { asks: ['riyaha_raadi', 'rida_cad', 'rida_madow', 'kaalay', 'rida_cad', 'istaag', 'riyaha_raadi', 'rida_madow', 'rida_cad', 'rida_madow'], can: ['kaalay', 'istaag', 'fadhiiso'] },
  reerka_3: { asks: ['rida_lis', 'caano_ii_keen', 'dabka_shid', 'rida_cad', 'caano_ii_keen', 'rida_lis', 'fadhiiso', 'dabka_shid', 'rida_madow', 'caano_ii_keen'], can: ['kaalay'] },
  reerka_4: { asks: ['geela_eeg', 'laxda_cas', 'riyaha_raadi', 'caano_ii_keen', 'nirigga_caano', 'laxda_cas', 'biyo_ii_keen', 'geela_eeg', 'caano_ii_keen', 'nirigga_caano'], can: ['kaalay'] },
  reerka_5: { asks: ['toos_u_soco', 'midig_u_leexo', 'bidix_u_leexo', 'midig_u_leexo', 'geedka_cagaaran', 'dabka_shid', 'aqalka_gal', 'derinta_buluug', 'geedka_cagaaran', 'aqalka_gal'], can: ['kaalay'] },
  reerka_6: story('reerka'),
  ceelka_1: { asks: ['ceelka_u_soco', 'xarigga_jiid', 'ceelka_u_soco', 'biyo_ii_keen', 'xarigga_jiid', 'istaag', 'biyo_ii_keen', 'ceelka_u_soco', 'xarigga_jiid', 'biyo_ii_keen'], can: ['kaalay', 'istaag'] },
  ceelka_2: { asks: ['hal_wadaan', 'laba_wadaan', 'hal_wadaan', 'biyo_ii_keen', 'saddex_wadaan', 'laba_wadaan', 'xarigga_jiid', 'saddex_wadaan', 'hal_wadaan', 'laba_wadaan'], can: ['kaalay'] },
  ceelka_3: { asks: ['afar_riyood', 'shan_wadaan', 'afar_riyood', 'lix_laxood', 'laba_wadaan', 'lix_laxood', 'shan_wadaan', 'afar_riyood'], can: ['kaalay', 'saddex_wadaan', 'hal_wadaan'] },
  ceelka_4: { asks: ['toddoba_dhagax', 'siddeed_koob', 'toddoba_dhagax', 'sagaal_haamood', 'siddeed_koob', 'ilaa_toban', 'sagaal_haamood'], can: ['kaalay', 'biyo_ii_keen'] },
  ceelka_5: { asks: ['geela_hore', 'dabadeed_riyaha', 'ugu_dambayn_idaha', ['geela_hore', 'dabadeed_riyaha', 'ugu_dambayn_idaha'], 'geela_eeg', ['dabadeed_riyaha', 'ugu_dambayn_idaha'], 'geela_eeg', ['geela_hore', 'dabadeed_riyaha', 'ugu_dambayn_idaha']], can: ['kaalay'], inOrder: true },
  ceelka_6: story('ceelka'),
  suuqa_1: { asks: ['aan_suuqa_aadno', 'subax_wanaagsan', 'iska_warran', 'subax_wanaagsan', 'nabad_gelyo', 'aan_suuqa_aadno', 'iska_warran', 'nabad_gelyo', 'subax_wanaagsan', 'nabad_gelyo'], can: ['kaalay'] },
  suuqa_2: { asks: ['timir_soo_iibso', 'rooti_soo_iibso', 'bariis_soo_iibso', ['timir_soo_iibso', 'rooti_soo_iibso'], 'mahadsanid', ['bariis_soo_iibso', 'timir_soo_iibso'], 'mahadsanid', ['rooti_soo_iibso', 'bariis_soo_iibso']],
    later: [['timir_soo_iibso', 'bariis_soo_iibso'], 'mahadsanid', ['timir_soo_iibso', 'rooti_soo_iibso', 'bariis_soo_iibso'], 'mahadsanid', ['timir_soo_iibso', 'rooti_soo_iibso', 'bariis_soo_iibso']], can: ['kaalay'] },
  suuqa_3: { asks: ['laba_cambe', 'muuska_jaalle', 'laba_cambe', 'dambiisha_buuxi', 'muuska_jaalle', 'timir_soo_iibso', 'dambiisha_buuxi', 'laba_cambe', 'muuska_jaalle'], can: ['kaalay'] },
  suuqa_4: { asks: ['waa_meeqa', 'lacagta_tiri', 'mahadsanid', 'waa_meeqa', 'lacagta_tiri', 'laba_cambe', 'mahadsanid', 'waa_meeqa', 'ilaa_toban'], can: ['kaalay'] },
  suuqa_5: { asks: ['shaah_ii_shub', 'sonkorta_iloobin', 'fadlan_biyo', ['shaah_ii_shub', 'sonkorta_iloobin'], 'rooti_soo_iibso', 'fadhiiso', ['shaah_ii_shub', 'sonkorta_iloobin', 'fadlan_biyo']],
    later: [['shaah_ii_shub', 'sonkorta_iloobin', 'rooti_soo_iibso'], 'fadhiiso', ['shaah_ii_shub', 'sonkorta_iloobin', 'fadlan_biyo', 'rooti_soo_iibso'], 'fadhiiso', ['shaah_ii_shub', 'sonkorta_iloobin', 'fadlan_biyo', 'rooti_soo_iibso']], can: ['kaalay'] },
  suuqa_6: story('suuqa'),
  xeebta_1: { asks: ['doonta_fuul', 'shiraaca_kor', 'shiraaca_deji', 'kaalay', 'doonta_fuul', 'shiraaca_deji', 'shiraaca_kor', 'fadhiiso', 'shiraaca_deji', 'doonta_fuul', 'shiraaca_kor'], can: [] },
  xeebta_2: { asks: ['toos_u_soco', 'midig_u_leexo', 'bidix_u_leexo', 'shiraaca_kor', 'midig_u_leexo', 'toos_u_soco', 'istaag', 'bidix_u_leexo', 'midig_u_leexo', 'toos_u_soco'], can: ['kaalay'] },
  xeebta_3: { asks: ['tartiib_u_soco', 'dhagaxa_ka_fogow', 'gadaal_u_noqo', 'midig_u_leexo', 'dhagaxa_ka_fogow', 'bidix_u_leexo', 'tartiib_u_soco', 'toos_u_soco', 'gadaal_u_noqo', 'dhagaxa_ka_fogow'], can: [] },
  xeebta_4: { asks: ['dabayl_dhacaysa', 'roob_daaya', 'dabayl_dhacaysa', 'qorraxdu_soo_baxday', 'shiraaca_deji', 'kalluun_soo_qabo', 'roob_daaya', 'tartiib_u_soco', 'qorraxdu_soo_baxday', 'kalluun_soo_qabo'], can: [] },
  xeebta_5: { asks: ['halkan_ku_joogso', 'dhagaxa_ka_fogow', 'dhakhso_kaalay', 'midig_u_leexo', 'halkan_ku_joogso', 'dabayl_dhacaysa', 'tartiib_u_soco', 'dhakhso_kaalay', 'xeebta_tag', 'halkan_ku_joogso', 'xeebta_tag'], can: ['bidix_u_leexo'] },
  xeebta_6: story('xeebta'),
  jidka_1: { asks: ['i_raac', 'geela_hoggaami', 'aamus_dhegayso', 'istaag', 'geela_hoggaami', 'i_raac', 'geela_eeg', 'aamus_dhegayso', 'toos_u_soco', 'geela_hoggaami'], can: [] },
  jidka_2: { asks: ['dayaxa_raac', 'xiddigaha_eeg', 'xiddigtu_xaggee', 'dayaxa_raac', 'saddex_xiddigood', 'kaalay', 'xiddigaha_eeg', 'xiddigtu_xaggee', 'ilaa_toban', 'saddex_xiddigood'], can: [] },
  jidka_3: { asks: ['xiddigta_dhalaalka', 'xiddigaha_isku_xir', 'maxaad_aragtaa', 'rida_madow', 'xiddigaha_isku_xir', 'maxaad_aragtaa', 'saddex_xiddigood', 'xiddigta_dhalaalka', 'laxda_cas', 'xiddigaha_isku_xir', 'maxaad_aragtaa'], can: [] },
  jidka_4: { asks: ['midig_kadib_toos', 'ha_baqin', 'bidix_u_leexo', 'midig_kadib_toos', 'xiddigta_dhalaalka', 'gadaal_u_noqo', 'ha_baqin', 'i_raac', 'midig_kadib_toos'], can: ['midig_u_leexo', 'toos_u_soco'] },
  jidka_5: { asks: ['dabka_shid', 'dabka_ag_fadhiiso', 'nirigga_dabool', 'shaah_ii_shub', 'dabka_ag_fadhiiso', 'ugu_dambayn_idaha', 'sheeko_ii_sheeg', 'biyo_ii_keen', 'nirigga_dabool', 'sheeko_ii_sheeg', 'habeen_wanaagsan'], can: [] },
  jidka_6: story('jidka', 5),
};
/** Approved phrases only; a list with one phrase left is not a list. */
const ready = (asks: Ask[]): string[][] => asks.map((a) => [a].flat().filter(approved)).filter((a) => a.length);
const phrasesOf = (level: LevelId): string[] => [...new Set(ready(SCRIPT[level].asks).flat())];

export function plan(level: LevelId, memory: Record<string, Memory>, day: string, random: () => number = Math.random): Step[] {
  const { can, story = 0, inOrder, later } = SCRIPT[level]; const all = phrasesOf(level); let order = ready(SCRIPT[level].asks);
  const met = (id: string) => (memory[id]?.strength ?? 0) >= 2;
  // Later visits: a new order, so the child listens instead of remembering.
  if (all.every(met)) { const asks = later ? ready(later) : order; order = [...asks.slice(0, story), ...shuffle(asks.slice(story), random, asks[story - 1], !inOrder)]; }
  // Weak phrases that the script leaves out come back in the second half.
  for (const id of comeBack(memory, can.filter((c) => !all.includes(c)), day, 2)) order.splice(Math.ceil(order.length / 2), 0, [id]);
  const seen = new Set<string>();
  return order.flatMap((group, i) => group.map((phrase) => {
    const first = !seen.has(phrase); seen.add(phrase); if (group.length > 1) return { phrase, list: i, ...(inOrder ? { inOrder } : {}) };
    return first && !story && !memory[phrase]?.strength ? { phrase, intro: true } : { phrase };
  }));
}
/** The longest list of a visit. */
export const listLength = (steps: readonly Step[]): number => Math.max(1, ...steps.filter((s) => s.list !== undefined).map((s) => steps.filter((q) => q.list === s.list).length));

export interface Challenge { level: LevelId; phrases: string[] }
/** The daily quest: three short visits to finished levels, for the phrases that need it most. The same all day. */
export function quest(memory: Record<string, Memory>, finished: readonly LevelId[], day: string): Challenge[] {
  const random = dice(day); const levels = finished.filter((l) => !SCRIPT[l].story); if (levels.length < 2) return [];
  const mixed = levels.map((l) => [random(), l] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  const need = Object.keys(memory).filter((id) => memory[id]!.seen > 0).map((id) => [id, (memory[id]!.due <= day ? 0 : 10) + memory[id]!.strength + random()] as const).sort((a, b) => a[1] - b[1]).map((x) => x[0]);
  const used = new Set<string>(); const out: Challenge[] = [];
  for (let i = 0; i < mixed.length * 3 && out.length < 3; i++) {
    const level = mixed[i % mixed.length]!; const can = need.filter((id) => !used.has(id) && approved(id) && phrasesOf(level).includes(id));
    // What the child knows well is only asked when nothing here needs practice.
    const due = can.filter((id) => memory[id]!.due <= day); const phrases = due.length ? due.slice(0, 2) : can.slice(0, 1);
    if (phrases.length) { phrases.forEach((id) => used.add(id)); out.push({ level, phrases }); }
  }
  return out;
}
/** Random numbers that are the same for the same text. */
function dice(text: string): () => number {
  let a = 7; for (const c of text) a = Math.imul(a ^ c.charCodeAt(0), 0x01000193);
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
/** A random order without the same phrase twice in a row. Lists stay together; `within` also mixes what is inside them. */
function shuffle(groups: string[][], random: () => number, before?: string[], within = true): string[][] {
  const mix = <T>(list: T[]): T[] => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [a[i], a[j]] = [a[j]!, a[i]!]; } return a; };
  for (let tries = 0; tries < 200; tries++) {
    const a = mix(groups).map((g) => (within ? mix(g) : g)); if (a.every((g, i) => { const last = i ? a[i - 1] : before; return !last || g[0] !== last[last.length - 1]; })) return a;
  }
  return groups;
}

/** How easily each animal is mixed up with the one she asks for. */
const GOATS = {
  rida_cad: { right: 'goat_white', near: { goat_spotted: 0.9, sheep_blackhead: 0.6, goat_black: 0.3, sheep_red: 0.1 } },
  rida_madow: { right: 'goat_black', near: { goat_spotted: 0.9, sheep_blackhead: 0.6, sheep_red: 0.3, goat_white: 0.2 } },
} as const;
export type GoatPhrase = keyof typeof GOATS;
export const isGoatPhrase = (id: string): id is GoatPhrase => id in GOATS;
export const goatsFor = (id: GoatPhrase, strength: number): { right: string; wrong: string[] } => ({ right: GOATS[id].right, wrong: pickWrong(GOATS[id].near, strength) });
