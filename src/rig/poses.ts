/** Animations as pure functions of time, so they can be tested without a screen. Angles are in radians. */
export const MOODS = ['idle', 'walk', 'happy', 'thinking', 'surprised', 'sit', 'talk', 'call', 'tumble', 'sleep'] as const;
/** Shown one after another when a child taps a character for fun. */
export const PLAYFUL: readonly Mood[] = ['happy', 'thinking', 'surprised'];
export type Mood = (typeof MOODS)[number];
export interface Bone { a?: number; x?: number; y?: number; s?: number }
export interface Pose { bones: Record<string, Bone>; eyes: string; mouth: string }
export type Poser = (mood: Mood, t: number) => Pose;

const { sin, cos, abs, max, exp, PI } = Math;
const TAU = PI * 2;
/** Eyes shut for a moment every few seconds. */
const blink = (t: number, open: string) => (t % 3.7 < 0.13 || (t % 11.1 > 4 && t % 11.1 < 4.12) ? 'closed' : open);
/** One quick start that settles. */
const jolt = (t: number) => exp(-t * 5) * sin(max(0, t) * 16);

function fourLegs(p: number, swing: number, bend: number): Record<string, Bone> {
  const leg = (name: string, phase: number): Record<string, Bone> => {
    const q = p + phase;
    return { [name]: { a: -sin(q) * swing }, [`${name}2`]: { a: max(0, cos(q)) * bend } };
  };
  return { ...leg('legNB', 0), ...leg('legNF', 0.6), ...leg('legFB', PI), ...leg('legFF', PI + 0.6) };
}

