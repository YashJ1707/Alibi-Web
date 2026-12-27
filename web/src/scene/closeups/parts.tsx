// Shared by the close-up views: surfaces, cloth, paper, handwriting that cannot be read, flowers.
import type { ReactNode } from 'react';
import { BRASS, BRASS_LIT, WOOD, WOOD_DARK, WOOD_LIT, range } from '../bits.tsx';

export const INK = '#2b2438';
export const PAPER = '#f1e7cf';
export const SHADE = '#140d1c';
export const TEAK = '#935c35';
export const HALDI = { base: '#e2a622', pale: '#f0d070', deep: '#cd7f1c', fold: '#a3691a' };
export const SILK = { base: '#22805a', lit: '#3aa477', dark: '#12503a', gold: '#e6b84a' };

/** A repeatable number in 0..1, for things that should look scattered. */
export const chance = (n: number) => { const s = Math.sin(n * 12.9898 + 4.1) * 43758.5453; return s - Math.floor(s); };

/** The whole frame with a little room to spare, as the rooms have. */
export const Fill = ({ y = -60, to = 960, fill, o }: { y?: number; to?: number; fill: string; o?: number }) => <path d={`M-80 ${y} H1680 V${to} H-80Z`} fill={fill} opacity={o} />;

/** Warm light from above left and darker corners, laid over a finished view. */
export function Glow({ id, x = 0.42, y = 0.32, light = '#ffdc96' }: { id: string; x?: number; y?: number; light?: string }) {
  return (
    <g pointerEvents="none">
      <radialGradient id={`${id}-glow`} cx={x} cy={y} r="0.8">
        <stop offset="0" stopColor={light} stopOpacity="0.2" />
        <stop offset="0.45" stopColor={light} stopOpacity="0" />
        <stop offset="1" stopColor="#0b0a1c" stopOpacity="0.55" />
      </radialGradient>
      <Fill fill={`url(#${id}-glow)`} />
    </g>
  );
}

/** Long wandering lines of wood grain. */
export function Grain({ x, y, w, h, n = 12, seed = 1, stroke = WOOD_DARK, o = 0.28 }: { x: number; y: number; w: number; h: number; n?: number; seed?: number; stroke?: string; o?: number }) {
  return (
    <path fill="none" stroke={stroke} strokeWidth="2.5" opacity={o} strokeLinecap="round"
      d={range(n).map((i) => {
        const from = x + chance(seed + i) * w * 0.55;
        const len = Math.min(x + w - from, w * (0.25 + chance(seed + i * 3) * 0.5));
        const at = y + ((i + 0.3 + chance(seed + i * 7) * 0.5) / n) * h;
        return `M${from.toFixed(0)} ${at.toFixed(0)} q${(len / 4).toFixed(0)} ${(chance(i + seed) * 14 - 7).toFixed(0)} ${(len / 2).toFixed(0)} 0 t${(len / 2).toFixed(0)} 0`;
      }).join(' ')} />
  );
}

/** Rows of handwriting too small to read. */
export function Scrawl({ x, y, w, rows, gap, size = gap * 0.5, seed = 1, ink = INK, weight = 2 }: { x: number; y: number; w: number; rows: number; gap: number; size?: number; seed?: number; ink?: string; weight?: number }) {
  const d = range(rows).map((row) => {
    const end = w * (row === rows - 1 ? 0.55 : 0.82 + chance(seed + row) * 0.18);
    let at = 0;
    let line = '';
    for (let i = 0; at < end - size; i += 1) {
      const n = seed * 31 + row * 17 + i;
      const len = Math.min(end - at, size * (1.4 + chance(n) * 3));
      const steps = Math.max(1, Math.round(len / (size * 0.6)));
      line += `M${(x + at).toFixed(1)} ${(y + row * gap).toFixed(1)}`;
      for (let k = 0; k < steps; k += 1) line += `q${(len / steps / 2).toFixed(1)} ${(-size * (0.5 + chance(n + k * 5) * 1.1)).toFixed(1)} ${(len / steps).toFixed(1)} 0`;
      at += len + size * 0.8;
    }
    return line;
  }).join('');
  return <path d={d} fill="none" stroke={ink} strokeWidth={weight} strokeLinecap="round" />;
}

