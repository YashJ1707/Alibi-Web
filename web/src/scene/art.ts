import type { ReactNode } from 'react';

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
