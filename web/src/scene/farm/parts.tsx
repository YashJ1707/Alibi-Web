// Shapes shared by the farm on the ghat: laterite, wet forest, rain, lamplight, and what lies under a sheet.
import type { ReactNode } from 'react';
import { VP, WOOD, WOOD_DARK, WOOD_LIT, range } from '../bits.tsx';
import { chance } from '../closeups/parts.tsx';
import { mix } from '../light.ts';

export const STONE = { lit: '#8f4f38', base: '#74392a', low: '#4b231d', line: '#2c1414' };
export const CLAY = { lit: '#cd6b42', base: '#a8482c', low: '#74301f', deep: '#4c1d16' };
export const NIGHT = '#0a1012';
export const RUST = { wet: '#7e1a18', base: '#571213', deep: '#33090c', rim: '#24070a' };
export const SHEET = { lit: '#ded8c8', base: '#b9b3a5', fold: '#837d78', low: '#57525a' };
export const RED_SARI = { lit: '#c8342c', base: '#9c1f24', low: '#5d1119', gold: '#d9a441' };
export const FLAME = '#ffbd62';

const f = (n: number) => n.toFixed(1);

/** A pool of lamplight. */
export function Pool({ id, x, y, rx, ry = rx, o = 0.6, tone = FLAME }: { id: string; x: number; y: number; rx: number; ry?: number; o?: number; tone?: string }) {
  return (
    <g pointerEvents="none">
      <radialGradient id={id}><stop offset="0" stopColor="#ffdf9d" stopOpacity={o} /><stop offset="0.35" stopColor={tone} stopOpacity={o * 0.42} /><stop offset="1" stopColor={tone} stopOpacity="0" /></radialGradient>
      <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={`url(#${id})`} />
    </g>
  );
}

/** Shadow closing in from the edges, clear around one point. */
export function Dark({ id, x = 800, y = 400, r = 900, clear = 0.3, o = 0.9, tone = '#060a0d' }: { id: string; x?: number; y?: number; r?: number; clear?: number; o?: number; tone?: string }) {
  return (
    <g pointerEvents="none">
      <radialGradient id={id} gradientUnits="userSpaceOnUse" cx={x} cy={y} r={r}><stop offset={clear} stopColor={tone} stopOpacity="0" /><stop offset="1" stopColor={tone} stopOpacity={o} /></radialGradient>
      <path d="M-80 -60 H1680 V960 H-80Z" fill={`url(#${id})`} />
    </g>
  );
}

/** Courses of pitted red stone, set in mud. */
export function Laterite({ id, x, y, w, h, light, block = 92, course = 44 }: { id: string; x: number; y: number; w: number; h: number; light: number; block?: number; course?: number }) {
  const rows = Math.ceil(h / course);
  const cols = Math.ceil(w / block) + 1;
  const cells = range(rows).flatMap((r) => range(cols).map((c) => ({ r, c, n: r * 31 + c * 7 })));
  const box = ({ r, c }: { r: number; c: number }) => `M${x + c * block - (r % 2 ? block / 2 : 0) + 3} ${y + r * course + 3} h${block - 6} v${course - 6} h${6 - block}Z`;
  const some = (from: number, to: number) => cells.filter(({ n }) => { const t = chance(n); return t >= from && t < to; }).map(box).join(' ');
  return (
    <g>
      <clipPath id={`${id}-stones`}><path d={`M${x} ${y} h${w} v${h} h${-w}Z`} /></clipPath>
      <path d={`M${x} ${y} h${w} v${h} h${-w}Z`} fill={mix('#26191a', '#4a2a22', light)} />
      <g clipPath={`url(#${id}-stones)`}>
        <path d={some(0, 0.4)} fill={mix('#472a26', STONE.base, light)} /><path d={some(0.4, 0.72)} fill={mix('#513029', '#80422f', light)} /><path d={some(0.72, 1.01)} fill={mix('#3d2422', '#653023', light)} />
        {/* The pits it is full of. */}
        <path d={cells.flatMap(({ r, c, n }) => range(4).map((i) => `M${f(x + c * block - (r % 2 ? block / 2 : 0) + 12 + chance(n + i * 3.1) * (block - 24))} ${f(y + r * course + 10 + chance(n + i * 5.7) * (course - 20))} h${2 + (i % 3) * 3}`)).join(' ')} stroke={mix('#22141a', '#43201b', light)} strokeWidth="5" strokeLinecap="round" />
        <path d={cells.filter(({ n }) => n % 3 === 0).map(({ r, c }) => `M${x + c * block - (r % 2 ? block / 2 : 0) + 8} ${y + r * course + 6} h${block * 0.55}`).join(' ')} stroke={mix('#6a443a', '#a9604a', light)} strokeWidth="2" opacity="0.55" />
      </g>
    </g>
  );
}

