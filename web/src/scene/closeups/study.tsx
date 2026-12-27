// Close-ups in the study.
import type { CloseUpArt } from '../art.ts';
import { BRASS, BRASS_LIT, WOOD, WOOD_DARK, WOOD_LIT, range } from '../bits.tsx';
import { BigBook, Fill, Garland, Glow, Grain, INK, PAPER, Petals, SHADE, SILK, Samai, Scrawl, Sheet, TEAK, chance } from './parts.tsx';

const SPINES = ['#7a2f2b', '#2f4a5e', '#8a6a2c', '#3f5a3c', '#5c3550', '#9a4a2a'];

const bookshelf: CloseUpArt = {
  areas: {
    'shelf-folder': { x: 884, y: 110, w: 210, h: 310 },
    'shelf-ring': { x: 540, y: 640, w: 400, h: 200 },
  },
  paint({ visible }, id) {
    let at = -60;
    return (
      <g>
        <Fill fill="#2c1b16" />
        <Fill to={60} fill={SHADE} o={0.5} />
        {range(25).map((i) => {
          const w = 50 + chance(i + 3) * 30;
          const x = at;
          at += w + 3 + (x < 900 && x + w > 850 ? 170 : 0);
          return <BigBook key={i} x={x} y={424} w={w} h={270 + chance(i * 5) * 70} fill={SPINES[(i * 5) % 6]!} bands={1 + (i % 2)} />;
        })}
        <path d="M904 424 V180 H1066 V424Z" fill="#1c100e" />
        {visible.has('shelf-folder') && (
          <g>
            <path d="M906 432 L892 138 L1050 116 L1076 146 L1084 432Z" fill={SHADE} opacity="0.5" />
            <path d="M912 424 V150 L1056 128 V424Z" fill={PAPER} />
            <path d="M920 424 V142 M932 424 V140 M944 424 V138" stroke="#b9a98a" strokeWidth="3" />
            <path d="M896 430 V136 L1040 122 L1066 136 V430Z" fill="#c99a56" />
            <path d="M896 136 L1040 122 V430 H896Z" fill="#dbb06c" />
            <path d="M918 196 L1020 188 V270 L918 276Z" fill={PAPER} />
            <Scrawl x={930} y={224} w={82} rows={2} gap={28} size={13} seed={5} weight={3} />
            <path d="M896 330 L1040 324 M968 327 q-24 -26 -34 -4 q8 12 34 4 q26 -22 34 -2 q-10 12 -34 2 l-14 44 M968 327 l18 40" stroke="#8c2f2a" strokeWidth="5" fill="none" />
          </g>
        )}
        {/* The board between the shelves. */}
        <path d="M-80 424 H1680 V480 H-80Z" fill={WOOD_LIT} />
        <Grain x={-80} y={430} w={1760} h={46} n={6} seed={3} />
        <path d="M-80 476 H1680 V486 H-80Z" fill={WOOD_DARK} />
        <Fill y={486} to={640} fill="#1c100e" />

        {/* The low shelf: its top, grey with dust. */}
        <path d="M-80 640 H1680 V850 H-80Z" fill="#8f7c70" />
        <path d="M-80 640 H1680 V664 H-80Z" fill={SHADE} opacity="0.4" />
        <Grain x={-80} y={660} w={1760} h={180} n={9} seed={9} o={0.13} />
        <g fill="#c4b6a8" opacity="0.5">{range(70).map((i) => <circle key={i} cx={chance(i) * 1600} cy={670 + chance(i + 90) * 170} r={1.5 + chance(i + 7) * 2.5} />)}</g>
        <path d="M-80 850 H1680 V960 H-80Z" fill={WOOD} />
        <path d="M-80 850 H1680 V864 H-80Z" fill={TEAK} />
        <Grain x={-80} y={870} w={1760} h={80} n={6} seed={4} />

        {/* Bundles of receipts, a brass bell and a few leaning books. */}
        <path d="M60 740 V592 L330 584 V738Z" fill="#d8caa8" />
        <path d={range(9).map((i) => `M60 ${606 + i * 15} L330 ${599 + i * 15}`).join(' ')} stroke="#9c8c6a" strokeWidth="3" />
        <path d="M182 590 V740 M60 668 L330 662" stroke="#8c2f2a" strokeWidth="7" />
        <path d="M360 720 q6 -70 42 -74 q36 4 42 74Z M396 640 h12 v-34 h-12Z" fill={BRASS} />
        <path d="M352 720 h100 v12 h-100Z M378 712 q2 -44 20 -54" fill={BRASS} stroke={BRASS_LIT} strokeWidth="4" />
        <BigBook x={1150} y={760} w={66} h={250} fill="#2f4a5e" turn={9} />
        <BigBook x={1226} y={764} w={74} h={236} fill="#7a2f2b" turn={7} />
        <BigBook x={1318} y={760} w={60} h={250} fill="#8a6a2c" />
        <BigBook x={1382} y={760} w={82} h={230} fill="#3f5a3c" />
        <BigBook x={1468} y={760} w={70} h={250} fill="#5c3550" />
        <BigBook x={1542} y={760} w={70} h={240} fill="#9a4a2a" />
        {visible.has('shelf-ring') && (
          <g>
            <ellipse cx="740" cy="738" rx="176" ry="62" fill="#b6a698" />
            <ellipse cx="740" cy="738" rx="164" ry="55" fill="#7a4528" />
            <path d="M604 722 q70 -26 150 -24 M596 742 q130 -20 290 -4 M622 764 q110 -16 220 -4" stroke="#57301c" strokeWidth="3" fill="none" />
            <path d="M868 752 Q890 736 908 750 Q922 766 908 782 Q902 798 906 822 Q898 838 890 822 Q892 800 882 788 Q862 772 868 752Z" fill="#3a2410" />
            <path d="M888 756 q12 2 12 14" stroke="#e0b86a" strokeWidth="4" fill="none" strokeLinecap="round" />
          </g>
        )}
        <Glow id={id} />
      </g>
    );
  },
};

