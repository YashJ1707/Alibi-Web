// Shapes shared by the rooms of the bungalow: rain on glass, teak, tiled floors, lamplight.
import type { ReactNode } from 'react';
import { BRASS, BRASS_LIT, VP, range } from '../bits.tsx';
import { mix } from '../light.ts';

export const TEAK = '#6a4329';
export const TEAK_LIT = '#9a683d';
export const TEAK_DARK = '#33241f';
export const PAPER = '#efe8d2';
export const INK = '#2a2c33';
/** The tape that goes round office files. */
export const TAPE = '#e08a9a';

/** A pool of lamplight, stronger the darker the morning. */
export function Glow({ id, x, y, r, light = 0, o = 0.6 }: { id: string; x: number; y: number; r: number; light?: number; o?: number }) {
  return (
    <g>
      <radialGradient id={id}>
        <stop offset="0" stopColor="#ffd590" stopOpacity={o * (1 - light * 0.45)} />
        <stop offset="0.4" stopColor="#f4b45c" stopOpacity={o * 0.36 * (1 - light * 0.45)} />
        <stop offset="1" stopColor="#f4b45c" stopOpacity="0" />
      </radialGradient>
      <circle cx={x} cy={y} r={r} fill={`url(#${id})`} />
    </g>
  );
}