/** A sheet lying or hanging, placed by its top left corner. */
export function Sheet({ x, y, w, h, turn = 0, fill = PAPER, children }: { x: number; y: number; w: number; h: number; turn?: number; fill?: string; children?: ReactNode }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn} ${w / 2} ${h / 2})`}>
      <path d={`M7 9 H${w + 7} V${h + 9} H7Z`} fill={SHADE} opacity="0.28" />
      <path d={`M0 0 H${w} V${h} H0Z`} fill={fill} />
      {children}
    </g>
  );
}

// A dupatta with a border, a kurta with its sleeve flung out, and a salwar: outline, folds, edging.
const DROPPED = [
  ['M2 74 L22 36 Q52 34 64 14 Q92 -4 118 12 L150 6 Q172 24 176 46 L198 70 L186 104 Q150 96 128 112 L96 104 Q64 124 40 108 L12 114Z',
    'M64 14 Q70 48 44 72 L40 108 M118 12 Q100 42 112 68 Q118 90 96 104 M150 6 Q136 34 152 58 L186 104 M84 22 Q86 52 74 78 M22 36 Q36 56 26 84',
    'M8 84 L18 106 Q42 98 62 112 Q86 98 100 96 Q126 104 146 94 L182 96'],
  ['M10 62 Q30 26 70 24 L92 8 Q118 -2 142 16 L186 28 Q206 52 196 84 L168 90 L160 70 Q168 104 140 114 L92 108 Q52 120 24 108 L4 92Z',
    'M92 8 Q104 28 96 48 Q74 66 78 96 M142 16 Q128 40 160 70 M70 24 Q58 50 34 60 L24 108 M118 14 Q112 50 128 78 L122 108 M50 74 Q56 90 48 104',
    'M196 74 L168 80 M94 18 Q116 36 140 22'],
  ['M4 60 L34 22 L76 26 Q96 2 130 6 L160 26 Q190 28 200 58 L178 80 L190 110 L142 104 Q112 120 84 104 L46 116 L20 100Z',
    'M76 26 Q66 56 84 74 L84 104 M130 6 Q112 32 124 54 Q146 74 142 104 M34 22 Q42 52 28 72 L20 100 M160 26 Q152 50 178 80 M100 18 Q92 44 104 66',
    'M24 92 L48 106 L82 95 M144 95 L184 100'],
] as const;
/** A garment dropped in a heap, 200 by 120 before scaling. */
export function Crumple({ x, y, s = 1, sy = s, turn = 0, kind = 0, fill, fold = HALDI.fold, edge = '#c8602a' }: { x: number; y: number; s?: number; sy?: number; turn?: number; kind?: number; fill: string; fold?: string; edge?: string }) {
  const [shape, folds, hem] = DROPPED[kind % 3]!;
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${s} ${sy})`} strokeLinejoin="round" strokeLinecap="round" fill="none">
      <path d={shape} fill={fill} stroke={fold} strokeWidth="3" />
      <path d={hem} stroke={edge} strokeWidth="4" opacity="0.75" />
      <path d={folds} stroke="#fff4c8" strokeWidth="7" opacity="0.28" transform="translate(7 0)" />
      <path d={folds} stroke={fold} strokeWidth="3.5" />
    </g>
  );
}

