// The kitchen: stone counter and brass along the back wall.
import type { Place } from '../art.ts';
import { BRASS, BRASS_LIT, Box, Flame, Floor, Room, Shadow, Steam, Strand, SunPatch, Toran, WOOD, WOOD_DARK, WOOD_LIT, range } from '../bits.tsx';
import { mix } from '../light.ts';

/** A rounded water or storage pot standing on x,y. */
function Pot({ x, y, r, fill = BRASS }: { x: number; y: number; r: number; fill?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${r / 30})`}>
      <path d="M-14 -52 Q-34 -40 -30 -20 Q-26 0 0 0 Q26 0 30 -20 Q34 -40 14 -52 L17 -62 H-17Z" fill={fill} />
      <ellipse cy="-62" rx="18" ry="5" fill={BRASS_LIT} />
      <path d="M-20 -38 Q-26 -22 -16 -10" stroke="#fff1c4" strokeWidth="4" fill="none" opacity="0.6" strokeLinecap="round" />
    </g>
  );
}

export const kitchen: Place = {
  props: {
    'kusum-door': { x: 130, y: 250, w: 200, h: 372 },
    stove: { x: 400, y: 398, w: 210, h: 132 },
    'haldi-bowl': { x: 360, y: 728, w: 200, h: 130 },
    'tea-tray': { x: 1170, y: 590, w: 200, h: 185 },
  },
  exits: { courtyard: { x: 1388, y: 260, w: 150, h: 350 } },
  paint(light, id) {
    const wall = mix('#4b4058', '#e3bd8c', light);
    const stone = mix('#544e66', '#a8978a', light);
    const stoneTop = mix('#6d6580', '#cbb9a6', light);
    const stoneSide = mix('#3b364c', '#776a62', light);
    return {
      back: (
        <Room id={id} left={110} right={1490} top={84} bottom={610} wall={wall} wallLow={mix('#3b3048', '#bd8f66', light)}
          side={mix('#322942', '#a67c5c', light)} ceiling={mix('#211a2c', '#5a3d2c', light)}>
          {/* Soot above the fire, a tiled splash below. */}
          <ellipse cx="500" cy="300" rx="190" ry="220" fill="#1a1018" opacity="0.18" />
          <path d="M330 412 H1120 V610 H330Z" fill={mix('#3c4660', '#9fb0a4', light)} />
          <path d={`M330 452 H1120 M330 492 H1120 ${range(20).map((i) => `M${330 + i * 40} 412 V500`).join(' ')}`} stroke={mix('#2b3048', '#6d8078', light)} strokeWidth="2" fill="none" />

          {/* Bedroom door. */}
          <path d="M136 610 V300 Q140 262 230 258 Q320 262 324 300 V610Z" fill={WOOD_DARK} />
          <path d="M152 610 V304 Q158 278 230 274 Q302 278 308 304 V610Z" fill={mix('#120d22', '#3c2a30', light)} />
          <path d="M240 610 V490 L304 478 V610Z" fill={mix('#1f1832', '#5a4040', light)} />
          <path d="M246 500 h56 v18 h-56Z" fill={mix('#35304e', '#96707a', light)} />
          <path d="M152 304 Q158 280 236 275 L254 296 V600 L152 610Z" fill={WOOD} />
          <path d="M166 320 L238 312 V420 L166 424Z M166 440 L238 438 V580 L166 588Z" fill="none" stroke={WOOD_DARK} strokeWidth="4" />
          <circle cx="240" cy="432" r="6" fill={BRASS} />
          <path d="M126 610 H334 V624 H126Z" fill={stone} />
          <Toran from={146} to={314} y={268} sag={18} size={6} />

          {/* Window with bars; the morning comes in here. */}
          <path d="M756 160 H1024 V392 H756Z" fill={WOOD_DARK} />
          <linearGradient id={`${id}-win`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={mix('#1b2452', '#9ccbe6', light)} />
            <stop offset="1" stopColor={mix('#805a7c', '#ffe4ac', light)} />
          </linearGradient>
          <path d="M770 174 H1010 V378 H770Z" fill={`url(#${id}-win)`} />
          <path d="M770 340 q40 -46 80 -20 q30 -40 76 -12 q44 -30 84 12 v58 H770Z" fill={mix('#1a1c38', '#6f8a58', light)} />
          <path d={`${range(5).map((i) => `M${808 + i * 40} 174 V378`).join(' ')} M770 276 H1010`} stroke={WOOD_DARK} strokeWidth="6" fill="none" />
          <path d="M744 392 H1036 V410 H744Z" fill={WOOD_LIT} />
          <Pot x={800} y={392} r={20} />
          <path d="M966 392 l-6 -30 h38 l-6 30Z" fill="#a9552f" />
          <path d="M979 362 q-26 -18 -20 -38 q18 8 20 38 q2 -38 24 -44 q4 28 -24 44" fill="#4f7f42" />

          {/* Shelves of brass and steel. */}
          {[212, 306].map((y, row) => (
            <g key={y}>
              <path d={`M380 ${y} H690 v12 H380Z M1070 ${y} H1350 v12 H1070Z`} fill={WOOD_LIT} />
              <path d={`M400 ${y + 12} l0 22 l20 -22Z M660 ${y + 12} l0 22 l-20 -22Z M1090 ${y + 12} v22 l20 -22Z M1330 ${y + 12} v22 l-20 -22Z`} fill={WOOD} />
              {range(5).map((i) => (row
                ? <g key={i}><Pot x={412 + i * 62} y={y} r={24 - (i % 2) * 6} fill={i % 3 === 1 ? '#b06a3c' : BRASS} /></g>
                : <g key={i}><path d={`M${394 + i * 60} ${y} v-${40 + (i % 3) * 10} h38 v${40 + (i % 3) * 10}Z`} fill={mix('#6a6e88', '#c8cdd2', light)} /><path d={`M${392 + i * 60} ${y - 40 - (i % 3) * 10} h42 v-9 h-42Z`} fill={mix('#8288a2', '#eef1f2', light)} /></g>
              ))}
              {range(4).map((i) => (row
                ? <path key={i} d={`M${1086 + i * 66} ${y} v-34 q22 -14 44 0 v34Z`} fill={i % 2 ? '#8f4f34' : '#a9653e'} />
                : <circle key={i} cx={1112 + i * 66} cy={y - 30} r="30" fill={BRASS} stroke={BRASS_LIT} strokeWidth="5" />
              ))}
            </g>
          ))}
          {/* Ladles, strings of garlic and chillies. */}
          <path d="M720 186 H330" stroke={WOOD_DARK} strokeWidth="6" />
          {range(5).map((i) => <path key={i} d={`M${400 + i * 34} 188 v${34 + (i % 2) * 12}`} stroke={BRASS} strokeWidth="5" />)}
          {range(5).map((i) => <ellipse key={i} cx={400 + i * 34} cy={228 + (i % 2) * 12} rx="11" ry="8" fill={BRASS} />)}
          {range(9).map((i) => <path key={i} d={`M${700 + (i % 2) * 9} ${190 + i * 17} q14 6 6 24 q-12 -6 -6 -24Z`} fill="#b4342a" />)}

          {/* A little devghar with its lamp. */}
          <path d="M1140 470 V420 L1200 386 L1260 420 V470Z" fill={WOOD} />
          <path d="M1156 470 V428 L1200 404 L1244 428 V470Z" fill={mix('#5a3026', '#a55a38', light)} />
          <path d="M1128 470 h144 v12 h-144Z" fill={WOOD_LIT} />
          <circle cx="1200" cy="434" r="14" fill="#e3a72f" />
          <Flame x={1228} y={468} light={light} />

          {/* The way back to the courtyard. */}
          <path d="M1392 620 V296 Q1396 262 1466 258 Q1536 262 1540 296 V640Z" fill={WOOD_DARK} />
          <path d="M1408 620 V300 Q1414 278 1466 274 Q1518 278 1524 300 V634Z" fill={mix('#343663', '#f4d9a0', light)} />
          <path d="M1408 500 H1524 V634 L1408 620Z" fill={mix('#2a2946', '#bb9a78', light)} />
          <path d="M1430 560 V340 M1500 568 V332 M1430 352 H1500" stroke={mix('#5a4a50', '#a97e3e', light)} strokeWidth="9" />
          <path d="M1430 354 q34 28 70 -2 l-6 14 q-28 26 -60 4Z" fill="#e2711f" />
          <Strand x={1412} y={292} len={120} size={6} />
          <Strand x={1520} y={292} len={120} size={6} />
        </Room>
      ),
      mid: (
        <g>
          <Floor id={id} y={610} far={mix('#4a3f58', '#b98a68', light)} near={mix('#2a2236', '#74513f', light)} line={mix('#1b1528', '#4e3428', light)} />
          <SunPatch light={light} d="M860 614 L1080 614 L1010 900 L580 900Z" o={0.28} />

          {/* Stone counter and stove. */}
          <Box x={350} y={528} w={360} h={104} d={0.1} front={stone} top={stoneTop} side={stoneSide} />
          <path d="M372 548 h88 v70 h-88Z M476 548 h106 v70 h-106Z M598 548 h90 v70 h-90Z" fill="#140d1c" opacity="0.4" />
          <Pot x={416} y={618} r={26} fill="#9a5a38" />
          <Pot x={529} y={618} r={32} />
          <Pot x={642} y={618} r={24} fill="#9aa0ae" />
          <path d="M408 500 H602 L610 528 H400Z" fill={mix('#3a3a4e', '#6c6a70', light)} />
          <path d="M400 528 h210 v9 h-210Z" fill="#22222e" />
          {[430, 480, 530, 580].map((x, i) => (
            <g key={x}>
              <ellipse cx={x} cy={i % 2 ? 508 : 518} rx="22" ry="7" fill="#1c1a26" />
              <path d={`M${x - 16} ${i % 2 ? 506 : 516} h32 M${x} ${i % 2 ? 500 : 510} v12`} stroke="#77778a" strokeWidth="3" />
              <circle cx={x} cy="533" r="3.5" fill={BRASS_LIT} />
            </g>
          ))}
          <path d="M452 506 q-4 -52 28 -54 q34 2 30 54Z" fill={mix('#767a90', '#b9bcc4', light)} />
          <path d="M508 478 l24 -14" stroke={mix('#767a90', '#b9bcc4', light)} strokeWidth="8" />
          <path d="M460 456 q20 -30 40 0" stroke="#22222e" strokeWidth="5" fill="none" />
          <ellipse cx="660" cy="480" rx="44" ry="11" fill={BRASS_LIT} />
          <path d="M616 480 q2 44 44 44 q42 0 44 -44Z" fill={BRASS} />
          <ellipse cx="660" cy="480" rx="34" ry="6" fill="#e9d479" />

          {/* A big handa and a grinding stone. */}
          <Shadow x={1085} y={652} rx={56} />
          <Pot x={1085} y={652} r={58} />
          <Steam x={1085} y={528} />
          {/* The stone slab and roller, and a sack of rice. */}
          <Shadow x={190} y={800} rx={120} />
          <Box x={96} y={778} w={176} h={24} d={0.14} front={stoneSide} top={stone} side={stoneSide} />
          <path d="M132 764 H232" stroke={stoneTop} strokeWidth="30" strokeLinecap="round" />
          <path d="M132 756 H228" stroke="#fff" strokeWidth="4" opacity="0.2" strokeLinecap="round" />
          <Shadow x={150} y={668} rx={72} />
          <path d="M92 668 Q80 590 118 556 L108 532 Q150 548 192 530 L182 558 Q222 594 208 668Z" fill={mix('#5f5262', '#c2a070', light)} />
          <path d="M116 558 Q150 570 184 558 M110 610 q30 14 80 2" stroke={mix('#3f3448', '#8a6a44', light)} strokeWidth="5" fill="none" />

          {/* Bowl on a low stool. */}
          <Shadow x={462} y={848} rx={108} />
          <path d="M388 830 v22 M536 830 v22 M404 810 v20 M520 810 v20" stroke={WOOD_DARK} strokeWidth="11" />
          <Box x={378} y={820} w={168} h={18} d={0.12} front={WOOD} top={WOOD_LIT} side={WOOD_DARK} />
          <path d="M398 766 q6 50 64 50 q58 0 64 -50Z" fill={BRASS} />
          <ellipse cx="462" cy="766" rx="64" ry="18" fill={BRASS_LIT} />
          <ellipse cx="462" cy="768" rx="52" ry="12" fill="#8a5a1e" />
          <path d="M418 770 q20 12 58 7 q-6 -10 -30 -8 q-10 -8 -28 1Z" fill="#f0b414" />
          <path d="M414 788 q10 18 34 22" stroke="#fff1c4" strokeWidth="5" fill="none" opacity="0.55" strokeLinecap="round" />
          <path d="M492 762 l44 -26" stroke={BRASS_LIT} strokeWidth="7" strokeLinecap="round" />
          {[[566, 842], [580, 830], [352, 846]].map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx="11" ry="4" fill="#e3a72f" opacity="0.8" />)}

          {/* Tea tray. */}
          <Shadow x={1270} y={766} rx={98} />
          <path d="M1200 676 L1192 764 M1340 676 L1348 764 M1222 668 L1220 736 M1318 668 L1322 736" stroke={WOOD_DARK} strokeWidth="11" strokeLinecap="round" />
          <Box x={1186} y={668} w={168} h={20} d={0.1} front={WOOD} top={WOOD_LIT} side={WOOD_DARK} />
          <ellipse cx="1270" cy="660" rx="84" ry="20" fill={mix('#686c86', '#aeb4bc', light)} />
          <ellipse cx="1270" cy="656" rx="72" ry="15" fill={mix('#8489a4', '#dfe3e6', light)} />
          <ellipse cx="1262" cy="655" rx="36" ry="9" fill="#f4efe6" />
          <path d="M1240 628 q2 28 22 28 q20 0 22 -28Z" fill="#fbf7ee" />
          <ellipse cx="1262" cy="628" rx="22" ry="6" fill="#d9d2c4" />
          <ellipse cx="1262" cy="629" rx="18" ry="4" fill="#9a6a40" />
          <path d="M1284 634 q18 0 8 14 l-10 2" stroke="#fbf7ee" strokeWidth="5" fill="none" />
          <path d="M1306 652 l30 -8" stroke="#8a8fa0" strokeWidth="5" strokeLinecap="round" />
        </g>
      ),
      front: (
        <g>
          <g fill={mix('#120d1e', '#35201a', light)}>
            <path d="M-80 960 V800 Q-20 770 40 802 Q92 828 84 900 L90 960Z" />
            <path d="M1680 960 V790 Q1630 760 1570 800 Q1510 840 1524 960Z" />
            <path d="M1540 -60 h140 V420 h-22 V-60Z" />
          </g>
          <g stroke={mix('#120d1e', '#35201a', light)} strokeWidth="6">
            <path d="M40 -60 V70 M110 -60 V40" />
          </g>
          <g className="sway">
            {range(12).map((i) => <ellipse key={i} cx={40 + (i % 3) * 16 - 16} cy={70 + i * 9} rx="14" ry="20" fill={i % 2 ? '#8f2f24' : '#b4442c'} />)}
          </g>
        </g>
      ),
    };
  },
};
