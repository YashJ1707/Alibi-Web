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

/** From when the case starts to four hours later, as questions are used. */
export function clockText(view: PlayerView): string {
  const [hour = 0, minute = 0] = view.brief.startTime.split(':').map(Number);
  const minutes = (hour * 60 + minute + Math.round(morning(view) * 240)) % (24 * 60);
  const h = Math.floor(minutes / 60);
  return `${h % 12 || 12}:${String(minutes % 60).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`;
}
