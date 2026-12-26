// Shapes shared by the places: perspective solids, floors, cloth, flowers.
import type { ReactNode } from 'react';
import { blend, mix } from './light.ts';

export const WOOD = '#5b3520';
export const WOOD_LIT = '#8a5530';
export const WOOD_DARK = '#361f17';
export const BRASS = '#c8913c';
export const BRASS_LIT = '#f0cd7a';

/** The eye of someone standing in the room. */
export const VP = { x: 800, y: 380 };

export const range = (n: number) => Array.from({ length: n }, (_, i) => i);

/** A point pushed away from the viewer by `d` (0..1) towards the vanishing point. */
export const recede = (x: number, y: number, d: number): [number, number] => [x + (VP.x - x) * d, y + (VP.y - y) * d];
const poly = (...p: [number, number][]) => `M${p.map((q) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(' L')}Z`;

/** A box whose front face is x,y,w,h, with its visible top and sides running back by `d`. */
export function Box({ x, y, w, h, d = 0.08, front, top, side }: { x: number; y: number; w: number; h: number; d?: number; front: string; top: string; side: string }) {
  const r = x + w;
  const b = y + h;
  return (
    <g>
      {y > VP.y && <path d={poly([x, y], [r, y], recede(r, y, d), recede(x, y, d))} fill={top} />}
      {r < VP.x && <path d={poly([r, y], recede(r, y, d), recede(r, b, d), [r, b])} fill={side} />}
      {x > VP.x && <path d={poly([x, y], recede(x, y, d), recede(x, b, d), [x, b])} fill={side} />}
      <path d={poly([x, y], [r, y], [r, b], [x, b])} fill={front} />
    </g>
  );
}

export function Shadow({ x, y, rx, ry = rx * 0.18, o = 0.34 }: { x: number; y: number; rx: number; ry?: number; o?: number }) {
  return (
    <g fill="#140d1c">
      <ellipse cx={x} cy={y} rx={rx * 1.15} ry={ry * 1.3} opacity={o * 0.4} />
      <ellipse cx={x} cy={y} rx={rx * 0.82} ry={ry * 0.85} opacity={o} />
    </g>
  );
}

