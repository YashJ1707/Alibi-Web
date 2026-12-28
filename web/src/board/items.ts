// What can be pinned: only what the player's own view already holds.
import type { PlayerView } from '../../../engine/view.ts';
import { shortName } from '../components/names.ts';
import type { Suspect } from '../components/names.ts';
import type { Board, Kind } from './board.ts';

type Notebook = PlayerView['notebook'];

export interface Item {
  id: string;
  kind: Kind;
  title: string;
  text: string;
  suspect?: Suspect;
  clue?: Notebook['clues'][number];
  claim?: Notebook['claims'][number];
  dead?: true;
}

export function itemsOf(view: PlayerView): Item[] {
  // The opening panel called `victim`, or the first one there is.
  const victim = view.intro.find((p) => p.id === 'victim') ?? view.intro[0];
  return [
    ...(victim ? [{ id: 'v:victim', kind: 'victim' as const, title: victim.title, text: victim.text }] : []),
    ...view.suspects.map((s) => ({ id: `p:${s.id}`, kind: 'suspect' as const, title: s.name, text: `${s.role}, ${s.age}. ${s.intro}`, suspect: s, ...(view.dead?.includes(s.id) ? { dead: true as const } : {}) })),
    ...view.notebook.clues.map((c) => ({ id: `c:${c.id}`, kind: 'clue' as const, title: c.name, text: c.text, clue: c })),
    ...view.notebook.claims.map((c) => {
      const speaker = view.suspects.find((s) => s.id === c.speakerId);
      return { id: `k:${c.id}`, kind: 'claim' as const, title: speaker ? shortName(speaker) : 'Someone', text: c.text, claim: c };
    }),
  ];
}

export const noteItem = (board: Board, id: string): Item => ({ id, kind: 'note', title: 'Note', text: board.notes[id] ?? '' });

const WORDS: Record<Kind, string> = { victim: 'Victim', suspect: 'Suspect', clue: 'Evidence', claim: 'Statement', note: 'Note' };
export const kindWord = (item: Item) => WORDS[item.kind];

const cropped = (text: string, most: number) => (text.length > most ? `${text.slice(0, most - 3).trimEnd()}...` : text);

/** A card in one line, for lists and screen readers. */
export function lineOf(item: Item): string {
  if (item.kind === 'claim') return `${item.title}: ${cropped(item.text, 70)}`;
  if (item.kind === 'note') return `Note: ${cropped(item.text, 50) || 'empty'}`;
  return item.title;
}
