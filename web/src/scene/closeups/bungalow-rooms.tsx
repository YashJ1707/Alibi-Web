// Close-ups in the bungalow's office, bedroom and drawing room.
import type { CloseUpArt } from '../art.ts';
import { BRASS, BRASS_LIT, range } from '../bits.tsx';
import { Boards, DrawerFront, GOLD, GREEN, IRON, OAK, Panels, PaperKnife, RAIN, Rain, STEEL, TAPE, TEAK } from './bungalow-parts.tsx';
import { Fill, Glow, Grain, INK, PAPER, SHADE, Scrawl, Sheet, chance } from './parts.tsx';

const RED = '#a8322a';
const WHITE = { base: '#efe9de', lit: '#fdfaf2', dark: '#a8a292' };

const desk: CloseUpArt = {
  areas: {
    'desk-1': { x: 284, y: 590, w: 700, h: 266 },
    'desk-2': { x: 600, y: 616, w: 320, h: 130 },
    'desk-3': { x: 1040, y: 236, w: 250, h: 260 },
  },
  paint({ visible, examined }, id) {
    const open = examined.has('desk-1');
    // Pens, nibs and clips, each in its own tray.
    const trays: [number, number][] = [[336, 100], [444, 72], [524, 76]];
    return (
      <g>
        <Fill to={560} fill={OAK.base} /><Grain x={-80} y={-40} w={1760} h={590} n={24} seed={7} stroke={OAK.dark} />
        {/* Blotter, with a ruler along its edge. */}
        <path d="M400 90 H980 L1000 500 H376Z" fill={SHADE} opacity="0.3" transform="translate(6 9)" /><path d="M400 90 H980 L1000 500 H376Z" fill="#3a2a26" /><path d="M424 104 H958 L974 486 H404Z" fill="#c9d3c4" />
        <path d="M470 180 q40 -16 80 0 M600 300 q60 -20 120 4 M780 200 q30 -14 70 0 M500 400 q30 -10 50 0" stroke="#8fa3a0" strokeWidth="4" fill="none" opacity="0.6" /><path d="M390 90 h60 l-66 62Z M990 90 h-60 l64 62Z" fill="#6b4028" />
        <path d="M376 500 H1000 V534 H376Z" fill={SHADE} opacity="0.3" transform="translate(4 7)" /><path d="M376 500 H1000 V534 H376Z" fill="#d9b266" /><path d="M376 500 H1000 V507 H376Z" fill="#f0d598" /><path d={range(61).map((i) => `M${388 + i * 10} 534 v-${i % 5 ? 9 : 17}`).join(' ')} stroke="#6b4a1c" strokeWidth="2.5" />
        {/* A pot of gum, a reel of tape, pencils in a row. */}
        <ellipse cx="136" cy="300" rx="84" ry="22" fill={SHADE} opacity="0.35" /><path d="M66 180 H196 L204 290 Q132 322 58 290Z" fill="#d6a24a" /><path d="M78 190 L72 284" stroke="#f3d38c" strokeWidth="11" /><path d="M64 220 H198 L202 272 H60Z" fill="#f1e7cf" /><path d="M78 240 h84 M78 256 h56" stroke="#8c4b2c" strokeWidth="6" /><ellipse cx="131" cy="180" rx="65" ry="18" fill="#3a2a26" /><path d="M131 176 L170 50" stroke={TEAK.dark} strokeWidth="13" /><path d="M118 180 q12 -30 28 0Z" fill="#d6a24a" />
        <ellipse cx="262" cy="470" rx="92" ry="32" fill={SHADE} opacity="0.3" /><path d="M172 430 a88 42 0 0 0 176 0 v22 a88 42 0 0 1 -176 0Z" fill={TAPE.dark} /><ellipse cx="260" cy="430" rx="88" ry="42" fill={TAPE.base} /><ellipse cx="260" cy="430" rx="70" ry="32" fill="none" stroke={TAPE.dark} strokeWidth="3" /><ellipse cx="260" cy="430" rx="52" ry="23" fill="none" stroke={TAPE.lit} strokeWidth="4" /><ellipse cx="260" cy="430" rx="32" ry="14" fill={TEAK.dark} /><path d="M330 456 q30 24 20 60" stroke={TAPE.base} strokeWidth="12" fill="none" />
        {range(5).map((i) => <g key={i}><path d={`M${466 + i * 26} 30 V-60`} stroke={['#a8322a', '#2f5d46', '#a8322a', '#c99a5c', '#26324a'][i]} strokeWidth="14" /><path d={`M${459 + i * 26} 30 h14 l-7 24Z`} fill="#ead3a4" /><path d={`M${463 + i * 26} 44 h6 l-3 10Z`} fill={INK} /></g>)}
        {/* The telephone. */}
        <ellipse cx="1436" cy="376" rx="140" ry="28" fill={SHADE} opacity="0.4" /><path d="M1320 366 Q1330 250 1390 220 H1480 Q1540 250 1550 366 Q1436 396 1320 366Z" fill="#1d1a20" /><path d="M1336 350 Q1348 260 1398 234" stroke="#5c5866" strokeWidth="8" fill="none" /><circle cx="1436" cy="308" r="48" fill="#3a3642" /><circle cx="1436" cy="308" r="48" fill="none" stroke={BRASS} strokeWidth="4" />{range(10).map((i) => <circle key={i} cx={1436 + Math.cos(i * 0.56 - 0.6) * 34} cy={308 + Math.sin(i * 0.56 - 0.6) * 34} r="7.5" fill="#f1e7cf" />)}<circle cx="1436" cy="308" r="15" fill="#f1e7cf" /><path d="M1300 196 Q1300 150 1350 154 Q1436 180 1520 154 Q1572 150 1572 196 Q1566 220 1530 214 L1510 196 Q1436 214 1362 196 L1342 214 Q1304 220 1300 196Z" fill="#26222a" /><path d="M1316 180 Q1326 164 1352 166 Q1436 190 1520 166" stroke="#5c5866" strokeWidth="6" fill="none" />
        {visible.has('desk-3') && (
          <g transform="rotate(3 1160 366)">
            <path d="M1062 262 h200 v216 h-200Z" fill={SHADE} opacity="0.35" transform="translate(6 10)" /><path d="M1060 256 h200 v220 h-200Z" fill="#d8ceb4" /><path d="M1056 250 h200 v216 h-200Z" fill="#fbf6e6" /><path d="M1056 250 h200 v26 h-200Z" fill="#26324a" />
            <path d="M1156 288 V456 M1070 310 H1244" stroke={RED} strokeWidth="3" /><Scrawl x={1072} y={302} w={74} rows={1} gap={14} size={11} seed={2} /><Scrawl x={1168} y={302} w={74} rows={1} gap={14} size={11} seed={5} /><Scrawl x={1086} y={334} w={56} rows={6} gap={21} size={13} seed={13} /><Scrawl x={1180} y={334} w={56} rows={6} gap={21} size={13} seed={31} />
            <path d="M1078 342 l70 -9 M1176 405 l64 -8" stroke={RED} strokeWidth="4" /><path d="M1266 474 L1290 330" stroke="#d6a24a" strokeWidth="11" strokeLinecap="round" /><path d="M1266 474 l3 -16" stroke={INK} strokeWidth="8" />
          </g>
        )}
        {/* The front. */}
        <Fill y={556} to={592} fill={OAK.lit} /><Fill y={588} fill="#8a6031" /><Fill y={588} to={606} fill={SHADE} o={0.45} /><Grain x={-80} y={620} w={1760} h={300} n={12} seed={6} />
        <DrawerFront x={-200} y={626} w={460} h={200} /><DrawerFront x={1040} y={626} w={460} h={200} />
        {open && (
          <g>
            <path d="M340 598 H928 L984 766 H284Z" fill="#23140f" /><path d="M340 598 L284 766 H322 L360 608Z M928 598 L984 766 H946 L908 608Z" fill={OAK.dark} /><path d="M358 606 H910 L944 762 H324Z" fill="#c79f6a" />
            {trays.map(([x, w], i) => <g key={x}><path d={`M${x + 10} 620 h${w - 8} l${4 - i * 3} 104 h${-w}Z`} fill="#8f6a3c" stroke={OAK.dark} strokeWidth="4" /><path d={`M${x + 12} 732 h${w - 18} v20 h${18 - w}Z`} fill={PAPER} /><Scrawl x={x + 18} y={747} w={w - 34} rows={1} gap={10} size={8} seed={i + 40} /></g>)}
            <path d="M362 632 L356 714 M380 632 L376 714 M398 632 L396 714 M416 632 L416 714" stroke="#26324a" strokeWidth="9" /><path d="M356 714 l3 -18 M376 714 l2 -18 M396 714 v-18 M416 714 v-18" stroke={BRASS_LIT} strokeWidth="8" />
            {range(9).map((i) => <path key={i} d={`M${462 + (i % 3) * 18} ${642 + Math.floor(i / 3) * 24} l5 14 h-10Z`} fill={i % 2 ? BRASS : STEEL.base} />)}{range(9).map((i) => <path key={i} d={`M${542 + (i % 3) * 18} ${640 + Math.floor(i / 3) * 24} v14 a5 5 0 0 0 10 0 v-12 a3 3 0 0 0 -6 0 v10`} stroke={STEEL.lit} strokeWidth="3" fill="none" />)}
            <path d="M620 620 H902 L912 724 H616Z" fill="#8f6a3c" stroke={OAK.dark} strokeWidth="4" /><path d="M620 620 H902 L903 634 H619Z" fill={SHADE} opacity="0.4" /><path d="M700 732 h130 v20 h-130Z" fill={PAPER} /><Scrawl x={710} y={747} w={110} rows={1} gap={10} size={8} seed={47} />
            {visible.has('desk-2') && <g transform="translate(764 676) rotate(4) scale(0.95)"><PaperKnife /></g>}
            <path d="M340 598 H928 L932 616 H336Z" fill={SHADE} opacity="0.5" />
          </g>
        )}
        {visible.has('desk-1') && <DrawerFront x={open ? 292 : 316} y={open ? 762 : 626} w={open ? 684 : 636} h={open ? 92 : 118} />}
        <Glow id={id} light={RAIN.pale} />
      </g>
    );
  },
};

