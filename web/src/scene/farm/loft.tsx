// Under the tiles, over the hearth. Black until somebody brings a lamp up.
import type { Place } from '../art.ts';
import { WOOD, WOOD_DARK, WOOD_LIT, range } from '../bits.tsx';
import { chance } from '../closeups/parts.tsx';
import { WickLamp } from './hall.tsx';
import { NIGHT, Pool } from './parts.tsx';

const APEX = [800, 150] as const;
const LEFT = [250, 540] as const;
const RIGHT = [1350, 540] as const;
const out = ([x, y]: readonly [number, number], k: number) => `${(800 + (x - 800) * k).toFixed(0)} ${(420 + (y - 420) * k).toFixed(0)}`;
const along = (a: readonly [number, number], b: readonly [number, number], t: number): [number, number] => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/** A pair of small walking shoes, side on, toes to the right. */
export function Shoe({ clay = true }: { clay?: boolean }) {
  return (
    <g strokeLinejoin="round">
      <path d="M-46 0 Q-52 -30 -44 -44 Q-30 -50 -18 -44 Q-8 -26 14 -24 Q44 -20 52 -4 L52 4 H-46Z" fill="#3a2320" stroke="#1c1113" strokeWidth="2.5" /><path d="M-40 -42 Q-30 -46 -20 -42 Q-22 -30 -38 -32Z" fill="#120b0d" /><path d="M-20 -36 Q-4 -30 0 -22" stroke="#6b4338" strokeWidth="4" fill="none" /><circle cx="-10" cy="-26" r="3" fill="#c8a860" />
      <path d="M-47 4 H53 Q52 12 40 12 H-12 V14 H-46Z" fill="#1c1113" />{clay && <path d="M-47 6 H52 Q48 13 36 12 L26 15 L10 11 L-6 16 L-20 12 L-34 17 L-47 13Z" fill="#a8482c" />}
    </g>
  );
}

