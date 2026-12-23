import content from '../content/phrases.json';

/** Something Ayeeyo can say: a phrase, or one sentence of a story. */
export interface Saying { id: string; somali: string; english: string; french: string; /** Approved by the owner. Nothing else is used in the game. */ reviewed: boolean; story?: string }
export const phrases: readonly Saying[] = content.phrases;
export const sentences: readonly Saying[] = content.stories.flatMap((s) => s.sentences.map((x) => ({ ...x, reviewed: s.reviewed, story: s.id })));
export const sayings: ReadonlyMap<string, Saying> = new Map([...phrases, ...sentences].map((p) => [p.id, p]));
export const approved = (id: string): boolean => sayings.get(id)?.reviewed ?? false;