const desk: CloseUpArt = {
  areas: {
    'desk-diary': { x: 470, y: 226, w: 330, h: 244 },
    'desk-glasses': { x: 802, y: 130, w: 390, h: 170 },
    'desk-drawer': { x: 284, y: 596, w: 692, h: 264 },
    'drawer-paper': { x: 334, y: 624, w: 150, h: 136 },
    'drawer-letter': { x: 492, y: 600, w: 104, h: 98 },
    'drawer-cheques': { x: 604, y: 636, w: 166, h: 124 },
    'drawer-envelope': { x: 780, y: 630, w: 148, h: 130 },
  },
  paint({ visible, examined }, id) {
    const open = examined.has('desk-drawer');
    return (
      <g>
        {/* The desk top, from above. */}
        <Fill to={560} fill={TEAK} />
        <Grain x={-80} y={-40} w={1760} h={590} n={26} seed={2} />
        <path d="M-80 172 H1680 M-80 380 H1680" stroke={WOOD_DARK} strokeWidth="3" opacity="0.5" />
        <path d="M392 70 H1212 L1262 520 H342Z" fill="#234a3e" />
        <path d="M412 88 H1194 L1238 502 H366Z" fill="none" stroke="#c79a45" strokeWidth="4" />
        <path d="M392 70 h64 l-70 62Z M1212 70 h-64 l72 62Z M342 520 h72 l-64 -66Z M1262 520 h-72 l64 -66Z" fill={BRASS} />

        {/* Bills under a glass weight, a pen stand, water, an ink bottle. */}
        <Sheet x={70} y={150} w={210} h={270} turn={-7} fill="#e2d6b8" />
        <Sheet x={78} y={140} w={210} h={270} turn={2}>
          <path d="M18 44 h110 M18 66 h70" stroke="#8c2f2a" strokeWidth="7" />
          <path d={range(8).map((i) => `M18 ${96 + i * 20} h118 M156 ${96 + i * 20} h34`).join(' ')} stroke="#8d8576" strokeWidth="4" />
        </Sheet>
        <ellipse cx="196" cy="282" rx="52" ry="46" fill={SHADE} opacity="0.3" />
        <ellipse cx="190" cy="270" rx="50" ry="46" fill="#a9cfd6" opacity="0.85" />
        <g fill="#c8483c">{range(5).map((i) => <ellipse key={i} cx="190" cy="258" rx="8" ry="13" transform={`rotate(${i * 72} 190 274)`} />)}</g><circle cx="190" cy="274" r="6" fill="#f2bb2c" />
        <path d="M156 254 q8 -22 30 -26" stroke="#fff" strokeWidth="6" fill="none" strokeLinecap="round" />
        <ellipse cx="1392" cy="306" rx="86" ry="30" fill={SHADE} opacity="0.3" />
        <path d="M1346 160 L1318 40 M1370 160 L1366 20 M1394 160 L1424 34 M1404 170 L1452 80" stroke={INK} strokeWidth="11" strokeLinecap="round" />
        <path d="M1318 40 l5 24 M1424 34 l-6 24" stroke="#c8483c" strokeWidth="12" />
        <path d="M1318 152 H1436 L1426 300 Q1376 316 1328 300Z" fill={BRASS} />
        <ellipse cx="1377" cy="152" rx="59" ry="17" fill="#6e4818" /><path d="M1338 176 L1344 292" stroke={BRASS_LIT} strokeWidth="10" />
        <path d="M1484 334 h84 v98 q-42 16 -84 0Z" fill="#26325a" /><path d="M1502 306 h48 v32 h-48Z" fill="#1a1a26" /><path d="M1498 350 v66" stroke="#7d8cc4" strokeWidth="6" />
        <Petals at={[[330, 60], [1306, 420], [1330, 446], [300, 498]]} />

        {visible.has('desk-diary') && (
          <g transform="rotate(-4 635 348)">
            <path d="M478 250 H796 V462 H478Z" fill={SHADE} opacity="0.4" transform="translate(8 10)" />
            <path d="M474 246 H796 V460 H474Z" fill="#6e2430" />
            <path d="M484 254 Q560 238 635 256 Q710 238 786 254 V450 Q710 436 635 452 Q560 436 484 450Z" fill="#fbf3dd" />
            <path d="M635 256 V452 M622 254 Q630 340 622 448" stroke="#b9a98a" strokeWidth="4" fill="none" />
            <path d="M500 276 h54 M652 276 h54" stroke="#a83a32" strokeWidth="5" />
            <Scrawl x={502} y={300} w={112} rows={9} gap={16} size={8} seed={4} weight={1.8} />
            <Scrawl x={654} y={300} w={116} rows={5} gap={16} size={8} seed={11} weight={1.8} />
            <path d="M742 440 l12 46 l10 -12 l12 6 l-8 -44Z" fill="#c8913c" />
          </g>
        )}
        {visible.has('desk-glasses') && (
          <g>
            {/* The old pair, then the new pair in its case with a note on it. */}
            <g transform="translate(8 6)" stroke={SHADE} strokeWidth="9" fill="none" opacity="0.35"><circle cx="852" cy="238" r="38" /><circle cx="952" cy="226" r="38" /></g>
            <path d="M816 226 L806 156 Q806 140 826 142 M986 212 L972 146 Q974 132 990 136" stroke="#3a2620" strokeWidth="8" fill="none" strokeLinecap="round" />
            <g fill="#d8ecf0" fillOpacity="0.55" stroke="#3a2620" strokeWidth="9"><circle cx="852" cy="238" r="38" /><circle cx="952" cy="226" r="38" /></g>
            <path d="M889 228 q12 -14 26 -4" stroke="#3a2620" strokeWidth="8" fill="none" />
            <path d="M832 226 q8 -14 22 -14 M932 214 q8 -14 22 -14" stroke="#fff" strokeWidth="6" fill="none" strokeLinecap="round" />
            <path d="M978 188 l18 -4 M978 196 l20 -4 M980 204 l20 -4 M996 180 l12 -14 M998 194 l16 4" stroke="#f4efe0" strokeWidth="4" strokeLinecap="round" />
            <path d="M1040 182 H1184 V286 H1040Z" fill={SHADE} opacity="0.3" transform="rotate(8 1110 230)" />
            <rect x="1030" y="172" width="152" height="84" rx="38" fill="#3c3550" transform="rotate(8 1110 214)" /><path d="M1040 210 L1172 228" stroke="#77709a" strokeWidth="4" />
            <Sheet x={1070} y={196} w={96} h={72} turn={-5} fill="#f4e27a"><Scrawl x={12} y={28} w={74} rows={2} gap={24} size={12} seed={8} weight={3} /></Sheet>
          </g>
        )}

        {/* The front, with its row of drawers. */}
        <path d="M-80 556 H1680 V592 H-80Z" fill="#b87a48" />
        <path d="M-80 588 H1680 V960 H-80Z" fill={WOOD} />
        <path d="M-80 588 H1680 V606 H-80Z" fill={SHADE} opacity="0.45" />
        <Grain x={-80} y={620} w={1760} h={300} n={14} seed={6} />
        {[-180, 1030].map((x) => (
          <g key={x}>
            <path d={`M${x} 626 h470 v190 h-470Z`} fill="#6d4128" stroke={WOOD_DARK} strokeWidth="8" />
            <path d={`M${x + 22} 646 h426 v150 h-426Z`} fill="none" stroke={WOOD_LIT} strokeWidth="3" />
            <circle cx={x + 235} cy="722" r="19" fill={BRASS} /><circle cx={x + 230} cy="716" r="7" fill={BRASS_LIT} />
          </g>
        ))}
        {open ? (
          <g>
            <path d="M340 598 H920 L976 766 H284Z" fill="#23140f" />
            <path d="M362 604 H898 L934 760 H326Z" fill="#a87a50" />
            <path d="M340 598 L284 766 H326 L362 604Z M920 598 L976 766 H934 L898 604Z" fill="#6d4128" />
            <path d="M340 598 H920 L924 620 H336Z" fill={SHADE} opacity="0.55" />
          </g>
        ) : visible.has('desk-drawer') && <path d="M322 610 H938 V654 H322Z" fill="#150b0a" />}
        {visible.has('drawer-paper') && (
          <g transform="translate(334 634) skewX(-6) scale(0.82)">
            <path d="M14 6 H186 V146 H14Z" fill={SHADE} opacity="0.4" />
            <path d="M10 0 L96 5 L182 0 V136 L96 141 L10 136Z" fill="#e6dcb6" />
            <path d="M18 7 L96 11 L174 7 V42 L96 46 L18 42Z" fill="#5e8a6a" />
            <path d="M28 14 L96 18 L164 14 V35 L96 39 L28 35Z" fill="none" stroke="#e6dcb6" strokeWidth="3" />
            <circle cx="96" cy="28" r="13" fill="#e6dcb6" /><circle cx="96" cy="28" r="7" fill="#5e8a6a" />
            <path d={range(5).map((i) => `M26 ${60 + i * 13} h${142 - (i % 3) * 16}`).join(' ')} stroke="#4c4456" strokeWidth="3.5" />
            <path d="M96 5 V141 M10 90 L96 94 L182 90" stroke="#a89868" strokeWidth="3" fill="none" />
            <circle cx="150" cy="118" r="13" fill="#a83a4a" opacity="0.75" /><Scrawl x={30} y={130} w={56} rows={1} gap={14} size={12} seed={9} ink="#2a3a7a" />
          </g>
        )}
        {visible.has('drawer-cheques') && (
          <g transform="translate(169 131) scale(0.82) rotate(3 632 690)">
            <path d="M540 636 h190 v112 h-190Z" fill={SHADE} opacity="0.4" />
            <path d="M534 646 h192 v98 h-192Z" fill="#2f4a5e" />
            {range(4).map((i) => <path key={i} d={`M534 ${636 - i * 3} h192 v98 h-192Z`} fill={i === 3 ? '#cfe4e0' : '#f4efe0'} stroke="#8fa8a4" strokeWidth="1.5" />)}
            <path d="M534 627 h50 v98 h-50Z" fill="#f4efe0" /><path d="M584 627 v98" stroke="#7a9490" strokeWidth="3" strokeDasharray="6 5" />
            <Scrawl x={541} y={650} w={38} rows={4} gap={19} size={8} seed={14} />
            <path d="M598 642 h52 M598 664 h112 M598 680 h74 M684 674 h30 v18 h-30Z" stroke="#54787c" strokeWidth="4" fill="none" />
            <Scrawl x={652} y={715} w={62} rows={1} gap={14} size={12} seed={21} ink="#2a3a7a" weight={2.5} />
            {examined.has('drawer-cheques') && <path d="M596 716 L700 630 M618 722 L722 636" stroke="#a83a32" strokeWidth="3.5" />}
          </g>
        )}
        {visible.has('drawer-letter') && (
          <g transform="rotate(7 544 652)">
            <path d="M504 624 h82 v58 h-82Z" fill={SHADE} opacity="0.45" />
            <path d="M500 618 L542 612 L584 618 V672 L542 666 L500 672Z" fill="#dfe3ea" /><path d="M542 612 L584 618 V672 L542 666Z" fill="#c2c8d4" />
            <path d="M500 646 L542 640 L584 646" stroke="#98a0b2" strokeWidth="3" fill="none" /><path d="M500 618 L542 612 L584 618 L542 630Z" fill="#f2f4f8" />
            <Scrawl x={507} y={660} w={30} rows={1} gap={12} size={9} seed={25} ink="#6a2a3a" />
          </g>
        )}
        {visible.has('drawer-envelope') && (
          <g>
            {/* A paler patch where it used to lie, square to the side. */}
            <path d="M800 632 h106 v66 h-106Z" fill="#c49a6c" opacity="0.75" />
            <g transform="translate(100 98) scale(0.88) rotate(-13 850 690)">
              <path d="M772 660 h156 v96 h-156Z" fill={SHADE} opacity="0.4" />
              <path d="M766 656 L790 606 L896 602 L922 650Z" fill="#dcb880" stroke="#8f6a34" strokeWidth="3" /><path d="M766 656 H922 V664 H766Z" fill="#6e4d22" />
              <path d="M766 658 L844 678 L922 652 V744 H766Z" fill="#c99f62" /><path d="M766 744 L830 694 M922 744 L858 692 M766 658 L844 678 L922 652" stroke="#8f6a34" strokeWidth="3" fill="none" />
              <Scrawl x={786} y={726} w={116} rows={1} gap={16} size={15} seed={17} weight={3} />
            </g>
          </g>
        )}
        {visible.has('desk-drawer') && (
          <g transform={open ? 'translate(-3.8 124) scale(1.0061 1)' : 'translate(0 0)'}>
            <path d="M316 636 H944 V642 H316Z" fill="#c48a56" />
            <path d="M316 640 H944 V734 H316Z" fill="#7d4c2e" stroke={WOOD_DARK} strokeWidth="6" />
            <path d="M338 656 H922 V718 H338Z" fill="none" stroke={WOOD_LIT} strokeWidth="3" />
            <path d="M610 664 h40 v48 h-40Z" fill={BRASS} />
            <path d="M630 690 v26" stroke="#2a1a14" strokeWidth="5" />
            <circle cx="630" cy="686" r="8" fill="#e8d9a8" /><path d="M630 690 v16" stroke="#e8d9a8" strokeWidth="6" />
            <ellipse cx="630" cy="718" rx="14" ry="12" fill="none" stroke="#e8d9a8" strokeWidth="6" />
            {[460, 800].map((x) => <g key={x}><circle cx={x} cy="688" r="17" fill={BRASS} /><circle cx={x - 5} cy="682" r="6" fill={BRASS_LIT} /></g>)}
          </g>
        )}
        {!open && visible.has('desk-drawer') && <path d="M322 738 H938 V756 H322Z" fill={SHADE} opacity="0.45" />}
        <Glow id={id} />
      </g>
    );
  },
};