export const loft: Place = {
  props: {
    hatch: { x: 506, y: 400, w: 262, h: 456 },
    bed: { x: 56, y: 560, w: 400, h: 292 },
    washing: { x: 512, y: 208, w: 560, h: 222 },
    rail: { x: 1082, y: 320, w: 396, h: 364 },
  },
  exits: { hall: { x: 792, y: 690, w: 320, h: 166 } },
  paint(day, id, now) {
    const lamp = now?.visible.has('bed') ?? false;
    const tile = lamp ? '#4a2820' : '#0d0a0c';
    const board = lamp ? '#5a4034' : '#141012';
    const line = lamp ? '#2a1a18' : '#090708';
    const beam = lamp ? '#6a4632' : '#171113';
    return {
      back: (
        <g>
          <path d="M-80 -60 H1680 V960 H-80Z" fill={lamp ? '#2a1917' : '#060506'} />
          {/* The far gable, and the two slopes of the roof running out to the eye. */}
          <path d={`M${APEX.join(' ')} L${LEFT.join(' ')} V600 H${RIGHT[0]} V${RIGHT[1]}Z`} fill={lamp ? '#4a312a' : '#070607'} />
          <path d={`M${APEX.join(' ')} L${LEFT.join(' ')} L${out(LEFT, 2.4)} L${out(APEX, 2.4)}Z`} fill={tile} /><path d={`M${APEX.join(' ')} L${RIGHT.join(' ')} L${out(RIGHT, 2.4)} L${out(APEX, 2.4)}Z`} fill={lamp ? '#40221c' : '#0b090a'} />
          {[LEFT, RIGHT].map((eave) => (
            <g key={eave[0]} fill="none">
              <path d={range(9).map((i) => { const p = along(APEX, eave, i / 8); return `M${out(p, 1)} L${out(p, 2.4)}`; }).join(' ')} stroke={line} strokeWidth="6" />
              <path d={range(6).map((i) => { const k = 1 + Math.pow(i / 5, 1.6) * 1.2; return `M${out(APEX, k)} L${out(eave, k)}`; }).join(' ')} stroke={beam} strokeWidth="15" /><path d={range(6).map((i) => { const k = 1 + Math.pow(i / 5, 1.6) * 1.2; return `M${out(APEX, k)} L${out(eave, k)}`; }).join(' ')} stroke={lamp ? '#8f6244' : '#1f1719'} strokeWidth="3" />
            </g>
          ))}
          <path d={`M${out(APEX, 1)} L${out(APEX, 2.4)}`} stroke={beam} strokeWidth="24" />
          {/* Where a tile has slipped, the day shows. */}
          <path d="M1010 196 l16 5 l-3 8 l-15 -5Z M560 262 l12 -7 l4 6 l-12 8Z M1176 330 l13 5 l-3 6 l-12 -4Z" fill="#a9bab8" opacity={0.35 + day * 0.4} />
          {lamp && (
            <g>
              <path d="M250 540 H1350 V604 H250Z" fill="#33211e" /><path d="M250 540 H1350" stroke="#7a5038" strokeWidth="9" />
              {/* Wet things on a line. */}
              <path d="M486 214 Q800 262 1100 216" stroke="#cdbf9b" strokeWidth="3.5" fill="none" />
              <g className="sway">
                {[[520, 118, 170, '#46566b', '#7f93a6'], [652, 60, 116, '#b9ad97', '#8c4a44'], [726, 126, 178, '#7a5260', '#c69a55'], [866, 104, 150, '#c9bfaa', '#a89c86'], [984, 78, 128, '#8d6a3a', '#d8b56a']].map(([x, w, h, fill, edge], i) => {
                  const top = 224 + Math.sin(((+x! + +w! / 2 - 486) / 614) * Math.PI) * 14;
                  return (
                    <g key={i}>
                      <path d={`M${x} ${top - 3} h${w} l${i % 2 ? 4 : -5} ${h} q${-+w! / 4} 10 ${-+w! / 2} 0 t${-+w! / 2} 0Z`} fill={String(fill)} /><path d={`M${+x! + +w! * 0.22} ${top} q-7 ${+h! / 2} 2 ${+h! - 6} M${+x! + +w! * 0.5} ${top} q7 ${+h! / 2} -2 ${+h! - 4} M${+x! + +w! * 0.8} ${top} q-5 ${+h! / 2} 1 ${+h! - 6}`} stroke={NIGHT} strokeWidth="5" opacity="0.26" fill="none" />
                      <path d={`M${+x! - 1} ${top + +h! - 16} q${+w! / 4} 10 ${+w! / 2} 0 t${+w! / 2} 0`} stroke={String(edge)} strokeWidth="6" fill="none" /><path d={`M${x} ${top - 2} h${w}`} stroke="#fff" strokeWidth="3" opacity="0.2" />
                    </g>
                  );
                })}
              </g>
              {[540, 616, 700, 772, 838, 900, 958, 1010, 1052].map((x, i) => <path key={x} className="drip" style={{ animationDelay: `-${(i * 0.61) % 2.6}s` }} d={`M${x} ${356 + (i % 4) * 11} q4 8 0 11 q-4 -3 0 -11Z`} fill="#c8d8d8" opacity="0.8" />)}
            </g>
          )}
        </g>
      ),
      mid: (
        <g>
          <path d="M-80 600 H1680 V960 H-80Z" fill={board} /><path d={range(27).map((i) => `M${800 + (i - 13) * 74} 600 L${800 + (i - 13) * 172} 960`).join(' ')} stroke={line} strokeWidth="4" />
          {lamp && <path d="M-80 600 H1680 v20 H-80Z" fill={NIGHT} opacity="0.4" />}
          {lamp && (
            <g>
              {/* Smoke coming up between the boards, and the bamboo hung over it. */}
              <filter id={`${id}-soft`} x="-0.4" y="-0.1" width="1.8" height="1.2"><feGaussianBlur stdDeviation="14" /></filter>
              <path filter={`url(#${id}-soft)`} d="M1240 690 Q1200 560 1270 440 Q1320 340 1250 220 H1440 Q1480 340 1420 450 Q1380 560 1430 690Z" fill="#b5aba6" opacity="0.2" />
              <g transform="translate(-62 -8)">
              <path d="M1176 180 V348 M1500 240 V348" stroke="#a89a78" strokeWidth="4" /><path d="M1136 350 H1548" stroke="#a5834e" strokeWidth="14" strokeLinecap="round" /><path d="M1136 346 H1548" stroke="#d3b478" strokeWidth="3" /><path d="M1210 343 v14 M1330 343 v14 M1450 343 v14" stroke="#5a4326" strokeWidth="4" />
              {/* A blouse with a collar and a pleated skirt. */}
              <path d="M1184 352 L1206 342 H1282 L1306 352 L1326 410 L1296 420 L1290 398 L1294 478 Q1246 490 1198 478 L1200 398 L1194 420 L1164 410Z" fill="#d8cbb2" stroke="#8d7c66" strokeWidth="3" strokeLinejoin="round" /><path d="M1222 342 L1244 372 L1266 342 L1280 360 L1244 384 L1208 360Z" fill="#ece2cc" stroke="#8d7c66" strokeWidth="2.5" /><path d="M1244 384 V482 M1216 420 q-4 30 0 56 M1272 420 q4 30 0 56" stroke="#8d7c66" strokeWidth="2.5" fill="none" opacity="0.7" /><g fill="#7a4a48"><circle cx="1250" cy="402" r="3" /><circle cx="1250" cy="426" r="3" /><circle cx="1250" cy="450" r="3" /></g>
              <path d="M1364 344 H1488 L1520 530 Q1428 552 1334 530Z" fill="#33405c" stroke="#1b2236" strokeWidth="3" strokeLinejoin="round" /><path d="M1360 342 H1492 V360 H1360Z" fill="#465473" /><path d={range(8).map((i) => `M${1374 + i * 15} 360 L${1350 + i * 22.5} 536`).join(' ')} stroke="#1b2236" strokeWidth="3.5" /><path d={range(8).map((i) => `M${1378 + i * 15} 360 L${1356 + i * 22.5} 536`).join(' ')} stroke="#6174a0" strokeWidth="1.8" opacity="0.6" />
              <g transform="translate(1330 664) scale(0.92)"><ellipse cx="4" cy="16" rx="64" ry="9" fill={NIGHT} opacity="0.5" /><Shoe /></g><g transform="translate(1432 676) scale(0.92)"><ellipse cx="4" cy="16" rx="64" ry="9" fill={NIGHT} opacity="0.5" /><Shoe /></g>
              </g>

              {/* Rice in sacks, stacked to make a wall. */}
              {[[430, 634, 0], [548, 640, 1], [660, 632, 2], [488, 560, 3], [606, 562, 4], [548, 492, 5]].map(([x, y, i]) => (
                <g key={i} transform={`translate(${x} ${y}) rotate(${(chance(i! + 2) - 0.5) * 7})`}>
                  <path d="M-62 38 Q-74 0 -58 -32 Q-30 -44 0 -40 Q34 -46 58 -32 Q72 0 62 38 Q30 48 0 42 Q-32 48 -62 38Z" fill={i! % 2 ? '#93764d' : '#a3865a'} stroke="#4b3824" strokeWidth="3.5" /><path d="M58 -32 l16 -12 l2 20Z" fill="#b89a6a" stroke="#4b3824" strokeWidth="2.5" /><path d="M-46 -22 Q0 -30 46 -22 M-52 8 Q0 18 54 8 M-30 -38 Q-36 0 -30 42 M14 -40 Q20 0 14 42" stroke="#6b5233" strokeWidth="2.5" fill="none" opacity="0.6" />
                </g>
              ))}
              {/* A bed on clean straw, out of sight from the hatch. */}
              <path d={range(42).map((i) => `M${64 + chance(i) * 370} ${780 + chance(i * 3) * 66} l${(chance(i * 5) - 0.5) * 70} ${-8 - chance(i * 7) * 20}`).join(' ')} stroke="#c9a658" strokeWidth="4" strokeLinecap="round" /><path d="M66 820 Q60 764 150 752 H380 Q452 764 444 820 Q440 846 250 850 Q70 848 66 820Z" fill="#a8863f" />
              <path d={range(30).map((i) => `M${86 + chance(i * 2) * 330} ${770 + chance(i * 9) * 66} l${(chance(i * 4) - 0.5) * 60} ${-6 + chance(i) * 12}`).join(' ')} stroke="#dfc27a" strokeWidth="3.5" strokeLinecap="round" />
              <path d="M92 806 Q88 726 156 716 Q280 704 372 720 Q428 734 420 806 Q340 832 250 828 Q150 832 92 806Z" fill="#7c4a52" stroke="#3b2229" strokeWidth="4" strokeLinejoin="round" /><path d="M110 746 Q250 728 406 746 M98 784 Q250 766 418 782 M168 716 Q156 770 162 826 M242 710 Q234 766 240 828 M318 712 Q326 766 324 826 M388 726 Q398 770 396 812" stroke="#a8707a" strokeWidth="4" fill="none" strokeDasharray="10 7" /><path d="M120 720 Q124 688 172 690 Q220 690 220 716 Q170 726 120 720Z" fill="#b8a98c" stroke="#5f523f" strokeWidth="3" />
              <path d="M352 812 L398 794 L410 820 L364 836Z" fill="#efe6cf" stroke="#9d9077" strokeWidth="2" />
              <path d="M430 742 Q408 724 414 700 Q420 684 434 682 V672 H456 V682 Q472 686 476 700 Q480 724 458 742Z" fill="#8a4a34" stroke="#3b1d16" strokeWidth="3" /><ellipse cx="445" cy="671" rx="16" ry="5" fill="#b56a4c" /><path d="M422 702 q3 -9 10 -11" stroke="#d99a78" strokeWidth="4" fill="none" strokeLinecap="round" />
              <WickLamp x={548} y={452} lit light={0.5} />
              <Pool id={`${id}-lamp`} x={586} y={392} rx={900} ry={620} o={0.5} />
            </g>
          )}

          {/* The way down: an opening in the boards with light in it, and the head of the ladder. */}
          <path d="M556 688 H1106 L1172 884 H486Z" fill={lamp ? '#3b2720' : '#1a1315'} /><path d="M584 702 H1080 L1132 866 H528Z" fill="#0a0708" /><path d="M600 716 H1066 L1106 854 H560Z" fill={lamp ? '#6e3f26' : '#4d2a1c'} />
          <Pool id={`${id}-below`} x={850} y={800} rx={300} ry={110} o={lamp ? 0.4 : 0.55} />
          <path d="M600 716 H1066 L1072 736 H596Z" fill="#0a0708" opacity="0.6" />
          <path d="M600 860 L640 420 M716 860 L728 420" stroke={lamp ? '#8a5c37' : '#3a2820'} strokeWidth="17" strokeLinecap="round" /><path d="M594 860 L634 424 M710 860 L722 424" stroke={lamp ? '#c08a50' : '#6b4630'} strokeWidth="3.5" strokeLinecap="round" />
          <path d={range(7).map((i) => { const y = 462 + i * 64; const t = (860 - y) / 440; return `M${600 + t * 40} ${y} H${716 + t * 12}`; }).join(' ')} stroke={lamp ? WOOD_LIT : '#3f2c23'} strokeWidth="13" strokeLinecap="round" />
          {/* Fresh scrapes on the edge. */}
          <path d="M548 726 l-22 74 M560 722 l-16 58 M574 724 l-9 30 M538 760 l-14 50 M584 706 l30 -3 M620 704 l44 -2 M694 706 l28 -2" stroke={lamp ? '#d9ab6c' : '#8a6a48'} strokeWidth="4" strokeLinecap="round" />
          <path d={range(9).map((i) => `M${900 + (i % 3) * 60 - 30} ${724 + Math.floor(i / 3) * 30} l-3 13`).join(' ')} stroke="#ffcf8a" strokeWidth="2" opacity="0.25" />
        </g>
      ),
      front: (
        <g>
          <path d="M-80 -60 H130 Q30 220 10 960 H-80Z" fill={lamp ? '#160e0e' : '#050405'} /><path d="M1680 -60 H1470 Q1570 220 1590 960 H1680Z" fill={lamp ? '#160e0e' : '#050405'} />
          {lamp && <path d="M-80 -60 H1680 V-10 H-80Z" fill={WOOD_DARK} stroke={WOOD} />}
        </g>
      ),
    };
  },
};
