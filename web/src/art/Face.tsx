// Brows, eyes and mouth: the parts that change with mood. All four faces share one anchor grid.
import { useId } from 'react';
import type { Mood } from '../../../engine/view.ts';

export interface FaceStyle {
  brow: string;
  browWeight: number;
  lip: string;
  iris: string;
  lashes?: boolean;
}

const BROW: Record<Mood, { inner: number; mid: number; outer: number }> = {
  calm: { inner: 1, mid: -7, outer: 1 },
  nervous: { inner: -9, mid: -6, outer: 2 },
  angry: { inner: 9, mid: -2, outer: -6 },
  sad: { inner: -8, mid: -4, outer: 6 },
};

/** How high the upper lid arches at each corner, the lower lid depth and where the eye looks. */
const EYE: Record<Mood, { outer: number; inner: number; low: number; dx: number; dy: number; r: number }> = {
  calm: { outer: 9, inner: 9, low: 6, dx: 0, dy: 0, r: 5.4 },
  nervous: { outer: 13, inner: 13, low: 8, dx: 4.5, dy: 0, r: 4.4 },
  angry: { outer: 10, inner: 1, low: 5, dx: 0, dy: 0, r: 5 },
  sad: { outer: 3, inner: 10, low: 6, dx: 0, dy: 2.5, r: 5.2 },
};

const INK = '#2a1612';

function Eye({ x, side, mood, look }: { x: number; side: 1 | -1; mood: Mood; look: FaceStyle }) {
  const e = EYE[mood];
  const y = 124;
  const outer = x + side * 13;
  const inner = x - side * 12;
  const lid = `M${outer} ${y} C${x + side * 7} ${y - e.outer} ${x - side * 6} ${y - e.inner} ${inner} ${y + 1}`;
  const shape = `${lid} C${x - side * 5} ${y + e.low} ${x + side * 6} ${y + e.low} ${outer} ${y}Z`;
  const clip = useId();
  return (
    <g>
      <clipPath id={clip}><path d={shape} /></clipPath>
      <path d={shape} fill="#f3e4d2" />
      <g clipPath={`url(#${clip})`}>
        <circle cx={x + e.dx} cy={y + e.dy - 0.5} r={e.r} fill={look.iris} />
        <circle cx={x + e.dx} cy={y + e.dy - 0.5} r={e.r * 0.45} fill="#120a08" />
        <circle cx={x + e.dx - 1.8} cy={y + e.dy - 2.4} r={1.3} fill="#ffe2a8" />
      </g>
      <path d={lid} fill="none" stroke={INK} strokeWidth={look.lashes ? 3 : 2.2} strokeLinecap="round" />
      {look.lashes && <path d={`M${outer} ${y} l${side * 4} -3`} stroke={INK} strokeWidth={2} strokeLinecap="round" />}
      <path d={`M${outer - side * 3} ${y + e.low * 0.6} Q${x} ${y + e.low + 1} ${inner + side * 4} ${y + e.low * 0.5}`} fill="none" stroke={INK} strokeWidth={0.8} opacity={0.35} />
    </g>
  );
}

function Brow({ x, side, mood, look }: { x: number; side: 1 | -1; mood: Mood; look: FaceStyle }) {
  const b = BROW[mood];
  const y = 106;
  const inner = `${x - side * 12} ${y + b.inner}`;
  const outer = `${x + side * 17} ${y + b.outer}`;
  const w = look.browWeight;
  return (
    <path
      d={`M${inner} Q${x} ${y + b.mid - w / 2} ${outer} Q${x} ${y + b.mid + w} ${x - side * 12} ${y + b.inner + w}Z`}
      fill={look.brow}
      stroke={look.brow}
      strokeWidth={0.8}
      strokeLinejoin="round"
    />
  );
}

function Mouth({ mood, lip }: { mood: Mood; lip: string }) {
  const line = { fill: 'none', stroke: INK, strokeWidth: 2.4, strokeLinecap: 'round' as const };
  if (mood === 'nervous') {
    return (
      <g>
        <path d="M107 172 Q113 168 120 172 Q126 176 134 169 Q128 182 119 180 Q111 179 107 172Z" fill={lip} />
        <path d="M107 172 Q113 168 120 172 Q126 176 134 169" {...line} />
      </g>
    );
  }
  if (mood === 'angry') {
    return (
      <g>
        <path d="M105 177 Q111 165 120 167 Q129 165 135 177 Q120 171 105 177Z" fill="#f0dcc4" stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
        <path d="M108 177 Q120 173 132 177 Q120 185 108 177Z" fill={lip} />
      </g>
    );
  }
  if (mood === 'sad') {
    return (
      <g>
        <path d="M107 176 Q120 164 133 176 Q120 184 107 176Z" fill={lip} />
        <path d="M105 178 Q120 163 135 178" {...line} />
      </g>
    );
  }
  return (
    <g>
      <path d="M105 169 Q113 164 120 167 Q127 164 135 169 Q128 179 120 179 Q112 179 105 169Z" fill={lip} />
      <path d="M104 169 Q120 174 136 168" {...line} strokeWidth={1.8} />
    </g>
  );
}

export function Face({ mood, look }: { mood: Mood; look: FaceStyle }) {
  return (
    <g className="face" data-mood={mood}>
      <Eye x={98} side={-1} mood={mood} look={look} />
      <Eye x={142} side={1} mood={mood} look={look} />
      <Brow x={97} side={-1} mood={mood} look={look} />
      <Brow x={143} side={1} mood={mood} look={look} />
      <path d="M123 120 C123 134 131 146 129 151 Q126 156 119 154" fill="none" stroke="#6e3524" strokeWidth={2} strokeLinecap="round" opacity={0.75} />
      <path d="M111 151 Q113 155 117 153" fill="none" stroke="#6e3524" strokeWidth={2} strokeLinecap="round" opacity={0.75} />
      <Mouth mood={mood} lip={look.lip} />
      {mood === 'angry' && <path d="M116 100 l2 11 M125 100 l-2 11" stroke="#6e3524" strokeWidth={1.6} strokeLinecap="round" fill="none" />}
      {mood === 'nervous' && <path d="M79 100 q6 9 3 13 a4 4 0 0 1 -7 -2 q0 -4 4 -11Z" fill="#cfe4ff" opacity={0.8} />}
    </g>
  );
}
