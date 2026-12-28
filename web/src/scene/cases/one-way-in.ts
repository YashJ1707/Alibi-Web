import { createElement } from 'react';
import { CanvasJeep } from '../../finale/farm-jeep.tsx';
import type { CaseArt } from '../art.ts';
import { farmCloseups } from '../farm/closeups.tsx';
import { cowshed } from '../farm/cowshed.tsx';
import { hall } from '../farm/hall.tsx';
import { loft } from '../farm/loft.tsx';
import { Cover, FarmRoad, HearthPicture, JobPicture, PeoplePicture, PlacePicture, PrintsPicture, RevealPicture, RoadPicture, VictimPicture } from '../farm/pictures.tsx';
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
  cover: (id) => createElement(Cover, { id }),
  intro: {
    place: (id) => createElement(PlacePicture, { id }),
    road: (id) => createElement(RoadPicture, { id }),
    victim: (id) => createElement(VictimPicture, { id }),
    prints: (id) => createElement(PrintsPicture, { id }),
    hearth: (id) => createElement(HearthPicture, { id }),
    people: (id) => createElement(PeoplePicture, { id }),
    job: (id) => createElement(JobPicture, { id }),
  },
  reveal: { reveal: (id) => createElement(RevealPicture, { id }) },
  floors: [
    { name: 'Under the roof', places: ['loft'] },
    { name: 'Ground floor', places: ['veranda', 'hall', 'cowshed'] },
  ],
  arrest: { outside: (id) => createElement(FarmRoad, { id }), car: (parts) => createElement(CanvasJeep, parts), uniform: 'modern', rain: true },
  ambience: 'rain',
};
