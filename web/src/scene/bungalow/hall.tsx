// The hall: black and white tiles, a staircase, and everything turned over with great care.
import type { Place } from '../art.ts';
import { BRASS, BRASS_LIT, Room, Shadow, range } from '../bits.tsx';
import { mix } from '../light.ts';
import { Bundle, Doorway, INK, PAPER, Pendant, Picture, PulledDrawers, RainGlass, TEAK, TEAK_DARK, TEAK_LIT, Tiles, Wainscot } from './parts.tsx';

const STEPS = 10;
const step = (i: number) => ({ x: 1046 + i * 36, y: 612 - i * 34.4 });

export const hall: Place = {
  props: {
    // People stand just behind the two things on the floor, so their names hang lower.
    clock: { x: 404, y: 178, w: 108, h: 440 },
    stairs: { x: 1024, y: 262, w: 376, h: 352 },
    'tool-bag': { x: 404, y: 722, w: 178, h: 132, lift: -44 },
    bundle: { x: 676, y: 714, w: 248, h: 146, lift: -44 },
    'hall-table': { x: 1110, y: 630, w: 290, h: 228 },
  },
  exits: {
    pantry: { x: 56, y: 262, w: 140, h: 352, lift: 42 },
    office: { x: 226, y: 262, w: 150, h: 352 },
    bedroom: { x: 1414, y: 116, w: 142, h: 164 },
    'drawing-room': { x: 1418, y: 344, w: 138, h: 280 },
  },
  paint(light, id) {
    const teak = mix('#4c3c34', TEAK_LIT, light);
    const teakLow = mix('#382d2a', TEAK, light);
    const dark = mix('#221d1f', TEAK_DARK, light);
    return {
      back: (
        <Room id={id} left={40} right={1560} top={70} bottom={612} wall={mix('#3c524e', '#8ea79a', light)} wallLow={mix('#33463f', '#758f82', light)}
          side={mix('#29383a', '#5f786c', light)} ceiling={mix('#1d2426', '#4d5650', light)} beams={false}>
          <path d="M40 70 H1560 v14 H40Z" fill={mix('#5b6a64', '#c8d0c0', light)} />
          <path d="M40 90 H1560 v5 H40Z" fill={mix('#46554f', '#a5b3a2', light)} />
          <Wainscot left={40} right={1560} top={396} bottom={612} step={76} light={light} />

          {/* A tall window on the rain. */}
          <g transform="translate(34 0)">
          <path d="M694 430 V222 Q700 116 800 112 Q900 116 906 222 V430Z" fill={dark} />
          <clipPath id={`${id}-arch`}><path d="M708 418 V224 Q716 130 800 126 Q884 130 892 224 V418Z" /></clipPath>
          <g clipPath={`url(#${id}-arch)`}><RainGlass id={`${id}-win`} x={704} y={122} w={192} h={300} light={light} seed={2} /></g>
          <path d="M704 226 H896 M800 126 V420 M752 226 V420 M848 226 V420 M704 322 H896 M800 226 L732 158 M800 226 L868 158" stroke={dark} strokeWidth="6" fill="none" />
          <path d="M766 226 Q768 194 800 192 Q832 194 834 226Z" fill="#c9a24c" opacity="0.85" stroke={dark} strokeWidth="5" />
          <path d="M680 424 H920 v14 H680Z" fill={teak} />
          </g>

          {/* The way to the pantry: green baize and brass studs. */}
          <Doorway x={58} y={266} w={136} h={346} light={light}>
            <path d="M70 278 h112 v334 h-112Z" fill={mix('#24423a', '#3f7560', light)} />
            <path d="M80 290 h92 v308 h-92Z" fill="none" stroke={BRASS_LIT} strokeWidth="4.5" strokeDasharray="0.5 11.5" strokeLinecap="round" />
            <path d="M94 330 a32 32 0 0 1 64 0 a32 32 0 0 1 -64 0" fill={mix('#d8a858', '#cfdcd4', light)} stroke={BRASS} strokeWidth="6" />
            <path d="M126 298 v64 M94 330 h64" stroke={BRASS} strokeWidth="3" />
            <path d="M158 430 h16 v52 h-16Z" fill={BRASS} />
            <path d="M80 570 h92 v28 h-92Z" fill={BRASS} opacity="0.85" />
          </Doorway>

          {/* The office, seen through its glass door. */}
          <Doorway x={228} y={266} w={146} h={346} light={light}>
            <path d="M240 278 h122 v334 h-122Z" fill={teak} />
            <path d="M252 290 h98 v270 h-98Z" fill={mix('#728f82', '#bcd0c0', light)} />
            <path d="M252 470 h98 v90 h-98Z" fill={mix('#3d4c46', '#6f8174', light)} />
            <path d="M266 306 h30 v40 h-30Z" fill={PAPER} /><path d="M266 306 h30 v10 h-30Z" fill="#a8453c" />
            <path d="M312 318 h38 v152 h-38Z" fill={teakLow} /><path d="M312 356 h38 M312 394 h38 M312 432 h38" stroke={dark} strokeWidth="3" />
            <path d="M252 456 h62 v14 h-62Z M258 470 h9 v66 h-9Z M296 470 h9 v66 h-9Z" fill={teakLow} />
            <path d="M268 456 v-9 h26 v9Z M272 447 l3 -16 h14 l4 16Z" fill={INK} />
            <path d="M262 552 L334 296 M282 556 L346 330" stroke="#f3fbf6" strokeWidth="9" opacity="0.28" strokeLinecap="round" />
            <path d="M352 430 h10 v34 h-10Z" fill={BRASS} /><circle cx="348" cy="446" r="7" fill={BRASS_LIT} />
          </Doorway>

          {/* Pictures, all quite straight. */}
          <Picture x={536} y={176} w={120} h={92} fill={mix('#3f5a5c', '#93b1ac', light)}>
            <path d="M544 236 Q580 224 648 238 V260 H544Z" fill={mix('#2d4a4a', '#5a8580', light)} />
            <path d="M590 238 v-38 l24 36Z M586 238 v-28 l-16 26Z M568 240 h52 l-8 9 h-38Z" fill={PAPER} />
          </Picture>
          <Picture x={962} y={176} w={96} h={124} fill={mix('#4a4440', '#8d7a5c', light)}>
            <g transform="translate(28 0)"><path d="M950 292 q2 -44 32 -46 q30 2 32 46Z" fill="#74263b" /><path d="M974 248 L982 276 L990 248Z" fill={PAPER} /><ellipse cx="982" cy="228" rx="16" ry="20" fill="#b98a68" />
            <path d="M964 230 q-3 -12 4 -16 M1000 230 q3 -12 -4 -16 M969 238 q13 -8 26 0" stroke="#ece8e8" strokeWidth="5" fill="none" strokeLinecap="round" /></g>
          </Picture>

          {/* The low chest: every drawer out by the same amount, its ornaments laid down in a row. */}
          <g transform="translate(34 0)">
          <PulledDrawers x={724} y={502} w={196} h={104} n={2} light={light} pull={22} />
          <path d="M712 490 h220 v14 h-220Z" fill={teak} />
          {range(3).map((i) => (
            <g key={i} transform={`translate(${742 + i * 62} 482)`}>
              <path d="M0 -8 v16 M0 0 h36 M36 -5 v10 M12 -4 v8 M24 -4 v8" stroke={BRASS_LIT} strokeWidth="6" strokeLinecap="round" fill="none" />
              <path d="M39 0 h13" stroke={PAPER} strokeWidth="6" />
            </g>
          ))}
          </g>

          {/* Grandfather clock. */}
          <path d="M410 612 V232 Q412 184 458 180 Q504 184 506 232 V612Z" fill={dark} />
          <path d="M416 604 V320 H500 V604Z" fill={teakLow} />
          <path d="M416 318 V234 Q420 192 458 190 Q496 192 500 234 V318Z" fill={teak} />
          <circle cx="458" cy="252" r="37" fill={BRASS} /><circle cx="458" cy="252" r="31" fill={PAPER} />
          <path d={range(12).map((i) => { const a = (i * Math.PI) / 6; return `M${458 + Math.sin(a) * 28} ${252 - Math.cos(a) * 28} L${458 + Math.sin(a) * 23} ${252 - Math.cos(a) * 23}`; }).join(' ')} stroke={INK} strokeWidth="3" />
          <path d="M458 252 H442 M458 252 V229" stroke={INK} strokeWidth="4" strokeLinecap="round" /><circle cx="458" cy="252" r="3.5" fill={INK} />
          <path d="M400 308 h116 v12 h-116Z M396 596 h124 v18 h-124Z M402 516 h112 v10 h-112Z" fill={teak} />
          <path d="M432 336 h52 v164 h-52Z" fill="#14191c" stroke={BRASS} strokeWidth="3" />
          <path d="M458 338 V452 M442 338 v62 M474 338 v78" stroke={BRASS} strokeWidth="3" />
          <circle cx="458" cy="460" r="17" fill={BRASS} /><path d="M447 454 q8 -9 17 -3" stroke="#fff0c0" strokeWidth="3" fill="none" />
          <path d="M436 394 h12 v32 h-12Z M468 410 h12 v32 h-12Z" fill={BRASS_LIT} />
          <path d="M434 476 h32 v21 h-32Z" fill={PAPER} /><path d="M438 482 h22 M438 487 h24 M438 492 h12" stroke="#5a5a5e" strokeWidth="1.6" />
          <path d="M432 540 h52 v46 h-52Z" fill="none" stroke={dark} strokeWidth="4" />

          {/* The landing, and the door on it. */}
          <path d="M1404 268 H1560 V328 H1404Z" fill={teakLow} /><path d="M1398 262 H1560 v12 H1398Z" fill={teak} />
          <path d="M1410 96 H1560 V262 H1410Z" fill={mix('#2b3a3b', '#6a8377', light)} />
          <path d="M1446 262 V124 H1540 V262Z" fill={dark} />
          <path d="M1455 262 V133 H1531 V262Z" fill={teak} />
          <path d="M1465 146 h24 v44 h-24Z M1498 146 h24 v44 h-24Z M1465 202 h24 v50 h-24Z M1498 202 h24 v50 h-24Z" fill={teakLow} stroke={dark} strokeWidth="3" />
          <circle cx="1524" cy="200" r="4.5" fill={BRASS_LIT} />

          {/* The drawing room, under the landing: lamplight and a big chair. */}
          <Doorway x={1422} y={346} w={132} h={270} light={light}>
            <path d="M1434 358 h108 v258 h-108Z" fill={mix('#c08a4c', '#d9b98a', light)} />
            <path d="M1434 358 h108 v90 h-108Z" fill={mix('#6a5038', '#a98a68', light)} />
            <path d="M1434 572 h108 v44 h-108Z" fill={mix('#5a3030', '#8f4a42', light)} />
            <path d="M1474 588 v-62 q0 -28 28 -28 q30 0 30 28 v62Z" fill={mix('#365a52', '#5d8f80', light)} /><path d="M1464 546 h16 v42 h-16Z M1526 546 h14 v42 h-14Z" fill={mix('#2b4a44', '#4b7a6d', light)} />
            <path d="M1452 588 V440" stroke={BRASS} strokeWidth="5" /><path d="M1436 442 l8 -34 h18 l8 34Z" fill="#ffdc96" />
            <path d="M1434 358 h20 v258 h-20Z" fill={teakLow} /><path d="M1448 480 v18" stroke={BRASS_LIT} strokeWidth="5" />
          </Doorway>

          {/* The staircase. */}
          <path d={`M1046 612 ${range(STEPS).map((i) => `V${step(i + 1).y} H${step(i + 1).x}`).join(' ')} V612Z`} fill={teakLow} />
          <path d="M1128 612 L1398 356 V612Z" fill={mix('#2b2526', '#573722', light)} />
          {range(5).map((i) => <path key={i} d={`M${1180 + i * 44} ${600} V${588 - i * 42 + 0} l28 -26 V600Z`} fill="none" stroke={teakLow} strokeWidth="4" />)}
          {range(STEPS).map((i) => {
            const { x } = step(i);
            const y = step(i + 1).y;
            return (
              <g key={i}>
                <path d={`M${x - 6} ${y - 4} h48 v9 h-48Z`} fill={mix('#7d6450', '#c08a50', light)} />
                {/* Trodden pale in the middle, all but one. */}
                {i !== 6 && <path d={`M${x + 4} ${y - 3} h24`} stroke={mix('#a99a86', '#ecca94', light)} strokeWidth="3.5" strokeLinecap="round" />}
                <path d={`M${x + 8} ${y - 4} v-82 M${x + 26} ${y - 4} v-98`} stroke={teak} strokeWidth="6" />
                <path d={`M${x + 5} ${y - 38} h6 M${x + 23} ${y - 46} h6`} stroke={teakLow} strokeWidth="9" />
              </g>
            );
          })}
          <path d="M1048 494 L1404 154" stroke={dark} strokeWidth="17" strokeLinecap="round" />
          <path d="M1048 490 L1404 150" stroke={teak} strokeWidth="9" strokeLinecap="round" />
          <path d="M1404 262 V158 H1560 M1428 262 v-98 M1452 262 v-98 M1476 262 v-98 M1500 262 v-98 M1524 262 v-98" stroke={teak} strokeWidth="6" fill="none" opacity="0.95" />
          <path d="M1026 616 V478 h30 V616Z" fill={teak} stroke={dark} strokeWidth="3" /><path d="M1020 470 h42 v11 h-42Z" fill={TEAK_LIT} /><circle cx="1041" cy="456" r="15" fill={teak} /><path d="M1033 450 q8 -8 15 0" stroke="#e8c79a" strokeWidth="3" fill="none" />
        </Room>
      ),
      mid: (
        <g>
          <Tiles id={id} y={612} size={92} a={mix('#2c3a3b', '#4c645d', light)} aFar={mix('#445656', '#6f877c', light)} b={mix('#8b9a97', '#dcdccb', light)} bFar={mix('#7f8f8c', '#c5cdbd', light)} line={mix('#24302f', '#6d7f74', light)} />
          <path d="M716 614 L884 614 L1010 900 L590 900Z" fill="#dcece4" opacity={0.07 + light * 0.1} />

          {/* A chair turned over, square to the tiles, with its cushion beside it. */}
          <Shadow x={250} y={736} rx={112} />
          <g stroke={dark} strokeWidth="10" strokeLinecap="round" fill="none">
            <path d="M226 652 H156 M226 724 H150" /><path d="M176 652 V724" strokeWidth="6" />
            <path d="M234 648 L330 636 M234 728 L334 734 M330 636 V734" stroke={teakLow} strokeWidth="11" />
            <path d="M270 646 V730 M300 642 V732" stroke={teakLow} strokeWidth="6" />
          </g>
          <path d="M222 640 h18 v96 h-18Z" fill="#7f3a3f" stroke={dark} strokeWidth="3" />
          <path d="M152 762 q40 -9 82 0 l8 26 q-50 10 -98 0Z" fill="#8c4247" /><path d="M158 767 q36 -6 70 0 M150 783 q46 8 86 0" stroke="#d3a55c" strokeWidth="2.5" fill="none" />

          {/* Hat stand, with a ring on it for a short chain. */}
          <g transform="translate(116 0)">
          <Shadow x={556} y={700} rx={58} />
          <g fill="none" stroke={dark} strokeLinecap="round">
            <path d="M556 690 V322" strokeWidth="14" /><path d="M556 640 Q520 660 510 700 M556 640 Q592 660 602 700 M556 650 V704" strokeWidth="10" />
            <path d="M556 372 Q510 376 506 330 M556 372 Q602 376 606 330 M556 338 Q526 336 524 302 M556 338 Q586 336 588 302" strokeWidth="9" />
          </g>
          <path d="M552 690 V326" stroke={teak} strokeWidth="4" />
          <ellipse cx="556" cy="596" rx="30" ry="8" fill="none" stroke={BRASS} strokeWidth="5" />
          <path d="M534 688 L530 570 q4 -60 8 0 L542 688Z" fill={INK} /><path d="M534 520 q0 -18 12 -16 q9 3 6 12" stroke={BRASS} strokeWidth="5" fill="none" /><path d="M534 520 v18" stroke={INK} strokeWidth="4" />
          {/* A sola hat and a black felt one. */}
          <path d="M464 334 q42 -16 84 0 q-6 12 -42 12 q-38 0 -42 -12Z M478 330 q0 -36 28 -36 q28 0 28 36Z" fill={mix('#a8a794', '#e6dcbc', light)} /><path d="M479 324 q27 8 54 0 v7 q-27 8 -54 0Z" fill="#8a7a55" />
          <path d="M568 306 q36 -12 74 0 q-6 10 -37 10 q-32 0 -37 -10Z M582 302 q-2 -30 10 -30 q12 8 26 0 q12 2 10 30Z" fill={INK} />
          <circle cx="556" cy="446" r="14" fill="none" stroke="#c4ccce" strokeWidth="5" />
          <path d="M544 452 Q536 462 529 450" stroke="#c4ccce" strokeWidth="6" strokeDasharray="7 4" fill="none" />
          </g>

          {/* The canvas tool bag. */}
          <Shadow x={492} y={842} rx={88} />
          <path d="M414 844 L424 776 Q492 758 562 776 L572 844 Q492 856 414 844Z" fill={mix('#5c5f51', '#9a8b62', light)} />
          <path d="M424 776 Q492 758 562 776 Q552 792 492 794 Q434 792 424 776Z" fill="#20221f" />
          {/* What sticks out of it: something rolled in flannel, and a hooked bar. */}
          <path d="M448 782 L436 744 q14 -10 26 -2 L474 784Z" fill={mix('#a5a9a5', '#e0d5c2', light)} stroke="#7d796e" strokeWidth="2.5" /><path d="M440 752 l24 -4 M444 764 l24 -4" stroke="#a45a55" strokeWidth="3" />
          <path d="M512 784 L528 742 q3 -12 16 -8 l8 6" stroke="#4b545a" strokeWidth="9" fill="none" strokeLinecap="round" /><path d="M511 780 L526 742" stroke="#aebbc0" strokeWidth="2.5" />
          <path d="M424 777 Q434 794 492 796 Q552 794 562 777 L566 806 Q492 820 420 806Z" fill={mix('#6d7060', '#b3a377', light)} />
          <path d="M452 802 Q454 742 492 740 Q530 742 532 802" stroke="#5a3a26" strokeWidth="8" fill="none" strokeLinecap="round" />
          <path d="M444 798 h16 v22 h-16Z M524 798 h16 v22 h-16Z" fill="#6f4a2e" stroke="#3a251a" strokeWidth="2" /><path d="M420 832 Q492 846 568 832" stroke="#5d543c" strokeWidth="2.5" fill="none" strokeDasharray="7 5" />

          <Bundle x={800} y={858} s={0.79} light={light} />

          {/* The hall table, now a desk. */}
          <Shadow x={1258} y={846} rx={150} />
          <path d="M1142 742 h13 l-4 104 h-9Z M1364 742 h-13 l4 104 h9Z M1178 742 h9 v72 h-9Z M1320 742 h9 v72 h-9Z" fill={dark} />
          <path d="M1146 700 H1360 L1394 736 H1116Z" fill={mix('#72604f', '#b27c49', light)} />
          <path d="M1116 736 H1394 v28 H1116Z" fill={teakLow} /><path d="M1222 743 h66 v14 h-66Z" fill="none" stroke={dark} strokeWidth="3" /><circle cx="1255" cy="750" r="4" fill={BRASS_LIT} />
          {/* An open book, a wet helmet on it, a saucer of crumbs. */}
          <path d="M1138 728 L1158 700 Q1186 694 1212 702 Q1240 694 1268 700 L1276 728 Q1240 720 1210 730 Q1176 720 1138 728Z" fill="#2f3f56" />
          <path d="M1146 724 L1162 698 Q1188 690 1212 699 Q1238 690 1262 698 L1268 724 Q1238 714 1210 725 Q1178 714 1146 724Z" fill={PAPER} />
          <path d="M1212 699 L1210 725 M1168 704 h34 M1164 710 h36 M1160 716 h30" stroke="#7a7770" strokeWidth="2" />
          <path d="M1214 708 Q1262 724 1322 706 Q1318 694 1306 690 Q1302 638 1266 636 Q1230 638 1228 690 Q1216 696 1214 708Z" fill={mix('#46525c', '#4a5a72', light)} />
          <path d="M1228 688 Q1266 702 1306 688 L1307 698 Q1266 712 1226 698Z" fill="#1f2833" /><path d="M1258 634 q8 -10 16 0 v6 h-16Z" fill={BRASS} /><path d="M1256 664 l10 -9 l10 9 l-3 13 h-14Z" fill={BRASS_LIT} />
          <path d="M1240 670 q2 -20 14 -26" stroke="#c7d6dc" strokeWidth="4" fill="none" strokeLinecap="round" />
          <g fill="#dcebf0"><ellipse cx="1222" cy="720" rx="7" ry="3" opacity="0.7" /><ellipse cx="1296" cy="718" rx="11" ry="4" opacity="0.6" /><ellipse cx="1290" cy="672" rx="2.5" ry="4" /><ellipse cx="1246" cy="684" rx="2" ry="4" /></g>
          <ellipse cx="1346" cy="718" rx="29" ry="9" fill="#f4f1e6" stroke="#5f8b86" strokeWidth="2.5" /><g fill="#b98246"><circle cx="1338" cy="716" r="3" /><circle cx="1347" cy="719" r="2.4" /><circle cx="1355" cy="716" r="2.8" /><path d="M1342 713 l8 -2 l2 5Z" /></g>
        </g>
      ),
      front: (
        <g>
          <Pendant id={id} x={596} y={104} light={light} s={0.9} />
          <path d="M-80 -60 H26 V960 H-80Z" fill={mix('#12181a', '#2a2422', light)} /><path d="M20 -60 h10 V960 h-10Z" fill={mix('#2a3230', '#58402c', light)} />
          <path d="M1680 -60 H1590 V960 H1680Z" fill={mix('#12181a', '#2a2422', light)} /><path d="M1580 -60 h10 V960 h-10Z" fill={mix('#2a3230', '#58402c', light)} />
        </g>
      ),
    };
  },
};
