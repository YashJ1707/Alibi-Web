// What every figure is made of: the light, the shape of a drawing, hands and feet.
import type { ReactNode } from 'react';
import type { FaceStyle } from './Face.tsx';

export const SHADE = '#1c1233';
export const LAMP = '#ffc46b';
/** Lamplight on slate blue: plain amber there mixes to an olive. */
export const ROSE = '#d98a78';

export interface Figure {
  skin: string;
  skinDark: string;
  head: string;
  look: FaceStyle;
  /** Hair and anything else behind the body. */
  back: ReactNode;
  body: ReactNode;
  /** Drawn on the skin, under the features. */
  skinDetail?: ReactNode;
  /** Hair and ornaments over the face. */
  front: ReactNode;
}

const SKIN_LINE = '#6e3524';

/** A relaxed hand hanging from the wrist at (x, y). side is -1 on the left of the drawing, 1 on the right. */
export function Hand({ x, y, side, skin }: { x: number; y: number; side: 1 | -1; skin: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${-side * 0.93} 0.93)`}>
      <path d="M5 2 C11 8 15 17 13 24 C11 28 8 27 7 23 L5 17Z" fill={skin} />
      <path d="M-7 -3 L7 -3 C10 7 11 17 9 26 C8 34 4 39 -1 39 C-7 39 -10 33 -10 24 C-11 14 -9 6 -7 -3Z" fill={skin} />
      <path d="M-4.5 26 L-4 36 M0.5 27 L1 38 M5 25 L5 34 M6 9 Q4 15 5 21" fill="none" stroke={SKIN_LINE} strokeWidth="1.2" strokeLinecap="round" opacity="0.6" />
    </g>
  );
}

/** A bare foot seen from the front, standing on y = 636 with the ankle at x. */
export function Foot({ x, side, skin }: { x: number; side: 1 | -1; skin: string }) {
  return (
    <g transform={`translate(${x} 604.5) scale(${side * 0.84} 0.84)`}>
      <path d="M-8 0 L8 0 C8 12 10 19 15 26 C20 32 18 37 10 37.5 L-7 38 C-12 37 -13 31 -10 24 C-8 17 -8 9 -8 0Z" fill={skin} />
      <path d="M-4 37 q0 -5 1 -6 M2 37.5 q0 -5 1 -6 M8 37 q0 -4 0 -5 M13 35 q-1 -3 -1.5 -4 M-6 18 q2 2 4 0" fill="none" stroke={SKIN_LINE} strokeWidth="1.2" strokeLinecap="round" opacity="0.6" />
    </g>
  );
}

/** What the arms are dressed in, for a pose that draws them somewhere else. */
export interface Sleeves {
  /** The top of the shoulder, and how far out it reaches on the left of the drawing. */
  y: number;
  out: number;
  lit: string;
  dark: string;
  trim: string;
  /** How far down the arm the cloth goes. */
  to: 'elbow' | 'forearm' | 'wrist';
  glove?: string;
}

export interface Standing {
  /** Where the top of the head (without hair) sits: it sets the person's height. */
  crown: number;
  sleeves: Sleeves;
  /** Everything below the chin, in the 240 x 640 box. In handcuffs, without the arms or anything held or carried. */
  body: (skin: string, cuffed: boolean) => ReactNode;
}
