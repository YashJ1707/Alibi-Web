// The pantry: white tiles, an iron bed, and a constable who has found the tea.
import type { Place } from '../art.ts';
import { BRASS, BRASS_LIT, Room, Shadow, Steam, range } from '../bits.tsx';
import { mix } from '../light.ts';
import { Doorway, Glow, INK, PAPER, RainGlass, TEAK, TEAK_DARK, TEAK_LIT, Tiles } from './parts.tsx';

const BAIZE = '#2f6b4f';

/** The mark a fork, a spoon or a knife leaves in baize. */
const FORK = 'M0 0 v26 M-5 0 v-12 M0 0 v-12 M5 0 v-12 M-5 0 h10';
const SPOON = 'M0 26 V-2 M0 -3 a5 8 0 1 1 0.1 0';
const KNIFE = 'M0 26 V4 M-2 4 V-10 q6 4 5 14Z';

export const pantry: Place = {
  props: {
    'pantry-bed': { x: 214, y: 462, w: 326, h: 236 },
    'biscuit-tin': { x: 296, y: 316, w: 150, h: 124 },
    skirting: { x: 552, y: 530, w: 170, h: 124 },
    'plate-cupboard': { x: 736, y: 182, w: 196, h: 432 },
    'garden-door': { x: 1306, y: 192, w: 218, h: 470 },
  },
  exits: { hall: { x: 56, y: 262, w: 140, h: 352 } },
  paint(light, id) {
    const teak = mix('#4c3c34', TEAK_LIT, light);
    const teakLow = mix('#382d2a', TEAK, light);
    const dark = mix('#221d1f', TEAK_DARK, light);
    const green = mix('#22463a', '#39705a', light);
    const greenLit = mix('#335c4c', '#4f8b70', light);
    const greenDark = mix('#142a24', '#1f4537', light);
    const board = mix('#8d9b92', '#dfe0cb', light);
    const blue = mix('#2a3a54', '#3b5480', light);
    const blueLow = mix('#1e2a40', '#2b3f63', light);
    return {
      back: (
        <Room id={id} left={40} right={1560} top={76} bottom={612} wall={mix('#4c5d57', '#a9b8a4', light)} wallLow={mix('#43534e', '#97a893', light)}
          side={mix('#2b3a38', '#6d8071', light)} ceiling={mix('#1f2626', '#666d60', light)}>
          {/* White tiles to shoulder height, with a green line. */}
          <path d="M40 388 H1560 V612 H40Z" fill={mix('#8ea09b', '#e6e9db', light)} />
          <path d={`${range(5).map((i) => `M40 ${430 + i * 37} H1560`).join(' ')} ${range(40).map((i) => `M${60 + i * 38} 398 V612`).join(' ')}`} stroke={mix('#6f817c', '#bcc6b7', light)} strokeWidth="2.5" fill="none" />
          <path d="M40 384 H1560 v13 H40Z" fill={green} />
          <path d="M40 574 H1560 V612 H40Z" fill={board} /><path d="M40 574 H1560" stroke={mix('#a9b6ad', '#f6f5e6', light)} strokeWidth="4" />

          <Doorway x={58} y={266} w={136} h={346} light={light}>
            <path d="M70 278 h112 v334 h-112Z" fill={mix('#5a6f68', '#a7bcae', light)} />
            <path d="M70 420 h112 v124 h-112Z" fill={teakLow} /><path d="M70 412 h112 v10 h-112Z" fill={teak} />
            <path d="M70 544 h112 v68 h-112Z" fill={mix('#8b9a97', '#dcdccb', light)} /><path d="M70 552 h30 l-8 22 h-22Z M128 552 h28 l6 22 h-32Z M92 574 h38 l2 38 h-50Z M162 574 h20 v38 h-14Z" fill={mix('#3a4a49', '#5a7269', light)} />
            <path d="M156 544 V350 M156 376 q-16 0 -16 -18 M156 376 q16 0 16 -18" stroke={dark} strokeWidth="6" fill="none" /><path d="M126 352 q16 -9 32 0Z M132 350 q0 -14 10 -14 q10 0 10 14Z" fill={PAPER} />
            <path d="M70 278 h34 l12 14 v320 h-46Z" fill={mix('#24423a', '#3f7560', light)} /><path d="M78 298 l28 10 v290 h-28Z" fill="none" stroke={BRASS_LIT} strokeWidth="4" strokeDasharray="0.5 11" strokeLinecap="round" />
          </Doorway>

          {/* Bells for rooms nobody rings from now. */}
          <path d="M212 104 H560 v16 H212Z" fill={teakLow} />
          {range(8).map((i) => <g key={i}><path d={`M${234 + i * 43} 120 q14 2 10 16`} stroke={INK} strokeWidth="3.5" fill="none" /><path d={`M${232 + i * 43} 158 q8 -6 8 -20 h12 q0 14 8 20Z`} fill={i === 2 ? BRASS_LIT : BRASS} /><circle cx={246 + i * 43} cy="161" r="4" fill="#7a5220" /></g>)}

          {/* The shelf over the bed. */}
          <path d="M340 268 h34 v44 h-34Z" fill={BRASS} /><path d="M345 273 h24 v34 h-24Z" fill={mix('#7fa1b0', '#b9d5df', light)} /><path d="M349 307 q0 -18 8 -20 q8 2 8 20Z" fill="#33558a" /><circle cx="357" cy="283" r="5" fill="#d9a57e" /><circle cx="357" cy="283" r="8" fill="none" stroke={BRASS_LIT} strokeWidth="2" />
          <path d="M240 430 H500 v13 H240Z" fill={teak} /><path d="M262 443 h12 v24 q-12 -6 -12 -24Z M466 443 h12 v24 q-12 -6 -12 -24Z" fill={teakLow} />
          <path d="M254 430 v-46 h17 v46Z M273 430 v-52 h13 v52Z" fill="#6a2f35" /><path d="M256 392 h13 M275 386 h9" stroke={BRASS} strokeWidth="3" />
          <path d="M462 430 q-6 -30 6 -34 h12 q12 4 6 34Z" fill={mix('#9fb0ac', '#e7ebe0', light)} /><path d="M468 396 v-16 h12 v16" fill="none" stroke={BRASS} strokeWidth="4" />
          {/* Biscuits, with a crowned head on the lid. The lid does not quite shut. */}
          <path d="M306 366 H436 V430 H306Z" fill="#9c3038" /><path d="M306 366 H436 v64 h-16 v-64" fill="#7a232c" />
          <path d="M318 364 l8 -9 h34 l5 8Z" fill={PAPER} />
          <path d="M301 350 L306 334 H436 L441 350 V364 H301Z" fill="#b83c43" /><path d="M301 350 H441" stroke={BRASS_LIT} strokeWidth="3" />
          <path d="M312 372 H430 V424 H312Z" fill="none" stroke={BRASS_LIT} strokeWidth="2.5" />
          <ellipse cx="371" cy="397" rx="25" ry="27" fill={BRASS_LIT} /><ellipse cx="371" cy="397" rx="21" ry="23" fill="#cfe0dc" />
          <path d="M355 416 q2 -15 16 -16 q14 1 16 16 q-16 8 -32 0Z" fill="#263b5e" /><circle cx="371" cy="391" r="8" fill="#d9a57e" /><path d="M363 397 q8 11 16 0 q-1 9 -8 9 q-7 0 -8 -9Z" fill="#7a5638" /><path d="M362 384 l2 -9 l4 4 l3 -6 l3 6 l4 -4 l2 9Z" fill={BRASS} />
          <path d="M322 380 l6 6 l-6 6 l-6 -6Z M420 380 l6 6 l-6 6 l-6 -6Z M322 404 l6 6 l-6 6 l-6 -6Z M420 404 l6 6 l-6 6 l-6 -6Z" fill={BRASS_LIT} />

          {/* A shelf of jars. */}
          <path d="M556 300 H716 v12 H556Z" fill={teak} />
          {range(4).map((i) => <g key={i}><path d={`M${564 + i * 38} 300 v-40 q0 -6 6 -6 h18 q6 0 6 6 v40Z`} fill={mix('#7f9793', '#cfdad0', light)} /><path d={`M${566 + i * 38} 246 h26 v10 h-26Z`} fill={TEAK_LIT} /><path d={`M${566 + i * 38} 298 v-22 h26 v22Z`} fill={['#8a5a32', '#c9b27c', '#6a3b2a', '#a8453c'][i]} /></g>)}
          <path d="M574 312 v14 M612 312 v14 M650 312 v14 M688 312 v14" stroke={BRASS} strokeWidth="3" /><path d="M562 326 h24 q-2 26 -12 26 q-10 0 -12 -26Z M600 326 h24 q-2 26 -12 26 q-10 0 -12 -26Z M638 326 h24 q-2 26 -12 26 q-10 0 -12 -26Z M676 326 h24 q-2 26 -12 26 q-10 0 -12 -26Z" fill={mix('#8d9e9b', '#eef0e6', light)} stroke="#5f7f98" strokeWidth="2" />

          {/* One length of the board standing out from the rest. */}
          <path d="M566 566 H714 V614 H566Z" fill="#12181a" opacity="0.8" />
          <path d="M560 576 L706 569 V619 L560 616Z" fill={mix('#9aa79d', '#ebead6', light)} /><path d="M560 576 L706 569" stroke={mix('#b9c4ba', '#fffdf0', light)} strokeWidth="4" />
          <path d="M706 569 l8 4 v41 l-8 5Z" fill={mix('#4e5b56', '#a3a592', light)} />
          <circle cx="572" cy="588" r="2.6" fill={INK} /><circle cx="572" cy="605" r="2.6" fill={INK} /><circle cx="694" cy="584" r="2.6" fill={INK} /><path d="M694 603 l9 -5" stroke={INK} strokeWidth="3" />

          {/* The silver cupboard, its door wide open and nothing in it. */}
          <path d="M766 186 H930 V612 H766Z" fill={teakLow} /><path d="M758 176 H938 v16 H758Z M760 600 h176 v14 h-176Z" fill={teak} />
          <path d="M778 200 H918 V592 H778Z" fill={mix('#1f4a39', BAIZE, light)} />
          <path d="M778 200 H918 v14 H778Z M778 200 h10 V592 h-10Z" fill="#0f201a" opacity="0.4" />
          {[288, 386, 484].map((y) => <path key={y} d={`M778 ${y} h140 v9 h-140Z`} fill={mix('#17382b', '#3f8564', light)} />)}
          <g stroke={mix('#10261d', '#17402f', light)} strokeWidth="5" fill="none" strokeLinecap="round">
            {range(6).map((i) => <path key={i} transform={`translate(${798 + i * 21} 246)`} d={FORK} />)}
            {range(6).map((i) => <path key={i} transform={`translate(${798 + i * 21} 338)`} d={SPOON} />)}
            {range(6).map((i) => <path key={i} transform={`translate(${798 + i * 21} 436)`} d={KNIFE} />)}
            <ellipse cx="820" cy="540" rx="28" ry="24" /><ellipse cx="882" cy="540" rx="24" ry="20" /><path d="M806 528 q14 -12 28 0" strokeWidth="3" />
          </g>
          <path d="M766 196 L738 180 V622 L766 604Z" fill={teak} stroke={dark} strokeWidth="3" /><path d="M759 220 L745 212 V388 L759 384Z M759 416 L745 420 V596 L759 584Z" fill={mix('#1f4a39', BAIZE, light)} /><circle cx="743" cy="402" r="5" fill={BRASS_LIT} />

          {/* Sink under the window. */}
          <path d="M968 372 V146 H1262 V372Z" fill={mix('#87968e', '#e2e4d4', light)} />
          <RainGlass id={`${id}-win`} x={982} y={160} w={266} h={198} light={light} seed={4} />
          <path d="M1115 160 V358 M982 226 H1248" stroke={mix('#87968e', '#e2e4d4', light)} strokeWidth="9" />
          <path d="M956 366 H1274 v14 H956Z" fill={mix('#a2afa7', '#f2f2e4', light)} />
          <path d="M970 500 H1262 V612 H970Z" fill={mix('#6f7f79', '#b9beab', light)} /><path d="M986 540 h122 v72 h-122Z M1124 540 h122 v72 h-122Z" fill={mix('#4c5a56', '#8b9685', light)} />
          <path d="M954 484 H1278 V524 H954Z" fill={mix('#a6b3ae', '#f4f4ea', light)} /><path d="M954 520 H1278" stroke={mix('#77857f', '#b8bfb1', light)} strokeWidth="5" />
          <path d="M1060 484 V432 q0 -18 18 -18 q16 0 16 16" stroke={BRASS} strokeWidth="9" fill="none" /><path d="M1050 446 h20" stroke={BRASS_LIT} strokeWidth="7" strokeLinecap="round" />
          <path d="M982 484 v-34 h54 v34 M992 484 q-4 -40 8 -44 M1008 484 q-4 -40 8 -44 M1024 484 q-4 -40 8 -44" stroke={mix('#a8bab8', '#fafaf2', light)} strokeWidth="5" fill="none" />
          <path d="M1190 484 q-10 -40 24 -42 q34 2 24 42Z M1190 462 q-18 -4 -20 -16 M1238 456 q18 0 14 14 q-4 8 -16 8 M1204 442 h20 M1214 440 v-8" stroke="#4f6f8f" strokeWidth="4" fill={mix('#a8bab8', '#fafaf2', light)} />
          <path d="M1115 76 V104" stroke={INK} strokeWidth="4" /><path d="M1078 128 q4 -26 37 -26 q33 0 37 26Z" fill={greenLit} /><path d="M1102 128 h26 q-2 14 -13 14 q-11 0 -13 -14Z" fill="#ffedb8" />
        </Room>
      ),
      mid: (
        <g>
          <Tiles id={id} y={612} size={78} a={mix('#46524e', '#8a9384', light)} aFar={mix('#4f5c57', '#98a190', light)} b={mix('#4f5c56', '#979f8e', light)} bFar={mix('#586660', '#a5ac9b', light)} line={mix('#333e3b', '#6f7869', light)} />
          <Glow id={`${id}-bulb`} x={1115} y={132} r={330} light={light} o={0.5} />
          {/* A short bright scrape on the floor. */}
          <path d="M572 628 Q636 646 712 632 M584 638 Q640 652 700 642" stroke={mix('#8f9d96', '#dfe3d3', light)} strokeWidth="3.5" fill="none" strokeLinecap="round" />

          {/* The iron bed, square at every corner, and shoes under it. */}
          <Shadow x={378} y={690} rx={178} />
          <path d="M238 588 H518 V660 H238Z" fill="#10171a" opacity="0.5" />
          <g fill="none" stroke={INK} strokeLinecap="round"><path d="M228 694 V486 Q228 474 240 474 H256 M528 694 V528 M228 508 H252 M226 610 H530" strokeWidth="9" /><path d="M528 532 q0 -8 -8 -8 M240 480 V600" strokeWidth="6" /></g>
          <circle cx="228" cy="478" r="8" fill={BRASS} /><circle cx="528" cy="522" r="8" fill={BRASS} />
          <path d="M234 562 H522 V604 H234Z" fill={mix('#a3b0ad', '#f0eee0', light)} /><path d="M234 582 H522" stroke={mix('#7f8d8a', '#c5c6b7', light)} strokeWidth="2.5" strokeDasharray="10 7" />
          <path d="M238 562 L246 534 H310 L314 562Z" fill={mix('#b5c0bd', '#fbf9ee', light)} stroke={mix('#7f8d8a', '#c5c6b7', light)} strokeWidth="2.5" />
          <path d="M322 552 H524 L526 634 L322 628Z" fill={mix('#5a4248', '#8c4b4c', light)} /><path d="M322 552 h24 v77 h-24Z" fill={mix('#a3b0ad', '#f0eee0', light)} /><path d="M362 552 V629 M508 552 V633" stroke={mix('#7a5a55', '#c08a6a', light)} strokeWidth="5" /><path d="M478 552 L524 598" stroke={mix('#40303a', '#5f3036', light)} strokeWidth="3" />
          <ellipse cx="396" cy="686" rx="74" ry="10" fill={mix('#5f7678', '#b5cbc6', light)} opacity="0.75" />
          {[0, 62].map((dx) => (
            <g key={dx} transform={`translate(${346 + dx} 684)`}>
              <path d="M4 -28 l5 -14 l7 7 l8 -10 l5 14 l-3 8Z" fill={PAPER} stroke="#8d8b80" strokeWidth="1.5" /><path d="M12 -34 h10" stroke="#77756c" strokeWidth="1.6" />
              <path d="M0 0 V-28 Q14 -22 28 -28 Q32 -14 50 -11 Q58 -8 56 0Z" fill="#23202a" /><path d="M0 0 h56 v4 h-56Z" fill="#0f0e12" /><path d="M32 -14 q10 4 18 5 M5 -20 v12" stroke="#9fb6c0" strokeWidth="2.5" fill="none" strokeLinecap="round" />
            </g>
          ))}

          <g transform="translate(2830 0) scale(-1 1)">
          {/* The door to the garden, ajar on the wet morning. */}
          <path d="M1306 652 V196 H1524 V652Z" fill={greenDark} /><path d="M1298 186 H1532 v16 H1298Z" fill={greenLit} />
          <RainGlass id={`${id}-gap`} x={1322} y={212} w={58} h={420} light={light} seed={7} />
          <path d="M1322 568 h58 v70 h-58Z" fill={mix('#5a5348', '#94876c', light)} /><path d="M1322 604 q30 -8 58 0 v34 h-58Z" fill={mix('#8d9893', '#c9cdbd', light)} /><path d="M1326 584 h40 M1334 592 h38" stroke={mix('#8ba09b', '#d5e3da', light)} strokeWidth="2.5" />
          <path d="M1370 214 L1510 208 V646 L1370 664Z" fill={green} /><path d="M1370 214 l-8 2 V660 l8 4Z" fill={mix('#142a24', '#2b5846', light)} />
          <path d="M1392 240 L1490 236 V392 L1392 396Z M1392 472 L1490 466 V616 L1392 630Z" fill={greenLit} stroke={greenDark} strokeWidth="4" /><path d="M1441 238 V394 M1441 469 V623" stroke={greenDark} strokeWidth="3" />
          {/* The bolt is drawn; beside the lock the edge is split and scraped to the wood. */}
          <path d="M1376 274 h54 v14 h-54Z" fill={INK} /><path d="M1398 277 h42 v8 h-42Z" fill="#aab4b5" /><circle cx="1420" cy="272" r="4.5" fill="#aab4b5" />
          <path d="M1374 420 h36 v44 h-36Z" fill={INK} /><circle cx="1395" cy="434" r="7" fill={BRASS_LIT} /><path d="M1393 446 h4 v10 h-4Z" fill="#0c0e10" />
          <path d="M1362 372 L1373 384 L1371 402 L1380 414 L1374 424 V462 L1381 472 L1372 488 L1375 506 L1362 520Z" fill="#dfb87f" stroke="#8a6032" strokeWidth="2" /><path d="M1364 388 L1368 420 M1365 508 L1369 476" stroke="#8a6032" strokeWidth="2" />
          <path d="M1384 392 h17 M1380 400 h25 M1386 408 h15 M1384 476 h21 M1382 484 h15" stroke="#dfb87f" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M1318 648 H1412 L1402 662 H1304Z" fill={mix('#8a7650', '#c9a868', light)} transform="translate(8 -4)" /><path d="M1326 648 H1402 M1322 654 H1398" stroke="#7c6236" strokeWidth="2" />
          <path d="M1424 678 l22 -5 l-3 6Z M1396 690 l26 4 l-22 3Z M1452 692 l16 -8 l2 6Z M1436 704 l24 2 l-18 4Z M1476 672 l14 3 l-12 4Z" fill="#dfb87f" stroke="#8a6032" strokeWidth="1.2" />
          </g>

          {/* The constable, on a kitchen chair, watching it. */}
          <Shadow x={1190} y={736} rx={86} />
          <g stroke={teakLow} strokeWidth="10" strokeLinecap="round" fill="none"><path d="M1138 734 L1144 624 M1206 728 L1202 628 M1156 716 V630 M1144 628 L1130 478 M1130 484 Q1138 476 1150 480 M1136 540 H1150" /></g>
          <path d="M1134 622 H1214 v13 H1134Z" fill={teak} />
          <path d="M1240 728 q0 -14 12 -14 h10 q22 4 22 14Z M1212 734 q0 -14 12 -14 h10 q22 4 22 14Z" fill="#211d22" />
          <path d="M1236 640 L1262 716 h-22 L1206 650Z" fill={mix('#8a7a54', '#bfa66a', light)} /><path d="M1210 646 L1234 722 h-22 L1184 652Z" fill={mix('#9c8b60', '#d1b878', light)} /><path d="M1198 664 l22 -6 M1204 682 l24 -7 M1210 700 l22 -6" stroke="#7c6a42" strokeWidth="3" />
          <path d="M1146 590 Q1180 576 1236 612 Q1252 626 1240 650 L1204 656 Q1196 642 1148 634Z" fill={blueLow} /><path d="M1226 616 q22 10 18 34 l-22 6Z" fill="#a8704c" />
          <path d="M1140 628 Q1130 540 1150 502 Q1166 484 1190 494 Q1210 510 1206 560 L1198 624Z" fill={blue} /><path d="M1138 604 L1202 602 v14 L1139 618Z" fill="#2a2126" /><path d="M1186 602 h13 v14 h-13Z" fill={BRASS} />
          <path d="M1170 500 v-20 h20 v18Z" fill="#8d5a3c" />
          <path d="M1156 448 Q1154 418 1182 416 Q1206 418 1206 444 L1213 456 L1206 460 Q1206 482 1190 486 Q1168 488 1158 470Z" fill="#a8704c" /><path d="M1152 456 Q1144 410 1182 408 Q1206 410 1207 432 Q1186 426 1176 436 L1174 456 Q1166 446 1164 460 L1160 474Z" fill="#1f191c" />
          <circle cx="1168" cy="456" r="6" fill="#a8704c" /><path d="M1192 462 q12 -5 21 4 q-9 5 -21 1Z" fill="#1f191c" /><path d="M1190 444 q6 -4 11 0" stroke="#1f191c" strokeWidth="3" fill="none" /><circle cx="1198" cy="449" r="2.4" fill="#1f191c" />
          <path d="M1160 520 Q1172 504 1186 522 L1200 566 L1242 540 L1250 552 L1202 592 Q1190 596 1182 584Z" fill={mix('#334666', '#4d6a99', light)} /><path d="M1240 542 q12 -8 18 0 q2 10 -10 14Z" fill="#a8704c" />
          <path d="M1246 520 h32 q0 24 -16 24 q-16 0 -16 -24Z M1278 526 q12 0 8 9 q-4 4 -11 2" fill="#f7f5ea" stroke="#5f7f98" strokeWidth="2.5" /><path d="M1240 546 h44" stroke="#f7f5ea" strokeWidth="5" strokeLinecap="round" />
          <g transform="translate(1262 512) scale(0.55)"><Steam x={0} y={0} /></g>
          {/* His helmet, under the chair. */}
          <path d="M1146 728 q-2 -34 24 -36 q26 2 24 36Z" fill={blueLow} /><path d="M1138 726 q32 -10 64 0 q-4 10 -32 10 q-28 0 -32 -10Z" fill="#18202e" /><circle cx="1170" cy="710" r="6" fill={BRASS_LIT} />
        </g>
      ),
      front: (
        <g>
          {/* Dish towels on a line, close by. */}
          <path d="M-80 18 Q200 60 470 -20" stroke={mix('#5a6460', '#8a9284', light)} strokeWidth="4" fill="none" />
          <g className="sway"><path d="M40 36 h112 l6 118 q-60 14 -120 0Z" fill={mix('#5d6d6c', '#cfd6c9', light)} /><path d="M42 122 q58 12 114 0 M42 136 q58 12 115 0" stroke="#a8453c" strokeWidth="5" fill="none" /></g>
          <g className="sway"><path d="M176 40 h94 l4 82 q-50 10 -100 0Z" fill={mix('#566665', '#bcc7ba', light)} /><path d="M176 104 q50 10 98 0" stroke="#4f6f8f" strokeWidth="6" fill="none" /></g>
        </g>
      ),
    };
  },
};
