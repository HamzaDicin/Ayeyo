import { describe, expect, it } from 'vitest';
import { FullError, MemoryFiles } from '../src/save/files';
import { emptySave, repair } from '../src/save/model';
import { Store } from '../src/save/store';

const text = (s: string) => new TextEncoder().encode(s);

describe('saved game', () => {
  it('comes back exactly', async () => {
    const files = new MemoryFiles(); const s = await Store.open(files);
    s.child.beads = 7; s.answered('kaalay', true, '2026-01-01'); await s.save();
    const again = await Store.open(files);
    expect(again.child.beads).toBe(7); expect(again.child.memory.kaalay?.strength).toBe(1);
  });
  it('starts empty on a new phone', async () => expect((await Store.open(new MemoryFiles())).data).toEqual(emptySave()));
  it('uses the previous copy when the newest is damaged', async () => {
    const files = new MemoryFiles(); const s = await Store.open(files);
    s.child.beads = 3; await s.save(); s.child.beads = 4; await s.save();
    await files.write('save.json', text('{"version":1,"prof'));
    expect((await Store.open(files)).child.beads).toBe(3);
  });
  it('writes in order when saved quickly', async () => {
    const files = new MemoryFiles(); const s = await Store.open(files);
    for (let i = 1; i <= 20; i++) { s.child.beads = i; void s.save(); }
    await s.save(); expect((await Store.open(files)).child.beads).toBe(20);
  });
  it('keeps the old save and the game running when storage is full', async () => {
    const files = new MemoryFiles(); const s = await Store.open(files);
    s.child.beads = 3; await s.save(); files.room = 0; s.child.beads = 9;
    expect(await s.save()).toBe(false); expect(s.child.beads).toBe(9);
    files.room = Infinity; expect((await Store.open(files)).child.beads).toBe(3);
  });
  it('repairs strange values instead of failing', () => {
    const r = repair({ version: 1, active: 9, profiles: [{ beads: -4, memory: { a: { strength: 99, days: 'x' }, b: null }, levels: { reerka_1: { done: 'yes' } } }], settings: { lang: 'xx', voice: 'nobody' } });
    expect(r.active).toBe(0); expect(r.profiles[0]).toMatchObject({ beads: 0, memory: { a: { strength: 5, days: [] } }, levels: { reerka_1: { done: 0 } } });
    expect(r.settings).toEqual(emptySave().settings);
    for (const bad of [null, 3, 'x', [], { profiles: {} }]) expect(repair(bad)).toEqual(emptySave());
  });
  it('keeps at most 3 children', () => expect(repair({ version: 1, profiles: [{}, {}, {}, {}, {}] }).profiles).toHaveLength(3));
});

describe('files', () => {
  it('leaves the old file untouched when a write does not fit', async () => {
    const f = new MemoryFiles(); await f.write('a', text('old')); f.room = 2;
    await expect(f.write('a', text('much longer'))).rejects.toBeInstanceOf(FullError);
    expect(new TextDecoder().decode((await f.read('a'))!)).toBe('old');
  });
});
