/** Everything is laid out on a stage 720 units high; its width follows the phone (4:3 tablets to 21:9 phones). */
export const H = 720;
export const WORLD = 2560;
const MIN_W = 960;
const MAX_W = 1760;

export interface View { w: number; res: number }

export function computeView(cssW: number, cssH: number, dpr: number): View {
  const w = Math.round(Math.min(MAX_W, Math.max(MIN_W, (H * cssW) / Math.max(1, cssH))));
  // Never draw more than 1080 lines: sharper than the art, and slow on phones with 3 GB of RAM.
  const res = Math.min(1.5, Math.max(1, (cssH * dpr) / H));
  return { w, res: Math.round(res * 100) / 100 };
}
/** Furthest the camera may scroll. */
export const maxScroll = (view: View) => WORLD - view.w;
