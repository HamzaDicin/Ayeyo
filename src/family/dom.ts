const ICONS = {
  close: 'M6 6l12 12M18 6L6 18', back: 'M15 5l-7 7 7 7', mic: 'M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM6 11a6 6 0 0 0 12 0M12 17v4M8 21h8', stop: 'M7 7h10v10H7z', play: 'M8 5l11 7-11 7z', check: 'M5 13l5 5L19 7', trash: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13', send: 'M4 12L20 4l-5 16-3-7z',
  voice: 'M4 10v4h4l5 4V6L8 10zM16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12', chart: 'M5 20V11M12 20V5M19 20v-6', gear: 'M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4', box: 'M4 8l8-4 8 4v9l-8 4-8-4zM4 8l8 4 8-4M12 12v9', file: 'M7 3h7l4 4v14H7zM12 10v7M9 14l3 3 3-3', empty: 'M12 5a7 7 0 1 0 .01 0', again: 'M19 12a7 7 0 1 1-2-5M18 3v5h-5',
} as const;
export type Icon = keyof typeof ICONS;
type Kid = Node | string | false | undefined;

export function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', ...kids: Kid[]): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag); if (cls) e.className = cls; add(e, kids); return e;
}
export const add = (e: Element, kids: Kid[]): void => { for (const k of kids) if (k) e.append(k); };
export function icon(name: Icon): SVGSVGElement {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true');
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', ICONS[name]); s.append(p); return s;
}
export function button(name: Icon | undefined, label: string, fn: () => void, cls = '', iconOnly = false): HTMLButtonElement {
  const b = el('button', cls, name && icon(name), !iconOnly && el('span', '', label)); b.type = 'button'; if (iconOnly) b.setAttribute('aria-label', label); b.onclick = fn; return b;
}

/** Like replaceChildren, which older phones do not have. */
export function fill(parent: HTMLElement, ...kids: (Node | string | false | undefined)[]): void { while (parent.firstChild) parent.firstChild.remove(); add(parent, kids); }
