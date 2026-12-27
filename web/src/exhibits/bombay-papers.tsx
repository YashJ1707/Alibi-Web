// Papers, books and one photograph from the house on the hill, 1936.
import { useId } from 'react';
import { FullBody } from '../art/Portrait.tsx';
import { BRASS, WOOD, WOOD_DARK, WOOD_LIT, range } from '../scene/bits.tsx';
import type { ExhibitArt } from './art.ts';
import { IRON, SILVER, STEEL } from './bombay.ts';
import { SHADE, Table, Under } from './cloth.tsx';
import type { Block } from './words.ts';

const INK = '#2a2118';
const BLUE = '#2b3a78';
const TYPED = '#29283a';

const inner = (line: string) => /["“](.+)["”]/.exec(line)?.[1] ?? line;

export const typedList: ExhibitArt = {
  paint: (id) => (
    <g>
      <Table id={id} />
      {/* Two carbons, then the top copy, square to each other. */}
      <Under d="M116 10 H732 V640 H116Z" />
      <path d="M124 26 H734 V640 H124Z" fill="#c9d0e6" /><path d="M110 18 H720 V640 H110Z" fill="#23263c" /><path d="M96 16 H708 V640 H96Z" fill="#d9deee" /><path d="M82 8 H694 V640 H82Z" fill="#23263c" />
      <path d="M68 6 H680 V640 H68Z" fill="#fbf7ec" /><path d="M68 6 H680 V12 H68Z" fill="#fff" /><path d="M124 6 V600" stroke="#c98f98" strokeWidth="2" opacity="0.6" />
      <path d="M190 84 H610 M190 90 H610" stroke={TYPED} strokeWidth="2.4" />
      <path d="M50 118 h50 q14 0 14 -13 q0 -13 -14 -13 H40 q-8 0 -8 7 q0 8 8 8 h48" fill="none" stroke={STEEL.mid} strokeWidth="5" />
      <g transform="translate(690 566)"><ellipse rx="60" ry="17" cx="4" cy="24" fill="#0d0819" opacity="0.4" /><path d="M-52 -6 h104 l6 26 q-58 18 -116 0Z" fill={WOOD_DARK} /><path d="M-52 -6 q52 -14 104 0 q-52 14 -104 0Z" fill={WOOD_LIT} /><path d="M-9 -38 h18 v30 h-18Z" fill={WOOD} /><circle cy="-44" r="15" fill={WOOD_LIT} /></g>
    </g>
  ),
  write: ({ title, lines = [] }) => {
    const last = lines.length > 1 ? lines.at(-1)! : undefined;
    return [
      ...(title ? [{ text: [title], x: 140, y: 42, w: 520, h: 40, size: 31, min: 22, font: 'type', fill: TYPED, bold: true, align: 'middle' } satisfies Block] : []),
      ...(lines.length ? [{ text: last ? lines.slice(0, -1) : lines, x: 142, y: 112, w: 526, h: 338, size: 28, min: 23, lead: 1.14, gap: 0.42, font: 'type', fill: TYPED, bold: true } satisfies Block] : []),
      ...(last ? [{ text: [last], x: 142, y: 488, w: 440, h: 84, size: 27, min: 22, lead: 1.16, font: 'type', fill: TYPED, bold: true } satisfies Block] : []),
    ];
  },
};

