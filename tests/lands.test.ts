import { describe, expect, it } from 'vitest';
import content from '../content/phrases.json';
import { COUNTS, fits, price } from '../src/levels/counts';
import { BUILT, listLength, plan, type LevelId } from '../src/levels/plan';
import { fresh, type Memory } from '../src/learn/memory';
import { Session, type Step } from '../src/learn/session';
import { free, ITEMS, offered } from '../src/play/camp';
import { afterStory, isOpen, LANDS, landOf, levelsOf, nextLand } from '../src/play/lands';
import { emptyChild, type Child } from '../src/save/model';
import { usedPhrases } from '../src/content';
import { meaning, rockWay, WAYS } from '../src/levels/sea';
import { secondsFor } from '../src/play/letter';

const DAY = '2026-03-02'; const met = (strength: number): Memory => ({ ...fresh(), strength, due: DAY, seen: 3 });
const kid = (done: string[]): Child => ({ ...emptyChild(), levels: Object.fromEntries(done.map((l) => [l, { done: 1 }])) });
const all = (land: string): string[] => [1, 2, 3, 4, 5, 6].map((n) => `${land}_${n}`);

describe('travelling', () => {
  it('opens a land after the story of the one before, and never closes it', () => {
    expect(isOpen(kid([]), 'reerka')).toBe(true); expect(isOpen(kid(all('reerka').slice(0, 5)), 'ceelka')).toBe(false); expect(isOpen(kid(['reerka_6']), 'ceelka')).toBe(true); expect(isOpen(kid(all('reerka')), 'suuqa')).toBe(false); expect(isOpen(kid([...all('reerka'), 'ceelka_6']), 'suuqa')).toBe(true);
    // Whoever has played there may go back, whatever else the save says.
    expect(isOpen(kid(['suuqa_2']), 'suuqa')).toBe(true);
  });
  it('knows the way from land to land', () => { expect([...LANDS]).toEqual(['reerka', 'ceelka', 'suuqa', 'xeebta', 'jidka']); expect(nextLand('reerka')).toBe('ceelka'); expect(nextLand('suuqa')).toBe('xeebta'); expect(nextLand('jidka')).toBeUndefined(); expect(landOf('jidka_3')).toBe('jidka'); expect(landOf('ceelka_3')).toBe('ceelka'); expect(levelsOf('suuqa')).toEqual(all('suuqa')); });
});

it('the last story leads to the finale, every other one to a letter', () => { for (const l of LANDS) expect(afterStory(l)).toBe(l === 'jidka' ? 'finale' : 'letter'); });
it('the story for Ayeeyo may be longer than a letter', () => { expect(secondsFor('jidka')).toBeGreaterThan(secondsFor('reerka')); expect(secondsFor('jidka')).toBeLessThanOrEqual(180); });

describe('rocks in the fog', () => {
  it('are never on the way she names, so listening to her is always safe', () => { for (const asked of WAYS) for (let i = 0; i < 60; i++) expect(rockWay(asked)).not.toBe(asked); });
  it('can be anywhere when she warns of them, so their place tells nothing', () => { expect(new Set(Array.from({ length: 200 }, () => rockWay('dhagaxa_ka_fogow'))).size).toBe(WAYS.length); });
  it('make every other way right when she says: keep away', () => { for (const rock of WAYS) for (const w of WAYS) { expect(meaning(w, rock, 'dhagaxa_ka_fogow')).toBe(w === rock ? 'rock' : 'dhagaxa_ka_fogow'); expect(meaning(w, rock, 'toos_u_soco')).toBe(w === rock && w !== 'toos_u_soco' ? 'rock' : w); } });
});

describe('spoken lists', () => {
  const list = (inOrder: boolean): Step[] => [...['a', 'b', 'c'].map((phrase) => ({ phrase, list: 1, ...(inOrder ? { inOrder: true as const } : {}) })), { phrase: 'd' }, { phrase: 'e' }];
  it('are heard as a whole and answered in any order', () => {
    const s = Session.start(list(false)); expect(s.asked).toEqual(['a', 'b', 'c']); expect(s.open).toEqual(['a', 'b', 'c']);
    expect(s.answer('c')).toMatchObject({ right: true, firstTry: true }); expect(s.asked).toEqual(['a', 'b']); expect(s.answer('c').right).toBe(false); expect(s.answer('a')).toMatchObject({ right: true, firstTry: false }); expect(s.answer('b').firstTry).toBe(true); expect(s.asked).toEqual(['d']);
  });
  it('can also need the right order', () => { const s = Session.start(list(true)); expect(s.asked).toEqual(['a', 'b', 'c']); expect(s.open).toEqual(['a']); expect(s.answer('b').right).toBe(false); expect(s.answer('a').right).toBe(true); expect(s.open).toEqual(['b']); });
  it('are not torn apart when a phrase comes back', () => {
    const s = Session.start([{ phrase: 'x' }, ...list(false)]); for (let i = 0; i < 3; i++) s.answer('?'); s.answer('x');
    expect(s.left.map((q) => q.phrase)).toEqual(['a', 'b', 'c', 'x', 'd', 'e']);
    const t = Session.start(list(false)); for (let i = 0; i < 3; i++) t.answer('?'); t.answer('a'); expect(t.left.map((q) => q.phrase)).toEqual(['b', 'c', 'a', 'd', 'e']); expect(t.asked).toEqual(['b', 'c']);
  });
  it('survive closing the app', () => { const s = Session.start(list(false)); s.answer('b'); const t = Session.from(JSON.parse(JSON.stringify(s)))!; expect(t.asked).toEqual(['a', 'c']); });
  it('hold 2 things at first and up to 4 later', () => {
    const known = Object.fromEntries(content.phrases.map((p) => [p.id, met(3)]));
    for (const id of ['suuqa_2', 'suuqa_5'] as LevelId[]) { expect(listLength(plan(id, {}, DAY)), id).toBeGreaterThanOrEqual(2); expect(listLength(plan(id, known, DAY)), id).toBeGreaterThan(listLength(plan(id, {}, DAY))); }
    expect(listLength(plan('suuqa_5', known, DAY))).toBe(4); expect(listLength(plan('suuqa_2', {}, DAY))).toBe(2);
  });
  it('only hold things the child was shown on its own before, and nothing twice', () => {
    for (const id of BUILT) for (let i = 0; i < 20; i++) {
      const seen = new Set<string>(); const lists = new Map<number, string[]>();
      for (const s of plan(id, {}, DAY)) { if (s.list !== undefined) { expect(seen.has(s.phrase), `${id} ${s.phrase}`).toBe(true); expect(s.intro).toBeUndefined(); lists.set(s.list, [...(lists.get(s.list) ?? []), s.phrase]); } seen.add(s.phrase); }
      for (const l of lists.values()) { expect(new Set(l).size).toBe(l.length); expect(l.length).toBeGreaterThan(1); }
    }
  });
  it('water the camels, then the goats, and last the sheep, on every visit', () => {
    const known = Object.fromEntries(content.phrases.map((p) => [p.id, met(3)])); const order = ['geela_hore', 'dabadeed_riyaha', 'ugu_dambayn_idaha'];
    for (const m of [{}, known]) for (let i = 0; i < 20; i++) { const lists = new Map<number, Step[]>(); for (const s of plan('ceelka_5', m, DAY)) if (s.list !== undefined) lists.set(s.list, [...(lists.get(s.list) ?? []), s]); expect([...lists.values()].some((l) => l.length === 3)).toBe(true); for (const l of lists.values()) { expect(l.every((s) => s.inOrder)).toBe(true); expect(l.map((s) => order.indexOf(s.phrase))).toEqual(l.map((s) => order.indexOf(s.phrase)).sort()); } }
  });
});

