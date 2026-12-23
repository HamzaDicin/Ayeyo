// Shared drawing helpers. All art is original and drawn by these scripts.
export function rng(seed) {
  let a = seed >>> 0;
  const f = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  f.range = (lo, hi) => lo + f() * (hi - lo);
  f.pick = (arr) => arr[Math.floor(f() * arr.length)];
  return f;
}
const n = (v) => +v.toFixed(1);
/** Smooth curve through points (Catmull-Rom as beziers). */
export function curve(p, closed = false) {
  const at = (i) => closed ? p[(i + p.length) % p.length] : p[Math.max(0, Math.min(p.length - 1, i))];
  let d = `M${n(p[0][0])},${n(p[0][1])}`;
  for (let i = 0; i < (closed ? p.length : p.length - 1); i++) {
    const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    d += `C${n(b[0] + (c[0] - a[0]) / 6)},${n(b[1] + (c[1] - a[1]) / 6)} ${n(c[0] - (e[0] - b[0]) / 6)},${n(c[1] - (e[1] - b[1]) / 6)} ${n(c[0])},${n(c[1])}`;
  }
  return d + (closed ? 'Z' : '');
}
/** A rolling line across the width, as points. */
export function ridge(r, w, y, amp, step) {
  const pts = [];
  const ph = [r() * 9, r() * 9, r() * 9];
  for (let x = -step; x <= w + step; x += step)
    pts.push([x, y + amp * (0.6 * Math.sin(x / (w / 7) + ph[0]) + 0.3 * Math.sin(x / (w / 17) + ph[1]) + 0.2 * Math.sin(x / (w / 41) + ph[2]))]);
  return pts;
}
export const yAt = (pts, x) => { for (let i = 1; i < pts.length; i++) if (pts[i][0] >= x) { const [a, b] = [pts[i - 1], pts[i]]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); } return pts.at(-1)[1]; };
export const land = (pts, h, fill, extra = '') => `<path d="${curve(pts)}L${pts.at(-1)[0]},${h}L${pts[0][0]},${h}Z" fill="${fill}" ${extra}/>`;
export const lin = (id, stops, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`;
export const rad = (id, stops) => `<radialGradient id="${id}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</radialGradient>`;

/** Gouache look: dry-brush streaks that lighten and darken the paint's own colour. */
export const FILTERS = `
<filter id="gouache" x="-3%" y="-5%" width="106%" height="110%" color-interpolation-filters="sRGB">
 <feTurbulence type="fractalNoise" baseFrequency="0.012 0.045" numOctaves="4" seed="8" result="w"/><feDisplacementMap in="SourceGraphic" in2="w" scale="3" xChannelSelector="R" yChannelSelector="G" result="s"/>
 <feTurbulence type="fractalNoise" baseFrequency="0.03 0.08" numOctaves="5" seed="3"/>
 <feColorMatrix values="0.5 0.5 0 0 0  0.5 0.5 0 0 0  0.42 0.42 0.16 0 0  0 0 0 0 1" result="n"/>
 <feComposite in="s" in2="n" operator="arithmetic" k1="0.8" k2="0.62" result="m"/>
 <feComposite in="m" in2="s" operator="in"/>
</filter>
<filter id="soft" x="-3%" y="-5%" width="106%" height="110%" color-interpolation-filters="sRGB">
 <feOffset in="SourceGraphic" result="s"/>
 <feTurbulence type="fractalNoise" baseFrequency="0.05 0.09" numOctaves="4" seed="5"/>
 <feColorMatrix values="0.5 0.5 0 0 0  0.5 0.5 0 0 0  0.42 0.42 0.16 0 0  0 0 0 0 1" result="n"/>
 <feComposite in="s" in2="n" operator="arithmetic" k1="0.5" k2="0.77" result="m"/>
 <feComposite in="m" in2="s" operator="in"/>
</filter>
<filter id="wash" x="-3%" y="-5%" width="106%" height="110%" color-interpolation-filters="sRGB">
 <feTurbulence type="fractalNoise" baseFrequency="0.012 0.045" numOctaves="4" seed="8" result="w"/><feDisplacementMap in="SourceGraphic" in2="w" scale="7" xChannelSelector="R" yChannelSelector="G" result="s"/>
 <feTurbulence type="fractalNoise" baseFrequency="0.006 0.05" numOctaves="6" seed="8"/>
 <feColorMatrix values="0.5 0.5 0 0 0  0.5 0.5 0 0 0  0.42 0.42 0.16 0 0  0 0 0 0 1" result="n"/>
 <feComposite in="s" in2="n" operator="arithmetic" k1="0.8" k2="0.62" result="m"/>
 <feComposite in="m" in2="s" operator="in"/>
</filter>
<filter id="b2" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2"/></filter>
<filter id="b6" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6"/></filter>
<filter id="b20" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="20"/></filter>
<filter id="b50" x="-60%" y="-120%" width="220%" height="340%"><feGaussianBlur stdDeviation="50"/></filter>`;
export const svg = (w, h, body, defs = '') => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs>${FILTERS}${defs}</defs>${body}</svg>`;