export const postedLetter: ExhibitArt = {
  paint: (id) => (
    <g>
      <Table id={id} />
      {/* The back of its envelope, flap up: one old line of gum, and one shinier, neater one. */}
      <g transform="translate(486 40) rotate(9)">
        <path d="M0 110 H300 V330 H0Z" fill="#0d0819" opacity="0.4" transform="translate(9 11)" /><path d="M0 110 L112 -30 Q150 -46 188 -30 L300 110Z" fill="#d5c49c" /><path d="M0 110 H300 V330 H0Z" fill="#c4b189" /><path d="M0 110 L150 232 L300 110" fill="#8f7d5c" /><path d="M0 330 L118 206 M300 330 L182 206 M0 110 L150 232 L300 110" fill="none" stroke="#efe2bd" strokeWidth="3" />
        <path d="M18 100 L118 -20 Q150 -34 182 -20 L282 100" fill="none" stroke="#a88f55" strokeWidth="13" strokeDasharray="24 5 36 9 14 4" opacity="0.75" /><path d="M42 98 L126 0 Q150 -10 174 0 L258 98" fill="none" stroke="#fffbe6" strokeWidth="8" /><path d="M42 102 L126 4 Q150 -6 174 4 L258 102" fill="none" stroke="#b9a468" strokeWidth="2" />
      </g>
      <Under d="M42 22 H566 V584 H42Z" /><path d="M42 22 H566 V584 H42Z" fill="#f6f0df" /><path d="M42 210 H566 M42 398 H566" stroke="#d6caac" strokeWidth="2.5" /><path d="M42 212 H566" stroke="#fff" strokeWidth="1.5" />
      <path d="M74 118 H534 M74 124 H534" stroke="#40516e" strokeWidth="2.2" />
      <path transform="translate(24 20)" d="M356 548 q14 -36 26 -30 q8 8 -8 30 q22 -28 28 -16 q0 14 12 8 q12 -16 18 -8 q4 12 16 2 q16 -14 24 -2 q20 6 48 -12" fill="none" stroke={BLUE} strokeWidth="4" strokeLinecap="round" />
    </g>
  ),
  write: ({ title, lines = [] }) => [
    ...(title ? [{ text: [title], x: 70, y: 42, w: 470, h: 70, size: 34, min: 24, lead: 1.04, font: 'serif', fill: '#2f3f5a', bold: true, align: 'middle' } satisfies Block] : []),
    ...(lines.length ? [{ text: lines, x: 74, y: 140, w: 466, h: 356, size: 29, min: 23, lead: 1.15, gap: 0.45, font: 'type', fill: TYPED, bold: true } satisfies Block] : []),
  ],
};

/** Lines shared between two facing pages, about evenly. */
function facing(lines: string[]): [string[], string[]] {
  const total = lines.reduce((n, l) => n + l.length + 12, 0);
  let sum = 0;
  let cut = 0;
  while (cut < lines.length && sum + (lines[cut]!.length + 12) / 2 < total / 2) sum += lines[cut++]!.length + 12;
  return [lines.slice(0, cut), lines.slice(cut)];
}

export const beatBook: ExhibitArt = {
  paint: () => (
    <g>
      <path d="M0 0 H800 V600 H0Z" fill={WOOD} /><path d="M0 150 H800 M0 330 H800 M0 520 H800" stroke={WOOD_DARK} strokeWidth="5" /><path d="M20 90 q300 26 760 -10 M40 570 q260 -16 700 6" fill="none" stroke={WOOD_LIT} strokeWidth="4" opacity="0.4" />
      <Under d="M22 30 H778 V566 H22Z" /><path d="M22 30 H778 V566 H22Z" fill="#1e2236" /><path d="M22 30 H778 V38 H22Z" fill="#4a5070" />
      <path d="M36 42 H764 V554 H36Z" fill="#c9b588" /><path d="M40 38 Q220 30 400 50 V552 Q220 536 40 546Z" fill="#efe4c6" /><path d="M400 50 Q580 30 760 38 V546 Q580 536 400 552Z" fill="#f5ecd3" /><path d="M356 44 L400 50 V552 L356 546Z" fill={SHADE} opacity="0.13" /><path d="M400 50 V552" stroke="#7a6846" strokeWidth="3" />
      <path d={range(14).map((i) => `M54 ${108 + i * 32} H384 M416 ${108 + i * 32} H748`).join(' ')} stroke="#9bb0bd" strokeWidth="1.5" opacity="0.65" /><path d="M54 76 H384" stroke="#b5392c" strokeWidth="2.5" opacity="0.6" />
      {/* Rain got in at one corner; a cup stood on the other. */}
      <path d="M760 38 V130 Q720 126 708 90 Q700 56 726 38Z" fill="#b9a67a" opacity="0.4" /><circle cx="96" cy="500" r="44" fill="none" stroke="#8a5a2c" strokeWidth="6" opacity="0.3" />
      <path d="M388 20 q12 -14 24 0 V600 h-24Z" fill="#8c2f2a" opacity="0.9" />
      <g transform="translate(560 578) rotate(-4)"><path d="M-130 -4 H120 V12 H-130Z" fill="#0d0819" opacity="0.4" transform="translate(5 8)" /><path d="M-130 -7 H110 V9 H-130Z" fill="#3c3a7c" /><path d="M-130 -7 H110 v5 H-130Z" fill="#7a78c4" /><path d="M110 -7 L140 1 L110 9Z" fill="#e8c79a" /><path d="M130 -2 L142 1 L130 4Z" fill="#46267a" /></g>
    </g>
  ),
  write: ({ title, lines = [] }) => {
    const [left, right] = facing(lines);
    const look = { size: 34, min: 22, lead: 1.13, gap: 0.45, font: 'hand', fill: '#40307c', bold: true } as const;
    return [
      ...(title ? [{ text: [title], x: 54, y: 46, w: 330, h: 34, size: 27, min: 20, font: 'serif', fill: '#7c231b', bold: true } satisfies Block] : []),
      ...(left.length ? [{ text: left, x: 56, y: 86, w: 322, h: 446, ...look } satisfies Block] : []),
      ...(right.length ? [{ text: right, x: 424, y: 60, w: 316, h: 472, ...look } satisfies Block] : []),
    ];
  },
};

