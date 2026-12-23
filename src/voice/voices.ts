/** Family voices a parent can record. */
export const VOICES = ['ayeeyo', 'awoowe', 'hooyo', 'aabo'] as const;
export type Voice = (typeof VOICES)[number];
/** The default voice as recorded in the studio version, before it is added to the app. */
export const STUDIO = 'studio';
export type AnyVoice = Voice | typeof STUDIO;
