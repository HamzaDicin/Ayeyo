import { describe, expect, it } from 'vitest';
import content from '../content/phrases.json';
import { levels } from '../content/levels.json';
import menu from '../content/menu.json';
import { LANGS } from '../src/save/model';

const lands = ['reerka', 'ceelka', 'suuqa', 'xeebta', 'jidka'];
const ids = new Set(content.phrases.map((p) => p.id));
const storyIds = new Set(content.stories.map((s) => s.id));

describe('phrases', () => {
  it('has exactly 16 per land, with unique ids', () => {
    for (const land of lands) expect(content.phrases.filter((p) => p.land === land), land).toHaveLength(16);
    expect(ids.size).toBe(80);
  });
  it('has every field filled in', () => {
    for (const p of content.phrases) {
      expect(Object.keys(p).sort()).toEqual(['difficulty', 'english', 'french', 'id', 'image', 'land', 'reviewed', 'somali']);
      for (const v of [p.somali, p.english, p.french, p.image]) expect(v.trim(), p.id).not.toBe('');
      expect([1, 2, 3]).toContain(p.difficulty);
    }
  });
  it('has no two phrases that sound the same', () => {
    expect(new Set(content.phrases.map((p) => p.somali.toLowerCase())).size).toBe(80);
  });
  it('has 12 starters', () => {
    expect(content.starters).toHaveLength(12);
    for (const id of content.starters) expect(ids.has(id), id).toBe(true);
  });
  it('has one story of 3 to 5 sentences per land', () => {
    expect(content.stories.map((s) => s.land)).toEqual(lands);
    for (const s of content.stories) {
      expect(s.sentences.length).toBeGreaterThanOrEqual(3);
      expect(s.sentences.length).toBeLessThanOrEqual(5);
    }
  });
});

describe('levels', () => {
  it('has 6 per land, the sixth being a story', () => {
    for (const land of lands) {
      const own = levels.filter((l) => l.land === land);
      expect(own.map((l) => l.number)).toEqual([1, 2, 3, 4, 5, 6]);
      expect(storyIds.has(own[5]!.teaches[0]!)).toBe(true);
    }
  });
  it('refers only to phrases that exist', () => {
    for (const l of levels) for (const id of [...l.teaches, ...l.returns]) expect(ids.has(id) || storyIds.has(id), `${l.id}: ${id}`).toBe(true);
  });
  it('teaches every phrase of a land once, inside that land', () => {
    for (const land of lands) {
      const taught = levels.filter((l) => l.land === land && l.number < 6).flatMap((l) => l.teaches).sort();
      expect(taught).toEqual(content.phrases.filter((p) => p.land === land).map((p) => p.id).sort());
    }
  });
  it('lets the first land use all 12 starter phrases, so the demo is fully personal', () => {
    const heard = new Set(levels.filter((l) => l.land === 'reerka').flatMap((l) => [...l.teaches, ...l.returns]));
    for (const id of content.starters) expect(heard.has(id), id).toBe(true);
  });
  it('only brings back phrases the child has met, apart from starters', () => {
    const met = new Set<string>(content.starters);
    for (const l of levels) {
      for (const id of l.returns) expect(met.has(id) || l.teaches.includes(id), `${l.id}: ${id}`).toBe(true);
      l.teaches.forEach((id) => met.add(id));
    }
  });
});

describe('Somali menus', () => {
  const words = menu.words;
  it('cannot be chosen before every word is approved', () => { expect((LANGS as readonly string[]).includes('so') && words.some((w) => !w.reviewed)).toBe(false); });
  it('have a proposal for every word once', () => { expect(new Set(words.map((w) => w.id)).size).toBe(words.length); for (const w of words) expect(w.somali && w.english).toBeTruthy(); });
});

describe('riddles', () => {
  const filled = { id: 'riddle_x', land: 'jidka', kind: 'riddle', somali: 'x', english: 'x', french: 'x', reviewed: true };
  it('are told only when the owner has written and approved them', async () => {
    const { ready } = await import('../src/content');
    expect(ready([filled, { ...filled, reviewed: false }, { ...filled, somali: ' ' }, { ...filled, kind: 'proverb' }], 'riddle').map((r) => r.id)).toEqual(['riddle_x']);
  });
  it('are not in the game yet: all of them are still empty', async () => {
    const { riddles, sayings } = await import('../src/content');
    expect(riddles).toEqual([]); expect(sayings.has('riddle_1')).toBe(false);
  });
});