export function Marigold({ x, y, r, tone = 0 }: { x: number; y: number; r: number; tone?: number }) {
  const [out, mid] = tone % 3 ? ['#d9611a', '#f08a2a'] : ['#e09a1c', '#f7c63c'];
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(tone * 47) % 360})`}>
      <circle r={r * 0.86} fill={out} stroke={out} strokeWidth={r * 0.3} strokeDasharray={`${r * 0.36} ${r * 0.09}`} />
      <circle r={r * 0.6} fill={mid} stroke={mid} strokeWidth={r * 0.2} strokeDasharray={`${r * 0.25} ${r * 0.08}`} />
      <path d={`M${-r * 0.3} 0 a${r * 0.3} ${r * 0.3} 0 0 1 ${r * 0.6} 0 M${-r * 0.12} ${r * 0.22} h${r * 0.26}`} stroke={out} strokeWidth={r * 0.1} fill="none" />
    </g>
  );
}

/** Flowers threaded along a curve, given as a function of 0..1. */
export const Garland = ({ along, n, r }: { along(t: number): [number, number]; n: number; r: number }) => (
  <g>{range(n).map((i) => { const [x, y] = along(i / (n - 1)); return <Marigold key={i} x={x} y={y} r={r} tone={i} />; })}</g>
);

export const Petals = ({ at }: { at: [number, number][] }) => (
  <g>{at.map(([x, y], i) => <path key={x} transform={`translate(${x} ${y}) rotate(${i * 77})`} d="M-11 0 Q-4 -9 11 -2 Q4 8 -11 0Z" fill={i % 2 ? '#f2bb2c' : '#e2711f'} />)}</g>
);

/** A wooden clothes peg, gripping at its foot. */
export const Peg = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-10 -34 H-1 V30 H-7Z M1 -34 H10 L7 30 H1Z" fill="#c99a5c" />
    <path d="M-10 -34 H-6 L-4 30 H-7Z" fill="#e8c48a" />
    <path d="M-11 -2 H11" stroke="#6c6878" strokeWidth="5" />
  </g>
);

export function BigBook({ x, y, w, h, fill, turn = 0, bands = 2 }: { x: number; y: number; w: number; h: number; fill: string; turn?: number; bands?: number }) {
  return (
    <g transform={`rotate(${turn} ${x} ${y})`}>
      <path d={`M${x} ${y} V${y - h + 6} q${w / 2} -12 ${w} 0 V${y}Z`} fill={fill} />
      <path d={`M${x + w * 0.16} ${y} V${y - h + 4}`} stroke="#fff" strokeWidth={w * 0.12} opacity="0.13" />
      <path d={`M${x + w - 4} ${y} V${y - h + 6}`} stroke={SHADE} strokeWidth="8" opacity="0.3" />
      {range(bands).map((i) => <path key={i} d={`M${x} ${y - 34 - i * 14} h${w} M${x} ${y - h + 36 + i * 14} h${w}`} stroke="#d6ae5c" strokeWidth="5" />)}
      <path d={`M${x + w * 0.2} ${y - h * 0.72} h${w * 0.6} v${h * 0.2} h${-w * 0.6}Z`} fill={SHADE} opacity="0.3" />
      <path d={`M${x + w * 0.32} ${y - h * 0.65} h${w * 0.36} M${x + w * 0.32} ${y - h * 0.59} h${w * 0.36}`} stroke="#d6ae5c" strokeWidth="4" />
    </g>
  );
}

/** A standing brass oil lamp: foot at 0,0, about 300 tall. */
export function Samai({ dull }: { dull: boolean }) {
  const [base, lit, low] = dull ? ['#735128', '#98733a', '#4a3219'] : [BRASS, BRASS_LIT, '#8a5a1e'];
  return (
    <g>
      <path d="M-84 0 Q-84 -20 -44 -28 Q-20 -36 -16 -56 H16 Q20 -36 44 -28 Q84 -20 84 0 Q0 26 -84 0Z" fill={base} />
      <path d="M-84 0 Q0 26 84 0 Q0 12 -84 0Z" fill={low} />
      <path d="M-11 -54 H11 L9 -218 H-9Z" fill={base} />
      <path d="M-24 -72 Q0 -92 24 -72 Q0 -54 -24 -72Z M-20 -118 Q0 -146 20 -118 Q0 -92 -20 -118Z M-22 -168 Q0 -184 22 -168 Q0 -152 -22 -168Z" fill={base} stroke={low} strokeWidth="4" />
      <path d="M-66 -238 Q-56 -204 0 -202 Q56 -204 66 -238 Q0 -222 -66 -238Z" fill={base} />
      <path d="M-66 -238 Q-32 -254 0 -252 Q32 -254 66 -238 Q0 -220 -66 -238Z" fill={low} />
      <path d="M-7 -240 L-13 -264 Q-14 -284 0 -300 Q14 -284 13 -264 L7 -240Z" fill={base} />
      <path d="M-56 -12 Q-30 -20 -10 -46 M-5 -60 V-210 M-50 -222 Q-30 -210 -6 -209 M-6 -266 Q-8 -280 0 -290" stroke={lit} strokeWidth="6" fill="none" strokeLinecap="round" />
    </g>
  );
}

/** A lidded steel tin standing on x,y, with or without a label. */
export function Tin({ x, y, w, h, label, seed = 1 }: { x: number; y: number; w: number; h: number; label?: string; seed?: number }) {
  const r = w * 0.09;
  return (
    <g>
      <path d={`M${x} ${y - h} V${y - r} Q${x + w / 2} ${y + r} ${x + w} ${y - r} V${y - h}Z`} fill="#aab1b9" />
      <path d={`M${x + w * 0.12} ${y - h} V${y - 2} h${w * 0.14} V${y - h}Z`} fill="#eef2f4" opacity="0.85" />
      <path d={`M${x + w * 0.8} ${y - h} V${y - 2} L${x + w} ${y - r} V${y - h}Z`} fill="#6f7682" opacity="0.8" />
      <path d={`M${x - 5} ${y - h - 4} v${h * 0.16} Q${x + w / 2} ${y - h * 0.84 + r} ${x + w + 5} ${y - h * 0.84 - 4} V${y - h - 4}Z`} fill="#c6ccd2" stroke="#7c838e" strokeWidth="3" />
      <ellipse cx={x + w / 2} cy={y - h - 4} rx={w / 2 + 5} ry={r} fill="#e2e7ea" stroke="#8a919c" strokeWidth="2" />
      <ellipse cx={x + w / 2} cy={y - h - 6} rx={w * 0.12} ry={r * 0.5} fill="#8a919c" />
      {label && (
        <g>
          <path d={`M${x + w * 0.2} ${y - h * 0.68} h${w * 0.62} v${h * 0.42} h${-w * 0.62}Z`} fill={PAPER} stroke={label} strokeWidth="5" />
          <Scrawl x={x + w * 0.27} y={y - h * 0.48} w={w * 0.48} rows={2} gap={h * 0.14} seed={seed} ink={label} weight={4} />
        </g>
      )}
    </g>
  );
}

/** Two storeys of carved wood, far enough away to be plain. */
export function Verandah() {
  return (
    <g>
      <Fill fill="#c89a76" />
      <Fill to={90} fill="#a2775b" />
      <path d="M-80 86 H1680 V112 H-80Z" fill={WOOD_LIT} />
      <path d="M-80 112 H1680 V146 H-80Z" fill={WOOD_DARK} />
      <Fill y={146} to={260} fill={SHADE} o={0.24} />
      {[430, 930].map((x) => (
        <g key={x}>
          <path d={`M${x} 640 V330 Q${x + 10} 260 ${x + 110} 246 Q${x + 210} 260 ${x + 220} 330 V640Z`} fill={WOOD_DARK} />
          <path d={`M${x + 18} 640 V336 Q${x + 28} 280 ${x + 110} 268 Q${x + 192} 280 ${x + 202} 336 V640Z`} fill={WOOD} />
          <path d={`M${x + 110} 270 V640 M${x + 38} 370 h54 v110 h-54Z M${x + 128} 370 h54 v110 h-54Z M${x + 38} 520 h54 v90 h-54Z M${x + 128} 520 h54 v90 h-54Z`} stroke={WOOD_DARK} strokeWidth="6" fill="none" />
        </g>
      ))}
      <Fill y={640} fill="#b0937a" />
      <Fill y={640} to={662} fill={SHADE} o={0.3} />
      <path d={`M-80 720 H1680 M-80 822 H1680 ${range(9).map((i) => `M${i * 200} 640 L${800 + (i * 200 - 800) * 1.9} 960`).join(' ')}`} stroke="#7d6250" strokeWidth="4" fill="none" opacity="0.6" />
    </g>
  );
}
