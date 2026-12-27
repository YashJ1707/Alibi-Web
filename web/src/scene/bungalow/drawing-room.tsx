// The drawing room: too many small tables, a good deal of dust, and a very large wireless.
import type { Place } from '../art.ts';
import { BRASS, BRASS_LIT, Room, Shadow, range } from '../bits.tsx';
import { mix } from '../light.ts';
import { Boards, Doorway, Glow, INK, PAPER, PulledDrawers, RainGlass, TEAK, TEAK_DARK, TEAK_LIT } from './parts.tsx';

/** A silver-plated frame standing on y, with somebody in it. */
function Photo({ x, y, w, h, who, light }: { x: number; y: number; w: number; h: number; who: 0 | 1 | 2 | 3; light: number }) {
  const cx = x + w / 2;
  return (
    <g>
      <path d={`M${x} ${y} v${-h} h${w} v${h}Z`} fill="#c9cdd2" stroke="#868d96" strokeWidth="2" /><path d={`M${x + 6} ${y - 6} v${12 - h} h${w - 12} v${h - 12}Z`} fill={mix('#8f978e', '#dccfae', light)} />
      {who === 3 ? (
        // An old man at home, and what stands at his elbow.
        <g><path d={`M${x + 8} ${y - 6} q2 -22 14 -22 q12 0 14 22Z`} fill="#5b3a40" /><circle cx={x + 22} cy={y - 35} r="7" fill="#a58068" /><path d={`M${x + 16} ${y - 33} q6 4 12 0`} stroke="#f3efee" strokeWidth="3" fill="none" /><path d={`M${x + 38} ${y - 6} v-12 h16 v12Z M${x + 38} ${y - 18} l2 -5 h12 l2 5Z`} fill="#eef1f2" stroke="#5d646d" strokeWidth="1.6" /></g>
      ) : (
        <g><path d={`M${cx - 13} ${y - 6} q2 -${h * 0.36} 13 -${h * 0.36} q11 0 13 ${h * 0.36}Z`} fill={['#4b3f3a', '#efe8d6', '#3b4a55'][who]} /><ellipse cx={cx} cy={y - h * 0.55} rx="7" ry="8.5" fill="#a58068" /><path d={`M${cx - 8} ${y - h * 0.56} q0 -11 8 -11 q8 0 8 11 q-8 -7 -16 0Z`} fill="#33261f" /></g>
      )}
    </g>
  );
}

function SmallTable({ x, y, s = 1, cloth, light }: { x: number; y: number; s?: number; cloth?: string; light: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Shadow x={0} y={0} rx={48} /><path d="M-4 -8 V-126 h8 V-8Z" fill={mix('#362e2e', TEAK, light)} /><path d="M0 -34 Q-30 -24 -38 2 M0 -34 Q30 -24 38 2" stroke={mix('#362e2e', TEAK, light)} strokeWidth="8" fill="none" strokeLinecap="round" />
      <ellipse cy="-124" rx="58" ry="12" fill={mix('#241f20', '#4b301f', light)} /><ellipse cy="-129" rx="58" ry="12" fill={mix('#5a4c42', TEAK_LIT, light)} />
      {cloth && <path d="M-52 -131 Q0 -146 52 -131 L42 -106 L30 -118 L18 -102 L4 -116 L-10 -101 L-22 -117 L-36 -104Z" fill={cloth} />}
    </g>
  );
}

