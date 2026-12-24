import { IS_DEMO } from '../app';
import { BUILT, type LevelId } from '../levels/plan';
import type { Child } from '../save/model';

/** The lands that can be played, in the order of travel. The demo ends after the first. */
export const LANDS = ['reerka', 'ceelka', 'suuqa', 'xeebta', 'jidka'] as const;
export type LandId = (typeof LANDS)[number];
/** The whole journey, for the necklace with one bead for each land. */
export const JOURNEY = LANDS;
export const landOf = (level: string): LandId => LANDS.find((l) => level.startsWith(`${l}_`)) ?? 'reerka';
export const levelsOf = (land: LandId): LevelId[] => BUILT.filter((l) => landOf(l) === land);
export const nextLand = (land: LandId): LandId | undefined => (IS_DEMO ? undefined : LANDS[LANDS.indexOf(land) + 1]);
const done = (c: Child, level: string): boolean => (c.levels[level]?.done ?? 0) > 0;
export const toldStory = (c: Child, land: LandId): boolean => done(c, `${land}_6`);
/** Each land opens after the story of the one before. A land that was played stays open. */
export const isOpen = (c: Child, land: LandId): boolean => land === 'reerka' || (!IS_DEMO && (toldStory(c, LANDS[LANDS.indexOf(land) - 1]!) || levelsOf(land).some((l) => done(c, l))));
/** What comes after the story of a land: a voice letter, and after the last one the finale. */
export const afterStory = (land: LandId): 'letter' | 'finale' => (land === 'jidka' ? 'finale' : 'letter');
