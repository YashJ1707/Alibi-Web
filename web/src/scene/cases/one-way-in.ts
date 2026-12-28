import type { CaseArt } from '../art.ts';
import { farmCloseups } from '../farm/closeups.tsx';
import { cowshed } from '../farm/cowshed.tsx';
import { hall } from '../farm/hall.tsx';
import { loft } from '../farm/loft.tsx';
import { veranda } from '../farm/veranda.tsx';
import type { Spot } from '../types.ts';

const at = (x: number, y: number): Spot => ({ x, y, scale: 0.62 });

export const art: CaseArt = {
  places: { veranda, hall, loft, cowshed },
  stands: {
    rekha: { spot: at(1120, 806), company: [at(1035, 798), at(950, 790), at(865, 782)] },
    tony: { spot: at(705, 806), company: [at(790, 798), at(875, 790), at(960, 782)] },
    dattaram: { spot: at(1120, 812), company: [at(1035, 804), at(950, 796), at(865, 788)] },
    anusuya: { spot: at(705, 812), company: [at(790, 804), at(875, 796), at(960, 788)] },
  },
  closeups: farmCloseups,
  cover: () => null,
  intro: {},
};
