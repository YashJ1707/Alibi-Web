// What both ways of playing in a terminal share for orders, plants and the reveal.
import { GameError } from '../engine/errors.ts';
import type { GivenOrder } from '../engine/types.ts';
import type { PlayerView } from '../engine/view.ts';

const USAGE: Record<GivenOrder['kind'], string> = {
  guard: 'guard <suspect>', apart: 'apart <suspect> <suspect>', listen: 'listen <suspect> <suspect>',
};

export const orderUsage = (orders: readonly GivenOrder['kind'][]): string => orders.map((x) => USAGE[x]).join(' | ');

type Card = PlayerView['suspects'][number];

/**
 * The id of whoever was typed, by id or by the name on their card as it now reads, whole or first.
 * Anything else is handed back for the refusal that follows.
 */
export function suspectRef(view: PlayerView, typed = ''): string {
  const word = typed.toLowerCase();
  const only = (test: (s: Card) => boolean) => {
    const found = view.suspects.filter(test);
    return found.length === 1 ? found[0]!.id : undefined;
  };
  return only((s) => s.id === word) ?? only((s) => s.name.toLowerCase() === word)
    ?? only((s) => s.name.toLowerCase().split(' ')[0] === word) ?? typed;
}

/**
 * For an id that is no longer in sight: the one thing now there whose id carries it on, as
 * "husk-bin-empty" does "husk-bin". Judged by what the player can see, and by nothing else.
 */
export function replacement(visible: { id: string }[], typed: string): string | undefined {
  const found = typed ? visible.filter((x) => x.id.startsWith(`${typed}-`)) : [];
  return found.length === 1 ? found[0]!.id : undefined;
}

/** The words after "done" or "end". None is no order; the engine judges the names. */
export function parseOrder(view: PlayerView, [kind, ...names]: string[]): GivenOrder | undefined {
  if (kind === undefined) return undefined;
  if (kind !== 'guard' && kind !== 'apart' && kind !== 'listen') throw new GameError('An order is guard, apart or listen.');
  return { kind, suspectIds: names.map((x) => suspectRef(view, x)) };
}

/** What may still be planted with this suspect, or null. */
export function plantHint(view: PlayerView, suspectId: string): string | null {
  const about = view.plants?.pairs.filter((p) => p.to === suspectId).map((p) => p.about) ?? [];
  return view.plants && view.plants.left > 0 && about.length
    ? `You may tell them that one of these has named them (${view.plants.left} left): ${about.join(', ')}` : null;
}

export const revealLines = (view: PlayerView): string[] => view.reveal?.text ?? [];
export const afterwordLines = (view: PlayerView): string[] =>
  (view.ending?.afterword?.length ? ['The road not taken', ...view.ending.afterword.map((x) => `  ${x}`)] : []);

/** What has just been ordered. It covered the time the player was away that once, and no more. */
export function orderGiven(view: PlayerView, { kind, suspectIds }: GivenOrder): string {
  const [a, b] = suspectIds.map((id) => view.suspects.find((s) => s.id === id)?.name ?? id);
  const done = kind === 'guard' ? `The constable sat with ${a}`
    : kind === 'apart' ? `${a} and ${b} were kept apart` : `The constable listened to ${a} and ${b}`;
  return `${done} while your back was turned. Next time you leave somebody, it takes a new order.`;
}

/** The one line that follows a warning just given, where something can be ordered about it. */
export function warningHint(view: PlayerView): string | null {
  if (!view.orders || view.status !== 'playing') return null;
  return view.activeSuspectId
    ? 'If you go to somebody else now, time passes first. End this interview with an order if you want one.'
    : 'To give an order about it, question somebody and end that interview with one.';
}
