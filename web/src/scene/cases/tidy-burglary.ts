import { createElement } from 'react';
import type { CaseArt } from '../art.ts';
import { bedroom } from '../bungalow/bedroom.tsx';
import { drawingRoom } from '../bungalow/drawing-room.tsx';
import { hall } from '../bungalow/hall.tsx';
import { office } from '../bungalow/office.tsx';
import { pantry } from '../bungalow/pantry.tsx';
import { Cover, Job, Night, People, Victim } from '../bungalow/pictures.tsx';
import { tidyCloseups } from '../closeups/tidy.tsx';
import type { Spot } from '../types.ts';

const at = (scale: number, x: number, y: number): Spot => ({ x, y, scale });

export const art: CaseArt = {
  places: { hall, pantry, office, bedroom, 'drawing-room': drawingRoom },
  stands: {
    leela: { spot: at(0.7, 906, 724), company: [at(0.7, 812, 730), at(0.7, 718, 724), at(0.7, 624, 730)] },
    dinbai: { spot: at(0.7, 1192, 742), company: [at(0.7, 1098, 736), at(0.7, 1004, 742), at(0.7, 910, 736)] },
    caetano: { spot: at(0.7, 1008, 742), company: [at(0.7, 1102, 748), at(0.7, 1196, 754), at(0.7, 1288, 760)] },
    // On the near side of the hat stand, which has a ring at the height of his wrist. Company keeps to the far side.
    baban: { spot: at(0.68, 566, 704), company: [at(0.68, 758, 704), at(0.68, 853, 700), at(0.68, 948, 704)] },
  },
  closeups: tidyCloseups,
  cover: (id) => createElement(Cover, { id }),
  intro: {
    victim: (id) => createElement(Victim, { id }),
    night: (id) => createElement(Night, { id }),
    people: (id) => createElement(People, { id }),
    job: (id) => createElement(Job, { id }),
  },
  floors: [
    { name: 'Upstairs', places: ['bedroom'] },
    { name: 'Ground floor', places: ['pantry', 'hall', 'office', 'drawing-room'] },
  ],
};
