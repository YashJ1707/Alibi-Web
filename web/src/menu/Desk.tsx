// The desk behind the main menu. The left of it stays dark and quiet, because the title and the buttons lie there.
import './desk.css';
import type { ReactNode } from 'react';
import { PeakedCap } from '../art/opening-haldi.tsx';
import { BRASS, BRASS_LIT, Box, range } from '../scene/bits.tsx';

const NIGHT = '#07070d';

/** Two sheets of streaks, one above the other, sliding down by one sheet. */
function Rain({ n, seed, className, o, long }: { n: number; seed: number; className: string; o: number; long: number }) {
  const d = range(n).map((i) => {
    const x = 560 + ((i * 131 + seed * 47) % 600);
    const y = 30 + ((i * 173 + seed * 61) % 440);
    return `M${x} ${y} l${-long / 4} ${long} M${x - 110} ${y + 440} l${-long / 4} ${long}`;
  }).join(' ');
  return <path className={className} d={d} stroke="#c8d8ea" strokeWidth="1.8" strokeLinecap="round" opacity={o} />;
}

/** A photograph of nobody in particular, pinned at the top. */
function Photo({ x, y, turn, s = 1, person }: { x: number; y: number; turn: number; s?: number; person: 'bun' | 'cap' | 'plain' | 'long' }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${s})`}>
      <path d="M-38 -4 H46 V104 H-38Z" fill={NIGHT} opacity="0.4" /><path d="M-42 -10 H42 V98 H-42Z" fill="#d9ceb4" /><path d="M-34 -2 H34 V76 H-34Z" fill="#6f7a78" />
      <g fill="#20242a">
        {person === 'long' && <path d="M-19 58 Q-24 12 0 12 Q24 12 19 58Z" />}
        {person === 'bun' && <circle cx="10" cy="13" r="9" />}
        <path d="M-30 76 Q-28 54 -8 50 V42 H8 V50 Q28 54 30 76Z" /><ellipse cy="31" rx="14" ry="17" />
        {person === 'cap' && <path d="M-20 24 Q-22 8 0 8 Q22 8 20 24 Q0 18 -20 24Z" />}
      </g>
      <circle cy="-6" r="6" fill="#b3382e" /><circle cx="-2" cy="-8" r="2" fill="#f0a090" />
    </g>
  );
}

function Note({ x, y, turn, w = 78, h = 66, fill = '#cdbf98', rows = 3 }: { x: number; y: number; turn: number; w?: number; h?: number; fill?: string; rows?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn})`}>
      <path d={`M${-w / 2 + 4} -2 h${w} v${h} h${-w}Z`} fill={NIGHT} opacity="0.4" /><path d={`M${-w / 2} -8 h${w} v${h} h${-w}Z`} fill={fill} />
      <path d={range(rows).map((i) => `M${-w / 2 + 10} ${12 + i * 14} h${w - 22 - ((i * 13) % 24)}`).join(' ')} stroke="#4c4448" strokeWidth="3.5" strokeLinecap="round" opacity="0.7" /><circle cy="-3" r="5.5" fill={BRASS} />
    </g>
  );
}

/** A card file, shut, with a string round it. The front edge is x, y to x + w, y + h. */
function File({ x, y, w, h, front, top, children }: { x: number; y: number; w: number; h: number; front: string; top: string; children?: ReactNode }) {
  return (
    <g>
      <Box x={x} y={y} w={w} h={h} d={0.16} front={front} top={top} side="#1d1412" />
      <path d={`M${x + 5} ${y + 6} h${w - 10} v${h - 12} h${10 - w}Z`} fill="#cfc09a" /><path d={range(Math.max(1, Math.floor((h - 14) / 5))).map((i) => `M${x + 5} ${y + 10 + i * 5} h${w - 10}`).join(' ')} stroke="#8f8058" strokeWidth="1.5" />
      {children}
    </g>
  );
}