const RentBook = ({ x, y, fill, turn = 0 }: { x: number; y: number; fill: string; turn?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${turn})`}><path d="M0 0 H70 V176 H0Z" fill={fill} /><path d="M6 0 V176" stroke="#fff" strokeWidth="6" opacity="0.25" /><path d="M0 26 H70 M0 34 H70 M0 146 H70" stroke={BRASS_LIT} strokeWidth="4" /><path d="M14 54 h42 v44 h-42Z" fill={PAPER} /><Scrawl x={19} y={74} w={32} rows={2} gap={15} size={9} seed={x} /></g>
);

const cabinet: CloseUpArt = {
  areas: { 'cabinet-1': { x: 466, y: 108, w: 402, h: 264 }, 'cabinet-2': { x: 390, y: 556, w: 820, h: 196 } },
  paint({ visible }, id) {
    const tabs = (y: number, x: number, w: number, n: number, skip: (i: number) => boolean) => range(n).map((i) => !skip(i) && <g key={i}><path d={`M${x + (i % 5) * (w / 5)} ${y + i * 10} h${w / 6} l8 20 H${x + w} v40 H${x} v-40 h${(i % 5) * (w / 5) - 8}Z`} fill={['#d8c08a', '#cdb27a', '#e2cd9c'][i % 3]} stroke="#9a8250" strokeWidth="2.5" /><path d={`M${x + (i % 5) * (w / 5) + 12} ${y + 12 + i * 10} h${w / 6 - 26}`} stroke={INK} strokeWidth="4" /></g>);
    return (
      <g>
        <Fill fill="#a8bdb4" /><Fill y={560} fill="#5d7680" /><Fill y={544} to={566} fill="#a9b6b0" /><Fill y={790} to={830} fill="#d5dad3" />
        <Boards y={830} fill="#6d4a34" />
        <path d="M250 -60 H1350 V900 H250Z" fill={SHADE} opacity="0.3" transform="translate(16 0)" /><path d="M250 -60 H1350 V900 H250Z" fill={OAK.base} /><path d="M1290 -60 H1350 V900 H1290Z" fill={OAK.dark} opacity="0.5" /><Grain x={260} y={0} w={1060} h={860} n={22} seed={3} stroke={OAK.dark} />
        {/* Two drawers drawn out, one above the other. */}
        {[[96, 372, 0], [492, 744, 1]].map(([top = 0, front = 0, low]) => (
          <g key={top}>
            <path d={`M330 ${top} H1270 L1310 ${front} H290Z`} fill="#20150d" /><path d={`M330 ${top} L290 ${front} h36 L356 ${top + 14}Z M1270 ${top} L1310 ${front} h-36 L1244 ${top + 14}Z`} fill={OAK.dark} />
            {!low && tabs(top + 44, 366, 868, 16, (i) => i > 5 && i < 12)}
            {!low && visible.has('cabinet-1') && (
              <g>
                <path d="M490 196 L506 156 H640 L652 180 H842 L852 380 H480Z" fill="#b98f4c" />
                {/* Two chits in one hand, the front one answered across in red. */}
                <g transform="rotate(3 690 240)"><path d="M548 112 H836 V360 H548Z" fill="#f4efe0" stroke="#b9a98a" strokeWidth="3" /><Scrawl x={568} y={141} w={250} rows={3} gap={24} size={13} seed={27} weight={2.6} /></g>
                <g transform="rotate(-4 640 250)"><path d="M508 182 h270 v170 h-270Z" fill={PAPER} stroke="#b9a98a" strokeWidth="3" /><Scrawl x={526} y={210} w={236} rows={4} gap={24} size={13} seed={9} weight={2.6} /><g transform="rotate(-8 640 235)"><Scrawl x={536} y={236} w={220} rows={2} gap={30} size={20} seed={15} weight={4.5} ink="#c0342c" /></g></g>
                <path d="M474 300 Q660 274 858 304 L866 400 H468Z" fill="#dcb76e" /><path d="M474 300 Q660 274 858 304" stroke="#f3d9a0" strokeWidth="5" fill="none" /><path d="M560 304 h200 v48 h-200Z" fill={PAPER} stroke="#a8322a" strokeWidth="3" /><Scrawl x={574} y={336} w={172} rows={1} gap={20} size={16} seed={20} weight={3.5} />
              </g>
            )}
            {!!low && visible.has('cabinet-2') && (
              <g>
                {range(4).map((i) => <RentBook key={i} x={376 + i * 74} y={566 - (i % 2) * 6} fill={['#7a2f2b', '#2f5d46', '#7a2f2b', '#26324a'][i]!} />)}
                {/* One lying open: columns, and a foot that has been rubbed at. */}
                <g transform="translate(0 0)"><path d="M700 586 L1190 574 L1212 752 H690Z" fill="#7a2f2b" /><path d="M712 588 Q830 566 946 592 Q1070 562 1180 578 L1198 744 Q1070 728 950 752 Q820 730 702 748Z" fill="#fbf6e6" /><path d="M946 592 L950 752" stroke="#b9a98a" strokeWidth="5" />
                  <path d="M836 584 L832 742 M900 588 L900 744 M1078 578 L1086 734 M1142 576 L1152 738" stroke={RED} strokeWidth="2.5" /><Scrawl x={728} y={614} w={96} rows={5} gap={21} size={11} seed={3} weight={2.2} /><Scrawl x={846} y={614} w={46} rows={5} gap={21} size={11} seed={23} weight={2.2} /><Scrawl x={968} y={612} w={96} rows={5} gap={21} size={11} seed={33} weight={2.2} /><Scrawl x={1090} y={606} w={46} rows={5} gap={21} size={11} seed={43} weight={2.2} />
                  <path d="M838 716 q26 -14 56 0 q6 16 -4 20 q-28 8 -50 0Z M1084 706 q28 -12 58 0 q8 16 -2 22 q-30 6 -52 -2Z" fill="#b9b3a2" /><path d="M842 722 l46 -4 M846 732 l40 -6 M1092 714 l44 -4 M1094 724 l42 -6" stroke="#e8e2d0" strokeWidth="4" /><Scrawl x={848} y={734} w={64} rows={1} gap={14} size={16} seed={51} weight={4} /><Scrawl x={1094} y={726} w={64} rows={1} gap={14} size={16} seed={57} weight={4} /></g>
              </g>
            )}
            <path d={`M284 ${front} H1316 V${front + 116} H284Z`} fill={OAK.base} stroke={OAK.dark} strokeWidth="7" /><path d={`M284 ${front} H1316 V${front + 14} H284Z`} fill={OAK.lit} /><Grain x={300} y={front + 20} w={1000} h={90} n={5} seed={front} stroke={OAK.dark} />
            <path d={`M690 ${front + 32} h220 v40 h-220Z`} fill={PAPER} stroke={BRASS} strokeWidth="9" /><Scrawl x={708} y={front + 60} w={184} rows={1} gap={20} size={16} seed={front} weight={3.5} /><path d={`M730 ${front + 84} q70 34 140 0`} stroke={BRASS} strokeWidth="13" fill="none" /><path d={`M736 ${front + 84} q64 28 128 0`} stroke={BRASS_LIT} strokeWidth="4" fill="none" />
          </g>
        ))}
        {/* A black umbrella stand and a coat hook, both exactly upright. */}
        <path d="M80 620 h110 v230 h-110Z" fill={GREEN.base} /><path d="M80 650 h110 M80 820 h110" stroke={BRASS} strokeWidth="7" /><path d="M112 620 V430 M158 620 V450" stroke="#1d1a20" strokeWidth="17" /><path d="M112 430 q0 -40 28 -34" stroke={TEAK.lit} strokeWidth="13" fill="none" />
        <Sheet x={1420} y={150} w={130} h={180}><path d={range(7).map((i) => `M14 ${40 + i * 19} h100`).join(' ')} stroke="#8d8576" strokeWidth="4" /><path d="M14 20 h60" stroke={RED} strokeWidth="6" /></Sheet><circle cx="1485" cy="154" r="8" fill={BRASS} />
        <Glow id={id} light={RAIN.pale} />
      </g>
    );
  },
};

const CHAIN = 'M906 668 Q840 600 930 566 Q1040 540 1090 590 Q1130 640 1060 680 Q1010 706 1010 740';
const cashBox: CloseUpArt = {
  areas: { 'cash-box-1': { x: 860, y: 536, w: 310, h: 280 } },
  paint({ visible }, id) {
    return (
      <g>
        <Fill fill="#9aa79b" /><path d="M-80 380 H1680" stroke="#7d8b80" strokeWidth="5" /><Boards y={420} fill="#6f5242" />
        {/* The foot of the bed, under its sheet. */}
        <path d="M-80 -60 H330 V300 Q300 330 280 300 Q240 340 200 302 Q150 344 100 302 Q40 340 -80 300Z" fill="#dfe0d4" /><path d="M200 300 Q180 120 210 -60 M60 310 Q80 160 50 -60 M290 300 Q280 180 300 -60" stroke="#aab0a4" strokeWidth="6" fill="none" /><path d="M330 -60 h30 V470 h-30Z" fill={TEAK.base} />
        {/* The cane chair. */}
        <path d="M420 -60 V500 M1240 -60 V500" stroke={TEAK.base} strokeWidth="42" /><path d="M408 -60 V500 M1228 -60 V500" stroke={TEAK.lit} strokeWidth="8" /><path d="M430 20 Q830 -40 1230 20 V130 Q830 76 430 130Z" fill={TEAK.lit} /><path d="M430 210 Q830 160 1230 210 V262 Q830 214 430 262Z" fill={TEAK.base} /><path d="M430 24 Q830 -34 1230 24" stroke="#c08a54" strokeWidth="7" fill="none" />
        <path d="M400 490 H1262 L1390 830 H270Z" fill={TEAK.base} /><path d="M446 514 H1214 L1312 800 H346Z" fill="#c9a96c" /><path d={`${range(24).map((i) => `M${458 + i * 32} 514 L${360 + i * 40.6} 800`).join(' ')} ${range(9).map((i) => `M${440 - i * 12} ${530 + i * 32} H${1220 + i * 12}`).join(' ')}`} stroke="#8f7238" strokeWidth="5" opacity="0.8" /><path d="M270 830 H1390 V872 H270Z" fill={TEAK.lit} /><path d="M320 872 h50 v90 h-50Z M1290 872 h50 v90 h-50Z" fill={TEAK.dark} />
        {/* The box, open and empty. */}
        <path d="M420 716 H860 L900 772 H380Z" fill={SHADE} opacity="0.45" />
        <path d="M420 210 H846 L826 452 H440Z" fill={IRON.base} /><path d="M420 210 H846 L844 222 H421Z" fill={IRON.lit} /><path d="M442 230 H824 L808 440 H456Z" fill={IRON.dark} /><path d="M500 266 L764 262 L758 402 L508 406Z" fill="#f1e6cc" /><Scrawl x={526} y={298} w={210} rows={4} gap={29} size={16} seed={12} weight={3} /><path d="M500 266 l14 10 M764 262 l-12 10" stroke="#c9ad74" strokeWidth="7" />
        <path d="M440 452 H826 L858 540 H408Z" fill="#0f1114" /><path d="M462 460 H806 L828 530 H438Z" fill="#23282c" /><path d="M462 460 H806 L810 476 H458Z" fill="#000" opacity="0.5" /><path d="M470 452 h44 v14 h-44Z M750 452 h44 v14 h-44Z" fill={GOLD.base} />
        <path d="M400 536 H866 V738 H400Z" fill={IRON.base} /><path d="M400 536 H866 V550 H400Z" fill={IRON.lit} /><path d="M422 568 H844 V718 H422Z" fill="none" stroke={IRON.dark} strokeWidth="5" /><g fill={IRON.lit}>{[422, 530, 736, 844].flatMap((x) => [568, 718].map((y) => <circle key={`${x}${y}`} cx={x} cy={y} r="6.5" />))}</g><path d="M820 550 H866 V738 H820Z" fill="#000" opacity="0.22" /><path d="M414 556 V726" stroke="#7a868d" strokeWidth="5" /><path d="M596 590 h74 v90 q-37 24 -74 0Z" fill={GOLD.base} /><path d="M602 596 h62" stroke={GOLD.lit} strokeWidth="6" /><circle cx="633" cy="630" r="11" fill="#0f1114" /><path d="M628 632 h10 l5 30 h-20Z" fill="#0f1114" />
        <path d="M480 536 Q440 600 400 636" stroke="#c9ad74" strokeWidth="5" fill="none" />
        <g transform="translate(300 616) rotate(-16)"><path d="M6 8 H200 L226 58 L200 118 H6Z" fill={SHADE} opacity="0.35" /><path d="M0 0 H190 L216 52 L190 108 H0Z" fill="#dcbf8a" /><path d="M10 10 H184 L204 52 L184 98 H10Z" fill="none" stroke="#a8322a" strokeWidth="3" /><circle cx="196" cy="52" r="8" fill={TEAK.dark} /><Scrawl x={20} y={36} w={156} rows={4} gap={19} size={12} seed={28} weight={2.6} /></g>
        {visible.has('cash-box-1') && (
          <g fill="none">
            <path d={CHAIN} stroke={SHADE} strokeWidth="11" opacity="0.4" transform="translate(4 9)" /><path d={`${CHAIN} M906 668 Q960 730 1010 740`} stroke="#9a6a1c" strokeWidth="10" strokeDasharray="13 5" strokeLinecap="round" /><path d={`${CHAIN} M906 668 Q960 730 1010 740`} stroke={GOLD.lit} strokeWidth="5" strokeDasharray="9 9" />
            {/* The clasp, done up. */}
            <rect x="982" y="544" width="42" height="21" rx="9" fill={GOLD.lit} stroke="#8a5a1e" strokeWidth="3" transform="rotate(4 1000 554)" /><path d="M1004 546 v18" stroke="#8a5a1e" strokeWidth="4" />
            <g transform="translate(1016 752) rotate(-32)"><path d="M0 22 H116 M88 22 v26 M108 22 v20" stroke={SHADE} strokeWidth="13" opacity="0.35" transform="translate(4 8)" /><circle r="22" cy="22" cx="-8" stroke={GOLD.base} strokeWidth="13" /><path d="M14 22 H122 M92 22 v26 M112 22 v20" stroke={GOLD.base} strokeWidth="13" /><path d="M16 18 H120" stroke={GOLD.lit} strokeWidth="4" /></g>
          </g>
        )}
        <Glow id={id} light={RAIN.pale} />
      </g>
    );
  },
};

const bedside: CloseUpArt = {
  areas: { 'bedside-1': { x: 240, y: 520, w: 430, h: 270 }, 'bedside-2': { x: 770, y: 420, w: 560, h: 330 } },
  paint({ visible, examined }, id) {
    const out = examined.has('bedside-2');
    return (
      <g>
        <Fill fill="#9aa79b" /><path d="M-80 60 H240 V470 H-80Z" fill={TEAK.base} /><path d="M-80 60 H240 V84 H-80Z" fill={TEAK.lit} /><path d="M-60 120 H200 V440 H-60Z" fill="none" stroke={TEAK.dark} strokeWidth="8" /><path d="M-80 260 Q60 220 190 270 Q230 330 180 420 Q60 470 -80 440Z" fill="#e4e4d8" /><path d="M-40 300 q60 30 130 10 M10 420 q60 -20 130 -10" stroke="#aab0a4" strokeWidth="6" fill="none" />
        {/* Closed shutters. */}
        <path d="M1180 -60 H1600 V330 H1180Z" fill={TEAK.dark} /><path d="M1200 -60 H1382 V310 H1200Z M1398 -60 H1580 V310 H1398Z" fill="#5f7f70" /><path d={range(10).map((i) => `M1218 ${-20 + i * 32} H1364 M1416 ${-20 + i * 32} H1562`).join(' ')} stroke="#3b564a" strokeWidth="13" /><path d={range(10).map((i) => `M1218 ${-12 + i * 32} H1364 M1416 ${-12 + i * 32} H1562`).join(' ')} stroke={RAIN.pale} strokeWidth="3" opacity="0.6" />
        {/* The table top. */}
        <path d="M150 430 H1450 L1620 860 H-20Z" fill={TEAK.lit} /><Grain x={60} y={450} w={1480} h={390} n={18} seed={5} stroke={TEAK.dark} /><path d="M-20 860 H1620 V910 H-20Z" fill={TEAK.base} /><path d="M-20 906 H1620 V960 H-20Z" fill={TEAK.dark} />
        {/* The wall lamp, the water, and a stand with nothing on it. */}
        <circle cx="420" cy="180" r="230" fill="#ffd590" opacity="0.13" /><circle cx="420" cy="180" r="130" fill="#ffd590" opacity="0.16" /><path d="M352 336 H488 V350 H352Z M412 350 h16 v50 h-16Z" fill={TEAK.dark} /><path d="M366 336 Q372 312 396 308 Q372 270 396 240 H444 Q468 270 444 308 Q468 312 474 336Z" fill={BRASS} /><path d="M392 300 Q380 270 400 246" stroke={BRASS_LIT} strokeWidth="6" fill="none" /><path d="M390 240 Q366 180 398 60 H442 Q474 180 450 240Z" fill="#fff1c4" opacity="0.75" /><path d="M420 226 Q394 190 420 126 Q446 190 420 226Z" fill="#f2a640" /><path d="M420 222 Q408 200 420 170 Q432 200 420 222Z" fill="#fff3c0" />
        <ellipse cx="660" cy="502" rx="66" ry="14" fill={SHADE} opacity="0.3" /><path d="M606 340 L618 494 Q660 510 702 494 L714 340Z" fill="#d5e2de" opacity="0.6" /><path d="M611 410 L618 492 Q660 508 702 492 L709 410 Q660 424 611 410Z" fill="#a8c4c0" opacity="0.8" /><ellipse cx="660" cy="340" rx="54" ry="13" fill="none" stroke="#f0f6f3" strokeWidth="4" /><path d="M624 360 L632 480" stroke="#fff" strokeWidth="7" opacity="0.8" />
        <ellipse cx="1000" cy="446" rx="100" ry="17" fill={SHADE} opacity="0.35" /><path d="M914 440 Q1000 412 1086 440 Q1000 464 914 440Z" fill={TEAK.dark} /><path d="M992 432 Q980 340 1000 250 Q1016 226 1044 238 Q1060 260 1038 270" stroke={BRASS} strokeWidth="13" fill="none" strokeLinecap="round" /><path d="M986 420 Q978 340 998 262" stroke={BRASS_LIT} strokeWidth="4" fill="none" /><ellipse cx="1000" cy="428" rx="52" ry="9" fill="#8f4a58" />
        {visible.has('bedside-1') && (
          <g>
            <Sheet x={286} y={546} w={350} h={226} turn={-5}><Scrawl x={30} y={52} w={280} rows={5} gap={36} size={20} seed={18} weight={3.6} /><path d="M176 78 l60 -14" stroke={INK} strokeWidth="5" /></Sheet>
            <g fill="none" stroke={SHADE} strokeWidth="9" opacity="0.35" transform="translate(6 11)"><circle cx="420" cy="672" r="50" /><circle cx="554" cy="660" r="50" /></g>
            <path d="M372 660 Q380 604 440 606 L590 602 M602 648 Q600 616 560 616 L392 624" stroke="#2a2126" strokeWidth="7" fill="none" strokeLinecap="round" />
            <g fill="#e2efec" fillOpacity="0.5" stroke="#2a2126" strokeWidth="8"><circle cx="420" cy="672" r="48" /><circle cx="554" cy="660" r="48" /></g><path d="M468 664 q18 -20 38 -4" stroke="#2a2126" strokeWidth="8" fill="none" /><path d="M394 656 q10 -20 28 -20 M528 644 q10 -20 28 -20" stroke="#fff" strokeWidth="7" fill="none" strokeLinecap="round" />
          </g>
        )}
        {/* A thick book, shut. */}
        <path d="M760 690 H1300 L1350 760 H740Z" fill={SHADE} opacity="0.4" /><path d="M770 510 L870 440 H1330 L1290 510Z" fill="#3f5a4c" /><path d="M770 510 H1290 V724 H770Z" fill="#e9dfc4" /><path d={range(11).map((i) => `M790 ${536 + i * 16} H1290`).join(' ')} stroke="#b9a98a" strokeWidth="3" /><path d="M1290 510 L1330 440 V650 L1290 724Z" fill="#d8cba8" /><path d="M770 496 H1296 V518 H770Z M770 718 H1296 V740 H770Z" fill="#2f463a" /><path d="M770 496 Q734 616 770 740 H800 Q766 616 800 496Z" fill="#3f5a4c" /><path d="M764 540 q-8 70 2 150" stroke={BRASS_LIT} strokeWidth="5" fill="none" /><path d="M900 460 L1250 460 L1230 494 L874 494Z" fill="none" stroke={BRASS} strokeWidth="4" /><path d="M990 470 h140 M970 482 h150" stroke={BRASS_LIT} strokeWidth="5" />
        {visible.has('bedside-2') && (
          <g transform={out ? 'translate(-10 46)' : undefined}>
            <path d={out ? 'M900 604 H1226 L1240 706 H886Z' : 'M960 604 H1206 L1212 656 H952Z'} fill={SHADE} opacity="0.4" transform="translate(6 10)" />
            {out ? (
              // Drawn out and turned over: the flap, with one line of gum beside another.
              <g><path d="M900 584 H1226 L1240 700 H886Z" fill="#dccfae" /><path d="M900 584 H1226 L1066 660Z" fill="#efe4c6" stroke="#a89868" strokeWidth="4" /><path d="M930 592 L1066 652 L1196 592" stroke="#b98a3c" strokeWidth="7" fill="none" /><path d="M960 592 L1066 638 L1168 592" stroke="#f3cf7c" strokeWidth="5" fill="none" /><path d="M886 700 L1000 634 M1240 700 L1130 632" stroke="#b9a98a" strokeWidth="4" /></g>
            ) : (
              <g><path d="M960 588 H1206 L1214 648 H950Z" fill="#efe4c6" stroke="#a89868" strokeWidth="3" /><path d="M960 588 H1206 L1207 598 H959Z" fill="#8f805a" opacity="0.5" /><path d="M1150 604 h40 v32 h-38Z" fill="#a8322a" /><path d="M1156 610 h28 v20 h-27Z" fill="#d98a7c" /><Scrawl x={980} y={626} w={140} rows={1} gap={16} size={14} seed={3} weight={3} /></g>
            )}
          </g>
        )}
        <Glow id={id} light={RAIN.pale} />
      </g>
    );
  },
};

const verandaDoor: CloseUpArt = {
  areas: { 'veranda-door-1': { x: 552, y: 340, w: 200, h: 224 } },
  paint({ visible }, id) {
    const cols = [120, 336, 552, 868, 1084, 1300];
    return (
      <g>
        <Fill fill="#aebfb6" /><path d="M-80 120 Q200 40 420 130 Q640 40 860 120 Q1120 40 1340 130 Q1500 70 1680 120 V460 H-80Z" fill="#6d8a72" /><path d="M-80 420 H1680 V600 H-80Z" fill="#86a08f" />
        {/* The veranda: a rail, a cane chair, a palm. */}
        <Fill y={600} fill="#9aa396" /><path d="M-80 480 H1680 V504 H-80Z" fill="#d5d2c0" />{range(18).map((i) => <path key={i} d={`M${i * 100 - 60} 504 h20 v110 h-20Z`} fill="#d5d2c0" />)}
        <path d="M980 640 q-60 -200 -170 -210 M990 640 q-20 -230 -70 -300 M1000 640 q20 -230 90 -290 M1010 640 q70 -170 170 -180" stroke="#3f6a48" strokeWidth="26" fill="none" strokeLinecap="round" /><path d="M920 640 h160 l-24 140 h-112Z" fill="#a85c40" /><path d="M200 500 Q200 380 300 380 Q400 380 400 500 V640 H200Z" fill="#c9a96c" /><path d="M200 520 H400 M200 560 H400 M250 390 V640 M300 380 V640 M350 390 V640" stroke="#8f7238" strokeWidth="5" /><path d="M200 640 V800 M400 640 V800" stroke="#8f7238" strokeWidth="16" />
        <Rain x={-60} y={-40} w={1720} h={620} n={110} />
        {/* Dusty panes, one after another. */}
        {cols.map((x, c) => [-108, 116, 340, 564].map((y) => {
          const clean = x === 552 && y === 340;
          return (
            <g key={`${x}${y}`}>
              <path d={`M${x} ${y} h200 v208 h-200Z`} fill="#c9cdbb" opacity={clean ? 0.04 : 0.34 + chance(c + y) * 0.12} />
              <path d={`M${x + 20} ${y + 130} L${x + 120} ${y + 14} M${x + 50} ${y + 150} L${x + 170} ${y + 14}`} stroke="#fff" strokeWidth={clean ? 9 : 6} opacity={clean ? 0.55 : 0.18} />
              {!clean && <path d={`M${x} ${y + 208} v-46 q40 34 100 34 q60 0 100 -30 v42Z`} fill="#a9a58c" opacity="0.45" />}
            </g>
          );
        }))}
        {visible.has('veranda-door-1') && (
          <g fill="none">
            <circle cx="652" cy="444" r="76" stroke="#a08c66" strokeWidth="9" opacity="0.6" /><circle cx="652" cy="444" r="76" stroke="#efe1bd" strokeWidth="6" /><circle cx="652" cy="444" r="72" stroke="#f7fbf9" strokeWidth="1.5" opacity="0.6" /><path d="M700 384 q22 18 26 40" stroke="#fffdf2" strokeWidth="4" strokeLinecap="round" /><path d="M588 484 q8 16 20 26" stroke="#b9b196" strokeWidth="4" />
            <path d="M560 540 q8 -10 18 0 M730 352 l10 8" stroke="#e6dfc8" strokeWidth="6" />
          </g>
        )}
        {/* White bars, the meeting stiles and the catch. */}
        <path d={`${[320, 536, 1068, 1284].map((x) => `M${x} -60 h16 V780 h-16Z`).join(' ')} ${[100, 324, 548].map((y) => `M104 ${y} H760 v16 H104Z M860 ${y} H1500 v16 H860Z`).join(' ')}`} fill={WHITE.base} /><path d={`${[320, 536, 1068, 1284].map((x) => `M${x} -60 h4 V780 h-4Z`).join(' ')} ${[100, 324, 548].map((y) => `M104 ${y} H760 v4 H104Z M860 ${y} H1500 v4 H860Z`).join(' ')}`} fill={WHITE.lit} />
        <path d="M40 -60 H120 V960 H40Z M1500 -60 H1580 V960 H1500Z M752 -60 H868 V960 H752Z M40 772 H1580 V960 H40Z" fill={WHITE.base} /><path d="M808 -60 h6 V960 h-6Z" fill={WHITE.dark} /><path d="M752 -60 h7 V772 h-7Z M868 -60 h-7 V772 h7Z M120 772 H752 V780 H120Z M868 772 H1500 V780 H868Z" fill={WHITE.lit} /><path d="M160 812 H720 V960 H160Z M900 812 H1460 V960 H900Z" fill="#d5d5c6" stroke={WHITE.dark} strokeWidth="7" />
        <path d="M768 372 h50 v170 h-50Z" fill={SHADE} opacity="0.3" transform="translate(5 7)" /><path d="M766 370 h50 v170 h-50Z" fill={BRASS} /><path d="M771 375 v160" stroke={BRASS_LIT} strokeWidth="6" /><path d="M794 428 H750 Q736 428 736 440 Q736 452 750 452 H794Z" fill={BRASS} /><path d="M746 434 H790" stroke={BRASS_LIT} strokeWidth="6" strokeLinecap="round" /><circle cx="792" cy="440" r="18" fill={BRASS} /><circle cx="787" cy="434" r="7" fill={BRASS_LIT} /><circle cx="792" cy="496" r="7" fill="#1c130c" /><path d="M789 498 h6 l3 18 h-12Z" fill="#1c130c" />
        <path d="M-80 -60 H60 Q130 300 50 620 Q90 800 60 960 H-80Z M1680 -60 H1540 Q1470 300 1552 620 Q1510 800 1540 960 H1680Z" fill="#a8685a" /><path d="M10 -60 Q70 300 0 640 V960 M1590 -60 Q1530 300 1600 640 V960" stroke="#7f4a42" strokeWidth="10" fill="none" />
        <Glow id={id} light={RAIN.pale} />
      </g>
    );
  },
};

const Flower = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}><path d="M-6 8 q-30 22 -40 -4 q22 -14 40 4 M8 8 q26 22 40 0 q-20 -16 -40 0" fill="#8fae74" />{range(5).map((i) => <circle key={i} cx={Math.cos(i * 1.257 - 1.57) * 14} cy={Math.sin(i * 1.257 - 1.57) * 14} r="12" fill="#d98f86" />)}<circle r="8" fill="#f7efdb" /></g>
);

const wireless: CloseUpArt = {
  areas: { 'wireless-1': { x: 1130, y: 330, w: 330, h: 240 }, 'wireless-2': { x: 850, y: 540, w: 260, h: 210 } },
  paint({ visible }, id) {
    const chair = { base: '#457064', lit: '#5f9184', dark: '#2c4b44' };
    return (
      <g>
        <Fill fill="#a3b39b" /><path d={range(12).map((i) => `M${i * 160 + 40} -60 V560`).join(' ')} stroke="#b2c0a8" strokeWidth="20" /><g fill="#84977c" opacity="0.8">{range(44).map((i) => <path key={i} d={`M${(i % 11) * 160 - 40 + (Math.floor(i / 11) % 2) * 80} ${40 + Math.floor(i / 11) * 130} q16 -30 32 0 q-16 34 -32 0Z`} />)}</g><Fill y={556} to={574} fill={TEAK.lit} />
        <Panels y={574} to={740} w={260} /><Boards y={740} fill="#6d4a34" />
        {/* The set on its table, dial lit. */}
        <path d="M70 640 H640 V672 H70Z" fill={TEAK.lit} /><path d="M100 672 h30 v290 h-30Z M580 672 h30 v290 h-30Z" fill={TEAK.dark} /><path d="M70 668 H640 V680 H70Z" fill={TEAK.dark} />
        <path d="M130 640 V330 Q140 130 354 124 Q570 130 580 330 V640Z" fill="#7a4a2a" /><path d="M130 640 V330 Q140 130 354 124" stroke="#b07a48" strokeWidth="9" fill="none" /><path d="M170 420 V336 Q180 176 354 170 Q530 176 540 336 V420Z" fill="#c9ad74" /><path d={range(18).map((i) => `M${180 + i * 20} 190 V420`).join(' ')} stroke="#a88a4e" strokeWidth="3" opacity="0.7" /><path d="M354 170 V420 M262 192 Q290 320 262 420 M446 192 Q418 320 446 420 M170 330 Q354 290 540 330" stroke="#5f361c" strokeWidth="13" fill="none" /><path d="M170 420 V336 Q180 176 354 170 Q530 176 540 336 V420Z" fill="none" stroke="#5f361c" strokeWidth="9" />
        <circle cx="354" cy="500" r="96" fill="#ffcf6b" opacity="0.18" /><path d="M264 446 H446 V548 H264Z" fill="#f0c878" stroke={BRASS} strokeWidth="7" /><path d="M284 528 a72 72 0 0 1 142 0" stroke="#7a4a1c" strokeWidth="4" fill="none" /><path d={range(9).map((i) => { const a = Math.PI * (0.1 + i * 0.1); return `M${355 - Math.cos(a) * 62} ${530 - Math.sin(a) * 62} L${355 - Math.cos(a) * 74} ${530 - Math.sin(a) * 74}`; }).join(' ')} stroke="#7a4a1c" strokeWidth="4" /><path d="M355 532 L388 470" stroke={RED} strokeWidth="5" />
        {[210, 354, 500].map((x) => <g key={x}><circle cx={x} cy="594" r="25" fill="#2a1a14" /><circle cx={x} cy="594" r="15" fill="#5b3a28" /><path d={`M${x} 576 v12`} stroke={PAPER} strokeWidth="5" /></g>)}
        {/* The big chair. */}
        <ellipse cx="1120" cy="900" rx="470" ry="50" fill={SHADE} opacity="0.4" /><path d="M810 560 V240 Q820 90 1020 80 Q1230 84 1246 240 V620 H810Z" fill={chair.base} /><path d="M838 540 V250 Q850 120 1020 110 Q1200 114 1214 250 V540Z" fill={chair.lit} />{[[880, 290], [1020, 250], [1166, 280], [1170, 430], [866, 430]].map(([x, y]) => <Flower key={y! + x!} x={x!} y={y!} />)}<path d="M900 96 Q1020 60 1150 98 L1160 200 Q1030 170 890 200Z" fill="#ece6d6" /><path d="M890 200 q14 16 28 -4 q14 14 28 -6 q14 12 28 -4 q14 12 28 -2 q14 12 28 0 q14 12 28 2 q14 12 28 4 q14 14 28 4 q14 12 46 6" stroke="#ece6d6" strokeWidth="9" fill="none" />
        <path d="M800 650 H1260 V880 H800Z" fill={chair.dark} /><path d="M790 620 Q800 584 860 584 H1180 Q1230 584 1240 620 V700 H790Z" fill={chair.lit} /><path d="M794 690 H1238" stroke={chair.dark} strokeWidth="7" /><path d="M870 350 Q1010 320 1100 372 Q1130 470 1096 590 Q980 616 872 590 Q838 470 870 350Z" fill="#d0ab5c" stroke="#97793a" strokeWidth="5" /><path d="M900 380 Q1000 360 1074 396 M894 560 Q980 580 1072 562" stroke="#f0d694" strokeWidth="7" fill="none" strokeDasharray="4 12" strokeLinecap="round" />
        <path d="M700 540 Q700 480 760 480 Q820 480 822 540 V890 H710Z" fill={chair.base} /><path d="M712 540 Q720 494 760 494 Q804 494 808 540" stroke={chair.lit} strokeWidth="13" fill="none" />
        {visible.has('wireless-2') && (
          <g>
            <g transform="rotate(-10 980 650)"><path d="M886 566 h180 v170 h-180Z" fill={SHADE} opacity="0.4" transform="translate(6 10)" /><path d="M886 564 h180 v166 h-180Z" fill="#fbf6e6" /><path d="M880 556 h180 v170 h-180Z" fill="#3a4f78" /><path d="M880 556 h26 v170 h-26Z" fill="#7a2f2b" /><path d="M922 590 h122 v66 h-122Z" fill={PAPER} /><Scrawl x={934} y={616} w={98} rows={1} gap={20} size={19} seed={6} weight={5} /><Scrawl x={934} y={644} w={98} rows={1} gap={20} size={11} seed={9} /></g>
            <path d="M840 690 Q960 740 1120 694 V724 Q960 760 836 724Z" fill={chair.base} opacity="0.95" /><path d="M840 692 Q960 740 1120 696" stroke={chair.lit} strokeWidth="6" fill="none" />
          </g>
        )}
        <path d="M1160 560 Q1164 470 1310 466 Q1440 470 1446 560 V890 H1170Z" fill={chair.base} /><path d="M1168 556 Q1180 484 1310 480 Q1424 484 1434 556 Q1300 580 1168 556Z" fill={chair.lit} /><path d="M1200 590 V880 M1410 590 V880" stroke={chair.dark} strokeWidth="6" />{[[1300, 640], [1250, 760], [1350, 820], [760, 590], [764, 740]].map(([x, y]) => <Flower key={y! + x!} x={x!} y={y!} />)}
        {visible.has('wireless-1') && (
          <g fill="none">
            <path d="M1190 540 Q1180 360 1300 352 Q1420 360 1412 540" stroke={SHADE} strokeWidth="15" opacity="0.3" transform="translate(8 8)" /><path d="M1192 500 Q1186 356 1300 350 Q1414 356 1408 500" stroke="#26222a" strokeWidth="17" /><path d="M1200 470 Q1200 368 1300 360" stroke="#77707e" strokeWidth="5" />
            {[1192, 1408].map((x) => <g key={x}><path d={`M${x} 440 v40`} stroke={BRASS} strokeWidth="9" /><ellipse cx={x} cy="510" rx="42" ry="48" fill="#1d1a20" /><ellipse cx={x} cy="510" rx="33" ry="39" fill="#8a6a50" /><ellipse cx={x} cy="512" rx="21" ry="26" fill="#d3b896" /><path d={`M${x - 14} 496 l12 7 M${x + 2} 524 l12 -8 M${x - 10} 520 l8 5`} stroke="#8a6a50" strokeWidth="3" /><path d={`M${x - 24} 484 q8 -12 22 -13`} stroke="#c9a582" strokeWidth="5" /></g>)}
            <path d="M1192 558 Q1150 640 1140 760 Q1080 860 760 840 Q640 830 612 660" stroke="#3a2a26" strokeWidth="8" />
          </g>
        )}
        <Glow id={id} light={RAIN.pale} />
      </g>
    );
  },
};

export const roomCloseups = { desk, cabinet, 'cash-box': cashBox, bedside, 'veranda-door': verandaDoor, wireless };