export const drawingRoom: Place = {
  props: {
    bureau: { x: 206, y: 330, w: 190, h: 314 },
    mantel: { x: 420, y: 296, w: 320, h: 256 },
    decanter: { x: 486, y: 566, w: 172, h: 280 },
    'veranda-door': { x: 752, y: 168, w: 206, h: 450 },
    wireless: { x: 1272, y: 412, w: 284, h: 394 },
  },
  exits: { hall: { x: 52, y: 262, w: 136, h: 352 } },
  paint(light, id) {
    const teak = mix('#4c3c34', TEAK_LIT, light);
    const teakLow = mix('#382d2a', TEAK, light);
    const dark = mix('#221d1f', TEAK_DARK, light);
    const wall = mix('#4f5a48', '#a9ad84', light);
    const marble = mix('#8b9a98', '#e4e3d6', light);
    const marbleLow = mix('#64736f', '#b4b7a8', light);
    const dust = mix('#8a9088', '#b5ae92', light);
    const chair = mix('#3d5a55', '#5f9184', light);
    const chairLow = mix('#2c4541', '#457064', light);
    const petal = mix('#a56a6c', '#d98f86', light);
    return {
      back: (
        <Room id={id} left={40} right={1560} top={76} bottom={612} wall={wall} wallLow={mix('#434d3f', '#8f956f', light)}
          side={mix('#2d352d', '#6e7458', light)} ceiling={mix('#1f2422', '#6b6d5b', light)} beams={false}>
          {/* Old wallpaper, a picture rail, a skirting. */}
          <path d={range(38).map((i) => `M${60 + i * 40} 130 V588`).join(' ')} stroke={mix('#5b6752', '#bcbd96', light)} strokeWidth="7" opacity="0.5" />
          <path d={range(18).flatMap((i) => range(6).map((j) => `M${80 + i * 80 + (j % 2) * 40} ${160 + j * 74} q9 -11 0 -22 q-9 11 0 22 M${80 + i * 80 + (j % 2) * 40} ${160 + j * 74} q12 -2 15 -11 q-12 0 -15 11 M${80 + i * 80 + (j % 2) * 40} ${160 + j * 74} q-12 -2 -15 -11 q12 0 15 11`)).join(' ')} fill={mix('#3c4a3e', '#849069', light)} />
          <path d="M40 76 H1560 v20 H40Z" fill={marble} /><path d="M40 120 H1560 v9 H40Z" fill={teak} /><path d="M40 584 H1560 V612 H40Z" fill={teakLow} /><path d="M40 584 H1560" stroke={teak} strokeWidth="4" />

          <Doorway x={54} y={266} w={132} h={346} light={light}>
            <path d="M66 278 h108 v334 h-108Z" fill={mix('#5a6f68', '#a7bcae', light)} /><path d="M66 420 h108 v124 h-108Z" fill={teakLow} /><path d="M66 412 h108 v10 h-108Z" fill={teak} />
            <path d="M92 544 V324 Q94 306 116 304 Q138 306 140 324 V544Z" fill={dark} /><path d="M99 540 V326 Q102 312 116 311 Q130 312 133 326 V540Z" fill={teak} /><circle cx="116" cy="336" r="14" fill={PAPER} stroke={BRASS} strokeWidth="3" /><path d="M116 336 h-7 M116 336 v-9" stroke={INK} strokeWidth="2.5" /><path d="M106 368 h20 v88 h-20Z" fill="#14191c" /><circle cx="116" cy="440" r="7" fill={BRASS} />
            <path d="M66 544 h108 v68 h-108Z" fill={mix('#8b9a97', '#dcdccb', light)} /><path d="M66 552 h28 l-7 22 h-21Z M122 552 h26 l6 22 h-30Z M86 574 h38 l2 38 h-48Z M156 574 h18 v38 h-12Z" fill={mix('#3a4a49', '#5a7269', light)} />
          </Doorway>

          {/* Chimney piece: a clouded glass above, a cold grate below. */}
          <path d="M470 312 V160 Q580 118 690 160 V312Z" fill={BRASS} /><path d="M482 312 V168 Q580 132 678 168 V312Z" fill={mix('#6a807e', '#bccfc6', light)} /><path d="M500 300 L560 160 M530 300 L586 170" stroke="#f4faf6" strokeWidth="13" opacity="0.28" /><path d="M640 312 q30 -40 38 -90 v90Z" fill={dust} opacity="0.4" />
          <path d="M444 422 H716 V612 H444Z" fill={marble} /><path d="M494 456 H666 V612 H494Z" fill={marbleLow} /><path d="M508 612 V500 Q512 468 580 466 Q648 468 652 500 V612Z" fill="#12171a" />
          <path d="M526 612 V584 H634 V612 M544 584 v28 M562 584 v28 M580 584 v28 M598 584 v28 M616 584 v28" stroke="#454d54" strokeWidth="5" fill="none" /><path d="M538 584 L580 538 L622 584Z" fill={mix('#6d5a50', '#b08f74', light)} /><path d="M552 584 L570 552 M580 584 V542 M608 584 L590 552" stroke={mix('#4a3d38', '#7d624f', light)} strokeWidth="3" />
          <path d="M456 434 h26 v170 h-26Z M678 434 h26 v170 h-26Z" fill={marbleLow} /><path d="M462 446 v146 M470 446 v146 M684 446 v146 M692 446 v146" stroke={marble} strokeWidth="3.5" />
          <path d="M424 400 H736 v14 H424Z" fill={marble} /><path d="M436 414 H724 v12 H436Z" fill={marbleLow} />
          {/* The top of the shelf, thick with dust, but for one square. */}
          <path d="M436 384 H724 L736 400 H424Z" fill={dust} /><path d="M556 385 H604 L607 398 H553Z" fill={mix('#b4c2bf', '#f1f0e4', light)} />
          <path d={range(26).map((i) => 442 + ((i * 53) % 280)).filter((x) => x < 544 || x > 610).map((x, i) => `M${x} ${387 + ((i * 7) % 11)} h${3 + (i % 3) * 2}`).join(' ')} stroke={mix('#8c9287', '#b1ac95', light)} strokeWidth="1.6" strokeDasharray="4 2" />
          <Photo x={440} y={392} w={38} h={62} who={0} light={light} />
          <path d="M486 392 V352 Q488 326 512 324 Q536 326 538 352 V392Z" fill={teakLow} /><circle cx="512" cy="352" r="18" fill={PAPER} stroke={BRASS} strokeWidth="3.5" /><path d="M512 352 L502 344 M512 352 L520 364" stroke={INK} strokeWidth="3" strokeLinecap="round" /><path d="M482 386 h60 v8 h-60Z" fill={teak} />
          <Photo x={614} y={392} w={62} h={64} who={3} light={light} />
          <Photo x={684} y={392} w={38} h={54} who={1} light={light} />

          {/* Glass doors to the veranda. */}
          <path d="M770 612 V174 H968 V612Z" fill={mix('#87968e', '#e6e6d6', light)} /><path d="M758 162 H980 v16 H758Z" fill={mix('#9aa79f', '#f5f4e6', light)} />
          <RainGlass id={`${id}-ver`} x={786} y={192} w={166} h={406} light={light} seed={5}>
            <path d="M786 470 H952 M800 470 v44 M818 470 v44 M836 470 v44 M854 470 v44 M884 470 v44 M902 470 v44 M920 470 v44 M938 470 v44" stroke={mix('#6d7c79', '#cfd4c6', light)} strokeWidth="5" /><path d="M786 514 H952 V598 H786Z" fill={mix('#56635f', '#a5aa97', light)} />
            <path d={`M786 192 H952 V508 H786Z`} fill={dust} opacity="0.2" />
          </RainGlass>
          {/* One pane by the catch is clearer than its neighbours. */}
          <path d="M824 356 H856 V404 H824Z" fill={mix('#9db8b4', '#dcece5', light)} /><circle cx="840" cy="380" r="13" fill="none" stroke="#fdfffb" strokeWidth="1.6" opacity="0.5" /><path d="M828 398 l12 -36" stroke="#fff" strokeWidth="4" opacity="0.6" />
          <path d="M869 192 V598" stroke={mix('#87968e', '#e6e6d6', light)} strokeWidth="26" /><path d="M869 192 V598" stroke={mix('#4b5854', '#9aa08e', light)} strokeWidth="2.5" />
          <path d={`M820 192 V512 M918 192 V512 ${range(5).map((i) => `M786 ${244 + i * 54} H952`).join(' ')} `} stroke={mix('#87968e', '#e6e6d6', light)} strokeWidth="8" />
          <path d="M786 512 H856 V598 H786Z M882 512 H952 V598 H882Z" fill={mix('#87968e', '#dfe0cf', light)} stroke={mix('#5d6b66', '#a8ad9b', light)} strokeWidth="4" />
          <path d="M863 372 h12 v34 h-12Z" fill={BRASS} /><path d="M869 384 h20" stroke={BRASS_LIT} strokeWidth="6" strokeLinecap="round" /><circle cx="869" cy="372" r="4" fill={BRASS_LIT} />
          <g className="sway"><path d="M744 148 H806 Q800 300 778 400 Q770 500 776 604 H744Z" fill={mix('#6b4a44', '#b06f5c', light)} opacity="0.95" /><path d="M758 156 Q764 380 756 598 M780 156 Q782 300 768 398" stroke={mix('#4b3230', '#814a3d', light)} strokeWidth="4" fill="none" /></g>
          <g className="sway"><path d="M994 148 H934 Q940 300 962 400 Q970 500 964 604 H994Z" fill={mix('#6b4a44', '#b06f5c', light)} opacity="0.95" /><path d="M982 156 Q976 380 984 598 M960 156 Q958 300 972 398" stroke={mix('#4b3230', '#814a3d', light)} strokeWidth="4" fill="none" /></g>
          <path d="M734 146 H1004" stroke={BRASS} strokeWidth="8" strokeLinecap="round" />

          {/* A piano against the wall. */}
          <path d="M1026 436 H1246 V612 H1026Z" fill={dark} /><path d="M1018 424 H1254 v14 H1018Z" fill={teakLow} /><path d="M1040 452 H1232 V500 H1040Z" fill={teakLow} /><path d="M1018 512 H1254 v22 H1018Z" fill={teakLow} /><path d="M1030 508 H1242 v11 H1030Z" fill={PAPER} /><path d={range(22).filter((i) => i % 7 !== 2 && i % 7 !== 6).map((i) => `M${1038 + i * 9.4} 508 v6`).join(' ')} stroke="#14171a" strokeWidth="4.5" /><path d="M1096 490 V456 h40 v34 M1138 490 V456 h38 v34" fill={PAPER} stroke="#8b8a7e" strokeWidth="1.6" />
          <path d="M1026 424 Q1090 410 1150 424 L1140 446 L1090 436 L1040 448Z" fill={mix('#7a4a52', '#a85a58', light)} /><path d="M1186 424 v-34 q0 -10 14 -12 q14 2 14 12 v34Z" fill="#4f6f8f" /><path d="M1200 378 Q1180 340 1164 344 M1200 378 Q1202 330 1212 322 M1200 378 Q1222 346 1240 352" stroke="#4e6e4a" strokeWidth="4" fill="none" /><circle cx="1162" cy="342" r="10" fill={petal} /><circle cx="1213" cy="318" r="11" fill={PAPER} /><circle cx="1242" cy="352" r="10" fill={petal} />
          <path d="M1070 184 h136 v96 h-136Z" fill={BRASS} /><path d="M1080 194 h116 v76 h-116Z" fill={mix('#55706e', '#a9c0b0', light)} /><path d="M1080 246 Q1110 226 1140 240 T1196 234 V270 H1080Z" fill={mix('#3b524a', '#6f8f72', light)} /><path d="M1100 246 v-24 h34 v24Z M1096 222 h42 l-10 -10 h-22Z" fill={PAPER} />
        </Room>
      ),
      mid: (
        <g>
          <Boards id={id} y={612} far={mix('#3d3633', '#8a6443', light)} near={mix('#272322', '#59402c', light)} line={mix('#1b1819', '#3d2a1e', light)} />
          <path d="M330 676 H1290 L1420 880 H210Z" fill={mix('#4b2f36', '#8f4a48', light)} /><path d="M350 690 H1272 L1380 866 H250Z" fill="none" stroke={mix('#8c8566', '#d8bd7c', light)} strokeWidth="6" /><path d="M376 708 H1246 L1332 848 H300Z" fill="none" stroke={mix('#2d4a4a', '#3f6f6a', light)} strokeWidth="14" />
          <path d={range(9).map((i) => `M${430 + i * 95} 778 l34 -26 l34 26 l-34 26Z`).join(' ')} fill={mix('#6d5a4a', '#c9995c', light)} opacity="0.75" />
          <path d="M790 616 H950 L930 900 H640Z" fill="#dcece4" opacity={0.05 + light * 0.1} />

          {/* The bureau. Four drawers, four equal gaps, and tidy piles. */}
          <Shadow x={302} y={640} rx={106} />
          <path d="M216 404 L232 356 H372 L388 404Z" fill={teak} stroke={dark} strokeWidth="3" /><path d="M246 364 H358 L368 394 H236Z" fill={teakLow} /><path d="M226 344 H378 v12 H226Z" fill={teak} /><path d="M302 386 v-8" stroke={BRASS_LIT} strokeWidth="6" strokeLinecap="round" />
          <PulledDrawers x={214} y={404} w={176} h={222} n={4} light={light} pull={21} />
          <path d="M210 626 H394 v12 H210Z" fill={teakLow} /><path d="M250 344 q-4 -20 10 -22 h24 q14 2 10 22Z M260 322 q12 -12 24 0" fill={mix('#8fa0a6', '#d8e2de', light)} stroke="#4f6f8f" strokeWidth="3" />

          <SmallTable x={440} y={758} s={0.95} light={light} cloth={mix('#a9b3b0', '#efe9d8', light)} />
          <path d="M424 630 q-2 -26 10 -30 q-4 -12 6 -14 q10 2 6 14 q14 6 10 30Z" fill={mix('#a9b9ba', '#f4f3ea', light)} stroke="#4f6f8f" strokeWidth="2.5" />
          <SmallTable x={718} y={742} s={0.92} light={light} cloth={mix('#8a6a6c', '#c98d84', light)} />
          <path d="M696 620 V588 h44 v32Z" fill={BRASS} /><path d="M702 594 h32 v20 h-32Z" fill={mix('#8f978e', '#dccfae', light)} />

          {/* Port, on one of the small tables. */}
          <SmallTable x={572} y={838} s={1.24} light={light} />
          <ellipse cx="572" cy="678" rx="60" ry="10" fill="#c9cdd2" /><ellipse cx="572" cy="676" rx="52" ry="7" fill="#eef1f2" />
          <path d="M542 672 Q516 668 520 640 Q524 616 550 610 V592 h20 V610 Q596 616 600 640 Q604 668 578 672Z" fill="#dcebec" opacity="0.6" stroke="#f3fafa" strokeWidth="2.5" />
          <path d="M522 651 Q560 656 598 651 Q596 667 578 670 H542 Q524 667 522 651Z" fill="#7a1f33" /><path d="M550 592 h20 l4 -5 h-28Z" fill="#eef6f6" /><path d="M560 587 l-13 -10 q13 -14 26 0Z" fill="#dcebec" stroke="#f8fcfc" strokeWidth="2.5" /><path d="M530 636 Q532 622 546 618" stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M541 624 h42 v32 h-42Z" fill={PAPER} stroke="#8b8a7e" strokeWidth="1.4" /><path d="M547 629 v23 M577 629 v23" stroke="#77756c" strokeWidth="1.4" /><g fill="#b9b5a8">{[631, 637, 644, 649].map((y) => <ellipse key={y} cx="574" cy={y} rx="6" ry="2.6" />)}</g><path d="M547 631 h6 M547 635 h6 M547 639 h10 M571 632 h6 M571 638 h6 M571 645 h6 M571 650 h6" stroke="#4c5058" strokeWidth="2" />
          <path d="M610 642 h22 q0 17 -8 19 v11 h7 v3 h-20 v-3 h7 v-11 q-8 -2 -8 -19Z" fill="#dcebec" opacity="0.8" stroke="#f3fafa" strokeWidth="1.8" /><path d="M612 651 h18 q-2 9 -9 9 q-7 0 -9 -9Z" fill="#7a1f33" />

          {/* The wireless on its stand, dial alight. */}
          <Shadow x={1330} y={690} rx={64} />
          <path d="M1284 562 h100 v118 h-12 v-60 h-76 v60 h-12Z" fill={teakLow} /><path d="M1276 552 h116 v14 h-116Z" fill={teak} />
          <Glow id={`${id}-dial`} x={1334} y={516} r={110} light={light} o={0.55} />
          <g transform="translate(1245 392) scale(0.25)">
            <path d="M130 640 V330 Q140 130 354 124 Q570 130 580 330 V640Z" fill={teak} stroke={dark} strokeWidth="14" />
            <path d="M170 420 V336 Q180 176 354 170 Q530 176 540 336 V420Z" fill={mix('#8a7a5a', '#cfb27a', light)} />
            <path d="M354 170 V420 M262 192 Q290 320 262 420 M446 192 Q418 320 446 420 M170 330 Q354 290 540 330 M170 420 V336 Q180 176 354 170 Q530 176 540 336 V420Z" stroke={teakLow} strokeWidth="15" fill="none" />
            <path d="M264 446 H446 V548 H264Z" fill="#ffdf95" stroke={BRASS} strokeWidth="11" /><path d="M284 530 a72 72 0 0 1 142 0" stroke="#7a4a1c" strokeWidth="7" fill="none" /><path d="M355 532 L388 470" stroke="#a8322a" strokeWidth="9" />
            {[210, 354, 500].map((x) => <circle key={x} cx={x} cy="594" r="25" fill={INK} stroke={BRASS} strokeWidth="5" />)}
          </g>

          {/* The big chair: flowered, with a dent in it. */}
          <Shadow x={1470} y={796} rx={106} />
          <path d="M1396 612 Q1392 470 1424 454 Q1474 436 1524 454 Q1552 470 1550 612 V740 H1396Z" fill={chair} /><path d="M1414 640 Q1410 494 1434 474 Q1474 462 1514 474 Q1534 494 1532 640Z" fill={chairLow} opacity="0.6" />
          <path d="M1400 652 Q1470 628 1546 652 V700 H1400Z" fill={chair} /><path d="M1404 654 Q1470 674 1542 654" stroke={chairLow} strokeWidth="4" fill="none" /><path d="M1390 700 H1550 V772 H1390Z" fill={chairLow} /><path d="M1390 700 H1550" stroke={chair} strokeWidth="5" />
          <path d="M1372 640 Q1370 600 1396 598 Q1422 600 1420 640 V778 H1376Z M1522 640 Q1520 600 1540 598 Q1556 600 1556 640 V778 H1524Z" fill={chair} stroke={chairLow} strokeWidth="4" /><path d="M1382 778 h16 v14 h-16Z M1532 778 h16 v14 h-16Z" fill={dark} />
          {[[1436, 500], [1486, 482], [1520, 530], [1452, 560], [1500, 588], [1438, 616], [1398, 690], [1394, 746], [1540, 700], [1470, 740]].map(([cx, cy], i) => <g key={i}><path d={`M${cx! - 13} ${cy! + 8} q8 -12 13 -8 q6 -10 14 2 q-8 10 -27 6Z`} fill={mix('#54775a', '#8fb389', light)} /><circle cx={cx} cy={cy} r="7.5" fill={petal} /><circle cx={cx} cy={cy} r="3" fill={PAPER} /></g>)}
          <path d="M1444 648 Q1440 604 1462 598 Q1490 592 1512 600 Q1522 608 1516 650 Q1480 660 1444 648Z" fill={mix('#8a7a4e', '#d0ab5c', light)} /><path d="M1450 644 Q1480 652 1510 645" stroke={mix('#5f5434', '#97793a', light)} strokeWidth="3" fill="none" />
          {/* A corner of an exercise book beside the cushion. */}
          <path d="M1424 652 L1431 604 L1457 609 L1450 656Z" fill="#3a4f78" stroke="#1f2b45" strokeWidth="2" /><path d="M1435 614 l15 3 l-2 10 l-14 -3Z" fill={PAPER} /><path d="M1452 610 l4 1 l-6 43 l-4 0Z" fill="#a8322a" />
          {/* Earphones over the arm. Their wire goes to the set. */}
          <path d="M1374 612 Q1346 640 1350 590 Q1352 560 1362 550" stroke={INK} strokeWidth="3" fill="none" />
          <path d="M1378 630 Q1376 580 1397 580 Q1418 580 1416 630" stroke={INK} strokeWidth="6" fill="none" /><path d="M1380 612 Q1382 588 1397 586" stroke="#aab4b5" strokeWidth="2" fill="none" /><ellipse cx="1378" cy="636" rx="9" ry="14" fill={INK} /><ellipse cx="1416" cy="636" rx="9" ry="14" fill={INK} /><ellipse cx="1376" cy="636" rx="4" ry="9" fill="#8a7566" /><ellipse cx="1414" cy="636" rx="4" ry="9" fill="#8a7566" />

          {/* A standard lamp behind it. */}
          <Glow id={`${id}-std`} x={1470} y={300} r={250} light={light} o={0.55} />
          <path d="M1470 456 V330" stroke={BRASS} strokeWidth="7" /><path d="M1414 330 L1438 256 H1502 L1526 330Z" fill="#f3cf86" /><path d="M1440 330 L1454 256 M1470 330 V256 M1500 330 L1486 256" stroke="#c9923f" strokeWidth="2.5" /><path d={range(12).map((i) => `M${1418 + i * 9.5} 330 v9`).join(' ')} stroke="#a8453c" strokeWidth="4" />
        </g>
      ),
      front: (
        <g>
          {/* More small tables, close to. */}
          <path d="M-80 850 Q40 822 150 850 Q160 866 60 878 L-80 880Z" fill={mix('#1a1c1c', '#5f452f', light)} /><path d="M34 876 h16 v90 h-16Z" fill={mix('#121414', '#3a291d', light)} />
          <path d="M22 848 q-8 -40 16 -44 h24 q24 4 16 44Z" fill={mix('#26383a', '#4a6a78', light)} />
          <g className="sway"><path d={range(9).map((i) => { const a = (i - 4) * 0.36; const x = 50 + Math.sin(a) * 120; const y = 806 - Math.cos(a) * 130; return `M50 806 Q${(50 + x) / 2 - 8} ${y - 6} ${x.toFixed(1)} ${(y + Math.abs(i - 4) * 14).toFixed(1)} Q${(50 + x) / 2 + 12} ${y + 26} 50 806Z`; }).join(' ')} fill={mix('#1b2b25', '#456a4c', light)} /></g>
          <path d="M1680 852 Q1580 830 1500 856 Q1500 872 1580 880 H1680Z" fill={mix('#1a1c1c', '#5f452f', light)} /><path d="M1592 878 h16 v90 h-16Z" fill={mix('#121414', '#3a291d', light)} />
        </g>
      ),
    };
  },
};
