// Close-ups in the bungalow's hall and pantry.
import type { CloseUpArt } from '../art.ts';
import { BRASS, BRASS_LIT, range } from '../bits.tsx';
import { BARE, Boards, Chequers, GREEN, IRON, Knob, LEAF, LINEN, MusicBox, Panels, RAIN, Rain, STEEL, SILVER, Slot, TAPE, TEAK, TiledWall } from './bungalow-parts.tsx';
import { Fill, Glow, Grain, SHADE, Scrawl, chance } from './parts.tsx';

const Tissue = ({ x, y, s = 1, turn = 0 }: { x: number; y: number; s?: number; turn?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${s})`}>
    <path d="M-96 6 L-70 -52 L-24 -40 L18 -62 L58 -40 L98 -30 L86 18 L104 46 L40 44 L0 62 L-44 44 L-90 50Z" fill="#fbfaf6" stroke="#c5c6c4" strokeWidth="2.5" />
    <path d="M-70 -52 L-48 0 L-90 50 M18 -62 L14 -20 M98 -30 L60 2 L104 46 M0 62 L-8 26" stroke="#c5c6c4" strokeWidth="3" fill="none" />
  </g>
);

const bundle: CloseUpArt = {
  areas: {
    'bundle-knot': { x: 330, y: 140, w: 940, h: 700 },
    'bundle-inside': { x: 450, y: 440, w: 700, h: 370 },
  },
  paint({ visible, examined }, id) {
    const open = visible.has('bundle-knot') && examined.has('bundle-knot');
    return (
      <g>
        <Panels y={-40} to={210} /><Fill y={210} to={244} fill={TEAK.lit} /><Fill y={238} to={248} fill={TEAK.dark} />
        <Chequers y={246} />
        <path d="M1260 -60 V170 M1230 250 L1260 170 L1300 250" stroke={TEAK.dark} strokeWidth="24" fill="none" />
        {open ? (
          <g>
            <path d="M800 226 L1330 560 L800 900 L260 556Z" fill={SHADE} opacity="0.4" transform="translate(6 14)" />
            <path d="M800 220 Q1010 372 1330 552 Q1060 700 806 886 Q560 720 262 548 Q560 390 800 220Z" fill={LINEN.base} />
            <path d="M800 252 Q1006 392 1270 552 Q1046 686 806 852 Q576 698 322 550 Q576 402 800 252Z" fill="none" stroke={LINEN.woven} strokeWidth="9" />
            <path d="M800 280 Q690 460 700 560 Q730 700 806 830 M420 540 Q640 520 800 560 Q1000 580 1180 548 M560 420 Q640 480 700 560 M1040 430 Q940 500 800 560" stroke={LINEN.fold} strokeWidth="6" fill="none" opacity="0.6" />
            {visible.has('bundle-inside') && (
              <g>
                <Tissue x={600} y={560} s={1.25} turn={-6} /><Tissue x={900} y={530} s={1} turn={8} /><Tissue x={1040} y={640} s={0.8} turn={-4} /><Tissue x={770} y={722} s={0.95} turn={4} />
                {/* An opera glass, a toothpick case, a bell, a thimble. */}
                <g transform="translate(600 556) rotate(-8)"><path d="M-78 -46 H-18 L-12 34 Q-46 48 -84 34Z M78 -46 H18 L12 34 Q46 48 84 34Z" fill="#f3ead2" stroke="#b9a98a" strokeWidth="3" /><path d="M-18 -24 H18 V4 H-18Z M-6 -40 h12 v56 h-12Z" fill={BRASS} /><ellipse cx="-48" cy="-46" rx="30" ry="11" fill={BRASS} /><ellipse cx="48" cy="-46" rx="30" ry="11" fill={BRASS} /><ellipse cx="-48" cy="-46" rx="21" ry="7" fill="#7fa0a8" /><ellipse cx="48" cy="-46" rx="21" ry="7" fill="#7fa0a8" /><path d="M-84 24 Q-46 40 -13 24 M84 24 Q46 40 13 24" stroke={BRASS_LIT} strokeWidth="8" fill="none" /><path d="M-68 -26 L-72 16 M34 -26 L32 18" stroke="#fffdf4" strokeWidth="7" /></g>
                <g transform="translate(900 524) rotate(10)"><rect x="-68" y="-17" width="136" height="34" rx="7" fill={SILVER.base} stroke={SILVER.dark} strokeWidth="3" /><path d="M-62 -11 H60" stroke={SILVER.lit} strokeWidth="6" /><path d="M-48 5 q10 -10 20 0 t20 0 M26 -17 V17" stroke={SILVER.dark} strokeWidth="4" fill="none" /><path d="M66 -4 h26 M66 4 h20" stroke="#f4efe0" strokeWidth="4" /></g>
                <g transform="translate(1040 644)"><path d="M-46 24 Q-28 8 -26 -22 Q-20 -46 0 -46 Q20 -46 26 -22 Q28 8 46 24 Q0 40 -46 24Z" fill={BRASS} /><path d="M-7 -46 h14 l5 -34 q-12 -14 -24 0Z" fill="#2a2126" /><path d="M-28 16 Q-14 0 -12 -26" stroke={BRASS_LIT} strokeWidth="8" fill="none" strokeLinecap="round" /><circle cy="34" r="8" fill="#8a5a1e" /></g>
                <g transform="translate(770 720)"><path d="M-25 24 L-19 -18 Q0 -38 19 -18 L25 24 Q0 36 -25 24Z" fill={STEEL.base} /><path d="M-26 20 Q0 32 26 20" stroke={STEEL.dark} strokeWidth="7" fill="none" /><g fill={STEEL.dark}>{range(12).map((i) => <circle key={i} cx={-13 + (i % 4) * 9} cy={-12 + Math.floor(i / 4) * 10} r="2.4" />)}</g><path d="M-14 -14 L-17 12" stroke="#fff" strokeWidth="5" opacity="0.7" /></g>
              </g>
            )}
            {/* The tape, let go. */}
            <g fill="none" strokeLinecap="round"><path d="M610 330 Q640 270 720 300 Q780 326 760 270 Q750 220 810 226 Q870 236 846 286 Q830 330 900 312 Q980 290 1000 350" stroke={SHADE} strokeWidth="18" opacity="0.25" transform="translate(4 9)" /><path d="M610 330 Q640 270 720 300 Q780 326 760 270 Q750 220 810 226 Q870 236 846 286 Q830 330 900 312 Q980 290 1000 350" stroke={TAPE.base} strokeWidth="18" /><path d="M622 318 Q650 276 716 294 M772 252 Q790 226 824 232 M880 312 Q960 290 990 326" stroke={TAPE.lit} strokeWidth="6" /></g>
          </g>
        ) : (
          <g>
            <ellipse cx="800" cy="790" rx="470" ry="76" fill={SHADE} opacity="0.45" />
            {/* The four corners, then the body they are drawn up from. */}
            <path d="M770 400 Q700 260 560 236 Q590 300 560 350 Q650 350 740 430Z M830 400 Q900 250 1050 230 Q1016 300 1052 352 Q950 346 860 430Z" fill={LINEN.base} stroke={LINEN.fold} strokeWidth="4" /><path d="M764 396 Q700 280 588 252 M836 396 Q900 270 1022 246" stroke={LINEN.woven} strokeWidth="9" fill="none" />
            <path d="M776 410 Q740 260 680 156 Q760 176 796 204 Q850 164 930 160 Q860 270 826 410Z" fill={LINEN.lit} stroke={LINEN.fold} strokeWidth="4" /><path d="M764 340 Q740 250 712 180 M840 340 Q860 250 896 178" stroke={LINEN.woven} strokeWidth="9" fill="none" /><path d="M796 204 Q806 300 800 400" stroke={LINEN.fold} strokeWidth="6" fill="none" />
            <path d="M748 410 Q560 440 450 560 Q370 680 440 770 Q600 836 800 830 Q1010 836 1160 768 Q1232 670 1150 552 Q1040 440 852 410Z" fill={LINEN.base} stroke={LINEN.fold} strokeWidth="4" />
            <path d="M1060 474 Q1190 580 1190 690 Q1170 780 1040 806 Q940 830 800 830 Q1040 760 1060 474Z" fill={LINEN.fold} opacity="0.4" />
            <path d="M766 420 Q640 540 600 790 M784 420 Q740 560 760 824 M816 420 Q860 580 900 822 M836 420 Q980 540 1050 794 M750 418 Q560 520 470 690 M852 418 Q1060 500 1150 660" stroke={LINEN.fold} strokeWidth="7" fill="none" /><path d="M752 440 Q660 540 640 700 M804 440 Q804 560 830 700 M870 440 Q990 520 1050 660" stroke="#fff" strokeWidth="8" fill="none" opacity="0.7" />
            <path d="M560 640 Q600 600 650 620 M930 650 q50 -30 90 10 M690 730 q30 -30 60 0" stroke={LINEN.fold} strokeWidth="6" fill="none" />
            <path d={[[560, 560], [660, 700], [810, 640], [930, 740], [1010, 590], [530, 730], [1100, 700]].map(([x, y]) => `M${x} ${y! - 15} v30 M${x! - 14} ${y} q14 -18 28 0 q-14 18 -28 0`).join(' ')} stroke={LINEN.woven} strokeWidth="4" fill="none" />
            {visible.has('bundle-knot') && (
              <g strokeLinejoin="round">
                <path d="M744 400 Q800 424 856 400 V424 Q800 448 744 424Z" fill={TAPE.base} stroke={TAPE.dark} strokeWidth="3" />
                <path d="M786 424 Q750 500 716 540 L742 548 L750 568 Q800 500 806 432Z M814 424 Q850 500 884 540 L858 548 L850 568 Q800 500 794 432Z" fill={TAPE.base} stroke={TAPE.dark} strokeWidth="3" />
                {[1, -1].map((side) => <g key={side} transform={`translate(800 414) scale(${side} 1)`}><path d="M0 0 Q60 -78 124 -58 Q160 -30 130 10 Q90 44 0 12Z" fill={TAPE.base} stroke={TAPE.dark} strokeWidth="3" /><path d="M20 2 Q70 -46 112 -38 Q130 -20 106 0 Q74 20 20 6Z" fill={TAPE.dark} /><path d="M12 -8 Q66 -70 120 -52" stroke={TAPE.lit} strokeWidth="6" fill="none" /></g>)}
                <rect x="778" y="396" width="44" height="42" rx="12" fill={TAPE.lit} stroke={TAPE.dark} strokeWidth="3" />
              </g>
            )}
          </g>
        )}
        {/* An umbrella, dripping, and somebody's galosh. */}
        <path d="M1400 300 L1500 800" stroke={TEAK.dark} strokeWidth="12" /><path d="M1392 330 Q1370 520 1482 740 Q1500 520 1420 324Z" fill="#26303a" /><path d="M1406 330 Q1420 540 1482 740" stroke="#4c5a66" strokeWidth="5" fill="none" /><path d="M1400 300 q-10 -44 30 -44 q26 4 20 30" stroke={TEAK.lit} strokeWidth="12" fill="none" /><ellipse cx="1500" cy="812" rx="70" ry="16" fill="#9fb4ae" opacity="0.7" />
        <path d="M120 760 q0 -60 50 -64 q30 40 90 44 q50 6 52 44 H124Z" fill="#26272e" /><ellipse cx="172" cy="700" rx="34" ry="10" fill="#0f1014" /><path d="M210 742 q40 8 70 14" stroke="#686b78" strokeWidth="6" fill="none" />
        <Glow id={id} light={RAIN.pale} x={0.5} />
      </g>
    );
  },
};

const toolBag: CloseUpArt = {
  areas: {
    'bag-jemmy': { x: 150, y: 620, w: 640, h: 180 },
    'bag-putty': { x: 850, y: 580, w: 220, h: 210 },
    'bag-box': { x: 1160, y: 500, w: 320, h: 270 },
  },
  paint({ visible, examined }, id) {
    const flannel = '#a89b86';
    return (
      <g>
        <Panels y={-40} to={250} /><Fill y={250} to={284} fill={TEAK.lit} /><Chequers y={284} />
        {/* The bag, gaping, with a lantern beside it. */}
        <ellipse cx="560" cy="566" rx="450" ry="50" fill={SHADE} opacity="0.45" />
        <path d="M230 250 Q560 170 900 250 L930 560 Q560 610 196 560Z" fill="#8c8160" /><path d="M230 250 Q560 330 900 250 Q560 180 230 250Z" fill="#2a251c" /><path d="M230 250 Q560 330 900 250" stroke="#b5a87f" strokeWidth="12" fill="none" />
        <path d="M330 226 l60 -90 l34 14 l-40 96Z M700 220 l20 -110 l40 4 l-10 116Z" fill="#a89b86" /><path d="M420 262 q20 -110 60 -96 l-16 104Z" fill={IRON.lit} />
        <path d="M206 470 Q560 540 922 470" stroke="#6e6549" strokeWidth="6" strokeDasharray="14 10" fill="none" /><path d="M340 284 V572 M780 282 V572" stroke="#6b4028" strokeWidth="38" /><path d="M322 400 h36 v44 h-36Z M762 400 h36 v44 h-36Z" fill="none" stroke={BRASS} strokeWidth="8" />
        <path d="M340 290 Q350 90 560 92 Q770 90 780 290" stroke="#6b4028" strokeWidth="26" fill="none" /><path d="M348 270 Q362 104 560 102" stroke="#96613f" strokeWidth="6" fill="none" />
        <ellipse cx="1090" cy="522" rx="100" ry="18" fill={SHADE} opacity="0.4" /><path d="M1010 330 H1170 V510 H1010Z" fill="#3b4144" /><path d="M1034 352 H1146 V470 H1034Z" fill="#d6c27a" /><path d="M1078 440 q12 -44 24 0Z" fill="#8f7a34" /><path d="M1010 330 L1050 270 H1130 L1170 330Z M1002 506 H1178 V526 H1002Z" fill="#23272a" /><path d="M1050 270 Q1090 180 1130 270" stroke="#59636a" strokeWidth="9" fill="none" />
        {/* The flannel, unrolled. */}
        <path d="M100 640 Q420 596 830 620 L1120 600 L1160 800 Q800 850 480 828 Q240 836 70 820Z" fill={SHADE} opacity="0.35" transform="translate(6 12)" /><path d="M100 640 Q420 596 830 620 L1120 600 L1160 800 Q800 850 480 828 Q240 836 70 820Z" fill={flannel} /><path d="M110 662 Q420 620 830 642 L1124 622 M78 796 Q300 816 480 804 Q800 826 1150 778" stroke="#7f735f" strokeWidth="5" fill="none" strokeDasharray="10 8" /><path d="M820 622 Q800 720 826 830" stroke="#7f735f" strokeWidth="5" fill="none" />
        <path d="M70 820 Q20 730 100 640 Q140 640 130 720 Q120 800 70 820Z" fill="#91856f" /><path d="M86 800 Q50 730 108 662" stroke="#6e6350" strokeWidth="5" fill="none" />
        {visible.has('bag-jemmy') && (
          <g>
            <path d="M200 726 L700 700 Q764 694 776 740 L750 752 Q738 724 700 730 L200 760Z" fill={SHADE} opacity="0.28" transform="translate(2 -6)" />
            <path d="M176 706 L200 702 L690 676 Q756 670 780 724 L756 740 Q738 704 694 708 L206 736 L172 746 Q160 726 176 706Z" fill="#7b868c" /><path d="M200 704 L690 679 Q740 676 764 708" stroke="#e8eef0" strokeWidth="7" fill="none" /><path d="M206 734 L694 706" stroke="#4a5358" strokeWidth="6" />
            <path d="M176 706 L200 702 L206 736 L172 746 Q160 726 176 706Z M764 708 L780 724 L756 740 L742 722Z" fill="#f4f8f9" /><path d="M756 716 l10 12" stroke="#7b868c" strokeWidth="5" />
          </g>
        )}
        {visible.has('bag-putty') && (
          <g>
            <ellipse cx="966" cy="764" rx="104" ry="20" fill={SHADE} opacity="0.4" /><path d="M872 650 V752 Q960 790 1048 752 V650Z" fill="#8f979c" /><path d="M872 676 Q960 712 1048 676 V734 Q960 772 872 734Z" fill="#b5653a" /><path d="M900 700 q20 8 46 10 M900 718 q30 10 60 10" stroke={LINEN.base} strokeWidth="6" fill="none" />
            <ellipse cx="960" cy="650" rx="88" ry="30" fill="#dfe4e6" /><ellipse cx="960" cy="652" rx="78" ry="25" fill="#d8d0b8" /><path d="M900 646 q20 -16 50 -12 M990 634 q30 4 36 16" stroke="#f3eedc" strokeWidth="6" fill="none" />
            <ellipse cx="966" cy="654" rx="25" ry="14" fill="#a89f84" /><path d="M950 652 q16 -12 32 0 M954 658 q12 -9 24 0 M960 663 q6 -4 12 0" stroke="#857c62" strokeWidth="2.5" fill="none" />
          </g>
        )}
        {visible.has('bag-box') && <g transform="translate(1318 746) scale(1.2)"><MusicBox open={examined.has('bag-box')} /></g>}
        {/* Peppermints, in a twist of paper. */}
        <path d="M1280 380 L1400 360 L1440 440 L1300 460Z" fill="#efe9da" /><path d="M1280 380 L1330 400 L1400 360 M1330 400 L1300 460" stroke="#b9b09a" strokeWidth="4" fill="none" />{[[1424, 456], [1456, 440], [1390, 470]].map(([x, y]) => <g key={x}><circle cx={x} cy={y} r="17" fill="#fbfaf6" stroke="#c9c4b4" strokeWidth="3" /><path d={`M${x! - 8} ${y} h16 M${x} ${y! - 8} v16`} stroke="#9fc0ae" strokeWidth="3" /></g>)}
        <Glow id={id} light={RAIN.pale} />
      </g>
    );
  },
};

const Shoe = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-80 0 V-52 Q-76 -78 -40 -76 L-10 -78 Q10 -40 56 -34 Q100 -28 100 0Z" fill="#1c191d" /><path d="M-82 0 H102 V9 H-82Z" fill="#3e2a20" /><path d="M-74 -62 L-58 -92 L-36 -82 L-18 -98 L-8 -74Z" fill="#d9d4c4" /><path d="M-56 -84 l14 10 M-24 -90 l4 14" stroke="#8f8a7a" strokeWidth="3" /><path d="M8 -46 l14 -10 M20 -40 l14 -10" stroke="#5b545e" strokeWidth="4" /><path d="M50 -26 q30 2 38 14" stroke="#8d98a0" strokeWidth="6" fill="none" strokeLinecap="round" />
  </g>
);

const FROG = (
  <g><ellipse cy="4" rx="38" ry="8" fill={SHADE} opacity="0.35" /><path d="M-32 2 Q-40 -20 -14 -26 Q-10 -42 4 -34 Q18 -42 22 -26 Q36 -10 28 2 Q0 10 -32 2Z" fill="#6f8f3c" /><circle cx="-5" cy="-33" r="6" fill="#e9dc8c" /><circle cx="14" cy="-34" r="6" fill="#e9dc8c" /><circle cx="-5" cy="-33" r="3" fill="#1c1a16" /><circle cx="14" cy="-34" r="3" fill="#1c1a16" /><path d="M-6 -16 q12 8 24 -1" stroke="#3f5520" strokeWidth="3" fill="none" /><path d="M-32 0 q-14 -8 -4 -18 M28 0 q14 -6 6 -16" stroke="#577230" strokeWidth="8" fill="none" /></g>
);

const gardenDoor: CloseUpArt = {
  areas: { 'door-mat': { x: 750, y: 742, w: 500, h: 116 }, 'door-step': { x: 700, y: 480, w: 600, h: 206 } },
  paint({ visible }, id) {
    return (
      <g>
        {/* The garden in the rain, under water as far as the wall. */}
        <path d="M640 -60 H1340 V700 H640Z" fill="#aebfb6" /><path d="M640 60 Q760 0 860 70 Q980 -20 1100 60 Q1240 0 1340 80 V260 H640Z" fill="#6d8a72" /><path d="M640 150 Q740 100 830 160 Q960 90 1060 150 Q1200 110 1340 170 V270 H640Z" fill="#4f7058" />
        <path d="M640 216 H1340 V330 H640Z" fill="#8f9a8c" /><path d="M640 206 H1340 V224 H640Z" fill="#b4bcae" /><path d="M700 224 v106 M860 224 v106 M1030 224 v106 M1190 224 v106 M640 276 H1340" stroke="#73806f" strokeWidth="4" />
        <path d="M640 330 H1340 V500 H640Z" fill="#8fa8a2" /><path d="M640 330 H1340 V350 H640Z" fill="#5f776e" opacity="0.7" /><g fill="none" stroke="#dbe6e0" strokeWidth="4" opacity="0.8">{[[740, 392], [930, 370], [1100, 412], [1250, 380], [840, 440], [1180, 452]].map(([x, y]) => <g key={x}><ellipse cx={x} cy={y} rx="34" ry="8" /><ellipse cx={x} cy={y} rx="15" ry="4" /></g>)}</g>
        <path d="M690 420 q-20 -120 -50 -130 M700 420 q0 -110 10 -150 M712 420 q26 -90 50 -100" stroke="#3f6a48" strokeWidth="11" fill="none" strokeLinecap="round" /><path d="M1250 430 q-40 -70 -80 -70 M1262 430 q-10 -100 -20 -130 M1276 430 q20 -80 50 -100" stroke="#4d7a50" strokeWidth="11" fill="none" strokeLinecap="round" />
        <Rain x={650} y={-40} w={680} h={520} n={60} />
        {/* The step, one smooth sheet of mud. */}
        <path d="M660 490 H1320 L1360 694 H620Z" fill="#6e5a40" /><path d="M660 490 H1320 L1322 500 H658Z" fill="#9c8562" /><path d="M620 694 H1360 V726 H620Z" fill="#8f8a7a" />
        <path d="M740 530 Q900 512 1080 534 M900 600 Q1060 580 1260 606 M700 648 Q820 630 960 652" stroke="#a5906c" strokeWidth="7" fill="none" opacity="0.8" strokeLinecap="round" />
        {visible.has('door-step') && (
          <g>
            {/* Small splayed prints, hop by hop. */}
            <g stroke="#3b2d1c" strokeWidth="5" strokeLinecap="round" fill="none">{[[760, 662, -20], [842, 628, -14], [928, 604, -6], [1010, 572, 0], [1090, 546, 6]].map(([x, y, turn]) => <g key={x} transform={`translate(${x} ${y}) rotate(${turn}) scale(1 0.7)`}><path d="M-22 6 l-14 -12 M-22 6 l-2 -18 M-22 6 l10 -14 M22 6 l14 -12 M22 6 l2 -18 M22 6 l-10 -14" /></g>)}</g>
            <g transform="translate(1186 540)">{FROG}</g>
          </g>
        )}

        {/* The wall, the frame, and the floor indoors. */}
        <clipPath id={`${id}-wall`}><path d="M1340 -60 H1680 V730 H1340Z" /></clipPath><g clipPath={`url(#${id}-wall)`}><TiledWall y={330} to={730} /></g>
        <path d="M-80 -60 H640 V730 H-80Z" fill="#8f9a8b" /><path d="M1300 -60 H1372 V730 H1300Z" fill={GREEN.base} /><path d="M1300 -60 H1312 V730 H1300Z" fill={GREEN.lit} /><path d="M1322 292 h34 v100 h-34Z" fill="#4c4956" /><path d="M1328 306 h20 v72 h-20Z" fill="#15131a" />
        <Boards y={726} fill="#8c8674" line="#5a5548" />
        <path d="M620 726 H1360 L1440 960 H560Z" fill={RAIN.pale} opacity="0.28" />

        {/* The door, standing in, hung on the left, its inner face towards us. */}
        <g transform="translate(660 0) scale(-1 1)">
        <path d="M640 -60 H20 V950 L640 742Z" fill={GREEN.base} /><path d="M20 -60 H-6 V958 L20 950Z" fill={GREEN.dark} />
        <path d="M640 -60 H612 V752 L640 742Z" fill={GREEN.dark} /><path d="M600 40 V320 L250 344 V10Z M600 410 V680 L250 790 V430Z" fill="#3e6750" stroke={GREEN.dark} strokeWidth="8" /><path d="M592 52 V312 M592 420 V676" stroke={GREEN.lit} strokeWidth="6" /><path d="M258 338 L598 314 M258 784 L598 674" stroke={GREEN.lit} strokeWidth="5" />
        <path d="M640 130 h-70 v36 h70Z M640 560 h-70 v36 h70Z" fill="#4c4956" />
        <Grain x={40} y={0} w={560} h={720} n={14} seed={6} stroke={GREEN.dark} o={0.5} />
        {/* The bolt, drawn back and sound. */}
        <path d="M44 184 L236 182 V262 L44 268Z" fill="#4c4956" /><path d="M96 208 L300 206 V236 L96 240Z" fill="#9a96a8" /><path d="M96 210 L300 208 V216 L96 219Z" fill="#d6d3de" /><path d="M64 194 h26 v66 h-26Z M184 192 h26 v64 h-26Z" fill="#6c6878" /><path d="M250 222 v34" stroke="#77738a" strokeWidth="16" strokeLinecap="round" />
        {/* The lock, and the wood beside it. */}
        <path d="M54 420 H220 V600 H54Z" fill={IRON.base} /><path d="M54 420 H220 V432 H54Z" fill={IRON.lit} /><circle cx="160" cy="478" r="38" fill={IRON.dark} /><Knob x={160} y={478} r={30} /><circle cx="160" cy="556" r="11" fill="#08080c" /><path d="M155 558 h10 l5 26 h-20Z" fill="#08080c" /><g fill={IRON.lit}><circle cx="70" cy="438" r="6" /><circle cx="204" cy="438" r="6" /><circle cx="70" cy="584" r="6" /><circle cx="204" cy="584" r="6" /></g>
        <path d="M20 350 L70 366 L50 400 L46 440 L52 500 L44 560 L54 610 L40 650 L64 690 L20 706Z" fill={BARE} /><path d="M20 390 L46 400 M20 450 L40 462 L30 520 M20 560 L42 572 M20 620 L36 640 M56 372 L34 430" stroke="#9c7440" strokeWidth="5" fill="none" />
        </g>
        {/* Where something flat went in beside the lock. */}
        <Slot at="translate(566 330) rotate(82) scale(1.5)" /><Slot at="translate(434 450) rotate(74) scale(1.5)" /><Slot at="translate(432 550) rotate(96) scale(1.5)" /><Slot at="translate(574 690) rotate(88) scale(1.5)" />
        {/* Splinters and flakes, indoors. */}
        <g>{range(16).map((i) => { const x = i % 4 ? 672 + chance(i + 31) * 44 : 1262 + chance(i + 31) * 90; const y = 756 + ((i * 7) % 16) * 6.6; return <path key={i} d={`M${x} ${y} l${20 + chance(i + 4) * 44} ${chance(i + 9) * 24 - 12} l-10 9Z`} fill={i % 3 ? BARE : GREEN.lit} />; })}</g>
        {visible.has('door-mat') && (
          <g>
            <path d="M790 752 H1210 L1256 852 H748Z" fill={SHADE} opacity="0.35" transform="translate(4 8)" /><path d="M790 748 H1210 L1252 846 H752Z" fill="#c49a58" /><path d="M806 760 H1194 L1226 834 H778Z" fill="none" stroke="#7a5426" strokeWidth="8" />
            <path d={range(24).map((i) => `M${800 + i * 17} 750 l${(i - 12) * 1.7} 94`).join(' ')} stroke="#dcb878" strokeWidth="4" opacity="0.7" /><path d={range(30).map((i) => `M${752 + i * 17.2} 846 v9`).join(' ')} stroke="#a87c40" strokeWidth="6" />
          </g>
        )}
        {/* The constable's chair, just in view, and his tea. */}
        <path d="M1420 500 H1600 V760 M1430 500 V880 M1420 640 H1620" stroke={TEAK.base} strokeWidth="24" fill="none" /><path d="M1404 640 H1640 L1660 690 H1392Z" fill={TEAK.lit} /><path d="M1458 626 q4 28 32 28 q28 0 32 -28Z" fill="#f4f0e4" /><ellipse cx="1490" cy="626" rx="32" ry="8" fill="#a8703c" /><ellipse cx="1490" cy="658" rx="50" ry="10" fill="#f4f0e4" /><path d="M1520 632 q22 2 8 18" stroke="#f4f0e4" strokeWidth="6" fill="none" />
        <Glow id={id} light={RAIN.pale} x={0.6} />
      </g>
    );
  },
};