export const nirig: Poser = (mood, t): Pose => {
  const breath = sin(t * 2.2);
  switch (mood) {
    case 'walk': {
      const p = t * 7.4;
      return { eyes: blink(t, 'open'), mouth: 'smile', bones: {
        ...fourLegs(p, 0.42, 0.75), body: { y: -abs(sin(p)) * 5, a: sin(p * 2) * 0.012 },
        neck: { a: sin(p * 2 + 0.6) * 0.05 }, head: { a: -sin(p * 2) * 0.05 }, tail: { a: sin(p) * 0.3 }, bell: { a: sin(p * 2) * 0.35 }, ear: { a: sin(p * 2) * 0.12 }, tuft: { a: sin(p * 2 + 1) * 0.08 } } };
    }
    case 'happy': {
      const p = t * 8.5; const up = abs(sin(p));
      return { eyes: 'happy', mouth: 'open', bones: {
        body: { y: -up * 34, a: sin(p) * 0.05 }, legNB: { a: up * 0.35 }, legFB: { a: up * 0.25 }, legNF: { a: -up * 0.45 }, legFF: { a: -up * 0.3 }, legNB2: { a: up * 0.5 }, legFB2: { a: up * 0.4 }, legNF2: { a: up * 0.8 }, legFF2: { a: up * 0.7 },
        neck: { a: -0.08 + sin(p) * 0.1 }, head: { a: -0.12 + sin(p + 1) * 0.12 }, tail: { a: 0.5 + sin(p * 2) * 0.5 }, bell: { a: sin(p) * 0.6 }, ear: { a: sin(p * 2) * 0.35 }, earF: { a: -sin(p * 2) * 0.3 }, tuft: { a: sin(p) * 0.2 } } };
    }
    case 'thinking':
      return { eyes: blink(t, 'think'), mouth: 'hm', bones: {
        body: { y: breath }, neck: { a: -0.1 + sin(t * 1.1) * 0.02 }, head: { a: -0.2 + sin(t * 1.3) * 0.05 }, tail: { a: sin(t * 1.6) * 0.15 },
        ear: { a: max(0, sin(t * 3)) ** 6 * 0.6 }, legNF: { a: -0.15 - max(0, sin(t * 2.6)) * 0.3 }, legNF2: { a: 0.25 + max(0, sin(t * 2.6)) * 0.5 } } };
    case 'surprised': {
      const j = jolt(t);
      return { eyes: 'wide', mouth: 'o', bones: {
        body: { y: -max(0, j) * 42, a: -0.05 - j * 0.05 }, neck: { a: -0.2 - j * 0.15 }, head: { a: 0.12 + sin(t * 18) * 0.01 }, tail: { a: 0.9 }, ear: { a: 0.55 }, earF: { a: 0.25 }, tuft: { a: -0.15, s: 1.2 }, bell: { a: j },
        legNF: { a: -0.22 }, legFF: { a: -0.14 }, legNB: { a: 0.16 }, legFB: { a: 0.2 } } };
    }
    case 'sit': case 'sleep': // Kneeling, legs folded under, as camels rest.
      return { eyes: mood === 'sleep' ? 'closed' : blink(t, 'happy'), mouth: 'smile', bones: {
        body: { y: 78 + breath * 1.5 }, legNB: { a: -1.25 }, legNB2: { a: 2.5 }, legFB: { a: -1.2 }, legFB2: { a: 2.45 }, legNF: { a: -1.3 }, legNF2: { a: 2.65 }, legFF: { a: -1.25 }, legFF2: { a: 2.6 },
        neck: { a: (mood === 'sleep' ? 0.5 : 0.04) + sin(t * 1.1) * 0.03 }, head: { a: (mood === 'sleep' ? 0.12 : 0) + sin(t * 1.1 + 0.7) * 0.06 }, tail: { a: sin(t * 2) * 0.2 }, ear: { a: max(0, sin(t * 1.7)) ** 12 * 0.7 } } };
    case 'call': // Stretches its neck toward something and paws the ground: "look, there!"
      return { eyes: 'wide', mouth: sin(t * 6) > 0.6 ? 'open' : 'smile', bones: {
        body: { a: 0.05, y: breath }, neck: { a: 0.42 + sin(t * 3.4) * 0.09 }, head: { a: -0.28 + sin(t * 3.4 + 0.6) * 0.06 }, ear: { a: -0.2 }, earF: { a: -0.2 }, tail: { a: 0.4 + sin(t * 7) * 0.3 }, bell: { a: sin(t * 3.4) * 0.4 },
        legNF: { a: -0.35 - max(0, sin(t * 5)) * 0.35 }, legNF2: { a: 0.4 + max(0, sin(t * 5)) * 0.6 } } };
    case 'tumble': { // Rolls onto its side, legs in the air, and enjoys it.
      const k = Math.min(1, t * 3); const kick = sin(t * 13) * 0.3 * k;
      return { eyes: t < 0.5 ? 'wide' : 'happy', mouth: 'open', bones: {
        root: { a: -1.35 * k, y: -48 * k }, neck: { a: 0.35 + sin(t * 5) * 0.08 }, head: { a: 0.2 + sin(t * 5 + 1) * 0.1 }, tail: { a: sin(t * 9) * 0.5 }, ear: { a: 0.4 },
        legNB: { a: kick }, legFB: { a: -kick }, legNF: { a: -kick - 0.2 }, legFF: { a: kick - 0.2 }, legNB2: { a: 0.5 }, legFB2: { a: 0.6 }, legNF2: { a: 0.7 }, legFF2: { a: 0.5 } } };
    }
    default:
      return { eyes: blink(t, 'open'), mouth: 'smile', bones: {
        body: { y: breath * 1.5 }, neck: { a: sin(t * 1.1) * 0.03 }, head: { a: sin(t * 1.1 + 0.7) * 0.05 }, tail: { a: sin(t * 2.4) * 0.22 }, ear: { a: max(0, sin(t * 1.7)) ** 12 * 0.7 }, bell: { a: sin(t * 1.1) * 0.06 } } };
  }
};

