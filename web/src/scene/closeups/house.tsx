// Close-ups in the kitchen and the courtyard.
import type { CloseUpArt } from '../art.ts';
import { BRASS, BRASS_LIT, WOOD, WOOD_DARK, WOOD_LIT, range } from '../bits.tsx';
import { Fill, Garland, Glow, Marigold, PAPER, Peg, Petals, SHADE, Scrawl, Sheet, Tin, Verandah, chance } from './parts.tsx';

const kusumDoor: CloseUpArt = {
  areas: { 'kusum-shelf': { x: 210, y: 150, w: 580, h: 270 }, 'kusum-gap': { x: 964, y: 120, w: 176, h: 640 } },
  paint({ visible }, id) {
    return (
      <g>
        <Fill fill="#d3a67a" /><Fill y={560} fill="#a87450" /><Fill y={780} fill="#8f5c42" /><path d="M-80 780 H1680 M-80 862 H1680" stroke="#5e3a2a" strokeWidth="6" />
        <path d="M850 40 q-20 90 14 150 q20 60 -10 120" stroke={SHADE} opacity="0.2" strokeWidth="5" fill="none" />
        {/* A calendar, and a sari on a nail. */}
        <Sheet x={56} y={70} w={116} h={210}><path d="M10 10 h96 v96 h-96Z" fill="#e0803a" /><circle cx="58" cy="58" r="28" fill="#f2bb2c" /><path d={range(5).map((i) => `M12 ${126 + i * 16} h92`).join(' ')} stroke="#a83a32" strokeWidth="7" strokeDasharray="7 7" /></Sheet>

        <path d="M196 420 H804 V446 H196Z" fill={WOOD_LIT} /><path d="M196 440 H804 V454 H196Z" fill={WOOD_DARK} /><path d="M250 454 v70 l56 -70Z M750 454 v70 l-56 -70Z" fill={WOOD} />
        {visible.has('kusum-shelf') && (
          <g>
            {/* Two school photographs in one frame. */}
            <path d="M362 186 H650 V424 H362Z" fill={SHADE} opacity="0.3" /><path d="M352 178 H640 V420 H352Z" fill="#7a3f24" /><path d="M364 190 H628 V408 H364Z" fill={PAPER} />
            {[380, 504].map((x, i) => (
              <g key={x}>
                <path d={`M${x} 206 h108 v186 h-108Z`} fill={i ? '#b8c9c6' : '#d9c7a4'} />
                <path d={`M${x + 8} 392 q2 -66 46 -68 q44 2 46 68Z`} fill="#f7f4ec" /><path d={`M${x + 42} 322 h24 v18 l-12 10 l-12 -10Z`} fill="#b07a56" />
                {i === 0 && <path d={`M${x + 22} 268 q-14 60 -4 84 q12 6 14 -8 L${x + 32} 280Z M${x + 86} 268 q14 60 4 84 q-12 6 -14 -8 L${x + 76} 280Z`} fill="#221818" />}
                <ellipse cx={x + 54} cy="284" rx="30" ry="36" fill="#c08a66" />
                <path d={i ? `M${x + 23} 280 q-4 -44 32 -44 q36 0 30 44 q-6 -20 -20 -24 q-24 10 -42 24Z` : `M${x + 22} 284 q-4 -50 32 -50 q36 0 32 50 q-6 -28 -32 -34 q-26 6 -32 34Z`} fill="#221818" />
                <circle cx={x + 43} cy="284" r="4" fill="#221818" /><circle cx={x + 66} cy="284" r="4" fill="#221818" />
                {i ? <g><path d={`M${x + 40} 300 q14 18 29 0Z`} fill="#fff" stroke="#6d3c2c" strokeWidth="2.5" /><path d={`M${x + 56} 301 h7 v7 h-7Z`} fill="#4a1f20" /><path d={`M${x + 48} 340 l6 44 l8 -44Z`} fill="#2f4a5e" /></g> : (
                  <g><path d={`M${x + 43} 302 q11 8 22 0`} stroke="#6d3c2c" strokeWidth="3" fill="none" /><path d={`M${x + 34} 344 h40 q0 26 -14 30 v10 h10 v8 h-32 v-8 h10 v-10 q-14 -4 -14 -30Z M${x + 34} 350 h-10 q0 16 14 18 M${x + 74} 350 h10 q0 16 -14 18`} fill={BRASS_LIT} stroke="#9a6a1c" strokeWidth="3" /></g>
                )}
              </g>
            ))}
            {/* Ganpati on one side. */}
            <g transform="translate(278 420)">
              <path d="M-56 0 H56 V-14 H-56Z" fill="#8a5a1e" /><path d="M-52 -14 Q-54 -48 -26 -54 Q-40 -76 -30 -94 H30 Q40 -76 26 -54 Q54 -48 52 -14Z" fill={BRASS} /><ellipse cy="-58" rx="30" ry="34" fill={BRASS_LIT} />
              <path d="M-26 -140 Q-62 -146 -56 -108 Q-44 -92 -24 -104Z M26 -140 Q62 -146 56 -108 Q44 -92 24 -104Z" fill={BRASS} stroke="#8a5a1e" strokeWidth="3" /><path d="M-30 -112 Q-32 -150 0 -152 Q32 -150 30 -112 Q22 -90 10 -92 Q8 -66 -8 -58 Q-28 -56 -24 -72 Q-14 -66 -10 -76 Q-8 -86 -10 -92 Q-26 -92 -30 -112Z" fill={BRASS} stroke="#8a5a1e" strokeWidth="3" />
              <path d="M-24 -148 L-14 -176 L0 -194 L14 -176 L24 -148Z" fill="#c8483c" stroke={BRASS_LIT} strokeWidth="5" /><circle cx="-13" cy="-120" r="4" fill="#2a1a10" /><circle cx="13" cy="-120" r="4" fill="#2a1a10" /><path d="M-6 -140 h12 M-5 -133 h10" stroke="#a83a32" strokeWidth="4" />
              {range(7).map((i) => <Marigold key={i} x={-30 + i * 10} y={-88 + Math.sin((i / 6) * Math.PI) * 44} r={7} tone={i} />)}
            </g>
            {/* Vithoba on his brick, hands on hips, on the other. */}
            <g transform="translate(716 420)">
              <path d="M-46 0 H46 V-20 H-46Z" fill="#a85a3c" /><path d="M-20 -20 L-24 -84 H24 L20 -20Z" fill="#e2a622" /><path d="M-22 -84 L-26 -128 H26 L22 -84Z" fill="#262230" /><path d="M-26 -126 L-54 -98 L-22 -84 M26 -126 L54 -98 L22 -84" stroke="#262230" strokeWidth="12" fill="none" strokeLinejoin="round" />
              <circle cy="-148" r="21" fill="#262230" /><path d="M-19 -160 L-14 -192 Q0 -210 14 -192 L19 -160Z" fill={BRASS} /><path d="M-6 -152 v8 M6 -152 v8" stroke="#fff" strokeWidth="4" /><path d="M0 -164 v12" stroke="#e8d9a8" strokeWidth="4" /><path d="M-28 -146 h8 M20 -146 h8" stroke={BRASS_LIT} strokeWidth="8" />
              {range(7).map((i) => <Marigold key={i} x={-21 + i * 7} y={-124 + Math.sin((i / 6) * Math.PI) * 50} r={6} tone={i} />)}
            </g>
          </g>
        )}
        {/* The cot below. */}
        <path d="M30 640 h26 v240 h-26Z M786 640 h26 v240 h-26Z" fill={WOOD} /><path d="M30 716 H812 V756 H30Z" fill={WOOD_LIT} /><path d="M50 660 Q420 630 794 660 V720 H50Z" fill="#d8c8a8" /><path d="M330 646 H796 V740 H330Z" fill="#3f6a78" /><path d="M330 668 H796 M330 716 H796" stroke="#e2a622" strokeWidth="9" /><path d="M470 650 v88 M620 650 v88" stroke="#2c4c58" strokeWidth="5" />
        <path d="M70 662 Q76 606 180 606 Q300 606 304 660 Q190 684 70 662Z" fill="#f4ead6" /><path d="M96 650 q80 14 180 0" stroke="#c7b892" strokeWidth="5" fill="none" />

        {/* The door: what the gap shows, then the leaf itself. */}
        <path d="M930 60 H1450 V800 H930Z" fill={WOOD_DARK} /><path d="M956 90 H1424 V780 H956Z" fill="#17101a" />
        {visible.has('kusum-gap') && (
          <g>
            <path d="M956 90 H1150 V780 H956Z" fill="#4a3038" /><path d="M956 610 H1150 V780 H956Z" fill="#6d5044" />
            <circle cx="1040" cy="236" r="150" fill="#ffc766" opacity="0.14" /><circle cx="1040" cy="236" r="80" fill="#ffc766" opacity="0.26" /><path d="M1040 90 V206" stroke="#1c1822" strokeWidth="5" /><path d="M1030 204 h20 v16 h-20Z" fill={BRASS} /><circle cx="1040" cy="236" r="19" fill="#ffe6a0" />
            {range(6).map((i) => <g key={i}><path d={`M${990 + i * 17} ${640 - i * 48} H1150 v48 H${990 + i * 17}Z`} fill={['#a86e46', '#9c6540', '#8c5a3a', '#7a4e34', '#68422e', '#563628'][i]} /><path d={`M${986 + i * 17} ${640 - i * 48} H1150`} stroke="#e8b070" strokeWidth="7" opacity={1 - i * 0.13} /></g>)}
            <path d="M976 690 V500 M976 520 L1090 206" stroke={WOOD_LIT} strokeWidth="15" strokeLinecap="round" /><circle cx="976" cy="492" r="14" fill={WOOD_LIT} /><path d="M1008 600 V436 M1044 520 V340 M1080 420 V240" stroke={WOOD} strokeWidth="8" />
            <path d="M980 690 H1150 V780 H956Z" fill="#ffc766" opacity="0.16" />
          </g>
        )}
        <path d="M1136 82 L1424 90 V780 L1136 796Z" fill="#7d4c2e" /><path d="M1136 82 h16 V796 h-16Z" fill="#b87a48" /><path d="M1186 130 L1386 132 V400 L1186 400Z M1186 450 L1386 448 V734 L1186 744Z" fill="none" stroke={WOOD_DARK} strokeWidth="9" /><path d="M1198 142 L1374 144 V388 H1198Z" fill={WOOD} opacity="0.5" />
        <path d="M1160 414 h44 v28 h-44Z" fill={BRASS} /><circle cx="1182" cy="428" r="17" fill={BRASS_LIT} /><path d="M930 60 H1450 V92 H930Z" fill={WOOD_LIT} />
        <Garland n={19} r={15} along={(t) => [936 + t * 508, 86 + Math.sin(t * Math.PI) * 26]} />
        <path d="M1500 230 q30 -20 60 0 q-10 220 24 420 q-50 26 -104 0 q36 -200 20 -420Z" fill="#7a3a5c" /><path d="M1516 240 q8 200 -12 400 M1544 240 q0 200 24 400" stroke="#4e2440" strokeWidth="6" fill="none" /><path d="M1484 626 q50 24 98 0" stroke={BRASS_LIT} strokeWidth="12" fill="none" /><circle cx="1530" cy="222" r="9" fill="#4c4956" />
        <Glow id={id} x={0.4} y={0.35} />
      </g>
    );
  },
};

