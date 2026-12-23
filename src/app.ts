import type { Files } from './save/files';
import type { Store } from './save/store';
import type { Clips } from './voice/clips';
import type { Speaker } from './voice/speaker';

/** What scenes and the family area share. Filled once in main.ts, before the first scene starts. */
export interface App { files: Files; store: Store; clips: Clips; speaker: Speaker; openFamily: () => void }
export const app = {} as App;
/** True only in the separate studio version for recording the default voice. */
export const IS_STUDIO = import.meta.env.VITE_STUDIO === '1';
