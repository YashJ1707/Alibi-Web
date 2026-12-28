import { createElement } from 'react';
import { Haldi, Job, Midnight, MurderSite, People, Victim } from '../../art/opening-haldi.tsx';
import { Wada } from '../../art/Wada.tsx';
import { Jeep } from '../../finale/cars.tsx';
import { WadaStreet } from '../../finale/outside.tsx';
import type { CaseArt } from '../art.ts';
import { haldiCloseups } from '../closeups/haldi.tsx';
import { backDoor } from '../places/back-door.tsx';
import { courtyard } from '../places/courtyard.tsx';
import { kitchen } from '../places/kitchen.tsx';
import { laundry } from '../places/laundry.tsx';
import { study } from '../places/study.tsx';
import { terrace } from '../places/terrace.tsx';
import type { Spot } from '../types.ts';

const at = (scale: number, x: number, y: number): Spot => ({ x, y, scale });

export const art: CaseArt = {
  places: { courtyard, kitchen, study, laundry, terrace, 'back-door': backDoor },
  stands: {
    rohit: { spot: at(0.72, 390, 748), company: [at(0.72, 490, 757), at(0.72, 585, 766), at(0.72, 675, 774)] },
    anand: { spot: at(0.72, 1210, 748), company: [at(0.72, 1110, 757), at(0.72, 1015, 766), at(0.72, 925, 774)] },
    kusum: { spot: at(0.74, 720, 765), company: [at(0.74, 825, 772), at(0.74, 930, 779), at(0.74, 1035, 786)] },
    meera: { spot: at(0.74, 980, 772), company: [at(0.74, 875, 762), at(0.74, 1085, 782), at(0.74, 770, 752)] },
  },
  closeups: haldiCloseups,
  cover: (id) => createElement(Wada, { id }),
  intro: {
    haldi: (id) => createElement(Haldi, { id }),
    victim: (id) => createElement(Victim, { id }),
    midnight: (id) => createElement(Midnight, { id }),
    scene: (id) => createElement(MurderSite, { id }),
    people: (id) => createElement(People, { id }),
    job: (id) => createElement(Job, { id }),
  },
  floors: [
    { name: 'Upstairs', places: ['study', 'terrace'] },
    { name: 'Ground floor', places: ['kitchen', 'courtyard', 'laundry', 'back-door'] },
  ],
  arrest: { outside: (id) => createElement(WadaStreet, { id }), car: (parts) => createElement(Jeep, parts), uniform: 'modern' },
};
