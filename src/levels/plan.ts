import { comeBack, pickWrong, type Memory } from '../learn/memory';
import { approved } from '../content';
import type { Step } from '../learn/session';

/** Levels that can be played in this version. */
export const BUILT = ['reerka_1', 'reerka_2', 'reerka_3', 'reerka_4', 'reerka_5', 'reerka_6'] as const;
export type LevelId = (typeof BUILT)[number];
const STORY = [1, 2, 3, 4].map((n) => `story_reerka_${n}`) as [string, string, string, string];

/** The order of a first visit. A phrase is acted out by the nirig the first time it comes. Phrases that are not approved yet are left out. */
const SCRIPT: Record<LevelId, { asks: string[]; /** Weak phrases this scene can bring back. */ can: string[]; /** A story is told in order first, and nobody acts it out: that would give it away. */ story?: number }> = {
  reerka_1: { asks: ['kaalay', 'fadhiiso', 'kaalay', 'istaag', 'fadhiiso', 'aad_u_fiican', 'istaag', 'kaalay', 'fadhiiso', 'aad_u_fiican'], can: ['kaalay', 'fadhiiso', 'istaag', 'aad_u_fiican'] },
  reerka_2: { asks: ['riyaha_raadi', 'rida_cad', 'rida_madow', 'kaalay', 'rida_cad', 'istaag', 'riyaha_raadi', 'rida_madow', 'rida_cad', 'rida_madow'], can: ['kaalay', 'istaag', 'fadhiiso'] },
  reerka_3: { asks: ['rida_lis', 'caano_ii_keen', 'dabka_shid', 'rida_cad', 'caano_ii_keen', 'rida_lis', 'fadhiiso', 'dabka_shid', 'rida_madow', 'caano_ii_keen'], can: ['kaalay'] },
  reerka_4: { asks: ['geela_eeg', 'laxda_cas', 'riyaha_raadi', 'caano_ii_keen', 'nirigga_caano', 'laxda_cas', 'biyo_ii_keen', 'geela_eeg', 'caano_ii_keen', 'nirigga_caano'], can: ['kaalay'] },
  reerka_5: { asks: ['toos_u_soco', 'midig_u_leexo', 'bidix_u_leexo', 'midig_u_leexo', 'geedka_cagaaran', 'dabka_shid', 'aqalka_gal', 'derinta_buluug', 'geedka_cagaaran', 'aqalka_gal'], can: ['kaalay'] },
  reerka_6: { asks: [...STORY, STORY[2], STORY[0], STORY[3], STORY[1]], can: [], story: 4 },
};

export function plan(level: LevelId, memory: Record<string, Memory>, day: string, random: () => number = Math.random): Step[] {
  const { can, story = 0 } = SCRIPT[level]; const asks = SCRIPT[level].asks.filter(approved); let order = [...asks];
  const met = (id: string) => (memory[id]?.strength ?? 0) >= 2;
  // Later visits: a new order, so the child listens instead of remembering.
  if (asks.every(met)) order = [...asks.slice(0, story), ...shuffle(asks.slice(story), random, asks[story - 1])];
  // Weak phrases that the script leaves out come back in the second half.
  for (const id of comeBack(memory, can.filter((c) => !asks.includes(c)), day, 2)) order.splice(Math.ceil(order.length / 2), 0, id);
  const seen = new Set<string>();
  return order.map((phrase) => { const first = !seen.has(phrase); seen.add(phrase); return first && !story && !memory[phrase]?.strength ? { phrase, intro: true } : { phrase }; });
}

export interface Challenge { level: LevelId; phrases: string[] }
/** The daily quest: three short visits to finished levels, for the phrases that need it most. The same all day. */
export function quest(memory: Record<string, Memory>, finished: readonly LevelId[], day: string): Challenge[] {
  const random = dice(day); const levels = finished.filter((l) => !SCRIPT[l].story); if (levels.length < 2) return [];
  const mixed = levels.map((l) => [random(), l] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  const need = Object.keys(memory).filter((id) => memory[id]!.seen > 0).map((id) => [id, (memory[id]!.due <= day ? 0 : 10) + memory[id]!.strength + random()] as const).sort((a, b) => a[1] - b[1]).map((x) => x[0]);
  const used = new Set<string>(); const out: Challenge[] = [];
  for (let i = 0; i < mixed.length * 3 && out.length < 3; i++) {
    const level = mixed[i % mixed.length]!; const can = need.filter((id) => !used.has(id) && approved(id) && SCRIPT[level].asks.includes(id));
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
/** A random order without the same phrase twice in a row. */
function shuffle(list: string[], random: () => number, before?: string): string[] {
  for (let tries = 0; tries < 60; tries++) {
    const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [a[i], a[j]] = [a[j]!, a[i]!]; }
    if (a.every((v, i) => v !== (i ? a[i - 1] : before))) return a;
  }
  return list;
}

/** How easily each animal is mixed up with the one she asks for. */
const GOATS = {
  rida_cad: { right: 'goat_white', near: { goat_spotted: 0.9, sheep_blackhead: 0.6, goat_black: 0.3, sheep_red: 0.1 } },
  rida_madow: { right: 'goat_black', near: { goat_spotted: 0.9, sheep_blackhead: 0.6, sheep_red: 0.3, goat_white: 0.2 } },
} as const;
export type GoatPhrase = keyof typeof GOATS;
export const isGoatPhrase = (id: string): id is GoatPhrase => id in GOATS;
export const goatsFor = (id: GoatPhrase, strength: number): { right: string; wrong: string[] } => ({ right: GOATS[id].right, wrong: pickWrong(GOATS[id].near, strength) });
