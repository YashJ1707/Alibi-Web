// Things from the house on the hill, 1936.
import type { ReactNode } from 'react';
import { WOOD, WOOD_DARK, WOOD_LIT, range } from '../scene/bits.tsx';
import type { ExhibitArt } from './art.ts';
import { BLADE, CORNER, GOLD, IRON, LEAF, PAINT, REST, SILVER, STEEL, TAPE, TIP } from './bombay.ts';
import { LAMP, SHADE, Table, Under } from './cloth.tsx';
import type { Block } from './words.ts';

const INK = '#2a2118';
const BLUE = '#2b3a78';

/** What a round glass shows of something small, with a line back to where it is. */
function Glass({ id, x, y, r, from, children }: { id: string; x: number; y: number; r: number; from: [number, number]; children: ReactNode }) {
  const away = Math.hypot(from[0] - x, from[1] - y);
  const edge = (c: number, to: number) => c + ((to - c) * r) / away;
  return (
    <g>
      <path d={`M${from[0]} ${from[1]} L${edge(x, from[0])} ${edge(y, from[1])}`} stroke="#e9dcc0" strokeWidth="2.5" strokeDasharray="7 7" />
      <circle cx={x + 9} cy={y + 11} r={r + 8} fill="#0d0819" opacity="0.4" />
      <clipPath id={`${id}glass`}><circle cx={x} cy={y} r={r} /></clipPath>
      <g clipPath={`url(#${id}glass)`}>{children}</g>
      <circle cx={x} cy={y} r={r} fill="none" stroke="#2a2536" strokeWidth="13" /><circle cx={x} cy={y} r={r + 1} fill="none" stroke="#a9a4ba" strokeWidth="3" />
      <path d={`M${x - r * 0.76} ${y - r * 0.44} A${r * 0.88} ${r * 0.88} 0 0 1 ${x - r * 0.18} ${y - r * 0.86}`} fill="none" stroke="#fff" strokeWidth="8" strokeLinecap="round" opacity="0.55" />
    </g>
  );
}

/** Words inside a pair of quotation marks, or all of them. */
const inner = (line: string) => /["“](.+)["”]/.exec(line)?.[1] ?? line;

export const cashBox: ExhibitArt = {
  paint: (id) => (
    <g>
      <Table id={id} />
      <Under d="M56 262 H520 V548 H56Z" dx={18} dy={16} />
      {/* The lid stood open, with a slip gummed inside it. */}
      <path d="M56 262 L78 26 H498 L520 262Z" fill={IRON.mid} /><path d="M56 262 L78 26 H498 L520 262" fill="none" stroke={IRON.lit} strokeWidth="5" strokeLinejoin="round" />
      <path d="M78 250 L96 44 H480 L498 250Z" fill={IRON.deep} />
      <path d="M108 58 H470 L476 226 H102Z" fill="#0c0c13" opacity="0.5" transform="translate(4 5)" /><path d="M108 56 H468 L474 224 H102Z" fill="#f1e6cc" />
      <path d="M108 56 h30 l-32 26Z M468 56 h-26 l28 24Z" fill="#c79a4a" opacity="0.45" />
      {/* Looking down into it: nothing. */}
      <path d="M56 262 H520 L498 330 H78Z" fill="#0b0a12" /><path d="M56 262 L78 330 V350 L56 330Z M520 262 L498 330 V350 L520 330Z" fill={IRON.mid} />
      <path d="M96 274 H480 L468 322 H108Z" fill="#181722" /><path d="M150 310 q60 -12 130 -2 M330 296 q50 4 90 -4" fill="none" stroke="#3a3947" strokeWidth="3" />
      <path d="M52 328 H524 V544 Q524 552 516 552 H60 Q52 552 52 544Z" fill={IRON.mid} /><path d="M52 328 H524 V338 H52Z" fill={IRON.lit} /><path d="M380 338 H524 V552 H380Z" fill={IRON.deep} opacity="0.45" />
      <path d="M70 352 H506 V536 H70Z" fill="none" stroke={IRON.deep} strokeWidth="4" />
      <g fill={IRON.lit}>{[[70, 352], [506, 352], [70, 536], [506, 536], [180, 352], [180, 536], [396, 352], [396, 536]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="5.5" />)}</g>
      <path d="M90 470 l30 -40 M112 480 l14 -18 M430 390 l24 -14" stroke={IRON.lit} strokeWidth="2.5" opacity="0.7" />
      {/* An unmarked brass lock, and the key on its chain. */}
      <path d="M250 372 h76 v84 q-38 24 -76 0Z" fill={GOLD.deep} /><path d="M254 374 h68 v78 q-34 20 -68 0Z" fill={GOLD.mid} /><path d="M258 378 h10 v72 h-10Z" fill={GOLD.lit} opacity="0.7" /><circle cx="288" cy="404" r="10" fill="#120d10" /><path d="M283 408 h10 l4 28 h-18Z" fill="#120d10" />
      <path d="M96 572 q60 -34 120 -2 t110 -6 t96 -14" fill="none" stroke="#6b4a1e" strokeWidth="7" strokeDasharray="1 7" strokeLinecap="round" /><path d="M96 572 q60 -34 120 -2 t110 -6 t96 -14" fill="none" stroke={GOLD.lit} strokeWidth="4.6" strokeDasharray="1 7" strokeLinecap="round" />
      <g transform="translate(424 550) rotate(-14)" stroke={GOLD.mid} fill="none"><circle cx="14" r="13" strokeWidth="6" /><path d="M27 0 h58 M70 0 v16 M80 0 v13" strokeWidth="7" /><path d="M28 -2 h56" stroke={GOLD.lit} strokeWidth="2" /></g>
      {/* The tag. */}
      <path d="M326 420 Q440 360 560 330" fill="none" stroke="#e9dcc0" strokeWidth="3.5" />
      <g transform="rotate(4 650 420)"><path d="M576 276 H780 V560 H548 V304Z" fill="#0d0819" opacity="0.4" transform="translate(9 10)" /><path d="M576 276 H780 V560 H548 V304Z" fill="#dcbf8a" /><path d="M576 276 H780 V560" fill="none" stroke="#f6e2b6" strokeWidth="3" /><circle cx="576" cy="306" r="11" fill="#8a4a2a" /><circle cx="576" cy="306" r="5" fill="#2a2118" /></g>
    </g>
  ),
  write: ({ lines = [] }) => {
    const [tag, slip, ...rest] = lines;
    return [
      ...(tag ? [{ text: [inner(tag)], from: [tag], x: 574, y: 314, w: 208, h: 240, size: 27, min: 20, lead: 1.1, turn: 4, font: 'hand', fill: BLUE, bold: true } satisfies Block] : []),
      ...(slip ? [{ text: [inner(slip), ...rest], from: [slip, ...rest], x: 126, y: 70, w: 336, h: 138, size: 36, min: 24, lead: 1.14, font: 'hand', fill: INK, bold: true } satisfies Block] : []),
    ];
  },
};

