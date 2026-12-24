/** The three ways a boat can take. Left and right are those of the child who holds the phone. */
export const WAYS = ['bidix_u_leexo', 'toos_u_soco', 'midig_u_leexo'] as const;
const AWAY = 'dhagaxa_ka_fogow';
/** Where the rocks are. Never on the way she names; when she warns of them, they can be on any. */
export function rockWay(asked: string, ways: readonly string[] = WAYS, random: () => number = Math.random): string { const free = ways.filter((w) => w !== asked); return free[Math.floor(random() * free.length)]!; }
/** What it means to take a way: when she says "keep away from the rock", every way without rocks is right. */
export const meaning = (way: string, rock: string, asked: string): string => (way === rock && way !== asked ? 'rock' : asked === AWAY ? AWAY : way);
