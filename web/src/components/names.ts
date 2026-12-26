import type { PlayerView } from '../../../engine/view.ts';

export type Suspect = PlayerView['suspects'][number];

export const shortName = (s: { name: string }) => s.name.split(' ')[0]!;

/** What a notebook item is called on screen; ids stay internal. */
export function itemName(view: PlayerView, id: string): string {
  const clue = view.notebook.clues.find((c) => c.id === id);
  if (clue) return clue.name;
  const claim = view.notebook.claims.find((c) => c.id === id);
  if (!claim) return 'Something from your notebook';
  const speaker = view.suspects.find((s) => s.id === claim.speakerId);
  return `${speaker ? shortName(speaker) : 'Someone'}: ${claim.text}`;
}

export const moodWords = { calm: 'composed', nervous: 'uneasy', angry: 'angry', sad: 'shaken' } as const;
