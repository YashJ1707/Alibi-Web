// The bedroom upstairs: shutters closed, the bed empty, one small lamp left burning.
import type { Place } from '../art.ts';
import { BRASS, BRASS_LIT, Flame, Room, Shadow, range } from '../bits.tsx';
import { mix } from '../light.ts';
import { Boards, Doorway, Glow, INK, PAPER, TEAK, TEAK_DARK, TEAK_LIT } from './parts.tsx';

export const bedroom: Place = {
  props: {
    wardrobe: { x: 64, y: 168, w: 236, h: 480 },
    'bedroom-window': { x: 356, y: 150, w: 190, h: 290 },
    'cash-box': { x: 326, y: 584, w: 196, h: 268 },
    bed: { x: 590, y: 236, w: 460, h: 616 },
    bedside: { x: 1096, y: 432, w: 226, h: 276 },
  },
  exits: { hall: { x: 1404, y: 252, w: 146, h: 366 } },
  paint(light, id) {
    const teak = mix('#483c38', TEAK_LIT, light);
    const teakLow = mix('#362e2e', TEAK, light);
    const dark = mix('#211e22', TEAK_DARK, light);
    const linen = mix('#a3b0b4', '#eceade', light);
    const linenLow = mix('#7f8e94', '#c3c6bc', light);
    const net = mix('#b8c8ca', '#f4f5ec', light);
    const gap = mix('#a9bdb8', '#e6f0e6', light);
    return {
      back: (
        <Room id={id} left={40} right={1560} top={76} bottom={612} wall={mix('#4a585f', '#a3b1ad', light)} wallLow={mix('#3e4b53', '#87979a', light)}
          side={mix('#29343b', '#657578', light)} ceiling={mix('#1d2329', '#5c6666', light)}>
          <path d="M40 588 H1560 V612 H40Z" fill={mix('#5d6b70', '#c3c9be', light)} />

          {/* Wardrobe, shut properly, with a long glass in one door. */}
          <path d="M78 196 H288 V622 H78Z" fill={teakLow} /><path d="M66 176 Q182 150 300 176 V200 H66Z M70 612 H296 V640 H70Z" fill={teak} /><path d="M78 640 h22 v8 h-22Z M266 640 h22 v8 h-22Z" fill={dark} />
          <path d="M90 212 H180 V600 H90Z M188 212 H278 V600 H188Z" fill={teak} stroke={dark} strokeWidth="4" />
          <path d="M104 230 h62 v158 h-62Z M104 408 h62 v174 h-62Z" fill={teakLow} stroke={dark} strokeWidth="3" />
          <path d="M202 236 q32 -18 62 0 V582 H202Z" fill={mix('#6d8488', '#b9cdc8', light)} stroke={dark} strokeWidth="3" /><path d="M212 540 L252 262 M230 562 L258 380" stroke="#eef7f4" strokeWidth="8" opacity="0.35" strokeLinecap="round" />
          <circle cx="172" cy="402" r="5" fill={BRASS_LIT} /><circle cx="196" cy="402" r="5" fill={BRASS_LIT} /><path d="M196 408 v18" stroke={BRASS} strokeWidth="3" />
          <path d="M112 174 v-26 h106 v24Z" fill={mix('#5b4c44', '#8d6a4a', light)} /><path d="M132 148 v24 M196 148 v24" stroke={BRASS} strokeWidth="5" /><path d="M154 148 q10 -12 20 0" stroke={dark} strokeWidth="4" fill="none" />

          {/* Closed shutters: only the slats let the day in. */}
          <path d="M360 432 V156 H542 V432Z" fill={dark} />
          {[374, 455].map((x) => (
            <g key={x}>
              <path d={`M${x} 170 h73 v248 h-73Z`} fill={mix('#3f5450', '#5f8576', light)} />
              {range(15).map((i) => <g key={i}><path d={`M${x + 9} ${182 + i * 15.4} h55 l-3 9 h-49Z`} fill={mix('#50685f', '#7ba48f', light)} /><path d={`M${x + 10} ${193.5 + i * 15.4} h53`} stroke={gap} strokeWidth="2.4" opacity={0.5 + light * 0.4} /></g>)}
            </g>
          ))}
          <path d="M451 170 V418" stroke={gap} strokeWidth="2.5" opacity="0.8" /><path d="M418 292 H486" stroke={INK} strokeWidth="9" strokeLinecap="round" /><path d="M424 292 H478" stroke="#8a9496" strokeWidth="3.5" /><path d="M462 280 v24" stroke={INK} strokeWidth="6" /><circle cx="482" cy="284" r="4" fill="#8a9496" />
          <path d="M346 424 H556 v16 H346Z" fill={teak} /><path d="M352 424 H550" stroke={mix('#8e9a98', '#d8d8c8', light)} strokeWidth="4.5" strokeDasharray="42 3 19 2" />
          <path d="M508 420 q-10 -10 -16 -2 q6 6 16 4 q10 2 16 -4 q-6 -8 -16 2Z" fill="#b8a888" /><path d="M508 414 v9" stroke="#5a4a3a" strokeWidth="2.5" />

          {/* An oil lamp on a bracket, turned low. */}
          <Glow id={`${id}-lamp`} x={1346} y={356} r={220} light={light} o={0.5} />
          <path d="M1346 436 V470 M1326 436 H1366" stroke={dark} strokeWidth="7" strokeLinecap="round" />
          <g transform="translate(78 -114)">
          <path d="M1250 548 q18 8 36 0 l-7 -14 h-22Z" fill={BRASS} /><path d="M1256 534 q-10 -22 12 -30 q22 8 12 30Z" fill={BRASS} /><path d="M1262 504 h12 v-8 h-12Z" fill={BRASS_LIT} /><path d="M1258 496 q-10 -26 4 -56 h12 q14 30 4 56Z" fill="#fff0c8" opacity="0.7" /><path d="M1268 492 q-8 -14 0 -30 q8 16 0 30Z" fill="#ffb84a" />
          </g>

          <Doorway x={1406} y={256} w={142} h={356} light={light}>
            <path d="M1418 268 h118 v344 h-118Z" fill={mix('#4f5f58', '#a7bcae', light)} />
            <path d="M1418 268 h118 v344 h-118Z" fill="#ffcf85" opacity={0.2 - light * 0.1} />
            <path d="M1418 498 H1536 M1432 498 v90 M1454 498 v90 M1476 498 v90 M1498 498 v90 M1520 498 v90" stroke={teak} strokeWidth="6" /><path d="M1418 488 H1536 v12 H1418Z" fill={teak} /><path d="M1418 584 H1536 V612 H1418Z" fill={teakLow} />
            <path d="M1452 320 h54 v68 h-54Z" fill={BRASS} /><path d="M1459 327 h40 v54 h-40Z" fill={mix('#3f5a5c', '#7fa39e', light)} />
            <path d="M1536 268 h-30 l-10 12 V600 l10 12 h30Z" fill={teak} /><path d="M1530 290 l-24 8 v120 l24 4Z M1530 446 l-24 -2 v140 l24 8Z" fill={teakLow} stroke={dark} strokeWidth="2.5" /><circle cx="1503" cy="432" r="4.5" fill={BRASS_LIT} />
          </Doorway>

          {/* A photograph of two children, brother and sister. */}
          <path d="M1162 206 h88 v108 h-88Z" fill={teakLow} /><path d="M1170 214 h72 v92 h-72Z" fill={mix('#9aa39c', '#d9cfb4', light)} />
          <path d="M1182 306 v-32 q0 -12 12 -12 q12 0 12 12 v32Z" fill="#5b4a40" /><circle cx="1194" cy="250" r="9" fill="#a58068" /><path d="M1185 247 q0 -10 9 -10 q9 0 9 10Z" fill="#33261f" /><path d="M1210 306 l4 -26 q8 -10 16 0 l5 26Z" fill="#efe8d6" /><circle cx="1222" cy="264" r="8" fill="#a58068" /><path d="M1213 266 q-2 -13 9 -13 q11 0 9 13 q-4 -8 -9 -8 q-5 0 -9 8Z" fill="#33261f" />
        </Room>
      ),
      mid: (
        <g>
          <Boards id={id} y={612} far={mix('#383639', '#82664b', light)} near={mix('#242326', '#54402f', light)} line={mix('#19181b', '#3a2b21', light)} />
          <path d="M470 700 H1170 L1240 872 H400Z" fill={mix('#36424c', '#6d8088', light)} /><path d="M486 712 H1154 L1214 860 H426Z" fill="none" stroke={mix('#77868c', '#cfd3c6', light)} strokeWidth="4" />
          {/* Thin bars of day from the shutters, along the floor. */}
          <g fill={gap} opacity={0.08 + light * 0.12}>{range(6).map((i) => <path key={i} d={`M${352 - i * 14} ${634 + i * 36} h184 l-6 ${8 + i} h-184Z`} />)}</g>

          {/* The bed, with its net tied back. Nobody in it. */}
          <Shadow x={820} y={786} rx={264} ry={34} />
          <path d="M652 610 V268 H988 V610Z" fill={mix('#3d4a52', '#7d8f93', light)} opacity="0.35" />
          <path d="M664 566 V420 Q664 396 700 392 Q740 346 820 344 Q900 346 940 392 Q976 396 976 420 V566Z" fill={teakLow} stroke={dark} strokeWidth="4" /><path d="M688 560 V426 Q720 420 744 392 Q780 368 820 368 Q860 368 896 392 Q920 420 952 426 V560Z" fill={teak} /><path d="M820 380 V556 M760 398 V556 M880 398 V556" stroke={teakLow} strokeWidth="4" />
          <path d="M656 600 V262 h13 V600Z M971 600 V262 h13 V600Z" fill={dark} />
          {/* Mattress and sheets. */}
          <path d="M668 540 H972 L1026 690 H614Z" fill={linen} /><path d="M614 690 H1026 V758 H614Z" fill={linenLow} /><path d="M614 690 H1026" stroke={linen} strokeWidth="5" />
          <path d="M656 572 H984 L1018 668 H622Z" fill={mix('#94a2a7', '#dfe0d6', light)} /><path d="M654 578 Q820 596 986 576 L990 590 Q820 610 650 592Z" fill={linen} stroke={linenLow} strokeWidth="2" />
          <path d="M700 612 Q760 624 800 606 M850 622 Q900 632 944 614 M720 650 Q790 640 850 654" stroke={linenLow} strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M744 566 Q736 536 752 528 Q820 516 888 528 Q904 536 896 566 Q820 578 744 566Z" fill={mix('#b3bfc1', '#fbfaf0', light)} stroke={linenLow} strokeWidth="2.5" /><path d="M776 548 Q820 558 864 546" stroke={linenLow} strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M604 746 H1036 V776 H604Z" fill={teak} stroke={dark} strokeWidth="3" />
          <path d="M600 806 V240 h18 V806Z M1022 806 V240 h18 V806Z" fill={teak} stroke={dark} strokeWidth="3" /><path d="M596 640 h26 v12 h-26Z M1018 640 h26 v12 h-26Z M596 420 h26 v10 h-26Z M1018 420 h26 v10 h-26Z" fill={dark} />
          <path d="M600 246 H1040 L984 270 H656Z" fill={net} opacity="0.35" /><path d="M596 236 H1044 v12 H596Z" fill={teak} />
          <path d="M604 248 Q720 290 820 262 Q920 290 1036 248 V262 Q920 312 820 282 Q720 312 604 262Z" fill={net} opacity="0.6" />
          <g fill={net} opacity="0.62"><path d="M606 256 Q668 330 640 420 Q626 456 618 462 Q660 560 642 726 Q622 736 604 726Z" /><path d="M1034 256 Q972 330 1000 420 Q1014 456 1022 462 Q980 560 998 726 Q1018 736 1036 726Z" /></g>
          <path d="M616 268 Q650 350 622 452 M624 474 Q640 580 626 718 M1024 268 Q990 350 1018 452 M1016 474 Q1000 580 1014 718" stroke={linenLow} strokeWidth="2.5" fill="none" opacity="0.8" /><path d="M604 458 h34 M1002 458 h34" stroke={mix('#5a7186', '#6f8ca6', light)} strokeWidth="9" strokeLinecap="round" />
          {/* One pillow on the floor, square to the bed. */}
          <Shadow x={820} y={846} rx={98} ry={11} />
          <path d="M734 838 Q724 806 742 798 Q820 786 898 798 Q916 806 906 838 Q900 850 820 850 Q740 850 734 838Z" fill={mix('#b3bfc1', '#fbfaf0', light)} stroke={linenLow} strokeWidth="3" /><path d="M744 832 Q820 842 896 832" stroke={linenLow} strokeWidth="2.5" fill="none" /><path d="M742 800 l10 8 M898 800 l-10 8" stroke={linenLow} strokeWidth="2.5" />

          {/* An iron box on a chair, with a label tied to it. */}
          <Shadow x={424} y={842} rx={96} />
          <path d="M358 842 L364 742 M490 842 L484 742 M378 800 V742 M470 800 V742" stroke={dark} strokeWidth="10" strokeLinecap="round" /><path d="M364 808 H484" stroke={dark} strokeWidth="6" />
          <path d="M366 726 V600 M482 726 V600" stroke={teakLow} strokeWidth="11" strokeLinecap="round" /><path d="M362 600 Q424 580 486 600 V622 Q424 604 362 622Z" fill={teak} /><path d="M366 648 Q424 634 482 648" stroke={teakLow} strokeWidth="8" fill="none" />
          <path d="M362 716 H486 L496 742 H352Z" fill={mix('#8a7f66', '#d3b67c', light)} /><path d="M352 742 H496 v10 H352Z" fill={teakLow} />
          <path d="M374 672 H474 V730 H374Z" fill="#2e3338" /><path d="M374 672 L382 656 H466 L474 672Z" fill="#59636a" /><path d="M374 680 H474" stroke="#171a1e" strokeWidth="3" /><path d="M374 672 h7 v58 h-7Z M467 672 h7 v58 h-7Z" fill="#454d54" /><path d="M408 656 q0 -13 16 -13 q16 0 16 13" stroke="#171a1e" strokeWidth="5" fill="none" />
          <circle cx="424" cy="698" r="10" fill={BRASS} /><path d="M424 694 v9" stroke="#171a1e" strokeWidth="4" strokeLinecap="round" />
          <path d="M440 650 Q470 660 478 690" stroke="#a8453c" strokeWidth="3" fill="none" /><path d="M468 690 l12 -6 l12 8 l-4 44 l-26 -3Z" fill={PAPER} stroke="#8b8a7e" strokeWidth="1.6" /><path d="M471 703 l15 2 M470 711 l15 2 M469 719 l10 1" stroke="#4c5058" strokeWidth="2" />
          {/* A fine chain laid beside it. */}
          <path d="M384 738 Q396 746 410 738 T436 738 T458 740" stroke={BRASS_LIT} strokeWidth="3" fill="none" strokeDasharray="4 2" />

          {/* The bedside table. */}
          <Shadow x={1208} y={702} rx={106} />
          <path d="M1124 590 h12 l-4 112 h-7Z M1292 590 h-12 l4 112 h7Z" fill={dark} /><path d="M1132 566 H1284 V626 H1132Z" fill={teakLow} /><path d="M1146 580 H1270 V614 H1146Z" fill={teak} stroke={dark} strokeWidth="3" /><circle cx="1208" cy="597" r="6" fill={BRASS_LIT} /><path d="M1130 664 H1286 v9 H1130Z" fill={teak} />
          <path d="M1126 534 H1290 L1312 562 H1104Z" fill={mix('#66564c', '#b17c4a', light)} /><path d="M1104 562 H1312 v12 H1104Z" fill={teak} />
          <g transform="translate(6 -8)"><path d="M1118 552 v-34 h22 v34Z" fill="#dfeff0" opacity="0.55" stroke="#eef7f6" strokeWidth="2.5" /><path d="M1119 534 h20 v17 h-20Z" fill="#b9d6d8" opacity="0.7" /></g>
          {/* A stand for a watch: a little hook over a velvet pad. */}
          <g transform="translate(-78 -16)">
          <path d="M1232 560 h30 l-3 -7 h-24Z" fill={dark} /><path d="M1236 553 V514 q0 -10 11 -10 q11 0 11 9" stroke={BRASS} strokeWidth="4.5" fill="none" /><path d="M1238 526 q9 -5 18 0 v22 h-18Z" fill="#74263b" /><path d="M1258 512 v7 q-1 4 -5 3" stroke={BRASS_LIT} strokeWidth="3.5" fill="none" />
          </g>
          <g transform="translate(38 0)">
          {/* The thick book, with something long in it for a bookmark. */}
          <path d="M1156 534 l56 -4 l22 4 l-3 12 l-72 2Z" fill="#f5efda" stroke="#8b8a7e" strokeWidth="1.5" transform="translate(16 -8)" />
          <path d="M1152 552 V526 H1226 V552Z" fill="#33594f" /><path d="M1156 547 V531 H1229 V547Z" fill={PAPER} /><path d="M1158 535 h70 M1158 540 h70 M1158 544 h70" stroke="#b3ab98" strokeWidth="1.4" /><path d="M1150 522 H1228 v7 H1150Z M1150 548 H1228 v7 H1150Z" fill="#3f6e61" /><path d="M1150 522 q-7 16 0 33 h6 V522Z" fill="#294a41" />
          <path d="M1198 529 L1258 520 L1262 533 L1200 541Z" fill="#fbf6e2" stroke="#8b8a7e" strokeWidth="1.6" /><path d="M1244 523 l10 -1.5 l2 8 l-10 1.5Z" fill="#a8453c" />
          </g>
          {/* His spectacles, folded on a handwritten list. */}
          <path d="M1122 547 L1180 545 L1185 560 L1115 562Z" fill={PAPER} stroke="#8b8a7e" strokeWidth="1.5" /><path d="M1128 550 h16 M1160 548 h16 M1126 554 h50 M1123 558 h38" stroke="#5b5d68" strokeWidth="1.5" />
          <g fill="#dfeef0" fillOpacity="0.5" stroke={INK} strokeWidth="2.8"><ellipse cx="1139" cy="554" rx="11" ry="5.5" /><ellipse cx="1165" cy="553" rx="11" ry="5.5" /><path d="M1150 553 q2 -3 4 0 M1130 550 L1166 546 M1174 549 L1138 547" fill="none" /></g>

          {/* A small lamp on the floor by the bed, and a few white flowers. */}
          <path d="M1086 806 h54 l-7 16 h-40Z" fill={teak} />
          <path d="M1096 806 v-26 h20 v26Z" fill="#dfeff0" opacity="0.5" stroke="#eef7f6" strokeWidth="2" /><path d="M1098 794 h16 v11 h-16Z" fill="#e7b64a" opacity="0.8" /><Flame x={1106} y={792} s={0.55} light={light} />
          <g fill={PAPER}><circle cx="1126" cy="802" r="5" /><circle cx="1133" cy="805" r="4.5" /><circle cx="1129" cy="796" r="4" /></g>
        </g>
      ),
      front: (
        <g>
          <path d="M-80 -60 H20 Q44 240 14 560 L-80 600Z" fill={mix('#141a20', '#3d4a4e', light)} /><path d="M-10 -60 Q14 240 -14 570" stroke={mix('#242d34', '#5c6c6e', light)} strokeWidth="8" fill="none" />
        </g>
      ),
    };
  },
};
