import { fresh, MAX, type Memory } from '../learn/memory';
import { VOICES, type Voice } from '../voice/voices';

export const LANGS = ['en', 'fr'] as const;
export type Lang = (typeof LANGS)[number];
export interface LevelSave { done: number }
export interface Child { memory: Record<string, Memory>; levels: Record<string, LevelSave>; beads: number; found: string[]; /** A level left halfway. */ place?: { level: string; session: unknown } }
export interface Settings { lang?: Lang; voice: Voice; music: boolean }
export interface Save { version: 1; active: number; profiles: Child[]; settings: Settings }

export const MAX_CHILDREN = 3;
const emptyChild = (): Child => ({ memory: {}, levels: {}, beads: 0, found: [] });
export const emptySave = (): Save => ({ version: 1, active: 0, profiles: [emptyChild()], settings: { voice: 'ayeeyo', music: true } });

const obj = (x: unknown): Record<string, unknown> => (x && typeof x === 'object' && !Array.isArray(x) ? (x as Record<string, unknown>) : {});
const count = (x: unknown, max = 1e6): number => (typeof x === 'number' && Number.isFinite(x) ? Math.min(max, Math.max(0, Math.floor(x))) : 0);
const DAY = /^\d{4}-\d\d-\d\d$/;
const words = (x: unknown): string[] => (Array.isArray(x) ? x.filter((v): v is string => typeof v === 'string') : []);

function child(x: unknown): Child {
  const o = obj(x); const c = emptyChild(); c.beads = count(o.beads); c.found = words(o.found);
  for (const [id, raw] of Object.entries(obj(o.memory))) {
    if (!raw) continue; const m = obj(raw);
    c.memory[id] = { ...fresh(), strength: count(m.strength, MAX), seen: count(m.seen), due: typeof m.due === 'string' && DAY.test(m.due) ? m.due : '', days: words(m.days).filter((d) => DAY.test(d)) };
  }
  for (const [id, raw] of Object.entries(obj(o.levels))) c.levels[id] = { done: count(obj(raw).done) };
  const p = obj(o.place); if (typeof p.level === 'string') c.place = { level: p.level, session: p.session };
  return c;
}
/** Turns anything read from storage into a usable save, keeping all that makes sense. */
export function repair(x: unknown): Save {
  const o = obj(x); const s = emptySave();
  if (Array.isArray(o.profiles) && o.profiles.length) s.profiles = o.profiles.slice(0, MAX_CHILDREN).map(child);
  const a = count(o.active); s.active = a < s.profiles.length ? a : 0;
  const t = obj(o.settings);
  if (LANGS.includes(t.lang as Lang)) s.settings.lang = t.lang as Lang;
  if (VOICES.includes(t.voice as Voice)) s.settings.voice = t.voice as Voice;
  if (typeof t.music === 'boolean') s.settings.music = t.music;
  return s;
}
