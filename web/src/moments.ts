// What events, deaths and the reveal ask of the screens. Pure reading of the player's view.
import type { PlayerView } from '../../engine/view.ts';
import type { Notice } from './state.ts';

type Place = PlayerView['places'][number];

export const isDead = (view: PlayerView, suspectId: string): boolean => view.dead?.includes(suspectId) ?? false;

/** A full screen the player has to see once. */
export type Moment = { key: 'reveal' } | { key: string; suspectId: string; text: string };

/** Those not yet seen, in the order they are shown: the reveal, then a death. */
export function momentsOf(view: PlayerView, seen: string[]): Moment[] {
  if (view.status !== 'playing') return [];
  const told = view.notices.filter((n) => n.kind === 'death');
  const all: Moment[] = [
    ...(view.reveal ? [{ key: 'reveal' as const }] : []),
    ...(view.dead ?? []).map((suspectId, i) => ({
      key: `death:${suspectId}`, suspectId,
      text: told[i]?.text ?? `${view.suspects.find((s) => s.id === suspectId)?.name ?? 'Somebody'} is dead.`,
    })),
  ];
  return all.filter((m) => !seen.includes(m.key));
}

/** What a place holds and how it reads: a change in this is something new there. */
export const signature = (place: Place): string => `${place.text}|${place.props.map((p) => p.id).sort().join()}`;

export const signatures = (view: PlayerView): Record<string, string> =>
  Object.fromEntries(view.places.map((p) => [p.id, signature(p)]));

const RANK: Partial<Record<Notice['kind'], number>> = { death: 0, warning: 1 };

/** A death first, then warnings, then the rest as they came. */
export const bySeverity = (notices: Notice[]): Notice[] =>
  [...notices].sort((a, b) => (RANK[a.kind] ?? 2) - (RANK[b.kind] ?? 2));