/** One mark of a flat edge driven into paint: the outline of the blade's own end. */
const Mark = ({ at }: { at: string }) => (
  <g transform={at}>
    <path d="M-22 74 L-16 62 L-20 44 L-17 20 M22 78 L17 60 L21 40 L18 12 M-12 86 l6 -22 l5 16 l8 -20 l6 18" fill="none" stroke={PAINT.lit} strokeWidth="2.5" strokeLinejoin="round" />
    <path d={TIP} fill="#8a5a30" /><path d="M-13 62 V24 Q-13 12 -3 7 L10 2 Q15 3 14 14 L13 62 L6 72 L0 62 L-7 74Z" fill="#c08a4e" /><path d="M-17 60 V20 Q-17 6 -6 0 L10 -6 Q19 -4 18 10" fill="none" stroke="#3d2415" strokeWidth="5" strokeLinecap="round" /><path d="M-8 60 V24 M1 58 V14 M8 60 V12" stroke="#94602f" strokeWidth="1.8" />
  </g>
);

export const forcedDoor: ExhibitArt = {
  paint: (id) => (
    <g>
      <path d="M0 0 H800 V600 H0Z" fill="#cdbda2" /><path d="M640 0 H800 V600 H640Z" fill="#a8967f" />
      {/* The frame on the right, with the keep the lock went into. */}
      <path d="M604 0 H704 V520 H604Z" fill={PAINT.mid} /><path d="M604 0 H616 V520 H604Z" fill={PAINT.deep} /><path d="M690 0 H704 V520 H690Z" fill={PAINT.lit} /><path d="M626 246 h30 v100 h-30Z" fill={IRON.mid} /><path d="M632 270 h18 v50 h-18Z" fill="#0c0912" /><path d="M622 96 h38 v54 h-38Z" fill={IRON.mid} /><path d="M628 112 h26 v22 h-26Z" fill="#0c0912" />
      {/* The door, a hand's breadth ajar. */}
      <linearGradient id={`${id}door`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor={PAINT.lit} /><stop offset="0.35" stopColor={PAINT.mid} /><stop offset="1" stopColor="#3e6750" /></linearGradient>
      <path d="M582 0 H606 V520 H582Z" fill="#120d18" /><path d="M0 0 H584 V520 H0Z" fill={`url(#${id}door)`} /><path d="M576 0 H584 V520 H576Z" fill={PAINT.deep} />
      {[[-20, 210], [230, 210]].map(([x]) => <g key={x}><path d={`M${x} -20 h196 V204 h-196Z M${x} 262 h196 V482 h-196Z`} fill={PAINT.mid} stroke={PAINT.deep} strokeWidth="6" /><path d={`M${x! + 14} -20 V190 h168 M${x! + 14} 468 V276 h168`} fill="none" stroke={PAINT.lit} strokeWidth="4" /></g>)}
      <path d="M190 40 v120 M206 300 v90 M20 230 h110 M470 440 v60" stroke={PAINT.lit} strokeWidth="2" opacity="0.6" />
      {/* The bolt, drawn back and whole. */}
      <path d="M440 98 h22 v50 h-22Z M530 98 h22 v50 h-22Z" fill={IRON.deep} /><path d="M418 114 H560 v18 H418Z" fill={STEEL.mid} /><path d="M418 114 H560 v5 H418Z" fill={STEEL.lit} /><path d="M494 122 v34" stroke={STEEL.mid} strokeWidth="12" strokeLinecap="round" />
      {/* The lock and its knob. */}
      <path d="M484 238 h92 v122 h-92Z" fill={IRON.deep} /><path d="M488 242 h84 v114 h-84Z" fill={IRON.mid} /><path d="M488 242 h84 v5 h-84Z" fill={IRON.lit} /><circle cx="530" cy="280" r="18" fill={GOLD.mid} /><circle cx="525" cy="275" r="6" fill={GOLD.lit} /><circle cx="530" cy="322" r="7" fill="#0c0912" /><path d="M526 324 h8 l3 18 h-14Z" fill="#0c0912" />
      {/* Bare wood where it gave. */}
      <path d="M584 178 L566 190 L574 206 L560 226 L576 238 H584Z M584 372 L562 366 L572 390 L556 402 L570 424 L584 440Z" fill={PAINT.bare} /><path d="M580 184 L570 192 M582 206 L566 226 M580 378 L568 372 M582 404 L562 404 M582 430 L572 420" stroke="#8f5e2e" strokeWidth="2.5" />
      <Mark at="translate(556 176) rotate(82)" /><Mark at="translate(480 250) rotate(74)" /><Mark at="translate(478 318) rotate(96)" /><Mark at="translate(560 402) rotate(88)" />
      {/* Splinters on the indoor floor. */}
      <path d="M0 520 H800 V600 H0Z" fill="#8d8390" /><path d="M0 520 H800 V528 H0Z" fill="#0d0819" opacity="0.4" /><path d="M0 562 H800 M180 526 L150 600 M430 526 V600 M690 526 L730 600" stroke="#5c5264" strokeWidth="3" />
      {[[470, 556, -18, 1], [520, 578, 12, 1.3], [560, 548, 40, 0.8], [600, 572, -30, 1.1], [430, 580, 8, 0.7], [648, 556, 20, 0.7]].map(([x, y, r, s]) => <g key={x} transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}><path d="M-32 6 L-14 -4 L34 -3 L16 5Z" fill="#0d0819" opacity="0.35" transform="translate(3 5)" /><path d="M-32 6 L-14 -4 L34 -3 L16 5Z" fill={PAINT.bare} /><path d="M-14 -4 L34 -3 L20 0 L-10 0Z" fill={PAINT.mid} /></g>)}
      {/* The same door from the garden: wet, and unmarked. */}
      <g transform="translate(0 0)">
        <Glass id={id} x={150} y={420} r={118} from={[572, 340]}>
          <path d="M20 290 H280 V560 H20Z" fill="#35594a" /><path d="M20 290 H72 V560 H20Z" fill="#28382f" /><path d="M66 290 h8 V560 h-8Z" fill="#14201a" />
          <path d="M84 362 h64 v112 h-64Z" fill={IRON.mid} /><path d="M84 362 h64 v5 h-64Z" fill={IRON.lit} /><circle cx="116" cy="398" r="17" fill={GOLD.mid} /><circle cx="111" cy="393" r="6" fill={GOLD.lit} /><circle cx="116" cy="438" r="7" fill="#0c0912" /><path d="M112 440 h8 l3 18 h-14Z" fill="#0c0912" />
          <path d={range(22).map((i) => `M${88 + ((i * 53) % 176)} ${306 + ((i * 71) % 200)} v${10 + (i % 4) * 7}`).join(' ')} stroke="#cfe4ff" strokeWidth="3.4" strokeLinecap="round" opacity="0.75" /><path d="M176 310 q-8 90 0 230 M232 310 q6 100 -2 220" fill="none" stroke="#a9c8dc" strokeWidth="5" opacity="0.3" />
        </Glass>
      </g>
      <path d="M0 0 H800 V600 H0Z" fill={LAMP} opacity="0.05" />
    </g>
  ),
};

