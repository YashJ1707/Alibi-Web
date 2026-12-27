// What the bungalow's close-ups have in common: rain light, teak, green paint, and things seen in more than one room.
import { BRASS, BRASS_LIT, range } from '../bits.tsx';
import * as shared from '../../exhibits/bombay.ts';
import { Fill, Grain, SHADE, chance } from './parts.tsx';

export const RAIN = { pale: '#b9c7bd', mid: '#7f948c', deep: '#4b5f5c' };
export const TEAK = { base: '#6f4426', lit: '#9a6236', dark: '#43281a' };
export const OAK = { base: '#a9793f', lit: '#c99a5c', dark: '#6d4a24' };

// The colours of the exhibits, so that a thing looks the same wherever it is seen.
const as = ({ lit, mid, deep }: { lit: string; mid: string; deep: string }) => ({ base: mid, lit, dark: deep });
export const GREEN = as(shared.PAINT);
export const BARE = shared.PAINT.bare;
export const IRON = as(shared.IRON);
export const STEEL = as(shared.STEEL);
export const SILVER = as(shared.SILVER);
export const TAPE = as(shared.TAPE);
export const GOLD = as(shared.GOLD);
export const { LEAF, REST } = shared;
export const LINEN = { base: '#eae3d6', lit: '#f8f2e4', fold: '#b3a8b0', woven: '#fffdf6' };

/** Teak panels between two heights, with a rail above. */
export function Panels({ y, to, w = 200, x = -60 }: { y: number; to: number; w?: number; x?: number }) {
  return (
    <g>
      <Fill y={y} to={to} fill={TEAK.base} />
      <path d={range(Math.ceil(1760 / w)).map((i) => `M${x + i * w} ${y + 40} h${w - 44} V${to - 30} h${44 - w}Z`).join(' ')} fill="#7a4d2c" stroke={TEAK.dark} strokeWidth="7" />
      <path d={range(Math.ceil(1760 / w)).map((i) => `M${x + 10 + i * w} ${to - 40} V${y + 50} h${w - 66}`).join(' ')} fill="none" stroke={TEAK.lit} strokeWidth="4" />
      <Fill y={y - 12} to={y + 12} fill={TEAK.lit} /><Fill y={y + 10} to={y + 18} fill={TEAK.dark} />
    </g>
  );
}

/** Boards running away from the viewer. */
export const Boards = ({ y, fill = '#6d4a34', line = '#3b2519', seed = 3 }: { y: number; fill?: string; line?: string; seed?: number }) => (
  <g>
    <Fill y={y} fill={fill} />
    <path d={range(15).map((i) => `M${i * 130 - 110} ${y} L${800 + (i * 130 - 910) * 1.9} 960`).join(' ')} stroke={line} strokeWidth="4" opacity="0.65" />
    <path d={range(12).map((i) => { const x = i * 130 - 60; const t = 0.2 + chance(seed + i) * 0.6; const k = 1 + 0.9 * t; return `M${800 + (x - 850) * k} ${y + (960 - y) * t} h${130 * k}`; }).join(' ')} stroke={line} strokeWidth="4" opacity="0.5" />
    <Fill y={y} to={y + 20} fill={SHADE} o={0.35} />
  </g>
);

/** The hall's stone flags, two shades of grey green. */
export const Chequers = ({ y }: { y: number }) => {
  const at = (u: number, v: number) => { const k = 1 + v * v * 1.1 + v * 0.35; return `${(800 + (u * 150 - 0) * k).toFixed(0)} ${(y + (980 - y) * ((v * 0.55) + v * v * 0.45)).toFixed(0)}`; };
  return (
    <g>
      <Fill y={y} fill="#a3b0a4" />
      <path fill="#8c9b90" d={range(6).flatMap((r) => range(16).filter((c) => (r + c) % 2 === 0).map((c) => { const [u, v, w] = [c - 8, r / 6, (r + 1) / 6]; return `M${at(u, v)} L${at(u + 1, v)} L${at(u + 1, w)} L${at(u, w)}Z`; })).join(' ')} />
      <Fill y={y} to={y + 22} fill={SHADE} o={0.3} />
    </g>
  );
};

