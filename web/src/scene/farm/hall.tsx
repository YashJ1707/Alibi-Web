// The one long room of the farmhouse, from the front door to the hearth.
import type { Place } from '../art.ts';
import { BRASS, BRASS_LIT, Flame, Shadow, WOOD, WOOD_DARK, WOOD_LIT, range } from '../bits.tsx';
import { Boards } from '../bungalow/parts.tsx';
import { mix } from '../light.ts';
import { BareFoot, Drag, FLAME, Laterite, NIGHT, Planks, Pool, RED_SARI, RUST, Rain, Shroud, Spatter, blot } from './parts.tsx';

/** The farm's axe, 290 long, hanging head up from the origin. Three notches near the hand's end, and a tag. */
export function Axe({ light = 0.5 }: { light?: number }) {
  return (
    <g strokeLinejoin="round">
      <path d="M-7 0 Q-11 120 -6 210 Q-4 262 -13 286 Q2 296 14 286 Q10 240 9 200 Q12 100 7 0Z" fill={mix('#5a4230', '#9a6c40', light)} /><path d="M2 0 Q8 110 5 210 Q6 260 14 286 Q10 240 9 200 Q12 100 7 0Z" fill={WOOD_DARK} opacity="0.5" /><path d="M-4 40 Q-6 130 -2 220" stroke={mix('#7d614a', '#d09c62', light)} strokeWidth="2.5" fill="none" />
      <path d="M-9 214 l9 3 l-9 4Z M-9 226 l9 3 l-9 4Z M-9 238 l9 3 l-9 4Z" fill="#1c1214" stroke="#1c1214" strokeWidth="2" />
      <path d="M-16 -6 H16 L20 34 H-14 Q-40 40 -66 66 Q-78 26 -64 -20 Q-40 0 -16 -6Z" fill={mix('#3d4449', '#69737a', light)} stroke="#1a1d21" strokeWidth="3" /><path d="M-66 66 Q-78 26 -64 -20 L-56 -14 Q-66 24 -56 57Z" fill={mix('#8d989d', '#ccd4d4', light)} /><path d="M-10 0 H12" stroke="#93a0a6" strokeWidth="3" />
      <path d="M-12 34 H19 L10 46 Q4 40 -1 52 Q-6 40 -12 34Z" fill={RUST.base} /><path d="M-15 24 Q-4 30 19 22 L20 34 H-14Z" fill={RUST.wet} opacity="0.8" />
      <path d="M8 66 Q26 74 26 92" stroke="#e6dcc0" strokeWidth="2.5" fill="none" /><path d="M12 92 L27 84 L42 92 V142 H12Z" fill="#dcc690" stroke="#7d6b45" strokeWidth="2" /><circle cx="27" cy="93" r="3" fill="#5a4a30" /><path d="M18 106 h18 M18 114 h18 M18 122 h12" stroke="#6a5a8a" strokeWidth="2.5" />
    </g>
  );
}

/** A low brass lamp with a wick lying in its lip. */
export function WickLamp({ x, y, s = 1, lit = false, light }: { x: number; y: number; s?: number; lit?: boolean; light: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-15 0 h30 l-5 -7 h-4 v-34 h-12 v34 h-4Z" fill={mix('#7b5c2c', BRASS, light)} /><path d="M-26 -50 Q-20 -36 0 -36 Q20 -36 24 -48 L37 -54 L22 -56 Q0 -50 -26 -56Z" fill={mix('#8a6832', '#d49c45', light)} /><path d="M-22 -53 Q0 -46 26 -54" stroke={BRASS_LIT} strokeWidth="2.5" fill="none" /><path d="M-9 -20 h18 M-9 -28 h18" stroke="#4d3312" strokeWidth="3" /><path d="M24 -54 l12 -5" stroke="#f1e9d4" strokeWidth="3.5" strokeLinecap="round" />
      {lit && <Flame x={37} y={-56} s={0.62} light={light} />}
    </g>
  );
}

