// How long each shot of an opening stays up, and when each of its sentences comes in. Pure.

/** Never so short that it flickers by. */
export const MIN_SHOT_MS = 4500;
const BASE_MS = 1400;
/** Comfortable reading. */
const WORD_MS = 330;
const FIRST_SENTENCE_MS = 500;
/** The words come in a little ahead of the reader. */
const REVEAL_WORD_MS = 240;

const words = (text: string) => text.split(/\s+/).filter(Boolean).length;

export const sentences = (text: string): string[] =>
  text.trim().split(/(?<=[.!?]["'”’)]?)(?<!\b(?:Mr|Mrs|Ms|Dr|St)\.)\s+/).filter(Boolean);

export const shotMs = (text: string): number => Math.max(MIN_SHOT_MS, BASE_MS + WORD_MS * words(text));

/** For each sentence, the milliseconds into the shot at which it appears. */
export function revealAt(parts: string[]): number[] {
  let at = FIRST_SENTENCE_MS;
  return parts.map((part) => {
    const now = at;
    at += words(part) * REVEAL_WORD_MS;
    return now;
  });
}
