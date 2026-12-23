import { describe, expect, it } from 'vitest';
import atlas from '../public/art/actors.json';
import file from '../public/art/rigs.json';
import { MOODS, posers } from '../src/rig/poses';
import { computeView, maxScroll } from '../src/view';

type Parts = { name: string; parent: string | null; frames: Record<string, { frame: string }> }[];
const rigs = Object.entries(file.rigs) as unknown as [string, { parts: Parts }][];

describe('characters', () => {
  it.each(rigs)('%s has every drawing it needs', (id, rig) => {
    expect(posers[id]).toBeDefined();
    const names = new Set(['root', ...rig.parts.map((p) => p.name)]);
    for (const p of rig.parts) {
      if (p.parent) expect(names.has(p.parent), `${p.name} -> ${p.parent}`).toBe(true);
      for (const f of Object.values(p.frames)) expect(f.frame in atlas.frames, f.frame).toBe(true);
    }
  });
  it.each(rigs)('%s moves sensibly in all 5 animations', (id, rig) => {
    const faces = (n: string) => Object.keys(rig.parts.find((p) => p.name === n)?.frames ?? {});
    for (const mood of MOODS) for (let t = 0; t < 12; t += 0.05) {
      const pose = posers[id]!(mood, t);
      expect(faces('eyes')).toContain(pose.eyes);
      if (faces('mouth').length) expect(faces('mouth')).toContain(pose.mouth);
      for (const b of Object.values(pose.bones)) for (const v of Object.values(b)) { expect(Number.isFinite(v)).toBe(true); expect(Math.abs(v as number)).toBeLessThan(60); }
    }
  });
});

describe('stage size', () => {
  it.each([[640, 360, 2], [800, 360, 3], [915, 412, 2.6], [1024, 768, 2], [1280, 540, 2]])('fits %ix%i', (w, h, dpr) => {
    const v = computeView(w, h, dpr);
    expect(v.w).toBeGreaterThanOrEqual(960); expect(v.w).toBeLessThanOrEqual(1760);
    expect(v.res).toBeLessThanOrEqual(1.5); expect(maxScroll(v)).toBeGreaterThan(0);
  });
});