/** The musical box as it stood: low, silver, engraved all over. */
function SnuffBox() {
  return (
    <g>
      <ellipse cx="4" cy="4" rx="66" ry="7" fill="#0d0819" opacity="0.45" /><path d="M-58 0 V-32 H58 V0 Q0 8 -58 0Z" fill={SILVER.mid} /><path d="M20 -32 H58 V0 L20 4Z" fill={SILVER.deep} opacity="0.55" /><path d="M-62 -32 Q-54 -54 0 -56 Q54 -54 62 -32Z" fill={SILVER.lit} /><path d="M-62 -32 H62" stroke={SILVER.deep} strokeWidth="4" /><path d="M-46 -12 q8 -12 16 0 t16 0 t16 0 t16 0 t16 0 M-30 -42 q30 -12 60 0" fill="none" stroke={SILVER.deep} strokeWidth="2.4" /><path d="M-8 -36 h16 v12 h-16Z" fill={SILVER.lit} stroke={SILVER.deep} strokeWidth="2" /><path d="M-50 -26 V-6" stroke="#fff" strokeWidth="5" opacity="0.8" /><path d="M-52 0 v6 M52 0 v6" stroke={SILVER.deep} strokeWidth="8" />
    </g>
  );
}

function AtHome() {
  const id = useId();
  return (
    <g>
      <filter id={`${id}sepia`} colorInterpolationFilters="sRGB"><feColorMatrix values="0.36 0.62 0.14 0 0.05 0.31 0.55 0.12 0 0.02 0.24 0.43 0.1 0 0 0 0 0 1 0" /></filter>
      <clipPath id={`${id}view`}><path d="M112 72 H688 V472 H112Z" /></clipPath>
      <g clipPath={`url(#${id}view)`}><g filter={`url(#${id}sepia)`}>
        <path d="M100 60 H700 V480 H100Z" fill="#7a7488" /><path d={range(11).map((i) => `M${120 + i * 58} 60 V480`).join(' ')} stroke="#6a6478" strokeWidth="12" />
        {/* The chimney breast, a mirror, and the mantelpiece with its row. */}
        <path d="M346 60 H700 V300 H346Z" fill="#8f889c" /><path d="M430 74 H648 V212 H430Z" fill={BRASS} /><path d="M442 86 H636 V200 H442Z" fill="#c9d0da" /><path d="M460 196 L560 88 h36 L500 196Z" fill="#fff" opacity="0.5" />
        <path d="M352 296 H700 V324 H352Z" fill="#f0eadd" /><path d="M352 318 H700 V328 H352Z" fill="#8a8290" /><path d="M378 328 H700 V480 H378Z" fill="#d2cabd" /><path d="M448 360 H640 V480 H448Z" fill="#241d26" /><path d="M440 352 H648 V480 H636 V364 H452 V480 H440Z" fill="#8a8290" />
        <g transform="translate(540 292) scale(0.98)"><SnuffBox /></g>
        {[[424, 0.9], [656, 1]].map(([x, s]) => <g key={x} transform={`translate(${x} 296) scale(${s})`}><path d="M-27 0 V-70 H27 V0Z" fill={SILVER.mid} stroke={SILVER.deep} strokeWidth="3" /><path d="M-19 -9 V-61 H19 V-9Z" fill="#5c5668" /><path d="M-14 -9 q2 -20 14 -20 q12 0 14 20Z" fill="#e6dfd2" /><circle cy="-40" r="9" fill="#e6dfd2" /></g>)}
        {/* The owner, with one hand near his treasure. */}
        <g transform="translate(118 60) scale(1.02)"><FullBody look="edulji" mood="calm" /></g>
        <path d="M100 440 H700 V480 H100Z" fill="#1c1628" opacity="0.35" />
      </g></g>
    </g>
  );
}