export function Desk({ id }: { id: string }) {
  const at = (name: string) => `${id}-${name}`;
  return (
    <g>
      <linearGradient id={at('wall')} x1="0" x2="1"><stop offset="0" stopColor="#0a0a11" /><stop offset="0.42" stopColor="#14141d" /><stop offset="0.7" stopColor="#262029" /><stop offset="1" stopColor="#1a151b" /></linearGradient>
      <rect x="-80" y="-60" width="1760" height="1020" fill={`url(#${at('wall')})`} />
      {/* Panelling, and a shelf of old files that can only just be made out. */}
      <path d={range(12).map((i) => `M${-60 + i * 146} 300 h120 v270 h-120Z`).join(' ')} fill="none" stroke="#0b0a10" strokeWidth="5" opacity="0.7" /><path d="M-80 276 H1680 v10 H-80Z" fill="#0d0b11" />
      <g opacity="0.55"><path d="M-80 214 H470 v14 H-80Z" fill="#1c181f" />{range(22).map((i) => <path key={i} d={`M${-60 + i * 22} 214 v${-86 - ((i * 37) % 34)} h${15 + (i % 3) * 3} v${86 + ((i * 37) % 34)}Z`} fill={['#17161f', '#1b1720', '#15171f'][i % 3]} />)}</g>

      {/* The window: rain, and the city behind it. */}
      <linearGradient id={at('sky')} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#121c30" /><stop offset="0.7" stopColor="#2c3c56" /><stop offset="1" stopColor="#5a5058" /></linearGradient>
      <clipPath id={at('glass')}><path d="M690 34 H1022 V452 H690Z" /></clipPath>
      <path d="M664 8 H1048 V476 H664Z" fill="#2b1b16" /><path d="M664 8 H1048 l-14 14 H678 V462 l-14 14Z" fill="#3f2a20" /><path d="M690 34 H1022 V452 H690Z" fill={`url(#${at('sky')})`} />
      <g clipPath={`url(#${at('glass')})`}>
        <path d="M680 330 h48 v-46 h40 v30 h34 v-74 h16 v-30 h10 v30 h16 v84 h42 v-40 h52 v26 h44 v-60 h40 v210 H680Z" fill="#22304a" />
        <path d="M680 384 h36 v-34 h58 v24 h46 q0 -44 30 -52 v-16 h6 v16 q30 8 30 52 h34 v-48 h46 v60 h56 v80 H680Z" fill="#141c2e" />
        <g fill="#e8b45c">{[[740, 300], [812, 262], [812, 296], [908, 306], [1002, 262], [1002, 300], [928, 324]].map(([x, y]) => <path key={`${x}-${y}`} d={`M${x} ${y} h7 v10 h-7Z`} opacity="0.5" />)}{[[690, 398], [728, 366], [750, 366], [728, 392], [934, 346], [956, 346], [956, 374], [990, 404], [788, 396]].map(([x, y]) => <path key={`${x}-${y}`} d={`M${x} ${y} h9 v13 h-9Z`} opacity="0.85" />)}</g>
        <radialGradient id={at('street')}><stop offset="0" stopColor="#ffc873" stopOpacity="0.65" /><stop offset="1" stopColor="#ffc873" stopOpacity="0" /></radialGradient>
        {[[716, 436, 46], [880, 440, 62], [1004, 432, 42]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} fill={`url(#${at('street')})`} />)}
        <Rain n={64} seed={3} className="desk-rain desk-rain-far" o={0.22} long={22} /><Rain n={52} seed={8} className="desk-rain" o={0.4} long={44} />
        <path d={range(13).map((i) => `M${704 + i * 26} ${40 + ((i * 97) % 190)} q6 26 0 48 q-7 22 2 ${44 + (i % 4) * 22}`).join(' ')} stroke="#dbe8f4" strokeWidth="2.5" fill="none" opacity="0.22" /><g fill="#e6f0f8" opacity="0.55">{range(38).map((i) => <ellipse key={i} cx={694 + ((i * 89) % 326)} cy={40 + ((i * 137) % 404)} rx={1.6 + (i % 3) * 0.8} ry={2.4 + (i % 3) * 1.4} />)}</g>
        <path d="M690 34 H820 L690 330Z" fill="#fff" opacity="0.04" />
      </g>
      <path d="M856 34 V452 M690 176 H1022" stroke="#2b1b16" strokeWidth="13" /><path d="M850 34 V452 M690 171 H1022" stroke="#4a3226" strokeWidth="3" /><path d="M646 470 H1066 V492 H646Z" fill="#3f2a20" /><path d="M646 470 H1066" stroke="#6a4631" strokeWidth="4" />
      {/* A curtain, drawn to the dark side. */}
      <path d="M628 -60 H742 Q730 130 690 262 Q664 350 676 500 H600 Q590 240 628 -60Z" fill="#1c141d" /><path d="M700 -60 Q696 130 656 270 Q636 360 646 500 M664 -60 Q660 140 628 290 Q614 380 620 500" stroke="#0f0b12" strokeWidth="9" fill="none" /><path d="M736 -60 Q724 130 684 262 Q660 350 670 500" stroke="#3a2a36" strokeWidth="4" fill="none" />

      {/* The board. */}
      <path d="M1108 46 H1586 V436 H1108Z" fill={NIGHT} opacity="0.5" /><path d="M1096 34 H1576 V424 H1096Z" fill="#4a2f20" /><path d="M1096 34 H1576 l-14 14 H1110 V410 l-14 14Z" fill="#6a452c" /><path d="M1112 50 H1560 V408 H1112Z" fill="#76533a" />
      <path d={range(150).map((i) => `M${1118 + ((i * 97) % 436)} ${56 + ((i * 61) % 346)} l${3 + (i % 4)} ${(i % 3) - 1}`).join(' ')} stroke="#4e3323" strokeWidth="3.5" strokeLinecap="round" /><path d={range(70).map((i) => `M${1122 + ((i * 131) % 430)} ${60 + ((i * 83) % 340)} h3`).join(' ')} stroke="#a07750" strokeWidth="3" strokeLinecap="round" />
      <Note x={1330} y={78} turn={-3} w={92} h={76} /><Note x={1176} y={222} turn={5} fill="#b9b49c" w={84} /><Note x={1500} y={228} turn={-6} fill="#c9a878" /><Note x={1420} y={318} turn={4} fill="#b9b49c" w={96} h={70} />
      <Photo x={1190} y={82} turn={-5} person="bun" /><Photo x={1470} y={82} turn={4} person="cap" /><Photo x={1336} y={194} turn={1} s={1.14} person="plain" /><Photo x={1230} y={302} turn={-3} s={0.94} person="long" />
      <path d="M1190 76 L1330 75 L1470 76 M1190 76 L1336 187 L1470 76 M1336 187 L1230 296 M1336 187 L1420 315 M1336 187 L1500 225" stroke="#c23a30" strokeWidth="3.5" fill="none" strokeLinecap="round" />

      {/* The desk. */}
      <linearGradient id={at('desk')} x1="0" x2="1"><stop offset="0" stopColor="#0f0b0e" /><stop offset="0.38" stopColor="#22161a" /><stop offset="0.62" stopColor="#5e3a26" /><stop offset="1" stopColor="#38231c" /></linearGradient>
      <path d="M-80 566 H1680 V960 H-80Z" fill={`url(#${at('desk')})`} /><path d="M-80 566 H1680" stroke="#5a3a28" strokeWidth="4" opacity="0.7" /><path d="M-80 596 Q800 586 1680 598 M-80 646 Q700 660 1680 640 M-80 716 Q900 704 1680 724 M-80 806 Q800 824 1680 800" stroke="#150e10" strokeWidth="3" fill="none" opacity="0.5" />
      <radialGradient id={at('pool')}><stop offset="0" stopColor="#ffd38a" stopOpacity="0.82" /><stop offset="0.4" stopColor="#f0a24a" stopOpacity="0.36" /><stop offset="1" stopColor="#f0a24a" stopOpacity="0" /></radialGradient>
      <g className="desk-glow"><ellipse cx="880" cy="700" rx="520" ry="170" fill={`url(#${at('pool')})`} /><ellipse cx="960" cy="430" rx="520" ry="330" fill={`url(#${at('pool')})`} opacity="0.42" /></g>

      {/* Old files on the dark side. */}
      <g opacity="0.5"><File x={330} y={612} w={250} h={30} front="#2a2026" top="#33272c" /><File x={346} y={582} w={240} h={28} front="#241d26" top="#2e2530" /><path d="M326 566 H596 V646 H326Z" fill="#0f0b0e" opacity="0.55" /></g>

      {/* Files by the board, tied with string, and the cap on top of them. */}
      <ellipse cx="1384" cy="690" rx="210" ry="26" fill={NIGHT} opacity="0.55" />
      {([[1236, 648, 292, 38, '#6d4a34', '#a87c52'], [1252, 612, 276, 34, '#5a3038', '#8c4c50'], [1230, 574, 298, 36, '#6b5a3a', '#a88f5a'], [1256, 542, 264, 30, '#394a4e', '#5f7a7c'], [1240, 506, 284, 34, '#6d4a34', '#b0845a']] as const).map(([x, y, w, h, front, top], i) => (
        <File key={y} x={x} y={y} w={w} h={h} front={front} top={top}>
          <path d={`M${x + 92 + (i % 3) * 14} ${y - 2} v${h + 2} M${x + 99 + (i % 3) * 14} ${y - 2} v${h + 2}`} stroke="#e2d2a8" strokeWidth="3" />
          {i % 2 === 0 && <path d={`M${x + 95 + (i % 3) * 14} ${y + h / 2} q-26 -16 -30 2 q4 14 30 -2 q26 -16 30 2 q-4 14 -30 -2 l-14 22 M${x + 95 + (i % 3) * 14} ${y + h / 2} l16 20`} stroke="#f0e2ba" strokeWidth="3.5" fill="none" strokeLinecap="round" />}
        </File>
      ))}
      <ellipse cx="1370" cy="494" rx="120" ry="12" fill={NIGHT} opacity="0.5" /><g transform="translate(1366 470) rotate(-4) scale(0.8)"><PeakedCap id={at('cap')} /></g>

      {/* An open file in the light, with a photograph clipped to it. */}
      <path d="M612 812 L690 654 H1034 L1100 812 L1090 826 H622Z" fill={NIGHT} opacity="0.5" />
      <path d="M604 800 L688 644 H860 V800Z" fill="#b08a56" /><path d="M860 800 V644 H1036 L1108 800Z" fill="#c49a62" /><path d="M604 800 H1108 v8 H604Z" fill="#6e4e2e" /><path d="M860 644 V806" stroke="#7a5834" strokeWidth="5" />
      <path d="M632 788 L704 654 H846 L842 788Z" fill="#efe4c6" /><path d="M640 780 L708 660 H850 L848 780Z" fill="#faf1d8" /><path d={range(6).map((i) => `M${722 - i * 10} ${722 - i * 0 - 54 + i * 19} h${112 - ((i * 29) % 40) + i * 5}`).join(' ')} stroke="#4c4a5c" strokeWidth="4.5" strokeDasharray="22 7 34 7 14 7" opacity="0.8" />
      <path d="M876 784 L872 656 H1020 L1076 784Z" fill="#f6ecd0" /><path d={range(3).map((i) => `M${950 + i * 5} ${672 + i * 18} h${66 - i * 6}`).join(' ')} stroke="#4c4a5c" strokeWidth="4.5" strokeDasharray="16 7 28 7" opacity="0.8" /><path d="M886 742 H1036 M888 758 H1010" stroke="#4c4a5c" strokeWidth="4.5" strokeDasharray="26 7 14 7 40 7" opacity="0.8" />
      <path d="M884 730 L880 662 H936 L950 730Z" fill="#d9ceb4" /><path d="M889 720 L886 668 H932 L942 720Z" fill="#6f7a78" /><path d="M890 720 q2 -15 15 -17 v-4 q-8 -4 -8 -13 q1 -11 13 -11 q12 1 13 12 q0 8 -6 12 v4 q18 2 23 17Z" fill="#20242a" /><path d="M900 656 v18 q5 6 9 0 v-14" stroke="#c4ccce" strokeWidth="3.5" fill="none" />

      {/* A magnifier. */}
      <g transform="translate(1186 772) scale(1 0.62) rotate(38)"><path d="M58 -10 H206 v26 H58Z" fill={NIGHT} opacity="0.45" transform="translate(8 16)" /><circle cx="8" cy="16" r="66" fill={NIGHT} opacity="0.35" /><path d="M62 -8 H92 V8 H62Z" fill={BRASS_LIT} /><path d="M90 -13 H200 Q214 0 200 13 H90Z" fill="#3a2018" /><path d="M96 -6 H196" stroke="#8a5a3c" strokeWidth="5" strokeLinecap="round" /><circle r="58" fill="#cfe4ea" fillOpacity="0.26" stroke={BRASS} strokeWidth="13" /><circle r="62" fill="none" stroke={BRASS_LIT} strokeWidth="3" /><path d="M-36 -10 Q-30 -36 -4 -40" stroke="#fff" strokeWidth="7" fill="none" strokeLinecap="round" opacity="0.75" /></g>

      {/* Tea, going cold. */}
      <ellipse cx="1126" cy="650" rx="78" ry="19" fill={NIGHT} opacity="0.5" /><ellipse cx="1120" cy="640" rx="74" ry="18" fill="#cfc6b4" /><ellipse cx="1120" cy="637" rx="58" ry="12" fill="#a89c88" /><path d="M1082 584 Q1084 634 1106 638 H1134 Q1156 634 1158 584Z" fill="#e9e0cc" /><path d="M1132 638 Q1156 634 1158 584 H1140 Q1142 624 1126 638Z" fill="#a89c88" /><path d="M1157 594 q26 -4 24 16 q-4 18 -30 14" stroke="#cfc6b4" strokeWidth="7" fill="none" /><ellipse cx="1120" cy="584" rx="38" ry="9" fill="#f6efdc" /><ellipse cx="1120" cy="585" rx="32" ry="6.5" fill="#7a4524" /><path d="M1084 606 Q1120 620 1157 606" stroke="#4f6f8f" strokeWidth="4" fill="none" />

      {/* The lamp: a brass foot, a bent neck, a shade. */}
      <g className="desk-glow"><linearGradient id={at('cone')} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffe0a0" stopOpacity="0.4" /><stop offset="1" stopColor="#ffe0a0" stopOpacity="0" /></linearGradient><path d="M786 470 L596 800 H1130 L954 458Z" fill={`url(#${at('cone')})`} /></g>
      <linearGradient id={at('brass')} x1="0" x2="1"><stop offset="0" stopColor="#7a5020" /><stop offset="0.35" stopColor={BRASS_LIT} /><stop offset="0.6" stopColor={BRASS} /><stop offset="1" stopColor="#4a2f16" /></linearGradient>
      <ellipse cx="1012" cy="632" rx="78" ry="17" fill={NIGHT} opacity="0.5" /><path d="M944 614 Q946 632 1008 634 Q1070 632 1072 614Z" fill="#6e4a1e" /><ellipse cx="1008" cy="612" rx="64" ry="15" fill={`url(#${at('brass')})`} /><path d="M988 610 Q994 590 1000 584 H1016 Q1022 590 1028 610 Q1008 618 988 610Z" fill={`url(#${at('brass')})`} />
      <path d="M1008 590 V404 Q1004 318 926 316 Q880 318 872 350" stroke="#5a3a18" strokeWidth="15" fill="none" /><path d="M1006 590 V404 Q1002 322 926 320 Q884 322 875 350" stroke={BRASS_LIT} strokeWidth="5" fill="none" /><path d="M998 478 h20 v14 h-20Z" fill={BRASS_LIT} />
      <path d="M852 356 q18 -20 38 -6 l4 20 h-44Z" fill={BRASS} /><path d="M776 470 Q780 372 862 364 Q950 362 964 456 Q880 486 776 470Z" fill={`url(#${at('brass')})`} /><path d="M796 452 Q804 392 852 380" stroke="#fff0c0" strokeWidth="7" fill="none" strokeLinecap="round" opacity="0.8" />
      <ellipse cx="870" cy="463" rx="95" ry="15" transform="rotate(-4 870 463)" fill="#fff0c0" /><ellipse cx="870" cy="465" rx="70" ry="9" transform="rotate(-4 870 465)" fill="#fffdf0" />

      {/* What the lamp does not reach. */}
      <radialGradient id={at('dark')} gradientUnits="userSpaceOnUse" cx="980" cy="520" r="1000"><stop offset="0.3" stopColor={NIGHT} stopOpacity="0" /><stop offset="1" stopColor={NIGHT} stopOpacity="0.92" /></radialGradient>
      <rect x="-80" y="-60" width="1760" height="1020" fill={`url(#${at('dark')})`} />
    </g>
  );
}
