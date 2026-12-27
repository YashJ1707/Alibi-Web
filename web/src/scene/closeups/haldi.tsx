// The close-up views of Haldi Night, by the thing they look into.
import type { CloseUpArt } from '../art.ts';
import { houseCloseups } from './house.tsx';
import { studyCloseups } from './study.tsx';
import { yardCloseups } from './yard.tsx';

export const haldiCloseups: Record<string, CloseUpArt> = { ...studyCloseups, ...yardCloseups, ...houseCloseups };