const stove: CloseUpArt = {
  areas: { 'stove-tin': { x: 926, y: 116, w: 176, h: 196 } },
  paint({ visible }, id) {
    return (
      <g>
        <Fill fill="#dcb285" /><Fill y={430} to={640} fill="#9fb0a4" /><path d={`M-80 430 H1680 M-80 535 H1680 ${range(17).map((i) => `M${i * 105 - 70} 430 V640`).join(' ')}`} stroke="#6d8078" strokeWidth="5" fill="none" />
        <ellipse cx="560" cy="330" rx="400" ry="270" fill="#1a1018" opacity="0.07" />
        {/* The high shelf. */}
        <path d="M330 304 H1390 V330 H330Z" fill={WOOD_LIT} /><path d="M330 326 H1390 V340 H330Z" fill={WOOD_DARK} /><path d="M400 340 v60 l50 -60Z M1320 340 v60 l-50 -60Z" fill={WOOD} />
        <Tin x={370} y={304} w={104} h={120} /><Tin x={500} y={304} w={130} h={152} /><Tin x={656} y={304} w={104} h={112} />
        <path d="M800 304 q-26 -8 -22 -48 q4 -34 40 -38 l-4 -22 h50 l-4 22 q36 4 40 38 q4 40 -22 48Z" fill={BRASS} /><path d="M794 284 q-8 -30 14 -46" stroke={BRASS_LIT} strokeWidth="8" fill="none" strokeLinecap="round" />
        {visible.has('stove-tin') && <Tin x={940} y={304} w={148} h={164} label="#b0342a" seed={12} />}
        {[[1130, '#c8483c'], [1206, '#e2a622'], [1282, '#6d4a2c']].map(([x, spice]) => <g key={x}><path d={`M${x} 304 v-84 h60 v84Z`} fill="#dfeaea" opacity="0.75" /><path d={`M${Number(x) + 4} 300 v-52 h52 v52Z`} fill={String(spice)} /><path d={`M${Number(x) - 4} 220 v-18 h68 v18Z`} fill="#6c6878" /><path d={`M${Number(x) + 10} 230 v60`} stroke="#fff" strokeWidth="6" opacity="0.6" /></g>)}
        {/* Ladles on their rail. */}
        <path d="M900 396 H1290" stroke={WOOD_DARK} strokeWidth="9" />{range(4).map((i) => <g key={i}><path d={`M${950 + i * 90} 396 v${96 + (i % 2) * 24}`} stroke={i % 2 ? '#aab1b9' : BRASS} strokeWidth="10" /><path d={`M${922 + i * 90} ${490 + (i % 2) * 24} h56 q-4 38 -28 38 q-24 0 -28 -38Z`} fill={i % 2 ? '#c6ccd2' : BRASS} /></g>)}

        {/* Counter, stove, pots. */}
        <Fill y={640} to={790} fill="#c4b3a2" /><Fill y={790} fill="#8d7c70" /><Fill y={786} to={802} fill={SHADE} o={0.35} />
        <path d="M250 660 H1170 L1200 752 H214Z" fill="#dfe3e6" /><path d="M214 752 H1200 V800 H214Z" fill="#8f96a2" /><path d="M282 672 H680" stroke="#fff" strokeWidth="5" />
        {[[430, 690], [700, 690], [960, 690]].map(([x, y]) => <g key={x}><ellipse cx={x} cy={y! + 10} rx="86" ry="22" fill="#aab1b9" /><ellipse cx={x} cy={y! + 4} rx="52" ry="13" fill="#22222e" /><path d={`M${x! - 78} ${y} H${x! + 78} M${x! - 50} ${y! - 12} L${x! + 50} ${y! + 26} M${x! + 50} ${y! - 12} L${x! - 50} ${y! + 26}`} stroke="#33323e" strokeWidth="9" strokeLinecap="round" /></g>)}
        <ellipse cx="826" cy="728" rx="44" ry="11" fill="#22222e" /><path d="M764 726 H890" stroke="#33323e" strokeWidth="8" />
        {[340, 580, 820, 1060].map((x) => <g key={x}><circle cx={x} cy="777" r="17" fill="#22222e" /><path d={`M${x} 764 v14`} stroke="#e8edf2" strokeWidth="5" /></g>)}
        <path d="M296 476 H796 L772 670 Q740 704 546 704 Q352 704 320 670Z" fill="#aab1b9" /><path d="M340 492 L356 660 H410 L400 492Z" fill="#eef2f4" opacity="0.8" /><path d="M730 492 L716 676 Q760 672 772 660 L792 492Z" fill="#6f7682" opacity="0.6" />
        <path d="M300 540 h-44 v50 h50 M792 540 h44 v50 h-50" stroke="#6f7682" strokeWidth="16" fill="none" strokeLinejoin="round" />
        <ellipse cx="546" cy="476" rx="258" ry="62" fill="#e2e7ea" /><ellipse cx="546" cy="480" rx="238" ry="52" fill="#77808c" /><ellipse cx="546" cy="488" rx="228" ry="44" fill="#d5dfe0" />
        <g fill="#f8f0d8" stroke="#cdbf98" strokeWidth="1.5">{range(120).map((i) => { const a = chance(i) * 6.28; const r = Math.sqrt(chance(i + 200)); return <ellipse key={i} cx={546 + Math.cos(a) * r * 212} cy={488 + Math.sin(a) * r * 36} rx="14" ry="6" transform={`rotate(${chance(i + 9) * 60 - 30} ${546 + Math.cos(a) * r * 212} ${488 + Math.sin(a) * r * 36})`} />; })}</g>
        <path d="M1260 740 L1300 640 L1480 640 L1520 740Z" fill="none" /><ellipse cx="1390" cy="716" rx="130" ry="30" fill={SHADE} opacity="0.3" /><ellipse cx="1390" cy="700" rx="130" ry="32" fill={BRASS} /><ellipse cx="1390" cy="694" rx="112" ry="24" fill="#8a5a1e" />
        {range(6).map((i) => <circle key={i} cx={1310 + i * 32} cy={686 - (i % 2) * 14} r="25" fill={i % 2 ? '#b0486a' : '#c9607e'} stroke="#7d2c48" strokeWidth="3" />)}
        <path d="M60 640 H200 V560 Q130 540 60 560Z" fill="#d9c8a0" /><path d="M74 560 q56 -26 112 0" stroke="#a83a32" strokeWidth="8" fill="none" />
        <Glow id={id} />
      </g>
    );
  },
};