/** The calendar's printed leaf, whole or in part, without the date. `part` is an outline in leaf units. */
function Leaf({ id, part }: { id: string; part: string }) {
  return (
    <g>
      <clipPath id={id}><path d={part} /></clipPath>
      <g clipPath={`url(#${id})`}>
        <path d={`M0 0 H${LEAF.w} V${LEAF.h} H0Z`} fill={LEAF.paper} /><path d={`M0 0 H${LEAF.w} V${LEAF.band} H0Z`} fill={LEAF.red} />
        <path d="M10 102 H350 V430 H10Z" fill="none" stroke={LEAF.red} strokeWidth="3" /><path d="M10 10 H350 V82 H10Z" fill="none" stroke={LEAF.paper} strokeWidth="2.5" />
        {/* A sun printed in each top corner. */}
        {[52, 308].map((x) => <g key={x} transform={`translate(${x} 46)`} fill={LEAF.paper} stroke={LEAF.paper}><circle r="13" /><circle r="19" fill="none" strokeWidth="2.5" /><path d={range(12).map((i) => { const a = (i * Math.PI) / 6; return `M${(Math.cos(a) * 23).toFixed(1)} ${(Math.sin(a) * 23).toFixed(1)} L${(Math.cos(a) * 32).toFixed(1)} ${(Math.sin(a) * 32).toFixed(1)}`; }).join(' ')} strokeWidth="4" /></g>)}
      </g>
      <path d={part} fill="none" stroke="#fffaf0" strokeWidth="2.5" strokeLinejoin="round" />
    </g>
  );
}

const DATE = /^(\p{L}+)\s+(\d{1,2})\s+(\p{L}+)(\s+\d{4})?$/u;

/** A date set out as the calendar prints it, on a leaf at (x, y) turned by `turn` degrees and drawn at `s`. */
function dated(line: string | undefined, x: number, y: number, turn = 0, s = 1): Block[] {
  if (!line) return [];
  const a = (turn * Math.PI) / 180;
  const at = (u: number, v: number, w: number, h: number) => ({ x: x + (u * Math.cos(a) - v * Math.sin(a)) * s, y: y + (u * Math.sin(a) + v * Math.cos(a)) * s, w: w * s, h: h * s, turn, align: 'middle' as const, font: 'serif' as const, bold: true, from: [line] });
  const d = DATE.exec(line);
  if (!d) return [{ ...at(24, 130, 312, 280), text: [line], size: 54 * s, fill: LEAF.ink }];
  return [
    { ...at(125, 24, 150, 50), text: [d[1]!], size: 32 * s, min: 18, fill: LEAF.paper },
    { ...at(20, 96, 320, 240), text: [d[2]!], size: 236 * s, min: 60, fill: LEAF.ink },
    { ...at(20, 350, 320, 60), text: [`${d[3]}${d[4] ?? ''}`], size: 46 * s, min: 24, fill: LEAF.red },
  ];
}

