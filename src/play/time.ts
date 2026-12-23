import type { Child } from '../save/model';

const of = (c: Child, day: string) => (c.played?.day === day ? c.played : { day, sec: 0, extra: 0 });
export function tick(c: Child, sec: number, day: string): void { const p = of(c, day); c.played = { ...p, sec: p.sec + sec }; }
/** `limit` in minutes; 0 means no limit. */
export const isOver = (c: Child, limit: number, day: string): boolean => { const p = of(c, day); return limit > 0 && p.sec >= limit * 60 + p.extra; };
/** A parent allows some more minutes from now on, today only. */
export function more(c: Child, limit: number, minutes: number, day: string): void { const p = of(c, day); c.played = { ...p, extra: Math.max(p.extra, p.sec - limit * 60) + minutes * 60 }; }