/** Bamboo between two heights at x. */
const Pole = ({ x, w = 50, y = -60, to = 960 }: { x: number; w?: number; y?: number; to?: number }) => (
  <g>
    <path d={`M${x} ${y} H${x + w} V${to} H${x}Z`} fill="#b98d45" /><path d={`M${x + w * 0.16} ${y} h${w * 0.2} V${to} h${-w * 0.2}Z`} fill="#e3c078" /><path d={`M${x + w * 0.76} ${y} H${x + w} V${to} h${-w * 0.24}Z`} fill="#83602c" />
    {range(5).map((i) => { const at = 40 + i * 205 + (x % 70); return at < to - 20 && <path key={i} d={`M${x - 4} ${at} h${w + 8} v13 h${-w - 8}Z`} fill="#6e5127" />; })}
  </g>
);

const SAG = (x: number) => 292 + Math.sin(((x - 330) / 700) * Math.PI) * 34;
const PLATE = <ellipse cx="60" cy="62" rx="50" ry="25" fill="#c6ccd2" stroke="#8a919c" strokeWidth="2" />;
/** Shrikhand in a bowl, and puri: a wedding photographer's idea of a long evening. */
const DISHES = [
  <g key="bowl">{PLATE}<path d="M24 44 q2 34 36 34 q34 0 36 -34Z" fill={BRASS} /><ellipse cx="60" cy="44" rx="36" ry="13" fill={BRASS_LIT} /><path d="M30 44 Q40 26 58 30 Q70 16 80 32 Q92 36 90 46 Q60 58 30 44Z" fill="#f6dc8c" /><path d="M44 42 q14 -10 30 -2" stroke="#d9a83c" strokeWidth="3" fill="none" /><path d="M54 32 l5 5 M70 30 l-4 6 M62 42 l6 -3" stroke="#6f8f3a" strokeWidth="4" /></g>,
  <g key="puri">{PLATE}{[[40, 56], [78, 58], [59, 44]].map(([x, y]) => <g key={x}><ellipse cx={x} cy={y} rx="25" ry="15" fill="#e3b058" stroke="#a87428" strokeWidth="2" /><path d={`M${x! - 14} ${y! - 4} q10 -8 22 -4`} stroke="#f8dc9a" strokeWidth="4" fill="none" /></g>)}</g>,
  <g key="close"><path d="M0 -12 H120 V106 H0Z" fill="#c9952e" /><path d="M-2 30 Q30 -2 66 14 Q104 10 122 40 V106 H-2Z" fill="#f6dc8c" /><path d="M16 52 Q50 24 92 42 M30 80 Q60 60 104 74" stroke="#d9a83c" strokeWidth="6" fill="none" /><path d="M46 30 l9 9 M80 34 l-7 10 M64 66 l11 -5 M28 66 l8 6" stroke="#6f8f3a" strokeWidth="7" /></g>,
];

