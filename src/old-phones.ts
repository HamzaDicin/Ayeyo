/** Small helpers that the web engine of an Android 8 phone without updates (Chrome 61) does not have yet. Imported before everything else. */
const add = (o: object, name: string, fn: unknown): void => { if (!(name in o)) Object.defineProperty(o, name, { value: fn, configurable: true, writable: true }); };
add(Array.prototype, 'flat', function (this: unknown[], depth = 1): unknown[] { return this.reduce<unknown[]>((all, x) => all.concat(Array.isArray(x) && depth > 1 ? (x as unknown[]).flat(depth - 1) : x), []); });
add(Array.prototype, 'flatMap', function (this: unknown[], fn: (x: unknown, i: number, a: unknown[]) => unknown): unknown[] { return this.map(fn).reduce<unknown[]>((all, x) => all.concat(x), []); });
add(Object, 'fromEntries', (list: Iterable<[string, unknown]>) => { const o: Record<string, unknown> = {}; for (const [k, v] of list) o[k] = v; return o; });
export {};
