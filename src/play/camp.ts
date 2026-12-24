import type { Child } from '../save/model';
import { isOpen, type LandId } from './lands';

/** Things to build at home. Beads come only from playing. `x` and `y` are where a thing stands in the camp. */
export interface Item { id: string; price: number; x: number; y: number; /** Can be had once this land was reached. */ land?: LandId }
export const ITEMS: readonly Item[] = [
  { id: 'mat', price: 2, x: 1120, y: 716 }, { id: 'goats', price: 3, x: 1640, y: 650 }, { id: 'pot', price: 3, x: 1010, y: 640 }, { id: 'trees', price: 3, x: 330, y: 612 },
  { id: 'bands', price: 4, x: 560, y: 480 }, { id: 'sheep', price: 4, x: 1960, y: 660 }, { id: 'cloth', price: 4, x: 1800, y: 606 }, { id: 'fence', price: 4, x: 2130, y: 606 }, { id: 'lanterns', price: 5, x: 1430, y: 400 }, { id: 'camel', price: 6, x: 2370, y: 640 },
  { id: 'jars', price: 5, x: 700, y: 640, land: 'ceelka' }, { id: 'awning', price: 7, x: 1255, y: 600, land: 'suuqa' },
  { id: 'boat', price: 7, x: 190, y: 690, land: 'xeebta' }, { id: 'stars', price: 8, x: 868, y: 470, land: 'jidka' },
];
/** What this child can build now, or already has. */
export const offered = (c: Child): Item[] => ITEMS.filter((i) => !i.land || isOpen(c, i.land) || c.built.includes(i.id));
const spent = (c: Child): number => ITEMS.reduce((s, i) => s + (c.built.includes(i.id) ? i.price : 0), 0);
export const free = (c: Child): number => Math.max(0, c.beads - spent(c));
export const canBuild = (c: Child): boolean => offered(c).some((i) => !c.built.includes(i.id) && i.price <= free(c));
export function buy(c: Child, id: string): boolean {
  const it = offered(c).find((i) => i.id === id); if (!it || c.built.includes(id) || it.price > free(c)) return false;
  c.built.push(id); return true;
}