const mandap: CloseUpArt = {
  areas: { 'mandap-prints': { x: 346, y: 266, w: 690, h: 230 }, 'mandap-paper': { x: 1170, y: 330, w: 260, h: 260 } },
  paint({ visible }, id) {
    return (
      <g>
        <Verandah />
        <path d="M-80 -60 H1680 V20 H-80Z" fill={SHADE} opacity="0.2" />
        {/* A ladder and a second pair of poles behind. */}
        <g stroke="#7d5a2c" strokeLinecap="round" fill="none"><path d="M1560 860 L1440 -40 M1680 850 L1530 -40" strokeWidth="22" /><path d="M1548 760 L1660 752 M1530 620 L1636 612 M1512 480 L1612 472 M1492 340 L1590 332 M1474 200 L1566 192 M1456 70 L1546 62" strokeWidth="15" /></g>
        <path d="M640 -60 h26 V700 h-26Z" fill="#8a6a35" /><Pole x={1034} w={44} to={800} />
        <path d="M-80 58 H1680" stroke="#83602c" strokeWidth="46" /><path d="M-80 50 H1680" stroke="#c99f55" strokeWidth="26" />
        {/* Cloth on one side only. */}
        <g className="sway">
          <path d="M-80 30 H330 Q316 120 250 170 Q150 260 170 430 Q184 540 120 660 Q90 800 130 960 H-80Z" fill="#e0621f" /><path d="M-20 60 Q60 300 0 560 Q-20 760 20 960 M120 60 Q130 220 70 420 Q40 560 60 800 M240 60 Q200 160 130 240" stroke="#a8401c" strokeWidth="13" fill="none" opacity="0.7" /><path d="M30 60 Q100 260 40 500 M180 60 Q170 160 110 300" stroke="#f58c42" strokeWidth="13" fill="none" />
          <path d="M-80 26 H334 V76 Q230 128 140 76 Q30 128 -80 76Z" fill="#e3a72f" /><path d="M-80 62 Q30 112 140 62 Q230 112 334 62" stroke="#b4541a" strokeWidth="7" fill="none" />
        </g>
        <Pole x={286} w={58} /><Pole x={1156} w={58} />
        <path d="M278 26 h74 v22 h-74Z M278 58 h74 v20 h-74Z M1148 26 h74 v22 h-74Z M1148 58 h74 v20 h-74Z" fill="#d8caa0" /><path d="M280 24 l70 58 M350 24 l-70 58 M1150 24 l70 58 M1220 24 l-70 58" stroke="#a89464" strokeWidth="9" />
        <Garland n={27} r={18} along={(t) => [352 + t * 798, 88 + Math.sin(t * Math.PI) * 62]} />

        {/* The string from pole to pole, with its prints. */}
        <path d="M282 280 h66 M282 292 h66 M1030 280 h52 M1030 292 h52" stroke="#efe4c8" strokeWidth="7" /><path d="M344 290 Q690 370 1034 288" stroke="#efe4c8" strokeWidth="5" fill="none" />
        {visible.has('mandap-prints') && (
          <g>
            {[[356, -4, 0], [488, 3, 1], [772, -3, 2], [904, 4, 0]].map(([x = 0, turn, dish = 0]) => {
              const y = SAG(x + 59) + 4;
              return (
                <g key={x} className="sway">
                  <g transform={`translate(${x} ${y}) rotate(${turn} 59 0)`}>
                    <path d="M6 9 H126 V169 H6Z" fill={SHADE} opacity="0.3" /><path d="M0 0 H120 V160 H0Z" fill="#fbf8f0" />
                    <g transform="translate(9 14) scale(0.85)"><path d="M0 0 H120 V136 H0Z" fill={dish ? '#7a3040' : '#4e3a34'} /><g transform="translate(0 24)">{DISHES[dish]}</g></g>
                    <path d="M9 14 H111 L9 90Z" fill="#fff" opacity="0.12" />
                  </g>
                  <Peg x={x + 59} y={y + 2} s={1.1} />
                </g>
              );
            })}
            {/* The middle peg holds only a corner. */}
            <path d="M640 334 L738 330 L734 362 L716 354 L708 388 L688 372 L676 402 L664 376 L650 384Z" fill="#fbf8f0" stroke="#c9c2b2" strokeWidth="2" /><path d="M652 344 L726 341 L714 348 L702 372 L686 360 L676 382 L668 364 L656 370Z" fill="#4a2c38" /><path d="M698 346 l-22 26" stroke="#fff" strokeWidth="7" opacity="0.5" />
            <Peg x={690} y={330} s={1.1} />
          </g>
        )}
        {visible.has('mandap-paper') && (
          <g className="sway">
            <path d="M1190 356 Q1270 330 1330 362 Q1380 386 1420 356 Q1402 440 1416 540 Q1370 580 1310 548 Q1250 522 1200 556 Q1214 450 1190 356Z" fill={SHADE} opacity="0.3" transform="translate(8 12)" />
            <path d="M1190 350 Q1270 324 1330 356 Q1380 380 1420 350 Q1402 434 1416 534 Q1370 574 1310 542 Q1250 516 1200 550 Q1214 444 1190 350Z" fill={PAPER} /><path d="M1330 356 Q1380 380 1420 350 Q1402 434 1416 534 Q1370 574 1310 542 Q1336 450 1330 356Z" fill="#dccfae" />
            <g transform="rotate(4 1300 440)"><Scrawl x={1224} y={410} w={164} rows={4} gap={32} size={18} seed={13} weight={4} ink="#2a3a7a" /></g>
            <circle cx="1206" cy="362" r="12" fill="#c8483c" /><circle cx="1202" cy="358" r="4" fill="#f4b0a0" />
          </g>
        )}
        {/* Marigolds waiting in a basket, and a coil of rope. */}
        <path d="M560 780 H900 L856 900 H604Z" fill="#8a6532" /><path d="M570 812 H888 M582 846 H876" stroke="#5f431f" strokeWidth="8" />{range(26).map((i) => <Marigold key={i} x={578 + (i % 13) * 25} y={772 - Math.floor(i / 13) * 26 - (i % 2) * 10} r={22} tone={i} />)}
        <g fill="none" stroke="#c9ad74" strokeWidth="13"><ellipse cx="1330" cy="800" rx="86" ry="26" /><ellipse cx="1330" cy="786" rx="82" ry="24" /><ellipse cx="1330" cy="772" rx="78" ry="22" /></g>
        <Petals at={[[470, 800], [500, 836], [980, 830], [1020, 780]]} />
        <Glow id={id} x={0.45} y={0.35} />
      </g>
    );
  },
};