const Hollow = ({ kind }: { kind: number }) => (
  <path d={['M-10 92 Q-14 40 -5 14 Q-20 0 -20 -30 V-78 h9 V-36 h6 V-78 h10 V-36 h6 V-78 h9 V-30 Q20 0 5 14 Q14 40 10 92 Q0 100 -10 92Z', 'M-10 92 Q-13 30 -5 4 Q-26 -14 -24 -46 Q-20 -80 0 -80 Q20 -80 24 -46 Q26 -14 5 4 Q13 30 10 92 Q0 100 -10 92Z', 'M-9 92 Q-12 30 -8 12 Q-16 -40 -10 -70 Q2 -88 12 -62 Q18 -20 8 12 Q12 30 9 92 Q0 98 -9 92Z'][kind]} />
);

const plateCupboard: CloseUpArt = {
  areas: { 'cupboard-shelves': { x: 304, y: 108, w: 992, h: 730 } },
  paint({ visible }, id) {
    return (
      <g>
        <TiledWall y={620} to={960} />
        <path d="M250 20 H1350 V880 H250Z" fill={TEAK.dark} /><path d="M282 56 H1318 V846 H282Z" fill="#1b2a22" /><path d="M250 20 H1350 V52 H250Z" fill={TEAK.lit} />
        {/* Both doors flung back. */}
        <path d="M250 20 L20 -40 V960 L250 880Z M1350 20 L1580 -40 V960 L1350 880Z" fill={TEAK.base} /><path d="M218 74 L56 40 V420 L218 420Z M218 480 L56 490 V880 L218 820Z M1382 74 L1544 40 V420 L1382 420Z M1382 480 L1544 490 V880 L1382 820Z" fill="#7a4d2c" stroke={TEAK.dark} strokeWidth="7" /><path d="M36 430 h34 v64 h-34Z" fill={BRASS} /><path d="M53 446 v22" stroke="#1c130c" strokeWidth="8" /><Knob x={1548} y={462} r={16} />
        {range(3).map((row) => {
          const y = 80 + row * 256;
          return (
            <g key={row}>
              <path d={`M300 ${y} H1300 V${y + 224} H300Z`} fill="#2f6b4c" /><path d={`M300 ${y} H1300 V${y + 26} H300Z`} fill={SHADE} opacity="0.4" /><path d={`M290 ${y + 224} H1310 v26 H290Z`} fill={TEAK.lit} /><path d={`M290 ${y + 246} H1310 v8 H290Z`} fill={TEAK.dark} />
              <g>{range(12).map((i) => {
                const dust = Math.min(0.85, 0.08 + ((i * 5 + row * 7) % 11) / 13);
                const kind = [0, 1, 2][row]!;
                return (
                  <g key={i} transform={`translate(${348 + i * 82} ${y + 124})`}>
                    <g fill="#173a29"><Hollow kind={kind} /></g><g transform="translate(3 4)" stroke="#4f9470" strokeWidth="3" fill="none" opacity="0.7"><Hollow kind={kind} /></g>
                    {visible.has('cupboard-shelves') && <g fill="#c4c4b4" opacity={dust}><Hollow kind={kind} />{dust > 0.5 && <path d="M-18 88 q18 -12 36 0 q-10 14 -36 0Z M-14 -60 q12 -10 26 0 q-10 9 -26 0Z" fill="#e6e4d6" />}</g>}
                  </g>
                );
              })}</g>
            </g>
          );
        })}
        <path d="M1110 836 q40 -40 90 -16 q40 -10 40 24 H1100Z" fill="#d8c98c" /><path d="M1130 830 q30 -16 80 0" stroke="#a89a5c" strokeWidth="5" fill="none" /><path d="M390 842 v-46 h70 v46Z" fill="#8f3f34" /><ellipse cx="425" cy="796" rx="35" ry="8" fill="#d6d9da" />
        <Glow id={id} light={RAIN.pale} />
      </g>
    );
  },
};

