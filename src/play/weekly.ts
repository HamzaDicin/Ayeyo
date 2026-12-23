import home from '../../content/home.json';
import { approved } from '../content';
import type { Memory } from '../learn/memory';

/** One phrase the child already understands, to use at home this week. Weeks start on Monday. */
export function suggestion(memory: Record<string, Memory>, day: string): string | undefined {
  const known = Object.keys(home).filter((id) => approved(id) && (memory[id]?.strength ?? 0) >= 2); if (!known.length) return undefined;
  // 1970-01-05 was a Monday.
  return known[Math.floor((Date.parse(`${day}T00:00:00Z`) / 864e5 - 4) / 7) % known.length];
}