/** The pantry wall: plain above, white tiles below a green line. */
export const TiledWall = ({ y, to }: { y: number; to: number }) => (
  <g>
    <Fill to={y} fill="#a9b3a2" /><Fill y={y} to={to} fill="#c9cfc8" />
    <path d={`${range(Math.ceil((to - y) / 74)).map((i) => `M-80 ${y + i * 74} H1680`).join(' ')} ${range(18).map((i) => `M${i * 104 - 60} ${y} V${to}`).join(' ')}`} stroke="#98a59b" strokeWidth="4" />
    <Fill y={y - 14} to={y + 6} fill={GREEN.base} />
  </g>
);

/** Fine slanting rain between two edges. */
export const Rain = ({ x, y, w, h, n = 40 }: { x: number; y: number; w: number; h: number; n?: number }) => (
  <path d={range(n).map((i) => `M${(x + 14 + chance(i) * (w - 20)).toFixed(0)} ${(y + chance(i + 60) * (h - 46)).toFixed(0)} l-12 44`).join(' ')} stroke="#dbe6e0" strokeWidth="2.5" opacity="0.55" strokeLinecap="round" />
);

export const Knob = ({ x, y, r = 18 }: { x: number; y: number; r?: number }) => (
  <g><circle cx={x + 3} cy={y + 5} r={r} fill={SHADE} opacity="0.4" /><circle cx={x} cy={y} r={r} fill={BRASS} /><circle cx={x - r * 0.3} cy={y - r * 0.35} r={r * 0.36} fill={BRASS_LIT} /></g>
);

/** The thin flat knife for letters, handle to the left, about 270 long. */
export const PaperKnife = () => (
  <g>
    <path d="M-126 12 Q-60 18 0 16 H120 L142 22 L118 25 H-124Z" fill={SHADE} opacity="0.35" />
    <g transform="translate(135 0) rotate(90) scale(0.42)">
      <path d={shared.TIP} fill={STEEL.base} /><path d="M-17 58 H17 V404 H-17Z" fill={STEEL.base} /><path d="M-17 40 V404 h11 V30Z" fill={STEEL.lit} /><path d="M9 26 V404 h8 V40Z" fill={STEEL.dark} opacity="0.7" /><path d="M-15 24 Q0 30 17 16" stroke="#fff" strokeWidth="5" fill="none" />
      <path d="M-22 400 h44 v26 h-44Z" fill={GOLD.base} /><path d="M-22 400 h15 v26 h-15Z" fill={GOLD.lit} /><path d="M-20 426 H20 L26 600 Q26 626 0 626 Q-26 626 -26 600Z" fill="#1b1720" /><path d="M-13 436 L-17 598" stroke="#6d6478" strokeWidth="6" strokeLinecap="round" /><path d="M-23 556 H25 M-24 570 H25" stroke={GOLD.base} strokeWidth="5" />
      <path d="M-15 396 l4 -20 l15 4 l-3 18Z M4 384 l14 -10 l4 16 l-10 9Z" fill={GREEN.base} stroke={GREEN.dark} strokeWidth="2" /><path d="M-6 366 l12 -8 l5 11Z" fill={GREEN.lit} />
    </g>
  </g>
);