/** Part of something printed very large, cut off by the folds. */
const PRINT = 'M-52 -80 L-6 -80 L-22 -8 L18 4 L8 90 H-40 L-32 30 L-70 20Z';

const skirting: CloseUpArt = {
  areas: { 'skirting-loose': { x: 620, y: 410, w: 600, h: 420 }, 'skirting-gap': { x: 770, y: 440, w: 300, h: 170 } },
  paint({ visible, examined }, id) {
    const off = visible.has('skirting-loose') && examined.has('skirting-loose');
    const board = (x: number, w: number) => (
      <g>
        <path d={`M${x} 430 h${w} v190 h${-w}Z`} fill="#c9c2ab" /><path d={`M${x} 430 h${w} v14 h${-w}Z`} fill="#e6e0cc" /><path d={`M${x} 462 h${w}`} stroke="#9d9680" strokeWidth="6" /><path d={`M${x} 604 h${w} v16 h${-w}Z`} fill="#8b8470" />
      </g>
    );
    const flakes = <path d="M700 520 l24 10 l-6 26 l-20 -8Z M1080 580 l30 -6 l6 22 l-30 4Z M930 474 l18 4 l-4 14 l-16 -2Z" fill="#7f7a68" />;
    return (
      <g>
        <TiledWall y={208} to={430} /><path d="M1010 -60 q-30 80 10 130 q30 50 0 90" stroke="#87937f" strokeWidth="5" fill="none" />
        <Boards y={620} fill="#8c8c7a" line="#55594d" />
        {board(-80, 760)}{board(1160, 520)}
        <path d="M680 430 V620 M1160 430 V620" stroke="#6b6552" strokeWidth="6" />
        {/* The fresh scrape. */}
        <path d="M1150 660 Q1130 770 960 838 M1166 664 Q1150 790 990 850 M1130 660 Q1106 740 1010 790" stroke="#e3e0d0" strokeWidth="8" fill="none" strokeLinecap="round" opacity="0.9" />
        {off ? (
          <g>
            <path d="M684 430 H1156 V620 H684Z" fill="#120d0b" /><path d="M684 430 H1156 V446 H684Z" fill="#5a3f2a" /><path d="M700 446 v150 M1136 446 v150" stroke="#3a281c" strokeWidth="18" /><path d="M684 596 H1156 V620 H684Z" fill="#8d8676" /><path d="M700 596 q80 -12 160 0 q100 -10 280 0" stroke="#b5ae9c" strokeWidth="7" fill="none" /><path d="M800 602 L830 620 M1020 602 L1000 620 M850 600 q40 10 130 4" stroke="#4c463c" strokeWidth="6" fill="none" />
            <path d="M1100 470 q-30 20 -60 10 M1130 500 q-40 0 -70 -26 M1104 446 q0 40 -24 60" stroke="#8d8d88" strokeWidth="2.5" fill="none" opacity="0.6" />
            {visible.has('skirting-gap') && (
              <g>
                <ellipse cx="920" cy="602" rx="140" ry="12" fill="#000" opacity="0.6" />
                <path d="M796 478 L1010 462 L1046 500 L1040 594 L812 604 L786 566Z" fill={LEAF.paper} /><path d="M796 478 L1010 462 L1014 490 L798 506Z" fill={LEAF.red} />
                <clipPath id={`${id}-leaf`}><path d="M798 506 L1014 490 L1020 594 L812 604 L786 566Z" /></clipPath>
                <g clipPath={`url(#${id}-leaf)`}><path d={PRINT} transform="translate(950 548) rotate(-4) scale(1.35)" fill={LEAF.ink} /></g>
                <path d="M1010 462 L1046 500 L1040 594 L1014 596Z" fill="#cfc9b8" /><path d="M796 478 L890 540 L1012 470 M890 540 L812 604 M890 540 L1020 594" stroke="#a9a392" strokeWidth="2.5" fill="none" />
                {/* A corner torn away, and a glint where the folds do not meet. */}
                <path d="M796 478 l34 -4 l-8 14 l-14 4 l-14 16Z" fill="#120d0b" /><path d="M806 494 q14 -12 22 -2" stroke={BRASS_LIT} strokeWidth="7" fill="none" strokeLinecap="round" />
              </g>
            )}
            {/* The board, laid on the floor. */}
            <path d="M640 720 H1180 L1210 818 H620Z" fill={SHADE} opacity="0.4" transform="translate(4 10)" /><path d="M640 710 H1180 L1204 804 H624Z" fill="#c9c2ab" /><path d="M640 710 H1180 L1183 722 H638Z" fill="#e6e0cc" /><path d="M632 746 H1190" stroke="#9d9680" strokeWidth="6" /><path d="M624 804 H1204 V816 H624Z" fill="#8b8470" /><g transform="translate(-20 238) scale(1 0.92)">{flakes}</g>
            <g stroke="#6c4a34" strokeWidth="7" strokeLinecap="round"><path d="M680 716 l-6 -18 M1140 716 l8 -18 M910 712 l2 -16" /></g>
          </g>
        ) : (
          <g>
            <path d="M684 430 H1156 V620 H684Z" fill="#120d0b" />
            {visible.has('skirting-loose') && <path d="M690 634 L1166 658 L1180 632 H690Z" fill={SHADE} opacity="0.5" />}
            <g transform={visible.has('skirting-loose') ? 'matrix(1.02 0.03 0 1.03 -10 -28)' : undefined}>{board(684, 472)}{flakes}<g fill="#6c4a34"><circle cx="706" cy="520" r="6" /><circle cx="1134" cy="520" r="6" /><circle cx="920" cy="500" r="6" /></g></g>
            {visible.has('skirting-loose') && <path d="M1166 470 V646" stroke="#120d0b" strokeWidth="13" />}
          </g>
        )}
        {/* The end of the bed, and the good shoes under it. */}
        <Shoe x={190} y={672} s={1.15} /><Shoe x={330} y={716} s={1.2} /><ellipse cx="330" cy="736" rx="190" ry="20" fill="#9fb4ae" opacity="0.4" />
        <path d="M-80 250 H520 V350 H-80Z" fill="#b9b39c" /><path d="M-80 250 H520 V276 H-80Z" fill="#8a4a4c" /><path d="M-80 276 H520 V350 H-80Z" fill="#7a3f42" /><path d="M400 250 V350" stroke="#b98a66" strokeWidth="12" /><path d="M-80 350 H520 V372 H-80Z" fill={IRON.base} /><path d="M510 40 V780" stroke={IRON.base} strokeWidth="26" /><path d="M503 40 V776" stroke={IRON.lit} strokeWidth="6" /><circle cx="510" cy="28" r="24" fill={BRASS} /><circle cx="502" cy="20" r="8" fill={BRASS_LIT} /><path d="M-80 70 H510 M-80 180 H510 M120 70 V250 M320 70 V250" stroke={IRON.base} strokeWidth="14" />
        <path d="M1400 640 h90 l-8 90 h-74Z" fill="#8d979c" /><ellipse cx="1445" cy="640" rx="45" ry="11" fill="#c3cace" /><path d="M1404 646 q41 -80 82 0" stroke="#59636a" strokeWidth="6" fill="none" />
        <Glow id={id} light={RAIN.pale} x={0.55} y={0.5} />
      </g>
    );
  },
};

