/** Phrases that ask for a number of things. The child counts them out by hand and then says "ready". */
export interface Count { /** Undefined: any one kind of thing. */ kind?: string; n: number }
export const COUNTS: Readonly<Record<string, Count | undefined>> = {
  hal_wadaan: { kind: 'bucket', n: 1 }, laba_wadaan: { kind: 'bucket', n: 2 }, saddex_wadaan: { kind: 'bucket', n: 3 }, shan_wadaan: { kind: 'bucket', n: 5 },
  afar_riyood: { kind: 'goat', n: 4 }, lix_laxood: { kind: 'sheep', n: 6 }, toddoba_dhagax: { kind: 'stone', n: 7 }, siddeed_koob: { kind: 'cup', n: 8 }, sagaal_haamood: { kind: 'vessel', n: 9 }, ilaa_toban: { n: 10 }, laba_cambe: { kind: 'mango', n: 2 }, saddex_xiddigood: { kind: 'star', n: 3 },
};
export const MOST = 10;
/** What to count out for a phrase. The money depends on what the seller asks for. */
export const countOf = (phrase: string, coins?: number): Count | undefined => (phrase === 'lacagta_tiri' ? (coins ? { kind: 'coin', n: coins } : undefined) : COUNTS[phrase]);
export function fits(phrase: string, have: Readonly<Record<string, number>>, coins?: number): boolean {
  const want = countOf(phrase, coins); const kinds = Object.keys(have).filter((k) => have[k]! > 0); if (!want || kinds.length !== 1) return false;
  return have[kinds[0]!] === want.n && (!want.kind || want.kind === kinds[0]);
}
/** How many coins a seller asks for: 2 or 3 at first, up to 8 when the child counts well. */
export const price = (strength: number, random: () => number = Math.random): number => 2 + Math.min(5, strength) + Math.floor(random() * 2);
