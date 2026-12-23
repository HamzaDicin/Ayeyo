/** How well a child knows one phrase. Days are local dates written as YYYY-MM-DD. */
export interface Memory { strength: number; days: string[]; due: string; seen: number }

/** Days to wait after reaching each strength. */
const WAIT = [0, 0, 1, 3, 7, 14];
export const MAX = 5;
/** Correct first tries on this many different days make a phrase learned. */
export const LEARNED_DAYS = 3;

export const fresh = (): Memory => ({ strength: 0, days: [], due: '', seen: 0 });
export const learned = (m: Memory | undefined): boolean => (m?.days.length ?? 0) >= LEARNED_DAYS;
export const today = (d = new Date()): string => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export function addDays(day: string, n: number): string {
  const [y, m, d] = day.split('-').map(Number) as [number, number, number];
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
}

export function record(m: Memory, firstTry: boolean, day: string): Memory {
  const seen = m.seen + 1;
  if (!firstTry) return { ...m, seen, strength: Math.max(0, m.strength - 1), due: day };
  // Days are only ever added, so a learned phrase stays learned. A learned phrase needs no more days.
  const days = m.days.includes(day) || learned(m) ? m.days : [...m.days, day].sort();
  // Past strength 2, only a phrase that was due gets stronger: repeating it all afternoon does not help.
  if (m.strength >= 2 && day < m.due) return { ...m, seen, days };
  const strength = Math.min(MAX, m.strength + 1);
  return { strength, days, seen, due: addDays(day, WAIT[strength]!) };
}

/** Phrases met before that need practice today, weakest first. `can` lists what the scene is able to ask. */
export function comeBack(all: Record<string, Memory>, can: readonly string[], day: string, max: number): string[] {
  return can.filter((id) => { const m = all[id]; return m && m.seen > 0 && m.due <= day; }).sort((a, b) => all[a]!.strength - all[b]!.strength).slice(0, max);
}

/** Wrong choices for an answer. `near` says how similar each one is (0 to 1). A stronger phrase gets more choices, and closer ones. */
export function pickWrong(near: Record<string, number>, strength: number): string[] {
  const all = Object.keys(near).sort((a, b) => near[a]! - near[b]!);
  const count = Math.min(all.length, 1 + Math.floor(strength / 2));
  const start = Math.round((Math.min(strength, MAX) / MAX) * (all.length - count));
  return all.slice(start, start + count).reverse();
}