const biscuitTin: CloseUpArt = {
  areas: { 'tin-cards': { x: 452, y: 326, w: 690, h: 300 }, 'tin-papers': { x: 760, y: 360, w: 350, h: 250 } },
  paint({ visible, examined }, id) {
    const aside = examined.has('tin-cards');
    const frame = (fill: string, edge: string) => <><path d="M-70 -100 H70 V100 H-70Z" fill="#fbf6e6" stroke="#c9bf9f" strokeWidth="3" /><path d="M-60 -90 H60 V90 H-60Z" fill={fill} stroke={edge} strokeWidth="5" /></>;
    const saint = (
      <g>{frame('#d9b45c', '#8a5a1e')}<circle cy="-36" r="38" fill="#f6e08a" stroke="#b07f24" strokeWidth="3" /><path d="M-46 88 Q-46 10 0 4 Q46 10 46 88Z" fill="#26222a" /><path d="M-16 8 L0 60 L16 8Z" fill="#f4f0e4" /><ellipse cy="-34" rx="20" ry="25" fill="#c89268" /><path d="M-21 -36 Q-20 -64 0 -62 Q20 -64 21 -36 Q12 -50 0 -50 Q-12 -50 -21 -36Z M-19 -26 Q-16 6 0 8 Q16 6 19 -26 Q10 -12 0 -14 Q-10 -12 -19 -26Z" fill="#3a2418" /><path d="M-9 -36 h5 M5 -36 h5" stroke="#2a1a14" strokeWidth="4" /><path d="M28 6 V60 M16 22 H40" stroke="#8a5a1e" strokeWidth="6" /></g>
    );
    const lady = (
      <g>{frame('#cfe0e6', '#c79a45')}<circle cy="-38" r="40" fill="#f9edb0" stroke="#d8b04a" strokeWidth="3" /><path d="M-50 88 Q-44 0 -26 -38 Q-20 -70 0 -70 Q20 -70 26 -38 Q44 0 50 88Z" fill="#3f6fa0" /><path d="M-24 88 Q-20 20 0 0 Q20 20 24 88Z" fill="#f4f0e4" /><ellipse cy="-36" rx="17" ry="22" fill="#d9a880" /><path d="M-8 -36 h5 M4 -36 h5" stroke="#3a2418" strokeWidth="3" /><path d="M-5 -24 q5 3 10 0" stroke="#a8504a" strokeWidth="3" fill="none" /><path d="M-10 34 Q0 14 10 34 L0 48Z" fill="#d9a880" /></g>
    );
    const horse = (
      <g transform="rotate(90) scale(0.86)"><path d="M-78 -104 H78 V104 H-78Z" fill="#fbf6e6" stroke="#c9bf9f" strokeWidth="3" /><g transform="rotate(-90)"><path d="M-94 -68 H94 V68 H-94Z" fill="#a9cbd2" /><path d="M-94 24 H94 V68 H-94Z" fill="#6f9a4c" /><path d="M-94 14 H94" stroke="#f4f0e4" strokeWidth="6" /><path d="M-56 -10 Q-20 -26 26 -14 L48 -48 L58 -56 L62 -46 L82 -30 L76 -22 L56 -26 L44 14 Q0 24 -40 14 Q-60 14 -56 -10Z" fill="#7a4020" /><path d="M-44 8 L-70 48 M-34 12 L-40 54 M30 12 L62 40 M38 8 L30 50" stroke="#7a4020" strokeWidth="9" fill="none" strokeLinecap="round" /><path d="M-56 -8 Q-84 -14 -86 14" stroke="#2a1a14" strokeWidth="8" fill="none" /><path d="M-14 -18 Q-12 -46 14 -50 L26 -40 L6 -18Z" fill="#c8483c" /><circle cx="18" cy="-54" r="9" fill="#e6b84a" /></g></g>
    );
    return (
      <g>
        <Fill fill="#a9b3a2" /><path d="M200 -60 q40 100 -10 190" stroke="#87937f" strokeWidth="5" fill="none" />
        <Fill y={560} fill={TEAK.lit} /><Grain x={-80} y={580} w={1760} h={240} n={14} seed={4} /><Fill y={850} fill={TEAK.base} /><Fill y={846} to={862} fill={TEAK.dark} />
        {/* The lid, leaning on the wall. */}
        <g transform="translate(1290 352) rotate(8)"><path d="M-180 -210 H190 V220 H-180Z" fill={SHADE} opacity="0.3" /><rect x="-190" y="-220" width="370" height="430" rx="26" fill="#9c2f2a" /><rect x="-172" y="-202" width="334" height="394" rx="18" fill="none" stroke={BRASS_LIT} strokeWidth="6" /><ellipse cx="-5" cy="-10" rx="118" ry="150" fill={BRASS_LIT} /><ellipse cx="-5" cy="-10" rx="106" ry="138" fill="#33506a" />
          <path d="M-84 82 Q-70 30 -10 28 Q56 32 74 82 Q40 126 -5 128 Q-52 126 -84 82Z" fill="#26304a" /><path d="M-60 46 l20 30 M50 46 l-20 30" stroke={BRASS_LIT} strokeWidth="13" strokeDasharray="5 4" /><path d="M-26 20 h42 v26 h-42Z" fill="#d9a880" /><ellipse cx="-5" cy="-24" rx="40" ry="50" fill="#dcae88" /><path d="M-46 -30 Q-48 -80 -5 -80 Q38 -80 36 -30 Q30 -56 -5 -60 Q-40 -56 -46 -30Z M-40 -6 Q-38 40 -5 44 Q28 40 30 -6 Q18 8 -5 0 Q-28 8 -40 -6Z" fill="#8a6a4c" /><path d="M-44 -70 L-52 -112 L-26 -92 L-5 -122 L16 -92 L42 -112 L34 -70Z" fill={BRASS} /><path d="M-44 -74 H34" stroke={BRASS_LIT} strokeWidth="9" /><path d="M-26 -28 h12 M4 -28 h12" stroke="#33241c" strokeWidth="6" /><path d="M-5 -26 v18" stroke="#b07f5c" strokeWidth="5" /></g>
        {/* The tin. */}
        <ellipse cx="820" cy="812" rx="420" ry="40" fill={SHADE} opacity="0.4" /><path d="M510 330 H1110 L1160 610 H460Z" fill="#7a211e" /><path d="M528 344 H1092 L1136 604 H484Z" fill="#3b3a38" /><path d="M528 344 H1092 L1098 380 H522Z" fill={SHADE} opacity="0.6" />
        <clipPath id={`${id}-tin`}><path d="M400 200 H1220 V606 H400Z" /></clipPath>
        <g clipPath={`url(#${id}-tin)`}>
          {visible.has('tin-papers') && (
            <g transform="translate(934 484)">
              {range(6).map((i) => <path key={i} d={`M${-130 + i * 3} ${-86 + (5 - i) * 6} h${236 - i * 3} l12 160 h-256Z`} fill={i % 2 ? '#efe2c4' : '#e2d2ae'} stroke="#b8a67e" strokeWidth="2" transform={`rotate(${(i % 3) - 1})`} />)}
              <path d="M-96 -66 h110" stroke="#4c6a8a" strokeWidth="10" /><path d="M-100 -40 H92 M-102 -8 H94 M-104 24 H96 M40 -52 L44 60" stroke="#b9a274" strokeWidth="3" /><Scrawl x={-96} y={-14} w={126} rows={3} gap={32} size={17} seed={4} weight={3} /><Scrawl x={52} y={-14} w={40} rows={3} gap={32} size={15} seed={8} weight={3} />
              <path d="M66 36 q16 -12 30 4 q-4 20 -22 18 q-14 -6 -8 -22Z" fill="none" stroke="#7a4a8c" strokeWidth="4" /><path d="M-116 -78 l44 14" stroke={STEEL.lit} strokeWidth="6" strokeLinecap="round" /><circle cx="-118" cy="-79" r="8" fill={STEEL.base} />
            </g>
          )}
          {visible.has('tin-cards') && (aside
            ? <g><g transform="translate(556 480) rotate(-14) scale(1.05)">{saint}</g><g transform="translate(634 486) rotate(2) scale(1.05)">{lady}</g><g transform="translate(676 550) rotate(-6) scale(0.92)">{horse}</g></g>
            : <g><g transform="translate(630 474) rotate(-9) scale(1.2)">{saint}</g><g transform="translate(818 472) rotate(3) scale(1.2)">{lady}</g><g transform="translate(990 496) rotate(-7) scale(1.22)">{horse}</g></g>)}
        </g>
        <path d="M460 604 H1160 V800 H460Z" fill="#9c2f2a" /><path d="M460 604 H1160 V620 H460Z" fill="#cc5a4e" /><path d="M480 640 H1140 V782 H480Z" fill="none" stroke={BRASS_LIT} strokeWidth="6" /><path d="M700 712 q50 -50 100 0 q50 50 100 0 M560 712 a34 34 0 1 0 1 0 M1060 712 a34 34 0 1 0 1 0" stroke={BRASS_LIT} strokeWidth="9" fill="none" /><path d="M1090 620 H1160 V800 H1090Z" fill={SHADE} opacity="0.25" />
        {/* A shaving mug and a candle end. */}
        <path d="M170 560 h130 v150 q-65 24 -130 0Z" fill="#f0ece0" /><ellipse cx="235" cy="560" rx="65" ry="17" fill="#cfcabb" /><path d="M172 600 q63 22 126 0" stroke="#4f6f8f" strokeWidth="9" fill="none" /><path d="M170 590 q-56 10 -44 60 q12 30 46 24" stroke="#f0ece0" strokeWidth="17" fill="none" /><path d="M250 560 l40 -150" stroke={TEAK.dark} strokeWidth="14" /><path d="M274 440 l34 -90 l24 8 l-26 90Z" fill="#d8cfae" />
        <Glow id={id} light={RAIN.pale} />
      </g>
    );
  },
};

export const hallCloseups = { bundle, 'tool-bag': toolBag, 'garden-door': gardenDoor, 'plate-cupboard': plateCupboard, skirting, 'biscuit-tin': biscuitTin };