/** A figure outlined by someone in a hurry, with fingers like a rubber glove. Head at 0,0, feet towards +y. */
const OUTLINE = 'M-20 46 Q-54 22 -44 -16 Q-30 -52 4 -50 Q46 -46 48 -4 Q46 34 20 48 L22 66 Q66 68 88 92 L160 32 Q150 6 164 4 L178 18 Q176 -14 190 -12 L198 12 Q206 -14 218 -4 L212 22 Q234 10 238 24 L216 42 Q240 46 230 58 L194 60 L104 158 Q84 168 82 200 L88 318 L122 520 Q168 534 164 556 L84 556 L40 356 L16 360 L-24 548 Q-90 572 -110 548 Q-102 530 -66 520 L-52 320 L-58 172 L-96 254 L-90 300 Q-70 306 -76 318 L-94 316 Q-84 346 -100 346 L-110 322 Q-116 350 -130 342 L-126 316 Q-148 330 -152 316 L-134 300 Q-154 296 -146 284 L-126 280 L-128 246 L-74 98 Q-54 72 -22 66Z';

const deskFloor: CloseUpArt = {
  areas: {
    'floor-chalk': { x: 150, y: 430, w: 780, h: 306 },
    'floor-spots': { x: 330, y: 214, w: 510, h: 162 },
    'floor-back': { x: 990, y: 214, w: 380, h: 200 },
  },
  paint({ visible, examined }, id) {
    const near = examined.has('floor-back');
    return (
      <g>
        {/* Panelling, and the foot of the bookshelf. */}
        <Fill to={170} fill="#5f3c29" />
        <path d={range(7).map((i) => `M${360 + i * 180} -40 h140 v160 h-140Z`).join(' ')} fill="none" stroke={WOOD_DARK} strokeWidth="6" />
        <Fill y={140} to={172} fill={WOOD_LIT} />
        <path d="M-80 170 H1680 V960 H-80Z" fill="#7c523a" />
        <path d={range(12).map((i) => `M${i * 150 - 20} 170 L${800 + (i * 150 - 820) * 2.4} 960`).join(' ')} stroke={WOOD_DARK} strokeWidth="4" opacity="0.6" />
        <path d="M-80 -60 H300 V150 L330 178 V-60Z M-80 150 H300 V206 H-80Z" fill={WOOD} />
        <path d="M-80 -60 H286 V128 H-80Z" fill="#1c100e" />
        <path d="M-80 104 H286 V152 H-80Z" fill="#8f7c70" /><path d="M-80 150 H300 V168 H-80Z" fill={WOOD_LIT} />
        <BigBook x={-20} y={112} w={46} h={190} fill="#7a2f2b" /><BigBook x={30} y={112} w={40} h={190} fill="#2f4a5e" /><BigBook x={74} y={112} w={52} h={190} fill="#8a6a2c" />
        <Fill y={170} to={196} fill={SHADE} o={0.3} />

        {/* The rug. */}
        <path d="M262 206 H1560 L1760 960 H-150Z" fill="#8a3029" />
        <path d="M290 222 H1530 L1700 930 H-70 Z" fill="none" stroke="#d9a441" strokeWidth="8" />
        <path d="M320 242 H1500 L1640 900 H-6 Z" fill="none" stroke="#2b5058" strokeWidth="16" />
        <path d={range(13).map((i) => { const y = 280 + i * i * 4; return `M${300 - i * i * 1.9} ${y} H${1510 + i * i}`; }).join(' ')} stroke="#6b231f" strokeWidth="4" opacity="0.5" />
        <g fill="#d9a441" opacity="0.5">{range(5).map((i) => <path key={i} d={`M${220 + i * 260} 858 l40 -26 l40 26 l-40 26Z`} />)}</g>

        {/* Below the desk. */}
        <linearGradient id={`${id}-dark`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0e0912" stopOpacity="0.96" /><stop offset="0.6" stopColor="#0e0912" stopOpacity="0.72" /><stop offset="1" stopColor="#0e0912" stopOpacity="0" />
        </linearGradient>
        <path d="M930 60 H1680 V520 H880 Q900 280 930 60Z" fill={`url(#${id}-dark)`} />
        <path d="M1010 70 h30 v158 h-30Z" fill="#20120f" />
        <g transform="translate(1396 306)" opacity="0.6"><path d="M-28 14 L-20 -14 L6 -22 L26 -4 L18 18 L-8 24Z" fill="#b5a88c" /><path d="M-20 -14 L0 2 L26 -4 M0 2 L-8 24" stroke="#6d6250" strokeWidth="3" fill="none" /></g>
        {visible.has('floor-back') && (
          <g>
            {near && <ellipse cx="1180" cy="322" rx="220" ry="96" fill="#ffd58a" opacity="0.16" />}
            <ellipse cx="1180" cy="378" rx="180" ry="16" fill="#08050c" opacity="0.7" />
            <g transform="translate(1032 322) rotate(84) scale(1 1.05)" opacity={near ? 1 : 0.5}><Samai dull={!near} /></g>
          </g>
        )}
        <path d="M850 -60 H1680 V84 H850Z" fill={TEAK} /><Grain x={850} y={-40} w={800} h={110} n={7} seed={5} />
        <path d="M850 66 H1680 V96 H850Z" fill={WOOD_DARK} />
        <path d="M884 84 h52 l-8 392 h-38Z" fill={WOOD} /><path d="M890 90 h12 l-2 382 h-8Z" fill={WOOD_LIT} />
        <path d="M1440 84 H1680 V560 H1440Z" fill={WOOD} /><path d="M1440 84 h16 v476 h-16Z" fill={WOOD_LIT} />
        <path d="M1480 120 H1680 V300 H1480Z M1480 326 H1680 V520 H1480Z" fill="none" stroke={WOOD_DARK} strokeWidth="7" />
        <path d="M1440 560 H1680 V580 H1440Z M884 476 h50 l6 12 h-62Z" fill={SHADE} opacity="0.5" />

        {visible.has('floor-chalk') && (
          <g fill="none" strokeLinecap="round" strokeLinejoin="round" transform="translate(800 476) scale(1.16 0.64) rotate(66)">
            <path d={OUTLINE} stroke="#f4f1e8" strokeWidth="11" opacity="0.9" />
            <path d={OUTLINE} stroke="#8a3029" strokeWidth="4" strokeDasharray="3 13 9 21" opacity="0.6" />
            <path d={OUTLINE} stroke="#f4f1e8" strokeWidth="20" opacity="0.14" />
          </g>
        )}
        {visible.has('floor-spots') && (
          <g>
            {[[372, 254, 20], [440, 268, 13], [492, 282, 25], [566, 288, 12], [622, 306, 21], [690, 312, 14], [742, 328, 26], [800, 344, 14]].map(([x, y, r]) => (
              <g key={x}>
                <ellipse cx={x} cy={y} rx={r! * 1.5} ry={r! * 0.72} fill="#c98a4a" opacity="0.25" />
                <ellipse cx={x} cy={y} rx={r! * 1.15} ry={r! * 0.52} fill="#2b120c" />
                <path d={`M${x! - r! * 0.6} ${y! - 2} q${r! * 0.4} ${-r! * 0.3} ${r! * 0.8} ${-r! * 0.16}`} stroke="#f0cd8a" strokeWidth="3" fill="none" strokeLinecap="round" />
              </g>
            ))}
          </g>
        )}
        {/* A sheet and a pencil knocked off the desk. */}
        <g transform="translate(1130 640) skewX(-18)"><path d="M0 0 h210 v110 h-210Z" fill="#e2d6b8" /><path d={range(6).map((i) => `M22 ${20 + i * 14} h${150 - (i % 3) * 20}`).join(' ')} stroke="#8d8576" strokeWidth="4" /></g>
        <path d="M1010 772 L1150 804" stroke="#d9a441" strokeWidth="13" strokeLinecap="round" /><path d="M1010 772 l16 3" stroke={INK} strokeWidth="9" strokeLinecap="round" />
        <Petals at={[[980, 560], [1390, 612], [90, 700]]} />
        <Glow id={id} x={0.35} y={0.45} />
      </g>
    );
  },
};

const printer: CloseUpArt = {
  areas: { 'printer-note': { x: 660, y: 170, w: 280, h: 180 } },
  paint({ visible }, id) {
    return (
      <g>
        <Fill to={470} fill="#7f9c8f" /><Fill y={250} to={470} fill="#5f3c29" /><path d="M-80 238 H1680 V258 H-80Z" fill={WOOD_LIT} />
        <path d={range(10).map((i) => `M${i * 180 - 60} 282 h140 v160 h-140Z`).join(' ')} fill="none" stroke={WOOD_DARK} strokeWidth="6" />
        <Fill y={470} fill={TEAK} /><Grain x={-80} y={500} w={1760} h={420} n={16} seed={8} />
        <path d="M400 640 H1220 L1300 780 H330Z" fill={SHADE} opacity="0.35" />
        <path d="M1130 420 Q1300 400 1330 500 Q1360 600 1700 560" stroke="#1c1822" strokeWidth="12" fill="none" />
        {/* Clean paper standing in the feed. */}
        <path d="M590 170 L612 16 H1002 L1020 170Z" fill="#fbf8f0" /><path d="M604 170 L624 8 H994" stroke="#cfc8b8" strokeWidth="4" fill="none" />
        <path d="M560 146 H1040 L1052 176 H548Z" fill="#5c5a66" />
        <path d="M548 160 H1052 L1130 366 H470Z" fill="#bdbbc4" /><path d="M560 172 H1040 L1104 350 H496Z" fill="none" stroke="#a09ea8" strokeWidth="5" />
        <path d="M470 366 H1130 V672 H470Z" fill="#8e8c96" /><path d="M470 366 H1130 V384 H470Z" fill="#d6d4dc" />
        <path d="M470 384 H496 V672 H470Z" fill="#a5a3ad" />
        <path d="M940 404 H1110 V500 H940Z" fill="#3a3844" /><path d="M956 420 h78 v34 h-78Z" fill="#8fb59a" />
        <circle cx="1072" cy="438" r="17" fill="#6e6c78" /><circle cx="1096" cy="478" r="7" fill="#7be08a" /><circle cx="1096" cy="478" r="15" fill="#7be08a" opacity="0.25" />
        {range(3).map((i) => <rect key={i} x={958 + i * 34} y="468" width="24" height="16" rx="5" fill="#77757f" />)}
        <path d="M530 430 H890 M530 446 H890 M530 462 H890" stroke="#74727c" strokeWidth="5" />
        <path d="M550 520 H1050 V590 H550Z" fill="#1d1a24" />
        <path d="M520 700 L556 580 H1044 L1080 700Z" fill="#5c5a66" />
        {range(3).map((i) => <path key={i} d={`M${582 + i * 5} ${566 - i * 5} H${1012 + i * 4} L${1042 + i * 3} ${694 - i * 6} H${552 + i * 4}Z`} fill={i === 2 ? '#fbf8f0' : '#ddd6c6'} />)}
        <path d="M640 578 h190 M630 594 h330 M626 608 h350 M622 622 h310 M618 636 h352 M612 652 h240" stroke="#8d8a94" strokeWidth="5" />
        <path d="M516 700 H1084 V722 H516Z" fill="#74727c" />
        <path d="M470 672 H1130 V690 H1084 V700 H516 V690 H470Z" fill="#66646e" opacity="0.6" />
        {visible.has('printer-note') && (
          <g transform="translate(0 4) rotate(-3 800 256)">
            <path d="M686 184 H908 L932 336 H664Z" fill={SHADE} opacity="0.3" transform="translate(6 8)" />
            <path d="M686 184 H908 L932 336 H664Z" fill="#f4e9b8" />
            <Scrawl x={702} y={226} w={198} rows={4} gap={30} size={16} seed={3} weight={3.5} />
            <path d="M750 172 h94 l4 28 h-100Z" fill="#fff" opacity="0.6" /><path d="M646 318 l44 -22 l12 20 l-44 24Z M898 296 l44 20 l-10 24 l-46 -22Z" fill="#fff" opacity="0.6" />
          </g>
        )}
        {/* A ream half used, and a stapler. */}
        <path d="M110 560 L150 470 H410 L390 560Z" fill="#fbf8f0" /><path d="M110 560 H390 V640 H110Z" fill="#dcd5c4" /><path d={range(5).map((i) => `M110 ${574 + i * 13} H390`).join(' ')} stroke="#b9b09c" strokeWidth="3" />
        <path d="M110 560 L150 470 H260 L232 560 V640 H110Z" fill="#3d6d94" /><path d="M132 584 h76 v34 h-76Z" fill="#e8edf2" />
        <path d="M1240 756 q-6 -44 40 -46 l150 -18 q24 2 20 20 l-140 34 v14Z" fill="#a83a32" /><path d="M1236 756 H1446 V774 H1236Z" fill="#2a2830" />
        <Glow id={id} />
      </g>
    );
  },
};

const photograph: CloseUpArt = {
  areas: { 'portrait-colours': { x: 562, y: 446, w: 476, h: 264 } },
  paint({ visible }, id) {
    // The tints show once there is somebody close enough to look.
    const tint = visible.has('portrait-colours');
    const c = tint
      ? { back: '#c9bf9e', skin: '#c08a66', cheek: '#c8604e', sari: '#8a3a5c', shawl: SILK.base, dark: SILK.dark, lit: SILK.lit, gold: SILK.gold, lip: '#a03c3a' }
      : { back: '#c2b59a', skin: '#b79b7c', cheek: '#a5876a', sari: '#74604f', shawl: '#7d705c', dark: '#54493c', lit: '#978a72', gold: '#c4b48e', lip: '#7d5a4a' };
    return (
      <g>
        <Fill fill="#7f9c8f" />
        <g fill="#6d8a7e" opacity="0.5">{range(40).map((i) => <circle key={i} cx={(i % 10) * 180 + (Math.floor(i / 10) % 2) * 90 - 20} cy={90 + Math.floor(i / 10) * 230} r="7" />)}</g>
        <path d="M800 -50 L500 60 M800 -50 L1100 60" stroke="#3a2c28" strokeWidth="5" />
        <path d="M494 62 H1130 V836 H494Z" fill={SHADE} opacity="0.35" />
        <path d="M470 34 H1110 V816 H470Z" fill={BRASS} transform="translate(10 0)" />
        <path d="M480 34 L540 94 V756 L480 816Z M1120 34 L1060 94 V756 L1120 816Z" fill="#a5732c" /><path d="M480 34 H1120 L1060 94 H540Z" fill={BRASS_LIT} />
        <path d="M506 60 H1094 V790 H506Z" fill="none" stroke="#7a5220" strokeWidth="5" strokeDasharray="16 9" />
        <path d="M540 94 H1060 V756 H540Z" fill="#efe4c8" />
        <clipPath id={`${id}-print`}><path d="M562 116 H1038 V734 H562Z" /></clipPath>
        <radialGradient id={`${id}-studio`} cx="0.5" cy="0.35" r="0.7"><stop offset="0" stopColor="#e6dcbe" /><stop offset="1" stopColor={c.back} /></radialGradient>
        <g clipPath={`url(#${id}-print)`}>
          <path d="M562 116 H1038 V734 H562Z" fill={`url(#${id}-studio)`} />
          {/* A painted studio balustrade. */}
          <path d="M562 420 H1038 V440 H562Z M580 440 h20 v294 h-20Z M640 440 h20 v294 h-20Z M940 440 h20 v294 h-20Z M1000 440 h20 v294 h-20Z" fill="#a59a7e" opacity="0.6" />
          <ellipse cx="800" cy="252" rx="98" ry="112" fill="#2c1e1c" />
          <path d="M764 360 h72 v80 q-36 34 -72 0Z" fill={c.skin} /><path d="M764 376 q36 40 72 0 v26 q-36 36 -72 0Z" fill={SHADE} opacity="0.2" />
          <path d="M724 262 Q724 176 800 174 Q876 176 876 262 Q874 338 832 372 Q800 394 768 372 Q726 338 724 262Z" fill={c.skin} />
          <path d="M716 270 Q706 158 800 152 Q894 158 884 270 Q876 208 802 182 Q726 208 716 270Z" fill="#2c1e1c" /><path d="M800 154 V186" stroke="#8c3a34" strokeWidth="5" />
          <ellipse cx="752" cy="312" rx="18" ry="13" fill={c.cheek} opacity="0.4" /><ellipse cx="848" cy="312" rx="18" ry="13" fill={c.cheek} opacity="0.4" />
          {[-1, 1].map((side) => (
            <g key={side} transform={`translate(${800 + side * 34} 270)`} fill="none" stroke="#2c1e1c" strokeLinecap="round">
              <path d="M-18 2 Q0 -14 18 2 Q0 12 -18 2Z" fill="#f3e6d2" strokeWidth="3.5" /><circle r="6.5" cy="0" fill="#2c1e1c" /><path d="M-21 -20 Q0 -34 21 -20" strokeWidth="5" />
              <path d={`M${side * 45} 24 v14`} stroke={c.gold} strokeWidth="8" /><circle cx={side * 45} cy="46" r="7" fill={c.gold} stroke="none" />
            </g>
          ))}
          <circle cx="800" cy="236" r="7" fill="#a02430" />
          <path d="M800 276 Q794 306 790 314 Q800 322 811 314" stroke="#6d3c2c" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          {/* The pearl nose ring of a Maharashtrian bride. */}
          <path d="M790 314 q-20 2 -16 16 q8 10 20 -4" stroke={c.gold} strokeWidth="3" fill="none" />{[[775, 318], [774, 328], [783, 333]].map(([x, y]) => <circle key={y} cx={x} cy={y} r="4.5" fill="#fbf3e4" />)}
          <path d="M776 346 Q800 338 824 346 Q800 366 776 346Z" fill={c.lip} /><path d="M774 345 Q800 354 826 345" stroke="#5a2a24" strokeWidth="2.5" fill="none" />
          <path d="M690 740 L728 440 Q800 500 872 440 L912 740Z" fill={c.sari} />
          <path d="M752 418 Q800 482 848 418 M744 430 Q800 520 856 430" stroke={c.gold} strokeWidth="6" fill="none" strokeDasharray="3 4" /><circle cx="800" cy="498" r="10" fill={c.gold} />
          {/* The shawl over both shoulders, its border falling down the front. */}
          <path d="M742 424 Q640 450 598 540 Q568 620 562 740 H764 Q776 590 742 424Z M858 424 Q960 450 1002 540 Q1032 620 1038 740 H836 Q824 590 858 424Z" fill={c.shawl} />
          <path d="M702 452 Q632 540 618 734 M676 490 Q656 600 664 734 M898 452 Q968 540 982 734 M924 490 Q944 600 936 734" stroke={c.dark} strokeWidth="7" fill="none" /><path d="M664 474 Q614 560 596 734 M936 474 Q986 560 1004 734" stroke={c.lit} strokeWidth="6" fill="none" />
          <path d="M742 424 Q776 590 764 740 H716 Q732 580 712 436Z M858 424 Q824 590 836 740 H884 Q868 580 888 436Z" fill={c.gold} />
          <path d="M734 440 Q758 590 748 740 M722 440 Q742 590 731 740 M866 440 Q842 590 852 740 M878 440 Q858 590 869 740" stroke={c.dark} strokeWidth="3" fill="none" />
          {range(6).map((i) => <path key={i} d={`M${740 + i * 0.9} ${480 + i * 46} l8 10 l-8 10 l-8 -10Z M${860 - i * 0.9} ${480 + i * 46} l8 10 l-8 10 l-8 -10Z`} fill={c.dark} />)}
          <path d="M562 116 L760 116 L562 430Z" fill="#fff" opacity="0.12" />
        </g>
        <path d="M562 116 H1038 V734 H562Z" fill="none" stroke="#8a7a58" strokeWidth="4" />
        {/* Down one side, round the foot and up the other. */}
        <Garland n={49} r={23} along={(t) => {
          const at = t * 1900;
          if (at < 520) return [498, 46 + at];
          if (at > 1380) return [1102, 46 + 1900 - at];
          const a = (Math.PI * (at - 520)) / 860;
          return [800 - Math.cos(a) * 302, 566 + Math.sin(a) * 226];
        }} />
        <Glow id={id} x={0.5} y={0.4} />
      </g>
    );
  },
};

export const studyCloseups = { bookshelf, desk, 'desk-floor': deskFloor, printer, photograph };
