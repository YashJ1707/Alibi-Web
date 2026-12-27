// Small decisions the screens make, kept free of React so they can be tested.
import type { PlayerView } from '../../../engine/view.ts';

/** The place to show: the one wanted if the case has it, else the start. */
export function currentPlace(view: PlayerView, wanted: string | null, start: string): PlayerView['places'][number] {
  return view.places.find((p) => p.id === wanted) ?? view.places.find((p) => p.id === start) ?? view.places[0]!;
}

type Place = PlayerView['places'][number];
type Prop = Place['props'][number];

/** The things to be seen in the room itself, and those in sight within one of them. */
export const topProps = (place: Place): Prop[] => place.props.filter((p) => p.within === undefined);
export const propsWithin = (place: Place, id: string): Prop[] => place.props.filter((p) => p.within === id);

/** Looked at, along with everything now in sight within it. Says nothing about what is not in sight. */
export const isDone = (place: Place, prop: Prop): boolean => prop.examined && propsWithin(place, prop.id).every((p) => p.examined);

/** Answers up to here are old news. While a question is out, that is everything said so far. */
export const saidUpTo = (before: number, length: number, asking: boolean) => (asking ? length : before);

export interface Scroll { top: number; height: number; window: number }

/** Whether the talk should keep following the words: not once the player has scrolled up. */
export function follows(stuck: boolean, lastTop: number, now: Scroll): boolean {
  if (now.height - now.top - now.window < 8) return true;
  return now.top < lastTop ? false : stuck;
}

/** A click that is really the tail of the gesture that opened the thing. `detail` is 0 from the keyboard. */
export const accidental = (detail: number, openFor: number) => detail > 1 || (detail > 0 && openFor < 400);

/** The narrower test for a button: only the second click of the double click that opened it. */
export const openingTail = (detail: number, openFor: number) => detail > 1 && openFor < 400;