describe('counting', () => {
  it('takes the number and the thing from what she says', () => {
    expect(COUNTS.laba_wadaan).toEqual({ kind: 'bucket', n: 2 }); expect(fits('laba_wadaan', { bucket: 2 })).toBe(true); expect(fits('laba_wadaan', { bucket: 3 })).toBe(false); expect(fits('afar_riyood', { goat: 4 })).toBe(true); expect(fits('afar_riyood', { sheep: 4 })).toBe(false); expect(fits('afar_riyood', { goat: 4, sheep: 1 })).toBe(false); expect(fits('afar_riyood', { goat: 4, sheep: 0 })).toBe(true); expect(fits('kaalay', {})).toBe(false); expect(fits('saddex_xiddigood', { star: 3 })).toBe(true); expect(fits('saddex_xiddigood', { star: 2 })).toBe(false);
  });
  it('counts up to ten with anything, but only one kind', () => { expect(fits('ilaa_toban', { stone: 10 })).toBe(true); expect(fits('ilaa_toban', { coin: 10 })).toBe(true); expect(fits('ilaa_toban', { stone: 5, cup: 5 })).toBe(false); expect(fits('ilaa_toban', { stone: 9 })).toBe(false); });
  it('uses the same numbers as the phrases', () => { const word: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 }; for (const [id, c] of Object.entries(COUNTS)) { const p = content.phrases.find((q) => q.id === id)!; expect(p.english.toLowerCase().split(/\W+/).map((w) => word[w]).find(Boolean), id).toBe(c!.n); } });
  it('counts the money the seller asks for', () => { expect(fits('lacagta_tiri', { coin: 5 }, 5)).toBe(true); expect(fits('lacagta_tiri', { coin: 4 }, 5)).toBe(false); expect(fits('lacagta_tiri', { mango: 5 }, 5)).toBe(false); expect(fits('lacagta_tiri', { coin: 5 })).toBe(false); });
  it('asks for more coins as the child gets better, never too many', () => { for (let s = 0; s <= 5; s++) for (const r of [0, 0.5, 0.99]) { const n = price(s, () => r); expect(n).toBeGreaterThanOrEqual(2); expect(n).toBeLessThanOrEqual(8); } expect(price(5, () => 0.5)).toBeGreaterThan(price(0, () => 0.5)); });
});

describe('new things for the camp', () => {
  it('come with the lands, and there is always something left to wish for', () => {
    const first = offered(kid([])); expect(first).toHaveLength(10); const later = offered(kid([...all('reerka'), ...all('ceelka')])); expect(later.length).toBeGreaterThan(first.length);
    const done: string[] = []; let had = first.length; for (const [i, l] of LANDS.entries()) { done.push(...all(l)); if (i === LANDS.length - 1) break; const n = offered(kid(done)).length; expect(n, `after ${l}`).toBeGreaterThan(had); had = n; }
    expect(new Set(ITEMS.map((i) => i.id)).size).toBe(ITEMS.length); expect(free({ ...kid([]), beads: 60, built: ITEMS.map((i) => i.id) })).toBeLessThan(12);
  });
});

it('the demo asks parents only for phrases that are heard in it', () => {
  const demo = usedPhrases(true); const full = usedPhrases(false); expect(demo.length).toBeLessThan(full.length); expect(demo.some((p) => p.id === 'biyo_ii_keen')).toBe(true); expect(demo.some((p) => p.id === 'laba_wadaan')).toBe(false); expect(full.some((p) => p.id === 'story_suuqa_4')).toBe(true); expect(full.some((p) => p.id === 'story_jidka_5')).toBe(true); expect(full.every((p) => p.reviewed)).toBe(true);
});