export const mantelPhoto: ExhibitArt = {
  paint: (id) => (
    <g>
      <Table id={id} />
      {/* A plated frame, worn through at the corners. */}
      <Under d="M56 18 H744 V580 H56Z" /><path d="M56 18 H744 V580 H56Z" fill={SILVER.mid} /><path d="M56 18 H744 L716 46 H84 V552 L56 580Z" fill={SILVER.lit} /><path d="M744 18 V580 H56 L84 552 H716 V46Z" fill={SILVER.deep} opacity="0.55" />
      <path d="M68 30 H732 V568 H68Z" fill="none" stroke={SILVER.deep} strokeWidth="4" strokeDasharray="3 9" strokeLinecap="round" /><path d="M56 18 h34 l-34 34Z M744 580 h-34 l34 -34Z" fill="#b98a4a" opacity="0.7" />
      <path d="M92 54 H708 V546 H92Z" fill="#efe3c8" /><path d="M92 54 H708 V60 H92Z" fill="#0d0819" opacity="0.3" />
      <AtHome /><path d="M112 72 H688 V472 H112Z" fill="none" stroke="#6b543a" strokeWidth="2" />
      <path d="M96 540 L300 58 h70 L166 540Z M430 540 L640 58 h22 L452 540Z" fill="#fff" opacity="0.07" />
    </g>
  ),
  write: ({ lines = [] }) => (lines.length ? [{ text: lines, x: 124, y: 482, w: 552, h: 58, size: 36, min: 22, font: 'hand', fill: '#5a3f28', bold: true, align: 'middle' }] : []),
};

