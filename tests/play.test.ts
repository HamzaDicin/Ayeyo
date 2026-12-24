import { describe, expect, it } from 'vitest';
import content from '../content/phrases.json';
import home from '../content/home.json';
import { sayings } from '../src/content';
import { questToday } from '../src/play/quest';
import { letterPath } from '../src/play/letter';
import { fresh, type Memory } from '../src/learn/memory';
import { BUILT, plan, quest } from '../src/levels/plan';
import { ITEMS, buy, canBuild, free } from '../src/play/camp';
import { stage } from '../src/play/companion';
import { isOver, more, tick } from '../src/play/time';
import { suggestion } from '../src/play/weekly';
import { emptyChild, repair, type Child } from '../src/save/model';
import { MemoryFiles } from '../src/save/files';
import { Store } from '../src/save/store';

const DAY = '2026-03-02'; const met = (strength: number, due = DAY): Memory => ({ ...fresh(), strength, due, seen: 3 });
const kid = (o: Partial<Child> = {}): Child => ({ ...emptyChild(), ...o });

describe('building the camp', () => {
  it('starts with nothing built, and beads buy things that stay', () => {
    const c = kid({ beads: 10 }); const it = ITEMS[0]!;
    expect(free(c)).toBe(10); expect(buy(c, it.id)).toBe(true);
    expect(c.built).toEqual([it.id]); expect(free(c)).toBe(10 - it.price); expect(c.beads).toBe(10);
  });
  it('never sells the same thing twice, on credit, or something unknown', () => {
    const it = ITEMS[0]!; const c = kid({ beads: it.price * 2 }); buy(c, it.id);
    expect(buy(c, it.id)).toBe(false); expect(buy(kid({ beads: it.price - 1 }), it.id)).toBe(false); expect(buy(c, 'palace')).toBe(false);
    expect(free(c)).toBe(it.price);
  });
  it('has something to build after the very first level, and more to come after the whole land', () => {
    expect(canBuild(kid({ beads: 3 }))).toBe(true); expect(canBuild(kid({ beads: 0 }))).toBe(false);
    expect(ITEMS.reduce((s, i) => s + i.price, 0)).toBeGreaterThan(5 * 3 + 5); expect(new Set(ITEMS.map((i) => i.id)).size).toBe(ITEMS.length);
  });
  it('never shows less than zero beads, even when prices change in an update', () => expect(free(kid({ beads: 1, built: ITEMS.map((i) => i.id) }))).toBe(0));
});

describe('the nirig grows', () => {
  it('through 5 stages, never back, and twice within the first land', () => {
    const all = Array.from({ length: 31 }, (_, n) => stage(n)); expect(new Set(all)).toEqual(new Set([1, 2, 3, 4, 5]));
    all.forEach((s, i) => i && expect(s).toBeGreaterThanOrEqual(all[i - 1]!)); expect(stage(0)).toBe(1); expect(stage(6)).toBe(3); expect(stage(30)).toBe(5);
  });
});