/** A red plastic hall chair, feet at 0,0, about 520 tall. */
const PlasticChair = ({ top = true }: { top?: boolean }) => (
  <g strokeLinecap="round" strokeLinejoin="round">
    <path d="M-122 -240 L-142 0 M122 -240 L142 0 M-84 -226 L-92 -44 M84 -226 L92 -44" stroke="#7c2426" strokeWidth="26" fill="none" />
    <path d="M-122 -500 Q0 -540 122 -500 L112 -262 H-112Z" fill="#b23a35" />
    <path d="M-78 -470 Q-74 -380 -70 -296 M-26 -482 V-296 M26 -482 V-296 M78 -470 Q74 -380 70 -296" stroke="#7c2426" strokeWidth="24" fill="none" />
    <path d="M-122 -500 Q0 -540 122 -500 L120 -478 Q0 -516 -120 -478Z" fill="#e0695e" />
    <path d="M-118 -420 Q-172 -410 -168 -330 L-150 -244 M118 -420 Q172 -410 168 -330 L150 -244" stroke="#a23230" strokeWidth="22" fill="none" />
    {top && <path d="M-110 -268 H110 L146 -222 H-146Z" fill="#d0524a" />}
    <path d="M-148 -226 H148 L134 -186 H-134Z" fill="#b23a35" /><path d="M-140 -222 H140" stroke="#e8857a" strokeWidth="6" />
  </g>
);