/** Beaten earth and cow dung, swept in arcs. */
export function Earth({ id, y, far, near, sweep }: { id: string; y: number; far: string; near: string; sweep: string }) {
  return (
    <g>
      <linearGradient id={`${id}-earth`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={far} /><stop offset="1" stopColor={near} /></linearGradient>
      <path d={`M-80 ${y} H1680 V960 H-80Z`} fill={`url(#${id}-earth)`} />
      <path d={range(26).map((i) => { const at = y + 14 + (i % 7) * (i % 7) * 6.5 + (i % 7) * 8; return `M${((i * 263) % 1700) - 60} ${f(at)} q${60 + (i % 7) * 12} ${-10 - (i % 7) * 3} ${130 + (i % 7) * 26} 0`; }).join(' ')} stroke={sweep} strokeWidth="3" fill="none" opacity="0.35" strokeLinecap="round" />
      <path d={`M-80 ${y} H1680 v20 H-80Z`} fill={NIGHT} opacity="0.35" />
    </g>
  );
}

/** Hill forest in the rain: three depths of trees with mist lying between them. */
export function Forest({ id, x = -80, w = 1760, top, foot, light, seed = 1 }: { id: string; x?: number; w?: number; top: number; foot: number; light: number; seed?: number }) {
  const h = foot - top;
  const row = (n: number, at: number, size: number, k: number) => range(n).map((i) => {
    const cx = x + ((i + 0.3 + chance(seed + k + i) * 0.5) / n) * w;
    const r = size * (0.75 + chance(seed + k * 3 + i) * 0.6);
    const cy = foot - h * at - chance(seed + i * 7 + k) * h * 0.12;
    // A lumpy crown, with the trunk going down out of sight.
    return `M${f(cx - r)} ${f(cy + r * 0.3)} q${f(-r * 0.2)} ${f(-r * 0.6)} ${f(r * 0.4)} ${f(-r * 0.75)} q${f(r * 0.2)} ${f(-r * 0.62)} ${f(r * 0.75)} ${f(-r * 0.4)} q${f(r * 0.65)} ${f(-r * 0.06)} ${f(r * 0.62)} ${f(r * 0.55)} q${f(r * 0.4)} ${f(r * 0.3)} ${f(r * 0.05)} ${f(r * 0.66)} V${f(cy + r * 1.5)} H${f(cx - r)}Z`;
  }).join(' ') + ` M${x} ${f(foot - h * at)} h${w} V${foot} h${-w}Z`;
  const far = mix('#33474b', '#718a87', light);
  const mid = mix('#1e2f32', '#3b5553', light);
  const near = mix('#101c1e', '#1c302f', light);
  const s = Math.min(1, w / 900) * 0.4 + 0.6;
  return (
    <g>
      <linearGradient id={`${id}-air`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={mix('#4b5d63', '#8b9c9d', light)} /><stop offset="1" stopColor={mix('#6e8182', '#b4c1bb', light)} /></linearGradient>
      <linearGradient id={`${id}-mist`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={mix('#6e8182', '#b4c1bb', light)} stopOpacity="0" /><stop offset="0.6" stopColor={mix('#6e8182', '#b4c1bb', light)} stopOpacity="0.55" /><stop offset="1" stopColor={mix('#6e8182', '#b4c1bb', light)} stopOpacity="0.1" /></linearGradient>
      <clipPath id={`${id}-wood`}><path d={`M${x} ${top} h${w} V${foot} h${-w}Z`} /></clipPath>
      <g clipPath={`url(#${id}-wood)`}>
        <path d={`M${x} ${top} h${w} V${foot} h${-w}Z`} fill={`url(#${id}-air)`} />
        <path d={row(Math.ceil(w / (92 * s)), 0.62, 74 * s, 1)} fill={far} /><path d={`M${x} ${foot - h * 0.72} h${w} v${h * 0.4} h${-w}Z`} fill={`url(#${id}-mist)`} />
        <path d={row(Math.ceil(w / (112 * s)), 0.42, 88 * s, 2)} fill={mid} /><path d={`M${x} ${foot - h * 0.5} h${w} v${h * 0.36} h${-w}Z`} fill={`url(#${id}-mist)`} opacity="0.7" />
        <path d={row(Math.ceil(w / (128 * s)), 0.18, 92 * s, 3)} fill={near} />
        <path d={`M${x} ${foot} v-34 ${range(Math.ceil(w / 30)).map((i) => `q8 ${-26 - (i % 4) * 9} 15 0 q9 ${-18 - (i % 3) * 10} 15 0`).join(' ')} V${foot}Z`} fill={near} />
      </g>
    </g>
  );
}

/** Dark leaves hanging in from one side of a picture. `side` is 1 when they grow from the left edge. */
export function Boughs({ x, side, top = -60, seed = 1, fill = '#0b1517' }: { x: number; side: 1 | -1; top?: number; seed?: number; fill?: string }) {
  return <g fill={fill}>{range(11).map((i) => { const r = 110 + chance(seed + i * 3) * 70; const y = top + i * ((980 - top) / 10); return <path key={i} d={blot(r, r * 0.8, seed + i * 11, 11)} transform={`translate(${f(x + side * (chance(seed + i) * 70 - 40))} ${f(y)})`} />; })}<path d={`M${x} ${top - 60} h${-side * 900} V1000 h${side * 900}Z`} /></g>;
}

/** Long straight monsoon rain. */
export function Rain({ x = -60, y = -60, w = 1740, h = 1020, n = 120, seed = 1, long = 60, o = 0.3, width = 2 }: { x?: number; y?: number; w?: number; h?: number; n?: number; seed?: number; long?: number; o?: number; width?: number }) {
  return <path d={range(n).map((i) => `M${f(x + chance(seed + i * 1.7) * w)} ${f(y + chance(seed + i * 3.3) * (h - long))} l${f(-long * 0.16)} ${f(long * (0.7 + chance(i + seed) * 0.6))}`).join(' ')} stroke="#d5e2e0" strokeWidth={width} opacity={o} strokeLinecap="round" />;
}

/** Water running off a roof edge in strings. */
export function Runoff({ x, w, y, to, step = 46, seed = 1 }: { x: number; w: number; y: number; to: number; step?: number; seed?: number }) {
  return (
    <g>
      <path d={range(Math.floor(w / step)).map((i) => { const at = x + i * step + chance(seed + i) * step * 0.6; return `M${f(at)} ${y} q3 ${(to - y) / 2} -2 ${to - y}`; }).join(' ')} stroke="#d5e2e0" strokeWidth="2.4" fill="none" opacity="0.35" strokeDasharray="42 9 20 14" />
      {range(Math.max(2, Math.floor(w / 170))).map((i) => <ellipse key={i} className="drip" style={{ animationDelay: `-${(i * 0.7 + seed * 0.3) % 2.6}s` }} cx={x + ((i + 0.4) * w) / Math.max(2, Math.floor(w / 170))} cy={y + 12} rx="3" ry="8" fill="#e9f2f0" opacity="0.8" />)}
    </g>
  );
}

/** The underside of a tiled roof: rafters towards the eye, battens across. */
export function Rafters({ y, to = -60, light, n = 11 }: { y: number; to?: number; light: number; n?: number }) {
  const grow = (VP.y - to) / (VP.y - y);
  const at = (x: number, t: number) => `${f(VP.x + (x - VP.x) * t)} ${f(VP.y - (VP.y - y) * t)}`;
  return (
    <g>
      <path d={`M-80 ${to} H1680 V${y} H-80Z`} fill={mix('#1a1214', '#3a201b', light)} />
      <path d={range(9).map((i) => { const t = 1 + ((grow - 1) * (i + 0.5)) / 9; return `M-80 ${f(VP.y - (VP.y - y) * t)} H1680`; }).join(' ')} stroke={mix('#2c1c1b', '#5c3426', light)} strokeWidth="9" />
      <path d={range(n).map((i) => { const x = -160 + (i * 1920) / (n - 1); return `M${at(x - 9, 1)} L${at(x + 9, 1)} L${at(x + 15, grow)} L${at(x - 15, grow)}Z`; }).join(' ')} fill={mix('#171013', '#2f1a16', light)} />
      <path d={`M-80 ${y - 8} H1680 v22 H-80Z`} fill={mix('#120c0f', '#2a1713', light)} />
    </g>
  );
}

/** Something thick that was spilt days ago, dark in the middle and dry at the rim. */
export function Spill({ d, o = 1 }: { d: string; o?: number }) {
  return (
    <g opacity={o} strokeLinejoin="round">
      <path d={d} fill={RUST.base} stroke={RUST.rim} strokeWidth="5" opacity="0.9" />
      <path d={d} fill={RUST.deep} transform="translate(0 0)" opacity="0.45" />
    </g>
  );
}

/** Drops thrown out from a point: mostly fine, a few large enough to run. */
export function Spatter({ x, y, r, from = -160, to = -20, n = 26, seed = 1, o = 0.9 }: { x: number; y: number; r: number; from?: number; to?: number; n?: number; seed?: number; o?: number }) {
  return (
    <g fill={RUST.base} opacity={o}>
      {range(n * 3).map((i) => {
        const a = from + (to - from) * (0.5 + (chance(seed + i) - 0.5) * (0.4 + chance(seed + i * 2) * 0.6));
        const far = r * (0.1 + Math.pow(chance(seed + i * 5), 0.8) * 0.9);
        const big = i % 9 === 0;
        const size = big ? 5 + chance(seed + i * 9) * 5 : 1.2 + chance(seed + i * 9) * 2.8;
        const px = f(x + Math.cos((a * Math.PI) / 180) * far);
        const py = f(y + Math.sin((a * Math.PI) / 180) * far);
        return (
          <g key={i}>
            {big && <path d={`M${px} ${py} v${f(20 + chance(i + seed) * 46)}`} stroke={RUST.base} strokeWidth={f(size * 0.7)} strokeLinecap="round" opacity="0.85" />}
            <path transform={`translate(${px} ${py}) rotate(${f(a)}) scale(${f(size)})`} d="M-1 0 Q-1 -1 0.1 -0.9 Q1.1 -0.6 2.1 0 Q1.1 0.6 0.1 0.9 Q-1 1 -1 0Z" />
          </g>
        );
      })}
    </g>
  );
}

/** A long smear where something heavy was pulled along the floor. */
export function Drag({ d, w = 60, seed = 1 }: { d: string; w?: number; seed?: number }) {
  return (
    <g fill="none">
      <path d={d} stroke={RUST.base} strokeWidth={w} opacity="0.34" strokeLinecap="round" /><path d={d} stroke={RUST.base} strokeWidth={w * 0.66} opacity="0.45" strokeLinecap="round" />
      {range(11).map((i) => {
        const k = (i / 10 - 0.5) * w * 0.94;
        const dash = range(6).map((q) => f(w * (0.3 + chance(seed + i * 5 + q) * (q % 2 ? 0.7 : 2.6)))).join(' ');
        return <path key={i} d={d} transform={`translate(${f(k * 0.25)} ${f(k)})`} stroke={i % 3 === 0 ? RUST.wet : RUST.deep} strokeWidth={f(w * (0.03 + chance(seed + i * 3) * 0.09))} strokeDasharray={dash} strokeDashoffset={f(chance(seed + i) * w * 3)} opacity={0.75} />;
      })}
    </g>
  );
}

/** A bare foot lying heel down with its toes up, the leg coming from the left. The heel is at the origin. */
export function BareFoot({ skin = '#8a604c', low = '#5f4038', rubbed = false }: { skin?: string; low?: string; rubbed?: boolean }) {
  return (
    <g strokeLinejoin="round">
      <path d="M-74 -34 Q-36 -30 -10 -32 Q2 -34 6 -52 Q8 -74 16 -86 Q24 -94 32 -84 Q40 -58 36 -28 Q34 -4 20 2 Q6 8 -8 2 Q-40 -2 -74 0Z" fill={skin} />
      <path d="M36 -28 Q34 -4 20 2 Q6 8 -8 2 Q-40 -2 -74 0 V-10 Q-34 -12 -8 -8 Q14 -4 22 -22 Q28 -50 26 -80 L32 -84 Q40 -58 36 -28Z" fill={low} opacity="0.75" />
      {/* Toes, seen from the side. */}
      <path d="M8 -74 q0 -20 12 -20 q12 0 13 14 q0 10 -10 11 q-12 1 -15 -5Z" fill={skin} stroke={low} strokeWidth="1.6" /><path d="M9 -66 q-8 -4 -5 -12 q4 -7 9 -4 M8 -58 q-8 -2 -6 -10 q3 -6 7 -4" fill={skin} stroke={low} strokeWidth="1.6" /><path d="M15 -90 q6 -4 11 1 l-2 7 q-5 -2 -9 0Z" fill="#b69482" />
      {rubbed
        ? <g strokeLinecap="round" transform="translate(4 5)"><path d="M-17 -19 q3 -10 14 -10 q11 1 11 11 q-3 10 -14 9 q-11 -1 -11 -10Z" fill="#7b5a48" /><path d="M-12 -19 q3 -6 9 -5 q6 2 5 7 q-4 5 -9 4 q-6 -1 -5 -6Z" fill="#94735d" /><path d="M-24 -13 l5 -3 M-23 -8 l6 -3 M-18 -5 l5 -3 M10 -25 l5 -3 M11 -20 l6 -3" stroke="#64463a" strokeWidth="1.4" /></g>
        : <path d="M-14 -20 q8 -6 12 2" stroke={low} strokeWidth="2" fill="none" />}
    </g>
  );
}

/** A hand let fall, palm half up. The wrist comes from the left, at the origin. */
export function LimpHand({ skin = '#8a604c', low = '#5f4038' }: { skin?: string; low?: string }) {
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path d="M-60 -11 L0 -10 Q12 -18 26 -14 Q34 -10 28 -4 L44 -2 Q74 -4 76 2 Q72 8 48 8 Q76 10 74 16 Q66 20 42 16 Q62 22 58 27 Q46 30 28 20 Q8 22 -2 11 L-60 12Z" fill={skin} stroke={low} strokeWidth="1.8" />
      <path d="M-60 12 V3 Q-20 4 0 4 Q18 10 28 20 Q8 22 -2 11Z" fill={low} opacity="0.6" /><path d="M20 4 q8 2 12 0 M18 -4 q-6 6 -4 12" stroke={low} strokeWidth="1.8" fill="none" />
    </g>
  );
}

/** An uneven closed outline about the origin. */
export function blot(rx: number, ry: number, seed: number, n = 13): string {
  const at = range(n).map((i) => {
    const a = (i / n) * Math.PI * 2;
    const k = 0.74 + chance(seed + i * 2.3) * 0.42;
    return [Math.cos(a) * rx * k, Math.sin(a) * ry * k] as const;
  });
  const mid = (i: number) => { const [a, b] = [at[i % n]!, at[(i + 1) % n]!]; return `${f((a[0] + b[0]) / 2)} ${f((a[1] + b[1]) / 2)}`; };
  return `M${mid(n - 1)} ${at.map((p, i) => `Q${f(p[0])} ${f(p[1])} ${mid(i)}`).join(' ')}Z`;
}

/** Where it has come through cloth and dried: a wide faded edge, darker patches, a few spots. */
export function Soaked({ x, y, rx, ry, seed = 1 }: { x: number; y: number; rx: number; ry: number; seed?: number }) {
  return (
    <g transform={`translate(${x} ${y})`} fill={RUST.wet}>
      <path d={blot(rx * 1.16, ry * 1.18, seed)} opacity="0.32" /><path d={blot(rx, ry, seed + 5)} opacity="0.5" /><path d={blot(rx * 0.86, ry * 0.78, seed + 9)} fill={RUST.base} opacity="0.62" transform={`translate(${f(rx * 0.08)} ${f(ry * 0.16)})`} />
      <path d={blot(rx * 0.3, ry * 0.36, seed + 13)} fill={RUST.base} opacity="0.6" transform={`translate(${f(-rx * 0.5)} ${f(ry * 0.1)})`} />
      {range(6).map((i) => <circle key={i} cx={f((chance(seed + i * 4) - 0.5) * rx * 3)} cy={f((chance(seed + i * 6) - 0.4) * ry * 2.4)} r={f(1.5 + chance(seed + i) * ry * 0.09)} opacity="0.6" />)}
    </g>
  );
}

/** The red sari where it shows at the end of a sheet: a tucked edge of it, or, once the sheet is found too short, its hem. */
export const SariHem = ({ out }: { out: boolean }) => (out
  ? <g><path d="M340 12 Q440 -44 472 -30 L516 2 Q530 24 508 34 Q430 46 340 34Z" fill={RED_SARI.base} /><path d="M472 -28 L514 4 Q526 22 506 31 Q430 42 342 31" stroke={RED_SARI.gold} strokeWidth="7" fill="none" /><path d="M470 -14 L500 8 Q508 18 498 23 Q440 32 380 28" stroke={RED_SARI.gold} strokeWidth="1.8" fill="none" /></g>
  : <g><path d="M206 16 Q300 60 452 34 L462 14Z" fill={RED_SARI.base} /><path d="M212 28 Q306 56 450 32" stroke={RED_SARI.gold} strokeWidth="6" fill="none" /></g>);

const DRAPE = 'M-40 14 Q-30 -22 -14 -46 Q6 -84 44 -84 Q74 -82 88 -60 Q108 -84 160 -92 Q214 -92 262 -74 Q300 -62 336 -72 Q366 -78 392 -58 Q404 -88 426 -90 Q446 -86 456 -48 Q468 -10 492 14 Q470 32 436 24 Q402 14 370 28 Q330 40 292 24 Q252 14 214 30 Q172 40 132 24 Q92 14 52 28 Q4 36 -40 14Z';
/** Somebody lying on their back under a sheet, 450 long, head at the left. The floor is at y = 0. */
export function Shroud({ id, stains, light = 0.5, children }: { id: string; stains: [number, number, number, number][]; light?: number; children?: ReactNode }) {
  const lit = mix('#a8a199', SHEET.lit, light);
  const low = mix('#5b5759', SHEET.fold, light);
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <linearGradient id={`${id}-sheet`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={lit} /><stop offset="0.42" stopColor={mix('#918b86', SHEET.base, light)} /><stop offset="0.8" stopColor={low} /><stop offset="1" stopColor={mix('#77716f', '#a19b90', light)} /></linearGradient>
      <path d="M-56 18 Q210 -10 508 18 Q450 46 214 44 Q0 48 -56 18Z" fill={NIGHT} opacity="0.55" />
      {children}
      <path d={DRAPE} fill={`url(#${id}-sheet)`} />
      <clipPath id={`${id}-under`}><path d={DRAPE} /></clipPath>
      <g clipPath={`url(#${id}-under)`}>
        {/* The valley between the legs, the hollow of the neck, and cloth pulled to the floor. */}
        <path d="M262 -40 Q340 -42 420 -46 Q340 -26 262 -40Z M84 -62 Q92 -34 116 -22 Q98 -4 78 -20 Q74 -44 84 -62Z" fill={SHEET.low} opacity="0.5" />
        <path d="M-6 -40 Q-14 -6 -30 14 M30 -20 Q26 6 34 26 M128 -30 Q118 0 124 22 M196 -24 Q206 6 198 30 M288 -20 Q280 4 292 22 M352 -18 Q364 6 356 30 M446 -36 Q446 0 470 20 M404 -52 Q396 -20 408 14" stroke={SHEET.low} strokeWidth="4.5" fill="none" opacity="0.45" />
        <path d="M16 -30 Q8 0 12 28 M150 -44 Q142 -4 152 28 M232 -44 Q240 0 232 24 M318 -28 Q312 6 324 30 M424 -60 Q420 -20 438 18" stroke="#fff6e2" strokeWidth="5" fill="none" opacity="0.2" />
        {stains.map(([x, y, rx, ry], i) => <Soaked key={i} x={x} y={y} rx={rx} ry={ry} seed={i * 17 + rx} />)}
      </g>
      <path d="M492 14 Q470 32 436 24 Q402 14 370 28 Q330 40 292 24 Q252 14 214 30 Q172 40 132 24 Q92 14 52 28 Q4 36 -40 14" stroke={mix('#8d8783', '#cfc8b8', light)} strokeWidth="3.5" fill="none" opacity="0.7" />
    </g>
  );
}

/** Laid boards with a gap or two between them, upright. */
export function Planks({ x, y, w, h, n, light, tone = [WOOD, WOOD_LIT, WOOD_DARK] }: { x: number; y: number; w: number; h: number; n: number; light: number; tone?: string[] }) {
  const step = w / n;
  return (
    <g>
      <path d={`M${x} ${y} h${w} v${h} h${-w}Z`} fill={mix('#130d0f', tone[2]!, light)} />
      {range(n).map((i) => <path key={i} d={`M${f(x + i * step + 2)} ${y} h${f(step - 4)} v${h} h${f(4 - step)}Z`} fill={mix(i % 2 ? '#32211d' : '#392621', i % 2 ? tone[0]! : '#66402a', light)} />)}
      <path d={range(n * 2).map((i) => { const at = x + ((i + 0.5) * w) / n / 2; return `M${f(at)} ${f(y + 8 + chance(i) * h * 0.4)} q${i % 2 ? 4 : -4} ${f(h * 0.2)} 0 ${f(h * 0.42)}`; }).join(' ')} stroke={mix('#1a1113', tone[2]!, light)} strokeWidth="2" fill="none" opacity="0.7" />
      <path d={range(n).map((i) => `M${f(x + i * step + 4)} ${y + 4} v${f(h * 0.7)}`).join(' ')} stroke={mix('#59402f', tone[1]!, light)} strokeWidth="2" opacity="0.5" />
    </g>
  );
}

/** A hurricane lantern, about 150 tall, standing on the origin. One pane may have been mended. */
export function Lantern({ lit = false, patch = false, light = 0.5 }: { lit?: boolean; patch?: boolean; light?: number }) {
  const tin = mix('#4c5358', '#79807f', light);
  const dark = mix('#23282c', '#3b4142', light);
  return (
    <g strokeLinejoin="round">
      <path d="M-30 -20 Q-46 -70 -26 -118 M30 -20 Q46 -70 26 -118" stroke={dark} strokeWidth="6" fill="none" /><path d="M-24 -122 Q-30 -168 0 -170 Q30 -168 24 -122" stroke={dark} strokeWidth="4" fill="none" />
      <path d="M-38 0 Q-40 -22 -26 -26 H26 Q40 -22 38 0Z" fill={tin} /><path d="M-38 0 Q-40 -22 -26 -26 H-14 Q-24 -14 -22 0Z" fill="#c2c8c4" opacity="0.3" /><path d="M-16 -36 h32 v11 h-32Z" fill={dark} />
      <path d="M-20 -36 Q-34 -66 -16 -96 H16 Q34 -66 20 -36Z" fill={lit ? '#ffd98c' : mix('#5c6d70', '#93a5a4', light)} opacity={lit ? 1 : 0.8} />
      {lit && <path d="M0 -40 q-13 -14 0 -40 q13 26 0 40Z" fill="#fff6cf" />}
      {patch && <path d="M2 -40 Q18 -40 21 -44 Q30 -66 18 -90 L4 -94 Q-3 -66 2 -40Z" fill={lit ? '#e0402c' : '#a83029'} stroke="#5f1a18" strokeWidth="2" />}
      <path d="M-20 -36 Q-34 -66 -16 -96 H16 Q34 -66 20 -36Z M0 -36 V-96" fill="none" stroke={dark} strokeWidth="3" />
      <path d="M-20 -96 h40 l-6 -14 h-28Z M-12 -110 h24 v-10 h-24Z" fill={tin} stroke={dark} strokeWidth="2" /><path d="M-18 -72 q2 -10 6 -16" stroke="#fff" strokeWidth="4" opacity="0.5" fill="none" strokeLinecap="round" />
    </g>
  );
}