describe('daily quest', () => {
  const memory = Object.fromEntries(['kaalay', 'fadhiiso', 'istaag', 'riyaha_raadi', 'rida_cad', 'rida_madow', 'rida_lis', 'caano_ii_keen', 'dabka_shid'].map((id, i) => [id, met(i % 4)]));
  it('is three short challenges from finished levels, mixed', () => {
    const q = quest(memory, ['reerka_1', 'reerka_2', 'reerka_3'], DAY); expect(q).toHaveLength(3); expect(new Set(q.map((c) => c.level)).size).toBe(3);
    const asked = q.flatMap((c) => c.phrases); expect(new Set(asked).size).toBe(asked.length); for (const c of q) expect(c.phrases.length).toBeGreaterThanOrEqual(1);
    for (const id of asked) expect(memory[id], id).toBeDefined();
  });
  it('stays the same all day and changes the next', () => {
    const levels = [...BUILT]; const of = (d: string) => JSON.stringify(quest(memory, levels, d)); expect(of(DAY)).toBe(of(DAY));
    expect(new Set(['2026-03-02', '2026-03-03', '2026-03-04', '2026-03-05', '2026-03-06'].map(of)).size).toBeGreaterThan(1);
  });
  it('asks the weakest phrases', () => { const m = { ...memory, kaalay: met(0), istaag: met(5, '2027-01-01') }; const a = quest(m, ['reerka_1', 'reerka_2'], DAY).flatMap((c) => c.phrases); expect(a).toContain('kaalay'); expect(a).not.toContain('istaag'); });
  it('is chosen once a day, so what the child learns on the way does not change it', () => {
    const c = kid({ memory: { ...memory }, levels: { reerka_1: { done: 1 }, reerka_2: { done: 1 }, reerka_3: { done: 1 } } }); const first = JSON.stringify(questToday(c, DAY)!.list);
    c.quest!.done = 1; for (const id of Object.keys(c.memory)) c.memory[id] = met(5, '2027-01-01'); expect(JSON.stringify(questToday(c, DAY)!.list)).toBe(first); expect(questToday(c, DAY)!.done).toBe(1);
    const again = repair({ profiles: [JSON.parse(JSON.stringify(c))] }).profiles[0]!; expect(again.quest).toEqual(c.quest);
    expect(questToday(c, '2026-03-03')!.done).toBe(0); expect(questToday(kid(), DAY)).toBeUndefined();
  });
  it('waits until there is something to mix', () => { expect(quest(memory, ['reerka_1'], DAY)).toEqual([]); expect(quest({}, [...BUILT], DAY)).toEqual([]); });
});

describe('the story', () => {
  const s = [1, 2, 3, 4].map((n) => `story_reerka_${n}`);
  it('is told in order first, on every visit', () => {
    expect(plan('reerka_6', {}, DAY).slice(0, 4).map((q) => q.phrase)).toEqual(s); const known = Object.fromEntries(s.map((id) => [id, met(4)]));
    for (let i = 0; i < 20; i++) { const p = plan('reerka_6', known, DAY).map((q) => q.phrase); expect(p.slice(0, 4)).toEqual(s); expect(p[4]).not.toBe(s[3]); }
  });
});

describe('the longest story', () => {
  const s = [1, 2, 3, 4, 5].map((n) => `story_jidka_${n}`);
  it('has five sentences, told in order first, and then mixed', () => { const p = plan('jidka_6', {}, DAY).map((q) => q.phrase); expect(p.slice(0, 5)).toEqual(s); expect(new Set(p.slice(5)).size).toBeGreaterThanOrEqual(3); const known = Object.fromEntries(s.map((id) => [id, met(4)])); for (let i = 0; i < 20; i++) { const q = plan('jidka_6', known, DAY).map((x) => x.phrase); expect(q.slice(0, 5)).toEqual(s); expect(q[5]).not.toBe(s[4]); } });
});

describe('time for today', () => {
  it('counts per day and starts again tomorrow', () => {
    const c = kid(); tick(c, 14 * 60, DAY); expect(isOver(c, 15, DAY)).toBe(false); tick(c, 60, DAY); expect(isOver(c, 15, DAY)).toBe(true); expect(isOver(c, 0, DAY)).toBe(false); expect(isOver(c, 15, '2026-03-03')).toBe(false);
    tick(c, 5, '2026-03-03'); expect(c.played).toMatchObject({ day: '2026-03-03', sec: 5 });
  });
  it('lets a parent give a little more', () => { const c = kid(); tick(c, 20 * 60, DAY); more(c, 15, 10, DAY); expect(isOver(c, 15, DAY)).toBe(false); tick(c, 10 * 60, DAY); expect(isOver(c, 15, DAY)).toBe(true); });
});

describe('idea of the week for home', () => {
  it('has an idea in English and French for every approved phrase of the first land', () => {
    const need = new Set([...content.phrases.filter((p) => p.reviewed).map((p) => p.id)]);
    for (const id of need) { const h = (home as Record<string, { english: string; french: string }>)[id]; expect(h, id).toBeDefined(); expect(h!.english).not.toBe(''); expect(h!.french).not.toBe(''); }
    for (const id of Object.keys(home)) expect(sayings.get(id), id).toBeDefined();
  });
  it('is a phrase the child knows, the same all week, another next week', () => {
    const m = { kaalay: met(3), fadhiiso: met(2), istaag: met(0), rida_cad: met(4) };
    expect(suggestion(m, '2026-03-02')).toBe(suggestion(m, '2026-03-08')); expect(suggestion(m, '2026-03-02')).not.toBe(suggestion(m, '2026-03-09'));
    for (let w = 1; w < 28; w++) expect(suggestion(m, `2026-02-${String(w).padStart(2, '0')}`)).not.toBe('istaag');
    expect(suggestion({}, DAY)).toBeUndefined();
  });
});