const chairs: CloseUpArt = {
  areas: { 'chairs-slip': { x: 908, y: 226, w: 204, h: 190 } },
  paint({ visible }, id) {
    return (
      <g>
        <Verandah />
        {/* More stacks behind, and one chair on its side. */}
        <g opacity="0.92">{[0, 1, 2, 3].map((i) => <g key={i} transform={`translate(1390 ${800 - i * 44}) scale(0.86)`}><PlasticChair /></g>)}</g>
        <ellipse cx="380" cy="846" rx="350" ry="44" fill={SHADE} opacity="0.35" /><g transform="translate(640 706) rotate(-94) scale(0.98)"><PlasticChair /></g>
        <ellipse cx="1000" cy="896" rx="260" ry="36" fill={SHADE} opacity="0.4" />
        {range(6).map((i) => <g key={i} transform={`translate(1000 ${896 - i * 36})`}><PlasticChair top={i === 5} /></g>)}
        {visible.has('chairs-slip') && (
          <g>
            <Sheet x={926} y={240} w={168} h={158} turn={-7} fill="#f7dfe2"><path d="M12 26 h84" stroke="#a83a4a" strokeWidth="9" /><path d="M12 48 H156 M12 78 H156 M12 108 H156 M12 138 H156 M116 48 V138" stroke="#d59aa4" strokeWidth="3" /><Scrawl x={16} y={72} w={92} rows={3} gap={30} size={16} seed={19} weight={3.5} /><Scrawl x={122} y={72} w={32} rows={1} gap={30} size={14} seed={23} weight={3.5} /></Sheet>
            {/* Two slats in front keep it from blowing away. */}
            <path d="M1026 384 V420 M974 390 V420" stroke="#7c2426" strokeWidth="24" />
          </g>
        )}
        <path d="M740 850 l60 -14 l14 26 l-58 16Z" fill={PAPER} /><path d="M1184 790 h54 l-6 56 h-42Z" fill="#dcd6ca" /><ellipse cx="1211" cy="789" rx="27" ry="8" fill="#a87a50" />
        <Petals at={[[220, 880], [700, 800], [1250, 860], [1286, 836]]} />
        <Glow id={id} x={0.55} y={0.35} />
      </g>
    );
  },
};

export const houseCloseups = { 'kusum-door': kusumDoor, stove, mandap, chairs };