export const pawnReceipt: ExhibitArt = {
  paint: (id, { lines = [] }) => (
    <g>
      <Table id={id} />
      <Under d="M48 20 H514 V582 H48Z" /><path d="M48 20 H514 V582 H48Z" fill="#ecdcb4" /><path d={range(24).map((i) => `M${52 + i * 20} 582 l10 -9 l10 9Z`).join(' ')} fill="#443a5a" /><path d="M62 34 H500 V566 H62Z" fill="none" stroke="#7c3a2a" strokeWidth="3" />
      {/* Three brass balls: the sign over the shop. */}
      <g transform="translate(112 88)"><path d="M-30 -30 H30 M0 -38 V-6 M-24 -30 V-14 M24 -30 V-14" stroke="#7c3a2a" strokeWidth="4" fill="none" />{[[-24, 0], [24, 0], [0, 22]].map(([x, y]) => <g key={x}><circle cx={x} cy={y} r="14" fill="#c08a2e" stroke="#7c3a2a" strokeWidth="2.5" /><circle cx={x! - 4} cy={y! - 4} r="4" fill="#ffe9a0" /></g>)}</g>
      <path d="M62 142 H500 M62 148 H500" stroke="#7c3a2a" strokeWidth="2.5" /><path d={range(8).map((i) => `M84 ${204 + i * 38} H480`).join(' ')} stroke="#b99f6c" strokeWidth="1.6" strokeDasharray="3 5" />
      <g transform="translate(148 512) rotate(-12)" fill="none" stroke="#5d3f8c" opacity="0.6"><ellipse rx="66" ry="36" strokeWidth="4" /><ellipse rx="52" ry="25" strokeWidth="2" /><path d="M-34 -6 h68 M-26 8 h52" strokeWidth="7" strokeDasharray="10 3 6 3" /></g><path d="M330 534 q10 -30 22 -24 q8 8 -8 24 q20 -22 28 -12 q4 12 16 2 q14 -12 26 2 q20 4 40 -10" fill="none" stroke={INK} strokeWidth="3.6" strokeLinecap="round" />
      {lines.some((l) => /["“].+["”]/.test(l)) && (
        <g transform="rotate(5 620 330)"><path d="M462 176 H764 V460 H462Z" fill="#0d0819" opacity="0.4" transform="translate(9 11)" /><path d="M462 176 H764 V460 H462Z" fill="#f8f1e0" /><path d="M462 176 H764 V182 H462Z" fill="#fff" /><path d="M764 460 l-40 0 l40 -34Z" fill="#cbbd9a" /><path d="M478 222 L548 196" stroke={STEEL.deep} strokeWidth="5" strokeLinecap="round" /><path d="M478 220 L498 212 M526 203 L548 194" stroke={STEEL.lit} strokeWidth="3" strokeLinecap="round" /><circle cx="550" cy="194" r="9" fill="#b5342b" /><circle cx="547" cy="191" r="3" fill="#f2a59a" /></g>
      )}
    </g>
  ),
  write: ({ title, lines = [] }) => {
    const note = lines.find((l) => /["“].+["”]/.test(l));
    const slip = lines.filter((l) => l !== note);
    return [
      ...(title ? [{ text: [title], x: 166, y: 52, w: 324, h: 84, size: 33, min: 24, lead: 1.08, font: 'serif', fill: '#6b2a1c', bold: true, align: 'middle' } satisfies Block] : []),
      ...(slip.length ? [{ text: slip, x: 84, y: 162, w: note ? 366 : 400, h: 306, size: 33, min: 23, lead: 1.14, gap: 0.5, font: 'hand', fill: BLUE, bold: true } satisfies Block] : []),
      ...(note ? [{ text: [inner(note)], from: [note], x: 498, y: 208, w: 252, h: 222, size: 37, min: 23, lead: 1.16, turn: 5, font: 'hand', fill: INK, bold: true } satisfies Block] : []),
    ];
  },
};

