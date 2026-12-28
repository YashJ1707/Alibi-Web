// The cover of the case, and its opening pictures.
import type { CSSProperties } from 'react';
import { FullBody } from '../../art/Portrait.tsx';
import { BRASS, BRASS_LIT, Room, Shadow, range } from '../bits.tsx';
import { bedroom } from './bedroom.tsx';
import { Bundle, Glow, INK, PAPER, Pendant, PulledDrawers, RainGlass, TEAK, TEAK_DARK, TEAK_LIT, Tiles, Wainscot } from './parts.tsx';

function Falling({ n, seed, o = 0.4, long = 34 }: { n: number; seed: number; o?: number; long?: number }) {
  return <path d={range(n).map((i) => `M${(i * 137 + seed * 71) % 1640} ${((i * 211 + seed * 97) % 960) - 40} l${-long * 0.28} ${long + (i % 4) * 7}`).join(' ')} stroke="#dcebe6" strokeWidth="2" opacity={o} strokeLinecap="round" />;
}

function Palm({ x, y, h, lean, fill }: { x: number; y: number; h: number; lean: number; fill: string }) {
  const [tx, ty] = [x + lean, y - h];
  return (
    <g>
      <path d={`M${x - 9} ${y} Q${x + lean * 0.2} ${y - h * 0.5} ${tx - 5} ${ty} h10 Q${x + lean * 0.2 + 18} ${y - h * 0.5} ${x + 11} ${y}Z`} fill={fill} />
      <g className="sway">{[[-150, 40], [-120, -26], [-60, -62], [30, -58], [104, -22], [140, 40], [-80, 92], [84, 92]].map(([dx, dy], i) => <path key={i} d={`M${tx} ${ty} Q${tx + dx! * 0.55} ${ty + dy! - 46} ${tx + dx!} ${ty + dy!} Q${tx + dx! * 0.6} ${ty + dy! - 8} ${tx} ${ty}Z`} fill={fill} />)}</g>
    </g>
  );
}

/** A constable from the front, about 640 tall, feet at the origin, one hand up. */
function Constable() {
  return (
    <g>
      <path d="M-44 0 q-4 -18 14 -22 h24 V0Z M44 0 q4 -18 -14 -22 h-24 V0Z" fill="#1c191e" />
      <path d="M-34 -18 L-38 -150 H-6 L-8 -18Z M34 -18 L38 -150 H6 L8 -18Z" fill="#a8905c" /><path d="M-37 -122 l30 8 M-37 -92 l30 8 M-36 -62 l28 8 M37 -122 l-30 8 M37 -92 l-30 8 M36 -62 l-28 8" stroke="#79673f" strokeWidth="4" />
      <path d="M-36 -190 H-8 V-146 H-36Z M36 -190 H8 V-146 H36Z" fill="#a8704c" />
      <path d="M-50 -330 H50 L54 -180 H5 L0 -260 L-5 -180 H-54Z" fill="#8f7c52" />
      <path d="M-66 -486 Q0 -516 66 -486 L60 -296 Q0 -280 -60 -296Z" fill="#34486e" /><path d="M20 -506 Q60 -498 66 -486 L60 -296 Q42 -290 24 -288Z" fill="#26365a" />
      <path d="M-61 -340 H61 v20 H-61Z" fill="#241d20" /><path d="M-13 -344 h26 v28 h-26Z" fill={BRASS_LIT} /><g fill={BRASS_LIT}><circle cy="-450" r="5" /><circle cy="-415" r="5" /><circle cy="-380" r="5" /></g>
      <path d="M-64 -484 Q-92 -470 -88 -400 L-80 -300 h24 L-52 -440Z" fill="#34486e" /><path d="M-80 -300 h24 q4 24 -12 26 q-16 -2 -12 -26Z" fill="#a8704c" />
      <path d="M50 -492 Q86 -488 104 -452 L148 -400 L170 -470 L192 -462 L168 -366 Q154 -350 136 -364 L70 -428Z" fill="#2c3f65" /><circle cx="182" cy="-478" r="14" fill="#a8704c" />
      <path d="M-14 -520 h28 v26 q-14 10 -28 0Z" fill="#8d5a3c" /><path d="M-34 -574 Q-34 -516 0 -510 Q34 -516 34 -574 Q30 -604 0 -606 Q-30 -604 -34 -574Z" fill="#a8704c" />
      <circle cx="-13" cy="-566" r="3.5" fill="#1f191c" /><circle cx="13" cy="-566" r="3.5" fill="#1f191c" /><path d="M-22 -578 h14 M8 -578 h14" stroke="#1f191c" strokeWidth="4" /><path d="M-26 -538 Q-12 -554 0 -546 Q12 -554 26 -538 Q10 -532 0 -537 Q-10 -532 -26 -538Z" fill="#1f191c" />
      <path d="M-36 -590 Q-38 -648 0 -650 Q38 -648 36 -590Z" fill="#26365a" /><path d="M-48 -588 Q0 -606 48 -588 Q42 -574 0 -578 Q-42 -574 -48 -588Z" fill="#18202e" /><path d="M-12 -622 l12 -10 l12 10 l-4 18 h-16Z" fill={BRASS_LIT} /><path d="M-6 -650 q6 -12 12 0Z" fill={BRASS} />
    </g>
  );
}