/** A flat slot pressed into painted wood, down to the grain. The point is at 0,0. */
export const Slot = ({ at }: { at: string }) => (
  <g transform={at}>
    <path d="M-22 74 L-16 62 L-20 44 L-17 20 M22 78 L17 60 L21 40 L18 12 M-12 86 l6 -22 l5 16 l8 -20 l6 18" fill="none" stroke={GREEN.lit} strokeWidth="2.5" />
    <path d={shared.TIP} fill="#8a5a30" /><path d="M-13 62 V24 Q-13 12 -3 7 L10 2 Q15 3 14 14 L13 62 L6 72 L0 62 L-7 74Z" fill="#c08a4e" /><path d="M-17 60 V20 Q-17 6 -6 0 L10 -6 Q19 -4 18 10" fill="none" stroke="#3d2415" strokeWidth="5" strokeLinecap="round" /><path d="M-8 60 V24 M1 58 V14 M8 60 V12" stroke="#94602f" strokeWidth="1.8" />
  </g>
);

/** The knight's musical box, foot at 0,0, 220 wide; the lid stands up when open. */
export const MusicBox = ({ open }: { open: boolean }) => (
  <g>
    <ellipse cy="6" rx="132" ry="20" fill={SHADE} opacity="0.4" />
    {open ? (
      <g>
        <path d="M-98 -96 L-84 -196 H100 L112 -96Z" fill={SILVER.dark} /><path d="M-86 -104 L-74 -186 H90 L100 -104Z" fill="#6e2f3c" /><path d="M-70 -174 Q8 -150 86 -174" stroke="#8f4a58" strokeWidth="6" fill="none" />
        <path d="M-98 -96 H112 L104 -76 H-106Z" fill="#30262a" />
        <path d="M-70 -92 H58 V-80 H-70Z" fill={BRASS} /><path d={range(16).map((i) => `M${-66 + i * 8} -92 v12`).join(' ')} stroke="#7a5220" strokeWidth="2.5" /><path d={range(9).map((i) => `M${66 + i * 4} -92 v12`).join(' ')} stroke={STEEL.lit} strokeWidth="2" />
      </g>
    ) : (
      <g><path d="M-110 -78 L-96 -112 H104 L112 -78Z" fill={SILVER.lit} /><path d="M-84 -86 q20 -22 40 0 t40 0 t40 0 t40 0" stroke={SILVER.dark} strokeWidth="4" fill="none" /></g>
    )}
    <path d="M-110 -78 H112 V-8 Q0 8 -110 -8Z" fill={SILVER.base} /><path d="M-110 -78 H112 V-68 H-110Z" fill={SILVER.lit} /><path d="M84 -68 H112 V-8 Q98 -5 84 -4Z" fill={SILVER.dark} opacity="0.6" />
    <path d="M-96 -20 Q-70 -60 -50 -38 Q-40 -22 -58 -22 M94 -20 Q70 -60 52 -38 Q42 -22 60 -22" stroke={SILVER.dark} strokeWidth="4" fill="none" />
    <ellipse cy="-38" rx="32" ry="21" fill={SILVER.lit} stroke={SILVER.dark} strokeWidth="3" /><path d="M-20 -34 q10 -18 14 -4 q-6 16 8 8 q12 -20 14 -4 q-2 10 6 4 M-14 -26 q14 5 28 0" stroke="#5d646d" strokeWidth="3" fill="none" />
    <path d="M-104 -8 h18 v12 h-18Z M88 -8 h18 v12 h-18Z" fill={SILVER.dark} />
  </g>
);

/** A desk front with drawers either side of the middle one, and the drawer itself when shut. */
export function DrawerFront({ x, y, w, h, brass = true }: { x: number; y: number; w: number; h: number; brass?: boolean }) {
  return (
    <g>
      <path d={`M${x} ${y} h${w} v${h} h${-w}Z`} fill={OAK.base} stroke={OAK.dark} strokeWidth="7" /><Grain x={x + 10} y={y + 8} w={w - 20} h={h - 16} n={5} seed={x} o={0.25} />
      <path d={`M${x + 18} ${y + 16} h${w - 36} v${h - 32} h${36 - w}Z`} fill="none" stroke={OAK.lit} strokeWidth="3" />
      {brass && <Knob x={x + w / 2} y={y + h / 2} />}
    </g>
  );
}
