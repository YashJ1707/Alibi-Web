// The study on the first floor, with police tape across the near corners.
import type { Place } from '../art.ts';
import { BRASS, BRASS_LIT, Box, Floor, Room, Shadow, Strand, Toran, WOOD, WOOD_DARK, WOOD_LIT, range } from '../bits.tsx';
import { mix } from '../light.ts';

const SPINES = ['#7a2f2b', '#2f4a5e', '#8a6a2c', '#3f5a3c', '#5c3550', '#9a4a2a'];

/** A shelf of books standing on y between x and x+w. */
function Books({ x, y, w, seed }: { x: number; y: number; w: number; seed: number }) {
  const books = [];
  for (let at = x, i = 0; at < x + w - 12; i += 1) {
    const width = 11 + ((i * 7 + seed * 5) % 11);
    const height = 56 + ((i * 13 + seed * 11) % 26);
    books.push(
      <g key={i}>
        <path d={`M${at} ${y} v-${height} h${width} v${height}Z`} fill={SPINES[(i + seed * 2) % SPINES.length]} />
        <path d={`M${at + 2} ${y - height + 9} h${width - 4} M${at + 2} ${y - 14} h${width - 4}`} stroke="#d6ae5c" strokeWidth="2.5" />
      </g>,
    );
    at += width + 2;
  }
  return <g>{books}</g>;
}

function Tape({ x1, y1, x2, y2 }: { x1: number; y1: number; x2: number; y2: number }) {
  const length = Math.hypot(x2 - x1, y2 - y1);
  return (
    <g transform={`translate(${x1} ${y1}) rotate(${(Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI})`}>
      <path d={`M0 6 H${length} v30 H0Z`} fill="#000" opacity="0.25" />
      <path d={`M0 -18 H${length} v34 H0Z`} fill="#f0c32c" />
      {range(Math.floor(length / 52)).map((i) => <path key={i} d={`M${i * 52} 16 l20 -34 h14 l-20 34Z`} fill="#1c1822" />)}
      <path d={`M0 -18 H${length} M0 16 H${length}`} stroke="#8a6c12" strokeWidth="2" />
    </g>
  );
}