function Ring({ x, y, stone, turn = 0 }: { x: number; y: number; stone?: string; turn?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn})`} fill="none">
      <ellipse cx="6" cy="9" rx="31" ry="26" stroke="#0d0819" strokeWidth="9" opacity="0.35" />
      <ellipse rx="31" ry="26" stroke={GOLD.deep} strokeWidth="12" /><ellipse rx="31" ry="26" stroke={GOLD.mid} strokeWidth="8" /><path d="M-29 -9 A31 26 0 0 1 6 -25.5" stroke={GOLD.lit} strokeWidth="4" strokeLinecap="round" />
      {stone ? <g><path d="M-13 -25 L-8 -39 H8 L13 -25 L0 -14Z" fill={stone} stroke={GOLD.deep} strokeWidth="2.5" /><path d="M-8 -39 L0 -26 L8 -39 M-13 -25 L0 -26 L13 -25" stroke="#fff" strokeWidth="1.6" opacity="0.7" /></g> : <path d="M-14 -31 h28 v13 h-28Z" fill={GOLD.mid} stroke={GOLD.deep} strokeWidth="2.5" />}
    </g>
  );
}

const PARCEL = { x: 60, y: 76, turn: -5, s: 1.1 };

export const calendarParcel: ExhibitArt = {
  paint: (id) => (
    <g>
      <Table id={id} />
      <g transform={`translate(${PARCEL.x} ${PARCEL.y}) rotate(${PARCEL.turn}) scale(${PARCEL.s})`}>
        <path d={REST} transform="translate(12 14)" fill="#0d0819" opacity="0.4" /><Leaf id={`${id}leaf`} part={REST} />
        {/* Creases from being folded round something lumpy. */}
        <path d="M122 0 L150 440 M250 0 L228 440 M0 206 L360 190 M0 320 L360 338" stroke="#a8946a" strokeWidth="2.5" opacity="0.55" fill="none" /><path d="M125 0 L153 440 M253 0 L231 440 M0 209 L360 193" stroke="#fff" strokeWidth="1.6" opacity="0.7" fill="none" /><path d="M250 0 L360 0 V190 L240 196Z M0 206 L138 200 L146 328 L0 320Z" fill={SHADE} opacity="0.06" />
      </g>
      {/* The watch, its case shut on a chain. */}
      <path d="M646 236 Q720 150 640 96 Q560 50 520 110" fill="none" stroke="#0d0819" strokeWidth="9" opacity="0.35" transform="translate(6 8)" /><path d="M646 236 Q720 150 640 96 Q560 50 520 110" fill="none" stroke={GOLD.deep} strokeWidth="9" strokeDasharray="6 4" /><path d="M646 236 Q720 150 640 96 Q560 50 520 110" fill="none" stroke={GOLD.lit} strokeWidth="4" strokeDasharray="6 4" />
      <circle cx="642" cy="346" r="92" fill="#0d0819" opacity="0.4" /><path d="M618 252 q0 -26 16 -26 q16 0 16 26" fill="none" stroke={GOLD.mid} strokeWidth="7" /><path d="M622 240 h24 v18 h-24Z" fill={GOLD.deep} />
      <circle cx="634" cy="338" r="86" fill={GOLD.deep} /><circle cx="634" cy="338" r="80" fill={GOLD.mid} /><circle cx="634" cy="338" r="66" fill="#fbf6ea" />
      <path d={range(12).map((i) => { const a = (i * Math.PI) / 6; const r = i % 3 ? 53 : 47; return `M${(634 + Math.cos(a) * r).toFixed(1)} ${(338 + Math.sin(a) * r).toFixed(1)} L${(634 + Math.cos(a) * 60).toFixed(1)} ${(338 + Math.sin(a) * 60).toFixed(1)}`; }).join(' ')} stroke={INK} strokeWidth="5" /><path d="M634 338 L612 312 M634 338 L650 292" stroke={INK} strokeWidth="5" strokeLinecap="round" /><circle cx="634" cy="338" r="6" fill={INK} /><path d="M560 314 A80 80 0 0 1 616 262" fill="none" stroke={GOLD.lit} strokeWidth="7" strokeLinecap="round" />
      <Ring x={526} y={476} stone="#b5342b" turn={-14} /><Ring x={606} y={492} turn={10} /><Ring x={690} y={478} stone="#dfeaf6" turn={22} /><Ring x={562} y={548} stone="#3d5fa8" turn={6} /><Ring x={650} y={556} turn={-20} />
    </g>
  ),
  write: ({ lines = [] }) => dated(lines[0], PARCEL.x, PARCEL.y, PARCEL.turn, PARCEL.s),
};

export const wallCalendar: ExhibitArt = {
  paint: (id) => (
    <g>
      <linearGradient id={`${id}wall`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#e6dcc6" /><stop offset="1" stopColor="#9d8f86" /></linearGradient><path d="M0 0 H800 V600 H0Z" fill={`url(#${id}wall)`} />
      <path d="M0 520 H800 V600 H0Z" fill={WOOD} /><path d="M0 512 H800 V526 H0Z" fill={WOOD_LIT} />
      {/* The board on its nail, a block of days left, and the spring clip. */}
      <path d="M400 -6 L300 46 M400 -6 L500 46" stroke="#4a3a34" strokeWidth="4" /><path d="M176 42 H624 V566 H176Z" fill="#0d0819" opacity="0.35" transform="translate(12 14)" /><path d="M176 42 H624 V566 H176Z" fill={WOOD_DARK} /><path d="M186 52 H614 V556 H186Z" fill="#7a4228" /><path d="M186 52 H614 V60 H186Z" fill="#b5703e" />
      {range(5).map((i) => <path key={i} d={`M${206 - i} ${98 + i * 3} H${594 + i} V${574 - (5 - i) * 4} H${206 - i}Z`} fill={i % 2 ? '#d9cba8' : '#f3ead2'} transform={`translate(0 ${(4 - i) * 1.5})`} />)}
      <g transform="translate(202 76) scale(1.1)"><Leaf id={`${id}today`} part={`M0 0 H${LEAF.w} V${LEAF.h} H0Z`} />
        <path d={CORNER} fill="#0d0819" opacity="0.35" transform="translate(11 13)" /><path d={CORNER} fill="#0d0819" opacity="0.5" transform="translate(5 6)" /><Leaf id={`${id}scrap`} part={CORNER} />
      </g>
      <path d="M226 48 H574 L584 92 H216Z" fill={STEEL.deep} /><path d="M226 48 H574 L577 62 H223Z" fill={STEEL.lit} /><path d="M223 62 H577 L582 84 H218Z" fill={STEEL.mid} /><path d="M360 30 h80 l8 30 h-96Z" fill={STEEL.mid} stroke={STEEL.deep} strokeWidth="3" /><circle cx="400" cy="44" r="7" fill={STEEL.deep} />
    </g>
  ),
  write: ({ lines = [] }) => dated(lines[0], 202, 76, 0, 1.1),
};

const Flakes = ({ at, big = 1 }: { at: string; big?: number }) => (
  <g transform={at} stroke={PAINT.deep} strokeWidth={1.4 / big}>
    <path d="M-15 -4 l8 -9 l9 4 l-3 10 l-9 3Z" fill={PAINT.mid} /><path d="M4 -12 l9 -2 l4 9 l-8 6 l-6 -5Z" fill={PAINT.lit} /><path d="M-4 6 l7 -3 l6 5 l-5 7 l-8 -1Z" fill={PAINT.mid} /><path d="M-17 -18 l5 -5 l4 6 l-5 4Z" fill={PAINT.lit} />
  </g>
);