/** New flats of about 1930: bands of plaster, balconies that curve round one end, a stepped stair tower. */
function Flats({ x, y, w, floors = 5, lit, flip = false }: { x: number; y: number; w: number; floors?: number; lit: number[]; flip?: boolean }) {
  const h = 64;
  const foot = y + floors * h;
  return (
    <g transform={flip ? `translate(${2 * x + w} 0) scale(-1 1)` : undefined}>
      <path d={`M${x} ${foot} V${y} H${x + w - 44} Q${x + w} ${y} ${x + w} ${y + 44} V${foot}Z`} fill="#5b7475" />
      {/* The stair tower: three steps up, a tall window, a flagstaff. */}
      <path d={`M${x + 20} ${foot} V${y - 22} h10 v-16 h10 v-16 h30 v16 h10 v16 h10 V${foot}Z`} fill="#6b8584" /><path d={`M${x + 55} ${y - 54} v-40`} stroke="#6b8584" strokeWidth="4" />
      <path d={`M${x + 46} ${y - 24} h18 V${foot - 30} h-18Z`} fill="#36504f" /><path d={range(floors * 2).map((i) => `M${x + 46} ${y + i * 32} h18`).join(' ')} stroke="#6b8584" strokeWidth="4" />
      <path d={`M${x + 90} ${y - 10} H${x + w - 44} Q${x + w + 8} ${y - 10} ${x + w + 8} ${y + 40} v8 Q${x + w} ${y + 6} ${x + w - 44} ${y + 6} H${x + 90}Z`} fill="#7d9793" />
      {range(floors).map((f) => {
        const top = y + f * h;
        return (
          <g key={f}>
            {range(3).map((i) => <path key={i} d={`M${x + 100 + (i * (w - 116)) / 3} ${top + 18} h${(w - 116) / 3 - 9} v28 h${9 - (w - 116) / 3}Z`} fill={lit.includes(f * 3 + i) ? '#e3bd7c' : '#36504f'} />)}
            {/* A balcony, round at the end, with two lines of rail. */}
            <path d={`M${x + 92} ${top + 42} H${x + w - 14} Q${x + w + 20} ${top + 42} ${x + w + 20} ${top + 52} Q${x + w + 20} ${top + 62} ${x + w - 14} ${top + 62} H${x + 92}Z`} fill="#7d9793" />
            <path d={`M${x + 92} ${top + 61} H${x + w - 14} Q${x + w + 14} ${top + 61} ${x + w + 19} ${top + 54}`} stroke="#465f60" strokeWidth="4" fill="none" /><path d={`M${x + 92} ${top + 35} H${x + w - 14} Q${x + w + 18} ${top + 35} ${x + w + 18} ${top + 46}`} stroke="#7d9793" strokeWidth="2.5" fill="none" />
          </g>
        );
      })}
    </g>
  );
}

