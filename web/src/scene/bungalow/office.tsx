// The office: everything square, labelled and lined up, and rain kept strictly outside.
import type { Place } from '../art.ts';
import { BRASS, BRASS_LIT, Box, Room, Shadow, range } from '../bits.tsx';
import { mix } from '../light.ts';
import { Boards, Doorway, Glow, INK, PAPER, RainGlass, TAPE, TEAK, TEAK_DARK, TEAK_LIT } from './parts.tsx';

export const office: Place = {
  props: {
    'office-door': { x: 206, y: 256, w: 156, h: 372 },
    calendar: { x: 390, y: 150, w: 128, h: 190 },
    cabinet: { x: 384, y: 372, w: 156, h: 270 },
    desk: { x: 984, y: 446, w: 330, h: 300 },
    'office-window': { x: 1020, y: 128, w: 260, h: 290 },
    typewriter: { x: 1346, y: 474, w: 200, h: 246 },
  },
  exits: { hall: { x: 56, y: 262, w: 138, h: 352, lift: 42 } },
  paint(light, id) {
    const teak = mix('#4c3c34', TEAK_LIT, light);
    const teakLow = mix('#382d2a', TEAK, light);
    const dark = mix('#221d1f', TEAK_DARK, light);
    const oak = mix('#66563f', '#b58a50', light);
    const oakLit = mix('#7d6b50', '#d3a968', light);
    const oakDark = mix('#40362a', '#76542c', light);
    const white = mix('#8d9c98', '#eceee2', light);
    const whiteLow = mix('#6d7c79', '#bcc4b5', light);
    const paper = mix('#aab5b0', '#f7f3e4', light);
    return {
      back: (
        <Room id={id} left={40} right={1560} top={76} bottom={612} wall={mix('#4a5d5c', '#a8bdb4', light)} wallLow={mix('#40524f', '#91a89d', light)}
          side={mix('#2b3a3a', '#6c8379', light)} ceiling={mix('#1f2627', '#6a746a', light)} beams={false}>
          <path d="M40 76 H1560 v18 H40Z" fill={white} /><path d="M40 446 H1560 V612 H40Z" fill={mix('#36464a', '#5f7c7c', light)} /><path d="M40 440 H1560 v9 H40Z" fill={whiteLow} />
          <path d="M40 590 H1560 v22 H40Z" fill={white} />

          <Doorway x={58} y={266} w={132} h={346} light={light}>
            <path d="M70 278 h108 v334 h-108Z" fill={mix('#5a6f68', '#a7bcae', light)} /><path d="M70 420 h108 v124 h-108Z" fill={teakLow} /><path d="M70 412 h108 v10 h-108Z" fill={teak} />
            <path d="M178 330 L98 544 H178Z" fill={mix('#2b2526', '#573722', light)} /><path d="M178 278 L84 516" stroke={teak} strokeWidth="9" /><path d="M100 540 v-60 M118 494 v-60 M136 446 v-60 M154 400 v-60 M170 356 v-54" stroke={teak} strokeWidth="5" />
            <path d="M70 544 h108 v68 h-108Z" fill={mix('#8b9a97', '#dcdccb', light)} /><path d="M70 552 h28 l-7 22 h-21Z M126 552 h26 l6 22 h-30Z M90 574 h38 l2 38 h-48Z M160 574 h18 v38 h-12Z" fill={mix('#3a4a49', '#5a7269', light)} />
          </Doorway>
          {/* The glass door, folded back against the wall. */}
          <path d="M210 262 L358 258 V626 L210 614Z" fill={teak} stroke={dark} strokeWidth="4" />
          <path d="M228 282 L340 279 V560 L228 554Z" fill={mix('#7d9995', '#cfe2d9', light)} opacity="0.92" /><path d="M228 446 L340 448 V560 L228 554Z" fill={mix('#5a7476', '#97b0ab', light)} opacity="0.8" />
          <path d="M240 540 L318 290 M262 548 L334 314" stroke="#f6fdf9" strokeWidth="11" opacity="0.45" strokeLinecap="round" /><path d="M228 282 L340 279 V560 L228 554Z" fill="none" stroke={dark} strokeWidth="4" />
          <path d="M210 330 h-8 v26 h8Z M210 520 h-8 v26 h8Z" fill={BRASS} />
          <circle cx="349" cy="424" r="10.5" fill={BRASS_LIT} stroke="#7a5220" strokeWidth="2.5" /><path d="M349 418 v11" stroke="#3a2a16" strokeWidth="3.5" /><path d="M341 444 h16 v42 h-16Z" fill={BRASS} /><circle cx="349" cy="462" r="7.5" fill={BRASS_LIT} />

          {/* A tear-off calendar: a clip, a fat pad, one big date. */}
          <path d="M454 134 L420 168 M454 134 L488 168" stroke={INK} strokeWidth="2.5" /><circle cx="454" cy="134" r="4" fill={BRASS} />
          <path d="M398 166 H512 V336 H398Z" fill={mix('#2f4a48', '#3f6a60', light)} /><path d="M408 178 h94 v26 h-94Z" fill={mix('#7f9a92', '#c8d8c6', light)} /><path d="M414 200 q14 -18 28 -4 q16 -16 30 0 q12 -10 24 4Z" fill={mix('#4e6e66', '#6f9a86', light)} />
          <path d="M409 218 h94 v110 h-94Z" fill="#8f9388" /><path d="M407 214 h94 v110 h-94Z" fill="#c9cabb" /><path d="M405 210 h94 v110 h-94Z" fill={PAPER} />
          <path d="M405 210 h94 v20 h-94Z" fill="#a8322a" /><path d="M420 220 h64" stroke={PAPER} strokeWidth="4" strokeDasharray="7 3" />
          <path d="M424 248 l11 -7 v48 M422 289 h26 M480 241 h-20 l-2 20 q24 -5 24 12 q0 18 -26 15" stroke="#1d1a20" strokeWidth="8.5" fill="none" strokeLinejoin="round" /><path d="M418 304 h68 M430 312 h44" stroke="#77756c" strokeWidth="3" />
          <path d="M430 203 h44 v11 h-44Z" fill="#4b545a" /><path d="M434 206 h36" stroke="#c3cace" strokeWidth="2.5" />
          <path d="M432 212 l-22 -2 l5 5 l-5 3 l6 4 l14 -1Z" fill="#fbf8ec" stroke="#77756c" strokeWidth="1.4" />

          {/* Files, all the same height, all tied the same way. */}
          {[250, 352].map((y) => (
            <g key={y}>
              {range(13).map((i) => <g key={i}><path d={`M${572 + i * 30} ${y} v-74 h27 v74Z`} fill={i % 2 ? mix('#4b5f62', '#7f9a98', light) : mix('#44565a', '#72908f', light)} /><path d={`M${577 + i * 30} ${y - 60} h17 v20 h-17Z`} fill={paper} /><path d={`M${580 + i * 30} ${y - 53} h11 M${580 + i * 30} ${y - 47} h8`} stroke="#6b6a63" strokeWidth="1.8" /><path d={`M${572 + i * 30} ${y - 20} h27`} stroke={TAPE} strokeWidth="4.5" /></g>)}
              <path d={`M562 ${y} H972 v12 H562Z`} fill={teak} /><path d={`M582 ${y + 12} h10 v18 q-10 -4 -10 -18Z M942 ${y + 12} h10 v18 q-10 -4 -10 -18Z`} fill={teakLow} />
            </g>
          ))}
          <circle cx="768" cy="124" r="32" fill={teakLow} /><circle cx="768" cy="124" r="25" fill={paper} /><path d="M768 124 H753 M768 124 V106" stroke={INK} strokeWidth="4" strokeLinecap="round" /><path d="M768 102 v4 M768 142 v4 M746 124 h4 M786 124 h4" stroke={INK} strokeWidth="2.5" />
          {/* A low cupboard, trays in a row, pencils all pointing the same way. */}
          <path d="M572 492 H962 V606 H572Z" fill={oakDark} /><path d="M562 480 H972 v14 H562Z" fill={oakLit} />
          {range(4).map((i) => <g key={i}><path d={`M${582 + i * 95} 504 h86 v94 h-86Z`} fill={oak} stroke={oakDark} strokeWidth="3" /><circle cx={i % 2 ? 592 + i * 95 : 658 + i * 95} cy="550" r="4.5" fill={BRASS_LIT} /></g>)}
          {range(3).map((i) => <g key={i}><path d={`M${590 + i * 78} 480 v-14 h62 v14Z`} fill={teakLow} /><path d={`M${594 + i * 78} 466 h54 v-5 h-54Z`} fill={paper} /></g>)}
          {range(7).map((i) => <path key={i} d={`M${836 + i * 16} 478 V446 l3 -8 l3 8 V478Z`} fill={i % 2 ? '#c99a3c' : '#a8453c'} />)}

          {/* The window: white paint, clean glass, bars. */}
          <path d="M1026 408 V134 H1274 V408Z" fill={white} />
          <RainGlass id={`${id}-win`} x={1044} y={152} w={212} h={238} light={light} seed={3} />
          <path d="M1078 152 V390 M1114 152 V390 M1186 152 V390 M1222 152 V390" stroke={mix('#39464a', '#6f7f7f', light)} strokeWidth="5" />
          <path d="M1150 152 V390 M1044 238 H1256" stroke={white} strokeWidth="13" /><path d="M1034 142 V400 M1266 142 V400" stroke={whiteLow} strokeWidth="2.5" />
          <path d="M1026 186 h14 v26 h-14Z M1026 334 h14 v26 h-14Z M1260 186 h14 v26 h-14Z M1260 334 h14 v26 h-14Z" fill={BRASS} /><path d="M1142 296 h16 v30 h-16Z M1146 312 h26" fill={BRASS} stroke={BRASS_LIT} strokeWidth="4" />
          <path d="M1194 394 h46 v12 h-46Z" fill="#fffdf2" stroke="#8b8a7e" strokeWidth="1.4" /><path d="M1199 398 h34 M1199 402 h24" stroke="#6b6a63" strokeWidth="1.4" />
          <path d="M1012 406 H1288 v14 H1012Z" fill={mix('#a2afa9', '#fbfbf1', light)} />
        </Room>
      ),
      mid: (
        <g>
          <Boards id={id} y={612} far={mix('#3b3836', '#8a6a4a', light)} near={mix('#272526', '#5c422e', light)} line={mix('#1b1a1c', '#3f2c20', light)} />
          <path d="M1060 616 L1250 616 L1130 900 L720 900Z" fill="#dcece4" opacity={0.05 + light * 0.1} />
          <path d="M600 664 H1290 L1380 850 H510Z" fill={mix('#33474a', '#5a7a76', light)} /><path d="M620 676 H1272 L1346 838 H546Z" fill="none" stroke={mix('#7f918c', '#d9dcc4', light)} strokeWidth="5" />

          {/* Oak filing cabinet. The third drawer is the fullest. */}
          <Shadow x={462} y={638} rx={96} />
          <Box x={390} y={390} w={144} h={248} d={0.07} front={oakDark} top={oakLit} side={oakDark} /><path d="M386 378 H538 v14 H386Z" fill={oakLit} />
          {range(4).map((i) => <g key={i}><path d={`M400 ${398 + i * 60} h124 v52 h-124Z`} fill={oak} stroke={oakDark} strokeWidth="3" /><path d={`M440 ${406 + i * 60} h44 v16 h-44Z`} fill={paper} stroke={BRASS} strokeWidth="3.5" /><path d={`M447 ${414 + i * 60} h28`} stroke="#5f5e58" strokeWidth="2.5" /><path d={`M446 ${431 + i * 60} q16 13 32 0`} stroke={BRASS_LIT} strokeWidth="5.5" fill="none" strokeLinecap="round" /></g>)}
          <path d="M404 518 l3 -9 h32 l2 5 l22 -7 h24 l3 6 h26 l2 5Z" fill={paper} stroke="#8b8a7e" strokeWidth="1.6" />
          <path d="M404 378 h54 v-9 h-54Z M408 369 h46 v-8 h-46Z" fill={mix('#6f4a50', '#9a4a4c', light)} />

          {/* The desk. */}
          <Shadow x={1152} y={740} rx={184} />
          <path d="M1078 604 H1214 V696 H1078Z" fill="#11171a" opacity="0.6" />
          {[1000, 1206].map((x) => <g key={x}><path d={`M${x} 600 h92 v138 h-92Z`} fill={oakDark} />{range(3).map((i) => <g key={i}><path d={`M${x + 8} ${607 + i * 43} h76 v36 h-76Z`} fill={oak} stroke={oakDark} strokeWidth="2.5" /><circle cx={x + 46} cy={625 + i * 43} r="5.5" fill={BRASS_LIT} /></g>)}</g>)}
          <path d="M1092 600 H1206 v34 H1092Z" fill={oakDark} />
          {/* The middle drawer, not quite shut. */}
          <path d="M1096 604 H1202 v5 H1096Z" fill="#0d1113" /><path d="M1093 608 H1205 v30 H1093Z" fill={oakLit} stroke={oakDark} strokeWidth="2.5" /><circle cx="1149" cy="623" r="6" fill={BRASS_LIT} />
          <path d="M1010 556 H1288 L1310 586 H988Z" fill={oakLit} /><path d="M988 586 H1310 v18 H988Z" fill={oak} /><path d="M988 603 H1310" stroke={oakDark} strokeWidth="3" />
          {/* Blotter with a ruler along its edge, gum, a reel of tape, the telephone, a green lamp. */}
          <path d="M1092 562 H1206 L1216 582 H1082Z" fill={mix('#4c6b5e', '#6f9a82', light)} /><path d="M1092 562 h9 l-8 20 h-11Z M1206 562 h-9 l8 20 h11Z" fill={dark} /><path d="M1100 583 H1202 v5 H1100Z" fill="#ecc36a" stroke="#8a6032" strokeWidth="1.2" /><path d={range(12).map((i) => `M${1106 + i * 8} 583 v3`).join(' ')} stroke="#5a3a1c" strokeWidth="1.2" />
          <path d="M1118 566 h60 l5 12 h-68Z" fill={paper} />
          <path d="M1228 580 v-22 q0 -4 4 -5 v-6 h14 v6 q4 1 4 5 v22Z" fill="#d79a3a" /><path d="M1230 564 h18 v10 h-18Z" fill={PAPER} /><path d="M1231 540 h16 v9 h-16Z" fill="#a8453c" /><path d="M1239 541 v-13" stroke="#a8453c" strokeWidth="4" strokeLinecap="round" />
          <ellipse cx="1277" cy="575" rx="20" ry="8" fill="#b05a6c" /><path d="M1257 562 h40 v13 h-40Z" fill={TAPE} /><ellipse cx="1277" cy="562" rx="20" ry="8" fill="#f3b4be" /><ellipse cx="1277" cy="562" rx="7.5" ry="3" fill="#6d4a24" /><path d="M1296 572 q8 6 3 13" stroke={TAPE} strokeWidth="5" fill="none" strokeLinecap="round" />
          <path d="M1002 582 q2 -26 16 -30 h28 q14 4 16 30Z" fill={INK} /><circle cx="1032" cy="566" r="10" fill="#d9ddd6" /><circle cx="1032" cy="566" r="4" fill={INK} /><path d="M1002 546 q-6 -16 12 -14 q18 -5 36 0 q18 -2 12 14 q-12 3 -14 -5 h-32 q-2 8 -14 5Z" fill={INK} /><path d="M1012 537 q20 -5 38 0" stroke="#7d8a90" strokeWidth="2.5" fill="none" />
          <Glow id={`${id}-lamp`} x={1158} y={540} r={230} light={light} o={0.7} />
          <path d="M1138 566 h40 l5 8 h-50Z" fill={BRASS} /><path d="M1158 566 V506" stroke={BRASS} strokeWidth="6" /><path d="M1112 512 Q1114 480 1130 476 H1186 Q1202 480 1204 512Z" fill="#2f7a58" /><path d="M1122 504 q4 -18 14 -20" stroke="#8fd0ac" strokeWidth="4" fill="none" strokeLinecap="round" /><path d="M1114 512 h88 v5 h-88Z" fill="#fff0c0" /><path d="M1158 476 v-10" stroke={BRASS_LIT} strokeWidth="6" strokeLinecap="round" />
          {/* A stool, put back dead centre. */}
          <path d="M1122 690 L1112 752 M1176 690 L1186 752 M1118 730 H1180" stroke={dark} strokeWidth="8" fill="none" strokeLinecap="round" /><path d="M1106 678 h86 v13 h-86Z" fill={teakLow} /><path d="M1110 678 q39 -13 78 0Z" fill="#7f3a3f" />

          {/* The typewriter on its own table, in its own mackintosh. */}
          <Shadow x={1446} y={714} rx={104} />
          <path d="M1364 612 h12 l-3 102 h-8Z M1516 612 h12 l-1 102 h-8Z M1388 612 h9 v72 h-9Z M1494 612 h9 v72 h-9Z" fill={dark} />
          <path d="M1370 580 H1520 L1542 602 H1350Z" fill={teak} /><path d="M1350 602 H1542 v16 H1350Z" fill={teakLow} />
          <path d="M1374 594 L1384 560 H1482 L1492 594Z" fill="#1d1f26" /><g fill="#e6e6da">{range(3).flatMap((r) => range(9).map((i) => <circle key={`${r}-${i}`} cx={1390 + i * 11 - r * 2 + (r % 2) * 3} cy={568 + r * 9} r="3.4" />))}</g>
          <path d="M1388 518 H1478" stroke="#1d1f26" strokeWidth="13" strokeLinecap="round" /><circle cx="1378" cy="518" r="9" fill="#1d1f26" stroke="#7d8a90" strokeWidth="2.5" /><circle cx="1489" cy="518" r="9" fill="#1d1f26" stroke="#7d8a90" strokeWidth="2.5" /><path d="M1378 508 l-13 -13" stroke="#aab4b5" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M1386 562 Q1382 510 1398 494 Q1434 482 1470 494 Q1486 510 1482 562 Q1458 570 1434 563 Q1410 570 1386 562Z" fill={mix('#6d7f72', '#b9b98a', light)} /><path d="M1398 494 Q1434 504 1470 494 M1434 500 V563" stroke={mix('#4b5b52', '#87875a', light)} strokeWidth="3" fill="none" />
          <path d="M1424 488 q10 -9 20 0 l3 10 h-26Z" fill={mix('#6d7f72', '#a5a576', light)} /><g fill={INK}><circle cx="1441" cy="518" r="3.4" /><circle cx="1441" cy="534" r="3.4" /><circle cx="1441" cy="550" r="3.4" /></g><path d="M1396 538 h22 v4 h-22Z M1452 538 h20 v4 h-20Z" fill={mix('#4b5b52', '#87875a', light)} />
          <path d="M1500 580 H1524 L1532 596 H1504Z" fill="#23283a" /><path d="M1500 577 H1524 L1532 593 H1504Z" fill="#2f3650" /><path d="M1500 574 H1524 L1532 590 H1504Z" fill="#3d4668" stroke="#8b95b8" strokeWidth="1.4" />
        </g>
      ),
      front: (
        <g>
          <path d="M1680 -60 H1590 Q1560 200 1600 460 L1680 470Z" fill={mix('#12181a', '#33443f', light)} /><path d="M1600 -60 Q1578 200 1614 456" stroke={mix('#22302e', '#57706a', light)} strokeWidth="7" fill="none" />
        </g>
      ),
    };
  },
};