export const paperKnife: ExhibitArt = {
  paint: (id) => (
    <g>
      <Table id={id} />
      {/* An empty tray's worth of blotter under it. */}
      <path d="M50 330 L690 236 L742 520 L96 584Z" fill="#0d0819" opacity="0.3" transform="translate(8 10)" /><path d="M50 330 L690 236 L742 520 L96 584Z" fill="#c98f98" /><path d="M50 330 L690 236 L694 256 L54 350Z" fill="#e2b3b6" /><path d="M150 540 q40 -20 90 -10 M560 300 q30 10 60 -4" fill="none" stroke="#5a4a70" strokeWidth="5" opacity="0.35" strokeLinecap="round" />
      <g transform="translate(724 372) rotate(80)">
        <g transform="translate(16 -12)" opacity="0.4"><path d="M-17 60 V400 H17 V60 Q18 0 0 -4 Q-17 0 -17 60Z" fill="#0d0819" /><path d="M-22 410 H22 V640 H-22Z" fill="#0d0819" /></g>
        {/* Blade: as wide as the marks it was drawn from. */}
        <path d={TIP} fill={STEEL.mid} /><path d={`M${-BLADE / 2} 58 H${BLADE / 2} V404 H${-BLADE / 2}Z`} fill={STEEL.mid} /><path d={`M${-BLADE / 2} 40 V404 h10 V30Z`} fill={STEEL.lit} /><path d="M9 26 V404 h8 V40Z" fill={STEEL.deep} opacity="0.7" />
        <path d="M-15 24 Q0 30 17 16" fill="none" stroke="#fff" strokeWidth="3" opacity="0.8" /><path d="M-3 90 V240 M4 130 V300" stroke="#fff" strokeWidth="1.6" opacity="0.6" />
        <path d="M-22 400 h44 v26 h-44Z" fill={GOLD.deep} /><path d="M-22 400 h16 v26 h-16Z" fill={GOLD.lit} /><path d="M-22 412 h44" stroke={GOLD.deep} strokeWidth="2.5" />
        <path d="M-20 426 H20 L26 600 Q26 626 0 626 Q-26 626 -26 600Z" fill="#1b1720" /><path d="M-14 434 L-18 600" stroke="#6d6478" strokeWidth="5" strokeLinecap="round" /><path d="M-23 560 H25 M-24 570 H25" stroke={GOLD.mid} strokeWidth="3" />
        <Flakes at="translate(0 394) scale(0.95)" />
      </g>
      <Glass id={id} x={196} y={156} r={128} from={[338, 440]}>
        <path d="M60 20 H340 V300 H60Z" fill="#a86f7a" /><g transform="translate(196 156) rotate(80) scale(3.4)"><path d="M-17 -60 H17 V6 H-17Z" fill={STEEL.mid} /><path d="M-17 -60 h9 V6 h-9Z" fill={STEEL.lit} /><path d="M9 -60 h8 V6 h-8Z" fill={STEEL.deep} opacity="0.7" /><path d="M-22 4 h44 v26 h-44Z" fill={GOLD.mid} /><path d="M-22 4 h13 v26 h-13Z" fill={GOLD.lit} /><path d="M-22 4 h44" stroke={GOLD.deep} strokeWidth="2" /><Flakes at="translate(1 -5)" big={2} /></g>
      </Glass>
      <Glass id={`${id}t`} x={604} y={132} r={104} from={[722, 374]}>
        <path d="M480 0 H740 V260 H480Z" fill="#a86f7a" /><g transform="translate(640 92) rotate(80) scale(2.6)"><path d={TIP} fill={STEEL.mid} stroke={STEEL.deep} strokeWidth="1.6" /><path d="M-17 60 V22 Q-15 12 -9 8 V60Z" fill={STEEL.lit} /><path d="M-15 24 Q0 30 17 16" fill="none" stroke="#fff" strokeWidth="2.4" /><path d="M-16 28 Q0 34 17 21" fill="none" stroke={STEEL.deep} strokeWidth="1.6" /></g>
      </Glass>
    </g>
  ),
};