/** The child and Ayeeyo share one set of movements; `k` holds what differs. */
const person = (k: { stride: number; pace: number; chinA: number; chinS: number; hop: number; sit: number }): Poser => (mood, t): Pose => {
  const breath = sin(t * 2);
  switch (mood) {
    case 'walk': {
      const p = t * k.pace;
      return { eyes: blink(t, 'open'), mouth: 'smile', bones: {
        legN: { a: sin(p) * k.stride }, legF: { a: -sin(p) * k.stride }, footN: { x: sin(p) * 13, y: -max(0, cos(p)) * 7 }, footF: { x: -sin(p) * 13, y: -max(0, -cos(p)) * 7 },
        body: { y: -abs(cos(p)) * 4, a: 0.03 + sin(p) * 0.015 }, armN: { a: -sin(p) * k.stride * 0.95 }, armF: { a: sin(p) * k.stride * 0.95 }, head: { a: sin(p * 2) * 0.025 }, bag: { a: sin(p) * 0.12 }, scarfTail: { a: 0.1 + sin(p + 1) * 0.07 }, necklace: { a: sin(p) * 0.03 } } };
    }
    case 'happy': {
      const p = t * 7.5; const up = abs(sin(p)) * k.hop;
      return { eyes: 'happy', mouth: 'open', bones: {
        root: { y: -up }, body: { a: sin(p) * 0.04 }, legN: { a: 0.2 }, legF: { a: -0.25 }, armN: { a: 2.45 + sin(p * 2) * 0.22 }, armF: { a: -2.45 - sin(p * 2) * 0.22 }, head: { a: sin(p) * 0.09 }, bag: { a: -sin(p) * 0.25 }, scarfTail: { a: sin(p) * 0.2 }, necklace: { a: sin(p) * 0.08 } } };
    }
    case 'thinking':
      return { eyes: blink(t, 'think'), mouth: 'hm', bones: {
        body: { a: -0.02, y: breath * 0.8 }, head: { a: -0.1 + sin(t * 1.2) * 0.03 }, brows: { y: -3 }, armN: { a: k.chinA + sin(t * 5) * 0.03, s: k.chinS }, armF: { a: 0.12 } } };
    case 'surprised': {
      const j = jolt(t);
      return { eyes: 'wide', mouth: 'o', bones: {
        root: { y: -max(0, j) * 30 }, body: { a: -0.05 }, head: { a: -0.05 - j * 0.1, y: -2 }, brows: { y: -8 }, armN: { a: 0.95 + j * 0.3 }, armF: { a: -0.95 - j * 0.3 }, legN: { a: 0.08 }, legF: { a: -0.1 }, scarfTail: { a: -0.1 + j * 0.2 } } };
    }
    case 'sit': case 'sleep':
      return { eyes: mood === 'sleep' ? 'closed' : blink(t + 1.3, 'open'), mouth: 'smile', bones: {
        root: { y: k.sit }, ...(k.sit ? { legN: { a: -1.42 }, legF: { a: -1.25 } } : {}), body: { y: breath * 0.8 }, head: { a: (mood === 'sleep' ? 0.16 : 0) + sin(t * 0.9) * 0.05 }, armN: { a: -0.35 }, armF: { a: -0.5 }, bag: { a: 0.1 } } };
    case 'talk': // Calling out. The hands never show what a phrase means.
      return { eyes: blink(t + 1.3, 'open'), mouth: sin(t * 15) + sin(t * 9.3) > 0 ? 'open' : 'smile', bones: {
        body: { y: breath, a: 0.015 }, head: { a: 0.02 + sin(t * 5) * 0.045 }, armN: { a: 0.75 + sin(t * 3.4) * 0.12 }, armF: { a: -0.12 }, scarfTail: { a: sin(t * 3) * 0.06 } } };
    case 'call': // Beckoning. Only when a new phrase is acted out, never in a challenge.
      return { eyes: 'happy', mouth: sin(t * 13) > 0 ? 'open' : 'smile', bones: {
        body: { y: breath, a: 0.03 }, head: { a: sin(t * 3) * 0.05 }, armN: { a: 0.1 }, armF: { a: -1.75 + sin(t * 7) * 0.45 }, scarfTail: { a: sin(t * 3) * 0.06 } } };
    default:
      return { eyes: blink(t + 1.3, 'open'), mouth: 'smile', bones: {
        body: { y: breath * 1.2, a: sin(t * 0.9) * 0.008 }, head: { a: sin(t * 0.9) * 0.035 }, armN: { a: 0.06 + breath * 0.025 }, armF: { a: -0.06 - breath * 0.025 }, scarfTail: { a: sin(t * 1.3) * 0.04 } } };
  }
};
export const child = person({ stride: 0.55, pace: 8.6, chinA: -2.06, chinS: 0.7, hop: 30, sit: 44 });
export const ayeeyo = person({ stride: 0.3, pace: 5.4, chinA: -2.7, chinS: 0.8, hop: 9, sit: 0 });

