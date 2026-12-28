// The farm's things seen close: the sheets in the long room, the hearth, the bed in the loft, and the door to the cowshed.
import { Hand } from '../../art/parts.tsx';
import type { CloseUpArt } from '../art.ts';
import { WOOD, WOOD_DARK, WOOD_LIT, range } from '../bits.tsx';
import { Glow, Grain, Scrawl, Sheet, chance } from '../closeups/parts.tsx';
import { BareFoot, Dark, Drag, FLAME, NIGHT, Planks, Pool, RUST, SariHem, Shroud, Soaked, blot } from './parts.tsx';

const wide = (y: number, to: number) => `M-80 ${y} H1680 V${to} H-80Z`;

/** Scrubbed boards running away from the eye. */
const Floor = ({ y, fill = '#5b443c' }: { y: number; fill?: string }) => (
  <g><path d={wide(y, 960)} fill={fill} /><path d={range(17).map((i) => `M${800 + (i - 8) * 150} ${y} L${800 + (i - 8) * 330} 960`).join(' ')} stroke="#2a1c1b" strokeWidth="6" /><path d={wide(y, y + 26)} fill={NIGHT} opacity="0.45" /></g>
);

const sheets: CloseUpArt = {
  areas: {
    foot: { x: 1086, y: 570, w: 240, h: 280 },
    incense: { x: 48, y: 440, w: 190, h: 330 },
    vigil: { x: 950, y: 176, w: 376, h: 358 },
  },
  paint: ({ visible }, id) => (
    <g>
      <path d={wide(-60, 300)} fill="#33272a" /><path d={wide(180, 300)} fill="#4d2b25" /><path d={range(14).map((i) => `M${i * 130 - 100} 180 v58 M${i * 130 - 40} 240 v60 M-80 239 H1680`).join(' ')} stroke="#241617" strokeWidth="6" />
      <Floor y={300} />
      <Drag d="M1660 470 Q1400 500 1120 470" w={90} seed={3} /><path d={blot(250, 40, 6)} transform="translate(760 500)" fill={RUST.deep} opacity="0.7" /><path d={blot(330, 44, 9)} transform="translate(700 852)" fill={RUST.deep} opacity="0.7" />
      <path d="M1130 560 q90 -26 190 -8 M1040 590 q60 -10 110 -4 M1150 420 q90 -20 170 -6" stroke="#9c8477" strokeWidth="9" fill="none" opacity="0.35" strokeLinecap="round" />
      {visible.has('vigil') && (
        <g transform="translate(-150 0)" strokeLinejoin="round" strokeLinecap="round">
          {/* A big man on his knees, head down out of the picture. */}
          <path d="M1090 540 Q1310 500 1590 546 Q1440 584 1290 578 Q1140 572 1090 540Z" fill={NIGHT} opacity="0.6" />
          <path d="M1130 536 Q1096 470 1150 412 Q1210 370 1330 384 L1340 540Z M1590 540 Q1620 470 1560 408 Q1500 372 1350 384 L1350 542Z" fill="#3a3a48" /><path d="M1150 500 Q1220 440 1320 440 M1556 500 Q1490 440 1370 440" stroke="#20202b" strokeWidth="6" fill="none" />
          <path d="M1164 -40 Q1120 80 1150 230 Q1156 330 1190 408 H1526 Q1560 320 1560 220 Q1590 80 1540 -40Z" fill="#8d7550" /><path d="M1400 -40 L1372 408 H1526 Q1560 320 1560 220 Q1590 80 1540 -40Z" fill="#5e4c35" /><path d="M1352 -40 V404" stroke="#4a3b2a" strokeWidth="4" /><g fill="#4a3b2a"><circle cx="1364" cy="60" r="6" /><circle cx="1364" cy="170" r="6" /><circle cx="1364" cy="280" r="6" /></g><path d="M1226 70 h90 v84 h-90Z" fill="none" stroke="#5e4c35" strokeWidth="4" />
          {/* A packet in yellow oilcloth, pushed in between two buttons and sticking out. */}
          <path d="M1366 172 Q1330 196 1340 286 L1366 292Z" fill="#2e2419" /><g transform="translate(1356 236) rotate(-14)"><path d="M-128 -48 H4 V54 H-122Z" fill={NIGHT} opacity="0.45" transform="translate(4 12)" /><path d="M-132 -52 L6 -56 V52 L-126 54Z" fill="#c39a36" stroke="#5f4714" strokeWidth="5" /><path d="M-132 -52 L-84 -54 L-88 53 L-126 54Z" fill="#e0bd5c" /><path d="M-84 -54 L-88 53 M-84 -2 L4 -6" stroke="#7d5f1c" strokeWidth="5" /><path d="M-74 -42 L-8 -45" stroke="#f0d584" strokeWidth="6" /><path d="M-46 -55 L-48 53" stroke="#6d3a24" strokeWidth="6" /></g><path d="M1352 160 L1366 176 Q1350 236 1364 300 L1392 300 V160Z" fill="#8d7550" /><path d="M1400 -40 L1372 408 H1526 Q1560 320 1560 220 Q1590 80 1540 -40Z" fill="#5e4c35" /><path d="M1364 170 Q1350 236 1364 298" stroke="#4a3b2a" strokeWidth="5" fill="none" />
          {/* The other held out, palm up, with something small and bright in it. */}
          <path d="M1166 40 Q1110 170 1140 300 L1210 320 Q1240 200 1250 130Z" fill="#a08658" /><path d="M1144 284 L1212 306 Q1214 350 1236 376 L1190 416 Q1146 372 1144 284Z" fill="#955f43" />
          <g transform="translate(1212 396)"><path d="M-34 -14 Q-10 -36 24 -28 L70 -22 Q88 -18 82 -8 L108 -10 Q124 -4 108 6 Q124 14 106 20 Q114 32 92 32 L50 40 Q10 50 -22 26Z" fill="#a96d4d" stroke="#5a3122" strokeWidth="4" /><path d="M-6 -24 Q6 -54 34 -48 Q46 -40 30 -28 Q22 -16 10 -14Z" fill="#a96d4d" stroke="#5a3122" strokeWidth="4" /><path d="M60 -6 h22 M58 10 h32 M54 24 h28" stroke="#5a3122" strokeWidth="3" /><path d="M-30 14 q14 16 42 18 M100 -6 l8 2 M100 12 l8 2" stroke="#231c22" strokeWidth="4" fill="none" /><ellipse cx="30" cy="2" rx="17" ry="9" fill="none" stroke="#7d541c" strokeWidth="9" /><ellipse cx="30" cy="0" rx="17" ry="9" fill="none" stroke="#f0c65e" strokeWidth="5.5" /></g>
        </g>
      )}
      <g transform="translate(270 500) scale(1.5)"><Shroud id={`${id}-one`} light={0.55} stains={[[36, -44, 46, 30], [106, 8, 38, 14]]} /></g>
      <g transform="translate(520 346) scale(0.9)" fill="none" stroke="#1c191d" strokeWidth="7"><ellipse cx="-26" cy="6" rx="24" ry="15" fill="#cfdadb" fillOpacity="0.45" /><ellipse cx="32" cy="8" rx="24" ry="15" fill="#cfdadb" fillOpacity="0.45" /><path d="M-3 4 q6 -8 11 0 M-50 2 L36 -10 M56 4 L-28 -8" strokeWidth="5" /></g>
      <g transform="translate(240 806) scale(1.85)">
        <Shroud id={`${id}-two`} light={0.6} stains={[[38, -42, 58, 36], [112, 8, 46, 16], [196, -54, 30, 18]]}>
          <SariHem out={visible.has('foot')} />
          {visible.has('foot') && <g transform="translate(546 14) scale(1.04)"><BareFoot rubbed /></g>}
        </Shroud>
      </g>
      {/* His other hand, on her foot. */}
      {visible.has('vigil') && <g transform="translate(-184 -6)" strokeLinejoin="round"><path d="M1536 60 Q1590 220 1540 380 Q1510 460 1450 520 L1410 486 Q1470 400 1470 300Z" fill="#6b563b" /><path d="M1456 470 Q1440 530 1450 590 L1500 596 Q1512 540 1506 494Z" fill="#82513a" /><g transform="translate(1476 590) rotate(6) scale(2.7)"><Hand x={0} y={0} side={1} skin="#82513a" /></g></g>}
      {visible.has('incense') && [[146, 532], [110, 728]].map(([x, y], i) => (
        <g key={i}><ellipse cx={x} cy={y! + 6} rx="66" ry="15" fill={NIGHT} opacity="0.5" /><path d={`M${x! - 54} ${y! + 6} q20 -22 34 -34 q20 -14 38 4 q22 16 36 30 q-54 20 -108 0Z`} fill="#b3adaa" /><path d={`M${x! - 20} ${y! - 24} q20 -14 38 4 q-20 4 -30 24Z`} fill="#dcd7d0" /><path d={`M${x! + 6} ${y! - 28} l${10 + i * 6} -62 M${x! - 8} ${y! - 24} l-${8 + i * 5} -44`} stroke="#7a4632" strokeWidth="5" strokeLinecap="round" /><path d={range(9).map((k) => `M${x! - 60 + chance(k + i * 9) * 120} ${y! + 8 + chance(k * 3 + i) * 14} h5`).join(' ')} stroke="#b3adaa" strokeWidth="4" strokeLinecap="round" /></g>
      ))}
      <Dark id={`${id}-dark`} x={780} y={560} r={1060} clear={0.45} o={0.75} />
      <Glow id={id} x={0.7} y={0.2} />
    </g>
  ),
};

