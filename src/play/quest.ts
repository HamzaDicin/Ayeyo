import { BUILT, quest, type Challenge, type LevelId } from '../levels/plan';
import type { Child } from '../save/model';

export const QUEST_BEADS = 3;
/** Today's three challenges. Chosen once a day and kept, so the child can stop in between. */
export function questToday(c: Child, day: string): { done: number; list: Challenge[] } | undefined {
  const known = (l: { level: string }): boolean => BUILT.includes(l.level as LevelId);
  if (c.quest?.day !== day || !c.quest.list.every(known)) {
    const list = quest(c.memory, BUILT.filter((l) => c.levels[l]?.done), day); if (list.length < 3) return undefined;
    c.quest = { day, done: 0, list };
  }
  return c.quest as { day: string; done: number; list: Challenge[] };
}
