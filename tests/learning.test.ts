import { describe, expect, it } from 'vitest';
import { comeBack, fresh, learned, pickWrong, record, type Memory } from '../src/learn/memory';
import { Session } from '../src/learn/session';

const D = ['2026-01-01', '2026-01-02', '2026-01-05', '2026-01-20'];

describe('memory of one phrase', () => {
  it('gets stronger after a correct first try', () => expect(record(fresh(), true, D[0]!).strength).toBe(1));
  it('cannot be pushed to the top in one sitting', () => {
    let m = fresh(); for (let i = 0; i < 20; i++) m = record(m, true, D[0]!);
    expect(m.strength).toBe(2);
  });
  it('reaches 5 through spaced days and never passes it', () => {
    let m = fresh(); let day = 1;
    for (let i = 0; i < 12; i++) { m = record(m, true, `2026-${String(1 + Math.floor(day / 28)).padStart(2, '0')}-${String(1 + (day % 28)).padStart(2, '0')}`); day += 16; }
    expect(m.strength).toBe(5);
  });
  it('waits longer after each success', () => {
    let m = record(record(fresh(), true, D[0]!), true, D[0]!); expect(m.due).toBe('2026-01-02');
    m = record(m, true, D[1]!); expect(m.due).toBe('2026-01-05');
  });
  it('gets weaker after a mistake, is due at once, and never drops below 0', () => {
    const m = record({ ...fresh(), strength: 3, due: '2026-02-01' }, false, D[0]!);
    expect(m).toMatchObject({ strength: 2, due: D[0] });
    expect(record(fresh(), false, D[0]!).strength).toBe(0);
  });
  it('is learned only after a correct first try on 3 different days', () => {
    let m = fresh(); for (let i = 0; i < 9; i++) m = record(m, true, D[0]!);
    expect(learned(m)).toBe(false);
    m = record(m, true, D[1]!); m = record(m, false, D[2]!); expect(learned(m)).toBe(false);
    m = record(m, true, D[2]!); expect(learned(m)).toBe(true);
  });
  it('stays learned after a later mistake: a child never loses progress', () => {
    const m: Memory = { ...fresh(), strength: 4, days: D.slice(0, 3) };
    expect(learned(record(m, false, D[3]!))).toBe(true);
  });
  it('survives a phone clock that jumps back', () => {
    const m = record({ ...fresh(), strength: 2, days: [D[3]!], due: '2026-02-01' }, true, D[0]!);
    expect(m.strength).toBe(2); expect(m.days).toEqual([D[0], D[3]]);
  });
});

describe('weak phrases come back', () => {
  const mem = { a: { ...fresh(), seen: 3, strength: 1, due: D[0]! }, b: { ...fresh(), seen: 3, strength: 4, due: '2026-03-01' }, c: { ...fresh(), seen: 1, strength: 0, due: D[0]! }, d: { ...fresh(), seen: 4, strength: 3, due: D[0]! } };
  it('weakest first, only those that are due and playable here', () => {
    expect(comeBack(mem, ['a', 'b', 'c', 'd'], D[1]!, 5)).toEqual(['c', 'a', 'd']);
    expect(comeBack(mem, ['a', 'd', 'never_met'], D[1]!, 1)).toEqual(['a']);
  });
});

describe('wrong choices', () => {
  const near = { spotted: 0.9, black: 0.2, red: 0.1, blackhead: 0.6 };
  it('are few and different at first', () => expect(pickWrong(near, 0)).toEqual(['red']));
  it('are many and similar later', () => expect(pickWrong(near, 5)).toEqual(['spotted', 'blackhead', 'black']));
  it('get closer to the answer at every strength', () => {
    let last = -1;
    for (let s = 0; s <= 5; s++) { const w = pickWrong(near, s); const hardest = Math.max(...w.map((k) => near[k as keyof typeof near])); expect(hardest).toBeGreaterThanOrEqual(last); last = hardest; }
  });
});

describe('one level', () => {
  const steps = [{ phrase: 'a' }, { phrase: 'b' }, { phrase: 'c' }, { phrase: 'd' }];
  it('counts a first try', () => {
    const s = Session.start(steps); expect(s.answer('a')).toEqual({ right: true, firstTry: true, counts: true });
    expect(s.current?.phrase).toBe('b'); expect(s.progress).toBe(0.25);
  });
  it('gives more help after every mistake, up to showing the answer', () => {
    const s = Session.start(steps); expect(s.help).toBe(0);
    for (const h of [1, 2, 3, 3]) { expect(s.answer('x').right).toBe(false); expect(s.help).toBe(h); }
    expect(s.answer('a')).toEqual({ right: true, firstTry: false, counts: true }); expect(s.help).toBe(0);
  });
  it('asks again later when the answer had to be shown, without counting that as knowing it', () => {
    const s = Session.start(steps); s.answer('x'); s.answer('x'); s.answer('x'); s.answer('a');
    expect(s.left.map((q) => q.phrase)).toEqual(['b', 'c', 'a', 'd']);
    s.answer('b'); s.answer('c'); expect(s.answer('a')).toEqual({ right: true, firstTry: true, counts: false });
  });
  it('always ends, even for a child who misses every time', () => {
    const s = Session.start(steps); let n = 0;
    while (s.current) { for (let i = 0; i < 5; i++) s.answer('x'); s.answer(s.current.phrase); if (++n > 20) throw new Error('stuck'); }
    expect(s.progress).toBe(1);
  });
  it('continues where it was after the app is closed', () => {
    const s = Session.start(steps); s.answer('a'); s.answer('x'); s.answer('x'); s.answer('x'); s.answer('b');
    const back = Session.from(JSON.parse(JSON.stringify(s)));
    expect(back?.left).toEqual(s.left); expect(back?.progress).toBe(s.progress);
  });
  it('starts afresh when the saved place is damaged', () => {
    for (const bad of [null, 5, {}, { left: 'x' }, { left: [{}], total: 3, passed: 1 }, { left: [], total: 3, passed: 3 }]) expect(Session.from(bad)).toBeUndefined();
  });
});
