// What both ways of playing in a terminal share for orders, plants and the reveal.
import { GameError } from '../engine/errors.ts';
import type { GivenOrder } from '../engine/types.ts';
import type { PlayerView } from '../engine/view.ts';

const USAGE: Record<GivenOrder['kind'], string> = {
  guard: 'guard <suspect>', apart: 'apart <suspect> <suspect>', listen: 'listen <suspect> <suspect>',
};

export const orderUsage = (orders: readonly GivenOrder['kind'][]): string => orders.map((x) => USAGE[x]).join(' | ');

/** The words after "done" or "end". None is no order; the engine judges the names. */
export function parseOrder([kind, ...suspectIds]: string[]): GivenOrder | undefined {
  if (kind === undefined) return undefined;
  if (kind !== 'guard' && kind !== 'apart' && kind !== 'listen') throw new GameError('An order is guard, apart or listen.');
  return { kind, suspectIds };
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
