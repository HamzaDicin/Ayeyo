import content from '../content/phrases.json';

/** Something Ayeeyo can say: a phrase, or one sentence of a story. */
export interface Saying { id: string; somali: string; english: string; french: string; /** Approved by the owner. Nothing else is used in the game. */ reviewed: boolean; land: string; story?: string }
export const phrases: readonly Saying[] = content.phrases;
export const sentences: readonly Saying[] = content.stories.flatMap((s) => s.sentences.map((x) => ({ ...x, reviewed: s.reviewed, land: s.land, story: s.id })));
interface Wanted { id: string; land: string; kind: string; somali: string; english: string; french: string; reviewed: boolean }
/** Riddles and proverbs come only from the owner. An empty or unapproved one stays out of the game. */
export const ready = (list: readonly Wanted[], kind: string): Saying[] => list.filter((w) => w.kind === kind && w.reviewed && w.somali.trim() !== '');
export const riddles: readonly Saying[] = ready(content.toFill, 'riddle');
export const sayings: ReadonlyMap<string, Saying> = new Map([...phrases, ...sentences, ...riddles].map((p) => [p.id, p]));
export const approved = (id: string): boolean => sayings.get(id)?.reviewed ?? false;
const WAY = ['reerka', 'ceelka', 'suuqa', 'xeebta', 'jidka'];
/** What a family can record: the 12 starters first, then everything else that is used, land by land. The demo has only the first land. */
export function usedPhrases(demo: boolean, all = false): Saying[] {
  const first = content.starters.map((id) => phrases.find((p) => p.id === id)!);
  const rest = [...phrases, ...sentences, ...riddles].filter((p) => !content.starters.includes(p.id) && (p.reviewed || all) && (!demo || p.land === 'reerka'));
  return [...first, ...WAY.map((l) => rest.filter((p) => p.land === l)).reduce((a, b) => a.concat(b), [])];
}
