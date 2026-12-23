import type { Child } from '../save/model';

export const finished = (c: Child): number => Object.values(c.levels).filter((l) => l.done > 0).length;
/** Finished levels needed for each of the 5 stages of the nirig. Two come in the first land, one in each of the last lands. */
const NEED = [0, 2, 6, 14, 24] as const;
export const stage = (finished: number): number => NEED.filter((n) => finished >= n).length;
