// The close-up views of A Very Tidy Burglary, by the thing they look into.
import type { CloseUpArt } from '../art.ts';
import { hallCloseups } from './bungalow-hall.tsx';
import { roomCloseups } from './bungalow-rooms.tsx';

export const tidyCloseups: Record<string, CloseUpArt> = { ...hallCloseups, ...roomCloseups };
