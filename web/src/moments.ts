// What events, deaths and the reveal ask of the screens. Pure reading of the player's view.
import type { GivenOrder } from '../../engine/types.ts';
import type { PlayerView } from '../../engine/view.ts';
import { shortName } from './components/names.ts';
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

/**
 * The view as it was, with what the player's own act just got them: what was said, the face it was said
 * with, the count of questions, what was handed over or found, and the text of the thing looked at.
 * Everything else waits for the full screen. Nothing else may be taken from `now`: a whole list
 * would bring with it what the event added.
 */
export function veil(before: PlayerView, now: PlayerView, act: { handed: boolean; propId?: string }): PlayerView {
  const known = new Set(before.notebook.clues.map((c) => c.id));
  const looked = now.places.flatMap((p) => p.props).find((x) => x.id === act.propId);
  return {
    ...before, transcripts: now.transcripts, questionsLeft: now.questionsLeft, activeSuspectId: now.activeSuspectId,
    suspects: before.suspects.map((s) => ({ ...s, mood: now.suspects.find((x) => x.id === s.id)?.mood ?? s.mood })),
    notebook: act.handed ? { ...before.notebook, clues: [...before.notebook.clues, ...now.notebook.clues.filter((c) => !known.has(c.id))] } : before.notebook,
    places: !looked ? before.places : before.places.map((place) => ({
      ...place,
      // A thing read before keeps the words it had then.
      props: place.props.map((x) => (x.id === looked.id && x.text === null ? { ...x, text: looked.text, examined: looked.examined } : x)),
    })),
  };
}

/** What the player had the constable do. It does not say whether it helped. */
export function orderLine(view: PlayerView, { kind, suspectIds }: GivenOrder): string {
  const [a, b] = suspectIds.map((id) => {
    const suspect = view.suspects.find((s) => s.id === id);
    return suspect ? shortName(suspect) : 'somebody';
  });
  const did = { guard: `sit with ${a}`, apart: `keep ${a} and ${b} apart`, listen: `listen in on ${a} and ${b}` }[kind];
  return `You had the constable ${did} while you were away.`;
}