/** The wet garden through a sheet of glass. Glazing bars go on top, as children. */
export function RainGlass({ id, x, y, w, h, light, seed = 1, trees = true, children }: {
  id: string; x: number; y: number; w: number; h: number; light: number; seed?: number; trees?: boolean; children?: ReactNode;
}) {
  const leaf = mix('#2a4440', '#6d8f7c', light);
  const drops = Math.max(3, Math.round(w / 34));
  return (
    <g>
      <linearGradient id={`${id}-rain`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={mix('#5a7274', '#c3d3cd', light)} />
        <stop offset="1" stopColor={mix('#48605e', '#a3bbaf', light)} />
      </linearGradient>
      <clipPath id={`${id}-pane`}><path d={`M${x} ${y} h${w} v${h} h${-w}Z`} /></clipPath>
      <path d={`M${x} ${y} h${w} v${h} h${-w}Z`} fill={`url(#${id}-rain)`} />
      <g clipPath={`url(#${id}-pane)`}>
        {trees && (
          <g fill={leaf}>
            {range(6).map((i) => <ellipse key={i} cx={x + (w * (i + 0.2)) / 5} cy={y + h - ((i * 37 + seed * 23) % 46)} rx={w * 0.17} ry={h * 0.17} opacity={0.55 + (i % 3) * 0.15} />)}
            <path d={`M${x + w * 0.78} ${y + h} q${-w * 0.05} ${-h * 0.35} ${w * 0.02} ${-h * 0.62}`} stroke={leaf} strokeWidth="7" fill="none" />
            <path d={range(6).map((i) => `M${x + w * 0.8} ${y + h * 0.38} q${(i - 2.5) * 17} ${-30 + Math.abs(i - 2.5) * 8} ${(i - 2.5) * 30} ${Math.abs(i - 2.5) * 13 + 2} q${-(i - 2.5) * 14} ${-14} ${-(i - 2.5) * 30} ${-Math.abs(i - 2.5) * 13 - 2}Z`).join(' ')} />
          </g>
        )}
        <path d={range(Math.round((w * h) / 1100)).map((i) => {
          const px = x + ((i * 61 + seed * 17) % (w + 20));
          return `M${px} ${y + ((i * 89 + seed * 41) % h)} l-7 ${18 + (i % 4) * 5}`;
        }).join(' ')} stroke="#eef6f2" strokeWidth="1.6" opacity="0.4" strokeLinecap="round" />
        {range(drops).map((i) => {
          const px = x + ((i + 0.5) * w) / drops + ((i * 13 + seed * 5) % 11) - 5;
          const py = y + ((i * 47 + seed * 29) % Math.max(20, h - 130));
          return (
            <g key={i} className="drip" style={{ animationDelay: `-${(i * 0.9 + seed * 0.3) % 2.6}s` }}>
              <path d={`M${px} ${py - 46} q4 14 0 24 q-4 10 0 20`} stroke="#f2faf6" strokeWidth="2" fill="none" opacity="0.4" />
              <ellipse cx={px} cy={py} rx="2.8" ry="4.6" fill="#f6fcf9" opacity="0.8" />
            </g>
          );
        })}
      </g>
      {children}
    </g>
  );
}

/** Squared tiles in true perspective, from the foot of the back wall forward. */
export function Tiles({ id, y, size, a, aFar, b, bFar, line }: { id: string; y: number; size: number; a: string; aFar: string; b: string; bFar: string; line: string }) {
  const depth = y - VP.y;
  const at = (i: number) => 1 / (1 / depth - i * (size / depth) * 0.00092);
  const rows: number[] = [0];
  while (rows.length < 12 && at(rows.length) > 0 && at(rows.length - 1) < 580) rows.push(at(rows.length));
  rows[0] = depth;
  const n = Math.ceil(900 / size) + 1;
  const px = (i: number, d: number) => (VP.x + (i * size * d) / depth).toFixed(1);
  const squares = rows.slice(0, -1).flatMap((d, r) => range(n * 2).filter((i) => (i + r) % 2 === 0).map((i) => {
    const e = rows[r + 1]!;
    return `M${px(i - n, d)} ${(VP.y + d).toFixed(1)} L${px(i - n + 1, d)} ${(VP.y + d).toFixed(1)} L${px(i - n + 1, e)} ${(VP.y + e).toFixed(1)} L${px(i - n, e)} ${(VP.y + e).toFixed(1)}Z`;
  }));
  return (
    <g>
      <linearGradient id={`${id}-tile-a`} gradientUnits="userSpaceOnUse" x1="0" y1={y} x2="0" y2="920"><stop offset="0" stopColor={aFar} /><stop offset="1" stopColor={a} /></linearGradient>
      <linearGradient id={`${id}-tile-b`} gradientUnits="userSpaceOnUse" x1="0" y1={y} x2="0" y2="920"><stop offset="0" stopColor={bFar} /><stop offset="1" stopColor={b} /></linearGradient>
      <path d={`M-80 ${y} H1680 V960 H-80Z`} fill={`url(#${id}-tile-b)`} />
      <path d={squares.join(' ')} fill={`url(#${id}-tile-a)`} stroke={line} strokeWidth="1.5" />
      <path d={`M-80 ${y} H1680 v18 H-80Z`} fill="#10181c" opacity="0.25" />
    </g>
  );
}

/** Teak boards running away from the viewer. */
export function Boards({ id, y, far, near, line }: { id: string; y: number; far: string; near: string; line: string }) {
  const depth = y - VP.y;
  const grow = (940 - VP.y) / depth;
  return (
    <g>
      <linearGradient id={`${id}-boards`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={far} /><stop offset="1" stopColor={near} /></linearGradient>
      <path d={`M-80 ${y} H1680 V960 H-80Z`} fill={`url(#${id}-boards)`} />
      <g stroke={line} opacity="0.6" fill="none">
        {range(35).map((i) => {
          const x = VP.x + (i - 17) * 54;
          return <path key={i} d={`M${x} ${y} L${VP.x + (x - VP.x) * grow} 940`} strokeWidth="2.2" />;
        })}
        {range(34).map((i) => {
          // Butt joints, one to a board.
          const d = depth * (1.1 + ((i * 41) % 100) / 78);
          const x = VP.x + ((i - 17) * 54 * d) / depth;
          return <path key={`j${i}`} d={`M${x} ${VP.y + d} h${(54 * d) / depth}`} strokeWidth="2" />;
        })}
      </g>
      <path d={`M-80 ${y} H1680 v18 H-80Z`} fill="#10181c" opacity="0.28" />
    </g>
  );
}

/** Panelling along the back wall, from a rail down to the floor. */
export function Wainscot({ left, right, top, bottom, step, light }: { left: number; right: number; top: number; bottom: number; step: number; light: number }) {
  const h = bottom - top - 44;
  const n = Math.floor((right - left) / step);
  const pad = (right - left - n * step) / 2;
  return (
    <g>
      <path d={`M${left} ${top} H${right} V${bottom} H${left}Z`} fill={mix('#33302f', '#77502f', light)} />
      <path d={range(n).map((i) => `M${left + pad + i * step + 12} ${top + 24} h${step - 24} v${h} h${24 - step}Z`).join(' ')} fill={mix('#3b3533', '#845a37', light)} stroke={mix('#1c1b1e', '#4b301f', light)} strokeWidth="4" />
      <path d={range(n).map((i) => `M${left + pad + i * step + 16} ${top + 28 + h - 8} h${step - 32} v${-(h - 8)}`).join(' ')} fill="none" stroke={mix('#57504a', '#b3834f', light)} strokeWidth="2.5" />
      <path d={`M${left} ${top - 8} H${right} v14 H${left}Z`} fill={mix('#5a4c42', '#a87644', light)} />
      <path d={`M${left} ${bottom - 14} H${right} v14 H${left}Z`} fill={mix('#241f20', '#52341f', light)} />
    </g>
  );
}

/** A square door frame with what is beyond it as children. */
export function Doorway({ x, y, w, h, light, children }: { x: number; y: number; w: number; h: number; light: number; children: ReactNode }) {
  return (
    <g>
      <path d={`M${x} ${y} h${w} v${h} h${-w}Z`} fill={mix('#2c2422', '#5d3b25', light)} />
      {children}
      <path d={`M${x + 7} ${y + h} V${y + 7} h${w - 14} V${y + h}`} fill="none" stroke={mix('#544338', '#a2703f', light)} strokeWidth="5" />
      <path d={`M${x - 8} ${y - 12} h${w + 16} v14 h${-w - 16}Z`} fill={mix('#5a4c42', '#a87644', light)} />
    </g>
  );
}

/** A glass globe on a chain. */
export function Pendant({ id, x, y, light, s = 1 }: { id: string; x: number; y: number; light: number; s?: number }) {
  return (
    <g>
      <path d={`M${x} -60 V${y - 34 * s}`} stroke="#6f5a35" strokeWidth="4" />
      <Glow id={`${id}-pendant`} x={x} y={y} r={300 * s} light={light} o={0.5} />
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        <path d="M-15 -36 h30 l7 12 h-44Z" fill={BRASS} />
        <path d="M-26 -24 h52 l12 22 q-8 34 -38 36 q-30 -2 -38 -36Z" fill="#ffe7b0" />
        <path d="M-38 -2 h76 M-26 -24 l6 22 l10 34 M26 -24 l-6 22 l-10 34" stroke="#b98a44" strokeWidth="2.5" fill="none" />
        <path d="M-6 34 h12 l-6 10Z" fill={BRASS} />
        <path d="M-24 -18 l-8 14" stroke="#fff8e0" strokeWidth="4" strokeLinecap="round" />
      </g>
    </g>
  );
}

/** A picture in a brass or wood frame. */
export function Picture({ x, y, w, h, frame = BRASS, fill, children }: { x: number; y: number; w: number; h: number; frame?: string; fill: string; children?: ReactNode }) {
  return (
    <g>
      <path d={`M${x + 4} ${y + 6} h${w} v${h} h${-w}Z`} fill="#10181c" opacity="0.3" />
      <path d={`M${x} ${y} h${w} v${h} h${-w}Z`} fill={frame} />
      <path d={`M${x + 8} ${y + 8} h${w - 16} v${h - 16} h${16 - w}Z`} fill={fill} />
      <path d={`M${x + 2} ${y + h - 2} V${y + 2} h${w - 4}`} stroke={BRASS_LIT} strokeWidth="2" fill="none" opacity="0.6" />
      {children}
    </g>
  );
}

/** A good cloth gathered by its corners and tied in an even bow. The origin is where it stands on the floor. */
export function Bundle({ x, y, s = 1, light = 1, tape = TAPE }: { x: number; y: number; s?: number; light?: number; tape?: string }) {
  const cloth = mix('#a9b3b0', '#f1ecdc', light);
  const fold = mix('#7d8b8b', '#bdb7a4', light);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="4" cy="-4" rx="142" ry="20" fill="#0f1518" opacity="0.38" />
      <path d="M-20 -104 Q-70 -92 -102 -56 Q-136 -18 -104 -2 Q-50 8 0 6 Q60 8 104 -2 Q134 -20 104 -56 Q72 -92 20 -104Z" fill={cloth} />
      <path d="M104 -2 Q134 -20 104 -56 Q72 -92 20 -104 Q58 -60 58 4 Q84 4 104 -2Z" fill={fold} opacity="0.55" />
      <path d="M-12 -100 Q-60 -62 -76 -8 M-4 -98 Q-18 -56 -22 2 M8 -98 Q28 -56 34 2 M16 -100 Q66 -66 84 -12" stroke={fold} strokeWidth="4" fill="none" strokeLinecap="round" />
      {/* White damask: a woven border and sprigs, and the shapes of what is inside. */}
      <path d="M-114 -28 Q-60 -8 0 -8 Q62 -8 116 -28 M-112 -18 Q-60 2 0 2 Q62 2 114 -18" stroke={fold} strokeWidth="2.5" fill="none" />
      <path d={[[-92, -36], [-52, -28], [-4, -26], [46, -28], [90, -38], [-36, -56], [6, -58], [72, -54]].map(([x, y]) => `M${x} ${y! - 6} l5 6 l-5 6 l-5 -6Z`).join(' ')} fill={mix('#c3ccc9', '#ffffff', light)} stroke={fold} strokeWidth="1" />
      <path d="M-78 -62 q16 -18 34 -6 M44 -66 q20 -10 32 8" stroke={fold} strokeWidth="4" fill="none" strokeLinecap="round" />
      {/* The four corners, standing up out of the knot. */}
      <path d="M-14 -104 Q-54 -130 -60 -172 Q-26 -164 -2 -112Z M14 -104 Q54 -130 60 -172 Q26 -164 2 -112Z" fill={cloth} stroke={fold} strokeWidth="2.5" />
      <path d="M-8 -108 Q-28 -150 -16 -186 Q4 -156 4 -108Z M8 -108 Q28 -150 20 -184 Q0 -156 -2 -108Z" fill={mix('#bcc5c1', '#fbf7ea', light)} stroke={fold} strokeWidth="2.5" />
      {/* The bow: both loops the same. */}
      <path d="M-24 -110 q24 10 48 0 v13 q-24 9 -48 0Z" fill={tape} />
      <g fill={tape} stroke="#a94f63" strokeWidth="3" strokeLinejoin="round">
        <path d="M0 -103 Q-28 -134 -56 -122 Q-70 -106 -54 -94 Q-28 -88 0 -103Z" />
        <path d="M0 -103 Q28 -134 56 -122 Q70 -106 54 -94 Q28 -88 0 -103Z" />
        <path d="M-5 -100 L-30 -56 L-20 -54 L-14 -62 L4 -98Z M5 -100 L30 -56 L20 -54 L14 -62 L-4 -98Z" />
      </g>
      <path d="M-14 -105 Q-32 -118 -48 -112 M14 -105 Q32 -118 48 -112" stroke="#a94f63" strokeWidth="3" fill="none" />
      <path d="M-10 -112 h20 v17 h-20Z" fill="#f2a9b7" stroke="#a94f63" strokeWidth="3" strokeLinejoin="round" />
    </g>
  );
}

/** A chest whose drawers have all been pulled out by the same amount. Each holds things still in their piles. */
export function PulledDrawers({ x, y, w, h, n, light, pull = 26 }: { x: number; y: number; w: number; h: number; n: number; light: number; pull?: number }) {
  const step = h / n;
  const toward = x + w / 2 < VP.x ? 1 : -1;
  return (
    <g>
      <path d={`M${x} ${y} h${w} v${h} h${-w}Z`} fill={mix('#2c2422', '#5a3922', light)} />
      {range(n).map((i) => {
        const t = y + i * step + 6;
        const dh = step - 12;
        return (
          <g key={i}>
            <path d={`M${x + 12} ${t} h${w - 24} v${dh} h${24 - w}Z`} fill="#14171a" />
            {/* The open top, looking down into it. */}
            <path d={`M${x + 14} ${t + 2} H${x + w - 14} L${x + w - 4 + toward * 2} ${t + pull} H${x + 4 + toward * 2}Z`} fill={mix('#3b302b', '#7d5636', light)} />
            {range(4).map((k) => {
              const px = x + 22 + (k * (w - 44)) / 4;
              const pw = (w - 44) / 4 - 8;
              return <path key={k} d={`M${px} ${t + 5} h${pw} v${pull - 6} h${-pw}Z M${px} ${t + 10} h${pw} M${px} ${t + 15} h${pw}`} fill={mix('#9eaaa7', '#eee8d8', light)} stroke={mix('#66726f', '#b3ab98', light)} strokeWidth="1.6" />;
            })}
            <path d={`M${x + 2 + toward * 2} ${t + pull - 4} h${w - 4} v${dh - 4} h${4 - w}Z`} fill={mix('#5b493d', '#a06d40', light)} stroke={mix('#241d1c', '#56361f', light)} strokeWidth="3" />
            <path d={`M${x + 6 + toward * 2} ${t + pull - 1} h${w - 12}`} stroke={mix('#86705d', '#d09c62', light)} strokeWidth="2.5" />
            <path d={`M${x + w * 0.28 - 13} ${t + pull + dh * 0.4} q13 10 26 0 M${x + w * 0.72 - 13} ${t + pull + dh * 0.4} q13 10 26 0`} stroke={BRASS_LIT} strokeWidth="4" fill="none" strokeLinecap="round" />
          </g>
        );
      })}
    </g>
  );
}
