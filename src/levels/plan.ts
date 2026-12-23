import { comeBack, pickWrong, type Memory } from '../learn/memory';
import type { Step } from '../learn/session';

/** Levels that can be played in this version. */
export const BUILT = ['reerka_1', 'reerka_2'] as const;
export type LevelId = (typeof BUILT)[number];

/** The order of a first visit. A phrase is acted out by the nirig the first time it comes. */
const SCRIPT: Record<LevelId, { asks: string[]; /** Weak phrases this scene can bring back. */ can: string[] }> = {
  reerka_1: { asks: ['kaalay', 'fadhiiso', 'kaalay', 'istaag', 'fadhiiso', 'aad_u_fiican', 'istaag', 'kaalay', 'fadhiiso', 'aad_u_fiican'], can: ['kaalay', 'fadhiiso', 'istaag', 'aad_u_fiican'] },
  reerka_2: { asks: ['riyaha_raadi', 'rida_cad', 'rida_madow', 'kaalay', 'rida_cad', 'istaag', 'riyaha_raadi', 'rida_madow', 'rida_cad', 'rida_madow'], can: ['kaalay', 'istaag', 'fadhiiso'] },
};

export function plan(level: LevelId, memory: Record<string, Memory>, day: string, random: () => number = Math.random): Step[] {
  const { asks, can } = SCRIPT[level]; let order = [...asks];
  const met = (id: string) => (memory[id]?.strength ?? 0) >= 2;
  // Later visits: a new order, so the child listens instead of remembering.
  if (asks.every(met)) order = shuffle(order, random);
  // Weak phrases that the script leaves out come back in the second half.
  for (const id of comeBack(memory, can.filter((c) => !asks.includes(c)), day, 2)) order.splice(Math.ceil(order.length / 2), 0, id);
  const seen = new Set<string>();
  return order.map((phrase) => { const first = !seen.has(phrase); seen.add(phrase); return first && !memory[phrase]?.strength ? { phrase, intro: true } : { phrase }; });
}
/** A random order without the same phrase twice in a row. */
function shuffle(list: string[], random: () => number): string[] {
  for (let tries = 0; tries < 60; tries++) {
    const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [a[i], a[j]] = [a[j]!, a[i]!]; }
    if (a.every((v, i) => v !== a[i - 1])) return a;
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
