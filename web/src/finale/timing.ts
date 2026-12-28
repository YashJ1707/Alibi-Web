// When everything in the closing scene happens, in ms from its start. The drawings and the sounds both read it.
import type { CSSProperties } from 'react';

export type FinaleHow = 'confession' | 'accusation' | null;
export type FinaleSound = 'signature' | 'stamp' | 'camera' | 'door' | 'seal';

export const SCENE_MS = 8000;

/** Four shots: the desk, the walk, the car, and the desk again with the case closed. */
export const DESK = { from: 0, mark: 500, to: 1950 };
export const WALK = { from: 1850, to: 4050 };
export const CAR = { from: 3950, board: 4250, seated: 4650, shut: 5050, leave: 5350, to: 6400 };
export const CLOSED = { from: 6200, photo: 6350, seal: 7150 };
/** Bulbs, far enough apart that no second ever holds more than two. */
export const FLASHES = [4300, 4950, 5650, 6300];
export const COLD = { file: 500, away: 2100, drawer: 2500, shut: 3700, lamp: 4700, seal: 6000 };

/** Sounds, in the order they fall. Each marks the moment something lands or shuts. */
export function cues(how: FinaleHow): { at: number; sound: FinaleSound }[] {
  if (how === null) return [{ at: COLD.shut, sound: 'door' }, { at: COLD.seal, sound: 'seal' }];
  const all: { at: number; sound: FinaleSound }[] = [
    { at: DESK.mark, sound: how === 'confession' ? 'signature' : 'stamp' },
    ...FLASHES.map((at) => ({ at, sound: 'camera' as const })),
    { at: CAR.shut, sound: 'door' },
    { at: CLOSED.seal, sound: 'seal' },
  ];
  return all.sort((a, b) => a.at - b.at);
}

/** Runs a keyframe set once. Without it, an element keeps its own style, which is how the scene ends. */
export const play = (name: string, at: number, ms: number, ease = 'ease-in-out', times = 1): CSSProperties =>
  ({ animation: `finale-${name} ${ms}ms ${ease} ${at}ms ${times} both` });