export const tiedBundle: ExhibitArt = {
  paint: (id) => (
    <g>
      <path d="M0 0 H800 V600 H0Z" fill="#4a2c22" /><path d="M0 0 H800 V96 H0Z" fill={WOOD_DARK} /><path d="M0 88 H800 V102 H0Z" fill={WOOD_LIT} />
      {range(4).flatMap((r) => range(6).map((c) => <path key={`${r}${c}`} d={`M${c * 150 - 40 + (r % 2) * 75} ${102 + r * 126} l75 63 l-75 63 l-75 -63Z`} fill={(r + c) % 2 ? '#efe4cc' : '#7a3a34'} opacity="0.4" />))}
      <radialGradient id={`${id}lit`} cx="0.3" cy="0.3" r="0.9"><stop offset="0" stopColor="#ffcf8a" stopOpacity="0.25" /><stop offset="1" stopColor="#0d0819" stopOpacity="0.55" /></radialGradient><path d="M0 0 H800 V600 H0Z" fill={`url(#${id}lit)`} />
      <ellipse cx="330" cy="476" rx="282" ry="50" fill="#0d0819" opacity="0.5" />
      {/* Good damask, gathered up by its corners. */}
      <path d="M300 214 C190 236 76 320 74 414 C74 486 190 500 318 500 C450 500 566 486 562 408 C558 318 450 234 344 214Z" fill="#eae3d6" /><path d="M344 214 C450 234 558 318 562 408 C566 486 450 500 318 500 C420 470 470 330 344 214Z" fill="#b3a8b0" opacity="0.7" /><path d="M300 214 C190 236 76 320 74 414 C74 450 104 470 146 482 C110 400 180 280 300 214Z" fill="#fffaf0" opacity="0.7" />
      <path d="M306 220 C250 280 200 370 196 484 M316 222 C296 300 280 400 288 496 M328 222 C350 300 384 390 380 494 M338 220 C400 270 470 360 480 476 M296 222 C210 262 130 330 110 440" fill="none" stroke="#a99da4" strokeWidth="4" strokeLinecap="round" />
      <g fill="none" stroke="#fff" strokeWidth="2.4" opacity="0.7">{[[160, 390], [250, 440], [330, 380], [430, 440], [240, 330], [410, 330]].map(([x, y]) => <path key={`${x}${y}`} d={`M${x} ${y} q12 -16 24 0 q-12 16 -24 0 M${x! + 12} ${y! - 14} v28`} />)}</g>
      <path d="M296 208 L196 128 L222 112 L250 74 L304 140 L318 60 L352 78 L374 66 L352 146 L420 92 L436 122 L470 130 L350 210Z" fill="#f6f0e4" /><path d="M350 210 L470 130 L436 122 L420 92 L352 146 L336 208Z" fill="#c6bcc0" /><path d="M304 140 L316 206 M352 146 L334 206 M222 112 L304 200 M436 122 L346 202 M346 80 L326 200" fill="none" stroke="#a99da4" strokeWidth="3.5" />
      {/* The bow: both loops the same, both tails the same. */}
      <path d="M288 196 Q322 214 358 196 L360 222 Q322 240 286 222Z" fill={TAPE.mid} /><path d="M288 200 Q322 218 358 200" fill="none" stroke={TAPE.lit} strokeWidth="4" />
      {[1, -1].map((s) => <g key={s} transform={`translate(322 214) scale(${s} 1)`}><path d="M4 6 L56 96 L40 100 L64 108 L74 90 L16 0Z" fill={TAPE.mid} stroke={TAPE.deep} strokeWidth="2.5" strokeLinejoin="round" /><path d="M0 0 C30 -56 112 -62 116 -18 C118 24 44 30 0 0Z" fill={TAPE.mid} stroke={TAPE.deep} strokeWidth="2.5" /><path d="M20 -4 C44 -34 92 -40 96 -16 C96 6 50 12 20 -4Z" fill={TAPE.deep} /><path d="M10 -14 C40 -52 96 -54 108 -28" fill="none" stroke={TAPE.lit} strokeWidth="4" strokeLinecap="round" /></g>)}
      <path d="M308 200 h28 v28 h-28Z" fill={TAPE.lit} stroke={TAPE.deep} strokeWidth="2.5" />
      {/* What was in it, set out in a row. */}
      <g transform="translate(666 250)"><ellipse cx="4" cy="54" rx="84" ry="14" fill="#0d0819" opacity="0.45" /><path d="M-26 -14 h52 v9 h-52Z M-20 22 h40 v9 h-40Z M-5 -40 h10 v72 h-10Z" fill={GOLD.deep} /><path d="M-11 -34 h22 v13 h-22Z" fill={GOLD.mid} /><path d="M-7 -34 v13 M0 -34 v13 M7 -34 v13" stroke={GOLD.deep} strokeWidth="2" />
        {[-36, 36].map((x) => <g key={x} transform={`translate(${x} 0)`}><path d="M-17 -44 H17 L31 40 Q0 54 -31 40Z" fill="#f0e6d2" /><path d="M6 -44 H17 L31 40 Q22 46 10 47Z" fill="#a8987f" /><path d="M-8 -36 L-15 36" stroke="#fff" strokeWidth="5" /><path d="M-31 38 Q0 54 31 38 V50 Q0 66 -31 50Z" fill={GOLD.mid} /><path d="M-31 42 Q-20 48 -8 50" fill="none" stroke={GOLD.lit} strokeWidth="3" /><path d="M-19 -52 H19 V-38 Q0 -30 -19 -38Z" fill={GOLD.mid} /><ellipse cy="-52" rx="19" ry="7" fill={GOLD.lit} /><ellipse cy="-52" rx="12" ry="4" fill="#1b1720" /></g>)}</g>
      <g transform="translate(640 424)"><ellipse cx="4" cy="42" rx="52" ry="10" fill="#0d0819" opacity="0.45" /><path d="M-46 38 Q-26 20 -24 -14 Q-20 -40 0 -40 Q20 -40 24 -14 Q26 20 46 38 Q0 54 -46 38Z" fill={GOLD.mid} /><path d="M-30 30 Q-16 10 -14 -18" fill="none" stroke={GOLD.lit} strokeWidth="7" strokeLinecap="round" /><path d="M24 -14 Q26 20 46 38 L20 45 Q16 0 8 -38 Q20 -34 24 -14Z" fill={GOLD.deep} opacity="0.6" /><path d="M-6 -78 h12 l4 38 h-20Z" fill={WOOD_DARK} /><circle cy="-80" r="9" fill={WOOD} /></g>
      <g transform="translate(736 446)"><ellipse cx="3" cy="25" rx="24" ry="6" fill="#0d0819" opacity="0.45" /><path d="M-20 22 L-13 -14 Q0 -26 13 -14 L20 22 Q0 32 -20 22Z" fill={SILVER.mid} /><path d="M-14 20 L-8 -14" stroke={SILVER.lit} strokeWidth="5" /><g fill={SILVER.deep}>{range(9).map((i) => <circle key={i} cx={-7 + (i % 3) * 7} cy={-10 + Math.floor(i / 3) * 8} r="1.8" />)}</g></g>
      <g transform="translate(674 548) rotate(-6)"><path d="M-74 -14 h156 v34 h-156Z" fill="#0d0819" opacity="0.4" /><path d="M-78 -20 h156 q8 0 8 8 v18 q0 8 -8 8 h-156 q-8 0 -8 -8 v-18 q0 -8 8 -8Z" fill={SILVER.mid} /><path d="M-78 -16 h154" stroke={SILVER.lit} strokeWidth="5" strokeLinecap="round" /><path d="M20 -20 v34" stroke={SILVER.deep} strokeWidth="3" /><path d="M-56 0 q10 -10 20 0 t20 0 t20 0" fill="none" stroke={SILVER.deep} strokeWidth="2.4" /></g>
    </g>
  ),
};

