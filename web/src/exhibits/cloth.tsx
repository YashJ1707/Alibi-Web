// The table everything is laid on, and the one green and gold silk that several drawings share.
import type { ReactNode } from 'react';
import { range } from '../scene/bits.tsx';

export const SHADE = '#1c1233';
export const LAMP = '#ffc46b';
export const SILK = { lit: '#46aa76', mid: '#1f7a4e', deep: '#0d4430' };
export const ZARI = { lit: '#f8df90', mid: '#dfae40', deep: '#94651c' };

/** Dark felt under a lamp to the left. */
export function Table({ id }: { id: string }) {
  return (
    <g>
      <radialGradient id={`${id}table`} cx="0.24" cy="0.16" r="1.05">
        <stop offset="0" stopColor="#77627a" />
        <stop offset="0.5" stopColor="#443a5a" />
        <stop offset="1" stopColor="#1e1a33" />
      </radialGradient>
      <path d="M0 0 H800 V600 H0Z" fill={`url(#${id}table)`} />
      <path d={range(24).map((i) => `M${i * 60 - 600} 0 l600 600`).join(' ')} stroke="#fff" strokeWidth="1" opacity="0.03" />
    </g>
  );
}

/** A soft shadow under something whose outline is d. */
export function Under({ d, dx = 12, dy = 14 }: { d: string; dx?: number; dy?: number }) {
  return (
    <g fill="#0d0819" stroke="#0d0819" strokeLinejoin="round">
      <path d={d} transform={`translate(${dx} ${dy})`} strokeWidth="14" opacity="0.18" />
      <path d={d} transform={`translate(${dx * 0.6} ${dy * 0.6})`} strokeWidth="3" opacity="0.4" />
    </g>
  );
}

/** A photographic print lying on the table; the picture is drawn in the 720 x 500 window at 40, 34. */
export function Print({ id, children }: { id: string; children: ReactNode }) {
  const edge = 'M18 14 H782 V584 H18Z';
  return (
    <g>
      <Table id={id} />
      <Under d={edge} dx={6} dy={8} />
      <path d={edge} fill="#f3ecdc" />
      <path d="M18 14 H782 V584" fill="none" stroke="#fffaf0" strokeWidth="3" />
      <clipPath id={`${id}print`}><path d="M40 34 H760 V534 H40Z" /></clipPath>
      <g clipPath={`url(#${id}print)`}>{children}</g>
      <path d="M40 34 H760 V534 H40Z" fill="none" stroke="#2a2118" strokeWidth="1.5" opacity="0.5" />
    </g>
  );
}