export const study: Place = {
  props: {
    bookshelf: { x: 112, y: 196, w: 290, h: 440 },
    'study-window': { x: 632, y: 160, w: 260, h: 286 },
    photograph: { x: 952, y: 180, w: 136, h: 180 },
    desk: { x: 868, y: 452, w: 344, h: 270 },
    'desk-floor': { x: 530, y: 735, w: 350, h: 122 },
    printer: { x: 1234, y: 500, w: 160, h: 200 },
  },
  exits: {
    terrace: { x: 448, y: 270, w: 138, h: 345 },
    courtyard: { x: 1420, y: 270, w: 136, h: 390 },
  },
  paint(light, id) {
    const wall = mix('#2f3f57', '#8fae9c', light);
    return {
      back: (
        <Room id={id} left={90} right={1510} top={82} bottom={610} wall={wall} wallLow={mix('#27344a', '#6f8c7c', light)}
          side={mix('#212c40', '#5d776c', light)} ceiling={mix('#1b1828', '#4f3628', light)}>
          {/* Teak panelling below a rail. */}
          <path d="M90 470 H1510 V610 H90Z" fill={mix('#2c1e2a', '#6a432c', light)} />
          <path d={range(15).map((i) => `M${104 + i * 96} 486 h68 v104 h-68Z`).join(' ')} fill="none" stroke={WOOD_DARK} strokeWidth="4" />
          <path d="M90 462 H1510 v12 H90Z" fill={WOOD_LIT} />

          {/* Window. */}
          <path d="M640 472 V250 Q646 168 762 160 Q878 168 884 250 V472Z" fill={WOOD_DARK} />
          <linearGradient id={`${id}-out`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={mix('#18204a', '#8ec2e2', light)} />
            <stop offset="1" stopColor={mix('#8a5c7e', '#ffe2a6', light)} />
          </linearGradient>
          <path d="M660 452 V252 Q668 188 762 182 Q856 188 864 252 V452Z" fill={`url(#${id}-out)`} />
          <path d="M660 360 H864 V452 H660Z" fill={mix('#342c4a', '#bd8a68', light)} />
          <path d="M660 344 H864 V362 H660Z" fill={mix('#251f38', '#8a5c48', light)} />
          <path d={`${range(9).map((i) => `M${670 + i * 23} 344 v-20`).join(' ')} M660 324 H864`} stroke={mix('#251f38', '#8a5c48', light)} strokeWidth="5" fill="none" />
          <path d="M796 312 v-40 q26 -10 52 0 v40Z M800 312 v12 M844 312 v12" fill="#262433" stroke="#262433" strokeWidth="5" />
          <path d="M686 452 V392 q20 -22 40 0 v60Z M760 452 V392 q20 -22 40 0 v60Z" fill={mix('#1b1730', '#6c4438', light)} />
          <path d="M762 182 V452 M660 262 H864" stroke={WOOD_DARK} strokeWidth="8" />
          <path d="M660 252 L632 262 V462 L660 452Z M864 252 L892 262 V462 L864 452Z" fill={WOOD_LIT} />
          <path d="M624 456 H900 v18 H624Z" fill={WOOD_LIT} />
          <g className="sway"><path d="M622 168 Q680 190 656 300 Q642 390 650 470 H612 V180Z" fill="#8c3d34" /><path d="M632 190 Q660 250 632 460" stroke="#6c2c28" strokeWidth="6" fill="none" /></g>
          <g className="sway"><path d="M902 168 Q844 190 868 300 Q882 390 874 470 H912 V180Z" fill="#8c3d34" /><path d="M892 190 Q864 250 892 460" stroke="#6c2c28" strokeWidth="6" fill="none" /></g>
          <path d="M600 170 H924" stroke={BRASS} strokeWidth="7" strokeLinecap="round" />

          {/* The garlanded photograph. */}
          <path d="M1020 164 L972 214 M1020 164 L1068 214" stroke="#2b2028" strokeWidth="2" />
          <path d="M964 208 h112 v140 h-112Z" fill={BRASS} />
          <path d="M974 218 h92 v120 h-92Z" fill={mix('#8a7c80', '#e8dcc4', light)} />
          <path d="M984 338 q4 -46 36 -46 q32 0 36 46Z" fill="#7c4658" />
          <path d="M1008 293 Q986 298 980 338 H1010 Q1014 312 1008 293Z M1032 293 Q1054 298 1060 338 H1030 Q1026 312 1032 293Z" fill="#22805a" />
          <path d="M1008 293 Q1014 312 1010 338 M1032 293 Q1026 312 1030 338" stroke="#e6b84a" strokeWidth="5" fill="none" />
          <ellipse cx="1020" cy="268" rx="22" ry="27" fill="#b98566" />
          <path d="M996 268 q-4 -38 24 -38 q28 0 24 38 q-6 -26 -24 -26 q-18 0 -24 26Z" fill="#2a1c1c" />
          <circle cx="1020" cy="256" r="3" fill="#9a2430" />
          <Toran from={958} to={1082} y={214} sag={62} size={8} leaves={false} />
          <Strand x={1020} y={340} len={22} size={6} />

          {/* Stair door. */}
          <path d="M452 612 V306 Q456 278 517 274 Q578 278 582 306 V612Z" fill={WOOD_DARK} />
          <path d="M466 610 V310 Q472 292 517 288 Q562 292 568 310 V610Z" fill={mix('#141530', '#5a4850', light)} />
          {range(8).map((i) => (
            <g key={i}>
              <path d={`M${468 + i * 5} ${608 - i * 30} H${566 - i * 5} v-16 H${468 + i * 5}Z`} fill={mix('#3a2b40', '#9a6c4a', light)} />
              <path d={`M${468 + i * 5} ${592 - i * 30} H${566 - i * 5}`} stroke={mix('#8c6a7c', '#ffd596', light)} strokeWidth="4" opacity={0.4 + i * 0.08} />
            </g>
          ))}
          <path d="M486 372 Q490 312 517 308 Q544 312 548 372Z" fill={mix('#6a6aa8', '#fff0c4', light)} opacity="0.85" />

          {/* Bookshelf. */}
          <Box x={126} y={210} w={262} h={418} d={0.06} front={WOOD_DARK} top={WOOD_LIT} side={WOOD} />
          <path d="M140 224 H374 V612 H140Z" fill={mix('#1a1018', '#3a2418', light)} />
          {[300, 394, 488, 582].map((y, i) => (
            <g key={y}>
              <Books x={146 + (i % 2) * 8} y={y} w={i === 2 ? 150 : 222} seed={i + 1} />
              <path d={`M136 ${y} h242 v12 h-242Z`} fill={WOOD_LIT} />
            </g>
          ))}
          <path d="M306 488 l46 -12 l8 10 l-48 14Z M308 488 h60 v-14 h-60Z" fill="#6a5a3c" />
          <path d="M118 196 H396 v18 H118Z M122 610 h270 v20 H122Z" fill={WOOD} />
          <ellipse cx="208" cy="196" rx="30" ry="7" fill={BRASS} />
          <circle cx="208" cy="174" r="20" fill={BRASS} />
          <path d="M196 162 q12 -10 24 4" stroke={BRASS_LIT} strokeWidth="4" fill="none" />

          {/* The door down to the courtyard. */}
          <path d="M1422 640 V304 Q1426 278 1488 274 Q1550 278 1554 304 V664Z" fill={WOOD_DARK} />
          <path d="M1436 640 V308 Q1442 292 1488 288 Q1534 292 1540 308 V658Z" fill={mix('#141028', '#4a3438', light)} />
          <path d="M1540 308 L1488 334 V628 L1540 658Z" fill={WOOD} />
          <path d="M1500 346 l28 -14 v130 l-28 10Z M1500 490 l28 -6 v130 l-28 -8Z" fill="none" stroke={WOOD_DARK} strokeWidth="4" />
          <circle cx="1498" cy="482" r="5" fill={BRASS} />
        </Room>
      ),
      mid: (
        <g>
          <Floor id={id} y={610} far={mix('#3a2a3c', '#8a5c40', light)} near={mix('#1f1626', '#4c2e24', light)} line={mix('#120c18', '#2e1a14', light)} cols={16} />
          {/* Durrie under the desk. */}
          <path d="M520 668 H1210 L1330 868 H410Z" fill={mix('#46213a', '#93352e', light)} />
          <path d="M540 682 H1190 L1292 852 H448Z" fill="none" stroke="#d9a441" strokeWidth="6" />
          <path d="M562 696 H1168 L1254 836 H486Z" fill="none" stroke={mix('#23324a', '#2f5660', light)} strokeWidth="10" />

          {/* The beam from the window, with dust in it. */}
          <path d="M668 196 L856 196 L760 880 L310 880Z" fill={mix('#8c96e8', '#ffdc96', light)} opacity={0.07 + light * 0.13} />
          <g fill={mix('#c8ceff', '#fff0c0', light)}>
            {range(26).map((i) => (
              <circle key={i} className="mote" style={{ animationDelay: `-${(i * 7) % 11}s` }}
                cx={720 - ((i * 37) % 290) * 0.9 + ((i * 53) % 90)} cy={260 + ((i * 97) % 480)} r={1.4 + (i % 3) * 0.8} opacity={0.3 + (i % 4) * 0.14} />
            ))}
          </g>

          {/* Printer on its side table. */}
          <Shadow x={1310} y={696} rx={96} />
          <path d="M1250 610 v82 M1368 610 v82 M1270 600 v62 M1348 600 v62" stroke={WOOD_DARK} strokeWidth="11" />
          <Box x={1240} y={598} w={138} h={20} d={0.08} front={WOOD} top={WOOD_LIT} side={WOOD_DARK} />
          <path d="M1280 550 L1288 510 h56 l8 40Z" fill="#f2eee4" />
          <Box x={1254} y={546} w={112} h={50} d={0.07} front="#8e8c96" top="#b4b2ba" side="#66646e" />
          <path d="M1270 572 h80 v10 h-80Z" fill="#2a2830" />
          <path d="M1274 578 h72 l8 16 h-88Z" fill="#fbf8f0" />
          <path d="M1282 584 h52 M1282 589 h38" stroke="#77747c" strokeWidth="2" />
          <circle cx="1350" cy="559" r="4" fill="#7be08a" />

          {/* Chair. */}
          <Shadow x={825} y={712} rx={66} />
          <g stroke={WOOD_DARK} strokeLinecap="round" fill="none">
            <path d="M778 708 L790 640 M868 694 L856 636 M806 690 L810 640" strokeWidth="11" />
            <path d="M786 640 L770 500 M848 632 L838 492" strokeWidth="13" />
            <path d="M770 506 Q804 490 838 498 M778 560 L842 552" strokeWidth="16" stroke={WOOD} />
          </g>
          <path d="M778 634 L858 624 L874 646 L792 658Z" fill="#6c2c28" />

          {/* The teak desk. */}
          <Shadow x={1045} y={716} rx={188} />
          <Box x={894} y={578} w={300} h={22} d={0.16} front={WOOD_LIT} top={mix('#6a3c2c', '#a5663a', light)} side={WOOD} />
          <Box x={908} y={600} w={92} h={114} d={0.08} front={WOOD} top={WOOD} side={WOOD_DARK} />
          <path d="M918 612 h72 v26 h-72Z M918 646 h72 v26 h-72Z M918 680 h72 v26 h-72Z" fill="none" stroke={WOOD_DARK} strokeWidth="4" />
          <path d="M940 625 h28 M940 659 h28 M940 693 h28" stroke={BRASS} strokeWidth="5" />
          <path d="M1164 600 h18 v112 h-18Z M1120 596 h13 v72 h-13Z" fill={WOOD_DARK} />
          {/* Papers, reading glasses, a pen stand. */}
          <path d="M918 570 l70 -8 l10 14 l-72 6Z" fill="#e9e0c8" />
          <path d="M1022 562 l72 -4 l8 18 l-78 3Z" fill="#e9e0c8" />
          <path d="M1006 580 L1016 558 Q1034 552 1050 558 Q1066 552 1082 558 L1094 578 Q1072 574 1051 580 Q1028 576 1006 580Z" fill="#6e2430" />
          <path d="M1011 576 L1019 556 Q1035 550 1050 556 Q1065 550 1080 556 L1089 574 Q1070 570 1051 576 Q1030 572 1011 576Z" fill="#fbf3dd" />
          <path d="M1050 556 V576 M1024 561 h18 M1022 566 h20 M1058 561 h18 M1059 566 h12" stroke="#8d8576" strokeWidth="2" />
          <g stroke="#2a2430" strokeWidth="3" fill="#cfe0ee" fillOpacity="0.55"><ellipse cx="1062" cy="555" rx="13" ry="7" /><ellipse cx="1096" cy="553" rx="13" ry="7" /><path d="M1075 555 h8 M1049 553 l-6 -9 M1109 551 l4 -9" fill="none" /></g>
          {/* Shade between the drawers and the far leg, and what is in it. */}
          <path d="M1002 600 H1164 V690 L1120 668 H1002Z" fill="#140d1c" opacity="0.62" />
          <path d="M1036 680 Q1028 660 1036 638 Q1050 646 1054 657 L1064 654 L1072 657 L1092 656 Q1092 648 1100 645 Q1106 658 1101 672 Q1094 670 1092 663 L1072 664 L1064 667 L1054 664 Q1050 676 1036 680Z M1103 656 q14 -2 18 3 q-6 5 -18 4Z" fill={mix('#4a3428', '#7d5a2c', light)} />
          <path d="M1136 572 v-28 h24 v28Z" fill={BRASS} />
          <path d="M1143 546 l-8 -34 M1150 546 l4 -38 M1156 546 l14 -28" stroke="#2a2430" strokeWidth="4" strokeLinecap="round" />
          <path d="M1100 540 v30 q14 6 28 0 v-30Z" fill="#dfe6ea" opacity="0.5" />

          {/* Chalk outline and loose sheets. */}
          <g fill="none" stroke="#f4f1e8" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" opacity="0.85" strokeDasharray="20 9" transform="translate(1426 0) scale(-1 1)">
            <ellipse cx="584" cy="792" rx="30" ry="19" />
            <path d="M614 784 Q640 772 668 778 L712 756 Q728 750 732 762 L706 786 L770 788 L852 766 Q872 766 866 780 L800 808 L866 828 Q872 846 852 844 L762 824 L696 822 L668 846 Q650 856 646 844 L656 818 Q634 816 612 802" />
          </g>
          <path d="M890 800 l52 -10 l12 26 l-52 10Z M936 838 l48 4 l-8 22 l-48 -6Z" fill="#e9e0c8" opacity="0.9" />
        </g>
      ),
      front: (
        <g>
          <Tape x1={-80} y1={640} x2={350} y2={960} />
          <Tape x1={1680} y1={690} x2={1310} y2={960} />
          <Tape x1={-80} y1={96} x2={300} y2={-60} />
          <path d="M-80 -60 H34 Q70 260 26 520 L-80 560Z" fill={mix('#100c1a', '#4a1f20', light)} />
          <path d="M1680 -60 H1566 Q1546 160 1576 300 L1680 340Z" fill={mix('#100c1a', '#4a1f20', light)} />
        </g>
      ),
    };
  },
};