export const exerciseBook: ExhibitArt = {
  paint: () => (
    <g>
      <path d="M0 0 H800 V600 H0Z" fill="#6d3440" /><g fill="none" stroke="#8d4a55" strokeWidth="4" opacity="0.6">{range(5).flatMap((r) => range(6).map((c) => <path key={`${r}${c}`} d={`M${c * 150 + (r % 2) * 75} ${r * 140 + 20} q30 34 0 68 q-30 -34 0 -68 M${c * 150 + (r % 2) * 75} ${r * 140 + 88} v20`} />))}</g>
      {/* A marbled cover folded back behind the page. */}
      <Under d="M34 24 H620 V584 H34Z" /><path d="M34 24 H620 V584 H34Z" fill="#35446a" /><path d={range(14).map((i) => `M34 ${46 + i * 40} q10 -14 20 0 t20 0`).join(' ')} fill="none" stroke="#a9b4d6" strokeWidth="3" />
      <path d="M58 18 H612 V576 H58Z" fill="#d9ccab" /><path d="M54 14 H606 V572 H54Z" fill="#f7f0dc" /><path d={range(12).map((i) => `M54 ${130 + i * 38} H606`).join(' ')} stroke="#a9bccb" strokeWidth="1.8" /><path d="M112 14 V572" stroke="#c4574a" strokeWidth="2" opacity="0.55" /><path d="M54 92 H606" stroke="#c4574a" strokeWidth="2" opacity="0.55" />
      <g fill="none" stroke={STEEL.mid} strokeWidth="4"><path d="M56 170 v36 M56 390 v36" /></g>
      {/* The earphones: a steel band, two black cups, a plaited cord. */}
      <g fill="none" strokeLinecap="round"><path d="M630 400 C610 210 760 190 752 372" stroke="#0d0819" strokeWidth="18" opacity="0.4" transform="translate(9 11)" /><path d="M630 400 C610 210 760 190 752 372" stroke={STEEL.deep} strokeWidth="15" /><path d="M630 400 C610 210 760 190 752 372" stroke={STEEL.lit} strokeWidth="5" />
        <path d="M640 462 q20 60 -10 90 q-20 24 20 60 M752 434 q30 60 -20 100 q-50 30 -60 80" stroke="#1b1720" strokeWidth="8" /><path d="M640 462 q20 60 -10 90 q-20 24 20 60 M752 434 q30 60 -20 100 q-50 30 -60 80" stroke="#8a6a3c" strokeWidth="3.4" strokeDasharray="5 6" /></g>
      {[[634, 420], [752, 392]].map(([x, y]) => <g key={x} transform={`translate(${x} ${y})`}><circle cx="7" cy="9" r="46" fill="#0d0819" opacity="0.4" /><circle r="45" fill={IRON.deep} /><circle r="45" fill="none" stroke={IRON.lit} strokeWidth="3" /><circle r="31" fill="#4a3a34" /><circle r="31" fill="none" stroke="#7a6454" strokeWidth="3" /><g fill="#120d14">{[[0, 0], [11, 0], [-11, 0], [6, 10], [-6, 10], [6, -10], [-6, -10]].map(([a, b]) => <circle key={`${a}${b}`} cx={a} cy={b} r="3.2" />)}</g><path d="M-36 -18 A40 40 0 0 1 -10 -38" fill="none" stroke="#fff" strokeWidth="4" opacity="0.5" strokeLinecap="round" /></g>)}
    </g>
  ),
  write: ({ title, lines = [] }) => [
    ...(title ? [{ text: [title], x: 124, y: 34, w: 470, h: 50, size: 34, min: 22, font: 'hand', fill: '#7c231b', bold: true } satisfies Block] : []),
    ...(lines.length ? [{ text: lines, x: 126, y: 104, w: 452, h: 454, size: 40, min: 25, lead: 1.13, gap: 0.55, font: 'hand', fill: '#3c2f6a', bold: true } satisfies Block] : []),
  ],
};