/** The bungalow in the rain, with flats where the sea used to be. */
export function Cover({ id }: { id: string }) {
  const wall = '#8fa096';
  const low = '#6d7f78';
  const glow = '#ffd68c';
  return (
    <g>
      <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#223238" /><stop offset="1" stopColor="#7d968f" /></linearGradient>
      <linearGradient id={`${id}-wet`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4b5f5a" /><stop offset="1" stopColor="#1f2d2e" /></linearGradient>
      <rect width="1600" height="900" fill={`url(#${id}-sky)`} />
      <g fill="#31464b" opacity="0.7"><ellipse cx="260" cy="70" rx="340" ry="60" /><ellipse cx="860" cy="30" rx="420" ry="60" /><ellipse cx="1420" cy="90" rx="330" ry="56" /></g>
      {/* The flats that went up between here and the sea, shoulder to shoulder, with trees in front. */}
      <Flats x={-40} y={262} w={250} lit={[6, 13]} /><Flats x={196} y={324} w={220} floors={4} lit={[5]} flip />
      <Flats x={1370} y={250} w={260} lit={[2, 9, 16]} flip /><Flats x={1176} y={318} w={220} floors={4} lit={[7]} />
      <g fill="#375250">{range(11).map((i) => <ellipse key={i} cx={1200 + i * 42} cy={606 + (i % 3) * 16} rx="54" ry="44" />)}{range(10).map((i) => <ellipse key={`l${i}`} cx={-10 + i * 44} cy={614 + (i % 3) * 14} rx="52" ry="42" />)}</g>
      <Palm x={250} y={680} h={420} lean={-40} fill="#1f3435" /><Palm x={1390} y={690} h={460} lean={46} fill="#1f3435" />

      {/* The house: tiles, shutters, a deep veranda. */}
      <path d="M430 420 V250 H1170 V420Z" fill={wall} /><path d="M430 250 H1170 V286 H430Z" fill="#203034" opacity="0.35" />
      <path d="M376 262 L500 140 H1100 L1224 262Z" fill="#8a4a3c" /><path d="M500 140 H1100" stroke="#b56a54" strokeWidth="10" strokeLinecap="round" /><path d={`${range(25).map((i) => `M${500 + i * 25} 140 L${376 + i * 35.3} 262`).join(' ')} M470 170 H1130 M438 202 H1162 M406 234 H1194`} stroke="#5f3029" strokeWidth="3.5" /><path d="M370 260 H1230 V274 H370Z" fill={PAPER} />
      {[480, 640, 890, 1050].map((x) => <g key={x}><path d={`M${x - 8} 402 V306 h86 V402Z`} fill={PAPER} /><path d={`M${x} 396 V314 h70 V396Z`} fill="#2f5d4c" /><path d={`${range(7).map((i) => `M${x + 5} ${322 + i * 11} h26 M${x + 39} ${322 + i * 11} h26`).join(' ')}`} stroke="#5f9179" strokeWidth="4" /><path d={`M${x + 35} 314 V396`} stroke="#17332a" strokeWidth="3" /></g>)}
      <path d="M762 402 V300 q38 -22 76 0 V402Z" fill={PAPER} /><path d="M772 396 V306 q28 -14 56 0 V396Z" fill="#3f5a5c" /><path d="M800 298 V396 M772 344 H828" stroke={PAPER} strokeWidth="5" />
      <path d="M360 470 L420 408 H1180 L1240 470Z" fill="#7a4136" /><path d={range(33).map((i) => `M${420 + i * 23.7} 408 L${360 + i * 27.5} 470`).join(' ')} stroke="#552a24" strokeWidth="3" /><path d="M354 468 H1246 V484 H354Z" fill={PAPER} />
      <path d="M390 484 H1210 V690 H390Z" fill={low} /><path d="M390 484 H1210 V530 H390Z" fill="#1a2628" opacity="0.4" />
      {[450, 1046].map((x) => <g key={x}><path d={`M${x - 8} 640 V526 h122 V640Z`} fill={PAPER} /><path d={`M${x} 634 V534 h106 V634Z`} fill={glow} /><path d={`M${x + 53} 534 V634 M${x} 570 h106`} stroke={PAPER} strokeWidth="6" /></g>)}
      <path d="M600 690 V526 h84 V690Z M916 690 V526 h84 V690Z" fill={PAPER} /><path d="M609 690 V535 h66 V690Z M925 690 V535 h66 V690Z" fill="#c9995c" /><path d="M642 535 V690 M958 535 V690 M609 610 h66 M925 610 h66" stroke={PAPER} strokeWidth="5" />
      <path d="M736 690 V524 q64 -34 128 0 V690Z" fill={TEAK_DARK} /><path d="M750 690 V534 q50 -24 100 0 V690Z" fill={glow} /><path d="M750 690 V534 q14 -8 30 -12 V690Z" fill={TEAK} />
      {/* Through the front door: a hat stand and something large and pale. */}
      <path d="M824 688 V596 M824 612 q-12 0 -12 -12 M824 612 q12 0 12 -12" stroke={TEAK_DARK} strokeWidth="6" fill="none" /><Bundle x={802} y={688} s={0.13} />
      <Glow id={`${id}-porch`} x={800} y={540} r={330} o={0.75} />
      {[390, 540, 700, 884, 1044, 1194].map((x) => <g key={x}><path d={`M${x - 11} 484 h32 v14 h-32Z`} fill={PAPER} /><path d={`M${x - 5} 498 h20 V676 h-20Z`} fill="#c9d2c6" /><path d={`M${x + 8} 498 h7 V676 h-7Z`} fill="#94a59c" /><path d={`M${x - 11} 676 h32 v16 h-32Z`} fill={PAPER} /></g>)}
      <path d="M410 634 H690 M914 634 H1194" stroke={PAPER} strokeWidth="8" /><path d={range(13).map((i) => `M${422 + i * 21} 638 v50 M${926 + i * 21} 638 v50`).join(' ')} stroke="#c9d2c6" strokeWidth="6" />
      <path d="M370 690 H1230 V708 H370Z" fill="#b7c3b8" /><path d="M690 706 H910 L930 730 H670Z" fill="#9dada3" /><path d="M670 730 H930 L952 756 H648Z" fill="#879a91" />

      {/* A drive under water, with the lamps in it. */}
      <path d="M0 700 H370 V708 H648 L640 756 H960 L952 708 H1230 V700 H1600 V900 H0Z" fill={`url(#${id}-wet)`} />
      <path d="M0 690 Q120 640 240 676 Q340 650 380 700 L300 736 H0Z M1600 690 Q1500 636 1380 676 Q1270 650 1222 700 L1300 736 H1600Z" fill="#1f3a36" /><path d="M20 690 q40 -26 80 -4 M160 684 q40 -22 80 0 M1310 684 q40 -24 80 0 M1470 684 q44 -26 80 0" stroke="#416a5c" strokeWidth="6" fill="none" strokeLinecap="round" />
      <path d="M742 768 H858 L880 900 H720Z" fill="#ffd38a" opacity="0.32" /><path d="M700 800 h200 M676 838 h120 M830 838 h110 M650 876 h300 M480 790 h90 M1050 800 h120 M1100 860 h160 M300 810 h110" stroke="#c4d8d0" strokeWidth="3.5" opacity="0.45" strokeLinecap="round" />
      {range(11).map((i) => <ellipse key={i} className="ripple" style={{ animationDelay: `-${(i * 0.7) % 2.6}s` }} cx={(i * 367 + 90) % 1560 + 20} cy={776 + ((i * 53) % 110)} rx="26" ry="7" fill="none" stroke="#dcebe6" strokeWidth="2.5" />)}
      <Falling n={150} seed={1} o={0.35} />

      {/* An arrest, sharing an umbrella. */}
      <g transform="translate(1150 884) scale(0.68)">
        <Shadow x={90} y={2} rx={190} o={0.5} />
        <Constable />
        <g transform="translate(400 -640) scale(-1 1)"><FullBody look="baban" mood="calm" /></g>
        <path d="M172 -372 Q146 -400 164 -440" stroke="#c4ccce" strokeWidth="6" strokeDasharray="8 4" fill="none" /><path d="M154 -446 l28 8" stroke="#dfe6e7" strokeWidth="7" strokeLinecap="round" />
        <path d="M182 -486 V-770" stroke={TEAK_LIT} strokeWidth="9" /><path d="M182 -452 v14 q0 16 -14 14" stroke={TEAK_LIT} strokeWidth="9" fill="none" strokeLinecap="round" />
        <path d="M-140 -700 Q-110 -880 176 -900 Q470 -880 500 -700 Q450 -734 394 -702 Q340 -736 286 -702 Q232 -736 178 -702 Q124 -736 72 -702 Q20 -736 -34 -702 Q-88 -734 -140 -700Z" fill="#20262e" /><path d="M176 -898 Q60 -850 72 -702 M176 -898 Q290 -850 286 -702 M176 -898 Q-30 -860 -34 -702 M176 -898 Q390 -860 394 -702" stroke="#4a5866" strokeWidth="4" fill="none" /><path d="M176 -898 v-24" stroke="#20262e" strokeWidth="9" strokeLinecap="round" />
        <path d="M-68 -274 v30" stroke={INK} strokeWidth="5" /><Glow id={`${id}-lantern`} x={-68} y={-206} r={210} o={0.75} /><path d="M-90 -246 h44 l6 14 h-56Z M-94 -176 h52 v12 h-52Z" fill={INK} /><path d="M-90 -232 h44 v56 h-44Z" fill="#ffe2a0" /><path d="M-76 -232 v56 M-60 -232 v56" stroke={INK} strokeWidth="3.5" />
      </g>
      {/* The gate, close by. */}
      <path d="M0 900 V560 H92 V900Z" fill="#26383a" /><path d="M-10 540 H106 V564 H-10Z" fill="#3b5253" /><circle cx="46" cy="508" r="34" fill="#3b5253" /><path d="M92 640 H330 M92 860 H330" stroke="#18262a" strokeWidth="12" /><path d={range(7).map((i) => `M${116 + i * 34} 900 V${612 - i * 8} l0 -14`).join(' ')} stroke="#18262a" strokeWidth="9" strokeLinecap="round" />
      <path d="M22 610 h52 v34 h-52Z" fill={BRASS} /><path d="M30 622 h36 M36 632 h24" stroke="#5f4316" strokeWidth="3.5" />
      <Falling n={46} seed={5} o={0.55} long={62} />
    </g>
  );
}

/** A row of joined-up writing that says nothing, from x to about x + w. */
function lines(x: number, y: number, w: number, seed: number): string {
  let d = '';
  for (let at = x, word = 0; at < x + w - 20; word += 1) {
    const n = Math.min(3 + ((word * 5 + seed * 3) % 5), Math.floor((x + w - at) / 11));
    d += `M${at} ${y} ${range(n).map((i) => `q4 ${-5 - ((i * 7 + seed + word) % 4) * 3} 6 -1 q2 4 5 1`).join(' ')} `;
    at += n * 11 + 12;
  }
  return d;
}

/** His portrait on the stairs, with crape on the corner. */
export function Victim({ id }: { id: string }) {
  return (
    <g>
      <rect width="1600" height="900" fill="#3b4f4a" /><path d={range(30).map((i) => `M${i * 56 + 10} 0 V700`).join(' ')} stroke="#445b54" strokeWidth="16" />
      <Wainscot left={-20} right={1620} top={690} bottom={920} step={164} light={0.35} />
      <Glow id={`${id}-pool`} x={800} y={250} r={700} o={0.62} />
      <path d="M514 74 H1098 V672 H514Z" fill="#10181c" opacity="0.4" />
      <path d="M500 54 H1100 V656 H500Z" fill={BRASS} /><path d="M518 72 H1082 V638 H518Z" fill="#8a5f25" /><path d="M530 84 H1070 V626 H530Z" fill={BRASS_LIT} />
      <path d={range(18).map((i) => `M${514 + i * 34} 58 q8 10 16 0 M${514 + i * 34} 652 q8 -10 16 0`).join(' ')} stroke="#7a5220" strokeWidth="4" fill="none" />
      <clipPath id={`${id}-canvas`}><path d="M544 98 H1056 V612 H544Z" /></clipPath>
      <linearGradient id={`${id}-back`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#6f7f62" /><stop offset="1" stopColor="#262f2b" /></linearGradient>
      <path d="M544 98 H1056 V612 H544Z" fill={`url(#${id}-back)`} />
      <g clipPath={`url(#${id}-canvas)`}>
        <path d="M900 98 H1056 V612 H960 Q880 340 900 98Z" fill="#5f2a35" /><path d="M940 98 Q930 340 1000 612 M990 98 Q980 340 1040 612" stroke="#43202a" strokeWidth="9" fill="none" />
        <path d="M600 612 V360 Q604 300 660 296 H940 Q996 300 1000 360 V612Z" fill="#2f4a42" /><path d="M620 612 V372 Q624 322 670 318 H930 Q976 322 980 372 V612" stroke="#4b6d60" strokeWidth="6" fill="none" />
        <g transform="translate(518 124) scale(2.35)"><FullBody look="edulji" mood="calm" /></g>
        <path d="M544 98 L700 98 L560 612 H544Z" fill="#fff6dc" opacity="0.07" />
      </g>
      {/* Crape. */}
      <path d="M500 176 L622 54 H688 L500 242Z" fill="#17171c" /><path d="M500 192 L638 54 M500 226 L672 54" stroke="#3b3b46" strokeWidth="4" /><path d="M548 128 q-70 -34 -76 16 q10 34 76 -4 q8 74 44 66 q34 -20 -32 -74Z" fill="#17171c" stroke="#3b3b46" strokeWidth="4" /><path d="M540 140 L488 330 l22 -8 l14 18 L562 146Z" fill="#17171c" stroke="#3b3b46" strokeWidth="3" />
      {/* A shelf below: his spectacles, a boll of cotton, a lamp. */}
      <path d="M380 736 H1220 V764 H380Z" fill={TEAK_LIT} /><path d="M400 764 H1200 V780 H400Z" fill={TEAK_DARK} />
      <g fill="#dfeef0" fillOpacity="0.4" stroke={INK} strokeWidth="7"><ellipse cx="700" cy="712" rx="38" ry="22" /><ellipse cx="796" cy="712" rx="38" ry="22" /><path d="M736 706 q12 -12 24 0 M664 706 l-30 16 M832 706 l30 16" fill="none" /></g>
      <path d="M1000 736 Q990 670 1030 640" stroke="#6a4a2c" strokeWidth="7" fill="none" /><path d="M1030 640 l-34 20 l14 -30 l-20 -24 l34 8 l22 -26 l8 34 l32 10 l-30 18Z" fill="#7a5a36" /><g fill="#fbfaf4"><circle cx="1018" cy="606" r="24" /><circle cx="1054" cy="606" r="24" /><circle cx="1036" cy="582" r="24" /><circle cx="1036" cy="624" r="20" /></g>
      <path d="M470 736 q34 -20 68 0Z M484 728 q-14 -40 20 -48 q34 8 20 48Z" fill={BRASS} /><path d="M486 678 q-16 -54 6 -104 h24 q22 50 6 104Z" fill="#fff0c8" opacity="0.55" /><path d="M504 672 q-15 -28 0 -58 q15 30 0 58Z" fill="#ffb84a" />
    </g>
  );
}

/** The bed as it stands in the bedroom, seen close. */
export function Bed({ id }: { id: string }) {
  const { back, mid } = bedroom.paint(0.3, `${id}-room`);
  return (
    <g>
      <rect x="-80" y="-60" width="1760" height="1020" fill="#161c22" />
      <g transform="translate(-1455 -966) scale(2.75)">{back}{mid}</g>
      <Glow id={`${id}-spot`} x={800} y={500} r={620} o={0.5} />
      <radialGradient id={`${id}-dark`} gradientUnits="userSpaceOnUse" cx="800" cy="440" r="900"><stop offset="0.3" stopColor="#0c1417" stopOpacity="0" /><stop offset="1" stopColor="#0c1417" stopOpacity="0.94" /></radialGradient>
      <rect x="-80" y="-60" width="1760" height="1020" fill={`url(#${id}-dark)`} />
    </g>
  );
}

/** His will: a long paper with a great many clauses, sealed. Nothing on it can be read. */
export function Will({ id }: { id: string }) {
  const ink = '#33384e';
  return (
    <g>
      <linearGradient id={`${id}-desk`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#7a4e30" /><stop offset="1" stopColor="#3a251a" /></linearGradient>
      <rect x="-80" y="-60" width="1760" height="1020" fill={`url(#${id}-desk)`} /><path d={range(9).map((i) => `M-80 ${40 + i * 108} Q500 ${10 + i * 108 + (i % 3) * 22} 900 ${46 + i * 108} T1680 ${30 + i * 108}`).join(' ')} stroke="#2c1a12" strokeWidth="3" fill="none" opacity="0.45" />
      <path d="M150 -60 H1420 V860 H150Z" fill="#33544a" /><path d="M150 -60 h20 V840 H1400 V-60 h20 V860 H150Z" fill={BRASS} opacity="0.45" /><path d="M150 860 v-110 l110 110Z M1420 860 v-110 l-110 110Z" fill={TEAK_DARK} />
      <Glow id={`${id}-lamp`} x={800} y={330} r={820} o={0.72} />

      {/* The lid of a deed box: black tin, brass corners, a handle. */}
      <g transform="translate(330 170) rotate(-9)">
        <path d="M-196 -170 H214 V176 H-196Z" fill="#10181c" opacity="0.45" /><path d="M-210 -190 H200 V156 H-210Z" fill="#23282d" /><path d="M-192 -172 H182 V138 H-192Z" fill="#30373d" stroke="#15191d" strokeWidth="4" /><path d="M-206 -186 H196" stroke="#66727a" strokeWidth="4" /><path d="M-168 -148 H158 V114 H-168Z" fill="none" stroke={BRASS} strokeWidth="4" opacity="0.8" />
        <path d="M-210 -190 h56 l-56 56Z M200 -190 h-56 l56 56Z M-210 156 h56 l-56 -56Z M200 156 h-56 l56 -56Z" fill={BRASS} /><path d="M-66 -20 h18 M48 -20 h18" stroke={BRASS} strokeWidth="22" strokeLinecap="round" /><path d="M-58 -20 Q-54 34 -5 36 Q44 34 58 -20" stroke={BRASS_LIT} strokeWidth="11" fill="none" strokeLinecap="round" />
      </g>

      {/* The paper, opened out of its three folds. */}
      <g transform="translate(812 330) rotate(4)">
        <path d="M-226 -420 H262 L250 372 H-232Z" fill="#10181c" opacity="0.42" />
        <path d="M-240 -440 H232 L226 -170 L234 96 L226 346 H-240 L-232 96 L-240 -170Z" fill="#f3e9cb" /><path d="M-240 -170 H226 L234 96 H-232Z" fill="#fbf4dc" /><path d="M-232 96 H234 L226 346 H-240Z" fill="#eadfbd" />
        <path d="M-240 -170 H226 M-232 96 H234" stroke="#c2b287" strokeWidth="4" /><path d="M-238 -164 H226 M-231 102 H233" stroke="#fffaea" strokeWidth="3" />
        <path d="M-176 -440 V346" stroke="#c98a80" strokeWidth="3" />
        {/* A heading with a flourish, then clause after clause. */}
        <path d="M-112 -262 q8 -52 34 -44 q18 14 -8 34 q-26 16 -10 24 q22 4 34 -26 q6 -22 18 -20 q6 14 -4 34 q10 10 22 -8 q10 -26 24 -18 q2 20 -8 30 q14 6 28 -16 q16 -36 26 -30 q4 26 -10 44 q18 6 34 -18 q14 -20 26 -12 q0 18 -8 26 q18 6 44 -14" stroke={ink} strokeWidth="7" fill="none" strokeLinecap="round" strokeLinejoin="round" /><path d="M-124 -218 Q0 -238 166 -222" stroke={ink} strokeWidth="3.5" fill="none" strokeLinecap="round" />
        <path d={range(16).filter((i) => i !== 1 && i !== 11).map((i) => lines(i % 5 === 2 ? -126 : -156, -190 + i * 25, i % 5 === 1 ? 200 : i % 5 === 2 ? 320 : 350, i + 1)).join(' ')} stroke={ink} strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.85" />
        <path d="M-150 278 q10 -44 28 -30 q6 24 -12 34 q24 8 38 -22 q14 -22 20 -4 q-4 22 8 20 q16 -6 24 -26 q14 -10 12 12 q8 14 30 -8 l34 -4" stroke={ink} strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" /><path d="M-160 298 H60" stroke="#a89a74" strokeWidth="2.5" />
        {/* Ribbon and wax. */}
        <path d="M130 214 L98 330 L122 318 L136 342 L160 226Z M150 214 L196 336 L172 326 L156 350 L132 226Z" fill="#8e2434" /><path d="M134 226 L112 318 M152 226 L180 322" stroke="#c0505c" strokeWidth="4" />
        <path d="M146 152 q22 -8 36 8 q26 4 26 28 q14 20 -4 36 q-2 26 -28 26 q-18 16 -36 2 q-26 2 -30 -22 q-20 -16 -6 -36 q-2 -26 22 -28 q8 -12 20 -14Z" fill="#a3201f" /><path d="M120 166 q-16 20 -8 44" stroke="#e0685c" strokeWidth="6" fill="none" strokeLinecap="round" /><circle cx="151" cy="204" r="31" fill="#8a1717" /><circle cx="151" cy="204" r="31" fill="none" stroke="#c43c34" strokeWidth="4" /><path d="M151 184 q14 12 0 38 q-14 -26 0 -38Z M130 200 q18 0 20 22 q-20 -2 -20 -22Z M172 200 q-18 0 -20 22 q20 -2 20 -22Z" fill="#cc4a40" />
      </g>

      {/* A fountain pen, its cap off, and spectacles. */}
      <g transform="translate(1130 470) rotate(-58)"><path d="M10 14 H290 l12 12 l-12 14 H36Z" fill="#10181c" opacity="0.4" /><path d="M66 -15 H286 Q304 0 286 15 H66Z" fill="#1d2f2b" /><path d="M72 -7 H282" stroke="#6d9488" strokeWidth="5" strokeLinecap="round" /><path d="M66 -13 L30 -10 V10 L66 13Z" fill="#101a18" /><path d="M30 -11 L-22 0 L30 11Z" fill={BRASS_LIT} /><path d="M-16 0 H12" stroke="#6e4318" strokeWidth="2.5" /><circle cx="14" r="3.5" fill="#6e4318" /><path d="M62 -16 h9 v32 h-9Z M270 -14 h8 v28 h-8Z" fill={BRASS} /></g>
      <g transform="translate(1352 392) rotate(-52)"><path d="M-72 -13 H64 V13 H-72 Q-86 0 -72 -13Z" fill="#10181c" opacity="0.4" transform="translate(8 14)" /><path d="M-72 -17 H64 V17 H-72 Q-88 0 -72 -17Z" fill="#1d2f2b" /><path d="M-66 -8 H58" stroke="#6d9488" strokeWidth="5" /><path d="M56 -18 h12 v36 h-12Z M-30 -22 h92 v7 h-92Z" fill={BRASS} /></g>
      <g transform="translate(414 520) rotate(-14)" fill="none" stroke={INK} strokeWidth="9" strokeLinecap="round"><path d="M-52 30 a52 42 0 0 0 98 -4 M72 40 a52 42 0 0 0 52 -34" stroke="#10181c" strokeWidth="11" transform="translate(-26 14)" opacity="0.3" /><path d="M-112 -6 Q-124 -66 -92 -100 H44 M112 -6 Q124 -66 96 -108 H-40" stroke={BRASS} strokeWidth="6" /><ellipse cx="-62" rx="52" ry="42" fill="#dfeef0" fillOpacity="0.22" /><ellipse cx="62" rx="52" ry="42" fill="#dfeef0" fillOpacity="0.22" /><path d="M-10 -8 q10 -14 20 0" /><path d="M-88 -14 q12 -18 30 -18 M36 -14 q12 -18 30 -18" stroke="#fff6dc" strokeWidth="5" opacity="0.8" /></g>
      <radialGradient id={`${id}-dark`} gradientUnits="userSpaceOnUse" cx="810" cy="350" r="980"><stop offset="0.36" stopColor="#0c1417" stopOpacity="0" /><stop offset="1" stopColor="#0c1417" stopOpacity="0.92" /></radialGradient>
      <rect x="-80" y="-60" width="1760" height="1020" fill={`url(#${id}-dark)`} />
    </g>
  );
}

/** The night's work: a door, some drawers and a parcel. */
export function Night({ id }: { id: string }) {
  return (
    <g>
      <Room id={id} left={90} right={1510} top={60} bottom={590} wall="#2c4147" wallLow="#263a3f" side="#1b2a30" ceiling="#141f24" beams={false}>
        <Wainscot left={90} right={1510} top={380} bottom={590} step={94} light={-0.15} />
        <path d="M150 590 V250 H470 V590Z" fill="#1b1b1f" /><PulledDrawers x={170} y={266} w={280} h={316} n={4} light={0.05} pull={36} /><path d="M146 240 H474 V262 H146Z" fill="#5a4c42" />
        <g transform="translate(2510 0) scale(-1 1)">
        {/* The broken door, and the rain beyond it. */}
        <path d="M1120 596 V130 H1390 V596Z" fill="#12201f" /><RainGlass id={`${id}-out`} x={1136} y={146} w={238} h={450} light={0} seed={6} />
        <path d="M1250 152 L1410 120 V640 L1250 610Z" fill="#2a5545" /><path d="M1272 184 L1388 162 V350 L1272 356Z M1272 420 L1388 422 V594 L1272 574Z" fill="#336654" stroke="#152c25" strokeWidth="5" /><path d="M1250 330 L1268 346 L1264 370 L1278 384 L1268 402 V440 L1280 452 L1264 476 L1268 496 L1250 510Z" fill="#dfb87f" /><path d="M1266 392 h44 v54 h-44Z" fill="#14181b" /><circle cx="1292" cy="410" r="9" fill={BRASS_LIT} />
        </g>
      </Room>
      <Tiles id={id} y={590} size={112} a="#26373a" aFar="#33474a" b="#6f8283" bFar="#5f7274" line="#1c2a2c" />
      <path d="M1260 596 H1374 L1290 900 H700Z" fill="#b9d3cd" opacity="0.2" />
      <path d="M1160 640 l34 -8 l-8 12Z M1096 664 l40 6 l-34 6Z M1190 684 l28 -14 l2 12Z M1110 712 l36 -6 l-26 14Z" fill="#dfb87f" />
      <Glow id={`${id}-spot`} x={790} y={530} r={440} o={0.6} />
      <Bundle x={790} y={656} s={1.6} light={0.75} />
      <radialGradient id={`${id}-dark`} cx="0.5" cy="0.52" r="0.72"><stop offset="0.45" stopColor="#0c1417" stopOpacity="0" /><stop offset="1" stopColor="#0c1417" stopOpacity="0.7" /></radialGradient>
      <rect width="1600" height="900" fill={`url(#${id}-dark)`} />
    </g>
  );
}

/** All four of them, in the hall, as if for a photograph. */
export function People({ id }: { id: string }) {
  return (
    <g>
      <Room id={id} left={-20} right={1620} top={40} bottom={690} wall="#6b867d" wallLow="#5b746b" side="#49605a" ceiling="#3a443f" beams={false}>
        <Wainscot left={-20} right={1620} top={400} bottom={690} step={136} light={0.55} />
        <path d="M604 382 V100 H996 V382Z" fill={TEAK_DARK} /><RainGlass id={`${id}-win`} x={622} y={120} w={356} h={244} light={0.5} seed={3} /><path d="M740 120 V364 M860 120 V364 M622 200 H978" stroke={TEAK_DARK} strokeWidth="10" />
      </Room>
      <Tiles id={id} y={690} size={150} a="#465d57" aFar="#5f776e" b="#c9ccbd" bFar="#b1b9aa" line="#5b6c64" />
      <Pendant id={id} x={330} y={110} light={0.2} s={1.2} /><Pendant id={`${id}-b`} x={1270} y={110} light={0.2} s={1.2} />
      <g fill="none" stroke={TEAK_DARK} strokeLinecap="round"><path d="M1466 856 V250" strokeWidth="22" /><path d="M1466 780 Q1410 812 1398 862 M1466 780 Q1522 812 1534 862" strokeWidth="16" /><path d="M1466 330 Q1396 334 1392 262 M1466 330 Q1536 334 1540 262 M1466 276 Q1424 272 1424 220 M1466 276 Q1508 272 1508 220" strokeWidth="14" /></g>
      <path d="M1356 258 q38 -14 76 0 q-6 14 -38 14 q-32 0 -38 -14Z M1366 252 q0 -46 28 -46 q28 0 28 46Z" fill="#e6dcbc" />
      {([['dinbai', 250], ['caetano', 600], ['leela', 950], ['baban', 1290]] as const).map(([look, x], i) => <g key={look} className="opening-figure" style={{ '--n': i } as CSSProperties}><g transform={`translate(${x - 141} 116) scale(1.18)`}><Shadow x={120} y={634} rx={84} /><FullBody look={look} mood="calm" /></g></g>)}
      <circle cx="1466" cy="446" r="22" fill="none" stroke="#c4ccce" strokeWidth="8" /><path d="M1447 457 Q1430 456 1427 427" stroke="#c4ccce" strokeWidth="8" strokeDasharray="11 6" fill="none" />
    </g>
  );
}

/** A list, a lamp and a morning to get through. */
export function Job({ id }: { id: string }) {
  return (
    <g>
      <linearGradient id={`${id}-desk`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#8a5a36" /><stop offset="1" stopColor="#4a2f20" /></linearGradient>
      <rect width="1600" height="900" fill={`url(#${id}-desk)`} /><path d={range(9).map((i) => `M0 ${70 + i * 104} Q500 ${40 + i * 104 + (i % 3) * 22} 900 ${76 + i * 104} T1600 ${60 + i * 104}`).join(' ')} stroke="#3b2519" strokeWidth="3" fill="none" opacity="0.45" />
      <path d="M190 90 H1090 V850 H190Z" fill="#3f6455" /><path d="M190 90 h90 l-90 90Z M1090 90 h-90 l90 90Z M190 850 h90 l-90 -90Z M1090 850 h-90 l90 -90Z" fill={TEAK_DARK} />
      <Glow id={`${id}-lamp`} x={640} y={330} r={760} o={0.65} />
      {/* The list, top copy first. The margins are perfect. */}
      <g transform="translate(620 460) rotate(-5)">
        <path d="M-232 -322 H262 V354 H-232Z" fill="#10181c" opacity="0.35" /><path d="M-234 -330 H256 V344 H-234Z" fill="#c9cfc4" /><path d="M-240 -334 H250 V340 H-240Z" fill="#dfe2d6" /><path d="M-246 -340 H244 V334 H-246Z" fill="#fbf7ea" />
        <path d="M-130 -272 H128" stroke="#3a3c46" strokeWidth="17" strokeDasharray="22 5" /><path d="M-130 -252 H128" stroke="#3a3c46" strokeWidth="3" />
        {[0, 1, 2, 3].map((i) => <g key={i}><path d={`M-190 ${-176 + i * 82} h18`} stroke="#3a3c46" strokeWidth="11" /><path d={`M-150 ${-176 + i * 82} h${[250, 290, 310, 270][i]!}`} stroke="#5b5d68" strokeWidth="10" strokeDasharray={['58 9 34 9', '44 9 70 9', '30 9 52 9', '66 9 28 9'][i]} />{i > 1 && <path d={`M-150 ${-148 + i * 82} h${i * 50}`} stroke="#5b5d68" strokeWidth="10" strokeDasharray="42 9" />}</g>)}
        <path d="M-150 196 h220" stroke="#5b5d68" strokeWidth="10" strokeDasharray="30 9 54 9" /><path d="M20 276 q20 -44 34 0 q14 -28 28 0 q22 -34 40 -4 q26 6 60 -14" stroke="#33466e" strokeWidth="6" fill="none" strokeLinecap="round" />
        <path d="M206 -190 q24 -14 24 10 q-2 14 -14 20 v12" stroke="#a8322a" strokeWidth="9" fill="none" strokeLinecap="round" /><circle cx="216" cy="-128" r="6" fill="#a8322a" />
      </g>
      <g transform="translate(960 640) rotate(-38)"><path d="M-170 -13 H120 L166 0 L120 13 H-170Z" fill="#10181c" opacity="0.35" transform="translate(6 12)" /><path d="M-170 -13 H120 V13 H-170Z" fill="#a8322a" /><path d="M-170 -4 H120 V5 H-170Z" fill="#c9544a" /><path d="M120 -13 L166 0 L120 13Z" fill="#e0bf8c" /><path d="M150 -4.5 L166 0 L150 4.5Z" fill={INK} /><path d="M-190 -13 h24 v26 h-24Z" fill={BRASS} /></g>
      {/* An inspector's helmet. */}
      <ellipse cx="1330" cy="330" rx="226" ry="70" fill="#10181c" opacity="0.4" /><path d="M1120 306 Q1330 216 1540 306 Q1530 362 1330 366 Q1130 362 1120 306Z" fill="#cdbf98" /><path d="M1176 296 Q1170 96 1330 88 Q1490 96 1484 296 Q1330 350 1176 296Z" fill="#e8dcbb" /><path d="M1176 262 Q1330 318 1484 262 L1485 300 Q1330 354 1175 300Z" fill="#7d6a42" /><path d="M1332 88 Q1326 200 1330 286 M1250 112 Q1222 200 1232 280 M1412 112 Q1438 200 1428 280" stroke="#c4b58b" strokeWidth="5" fill="none" /><path d="M1306 90 q24 -22 48 0 l4 12 h-56Z" fill="#cdbf98" /><path d="M1330 236 l22 18 l-8 30 h-28 l-8 -30Z" fill={BRASS_LIT} stroke="#7a5220" strokeWidth="4" />
      {/* Tea, and a watch that says nine. */}
      <ellipse cx="1240" cy="640" rx="120" ry="112" fill="#10181c" opacity="0.35" /><circle cx="1230" cy="622" r="112" fill="#f4f1e6" /><circle cx="1230" cy="622" r="98" fill="none" stroke="#4f6f8f" strokeWidth="6" /><circle cx="1230" cy="622" r="66" fill="#fffdf4" stroke="#c9c5b4" strokeWidth="4" /><circle cx="1230" cy="622" r="54" fill="#a5683a" /><path d="M1200 600 q18 -20 44 -14" stroke="#cf9a68" strokeWidth="8" fill="none" strokeLinecap="round" /><path d="M1292 600 q46 -14 48 18 q-6 30 -48 20" stroke="#fffdf4" strokeWidth="16" fill="none" />
      <path d="M1452 640 Q1520 560 1600 600" stroke={BRASS} strokeWidth="9" strokeDasharray="13 6" fill="none" /><circle cx="1430" cy="730" r="92" fill="#10181c" opacity="0.35" /><circle cx="1420" cy="716" r="92" fill={BRASS} /><circle cx="1420" cy="716" r="76" fill="#fbf7ea" /><path d="M1408 616 h24 v18 h-24Z" fill={BRASS_LIT} /><path d={range(12).map((i) => { const a = (i * Math.PI) / 6; return `M${1420 + Math.sin(a) * 68} ${716 - Math.cos(a) * 68} L${1420 + Math.sin(a) * 56} ${716 - Math.cos(a) * 56}`; }).join(' ')} stroke={INK} strokeWidth="6" /><path d="M1420 716 H1382 M1420 716 V664" stroke={INK} strokeWidth="8" strokeLinecap="round" /><circle cx="1420" cy="716" r="7" fill={INK} />
    </g>
  );
}
