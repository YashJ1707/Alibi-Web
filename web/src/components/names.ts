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

/** How much of the morning has gone: 0 at the start, 1 when no questions are left. */
export function morning(view: PlayerView): number {
  if (view.questionsTotal <= 0) return 0;
  return Math.min(1, Math.max(0, (view.questionsTotal - view.questionsLeft) / view.questionsTotal));
}

/** 6:40 am, moving toward 10:40 am as questions are used. */
export function clockText(view: PlayerView): string {
  const minutes = 6 * 60 + 40 + Math.round(morning(view) * 240);
  return `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')} am`;
}
