// The front of the farmhouse, from its veranda: the covered path on one side, the steps and the wet rock on the other.
import type { Place } from '../art.ts';
import { BRASS, BRASS_LIT, Shadow, WOOD, WOOD_LIT, range } from '../bits.tsx';
import { chance } from '../closeups/parts.tsx';
import { mix } from '../light.ts';
import { CLAY, Forest, Lantern, Laterite, LimpHand, NIGHT, Planks, Pool, RUST, Rafters, Rain, Runoff, STONE, Shroud } from './parts.tsx';

/** One shoe mark, toe down the page, 24 wide and 60 long. */
export function Print({ x, y, s = 1, turn = 0, deep = CLAY.deep }: { x: number; y: number; s?: number; turn?: number; deep?: string }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${s} ${s * 0.72})`}>
      <path d="M-9 -30 Q0 -36 9 -30 Q12 -20 9 -10 Q0 -6 -9 -10 Q-12 -20 -9 -30Z M-8 -3 Q0 0 8 -3 Q15 12 12 26 Q6 38 -2 36 Q-12 32 -12 16 Q-11 4 -8 -3Z" fill={deep} />
      <path d="M-9 -30 Q0 -36 9 -30 M12 26 Q6 38 -2 36 Q-12 32 -12 16" stroke={CLAY.lit} strokeWidth="2.6" fill="none" opacity="0.8" />
    </g>
  );
}

/** Where the prints fall between the trees and the house, nearest last. */
const STEPS = range(9).map((i) => {
  const t = Math.pow((i + 0.4) / 9, 1.7);
  return { x: 208 - t * 34 + (i % 2 ? 1 : -1) * (7 + t * 46), y: 392 + t * 440, s: 0.24 + t * 1.12, turn: (i % 2 ? -5 : 6) + 5 };
});

export const veranda: Place = {
  props: {
    path: { x: 44, y: 250, w: 290, h: 600 },
    'front-door': { x: 380, y: 196, w: 108, h: 400, lift: 36 },
    basin: { x: 1184, y: 696, w: 226, h: 156 },
    nails: { x: 652, y: 152, w: 256, h: 246 },
    'post-bag': { x: 940, y: 162, w: 156, h: 232 },
    tree: { x: 1326, y: 112, w: 232, h: 300 },
    steps: { x: 1340, y: 432, w: 218, h: 240 },
    'cloth-bundle': { x: 390, y: 700, w: 170, h: 156 },
    'cloth-bundle-open': { x: 390, y: 700, w: 200, h: 156 },
  },
  exits: {
    hall: { x: 500, y: 196, w: 128, h: 400 },
    cowshed: { x: 1208, y: 220, w: 102, h: 376 },
  },
  paint(day, id, now) {
    // Under the eaves in the fourth week of rain it never gets properly light.
    const light = now?.dead.size ? 0 : day * 0.72;
    const slab = mix('#4a3f42', '#8a6a5c', light);
    const slabFar = mix('#3c3337', '#6f5149', light);
    const wet = mix('#8b9c9f', '#c6d2cd', light);
    const dark = mix('#1b1417', '#33201b', light);
    const clay = mix('#7a3d2e', CLAY.base, light);
    const opened = now?.visible.has('cloth-bundle-open');
    return {
      far: (
        <g>
          <Forest id={`${id}-west`} x={-90} w={480} top={90} foot={470} light={light} seed={3} />
          <Forest id={`${id}-east`} x={1290} w={400} top={90} foot={500} light={light} seed={8} />
        </g>
      ),
      back: (
        <g>
          {/* Wet rock on both sides of the house. */}
          <path d="M-90 440 H392 V960 H-90Z" fill={mix('#2a2b2d', '#4c4342', light)} /><path d="M1290 470 H1690 V960 H1290Z" fill={mix('#2c2c2e', '#574944', light)} />
          <path d="M-60 486 q70 -14 120 4 M-70 640 q50 -16 80 2 M1330 520 q40 -12 60 0 M1560 540 q60 -16 110 4 M1590 640 q50 -14 90 2 M-60 780 q30 -10 60 4 M1600 760 q40 -10 70 0" stroke={wet} strokeWidth="4" fill="none" opacity="0.35" strokeLinecap="round" />

          {/* The path: clay beaten smooth and dry, out of the trees and up to the back of the house. */}
          <path d="M176 384 H242 L384 960 H-120Z" fill={mix('#3a1c18', CLAY.low, light)} /><path d="M186 388 H234 L352 960 H-86Z" fill={clay} />
          <path d="M196 392 L30 900 M212 392 L150 900 M224 392 L262 900" stroke={mix('#8d4a38', CLAY.lit, light)} strokeWidth="5" opacity="0.35" fill="none" />
          <path d={range(8).map((i) => `M${198 - i * i * 3.4} ${412 + i * i * 9} q${14 + i * 9} ${4 + i} ${26 + i * 21} 0`).join(' ')} stroke={mix('#5a2a20', CLAY.low, light)} strokeWidth="2.5" fill="none" opacity="0.7" />
          {STEPS.map((p, i) => <Print key={i} {...p} deep={mix('#33140f', CLAY.deep, light)} />)}
          {/* The gate it starts from. */}
          <path d="M150 400 V322 M270 404 V320 M150 336 H186 M238 334 H270" stroke={dark} strokeWidth="9" strokeLinecap="round" /><path d="M150 344 L188 360 V396 M150 372 L188 382" stroke={dark} strokeWidth="6" fill="none" />
          {/* Bamboo, and the palm thatch it holds up. */}
          <path d="M128 420 L70 214 M286 420 L318 214" stroke={mix('#4a3b28', '#8a6e42', light)} strokeWidth="9" strokeLinecap="round" /><path d="M22 960 L8 170 M372 640 L366 170" stroke={mix('#54432c', '#a08250', light)} strokeWidth="17" strokeLinecap="round" /><path d="M9 330 h17 M13 520 h17 M17 720 h17" stroke={dark} strokeWidth="4" />
          <path d="M-90 110 H380 V214 Q300 236 214 296 Q120 238 -90 232Z" fill={mix('#2a2320', '#594530', light)} />
          <path d={range(34).map((i) => `M${-80 + i * 14} ${118 + (i % 3) * 8} l${(i % 5) - 2} ${84 + ((i * 37) % 44) + (i > 10 && i < 30 ? 22 - Math.abs(i - 20) * 1.6 : 0)}`).join(' ')} stroke={mix('#4d4131', '#97794d', light)} strokeWidth="4" opacity="0.75" strokeLinecap="round" />
          <path d={range(25).map((i) => `M${-86 + i * 19} ${150 + (i % 2) * 34} l${(i % 4) - 2} 44`).join(' ')} stroke={mix('#1c1715', '#33271c', light)} strokeWidth="4" opacity="0.7" strokeLinecap="round" />

          {/* A jambhul in fruit, and what it drops. */}
          <path d="M1486 500 Q1470 400 1438 344 Q1424 312 1390 296 M1452 372 Q1480 330 1516 310 M1520 500 Q1512 420 1504 380" stroke={mix('#171718', '#2f2524', light)} strokeWidth="24" fill="none" strokeLinecap="round" />
          <g className="sway">
            <path d="M1322 250 Q1308 190 1360 168 Q1370 112 1430 128 Q1480 92 1524 130 Q1590 128 1590 190 Q1624 236 1580 270 Q1572 326 1510 314 Q1472 350 1428 316 Q1370 334 1354 286 Q1322 284 1322 250Z" fill={mix('#142021', '#25392f', light)} />
            <path d={range(36).map((i) => `M${1338 + chance(i) * 226} ${146 + chance(i * 3) * 150} q12 -12 24 0 q-12 10 -24 0Z`).join(' ')} fill={mix('#20302f', '#3a553f', light)} />
            {range(14).map((i) => { const x = 1346 + chance(i * 7 + 2) * 200; const y = 190 + chance(i * 5 + 1) * 116; return <path key={i} d={`M${x} ${y - 12} v10 M${x - 6} ${y} v2 M${x + 7} ${y + 2} v2`} stroke="#4b2350" strokeWidth="9" strokeLinecap="round" />; })}
          </g>

          {/* Stone steps going down to the road. */}
          {range(6).map((i) => {
            const t = i / 6; const u = (i + 1) / 6;
            const at = (k: number) => ({ y: 474 + Math.pow(k, 1.35) * 246, l: 1398 - k * 74, r: 1494 + k * 120 });
            const a = at(t); const b = at(u);
            return <g key={i}><path d={`M${a.l} ${a.y} H${a.r} L${b.r} ${b.y} H${b.l}Z`} fill={mix(i % 2 ? '#4b3835' : '#54403b', i % 2 ? '#83523f' : '#93604a', light)} /><path d={`M${b.l} ${b.y} H${b.r}`} stroke={mix('#1d1517', '#3a211c', light)} strokeWidth={3 + i} /><path d={`M${a.l + 12} ${a.y + 5} H${a.r - 30 - i * 8}`} stroke={wet} strokeWidth="3" opacity="0.5" strokeLinecap="round" /></g>;
          })}
          <path d="M1290 474 Q1420 456 1690 486 V470 Q1500 440 1290 456Z" fill={mix('#3a2a2a', '#6d4234', light)} />
          {/* Fallen fruit: purple on everything under the tree. */}
          <path d="M1424 520 q10 -7 20 0 q-8 8 -20 0Z M1478 556 q13 -8 26 1 q-12 9 -26 -1Z M1402 596 q14 -9 27 0 q-11 10 -27 0Z M1520 610 q14 -9 30 1 q-14 10 -30 -1Z M1452 640 q16 -10 32 0 q-14 12 -32 0Z M1560 560 q12 -8 22 0 q-10 8 -22 0Z" fill="#4a2450" opacity="0.8" />
          <Rain x={-80} y={210} w={450} h={620} n={44} seed={2} o={0.3} /><Rain x={1300} y={130} w={380} h={740} n={60} seed={5} o={0.34} />

          {/* The house wall, and the doorway in it. */}
          <Laterite id={id} x={366} y={104} w={842} h={490} light={light * 0.85} block={124} course={60} />
          <path d="M366 104 H1208 V190 Q900 214 366 196Z" fill={NIGHT} opacity="0.5" />
          <path d="M366 540 H1208 V594 H366Z" fill={mix('#2c1d1d', '#542c22', light)} />
          <path d="M488 594 V184 H640 V594Z" fill={dark} /><path d="M500 594 V196 H628 V594Z" fill="#120d10" />
          <path d="M500 594 V470 L628 520 V594Z" fill="#3b1f14" opacity="0.7" /><path d="M566 594 L590 470 H628 V594Z" fill="#a8602c" opacity="0.16" />
          <path d="M500 566 H628 V594 H500Z" fill={mix('#2b191a', '#4a2620', light)} /><path d="M530 566 V384 H552 V566Z" fill="#1d1416" /><path d="M496 192 H632" stroke={mix('#4c3428', WOOD_LIT, light)} strokeWidth="5" /><path d="M494 594 V190 M634 594 V190" stroke={mix('#3b2a22', WOOD, light)} strokeWidth="9" />
          {/* What is left of the bar, on the threshold. */}
          <path d="M536 588 L606 572 L618 578 L624 572 L630 580 L540 602Z" fill={mix('#6a4a34', WOOD_LIT, light)} /><path d="M606 572 l14 -6 l-6 9 l16 -3 l-9 8 l10 3 l-19 5Z" fill="#d9ab6c" />

          {/* The door itself, swung out and hanging by its top hinge: we see the side that was inside. */}
          
          <path d="M470 214 L496 206 M470 226 L496 214" stroke="#1d2024" strokeWidth="9" strokeLinecap="round" /><path d="M488 520 h14 v26 h-14Z" fill="#1d2024" /><path d="M489 548 l-7 14 l10 -4 l2 12" stroke="#dfb071" strokeWidth="3.5" fill="none" />
          <g transform="rotate(3.2 482 200)">
            <Planks x={378} y={200} w={104} h={392} n={4} light={light} />
            <path d="M378 236 h104 v26 h-104Z M378 526 h104 v26 h-104Z" fill={mix('#3d2a22', '#7a4b2d', light)} stroke={dark} strokeWidth="3" />
            {[250, 540].map((y) => <g key={y} fill="#23262a"><circle cx="392" cy={y - 1} r="4" /><circle cx="430" cy={y - 1} r="4" /><circle cx="468" cy={y - 1} r="4" /></g>)}
            {/* Iron staples for the bar; half of it is still in one. */}
            <path d="M388 372 v44 h16 v-44 M456 372 v44 h16 v-44" fill="none" stroke="#1d2024" strokeWidth="8" />
            <path d="M380 382 H430 L440 390 L432 394 L446 400 L434 404 L440 410 H380Z" fill={mix('#6a4a34', WOOD_LIT, light)} stroke={dark} strokeWidth="2.5" />
            <path d="M428 382 l20 5 l-12 5 l22 4 l-18 5 l10 7 l-20 2Z" fill="#dfb071" /><path d="M456 372 l12 -20 l4 16 M470 416 l9 18 l-16 -10" stroke="#dfb071" strokeWidth="4" fill="none" />
            <path d="M388 372 v44 h16 v-44" fill="none" stroke="#3b4147" strokeWidth="5" />
          </g>

          {/* Everyone's wet things, on four nails. */}
          <path d="M650 172 H914" stroke={mix('#4c3428', '#80512f', light)} strokeWidth="13" strokeLinecap="round" />
          {[684, 744, 806, 872].map((x) => <path key={x} d={`M${x} 172 v12 q0 5 6 4`} stroke="#1b1e22" strokeWidth="5" fill="none" strokeLinecap="round" />)}
          <g strokeLinejoin="round">
            <path d="M684 190 q-12 -2 -12 10 v14" stroke={BRASS} strokeWidth="6" fill="none" /><path d="M672 214 Q654 250 668 364 L674 388 L682 364 Q698 260 682 214Z" fill="#1d2228" /><path d="M672 222 Q664 290 674 380 M680 222 Q688 290 676 376" stroke="#47525b" strokeWidth="3" fill="none" />
            <path d="M744 188 q14 0 12 14 v14" stroke="#7a4b2d" strokeWidth="7" fill="none" /><path d="M752 214 Q728 262 744 356 L754 384 L764 356 Q780 262 764 214Z" fill="#2a2430" /><path d="M752 222 Q738 280 752 372 M762 222 Q770 280 756 372" stroke="#5a4f66" strokeWidth="3" fill="none" />
            <path d="M806 188 V214" stroke="#d0c6ae" strokeWidth="3" /><path d="M797 214 h18 l3 76 h-24Z" fill={mix('#6d777b', '#a9b3b1', light)} /><path d="M790 290 h32 l5 30 h-42Z" fill={mix('#868f92', '#ccd3cf', light)} stroke="#4a5258" strokeWidth="2.5" /><path d="M801 220 v64" stroke="#fff" strokeWidth="4" opacity="0.5" /><path d="M803 238 h9 v14 h-9Z" fill="#a83029" />
            <g transform="translate(872 344) scale(0.92)"><Lantern patch light={light} /></g>
          </g>
          <path d="M674 392 v10 M754 390 v8 M858 350 v8 M884 352 v10" stroke={wet} strokeWidth="4" strokeLinecap="round" opacity="0.8" /><path d="M640 596 q40 -10 90 -2 q60 -10 150 2Z" fill={wet} opacity="0.18" />

          {/* A canvas bag of post, hung up out of the wet. */}
          <path d="M1018 168 v14" stroke="#1b1e22" strokeWidth="8" strokeLinecap="round" /><path d="M960 246 Q972 186 1018 178 Q1064 186 1078 246" stroke={mix('#4b3a2a', '#7c5a36', light)} strokeWidth="10" fill="none" />
          <path d="M948 244 H1088 L1094 372 Q1088 392 1062 392 H974 Q948 392 942 372Z" fill={mix('#59503f', '#9b8354', light)} /><path d="M1050 244 H1088 L1094 372 Q1088 392 1062 392 H1040 Q1064 330 1050 244Z" fill={NIGHT} opacity="0.22" />
          <path d="M962 238 l20 -28 l54 18 l-6 18Z M1024 240 l12 -34 l40 12 l-6 26Z" fill="#e6dcc0" stroke="#8e8265" strokeWidth="2" /><path d="M968 236 l18 -20 l46 14 M1042 214 l28 8 M1040 222 l22 7" stroke="#8c3a34" strokeWidth="2.5" fill="none" />
          <path d="M944 246 H1092 L1090 312 Q1018 336 946 312Z" fill={mix('#6b604b', '#b3985f', light)} stroke={mix('#3b3328', '#6f5a37', light)} strokeWidth="3" /><path d="M1004 300 h28 v44 h-28Z" fill="#5b3a24" /><path d="M1008 324 h20 v14 h-20Z" fill="none" stroke={BRASS_LIT} strokeWidth="4" /><path d="M958 354 Q1018 370 1080 354" stroke={mix('#3b3328', '#6f5a37', light)} strokeWidth="2.5" strokeDasharray="7 5" fill="none" />

          {/* Round the corner, under the eaves. */}
          <path d="M1208 104 H1312 V594 H1208Z" fill="#141012" /><path d="M1208 104 L1238 170 V556 L1208 594Z" fill={mix('#2f1f1e', '#5b3024', light)} />
          <path d="M1240 238 H1302 V552 H1240Z" fill={mix('#53666a', '#9fb0aa', light)} /><path d="M1240 470 H1302 V552 H1240Z" fill={mix('#3a3230', '#6d5245', light)} /><path d="M1240 330 H1302 M1240 392 H1302 M1240 452 H1302 M1252 300 V552 M1290 300 V552" stroke={dark} strokeWidth="8" /><Rain x={1244} y={240} w={56} h={280} n={9} seed={9} o={0.45} />
          <path d="M1208 594 L1240 552 H1302 L1318 594Z" fill={slabFar} /><path d="M1250 548 q10 -26 24 -8 q12 -18 22 8Z" fill={mix('#6d5a38', '#ab8b4c', light)} />
          <path d="M1300 104 h26 V596 h-26Z" fill={mix('#39281f', '#6a4329', light)} /><path d="M1302 104 h6 V596 h-6Z" fill={mix('#5a4231', WOOD_LIT, light)} opacity="0.7" /><path d="M1290 582 h46 v20 h-46Z" fill={STONE.low} />
          <path d="M354 104 h26 V596 h-26Z" fill={mix('#39281f', '#6a4329', light)} /><path d="M356 104 h6 V596 h-6Z" fill={mix('#5a4231', WOOD_LIT, light)} opacity="0.7" /><path d="M344 582 h46 v20 h-46Z" fill={STONE.low} />
          <Rafters y={112} light={light} />
          <Runoff x={1330} w={290} y={122} to={640} seed={2} /><Runoff x={-70} w={60} y={232} to={800} seed={6} />
        </g>
      ),
      mid: (
        <g>
          {/* The floor, raised a step above the ground on either side. */}
          <linearGradient id={`${id}-floor`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={slabFar} /><stop offset="1" stopColor={slab} /></linearGradient>
          <path d="M344 598 L330 598 L292 960 H380Z" fill={mix('#241a1c', '#3f2520', light)} /><path d="M346 594 H1334 L1420 960 H332Z" fill={`url(#${id}-floor)`} />
          <path d="M1334 594 L1420 960 H1450 L1346 596Z" fill={mix('#241a1c', '#3f2520', light)} />
          <clipPath id={`${id}-slabs`}><path d="M346 594 H1334 L1420 960 H332Z" /></clipPath><path clipPath={`url(#${id}-slabs)`} d={`M344 652 H1350 M340 734 H1370 M336 842 H1394 ${[430, 560, 690, 800, 910, 1040, 1180, 1290].map((x, i) => `M${x} 594 L${800 + (x - 800) * 1.24} 652 M${800 + (x - 800) * 1.24 + (i % 2 ? 40 : -30)} 652 L${800 + (x - 800) * 1.6 + (i % 2 ? 40 : -30)} 734 M${800 + (x - 800) * 1.6} 734 L${800 + (x - 800) * 2} 842`).join(' ')}`} stroke={mix('#241c1f', '#4a2f28', light)} strokeWidth="3" fill="none" opacity="0.55" />
          <path d="M346 594 H1334 l4 16 H345Z" fill={NIGHT} opacity="0.35" /><path d="M700 690 q120 -20 260 4 q-120 16 -260 -4Z M960 800 q120 -18 210 6 q-110 12 -210 -6Z" fill={wet} opacity="0.13" />

          {/* Spots, from the door across to where people wash. */}
          <path d={range(15).map((i) => { const t = i / 14; const x = 566 + t * 600 + (chance(i * 3) - 0.5) * 34; const y = 612 + t * t * 124 + (chance(i * 7) - 0.5) * 26; const r = 5 + chance(i * 5) * 8; return `M${x - r} ${y} q${r} ${-r * 0.7} ${r * 2} 0 q${-r} ${r * 0.8} ${-r * 2} 0Z`; }).join(' ')} fill={RUST.base} />
          {/* A fourth, when there is one. */}
          {!!now?.dead.size && (
            <g transform="translate(672 660)">
              <Shroud id={`${id}-fourth`} light={light} stains={[[40, -44, 50, 30], [96, 4, 30, 14]]}>
                <g transform="translate(226 26) rotate(14)"><LimpHand skin="#7a5644" low="#54382f" /></g>
              </Shroud>
              <g transform="translate(336 44)"><path d="M0 0 h48 v9 h-48Z M4 9 v13 M11 9 v13 M18 9 v13 M25 9 v13 M32 9 v13 M39 9 v13 M45 9 v13" fill="#6d3f24" stroke="#6d3f24" strokeWidth="4" /></g>
              <path d="M10 14 q-30 14 -20 34 q60 16 130 -6 q10 -20 -20 -28Z" fill={RUST.base} opacity="0.85" /><path d="M18 20 q-14 10 -6 20 q44 8 84 -6 q0 -10 -18 -14Z" fill={RUST.deep} opacity="0.8" />
            </g>
          )}

          {/* The brass basin and its lota, on the washing stone by the steps. */}
          <g transform="translate(1292 0)">
            <Shadow x={0} y={842} rx={112} />
            <path d="M-104 800 L-90 764 H92 L108 800 V836 H-104Z" fill={mix('#4c3a38', '#7c594c', light)} /><path d="M-104 800 H108 V836 H-104Z" fill={mix('#362828', '#583a33', light)} />
            <path d="M-92 730 Q-78 778 -44 784 H28 Q62 778 74 730Z" fill={mix('#6f5429', BRASS, light)} /><path d="M40 730 H74 Q62 778 28 784 H6 Q40 768 40 730Z" fill="#5a3d16" opacity="0.6" />
            <ellipse cx="-9" cy="730" rx="98" ry="19" fill={mix('#96753a', BRASS_LIT, light)} /><ellipse cx="-9" cy="731" rx="80" ry="13" fill="#321110" /><path d="M-87 733 q78 20 156 0 q-10 11 -78 11 q-66 0 -78 -11Z" fill={RUST.wet} opacity="0.75" /><path d="M-54 725 q30 -6 62 -2" stroke="#c98a72" strokeWidth="3" fill="none" opacity="0.6" strokeLinecap="round" />
            <path d="M-83 742 q5 14 14 22" stroke="#5b3178" strokeWidth="7" fill="none" strokeLinecap="round" />
            <ellipse cx="-66" cy="800" rx="26" ry="7" fill="none" stroke="#1a1012" strokeWidth="5" opacity="0.7" />
            {/* The lota: round belly, narrow neck, wide lip. */}
            <path d="M58 806 Q40 796 44 776 Q48 758 66 754 V744 H88 V754 Q106 758 110 776 Q114 796 96 806 Q78 812 58 806Z" fill={mix('#7a5c2c', '#d49c45', light)} stroke="#4d3312" strokeWidth="2.5" /><ellipse cx="77" cy="743" rx="20" ry="6" fill={mix('#96753a', BRASS_LIT, light)} stroke="#4d3312" strokeWidth="2.5" /><path d="M92 756 Q108 776 94 804 Q114 798 110 776 Q106 760 92 756Z" fill="#5a3d16" opacity="0.6" /><path d="M56 772 q3 -9 11 -11" stroke="#fff2c4" strokeWidth="5" fill="none" strokeLinecap="round" /><path d="M46 784 Q78 794 108 784" stroke="#4d3312" strokeWidth="2.5" fill="none" />
          </g>

          {/* An old woman's bundle. */}
          <g transform="translate(-808 0)">
            {opened ? (
              <g>
                <Shadow x={1300} y={840} rx={100} />
                <path d="M1204 836 L1236 768 L1290 784 L1346 756 L1394 826 L1336 848 L1276 838Z" fill={mix('#5d5560', '#9c8a86', light)} stroke={mix('#39343d', '#61525a', light)} strokeWidth="3" strokeLinejoin="round" />
                <path d="M1222 826 L1240 782 M1262 832 L1290 790 M1330 838 L1340 768 M1220 808 L1370 796 M1212 824 L1380 818" stroke={mix('#7a4a4c', '#a5524c', light)} strokeWidth="3" opacity="0.7" />
                <g stroke="#6a6152" strokeWidth="2" fill={mix('#8b8370', '#c4b68e', light)}><path d="M1244 806 q22 -13 46 0 l12 -8 v17 l-12 -7 q-24 12 -46 -2Z" /><path d="M1250 822 q22 -12 44 1 l12 -7 v15 l-12 -6 q-22 10 -44 -3Z" /></g>
                <path d="M1316 780 h40 v9 h-40Z M1319 789 v12 M1326 789 v12 M1333 789 v12 M1340 789 v12 M1347 789 v12 M1353 789 v12" stroke="#6d3f24" strokeWidth="4" fill="#6d3f24" />
                <path d="M1322 812 h34 v18 h-34Z" fill={BRASS} stroke="#5f4316" strokeWidth="2" /><path d="M1330 821 h18" stroke="#5f4316" strokeWidth="3" /><path d="M1298 830 l26 -5" stroke="#6e1f24" strokeWidth="8" /><path d="M1298 830 l-7 1.5" stroke="#c9a06a" strokeWidth="5" />
              </g>
            ) : (
              <g strokeLinejoin="round">
                <Shadow x={1282} y={846} rx={92} />
                <path d="M1272 752 Q1218 764 1204 812 Q1200 846 1226 850 Q1284 858 1342 850 Q1370 844 1362 806 Q1348 762 1296 752Z" fill={mix('#5d5560', '#9c8a86', light)} /><path d="M1296 752 Q1348 762 1362 806 Q1370 844 1342 850 L1312 853 Q1336 800 1296 752Z" fill={NIGHT} opacity="0.24" />
                <path d="M1268 758 Q1236 796 1230 848 M1280 756 Q1272 800 1276 854 M1292 758 Q1318 796 1322 850 M1210 796 Q1280 816 1358 794 M1206 826 Q1284 842 1364 824" stroke={mix('#7a4a4c', '#a5524c', light)} strokeWidth="3.5" fill="none" opacity="0.75" />
                <path d="M1276 752 Q1240 740 1226 714 Q1262 712 1282 742Z M1292 752 Q1326 736 1336 708 Q1300 712 1284 742Z M1272 746 h24 v16 h-24Z" fill={mix('#6d6470', '#b09d97', light)} stroke={mix('#39343d', '#61525a', light)} strokeWidth="3" />
              <g fill={mix('#6d6470', '#b09d97', light)} stroke={mix('#39343d', '#61525a', light)} strokeWidth="2.5"><path d="M1226 786 q-22 -10 -26 -24 q18 -2 30 14 q-2 -18 8 -26 q10 14 2 32 q-4 8 -14 4Z M1336 782 q-8 -20 0 -32 q12 8 10 24 q12 -14 28 -10 q-6 16 -26 22 q-8 2 -12 -4Z" /></g>
              </g>
            )}
          </g>
        </g>
      ),
      front: (
        <g>
          <path d="M-80 -60 H1680 V26 H-80Z" fill="#0f0b0d" /><path d={range(30).map((i) => `M${-70 + i * 60} 26 q30 22 56 0Z`).join(' ')} fill="#1b1112" />
          {!!now?.dead.size && <g><path d="M1152 26 V96" stroke="#0f0b0d" strokeWidth="5" /><Pool id={`${id}-lamp`} x={1152} y={210} rx={620} ry={560} o={0.55} /><g transform="translate(1152 262)"><Lantern lit /></g></g>}
        </g>
      ),
    };
  },
};