export const weekList: ExhibitArt = {
  paint: (id) => (
    <g>
      <linearGradient id={`${id}top`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={WOOD_LIT} /><stop offset="1" stopColor={WOOD_DARK} /></linearGradient><path d="M0 0 H800 V600 H0Z" fill={`url(#${id}top)`} />
      <path d={range(9).map((i) => `M0 ${40 + i * 66} q200 ${i % 2 ? 18 : -14} 400 0 t400 0`).join(' ')} fill="none" stroke={WOOD_DARK} strokeWidth="3" opacity="0.45" />
      <g transform="rotate(-2 400 300)">
        <Under d="M96 18 H700 V586 H96Z" /><path d="M96 18 H700 V586 H96Z" fill="#efe8d2" /><path d="M96 18 H700 V23 H96Z" fill="#fffaf0" /><path d="M96 302 H700" stroke="#cfc19c" strokeWidth="3" /><path d="M96 305 H700" stroke="#fffaf0" strokeWidth="2" /><path d="M700 586 l-44 0 l44 -40Z" fill="#c9bb95" />
        {/* One more thing, struck out hard. */}
        <path d="M136 504 q8 -24 14 0 t14 0 t12 -2 t14 2 m16 0 q8 -34 14 0 t14 0 t14 0 m18 0 q6 -20 14 0 t14 -2 t14 2 t12 0" fill="none" stroke="#6a6158" strokeWidth="3.4" strokeLinecap="round" /><path d="M126 500 L338 488 M130 510 L334 496 M136 492 L326 506" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" />
      </g>
      {/* His spectacles, folded. */}
      <g fill="none" stroke="#0d0819" strokeWidth="11" opacity="0.35" transform="translate(8 11)"><circle cx="530" cy="520" r="50" /><circle cx="664" cy="508" r="50" /></g>
      <path d="M484 506 Q490 452 548 454 L702 450 M714 496 Q712 464 672 464 L504 474" stroke="#2a2126" strokeWidth="8" fill="none" strokeLinecap="round" /><g fill="#e2efec" fillOpacity="0.4" stroke="#2a2126" strokeWidth="9"><circle cx="530" cy="520" r="48" /><circle cx="664" cy="508" r="48" /></g><path d="M578 512 q18 -20 38 -4" stroke="#2a2126" strokeWidth="9" fill="none" /><path d="M504 504 q10 -20 28 -20 M638 492 q10 -20 28 -20" stroke="#fff" strokeWidth="7" fill="none" strokeLinecap="round" />
    </g>
  ),
  write: ({ title, lines = [] }) => [
    ...(title ? [{ text: [title], x: 124, y: 52, w: 540, h: 50, size: 40, min: 26, turn: -2, font: 'hand', fill: INK, bold: true } satisfies Block] : []),
    ...(lines.length ? [{ text: lines, x: 128, y: 122, w: 536, h: 330, size: 38, min: 26, lead: 1.14, gap: 0.45, turn: -2, font: 'hand', fill: INK, bold: true } satisfies Block] : []),
  ],
};

const RED = '#b3261f';

/** A request on an office form: the asking in copperplate, the answer in red ink, and a row for later. */
export const officeChit: ExhibitArt = {
  paint: (id) => (
    <g>
      <Table id={id} />
      {/* The buff folder it is filed in, open behind it. */}
      <Under d="M30 70 L48 34 H286 L304 70 H770 V580 H30Z" /><path d="M30 70 L48 34 H286 L304 70 H770 V580 H30Z" fill="#b98f4c" /><path d="M40 82 H760 V580 H40Z" fill="#dcb76e" /><path d="M40 82 H760 V88 H40Z" fill="#f3d9a0" /><path d="M66 44 H270 V64 H66Z" fill="#f4efe0" /><path d="M80 55 H254" stroke={INK} strokeWidth="4" strokeDasharray="22 6 34 6 12 6" />
      <g transform="rotate(-1.5 400 320)">
        <path d="M92 98 H716 V572 H92Z" fill="#0d0819" opacity="0.35" transform="translate(7 9)" /><path d="M92 98 H716 V572 H92Z" fill="#f4efe0" /><path d="M92 98 H716 V103 H92Z" fill="#fff" />
        <g fill="#8a6a34"><circle cx="112" cy="250" r="8" /><circle cx="112" cy="420" r="8" /></g><path d="M112 250 C70 270 70 400 112 420" fill="none" stroke="#e07f93" strokeWidth="6" />
        <path d="M140 164 H690 M140 170 H690" stroke="#7a3a34" strokeWidth="2.4" /><path d={range(4).map((i) => `M140 ${212 + i * 43.4} H690`).join(' ')} stroke="#b9c4cc" strokeWidth="1.8" />
        <path d="M140 490 H690 V552 H140Z M390 490 V552" fill="none" stroke="#7a3a34" strokeWidth="2.6" /><path d="M408 536 H672" stroke="#8a8272" strokeWidth="2.5" strokeDasharray="2 7" strokeLinecap="round" />
      </g>
    </g>
  ),
  write: ({ title, lines = [], caption }) => {
    const answer = lines.find((l) => /["“].+["”]/.test(l));
    const asked = lines.filter((l) => l !== answer);
    const row = /["“]([^"”]+)["”]/.exec(caption ?? '')?.[1];
    return [
      ...(title ? [{ text: [title], x: 134, y: 120, w: 550, h: 46, size: 34, min: 24, turn: -1.5, font: 'serif', fill: '#7a3a34', bold: true, align: 'middle' } satisfies Block] : []),
      ...(asked.length ? [{ text: asked, x: 138, y: 188, w: 556, h: 192, size: 36, min: 24, lead: 1.34, turn: -1.5, font: 'script', fill: INK } satisfies Block] : []),
      ...(answer ? [{ text: [inner(answer)], from: [answer], x: 180, y: 424, w: 500, h: 60, size: 44, min: 26, turn: -5, font: 'hand', fill: RED, bold: true } satisfies Block] : []),
      ...(row ? [{ text: [row], from: [], x: 158, y: 508, w: 232, h: 40, size: 29, min: 18, turn: -1.5, font: 'serif', fill: '#7a3a34' } satisfies Block] : []),
    ];
  },
};