/** A floor of stone or tile from the foot of the back wall to the bottom edge. */
export function Floor({ id, y, far, near, line, cols = 14, rows = 6 }: { id: string; y: number; far: string; near: string; line: string; cols?: number; rows?: number }) {
  const depth = y - VP.y;
  const grow = (940 - y) / depth;
  return (
    <g>
      <linearGradient id={`${id}-floor`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={far} />
        <stop offset="1" stopColor={near} />
      </linearGradient>
      <path d={`M-80 ${y} H1680 V960 H-80Z`} fill={`url(#${id}-floor)`} />
      <g stroke={line} fill="none" opacity="0.55">
        {range(rows).map((i) => {
          const at = VP.y + depth * Math.pow(1 + grow, (i + 1) / rows);
          return <path key={i} d={`M-80 ${at} H1680`} strokeWidth={1.2 + i * 0.45} />;
        })}
        {range(cols * 2 + 1).map((i) => {
          const x = VP.x + (i - cols) * (1600 / cols);
          return <path key={i} d={`M${x} ${y} L${VP.x + (x - VP.x) * (1 + grow)} 940`} strokeWidth="2" />;
        })}
      </g>
      <path d={`M-80 ${y} H1680 v22 H-80Z`} fill="#140d1c" opacity="0.22" />
    </g>
  );
}

/** A room seen from just inside it: back wall between `left` and `right`, side walls and ceiling running out to the viewer. */
export function Room({ id, left, right, top, bottom, wall, wallLow, side, ceiling, beams = true, children }: {
  id: string; left: number; right: number; top: number; bottom: number; wall: string; wallLow: string; side: string; ceiling: string; beams?: boolean; children?: ReactNode;
}) {
  const out = (x: number, y: number): [number, number] => recede(x, y, -(Math.max(x < VP.x ? (x + 80) / (VP.x - x) : (1680 - x) / (x - VP.x), 0)));
  const tl = out(left, top), bl = out(left, bottom), tr = out(right, top), br = out(right, bottom);
  return (
    <g>
      <linearGradient id={`${id}-wall`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={wall} />
        <stop offset="1" stopColor={wallLow} />
      </linearGradient>
      <path d={`M-80 -60 H1680 V${bottom} H-80Z`} fill={`url(#${id}-wall)`} />
      <path d={poly([-80, -60], [1680, -60], tr, [right, top], [left, top], tl)} fill={ceiling} />
      {beams && range(9).map((i) => {
        const x = left + ((right - left) * (i + 0.5)) / 9;
        const far = VP.x + (x - VP.x);
        const near = VP.x + (x - VP.x) * 2.1;
        return <path key={i} d={poly([far - 9, top], [far + 9, top], [near + 22, VP.y + (top - VP.y) * 2.1], [near - 22, VP.y + (top - VP.y) * 2.1])} fill={WOOD_DARK} />;
      })}
      <path d={poly(tl, [left, top], [left, bottom], bl)} fill={side} />
      <path d={poly(tr, [right, top], [right, bottom], br)} fill={side} />
      <path d={`M${left} ${top} H${right} v16 H${left}Z`} fill={WOOD_DARK} />
      <path d={`M${left} ${top} V${bottom} M${right} ${top} V${bottom}`} stroke="#140d1c" strokeWidth="5" opacity="0.45" />
      {children}
    </g>
  );
}

/** A marigold garland hanging between two points, with mango leaves. */
export function Toran({ from, to, y, sag, size = 7, leaves = true }: { from: number; to: number; y: number; sag: number; size?: number; leaves?: boolean }) {
  const at = (t: number) => ({ x: from + (to - from) * t, y: y + sag * 4 * t * (1 - t) });
  const beads = Math.max(3, Math.round(Math.abs(to - from) / (size * 1.6)));
  const hangs = Math.max(2, Math.round(beads / 4));
  return (
    <g className="sway">
      <path d={`M${from} ${y} Q${(from + to) / 2} ${y + sag * 2} ${to} ${y}`} stroke="#6b4a1e" strokeWidth="2" fill="none" />
      {leaves && range(hangs).map((i) => {
        const p = at((i + 0.5) / hangs);
        return <path key={`l${i}`} d={`M${p.x} ${p.y} q${size * 1.5} ${size * 2} 0 ${size * 5} q${-size * 1.5} ${-size * 3} 0 ${-size * 5}Z`} fill={i % 2 ? '#3f6b3a' : '#4f7f42'} />;
      })}
      {range(beads + 1).map((i) => {
        const p = at(i / beads);
        return <circle key={i} cx={p.x} cy={p.y} r={size} fill={i % 3 === 0 ? '#f2bb2c' : '#e2711f'} stroke="#b4541a" strokeWidth="1" />;
      })}
    </g>
  );
}

/** A vertical string of marigolds. */
export function Strand({ x, y, len, size = 7 }: { x: number; y: number; len: number; size?: number }) {
  return (
    <g className="sway">
      {range(Math.round(len / (size * 1.7))).map((i) => <circle key={i} cx={x + (i % 2)} cy={y + i * size * 1.7} r={size} fill={i % 4 === 0 ? '#f2bb2c' : '#e2711f'} stroke="#b4541a" strokeWidth="1" />)}
      <path d={`M${x} ${y + len} q${size} ${size * 1.6} 0 ${size * 3} q${-size} ${-size * 1.4} 0 ${-size * 3}Z`} fill="#3f6b3a" />
    </g>
  );
}

/** A small clay or brass lamp flame with its halo. */
export function Flame({ x, y, s = 1, light }: { x: number; y: number; s?: number; light: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle r="42" cy="-10" fill="#ffb445" opacity={0.2 - light * 0.12} />
      <circle r="20" cy="-10" fill="#ffc766" opacity={0.3 - light * 0.15} />
      <g className="flicker">
        <path d="M0 -26 Q9 -10 0 0 Q-9 -10 0 -26Z" fill="#ffb13d" />
        <path d="M0 -15 Q4 -7 0 -2 Q-4 -7 0 -15Z" fill="#fff0b8" />
      </g>
    </g>
  );
}

export function Steam({ x, y }: { x: number; y: number }) {
  return (
    <g stroke="#e8e2f0" strokeWidth="5" fill="none" strokeLinecap="round">
      {range(3).map((i) => <path key={i} className={`steam steam-${i}`} d={`M${x + (i - 1) * 16} ${y} q-14 -18 0 -36 q14 -18 0 -38`} />)}
    </g>
  );
}

/** A patch of morning sun lying on a floor or wall; it strengthens as the day grows. */
export function SunPatch({ d, light, o = 0.3 }: { d: string; light: number; o?: number }) {
  return <path d={d} fill={mix('#8d93d8', '#ffd58a', light)} opacity={0.06 + light * o} />;
}

export function SkyFill({ id, light, height }: { id: string; light: number; height: number }) {
  return (
    <g>
      <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={blend('#41639c', '#7db4dc', light)} />
        <stop offset="0.65" stopColor={blend('#8fa3c8', '#c5dde6', light)} />
        <stop offset="1" stopColor={blend('#f2bc9c', '#ffe0a8', light)} />
      </linearGradient>
      <path d={`M-80 -60 H1680 V${height} H-80Z`} fill={`url(#${id}-sky)`} />
    </g>
  );
}