describe('children on this phone', () => {
  it('up to 3, each with their own progress and picture', async () => {
    const f = new MemoryFiles(); const s = await Store.open(f); s.child.beads = 5;
    expect(s.addChild('Ayaan')).toBe(true); expect(s.data.active).toBe(1); expect(s.child).toMatchObject({ name: 'Ayaan', beads: 0 }); expect(s.child.face).not.toBe(s.data.profiles[0]!.face);
    expect(s.addChild('')).toBe(true); expect(s.addChild('')).toBe(false); expect(new Set(s.data.profiles.map((c) => c.face)).size).toBe(3);
    await s.save(); const again = await Store.open(f); expect(again.data).toEqual(s.data); again.choose(0); expect(again.child.beads).toBe(5);
  });
  it('removing one keeps the others, and there is always one', async () => {
    const s = await Store.open(new MemoryFiles()); s.child.beads = 5; s.addChild('B'); s.child.beads = 7; await s.removeChild(0); expect(s.data.profiles).toHaveLength(1); expect(s.child.beads).toBe(7); await s.removeChild(0); expect(s.data.profiles).toHaveLength(1); expect(s.child.beads).toBe(0);
  });
  it('an old save from version 0.2 still opens with everything in it', () => {
    const old = { version: 1, active: 0, profiles: [{ memory: { kaalay: { strength: 2, days: ['2026-01-01'], due: '2026-01-02', seen: 3 } }, levels: { reerka_1: { done: 2 } }, beads: 4, found: ['reerka_1'] }], settings: { voice: 'hooyo', music: false } };
    const s = repair(old); expect(s.profiles[0]).toMatchObject(old.profiles[0]!); expect(s.profiles[0]).toMatchObject({ built: [], name: '', face: 0 }); expect(s.settings).toMatchObject({ voice: 'hooyo', music: false, limit: 0, contrast: false });
  });
  it('repairs strange new values', () => {
    const c = repair({ profiles: [{ built: [3, 'mat', 'mat'], name: 'x'.repeat(99), face: 77, played: 'no', quest: { day: 'x', done: 9 } }], settings: { limit: 7, contrast: 'yes' } });
    expect(c.profiles[0]).toMatchObject({ built: ['mat'], face: 0 }); expect(c.profiles[0]!.name.length).toBeLessThanOrEqual(20); expect(c.profiles[0]!.played).toBeUndefined(); expect(c.profiles[0]!.quest).toBeUndefined(); expect(c.settings).toMatchObject({ limit: 0, contrast: false });
  });
  it('a letter belongs to one child, and goes when that child is removed', async () => {
    const f = new MemoryFiles(); const s = await Store.open(f); s.addChild('B'); const mine = letterPath(s.data.profiles[0]!, 'reerka'), other = letterPath(s.data.profiles[1]!, 'reerka'); expect(mine).not.toBe(other);
    await f.write(mine, new Uint8Array(3)); await f.write(other, new Uint8Array(3)); await s.removeChild(0); expect(await f.list('letters/')).toEqual([other]);
  });
  it('children never share a picture, whatever was saved', () => { const s = repair({ profiles: [{ face: 1 }, { face: 1 }, {}] }); expect(new Set(s.profiles.map((c) => c.face)).size).toBe(3); expect(s.profiles[0]!.face).toBe(1); });
  it('deletes everything when a parent asks', async () => {
    const f = new MemoryFiles(); const s = await Store.open(f); s.child.beads = 5; await s.save(); await f.write('voices/ayeeyo/kaalay.wav', new Uint8Array(9)); await f.write('letters/0.wav', new Uint8Array(9));
    await s.erase(); expect(await f.list('')).toEqual([]); expect(s.child.beads).toBe(0); expect((await Store.open(f)).child.beads).toBe(0);
  });
});
