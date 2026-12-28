import type { ReactNode } from 'react';
import type { Spot } from './types.ts';

/** A rectangle in scene units. */
export interface Area {
  x: number; y: number; w: number; h: number;
  /** Raises the name tag, where a neighbour's would be in the way. */
  lift?: number;
}

/** What is so in a place at the moment, for a drawing that changes. All of it is already known to the player. */
export interface PlaceNow {
  /** Every thing in sight there, including things inside others. */
  visible: ReadonlySet<string>;
  examined: ReadonlySet<string>;
  /** Suspects who have died, anywhere. */
  dead: ReadonlySet<string>;
}

/** One place: its drawing in depth layers, and where its props and exits are. */
export interface Place {
  props: Record<string, Area>;
  exits: Record<string, Area>;
  /** `light` is 0 at dawn and 1 in full morning; `id` prefixes gradient ids. Without `now`, the place as first seen. */
  paint(light: number, id: string, now?: PlaceNow): { far?: ReactNode; back: ReactNode; mid: ReactNode; front?: ReactNode };
}

/** `spot` is where someone stands at home; `company` is where up to three others join them, nearest first. */
export interface Stand { spot: Spot; company: Spot[] }

export interface CloseUpState {
  /** The inner props the player may see now. */
  visible: ReadonlySet<string>;
  /** Those already looked at. */
  examined: ReadonlySet<string>;
}

/** A thing with things inside it, drawn close, in the same 1600 x 900 units as a place. */
export interface CloseUpArt {
  areas: Record<string, Area>;
  paint(state: CloseUpState, id: string): ReactNode;
}

/** Where an arrest ends: the street outside, and who comes with which car. The ground is at y = 800. */
export interface ArrestArt {
  outside: (id: string) => ReactNode;
  /** Side on and facing right, with a rear door that shuts. `inside` is drawn in the back seat. */
  car: (parts: { id: string; inside?: ReactNode; moving?: boolean }) => ReactNode;
  uniform: 'modern' | 'period';
  rain?: boolean;
}

/** Everything drawn for one case, by the ids in its file. Whatever is missing falls back to something plain. */
export interface CaseArt {
  places: Record<string, Place>;
  stands: Record<string, Stand>;
  closeups: Record<string, CloseUpArt>;
  /** The menu's case files, the ending, and a panel with no picture of its own. */
  cover: (id: string) => ReactNode;
  /** Opening panels, by the name in `intro[].art`. */
  intro: Record<string, (id: string) => ReactNode>;
  /** The picture for the case's `reveal`, by the name in `reveal.art`. Drawn like an opening panel. */
  reveal?: Record<string, (id: string) => ReactNode>;
  /** How the floor plan is laid out, top floor first. Places left out are listed together. */
  floors?: { name: string; places: string[] }[];
  /** The street and the car for the closing scene. Left out, it is a plain night street. */
  arrest?: ArrestArt;
  /** What is heard behind the opening. Left out, a quiet night. */
  ambience?: 'rain' | 'night';
}
