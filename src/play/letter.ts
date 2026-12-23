import type { Child } from '../save/model';

/** A child's voice letter to the family, one per land. */
export const lettersOf = (c: Child): string => `letters/${c.face}_`;
export const letterPath = (c: Child, land: string): string => `${lettersOf(c)}${land}.wav`;
/** What a grandmother recorded for the end of a land. It is stored and backed up like a phrase. */
export const messageId = (land: string): string => `message_${land}`;
export const MAX_LETTER_SECONDS = 60;