const hearth: CloseUpArt = {
  areas: { 'burnt-paper': { x: 250, y: 440, w: 520, h: 330 } },
  paint: ({ visible }, id) => (
    <g>
      <path d={wide(-60, 760)} fill="#3a2b29" /><path d={range(16).map((i) => `M${(i * 197) % 1600} ${40 + ((i * 71) % 220)} q30 -14 60 2`).join(' ')} stroke="#57433d" strokeWidth="5" fill="none" strokeLinecap="round" />
      <Floor y={740} />
      {/* The brick front, with the plates on their own shelves above. */}
      <path d="M60 300 H960 V790 H60Z" fill="#40211b" />{range(9).flatMap((r) => range(9).map((c) => { const x = 64 + c * 112 - (r % 2 ? 56 : 0); const from = Math.max(64, x); const to = Math.min(956, x + 104); return to - from > 10 ? <path key={`${r}-${c}`} d={`M${from} ${306 + r * 54} H${to} v46 H${from}Z`} fill={chance(r * 9 + c) > 0.5 ? '#7d412f' : '#6a3427'} /> : null; }))}
      <path d="M40 268 H980 V310 H40Z" fill="#8c6a58" /><path d="M40 268 H980 V276 H40Z" fill="#b08c74" />
      <path d="M210 790 V500 Q230 400 500 394 Q780 400 800 500 V790Z" fill="#0c0708" />
      <Pool id={`${id}-coals`} x={500} y={720} rx={420} ry={260} o={0.5} tone="#ff7a30" />
      <path d="M220 790 Q240 716 330 720 Q400 650 500 684 Q600 646 680 706 Q770 700 792 790Z" fill="#8d8582" /><path d="M300 776 Q340 720 400 744 Q460 700 520 738 Q600 704 650 748 Q700 740 720 780Z" fill="#6e6664" />
      <path d="M390 764 q26 -30 54 -6 M500 756 q30 -26 56 4 M604 768 q24 -20 44 2" stroke="#d2491f" strokeWidth="16" fill="none" strokeLinecap="round" /><path d="M398 760 q20 -20 38 -4 M510 752 q22 -16 38 2" stroke={FLAME} strokeWidth="6" fill="none" strokeLinecap="round" />
      {visible.has('burnt-paper') && (
        <g strokeLinejoin="round">
          {/* Ash that has kept the shape of pages, one on the next, and one envelope that rolled clear. */}
          {[[300, 672, -14], [396, 640, 9], [476, 668, -5], [560, 628, 13], [420, 704, 3], [520, 706, -9]].map(([x, y, a], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${a})`}><path d="M-70 -30 Q-20 -46 24 -34 Q52 -40 74 -26 Q66 6 78 32 Q30 24 -6 36 Q-44 30 -76 38 Q-64 4 -70 -30Z" fill={i % 2 ? '#1c171d' : '#2a242b'} stroke="#79727b" strokeWidth="3" /><path d="M-52 -14 q50 -14 104 -2 M-54 2 q56 -12 108 -2 M-54 18 q40 -10 80 -4" stroke="#8a838c" strokeWidth="3" fill="none" opacity="0.6" /></g>)}
          <path d="M344 690 q22 -12 50 2 M590 660 q16 -8 34 2" stroke="#d2491f" strokeWidth="5" fill="none" strokeLinecap="round" />
          <g transform="translate(610 684) rotate(8)"><path d="M0 0 H148 L142 30 L150 84 L96 80 L60 90 L4 84Z" fill="#d8c79c" /><path d="M0 0 L74 48 L148 0" stroke="#8f7a52" strokeWidth="4" fill="none" /><path d="M148 0 L142 30 L150 84 L96 80 L60 90 L70 74 L104 66 L126 60 L124 34 L132 8Z" fill="#3a2418" /><path d="M126 60 L124 34 M70 74 L104 66" stroke="#a5642c" strokeWidth="5" fill="none" /></g>
        </g>
      )}
      <path d="M560 268 q-70 -6 -76 -80 q0 -60 110 -66 q112 6 112 66 q-6 74 -76 80Z" fill="#1c191d" /><path d="M474 134 q120 -34 240 0 v18 q-120 26 -240 0Z" fill="#39343c" /><path d="M578 112 q16 -26 34 0" stroke="#605a64" strokeWidth="12" fill="none" /><path d="M508 190 q-2 36 22 58" stroke="#605a64" strokeWidth="8" fill="none" strokeLinecap="round" />
      {/* The rack: big plates with big plates, small with small. */}
      <path d="M90 -60 H400 V230 H90Z" fill="#23181a" /><path d="M80 90 H410 V108 H80Z M80 222 H410 V240 H80Z" fill={WOOD_LIT} />
      {range(5).map((i) => <g key={i}><ellipse cx={136 + i * 50} cy={24} rx="20" ry="66" fill={i === 3 ? '#eef2ee' : '#aab4b2'} stroke="#4b5254" strokeWidth="4" /><ellipse cx={132 + i * 50} cy={24} rx="9" ry="46" fill="none" stroke="#6e7776" strokeWidth="3" /></g>)}
      {range(4).map((i) => <path key={i} d={`M${112 + i * 70} 222 l-5 -76 h58 l-5 76Z`} fill={i === 2 ? '#eef2ee' : '#aab4b2'} stroke="#4b5254" strokeWidth="4" />)}
      {[322, 262].map((x, i) => <path key={x} className="drip" style={{ animationDelay: `-${i * 1.3}s` }} d={`M${x} ${i ? 224 : 92} q8 14 0 20 q-8 -6 0 -20Z`} fill="#d5e4e4" />)}
      {/* The table end, and the stool that is pulled out. */}
      <path d="M1060 520 H1700 V566 H1010Z" fill={WOOD_LIT} /><path d="M1010 566 H1700 V606 H1010Z" fill={WOOD} /><path d="M1050 606 H1096 L1086 900 H1052Z" fill={WOOD_DARK} /><Grain x={1060} y={524} w={560} h={36} n={5} />
      <path d="M1230 520 v-40 h104 v40Z M1334 484 q30 0 26 16 q-4 14 -26 14" fill="#aab4b2" stroke="#4b5254" strokeWidth="5" /><path d="M1230 480 q52 -14 104 0 q-52 12 -104 0Z" fill="#6d3f24" stroke="#4b5254" strokeWidth="4" />
      {[[1230, 860, 1], [1480, 800, 0.8]].map(([x, y, s]) => <g key={x} transform={`translate(${x} ${y}) scale(${s})`}><ellipse cy="6" rx="150" ry="20" fill={NIGHT} opacity="0.5" /><path d="M-96 -130 L-116 0 h30 L-64 -130Z M96 -130 L116 0 h-30 L64 -130Z M-14 -130 h28 v118 h-28Z" fill={WOOD_DARK} /><path d="M-130 -160 Q0 -190 130 -160 V-126 Q0 -100 -130 -126Z" fill={WOOD} /><ellipse cy="-160" rx="130" ry="26" fill={s === 1 ? '#b07a4c' : '#8a5c3b'} />{s === 1 && <path d="M-80 -162 q80 -26 160 0" stroke="#d3a072" strokeWidth="6" fill="none" strokeLinecap="round" />}</g>)}
      <Dark id={`${id}-dark`} x={560} y={560} r={1150} clear={0.35} o={0.75} />
    </g>
  ),
};

const bed: CloseUpArt = {
  areas: { page: { x: 840, y: 540, w: 420, h: 250 } },
  paint: ({ visible, examined }, id) => (
    <g>
      <path d={wide(-60, 330)} fill="#33211e" />
      {[[-40, 300], [230, 292], [510, 302], [790, 290], [1070, 300], [1350, 294], [90, 90], [370, 84], [650, 94], [930, 86], [1210, 92], [1490, 84]].map(([x, y], i) => <g key={i} transform={`translate(${x! + 130} ${y}) scale(2.2 2.4)`}><path d="M-62 38 Q-74 0 -58 -32 Q-30 -44 0 -40 Q34 -46 58 -32 Q72 0 62 38 Q30 48 0 42 Q-32 48 -62 38Z" fill={i % 2 ? '#7e6542' : '#8d734c'} stroke="#3d2d1e" strokeWidth="2.6" /><path d="M-46 -22 Q0 -30 46 -22 M-52 8 Q0 18 54 8 M-30 -38 Q-36 0 -30 42 M14 -40 Q20 0 14 42" stroke="#5a452b" strokeWidth="1.6" fill="none" opacity="0.6" /></g>)}
      <Floor y={390} fill="#4d362d" />
      <path d="M60 830 Q40 520 260 480 H1300 Q1540 520 1550 820 Q1500 880 800 884 Q120 880 60 830Z" fill="#a07c3a" /><path d={range(120).map((i) => { const a = chance(i) * Math.PI * 2; const k = 0.82 + chance(i * 3) * 0.26; return `M${(800 + Math.cos(a) * 740 * k).toFixed(0)} ${(680 + Math.sin(a) * 196 * k).toFixed(0)} l${((chance(i * 5) - 0.5) * 130).toFixed(0)} ${((chance(i * 7) - 0.5) * 40).toFixed(0)}`; }).join(' ')} stroke="#d9bb6a" strokeWidth="7" strokeLinecap="round" />
      <path d="M160 780 Q140 520 300 500 Q760 460 1240 506 Q1400 530 1400 770 Q1150 826 780 818 Q340 826 160 780Z" fill="#7c4a52" stroke="#3b2229" strokeWidth="8" strokeLinejoin="round" />
      <path d="M176 600 Q760 552 1386 606 M164 700 Q760 664 1400 704 M330 500 Q290 650 312 806 M560 482 Q540 650 556 820 M790 476 Q780 650 796 820 M1020 484 Q1030 650 1022 814 M1220 502 Q1260 650 1244 798" stroke="#b67e88" strokeWidth="7" fill="none" strokeDasharray="20 13" />
      {[[430, 560, '#8f6a3c'], [900, 540, '#46566b'], [670, 740, '#46566b'], [1130, 640, '#8f6a3c']].map(([x, y, c], i) => <path key={i} d={`M${x} ${y} m-70 -38 q70 -8 150 0 l-6 86 q-80 8 -150 0Z`} fill={String(c)} opacity="0.45" />)}
      <path d="M210 540 Q220 430 380 430 Q560 430 566 510 Q400 560 210 540Z" fill="#b8a98c" stroke="#5f523f" strokeWidth="6" /><path d="M270 510 Q360 480 500 492 M300 470 q40 14 60 40" stroke="#8d7f66" strokeWidth="6" fill="none" strokeLinecap="round" />
      {/* A pot of water, with a tumbler over its mouth. */}
      <g transform="translate(1440 480) scale(2.3)"><ellipse cx="4" cy="2" rx="46" ry="8" fill={NIGHT} opacity="0.5" /><path d="M-24 0 Q-50 -22 -42 -50 Q-34 -70 -22 -73 V-80 H22 V-73 Q34 -70 42 -50 Q50 -22 24 0Z" fill="#8a4a34" stroke="#3b1d16" strokeWidth="3" /><path d="M-34 -46 q4 -12 14 -16" stroke="#d99a78" strokeWidth="4" fill="none" strokeLinecap="round" /><path d="M-18 -80 h36 l-3 -26 h-30Z" fill="#aab4b2" stroke="#4b5254" strokeWidth="2" /></g>
      {visible.has('page') && (examined.has('page')
        ? <g transform="translate(-90 0)"><Sheet x={960} y={566} w={350} h={204} turn={-6} fill="#efe6cf"><Scrawl x={34} y={56} w={190} rows={1} gap={30} size={17} seed={4} ink="#5c3a86" weight={4.5} /></Sheet></g>
        : <g transform="translate(-90 0)"><path d="M1010 700 L1290 640 L1330 746 L1060 786Z" fill="#efe6cf" stroke="#9d9077" strokeWidth="4" /><path d="M930 640 Q1100 600 1290 634 Q1240 676 1140 690 Q1010 712 950 764Z" fill="#7c4a52" stroke="#3b2229" strokeWidth="6" strokeLinejoin="round" /><path d="M960 668 Q1100 632 1250 646" stroke="#b67e88" strokeWidth="6" fill="none" strokeDasharray="20 13" /></g>)}
      <Pool id={`${id}-lamp`} x={820} y={420} rx={1000} ry={620} o={0.35} />
      <Dark id={`${id}-dark`} x={840} y={560} r={1080} clear={0.35} o={0.85} />
    </g>
  ),
};

const innerDoor: CloseUpArt = {
  areas: { sill: { x: 470, y: 640, w: 580, h: 210 } },
  paint: ({ visible, examined }, id) => {
    const lifted = visible.has('sill');
    return (
      <g>
        <path d={wide(-60, 760)} fill="#4b231d" /><path d={range(9).map((i) => `M-80 ${i * 84 - 20} H1680 M${40 + (i % 2) * 90} ${i * 84 - 20} v84 M${1440 + (i % 2) * 70} ${i * 84 - 20} v84`).join(' ')} stroke="#25120f" strokeWidth="8" />
        <path d="M190 -60 H1390 V740 H190Z" fill="#150e0f" /><Planks x={230} y={-60} w={1120} h={760} n={6} light={0.75} />
        <path d="M230 70 H1350 V150 H230Z" fill="#6a4129" stroke="#2e1d19" strokeWidth="6" /><Grain x={240} y={76} w={1090} h={68} n={7} />{[300, 520, 780, 1060, 1290].map((x) => <circle key={x} cx={x} cy="110" r="12" fill="#23262a" stroke="#565c61" strokeWidth="3" />)}
        <Soaked x={760} y={490} rx={270} ry={150} seed={5} />
        {/* Clawed down to white wood, a hand's height from the floor. */}
        <path d={range(64).map((i) => { const x = 540 + chance(i * 3) * 430; const y = 330 + chance(i * 5) * 170; return `M${x.toFixed(0)} ${y.toFixed(0)} q${((chance(i) - 0.5) * 30).toFixed(0)} 60 ${((chance(i * 7) - 0.5) * 60).toFixed(0)} ${(90 + chance(i * 9) * 90).toFixed(0)}`; }).join(' ')} stroke="#e2cda8" strokeWidth="5" fill="none" strokeLinecap="round" />
        <path d={range(28).map((i) => { const x = 550 + chance(i * 4 + 1) * 410; const y = 350 + chance(i * 6 + 1) * 160; return `M${x.toFixed(0)} ${y.toFixed(0)} q${((chance(i) - 0.5) * 30).toFixed(0)} 50 ${((chance(i * 7) - 0.5) * 50).toFixed(0)} ${(70 + chance(i * 9) * 80).toFixed(0)}`; }).join(' ')} stroke={RUST.base} strokeWidth="6" fill="none" strokeLinecap="round" opacity="0.9" />
        <path d="M560 500 q-2 90 8 176 M690 520 q6 80 -2 150 M842 510 q-6 90 4 170 M930 480 q4 60 0 120" stroke={RUST.base} strokeWidth="9" fill="none" strokeLinecap="round" />
        {/* The sill, and the gap over it. */}
        <path d="M190 698 H1390 V722 H190Z" fill="#050304" /><path d="M150 722 H1430 V790 H150Z" fill="#6f4a30" /><path d="M150 722 H1430 V732 H150Z" fill="#a5744a" /><Grain x={170} y={738} w={1240} h={46} n={8} />
        <path d={wide(790, 960)} fill="#4f3b34" /><path d={range(46).map((i) => `M${(chance(i) * 1600).toFixed(0)} ${(800 + chance(i * 3) * 90).toFixed(0)} l${((chance(i * 5) - 0.5) * 150).toFixed(0)} ${((chance(i * 7) - 0.5) * 30).toFixed(0)}`).join(' ')} stroke="#a88a48" strokeWidth="8" strokeLinecap="round" />
        <path d={blot(280, 30, 11)} transform="translate(760 826)" fill={RUST.deep} opacity="0.75" />
        {lifted && (
          <g strokeLinejoin="round">
            {/* The board prised up at one end, and the hollow it covered. */}
            <path d="M500 716 H1040 V796 H500Z" fill="#0b0707" /><path d="M500 716 H1040 V726 H500Z" fill="#2e1d19" />
            <path d="M1030 700 L1420 600 L1434 652 L1046 764Z" fill="#7d5334" stroke="#2e1d19" strokeWidth="5" /><path d="M1034 704 L1420 604" stroke="#b98552" strokeWidth="6" /><path d="M1100 716 L1380 642" stroke="#4a3022" strokeWidth="4" />
            {!examined.has('sill') && <g><path d="M610 722 L880 706 L902 768 L632 790Z" fill="#cdb98c" stroke="#6f5d3c" strokeWidth="4" /><path d="M618 742 L886 724" stroke="#8f7a52" strokeWidth="4" /><path d="M610 722 L668 718 Q676 750 640 788 L632 790Z" fill={RUST.base} opacity="0.85" /></g>}
          </g>
        )}
        <Dark id={`${id}-dark`} x={760} y={560} r={980} clear={0.4} o={0.85} />
        <Glow id={id} x={0.5} y={0.6} />
      </g>
    );
  },
};

export const farmCloseups: Record<string, CloseUpArt> = { sheets, hearth, bed, 'inner-door': innerDoor };