function Stool({ x, y, s = 1, light }: { x: number; y: number; s?: number; light: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="0" cy="2" rx="44" ry="8" fill={NIGHT} opacity="0.45" /><path d="M-30 -48 L-36 0 h9 L-20 -48Z M30 -48 L36 0 h-9 L20 -48Z M-6 -48 h9 v44 h-9Z" fill={mix('#2a1b17', WOOD_DARK, light)} /><path d="M-40 -58 Q0 -68 40 -58 V-46 Q0 -38 -40 -46Z" fill={mix('#4d352a', WOOD, light)} /><ellipse cy="-58" rx="40" ry="8" fill={mix('#6f4e38', WOOD_LIT, light)} />
    </g>
  );
}

export const hall: Place = {
  props: {
    sheets: { x: 56, y: 634, w: 588, h: 222 },
    axe: { x: 340, y: 116, w: 100, h: 304 },
    telephone: { x: 470, y: 150, w: 112, h: 254 },
    book: { x: 604, y: 214, w: 182, h: 150 },
    frame: { x: 812, y: 112, w: 150, h: 234 },
    lamps: { x: 1170, y: 150, w: 290, h: 126 },
    hearth: { x: 1192, y: 330, w: 366, h: 526 },
  },
  exits: {
    cowshed: { x: 56, y: 252, w: 112, h: 352 },
    veranda: { x: 190, y: 204, w: 132, h: 400 },
    loft: { x: 1002, y: 110, w: 118, h: 292 },
  },
  paint(day, id, now) {
    const light = day * 0.6;
    const wall = mix('#4c3f3a', '#80695a', light);
    const low = mix('#33292a', '#5d4539', light);
    const dark = mix('#1a1315', '#2e1d19', light);
    const beam = mix('#241917', '#46291d', light);
    const brick = mix('#5a2f26', '#94503a', light);
    return {
      back: (
        <g>
          {/* Mud plaster, black with smoke towards the top and towards the fire. */}
          <linearGradient id={`${id}-plaster`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={mix('#201a1c', '#382a28', light)} /><stop offset="0.45" stopColor={wall} /><stop offset="1" stopColor={low} /></linearGradient>
          <path d="M-80 60 H1680 V612 H-80Z" fill={`url(#${id}-plaster)`} />
          <path d={range(24).map((i) => `M${-60 + ((i * 271) % 1700)} ${130 + ((i * 97) % 430)} q26 -12 52 2`).join(' ')} stroke={mix('#5f5049', '#a08874', light)} strokeWidth="3" fill="none" opacity="0.4" strokeLinecap="round" />
          <Laterite id={id} x={-80} y={506} w={1760} h={106} light={light * 0.8} block={128} course={54} /><path d="M-80 500 H1680 v10 H-80Z" fill={mix('#5b4a42', '#9a7f69', light)} />
          <path d="M660 250 L690 262 L676 290 L712 318 M880 420 l16 26 l-10 20 l20 24 M452 460 l-14 18 l10 14" stroke={dark} strokeWidth="3" fill="none" opacity="0.6" />

          {/* The boards of the loft, on their beams. */}
          <path d="M-80 -60 H1680 V84 H-80Z" fill={mix('#191214', '#2f1e1a', light)} /><path d={range(15).map((i) => `M${800 + (i - 7) * 122} 84 L${800 + (i - 7) * 220} -60`).join(' ')} stroke={beam} strokeWidth="20" /><path d="M-80 78 H1680 V108 H-80Z" fill={beam} /><path d="M-80 80 H1680" stroke={mix('#3d2b25', '#74462f', light)} strokeWidth="4" />

          {/* Through to the cows: a heavy door, its bar standing beside it. */}
          <path d="M50 612 V244 H176 V612Z" fill={dark} /><path d="M62 612 V256 H164 V612Z" fill="#0e0a0c" />
          <path d="M112 300 q34 -10 52 10 V470 H112Z" fill={mix('#46585a', '#879894', light)} opacity="0.55" /><path d="M126 470 q14 -22 38 -18 V604 H112 Q110 500 126 470Z" fill="#1c1517" />
          <g transform="translate(62 256)"><Planks x={0} y={0} w={52} h={348} n={3} light={light} /><path d="M0 40 h52 v20 h-52Z M0 280 h52 v20 h-52Z" fill={mix('#3d2a22', '#7a4b2d', light)} stroke={dark} strokeWidth="3" /><path d="M10 164 v40 h20 v-40" stroke="#1d2024" strokeWidth="8" fill="none" /></g>
          <path d="M172 330 L186 604" stroke={mix('#5a402f', WOOD_LIT, light)} strokeWidth="11" strokeLinecap="round" />

          {/* The front doorway: grey light, rain, and no door. */}
          <path d="M182 612 V192 H330 V612Z" fill={beam} /><path d="M196 612 V206 H316 V612Z" fill={mix('#66797b', '#a9b8b4', light)} />
          <path d="M196 470 q24 -30 48 -8 q22 -34 40 -6 q18 -16 32 4 V540 H196Z" fill={mix('#2b3d3e', '#4d6764', light)} /><path d="M196 206 H316 V256 Q256 270 196 256Z" fill={mix('#241a1a', '#3d2a24', light)} /><path d="M196 540 H316 V612 H196Z" fill={mix('#4b4041', '#80685d', light)} /><path d="M294 256 h14 V560 h-14Z" fill={mix('#39281f', '#6a4329', light)} />
          <Rain x={200} y={256} w={114} h={290} n={18} seed={3} o={0.5} long={46} />
          <path d="M196 206 V612" stroke={mix('#4c3428', WOOD_LIT, light)} strokeWidth="4" /><path d="M322 392 l10 -4 M322 404 l12 4 M322 380 l9 -12" stroke="#d9ab6c" strokeWidth="4" strokeLinecap="round" />

          {/* The axe, where it always hangs. */}
          <path d="M380 194 h16 v12 h-16Z M408 194 h16 v12 h-16Z" fill={mix('#6f4e38', '#a8713f', light)} stroke={dark} strokeWidth="2" /><path d="M392 142 L386 420 L416 424 L418 150Z" fill={NIGHT} opacity="0.3" transform="translate(8 6)" />
          <g transform="translate(402 146) scale(0.92)"><Axe light={light} /></g>

          {/* The telephone, off its hook. */}
          <path d="M488 160 h76 v104 h-76Z" fill={mix('#3e2b22', '#6d4529', light)} stroke={dark} strokeWidth="3" />
          <path d="M498 176 Q526 160 554 176 L562 244 H490Z" fill="#17181d" /><path d="M500 180 Q526 166 552 180" stroke="#5a606c" strokeWidth="4" fill="none" /><circle cx="526" cy="214" r="21" fill="#2b2d35" /><circle cx="526" cy="214" r="21" fill="none" stroke="#666c79" strokeWidth="2.5" /><path d={range(9).map((i) => { const a = 0.9 + (i * Math.PI) / 5.6; return `M${(526 + Math.cos(a) * 14).toFixed(1)} ${(214 + Math.sin(a) * 14).toFixed(1)} h.1`; }).join(' ')} stroke="#d8d4c8" strokeWidth="6" strokeLinecap="round" />
          <path d="M500 172 q-12 -8 -12 6 M552 172 q12 -8 12 6" stroke="#666c79" strokeWidth="6" fill="none" strokeLinecap="round" />
          <g className="sway"><path d="M508 244 q-14 14 0 24 q14 10 0 20 q-12 10 2 20 q10 8 6 18" stroke="#17181d" strokeWidth="5" fill="none" /><g transform="translate(514 326) rotate(9)"><path d="M-10 0 h20 q8 0 8 12 l-6 6 v36 l6 6 q0 12 -8 12 h-20 q-10 -2 -8 -14 l8 -6 V22 l-8 -6 q-2 -14 8 -16Z" fill="#17181d" stroke="#4b505c" strokeWidth="2" /><path d="M-3 22 V52" stroke="#666c79" strokeWidth="3" /></g></g>

          {/* A long red ledger, open on its shelf, with its pencil on a string. */}
          <path d="M600 338 H792 V352 H600Z" fill={mix('#5a402f', WOOD_LIT, light)} /><path d="M600 352 H792 V358 H600Z M618 358 l14 26 h9 V358Z M760 358 v26 h9 l14 -26Z" fill={beam} />
          <path d="M618 336 L636 250 Q668 240 696 252 Q726 240 756 250 L776 336 Q734 324 696 338 Q660 324 618 336Z" fill="#7c2723" stroke="#44120f" strokeWidth="3" /><path d="M630 328 L645 256 Q670 247 696 258 Q722 247 748 256 L764 328 Q730 318 696 330 Q662 318 630 328Z" fill={mix('#a59a83', '#e6dabb', light)} /><path d="M696 258 V330" stroke="#8b7c5e" strokeWidth="3" />
          <path d="M652 270 h34 M650 280 h36 M648 290 h30 M646 300 h40 M644 310 h36 M706 270 h34 M706 280 h30 M706 290 h38" stroke="#6b4b92" strokeWidth="2.5" /><path d="M716 306 l14 -7 l10 4 l14 -5 l2 24 q-20 -4 -38 0Z" fill={mix('#8d836e', '#c9bc9a', light)} /><path d="M746 306 q8 -3 10 6 q0 8 -7 8 q-7 -4 -3 -14Z" fill={RUST.base} opacity="0.8" />
          <path d="M764 330 q16 10 6 26 q-12 16 0 26" stroke="#d9cfae" strokeWidth="2.5" fill="none" /><path d="M765 378 l12 34 l-6 4 l-12 -34Z" fill="#5c3a86" /><path d="M771 416 l6 -4 l2 10Z" fill="#d9b483" />

          {/* A big silvered frame with a dry garland, and only its backing board inside. */}
          <path d="M818 122 H954 V330 H818Z" fill={NIGHT} opacity="0.4" transform="translate(6 8)" /><path d="M818 122 H954 V330 H818Z" fill={mix('#6d7074', '#a9a9a6', light)} /><path d="M818 122 H954 L940 136 H832 V316 L818 330Z" fill={mix('#9a9d9f', '#dcdbd4', light)} /><path d="M824 128 H948 V324 H824Z" fill="none" stroke="#565a60" strokeWidth="3" strokeDasharray="3 7" />
          <path d="M836 140 H936 V312 H836Z" fill={mix('#56493c', '#957a56', light)} /><path d="M836 140 H936 V148 H836Z" fill={NIGHT} opacity="0.4" /><path d="M848 154 H924 V298 H848Z" fill={mix('#6b5b49', '#b0926a', light)} /><path d="M852 158 l5 5 M920 158 l-5 5 M852 294 l5 -5 M920 294 l-5 -5" stroke="#2b2523" strokeWidth="4" strokeLinecap="round" /><path d="M840 306 L904 142 h22 L866 306Z" fill="#fff" opacity="0.13" />
          {range(29).map((i) => { const t = i / 28; const x = 824 + t * 124; const y = 124 + Math.sin(t * Math.PI) * 156 * (1 - 0.12 * Math.abs(t - 0.5)); return <circle key={i} cx={x} cy={y} r="6.5" fill={mix(i % 3 ? '#5b3a22' : '#6d5022', i % 3 ? '#96602f' : '#a8823a', light)} stroke="#38221a" strokeWidth="1.5" />; })}
          <path d="M886 286 q-9 20 0 34 q9 -14 0 -34Z" fill="#4a3f2a" />

          {/* The ladder, and the black square it goes up into. */}
          <path d="M984 108 V66 H1138 V108Z" fill="#070506" /><path d="M978 108 h166 v12 h-166Z" fill={beam} />
          <path d="M1026 78 L1006 604 M1098 78 L1118 604" stroke={mix('#4d352a', '#8a5c37', light)} strokeWidth="14" strokeLinecap="round" /><path d="M1022 78 L1002 604" stroke={mix('#6f5140', '#b67d4c', light)} strokeWidth="3" /><path d={range(9).map((i) => { const y = 134 + i * 54; const k = (y - 78) / 526; return `M${1026 - k * 20} ${y} H${1098 + k * 20}`; }).join(' ')} stroke={mix('#5a402f', '#9a6a40', light)} strokeWidth="11" strokeLinecap="round" />

          {/* Five brass lamps and a jar of oil. */}
          <path d="M1164 262 H1466 V278 H1164Z" fill={mix('#5a402f', WOOD_LIT, light)} /><path d="M1164 278 H1466 V284 H1164Z M1190 284 l12 24 h9 V284Z M1420 284 v24 h9 l12 -24Z" fill={beam} />
          <Pool id={`${id}-shelf`} x={1224} y={196} rx={230} ry={190} o={0.5} />
          {[1190, 1240, 1290, 1340, 1390].map((x, i) => <WickLamp key={x} x={x} y={262} s={0.76} lit={i === 0} light={light} />)}
          <path d="M1430 262 V214 q0 -8 9 -10 v-12 h14 v12 q9 2 9 10 V262Z" fill={mix('#6f6a3c', '#a89a50', light)} opacity="0.9" /><path d="M1430 226 h32 V262 h-32Z" fill="#8a6a20" opacity="0.7" /><path d="M1437 186 h18 v8 h-18Z" fill="#7a4b2d" /><path d="M1436 214 V252" stroke="#fff" strokeWidth="3" opacity="0.5" />

          {/* The hearth: low, brick, under a hood that lets the smoke into the loft. */}
          <path d="M1200 608 V470 H1560 V608Z" fill={mix('#3c201c', '#6b3529', light)} />
          {range(4).flatMap((r) => range(8).map((c) => <path key={`${r}${c}`} d={`M${1202 + c * 46 - (r % 2 ? 22 : 0)} ${474 + r * 33} h42 v29 h-42Z`} fill={(r + c) % 3 ? brick : mix('#4b2720', '#7d4030', light)} />))}
          <path d="M1186 456 H1572 V476 H1186Z" fill={mix('#4c3a36', '#8c6a58', light)} />
          <path d="M1250 608 V530 Q1258 492 1310 490 Q1362 492 1370 530 V608Z" fill="#0d0809" /><path d="M1258 608 q12 -30 40 -26 q26 -14 44 8 q18 0 22 18Z" fill={mix('#6d6766', '#9d9690', light)} /><path d="M1276 604 q14 -14 26 -4 q14 -14 30 0 q10 -4 18 4Z" fill="#a8341c" /><path d="M1290 602 q8 -7 14 0 M1318 601 q9 -8 16 1" stroke="#ffb35c" strokeWidth="4" fill="none" strokeLinecap="round" />
          {now?.visible.has('burnt-paper') && <g><path d="M1262 588 q14 -20 32 -12 l8 14 q-16 -8 -40 8Z M1306 580 q20 -16 34 -2 l8 16 q-20 -12 -36 0Z M1336 596 q14 -14 28 -4 l4 14 q-16 -6 -28 2Z" fill="#17131a" stroke="#6b656d" strokeWidth="2" /><path d="M1238 616 l40 -10 l8 20 l-42 8Z" fill="#d8cba6" stroke="#4b3523" strokeWidth="3" /></g>}
          <path d="M1398 456 q-26 -4 -28 -34 q0 -28 40 -30 q42 2 42 30 q-2 30 -28 34Z" fill="#1c191d" /><path d="M1366 398 q44 -14 90 0 v8 q-46 12 -90 0Z" fill="#35313a" /><path d="M1404 390 q6 -10 14 0" stroke="#5a5560" strokeWidth="5" fill="none" /><path d="M1378 424 q-2 14 8 24" stroke="#5a5560" strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M1246 456 v-32 h50 v32Z M1296 432 q18 0 16 10 q-2 8 -16 8" fill={mix('#828b8c', '#c3c9c4', light)} stroke="#4b5254" strokeWidth="3" /><path d="M1250 424 q21 -14 42 0Z" fill={mix('#828b8c', '#dfe3de', light)} stroke="#4b5254" strokeWidth="3" />
          {/* The rack: every plate on its own shelf with the others of its kind. */}
          <path d="M1480 326 H1566 V456 H1480Z" fill={dark} /><path d="M1476 322 h94 v9 h-94Z M1476 384 h94 v9 h-94Z M1476 448 h94 v9 h-94Z" fill={mix('#5a402f', WOOD_LIT, light)} />
          {range(5).map((i) => <ellipse key={i} cx={1494 + i * 15} cy={357} rx="7" ry="26" fill={mix('#87908f', '#cfd5d0', light)} stroke="#4b5254" strokeWidth="2" />)}{range(4).map((i) => <path key={i} d={`M${1486 + i * 20} 446 v-26 h15 v26Z`} fill={mix('#87908f', '#cfd5d0', light)} stroke="#4b5254" strokeWidth="2" />)}

          <linearGradient id={`${id}-smoke`} x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#a9a1a0" stopOpacity="0" /><stop offset="0.35" stopColor="#a9a1a0" stopOpacity="0.26" /><stop offset="1" stopColor="#8d8688" stopOpacity="0.12" /></linearGradient>
          <filter id={`${id}-soft`} x="-0.4" y="-0.1" width="1.8" height="1.2"><feGaussianBlur stdDeviation="16" /></filter><path filter={`url(#${id}-soft)`} d="M1290 590 Q1240 480 1300 380 Q1350 280 1290 180 Q1250 100 1310 60 H1500 Q1430 140 1450 230 Q1470 330 1400 410 Q1360 480 1350 590Z" fill={`url(#${id}-smoke)`} />
          <Spatter x={636} y={600} r={210} from={-150} to={-40} n={34} seed={4} /><Spatter x={930} y={602} r={150} from={-140} to={-50} n={20} seed={9} />
        </g>
      ),
      mid: (
        <g>
          <Boards id={id} y={606} far={mix('#33262a', '#573e36', light)} near={mix('#46343a', '#7a5a4a', light)} line={mix('#191216', '#2d1d1b', light)} />
          <path d="M196 612 H316 L340 960 H-40Z" fill="#c3d2ce" opacity={0.08 + light * 0.1} />
          {/* Where they fell. It has been scrubbed white in arcs, and the wood has kept it. */}
          <path d={blot(140, 40, 3)} transform="translate(716 688)" fill={mix('#5f5150', '#a08a7a', light)} opacity="0.55" /><path d={blot(126, 34, 8)} transform="translate(946 660)" fill={mix('#5f5150', '#a08a7a', light)} opacity="0.5" />
          <Drag d="M716 694 Q640 734 548 708" w={58} /><Drag d="M940 668 Q820 760 560 802" w={50} />
          <path d={blot(108, 28, 21)} transform="translate(718 690)" fill={RUST.base} opacity="0.85" /><path d={blot(80, 18, 25)} transform="translate(712 692)" fill={RUST.deep} opacity="0.85" /><path d={blot(96, 24, 31)} transform="translate(948 662)" fill={RUST.base} opacity="0.8" /><path d={blot(66, 15, 35)} transform="translate(954 663)" fill={RUST.deep} opacity="0.8" />
          <path d="M640 668 q50 -26 110 -10 M660 716 q60 14 130 -8 M880 640 q50 -16 110 2 M892 690 q50 10 110 -10" stroke={mix('#85736c', '#c9b39c', light)} strokeWidth="5" fill="none" opacity="0.35" strokeLinecap="round" />

          {/* The two of them, under the good sheets. */}
          <g transform="translate(118 720) scale(0.96)">
            <Shroud id={`${id}-one`} light={light + 0.15} stains={[[38, -46, 54, 34], [104, 6, 44, 18]]} />
            {/* His spectacles, folded. */}
            <g transform="translate(168 -92)" fill="none" stroke="#1c191d" strokeWidth="4"><ellipse cx="-14" cy="4" rx="12" ry="8" fill="#cfdadb" fillOpacity="0.4" /><ellipse cx="16" cy="4" rx="12" ry="8" fill="#cfdadb" fillOpacity="0.4" /><path d="M-2 2 q3 -4 6 0 M-26 2 L18 -5 M28 2 L-14 -4" strokeWidth="3" /></g>
          </g>
          <g transform="translate(108 824) scale(0.98)">
            <Shroud id={`${id}-two`} light={light + 0.15} stains={[[42, -42, 62, 38], [116, 8, 50, 18], [196, -54, 34, 20]]}>
              <path d="M330 10 Q440 -44 474 -22 L502 10 Q508 32 482 38 Q420 48 350 40Z" fill={RED_SARI.base} /><path d="M474 -20 L500 12 Q506 32 482 36 Q420 46 352 38" stroke={RED_SARI.gold} strokeWidth="8" fill="none" /><path d="M440 -28 L470 26" stroke={RED_SARI.low} strokeWidth="4" />
              <g transform="translate(512 24) scale(0.8)"><BareFoot /></g>
            </Shroud>
          </g>
          {/* Three small heaps of ash. */}
          {[[82, 752], [70, 778], [86, 802]].map(([x, y]) => <g key={y}><ellipse cx={x} cy={y! + 2} rx="19" ry="6" fill={NIGHT} opacity="0.45" /><path d={`M${x! - 15} ${y! + 2} q7 -13 15 -13 q9 0 15 13 q-15 6 -30 0Z`} fill={mix('#8d898c', '#c9c4bd', light)} /><path d={`M${x! + 2} ${y! - 9} l5 -26`} stroke="#6b3d2a" strokeWidth="2.5" /></g>)}

          {/* The table, and one stool of the four that is not where it was. */}
          <Stool x={1296} y={704} s={0.86} light={light} /><Stool x={1440} y={704} s={0.86} light={light} />
          <Shadow x={1386} y={826} rx={150} />
          <path d="M1256 736 h15 l-3 90 h-10Z M1500 736 h15 l1 90 h-10Z" fill={dark} /><path d="M1262 690 H1508 L1540 728 H1234Z" fill={mix('#6f4e38', '#a8713f', light)} /><path d="M1234 728 H1540 V746 H1234Z" fill={mix('#3f2b22', WOOD, light)} /><path d="M1280 700 H1490 M1262 714 H1512" stroke={mix('#4d352a', '#7d4f2e', light)} strokeWidth="3" opacity="0.7" />
          {[[1318, 700], [1366, 712], [1410, 700], [1454, 713]].map(([x, y]) => <g key={x}><ellipse cx={x} cy={y! + 5} rx="19" ry="5" fill={mix('#87908f', '#cfd5d0', light)} stroke="#4b5254" strokeWidth="1.5" /><path d={`M${x! - 10} ${y! - 14} h20 l-3 18 h-14Z`} fill={mix('#87908f', '#dfe3de', light)} stroke="#4b5254" strokeWidth="2" /><ellipse cx={x} cy={y! - 14} rx="10" ry="3" fill="#6d3f24" /></g>)}
          <Stool x={1470} y={848} light={light} />
          <g transform="translate(1246 850) rotate(-7)"><Stool x={0} y={0} s={1.04} light={light} /></g>
          <Pool id={`${id}-fire`} x={1310} y={604} rx={420} ry={250} o={0.34} tone="#ff8f3e" />
        </g>
      ),
      front: (
        <g>
          <path d="M-80 -60 H1680 V20 H-80Z" fill="#0c080a" /><path d="M-80 -60 H20 V960 H-80Z" fill="#0f0b0d" /><path d="M1680 -60 H1582 V960 H1680Z" fill="#0f0b0d" />
          <ellipse cx="1200" cy="70" rx="560" ry="60" fill={FLAME} opacity="0.04" />
        </g>
      ),
    };
  },
};
