import type { ReactNode } from 'react';
import type { Spot } from './types.ts';

/** A rectangle in scene units. */
export interface Area {
  x: number; y: number; w: number; h: number;
  /** Raises the name tag, where a neighbour's would be in the way. */
  lift?: number;
}

/** One place: its drawing in depth layers, and where its props and exits are. */
export interface Place {
  props: Record<string, Area>;
  exits: Record<string, Area>;
  /** `light` is 0 at dawn and 1 in full morning; `id` prefixes gradient ids. */
  paint(light: number, id: string): { far?: ReactNode; back: ReactNode; mid: ReactNode; front?: ReactNode };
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

/** Everything drawn for one case, by the ids in its file. Whatever is missing falls back to something plain. */
export interface CaseArt {
  places: Record<string, Place>;
  stands: Record<string, Stand>;
  closeups: Record<string, CloseUpArt>;
  /** The start screen and the case list. */
  cover: (id: string) => ReactNode;
  /** Opening panels, by the name in `intro[].art`. */
  intro: Record<string, (id: string) => ReactNode>;
  /** How the floor plan is laid out, top floor first. Places left out are listed together. */
  floors?: { name: string; places: string[] }[];
}
