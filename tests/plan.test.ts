import { describe, expect, it } from 'vitest';
import content from '../content/phrases.json';
import { levels } from '../content/levels.json';
import { approved, sayings } from '../src/content';
import { fresh, record } from '../src/learn/memory';
import { Session } from '../src/learn/session';
import { BUILT, goatsFor, plan } from '../src/levels/plan';

it('has all 6 levels of all five lands, in the order of travel', () => expect([...BUILT]).toEqual(['reerka', 'ceelka', 'suuqa', 'xeebta', 'jidka'].flatMap((land) => [1, 2, 3, 4, 5, 6].map((n) => `${land}_${n}`))));
it('leaves out the blue mat until the owner has corrected it', () => { expect(approved('derinta_buluug')).toBe(false); expect(plan('reerka_5', {}, '2026-01-01').some((s) => s.phrase === 'derinta_buluug')).toBe(false); });
const DAY = '2026-01-01'; const none = {};
describe.each(BUILT)('%s', (id) => {
  const info = levels.find((l) => l.id === id)!;
  it('teaches what the level list promises, as far as the owner has approved it', () => {
    const p = plan(id, none, DAY); const asked = new Set(p.map((s) => s.phrase)); const story = content.stories.find((s) => s.id === info.teaches[0]);
    for (const t of story ? story.sentences.map((s) => s.id) : info.teaches.filter(approved)) { expect(asked.has(t), t).toBe(true); expect(!!p.find((s) => s.phrase === t)!.intro, `${t} is shown before it is asked`).toBe(!story); }
  });
  it('brings back the phrases of other levels that the level list promises', () => {
    if (!/^(xeebta|jidka)_[1-5]/.test(id)) return; const asked = new Set(plan(id, none, DAY).map((s) => s.phrase)); for (const r of info.returns) expect(asked.has(r), r).toBe(true);
  });
  it('uses only phrases the owner has approved', () => {
    for (const s of plan(id, none, DAY)) expect(sayings.get(s.phrase)?.reviewed, s.phrase).toBe(true);
  });
  it('never asks the same thing twice in a row', () => {
    for (let i = 0; i < 50; i++) { const p = plan(id, i % 2 ? Object.fromEntries(info.teaches.map((t) => [t, { ...fresh(), seen: 4, strength: 3 }])) : none, DAY); p.forEach((s, k) => k && expect(s.phrase).not.toBe(p[k - 1]!.phrase)); }
  });
  it('does not explain phrases the child already knows', () => {
    const known = Object.fromEntries([...info.teaches, ...info.returns].map((t) => [t, record(record(fresh(), true, DAY), true, DAY)]));
    expect(plan(id, known, '2026-01-02').some((s) => s.intro)).toBe(false);
  });
  it('can be finished by a perfect child, a guessing child and one who always misses first', () => {
    for (const misses of [() => 0, () => Math.floor(Math.random() * 4), () => 3]) {
      const s = Session.start(plan(id, none, DAY)); let n = 0;
      while (s.current) { for (let i = misses(); i > 0; i--) s.answer('something else'); s.answer(s.current.phrase); expect(++n).toBeLessThan(40); }
      expect(s.progress).toBe(1);
    }
  });
});
it('brings a weak phrase from level 1 back in level 2', () => {
  const weak = { fadhiiso: { ...fresh(), seen: 2, strength: 0, due: DAY } };
  expect(plan('reerka_2', none, DAY).some((s) => s.phrase === 'fadhiiso')).toBe(false);
  expect(plan('reerka_2', weak, DAY).some((s) => s.phrase === 'fadhiiso')).toBe(true);
});
it('puts more similar goats next to the right one as the phrase gets stronger', () => {
  expect(goatsFor('rida_cad', 0)).toEqual({ right: 'goat_white', wrong: ['sheep_red'] });
  expect(goatsFor('rida_cad', 5).wrong).toContain('goat_spotted'); expect(goatsFor('rida_madow', 5).wrong).toHaveLength(3);
  for (const id of ['rida_cad', 'rida_madow'] as const) for (let s = 0; s <= 5; s++) expect(goatsFor(id, s).wrong).not.toContain(goatsFor(id, s).right);
});
