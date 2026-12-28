// Papers from the farm on the ghat: a ledger, letters, a telegram, a company's receipts, a corner of a stamped sheet.
import { range } from '../scene/bits.tsx';
import type { ExhibitArt } from './art.ts';
import { Table, Under } from './cloth.tsx';
import type { Block } from './words.ts';

const VIOLET = '#5a3590';
const INK = '#27335f';
const TYPED = '#2c2833';
const DRIED = '#5a1c18';

/** A round postmark with its bars, about 120 across. Its letters are only strokes. */
const Postmark = ({ x, y, turn = 0 }: { x: number; y: number; turn?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${turn})`} fill="none" stroke="#2a2430" opacity="0.8"><circle r="52" strokeWidth="5" /><circle r="34" strokeWidth="3" /><circle r="43" strokeWidth="9" strokeDasharray="5 4 9 4 4 6" /><path d="M-22 -9 h44 M-22 9 h44" strokeWidth="3" /><path d="M-16 0 h34" strokeWidth="8" strokeDasharray="7 4 10 4" /><path d="M54 -24 h70 M57 -8 h70 M57 8 h70 M54 24 h70" strokeWidth="4" /></g>
);

/** A round-hand signature with its loops, going nowhere in particular. */
const Loops = ({ x, y, s = 1, ink = INK }: { x: number; y: number; s?: number; ink?: string }) => <path transform={`translate(${x} ${y}) scale(${s})`} d="M0 0 q14 -44 30 -34 q12 10 -8 34 q24 -26 36 -14 q4 14 16 4 q8 -44 24 -38 q10 12 -14 40 q20 -22 34 -12 q6 12 20 2 q14 -14 40 -8" fill="none" stroke={ink} strokeWidth="4.5" strokeLinecap="round" />;

export const accountBook: ExhibitArt = {
  paint: (id) => (
    <g>
      <Table id={id} />
      <Under d="M22 40 H778 V572 H22Z" /><path d="M22 40 H778 V572 H22Z" fill="#8a2723" /><path d="M22 40 H778 V52 H22Z" fill="#b64a3e" /><path d="M22 40 h40 l-40 40Z M778 40 h-40 l40 40Z M22 572 h40 l-40 -40Z M778 572 h-40 l40 -40Z" fill="#4d1514" />
      <path d="M44 34 Q240 16 402 40 V556 Q240 532 44 552Z" fill="#ecdfbf" /><path d="M756 34 Q570 16 402 40 V556 Q570 532 756 552Z" fill="#e5d6b2" /><path d="M352 34 Q386 36 402 40 V556 Q386 550 352 546Z M452 34 Q420 36 402 40 V556 Q420 550 452 546Z" fill="#7d6a4a" opacity="0.35" />
      <path d={range(11).map((i) => `M60 ${120 + i * 38} Q230 ${106 + i * 38} 392 ${122 + i * 38} M414 ${122 + i * 38} Q570 ${106 + i * 38} 742 ${120 + i * 38}`).join(' ')} stroke="#a7b3c4" strokeWidth="1.6" fill="none" /><path d="M330 48 V540 M694 48 V540" stroke="#c46a60" strokeWidth="2" />
      {/* A clean stub where a leaf has gone. */}
      <path d="M402 40 L436 38 L430 70 L441 104 L430 150 L442 190 L431 240 L440 290 L429 330 L441 380 L431 430 L440 480 L432 520 L438 554 Q420 552 402 556Z" fill="#fffaea" stroke="#b39f74" strokeWidth="2.5" />
      {/* A thumb, in brown. */}
      <g transform="translate(662 470) rotate(-14)"><ellipse rx="35" ry="46" fill={DRIED} opacity="0.24" /><g fill="none" stroke={DRIED} strokeWidth="4" opacity="0.85"><path d="M-8 6 q0 -14 9 -14 q9 0 9 14 v8 M-17 14 q-2 -34 18 -34 q20 0 18 34 M-26 14 q-2 -46 27 -46 q29 0 27 46 M-10 20 q10 8 22 0 M-22 28 q22 16 46 0" /></g></g>
      <g transform="translate(560 566) rotate(-4)"><path d="M-150 -2 q-40 -20 -70 -60" stroke="#d9cfae" strokeWidth="4" fill="none" /><path d="M-150 -11 H70 V11 H-150Z" fill="#5c3a86" /><path d="M-150 -11 H70 V-4 H-150Z" fill="#9470c0" /><path d="M70 -11 L104 0 L70 11Z" fill="#d9b483" /><path d="M94 -4 L106 0 L94 4Z" fill="#33244c" /></g>
    </g>
  ),
  write: ({ title, lines = [] }) => {
    const [first, ...rest] = lines;
    const last = rest.length > 2 ? rest.pop()! : undefined;
    return [
      ...(title ? [{ text: [title], x: 64, y: 56, w: 316, h: 46, size: 30, min: 20, font: 'hand', fill: VIOLET, bold: true } satisfies Block] : []),
      ...(first ? [{ text: [first], x: 64, y: 120, w: 300, h: 190, size: 30, min: 22, font: 'hand', fill: VIOLET, bold: true, lead: 1.27 } satisfies Block] : []),
      ...(rest.length ? [{ text: rest, x: 456, y: 76, w: 290, h: 320, size: 28, min: 20, font: 'hand', fill: VIOLET, bold: true, lead: 1.24, gap: 0.5 } satisfies Block] : []),
      ...(last ? [{ text: [last], x: 64, y: 440, w: 300, h: 88, size: 25, min: 18, font: 'serif', fill: '#6d5a3c', lead: 1.2 } satisfies Block] : []),
    ];
  },
};

export const dubaiLetter: ExhibitArt = {
  paint: (id) => (
    <g>
      <Table id={id} />
      {/* The envelope: striped edge, a foreign stamp, and one mark, from home. */}
      <g transform="translate(260 18) rotate(4)"><Under d="M0 0 H500 V270 H0Z" /><path d="M0 0 H500 V270 H0Z" fill="#e9ecec" /><path d="M7 7 H493 V263 H7Z" fill="none" stroke="#b63a35" strokeWidth="14" strokeDasharray="26 26" /><path d="M7 7 H493 V263 H7Z" fill="none" stroke="#34509a" strokeWidth="14" strokeDasharray="26 26" strokeDashoffset="26" /><path d="M17 17 H483 V253 H17Z" fill="#e9ecec" />
        <path d="M386 34 H462 V130 H386Z" fill="#fffaf0" stroke="#fffaf0" strokeWidth="8" strokeDasharray="5 5" /><path d="M393 41 H455 V123 H393Z" fill="#d79a52" /><path d="M393 100 Q424 84 455 100 V123 H393Z" fill="#8a5a34" /><path d="M424 104 V70 M424 72 q-20 -8 -24 8 M424 72 q20 -8 24 8 M424 72 q-10 -16 -22 -10 M424 72 q10 -16 22 -10" stroke="#3b4a34" strokeWidth="5" fill="none" strokeLinecap="round" /><circle cx="440" cy="56" r="6" fill="#fff3cf" />
        <Postmark x={270} y={82} turn={-9} /><Loops x={70} y={190} s={1.1} /><Loops x={70} y={232} s={0.8} /></g>
      <g><Under d="M58 176 H600 V584 H58Z" /><path d="M58 176 H600 V584 H58Z" fill="#dfe8ee" /><path d="M58 176 H600 V186 H58Z" fill="#fff" /><path d="M58 312 H600 M58 448 H600" stroke="#b5c4ce" strokeWidth="3" /><path d={range(9).map((i) => `M84 ${236 + i * 38} H574`).join(' ')} stroke="#bccad4" strokeWidth="1.5" /><Loops x={390} y={560} s={1.05} /></g>
    </g>
  ),
  write: ({ title, lines = [] }) => [
    ...(title ? [{ text: [title], x: 88, y: 194, w: 460, h: 52, size: 34, min: 22, font: 'script', fill: INK, bold: true } satisfies Block] : []),
    ...(lines.length ? [{ text: lines, x: 88, y: 252, w: 486, h: 268, size: 31, min: 20, font: 'script', fill: INK, lead: 1.3, gap: 0.35 } satisfies Block] : []),
  ],
};

export const telegramSlip: ExhibitArt = {
  paint: (id) => (
    <g>
      <Table id={id} />
      {/* The paper that was round it: a printed slip, still creased to the telegram's size. */}
      <Under d="M72 330 L748 318 L758 584 L80 590Z" /><path d="M72 330 L748 318 L758 584 L80 590Z" fill="#d6c79f" /><path d="M300 326 L306 588 M532 322 L540 587" stroke="#a8956a" strokeWidth="4" /><path d="M304 326 L310 588 M536 322 L544 587" stroke="#f2e7c6" strokeWidth="3" /><path d="M92 566 L742 558" stroke="#8a7650" strokeWidth="2.5" strokeDasharray="4 6" /><Postmark x={612} y={500} turn={8} />
      <Under d="M40 20 L720 28 L714 398 L36 388Z" /><path d="M40 20 L720 28 L714 398 L36 388Z" fill="#ecd9a8" /><path d="M264 22 L260 392 M490 25 L486 395" stroke="#bfa46c" strokeWidth="4" /><path d="M268 22 L264 392 M494 25 L490 395" stroke="#fbefcc" strokeWidth="3" />
      <path d="M56 84 L702 90 M56 92 L702 98 M58 326 L700 334" stroke="#8a3a30" strokeWidth="3" /><path d="M58 106 L700 112 L696 318 L58 312Z" fill="none" stroke="#8a3a30" strokeWidth="2" opacity="0.7" />
      {/* One corner has dried hard. */}
      <path d="M714 398 L716 260 Q690 262 684 290 Q650 296 654 326 Q618 330 622 360 Q590 366 596 396Z" fill={DRIED} /><path d="M714 398 L716 290 Q694 300 692 322 Q664 330 664 352 Q640 362 640 397Z" fill="#330d0c" opacity="0.8" /><path d="M716 260 Q690 262 684 290 Q650 296 654 326 Q618 330 622 360 Q590 366 596 396" fill="none" stroke="#2a0a09" strokeWidth="4" />
    </g>
  ),
  write: ({ title, lines = [] }) => [
    ...(title ? [{ text: [title], x: 60, y: 38, w: 640, h: 42, size: 31, min: 20, font: 'serif', fill: '#8a3a30', bold: true, align: 'middle' } satisfies Block] : []),
    ...(lines.length ? [{ text: lines.slice(0, 2), x: 78, y: 116, w: 560, h: 196, size: 29, min: 20, font: 'type', fill: TYPED, bold: true, lead: 1.2, gap: 0.4 } satisfies Block] : []),
    ...(lines[2] ? [{ text: [lines[2]], x: 70, y: 342, w: 520, h: 40, size: 25, min: 18, font: 'stamp', fill: '#4a3f7a', bold: true } satisfies Block] : []),
  ],
};

/** The same paper as the one under the telegram: its size, its creases and its postmark. */
export const closingSlip: ExhibitArt = {
  paint: (id) => (
    <g>
      <Table id={id} />
      <Under d="M48 66 L742 56 L754 540 L58 552Z" /><path d="M48 66 L742 56 L754 540 L58 552Z" fill="#d6c79f" /><path d="M48 66 L276 63 L284 548 L58 552Z M508 59 L742 56 L754 540 L516 544Z" fill="#e2d5b0" />
      {/* A printed form: double rule, boxes and dotted lines to fill in. */}
      <g fill="none" stroke="#6f5a3a"><path d="M74 150 L722 142 M74 158 L722 150" strokeWidth="3" /><path d="M66 82 L727 73 L737 524 L74 535Z" strokeWidth="2.5" /><path d="M96 236 L704 228 M96 322 L704 314 M98 424 L540 418" strokeWidth="3" strokeDasharray="3 7" /><path d="M100 462 L330 459 L331 510 L101 513Z M176 461 v51 M253 460 v51" strokeWidth="2.5" /></g>
      <Postmark x={612} y={468} turn={8} />
      {/* Two hard creases, and the softer ones from being wrapped the other way. */}
      <path d="M276 63 L284 548 M508 59 L516 544" stroke="#9c875a" strokeWidth="5" /><path d="M281 63 L289 548 M513 59 L521 544" stroke="#f6ecce" strokeWidth="3.5" /><path d="M55 304 Q400 292 746 296" stroke="#a8956a" strokeWidth="3" fill="none" opacity="0.7" /><path d="M55 308 Q400 296 746 300" stroke="#f6ecce" strokeWidth="2.5" fill="none" opacity="0.7" />
      <path d="M742 56 L744 96 L704 57Z" fill="#b8a676" stroke="#8a7650" strokeWidth="2" />
    </g>
  ),
  write: ({ title, lines = [] }) => [
    ...(title ? [{ text: [title], x: 84, y: 92, w: 610, h: 48, size: 36, min: 22, font: 'serif', fill: TYPED, bold: true, align: 'middle', turn: -0.7 } satisfies Block] : []),
    ...(lines[0] ? [{ text: [lines[0]], x: 100, y: 180, w: 596, h: 48, size: 34, min: 20, font: 'stamp', fill: '#4a3f7a', bold: true, turn: -0.7 } satisfies Block] : []),
    ...(lines[1] ? [{ text: [lines[1]], x: 100, y: 254, w: 596, h: 62, size: 38, min: 20, font: 'hand', fill: VIOLET, bold: true, turn: -0.7 } satisfies Block] : []),
    ...(lines.length > 2 ? [{ text: lines.slice(2), x: 100, y: 346, w: 600, h: 70, size: 38, min: 20, font: 'hand', fill: VIOLET, bold: true, turn: -0.7 } satisfies Block] : []),
  ],
};

export const pensionPapers: ExhibitArt = {
  paint: (id) => (
    <g>
      <Table id={id} />
      {/* Yellow oilcloth, opened. */}
      <Under d="M20 40 H780 V586 H20Z" /><path d="M20 60 Q200 20 400 44 Q600 20 780 56 Q764 300 782 572 Q600 596 400 578 Q200 598 18 574 Q36 300 20 60Z" fill="#a8842f" /><path d="M60 70 Q90 300 56 560 M740 66 Q712 300 746 560" stroke="#d6b558" strokeWidth="8" fill="none" /><path d="M30 320 H770" stroke="#7d5f1c" strokeWidth="5" opacity="0.6" />
      {/* Four envelopes that came back. */}
      {range(4).map((i) => <g key={i} transform={`translate(${452 + i * 14} ${372 - i * 40}) rotate(${4 - i * 2})`}><path d="M6 8 H296 V166 H6Z" fill="#0d0819" opacity="0.35" /><path d="M0 0 H288 V158 H0Z" fill={i % 2 ? '#dccba0' : '#e6d8b2'} /><path d="M236 14 h38 v44 h-38Z" fill="#7a4a70" /><path d="M20 118 h110 M20 136 h80" stroke="#7d6f94" strokeWidth="4" /></g>)}
      <g transform="translate(452 372) rotate(4)"><path d="M0 0 H288 V158 H0Z" fill="#e6d8b2" /><path d="M0 0 H288" stroke="#fffaea" strokeWidth="4" /><path d="M236 14 h38 v44 h-38Z" fill="#7a4a70" /><path d="M244 24 h22 v24 h-22Z" fill="#c9a5c0" /></g>
      <Under d="M50 30 H470 V552 H50Z" /><path d="M50 30 H470 V552 H50Z" fill="#f6f1e2" />
      {/* The company's ship, at the head of the sheet. */}
      <g transform="translate(260 64)"><path d="M-64 0 H64 L50 24 H-52Z" fill="#33415e" /><path d="M-30 0 v-16 h46 v16Z M-10 -16 v-18 h16 v18Z" fill="#8a3a30" /><path d="M-90 32 q15 -8 30 0 t30 0 t30 0 t30 0 t30 0 t30 0" stroke="#33415e" strokeWidth="4" fill="none" /></g><path d="M74 114 H446" stroke="#33415e" strokeWidth="3" />
      <path d={range(9).map((i) => `M84 ${418 + Math.floor(i / 3) * 40} m${(i % 3) * 122} 0 h108 v30 h-108Z`).join(' ')} fill="none" stroke="#a5a09a" strokeWidth="2.5" /><path d={range(9).map((i) => `M${94 + (i % 3) * 122} ${440 + Math.floor(i / 3) * 40} q8 -18 14 -12 q4 8 12 2 q10 -14 18 0 q10 6 24 -6`).join(' ')} stroke={TYPED} strokeWidth="3.5" fill="none" strokeLinecap="round" />
      {/* A bus ticket, punched twice. */}
      <g transform="translate(596 66) rotate(8)"><path d="M5 7 H157 V227 H5Z" fill="#0d0819" opacity="0.4" /><path fillRule="evenodd" d="M0 0 H150 V220 H0Z M36 168 a11 11 0 1 0 0.1 0Z M112 134 a11 11 0 1 0 0.1 0Z" fill="#e79c86" /><path d="M14 26 h122 M14 42 h84 M14 66 h122 M14 84 h122 M14 102 h60" stroke="#6d2f28" strokeWidth="6" strokeDasharray="14 5 22 5" /><path d="M0 118 H150" stroke="#6d2f28" strokeWidth="2.5" strokeDasharray="6 5" /></g>
    </g>
  ),
  write: ({ title, lines = [] }) => {
    const back = lines.length > 3 ? lines.at(-1) : undefined;
    return [
      ...(title ? [{ text: [title], x: 80, y: 122, w: 366, h: 40, size: 27, min: 18, font: 'type', fill: TYPED, bold: true } satisfies Block] : []),
      ...(lines.length ? [{ text: back ? lines.slice(0, -1) : lines, x: 80, y: 172, w: 366, h: 236, size: 27, min: 19, font: 'type', fill: TYPED, bold: true, lead: 1.16, gap: 0.45 } satisfies Block] : []),
      ...(back ? [{ text: [back], x: 488, y: 396, w: 200, h: 124, size: 32, min: 20, font: 'hand', fill: VIOLET, bold: true, turn: 4, lead: 1.15 } satisfies Block] : []),
    ];
  },
};

export const tornCorner: ExhibitArt = {
  paint: (id) => (
    <g>
      <Table id={id} />
      <Under d="M96 60 L664 88 L640 130 L672 180 L640 232 L668 286 L610 330 L560 392 L480 412 L430 470 L340 478 L280 536 L104 548Z" />
      {/* The bottom of a stamped sheet, wet through, with its other edges gone. */}
      <path d="M90 50 L668 78 L644 124 L678 176 L646 230 L674 284 L616 326 L566 390 L486 408 L436 468 L346 474 L286 534 L98 544Z" fill="#fffaea" /><path d="M90 50 L652 78 L630 122 L664 174 L630 228 L660 280 L604 318 L554 380 L476 398 L426 458 L336 464 L276 522 L98 532Z" fill="#dfd2ab" /><path d="M112 70 L118 512" stroke="#7a3a36" strokeWidth="4" /><path d="M120 70 L126 508" stroke="#7a3a36" strokeWidth="2" />
      <g transform="translate(226 146) rotate(2)"><ellipse rx="78" ry="60" fill="none" stroke="#7a3a36" strokeWidth="6" /><ellipse rx="64" ry="48" fill="none" stroke="#7a3a36" strokeWidth="3" /><path d={range(24).map((i) => { const a = (i * Math.PI) / 12; return `M${(Math.cos(a) * 66).toFixed(1)} ${(Math.sin(a) * 50).toFixed(1)} L${(Math.cos(a) * 75).toFixed(1)} ${(Math.sin(a) * 57).toFixed(1)}`; }).join(' ')} stroke="#7a3a36" strokeWidth="3" /><path d="M-34 24 h68 M-26 24 v-28 M26 24 v-28 M-10 24 v-28 M10 24 v-28 M-36 -6 h72 l-36 -24Z" stroke="#7a3a36" strokeWidth="5" fill="none" strokeLinejoin="round" /></g>
      <path d="M140 236 L640 252 M140 292 L640 304 M140 348 L570 358" stroke="#b9a97e" strokeWidth="2" />
      <path d="M560 262 Q590 250 620 276 Q596 300 566 290Z M300 420 Q340 400 372 430 Q340 456 306 448Z" fill="#4e5c94" opacity="0.28" />
      {/* An inked thumb, dragged as the paper went. */}
      <g transform="translate(212 474) rotate(10)"><ellipse rx="38" ry="48" fill="#1b1726" opacity="0.4" /><g fill="none" stroke="#1b1726" strokeWidth="4.5"><path d="M-8 6 q0 -14 9 -14 q9 0 9 14 v8 M-17 14 q-2 -34 18 -34 q20 0 18 34 M-27 14 q-2 -46 28 -46 q30 0 28 46 M-22 28 q22 16 46 0" /></g><path d="M34 -20 q30 4 62 -12 M38 0 q24 4 46 -8 M34 22 q14 2 28 -5" stroke="#1b1726" strokeWidth="6" fill="none" opacity="0.45" strokeLinecap="round" /></g>
      <path d="M98 532 L276 522 L262 500 Q180 520 96 498Z" fill={DRIED} opacity="0.5" />
    </g>
  ),
  write: ({ title, lines = [] }) => [
    ...(title ? [{ text: [title], x: 326, y: 116, w: 296, h: 84, size: 28, min: 18, font: 'serif', fill: '#7a3a36', bold: true, lead: 1.15, turn: 2 } satisfies Block] : []),
    ...(lines.length ? [{ text: lines, x: 144, y: 212, w: 474, h: 186, size: 34, min: 20, font: 'script', fill: INK, bold: true, lead: 1.5, turn: 1 } satisfies Block] : []),
  ],
};
