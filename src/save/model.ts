import { fresh, MAX, type Memory } from '../learn/memory';
import { VOICES, type Voice } from '../voice/voices';

export const LANGS = ['en', 'fr'] as const;
export type Lang = (typeof LANGS)[number];
export interface LevelSave { done: number }
export interface Child { memory: Record<string, Memory>; levels: Record<string, LevelSave>; beads: number; found: string[]; /** A level left halfway. */ place?: { level: string; session: unknown };
  name: string; /** Which animal stands for this child. */ face: number; /** Things built in the camp. */ built: string[]; /** Has seen how the wind took the beads. */ intro: boolean; played?: { day: string; sec: number; extra: number }; /** The three challenges of a day, and how many are done. */ quest?: { day: string; done: number; list: { level: string; phrases: string[] }[] } }
export interface Settings { lang?: Lang; voice: Voice; music: boolean; /** Minutes a day; 0 is no limit. */ limit: number; contrast: boolean }
export interface Save { version: 1; active: number; profiles: Child[]; settings: Settings }

export const MAX_CHILDREN = 3;
/** Pictures for the children, by number. */
export const FACES = ['goat', 'camel', 'bird'] as const;
export const LIMITS = [0, 15, 30, 45, 60] as const;
export const MAX_NAME = 20;
export const emptyChild = (): Child => ({ memory: {}, levels: {}, beads: 0, found: [], name: '', face: 0, built: [], intro: false });
export const emptySave = (): Save => ({ version: 1, active: 0, profiles: [emptyChild()], settings: { voice: 'ayeeyo', music: true, limit: 0, contrast: false } });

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
  if (typeof o.name === 'string') c.name = o.name.slice(0, MAX_NAME); const face = count(o.face); c.face = face < FACES.length ? face : 0; c.built = [...new Set(words(o.built))];
  // Whoever has played before knows the story already.
  c.intro = o.intro === true || Object.keys(c.levels).length > 0;
  const t = obj(o.played); if (typeof t.day === 'string' && DAY.test(t.day)) c.played = { day: t.day, sec: count(t.sec), extra: count(t.extra) };
  const q = obj(o.quest); if (typeof q.day === 'string' && DAY.test(q.day)) {
    const list = (Array.isArray(q.list) ? q.list : []).map(obj).filter((l) => typeof l.level === 'string' && words(l.phrases).length).map((l) => ({ level: l.level as string, phrases: words(l.phrases) }));
    if (list.length) c.quest = { day: q.day, done: count(q.done, list.length), list };
  }
  return c;
}
/** Turns anything read from storage into a usable save, keeping all that makes sense. */
export function repair(x: unknown): Save {
  const o = obj(x); const s = emptySave();
  if (Array.isArray(o.profiles) && o.profiles.length) s.profiles = o.profiles.slice(0, MAX_CHILDREN).map(child);
  // Letters are kept by picture, so no two children may have the same one.
  s.profiles.forEach((c, i) => { const used = s.profiles.slice(0, i).map((q) => q.face); if (used.includes(c.face)) c.face = FACES.findIndex((_, k) => !used.includes(k)); });
  const a = count(o.active); s.active = a < s.profiles.length ? a : 0;
  const t = obj(o.settings);
  if (LANGS.includes(t.lang as Lang)) s.settings.lang = t.lang as Lang;
  if (VOICES.includes(t.voice as Voice)) s.settings.voice = t.voice as Voice;
  if (typeof t.music === 'boolean') s.settings.music = t.music;
  if (LIMITS.includes(t.limit as 0)) s.settings.limit = t.limit as number;
  if (typeof t.contrast === 'boolean') s.settings.contrast = t.contrast;
  return s;
}