export const cutPane: ExhibitArt = {
  paint: (id) => (
    <g>
      <linearGradient id={`${id}out`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8fa6b8" /><stop offset="0.6" stopColor="#b9c4c0" /><stop offset="1" stopColor="#7f8f86" /></linearGradient><path d="M0 0 H800 V600 H0Z" fill={`url(#${id}out)`} />
      {/* A dripping veranda and garden, through old glass. */}
      <path d="M0 380 H800 V600 H0Z" fill="#6f7f7c" /><path d="M20 390 q40 -190 120 -150 q60 -120 130 -10 q80 -20 90 150Z M560 390 q30 -150 110 -130 q70 -80 140 30 v110Z" fill="#587568" opacity="0.8" /><path d="M430 0 h34 V600 h-34Z" fill="#dcd6cb" opacity="0.7" /><path d="M0 430 H800 v14 H0Z M0 520 H800 v20 H0Z" fill="#dcd6cb" opacity="0.6" />
      <path d={range(40).map((i) => `M${(i * 97) % 800} ${(i * 61) % 560} l-5 26`).join(' ')} stroke="#fff" strokeWidth="2" opacity="0.4" />
      {/* The other panes want washing; one does not. */}
      <path d="M0 0 H560 V600 H0Z" fill="#c9bda4" opacity="0.32" /><path d="M172 142 H532 V482 H172Z" fill="#dff0f8" opacity="0.6" />
      <g fill="#8f8268" opacity="0.4"><path d="M0 60 q60 10 140 -40 v-20 h-140Z M0 482 h120 q-60 -50 -120 -60Z M172 600 v-60 q120 40 300 10 v50Z" /></g>
      <path d="M196 460 L330 160 h50 L246 460Z M410 460 L500 250 v60 L434 460Z" fill="#fff" opacity="0.28" />
      {/* Cut round, and put back round. */}
      <circle cx="352" cy="312" r="126" fill="#fff" opacity="0.12" /><circle cx="355" cy="316" r="126" fill="none" stroke="#5c5264" strokeWidth="15" opacity="0.4" /><circle cx="352" cy="312" r="126" fill="none" stroke="#a08c66" strokeWidth="16" /><circle cx="351" cy="310" r="126" fill="none" stroke="#efe1bd" strokeWidth="11" /><circle cx="352" cy="312" r="117" fill="none" stroke="#fff" strokeWidth="1.6" /><path d={range(20).map((i) => { const a = i * 0.314; return `M${(352 + Math.cos(a) * 121).toFixed(1)} ${(312 + Math.sin(a) * 121).toFixed(1)} L${(352 + Math.cos(a + 0.05) * 131).toFixed(1)} ${(312 + Math.sin(a + 0.05) * 131).toFixed(1)}`; }).join(' ')} stroke="#c4b083" strokeWidth="2.6" />
      {/* A thumb went along here a few hours ago. */}
      <g transform="translate(441 401) rotate(-45)"><ellipse rx="17" ry="12" fill="#e3d1a4" stroke="#a08c66" strokeWidth="2" /><path d="M-10 4 q10 -12 20 0 M-6 6 q6 -7 12 0 M-13 1 q13 -16 26 0" fill="none" stroke="#a08c66" strokeWidth="1.8" /></g>
      {/* The bars of the door, its stile, and the catch within easy reach. */}
      <path d="M136 0 h36 V600 h-36Z M0 106 H560 v36 H0Z M0 482 H560 v36 H0Z" fill="#efe9de" /><path d="M136 0 h7 V600 h-7Z M0 106 H560 v7 H0Z M0 482 H560 v7 H0Z" fill="#fff" /><path d="M165 142 h7 V482 h-7Z M172 135 H532 v7 H172Z M172 511 H532 v7 H172Z" fill="#a89e98" />
      <path d="M532 0 H660 V600 H532Z" fill="#e4ddd0" /><path d="M532 0 h9 V600 h-9Z" fill="#fff" /><path d="M648 0 h14 V600 h-14Z" fill="#8f8586" /><path d="M662 0 H800 V600 H662Z" fill="#cfc6b8" /><path d="M700 0 h8 V600 h-8Z" fill="#a89e98" />
      <path d="M574 226 h46 v170 h-46Z" fill="#0d0819" opacity="0.3" transform="translate(6 7)" /><path d="M574 226 h46 v170 h-46Z" fill={GOLD.mid} stroke={GOLD.deep} strokeWidth="3" /><path d="M580 232 v158" stroke={GOLD.lit} strokeWidth="5" /><circle cx="597" cy="364" r="7" fill="#15101a" /><path d="M594 366 h6 l2 14 h-10Z" fill="#15101a" /><circle cx="597" cy="282" r="17" fill={GOLD.deep} /><path d="M597 282 H500" stroke="#0d0819" strokeWidth="18" strokeLinecap="round" opacity="0.3" transform="translate(4 9)" /><path d="M597 282 H500" stroke={GOLD.mid} strokeWidth="18" strokeLinecap="round" /><path d="M594 277 H502" stroke={GOLD.lit} strokeWidth="5" strokeLinecap="round" />
      <path d="M0 0 H800 V600 H0Z" fill={LAMP} opacity="0.06" />
    </g>
  ),
};

export const officeWindow: ExhibitArt = {
  paint: (id, { lines = [] }) => (
    <g>
      <path d="M0 0 H800 V600 H0Z" fill="#cbbfa8" /><path d="M560 0 H800 V600 H560Z" fill="#a3978c" opacity="0.6" />
      <linearGradient id={`${id}sky`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8fa6b8" /><stop offset="1" stopColor="#d3dcd8" /></linearGradient>
      <path d="M150 34 H590 V500 H150Z" fill="#8c8480" /><path d="M178 60 H562 V474 H178Z" fill={`url(#${id}sky)`} /><path d="M178 474 V360 q50 -60 110 -20 q60 -70 130 0 q70 -50 144 10 V474Z" fill="#5f7a70" />
      <path d={range(7).map((i) => `M${206 + i * 55} 60 V474`).join(' ')} stroke={IRON.deep} strokeWidth="11" /><path d={range(7).map((i) => `M${203 + i * 55} 60 V474`).join(' ')} stroke={IRON.lit} strokeWidth="2.6" /><path d="M178 268 H562" stroke={IRON.mid} strokeWidth="9" />
      {/* The frame: thick, glossy, and white. */}
      <path d="M130 14 H610 V500 H130Z M178 60 V474 H562 V60Z" fillRule="evenodd" fill="#f5f2ea" /><path d="M130 14 H610 V24 H130Z M130 14 h9 V500 h-9Z M178 474 H562 v6 H178Z" fill="#fff" /><path d="M600 14 h10 V500 h-10Z M178 60 H562 v8 H178Z M178 60 h8 V474 h-8Z" fill="#b9b1ae" />
      {/* One leaf swung wide on two bright hinges. */}
      <path d="M562 60 L744 6 V572 L562 474Z" fill="#0d0819" opacity="0.25" transform="translate(10 10)" /><path d="M562 60 L744 6 V572 L562 474Z M592 92 V452 L714 512 V56Z" fillRule="evenodd" fill="#ece7dd" /><path d="M592 92 V452 L714 512 V56Z" fill="#dff0f8" opacity="0.45" /><path d="M590 268 L716 286" stroke="#ece7dd" strokeWidth="16" /><path d="M744 6 V572" stroke="#fff" strokeWidth="5" /><path d="M606 420 L700 110 v70 L622 430Z" fill="#fff" opacity="0.4" />
      {[122, 402].map((y) => <g key={y}><path d={`M534 ${y} h54 v46 h-54Z`} fill={GOLD.deep} /><path d={`M537 ${y + 3} h48 v40 h-48Z`} fill={GOLD.mid} /><path d={`M555 ${y - 5} h14 v56 h-14Z`} fill={GOLD.lit} stroke={GOLD.deep} strokeWidth="2" /><g fill={GOLD.deep}><circle cx="545" cy={y + 13} r="3.4" /><circle cx="545" cy={y + 33} r="3.4" /><circle cx="579" cy={y + 13} r="3.4" /><circle cx="579" cy={y + 33} r="3.4" /></g></g>)}
      <path d="M560 450 q6 12 0 20" stroke="#9a7a3a" strokeWidth="3" fill="none" opacity="0.6" />
      <path d="M96 500 H650 V534 H96Z" fill="#fbf9f3" /><path d="M96 526 H650 V540 H96Z" fill="#a89e98" /><path d="M110 540 H640 V556 H110Z" fill="#0d0819" opacity="0.2" />
      {lines.length > 0 && <g><path d="M152 408 H480 V500 H152Z" fill="#0d0819" opacity="0.3" transform="translate(5 6)" /><path d="M152 408 H480 V500 H152Z" fill="#fbf2d8" /><path d="M158 414 H474 V494 H158Z" fill="none" stroke="#b5342b" strokeWidth="2.5" /><circle cx="166" cy="422" r="4.5" fill={GOLD.mid} /><circle cx="466" cy="422" r="4.5" fill={GOLD.mid} /></g>}
    </g>
  ),
  write: ({ lines = [] }) => (lines.length ? [{ text: lines, x: 168, y: 418, w: 296, h: 76, size: 30, min: 22, lead: 1.12, gap: 0.1, turn: 0, font: 'type', fill: INK, bold: true, align: 'middle' }] : []),
};

/** How the port stands in the decanter, and the last mark on its label: about an inch apart at this size. */
const PORT = { mark: 402, level: 462 };

export const portDecanter: ExhibitArt = {
  paint: (id) => {
    const bowl = 'M330 168 V196 C206 214 140 300 146 402 C152 484 214 534 300 540 H420 C506 534 568 484 574 402 C580 300 514 214 390 196 V168Z';
    return (
      <g>
        <path d="M0 0 H800 V600 H0Z" fill="#5a6350" /><path d={range(14).map((i) => `M${30 + i * 60} 0 V600`).join(' ')} stroke="#677159" strokeWidth="9" opacity="0.6" />
        <radialGradient id={`${id}lamp`} cx="0.2" cy="0.15" r="1"><stop offset="0" stopColor="#ffcf8a" stopOpacity="0.35" /><stop offset="1" stopColor="#0d0819" stopOpacity="0.6" /></radialGradient><path d="M0 0 H800 V600 H0Z" fill={`url(#${id}lamp)`} />
        <path d="M0 500 H800 V600 H0Z" fill={WOOD} /><path d="M0 494 H800 V506 H0Z" fill={WOOD_LIT} />
        {/* A silver tray, the decanter, and one glass. */}
        <ellipse cx="418" cy="564" rx="372" ry="34" fill="#0d0819" opacity="0.4" /><ellipse cx="410" cy="552" rx="366" ry="36" fill={SILVER.deep} /><ellipse cx="410" cy="546" rx="366" ry="34" fill={SILVER.mid} /><ellipse cx="410" cy="543" rx="338" ry="27" fill={SILVER.lit} opacity="0.75" /><ellipse cx="366" cy="542" rx="150" ry="16" fill="#5c1526" opacity="0.45" />
        <path d={bowl} fill="#dcebec" opacity="0.42" />
        <clipPath id={`${id}bowl`}><path d="M330 168 V200 C216 220 154 304 158 402 C164 476 222 522 302 528 H418 C498 522 556 476 562 402 C566 304 504 220 390 200 V168Z" /></clipPath>
        <g clipPath={`url(#${id}bowl)`}><path d={`M140 ${PORT.level} H580 V540 H140Z`} fill="#6b1a2e" /><path d={`M440 ${PORT.level} H580 V540 H400Z`} fill="#3f0d1c" opacity="0.6" /><ellipse cx="360" cy={PORT.level} rx="206" ry="11" fill="#a33a50" /><path d={`M166 ${PORT.level} q60 12 130 12`} fill="none" stroke="#e58a98" strokeWidth="3" /></g>
        <path d={bowl} fill="none" stroke="#f3fafa" strokeWidth="6" /><path d="M186 330 Q206 256 272 226" fill="none" stroke="#fff" strokeWidth="13" strokeLinecap="round" opacity="0.8" /><path d="M538 330 Q548 420 506 474" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity="0.4" />
        <path d="M316 160 h88 v14 h-88Z M322 180 h76 v12 h-76Z" fill="#eef6f6" stroke="#a9bcc0" strokeWidth="2" /><path d="M338 160 L322 104 Q360 22 398 104 L382 160Z" fill="#dcebec" opacity="0.85" stroke="#f8fcfc" strokeWidth="5" /><path d="M360 62 L340 106 L360 156 L380 106Z" fill="none" stroke="#a9bcc0" strokeWidth="3" /><path d="M334 104 Q344 72 356 62" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
        {/* The label: dated marks down one side, much-corrected ones down the other. */}
        <path d="M218 240 H502 V492 H218Z" fill="#0d0819" opacity="0.25" transform="translate(4 6)" /><path d="M218 240 H502 V492 H218Z" fill="#efe8d2" /><path d="M226 248 H494 V484 H226Z" fill="none" stroke="#8a7d5e" strokeWidth="2" />
        <g fill="none" stroke="#4c5058" strokeLinecap="round">
          {[270, 294, 318, 344].map((y, i) => <g key={y}><path d={`M234 ${y} h42`} strokeWidth="4" /><path d={`M286 ${y + 1} q4 -9 8 0 t8 0 t8 0 t8 ${i % 2 ? -3 : 0} h${8 + i * 3}`} strokeWidth="2.2" opacity="0.75" /></g>)}
          <path d={`M234 ${PORT.mark} H424`} strokeWidth="4.5" />
        </g>
        {[276, 312, 352, 392, 428].map((y, i) => <g key={y}><ellipse cx="462" cy={y} rx="25" ry="12" fill="#b9b3a4" opacity="0.6" transform={`rotate(-8 462 ${y})`} /><path d={`M446 ${y - 4} h28`} stroke="#8f8b84" strokeWidth="3" opacity="0.6" /><path d={`M444 ${y + 6 + (i % 2) * 2} h36`} stroke="#4c5058" strokeWidth="4" strokeLinecap="round" /></g>)}
        <g transform="translate(668 372)"><path d="M-46 0 H46 Q50 88 10 104 V160 H-10 V104 Q-50 88 -46 0Z" fill="#dcebec" opacity="0.5" stroke="#f3fafa" strokeWidth="4" /><path d="M-41 66 Q-32 96 0 98 Q32 96 41 66Z" fill="#6b1a2e" /><ellipse cy="0" rx="46" ry="9" fill="none" stroke="#f8fcfc" strokeWidth="4" /><ellipse cy="164" rx="44" ry="10" fill="#dcebec" opacity="0.8" stroke="#f8fcfc" strokeWidth="3" /><path d="M-34 14 Q-36 54 -26 74" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" /></g>
      </g>
    );
  },
  write: ({ lines = [] }) => (lines.length ? [{ text: lines, x: 236, y: PORT.mark - 40, w: 200, h: 40, size: 29, min: 17, font: 'hand', fill: '#3d4048', bold: true }] : []),
};