/** Goats and sheep. "thinking" is chewing with the head down in the grass. */
export const herd: Poser = (mood, t): Pose => {
  const p = t * 9;
  const legs = (k: number) => ({ legNB: { a: -sin(p) * k }, legNF: { a: sin(p) * k }, legFB: { a: sin(p) * k }, legFF: { a: -sin(p) * k } });
  switch (mood) {
    case 'walk': return { eyes: blink(t, 'open'), mouth: 'smile', bones: { ...legs(0.4), body: { y: -abs(sin(p)) * 3 }, neck: { a: sin(p) * 0.05 }, tail: { a: sin(p) * 0.3 } } };
    case 'happy': { const up = abs(sin(p)); return { eyes: 'happy', mouth: 'open', bones: { root: { y: -up * 26 }, body: { a: sin(p) * 0.06 }, neck: { a: -0.15 }, ear: { a: sin(p * 2) * 0.4 }, tail: { a: sin(p * 3) * 0.5 }, legNF: { a: -up * 0.5 }, legFF: { a: -up * 0.4 }, legNB: { a: up * 0.4 }, legFB: { a: up * 0.3 } } }; }
    case 'thinking': return { eyes: blink(t, 'open'), mouth: sin(t * 9) > 0 ? 'hm' : 'smile', bones: { neck: { a: 1.05 + sin(t * 2.2) * 0.04, x: 2, y: 6 }, head: { a: 0.1 + sin(t * 9) * 0.03 }, tail: { a: max(0, sin(t * 2)) ** 8 * sin(t * 40) * 0.5 }, ear: { a: max(0, sin(t * 1.3)) ** 10 * 0.6 } } };
    case 'surprised': return { eyes: 'wide', mouth: 'o', bones: { root: { y: -max(0, jolt(t)) * 24 }, neck: { a: -0.15 }, ear: { a: 0.4 }, tail: { a: -0.4 } } };
    default: return { eyes: blink(t, 'open'), mouth: 'smile', bones: { body: { y: sin(t * 2) }, neck: { a: sin(t * 1.2) * 0.05 }, head: { a: sin(t * 1.2 + 1) * 0.04 }, ear: { a: max(0, sin(t * 1.9)) ** 12 * 0.6 }, tail: { a: sin(t * 3) * 0.12 } } };
  }
};
export const geel: Poser = (mood, t): Pose => {
  if (mood !== 'walk') return { eyes: blink(t, mood === 'happy' ? 'happy' : 'open'), mouth: 'smile', bones: { body: { y: sin(t * 1.4) * 1.5 }, neck: { a: sin(t * 0.8) * 0.03 }, head: { a: sin(t * 0.8 + 1) * 0.04 }, tail: { a: sin(t * 1.7) * 0.15 }, ear: { a: max(0, sin(t * 1.5)) ** 12 * 0.6 } } };
  const p = (t * 4.6) % TAU;
  return { eyes: blink(t, 'open'), mouth: 'smile', bones: { ...fourLegs(p, 0.32, 0.6), body: { y: -abs(sin(p)) * 5, a: sin(p) * 0.012 }, neck: { a: sin(p * 2 + 0.5) * 0.045 }, head: { a: -sin(p * 2) * 0.04 }, load: { a: sin(p + 0.8) * 0.015 }, tail: { a: sin(p) * 0.2 } } };
};
export const posers: Record<string, Poser> = { nirig, child, ayeeyo, seller_woman: ayeeyo, seller_man: ayeeyo, guest: ayeeyo, geel, goat_white: herd, goat_black: herd, goat_spotted: herd, sheep_blackhead: herd, sheep_red: herd };
