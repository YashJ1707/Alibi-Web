import type { ReactNode } from 'react';
import type { Exhibit } from '../../../engine/types.ts';
import type { Block } from './words.ts';

/** One drawing on an 800 x 600 sheet. It holds no words of its own: `write` says where the given ones go. */
export interface ExhibitArt {
  paint(id: string, exhibit: Exhibit): ReactNode;
  write?(exhibit: Exhibit): Block[];
}
