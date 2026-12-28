// The streets an arrest can end in. Scenery only: the ground is at y = 800, and the middle is left quiet for the people.
import { blend } from '../scene/light.ts';
import { BRASS, BRASS_LIT, Flame, SkyFill, Toran, WOOD, WOOD_DARK, WOOD_LIT, range } from '../scene/bits.tsx';
import { CAR, WALK, play } from './timing.ts';

/** Outside the wada at first light: the lane, the big door, wedding flowers still up. */
export function WadaStreet({ id }: { id: string }) {
  return (
    <g>
      <SkyFill id={id} light={0.12} height={420} />
      <radialGradient id={`${id}-dawn`}><stop offset="0" stopColor="#ffe9bd" stopOpacity="0.95" /><stop offset="0.3" stopColor="#ffd9a0" stopOpacity="0.5" /><stop offset="1" stopColor="#ffb98a" stopOpacity="0" /></radialGradient><circle cx="1360" cy="290" r="320" fill={`url(#${id}-dawn)`} />
      <path d="M1180 420 V300 h70 v-34 h90 v50 h60 l50 -44 l50 44 h60 v-26 h140 V420Z" fill="#6f6a8c" /><path d="M1270 330 h16 v22 h-16Z M1550 320 h18 v24 h-18Z M1600 320 h18 v24 h-18Z" fill="#ffcf86" />
      <path d="M-80 720 V210 H1200 V720Z" fill="#a98468" /><path d="M-80 470 H1200 V720 H-80Z" fill="#8d6655" /><path d="M1200 720 V390 H1680 V720Z" fill="#96735f" /><path d="M1190 380 H1680 V402 H1190Z" fill="#6d4c40" />
      {/* Tiles and eaves. */}
      <path d="M-80 214 V110 H1140 L1236 214Z" fill="#7c3b2e" /><path d={range(38).map((i) => `M${-80 + i * 33} 110 L${-80 + i * 35.4} 214`).join(' ')} stroke="#552620" strokeWidth="4" /><path d="M-80 146 H1174 M-80 180 H1206" stroke="#552620" strokeWidth="4" /><path d="M-80 110 H1140" stroke="#a4583f" strokeWidth="9" /><path d="M-80 212 H1236 V228 H-80Z" fill={WOOD_DARK} />
      {/* Upstairs windows, one of them lit. */}
      {range(6).map((i) => {
        const x = 20 + i * 200;
        return (
          <g key={i}>
            <path d={`M${x - 10} 404 V282 Q${x + 48} 244 ${x + 106} 282 V404Z`} fill={WOOD_DARK} /><path d={`M${x} 398 V288 Q${x + 48} 258 ${x + 96} 288 V398Z`} fill={i === 4 ? '#ffce7c' : '#2a2742'} />
            {i !== 4 && <path d={`M${x} 398 V288 Q${x + 20} 274 ${x + 44} 271 V398Z`} fill={WOOD} />}
            <path d={`M${x + 48} 270 V398 M${x} 336 H${x + 96}`} stroke={WOOD_DARK} strokeWidth="5" /><path d={`M${x - 16} 402 h128 v14 h-128Z`} fill={WOOD_LIT} />
          </g>
        );
      })}
      <path d="M-80 448 H1200 V472 H-80Z" fill={WOOD} /><path d="M-80 448 H1200 V454 H-80Z" fill={WOOD_LIT} />
      {/* The front door, studded with brass, one leaf standing open on the lit passage. */}
      <path d="M262 720 V520 Q262 478 304 478 H516 Q558 478 558 520 V720Z" fill={WOOD_DARK} /><path d="M282 720 V528 Q284 498 314 498 H506 Q536 498 538 528 V720Z" fill="#e0a253" />
      <path d="M282 720 V528 Q284 498 314 498 H408 V720Z" fill={WOOD} /><path d="M538 720 V528 Q536 498 506 498 L496 720Z" fill="#46291c" />{range(4).map((r) => range(3).map((c) => <circle key={`${r}${c}`} cx={306 + c * 38} cy={540 + r * 48} r="6" fill={BRASS} />))}
      <Toran from={266} to={554} y={482} sag={28} size={8} />
      {[640, 760, 1000].map((x) => <g key={x}><path d={`M${x} 640 V540 h84 v100Z`} fill="#3a2b3c" /><path d={`${range(6).map((i) => `M${x + 8 + i * 14} 540 v100`).join(' ')}`} stroke={WOOD_LIT} strokeWidth="5" /><path d={`M${x - 8} 640 h100 v12 h-100Z`} fill={WOOD_LIT} /></g>)}
      <path d="M-80 690 H1680 V746 H-80Z" fill="#6d4c44" /><path d="M250 700 H570 V728 H250Z M232 726 H588 V746 H232Z" fill="#b59a86" />
      <Flame x={244} y={700} light={0.2} s={0.8} /><Flame x={578} y={700} light={0.2} s={0.8} />
      {/* The lane. */}
      <linearGradient id={`${id}-lane`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8a7480" /><stop offset="1" stopColor="#4a3d54" /></linearGradient>
      <path d="M-80 744 H1680 V960 H-80Z" fill={`url(#${id}-lane)`} /><path d="M-80 744 H1680 v10 H-80Z" fill="#140d1c" opacity="0.25" />
      <path d="M-80 786 H1680 M-80 842 H1680" stroke="#57475e" strokeWidth="3" opacity="0.6" /><path d={range(18).map((i) => `M${-60 + i * 100} 754 l${-14 + (i % 3) * 6} 32 M${-20 + i * 104} 786 l${-18 + (i % 4) * 6} 56`).join(' ')} stroke="#57475e" strokeWidth="3" opacity="0.5" />
      <path d="M700 754 H1680 V800 H860Z" fill="#ffd19a" opacity="0.2" />
      <g fill="#e2711f">{range(9).map((i) => <path key={i} d={`M${180 + ((i * 67) % 460)} ${764 + ((i * 29) % 40)} q8 -7 16 0 q-8 6 -16 0Z`} fill={i % 3 ? '#e2711f' : '#f2bb2c'} />)}</g>
    </g>
  );
}

function Palm({ x, y, h, lean }: { x: number; y: number; h: number; lean: number }) {
  const [tx, ty] = [x + lean, y - h];
  return (
    <g fill="#24393c">
      <path d={`M${x - 11} ${y} Q${x + lean * 0.2} ${y - h * 0.5} ${tx - 6} ${ty} h12 Q${x + lean * 0.2 + 20} ${y - h * 0.5} ${x + 13} ${y}Z`} />
      {[[-160, 46], [-124, -24], [-60, -66], [34, -60], [112, -22], [150, 44], [-84, 98], [90, 98]].map(([dx, dy], i) => <path key={i} d={`M${tx} ${ty} Q${tx + dx! * 0.55} ${ty + dy! - 48} ${tx + dx!} ${ty + dy!} Q${tx + dx! * 0.6} ${ty + dy! - 6} ${tx} ${ty}Z`} />)}
    </g>
  );
}

/** A bungalow in the monsoon: tiled roof, deep veranda, lamps in the wet drive. */
export function BungalowDrive({ id }: { id: string }) {
  const cream = '#d9dccb';
  return (
    <g>
      <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#31454c" /><stop offset="1" stopColor="#8fa6a0" /></linearGradient>
      <rect x="-80" y="-60" width="1760" height="800" fill={`url(#${id}-sky)`} />
      <g fill="#3b5157" opacity="0.7"><ellipse cx="240" cy="60" rx="380" ry="66" /><ellipse cx="900" cy="20" rx="440" ry="60" /><ellipse cx="1430" cy="86" rx="340" ry="58" /></g>
      <Palm x={110} y={700} h={470} lean={50} /><Palm x={1500} y={700} h={500} lean={-46} />
      <path d="M-80 720 V560 Q40 480 130 556 Q200 500 300 560 V720Z M1300 720 V560 Q1400 490 1470 552 Q1580 490 1680 560 V720Z" fill="#35504a" />
      {/* The house. */}
      <path d="M330 420 V250 H1270 V420Z" fill="#8fa096" /><path d="M270 264 L400 130 H1200 L1330 264Z" fill="#8a4a3c" /><path d={range(27).map((i) => `M${400 + i * 30.8} 130 L${270 + i * 40.8} 264`).join(' ')} stroke="#5f3029" strokeWidth="4" /><path d="M368 164 H1232 M334 198 H1266 M300 232 H1300" stroke="#5f3029" strokeWidth="4" /><path d="M400 130 H1200" stroke="#b56a54" strokeWidth="10" strokeLinecap="round" /><path d="M262 262 H1338 V276 H262Z" fill={cream} />
      {[390, 560, 740, 920, 1100].map((x, i) => <g key={x}><path d={`M${x - 8} 398 V300 h116 V398Z`} fill={cream} /><path d={`M${x} 392 V308 h100 V392Z`} fill={i === 2 ? '#ffd68c' : '#2f5d4c'} /><path d={i === 2 ? `M${x + 50} 308 V392 M${x} 350 h100` : `${range(7).map((k) => `M${x + 6} ${318 + k * 11} h38 M${x + 56} ${318 + k * 11} h38`).join(' ')}`} stroke={i === 2 ? cream : '#5f9179'} strokeWidth="4" /></g>)}
      <path d="M250 476 L320 408 H1280 L1350 476Z" fill="#7a4136" /><path d={range(33).map((i) => `M${320 + i * 30} 408 L${250 + i * 34.4} 476`).join(' ')} stroke="#552a24" strokeWidth="3" /><path d="M242 474 H1358 V492 H242Z" fill={cream} />
      <path d="M290 492 H1310 V690 H290Z" fill="#6d7f78" /><path d="M290 492 H1310 V536 H290Z" fill="#1a2628" opacity="0.4" />
      {[370, 540, 1010, 1170].map((x) => <g key={x}><path d={`M${x - 8} 648 V544 h112 V648Z`} fill={cream} /><path d={`M${x} 640 V552 h96 V640Z`} fill="#ffd68c" /><path d={`M${x + 48} 552 V640 M${x} 590 h96`} stroke={cream} strokeWidth="6" /></g>)}
      <path d="M716 690 V536 q84 -36 168 0 V690Z" fill="#33241f" /><path d="M732 690 V546 q68 -26 136 0 V690Z" fill="#ffd68c" /><path d="M732 690 V546 q22 -9 46 -13 V690Z" fill="#6a4329" />
      {[310, 480, 666, 910, 1110, 1270].map((x) => <g key={x}><path d={`M${x} 492 h22 V690 h-22Z`} fill={cream} /><path d={`M${x + 14} 492 h8 V690 h-8Z`} fill="#94a59c" /></g>)}
      <path d="M270 688 H1330 V708 H270Z" fill="#b7c3b8" /><path d="M660 706 H940 L964 728 H636Z" fill="#9dada3" />
      {/* The drive, under water. */}
      <linearGradient id={`${id}-wet`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5d726d" /><stop offset="1" stopColor="#2a3a3c" /></linearGradient>
      <path d="M-80 708 H1680 V960 H-80Z" fill={`url(#${id}-wet)`} /><path d="M-80 700 Q60 660 200 694 Q280 680 330 716 L240 748 H-80Z M1680 700 Q1540 660 1400 694 Q1320 680 1270 716 L1360 748 H1680Z" fill="#2c4a43" />
      <path d="M740 728 H860 L900 940 H700Z" fill="#ffd38a" opacity="0.26" /><path d="M380 760 h130 M1090 770 h150 M560 800 h90 M960 820 h170 M250 836 h200 M700 860 h230 M1240 850 h160" stroke="#c4d8d0" strokeWidth="4" opacity="0.4" strokeLinecap="round" />
      {/* Gate post and lamp. */}
      <path d="M60 760 V520 H150 V760Z" fill="#33484a" /><path d="M48 502 H162 V524 H48Z" fill="#4b6464" /><path d="M86 502 v-44 h38 v44Z" fill="#ffe2a0" /><path d="M80 458 h50 l-25 -24Z" fill="#26383a" /><circle cx="105" cy="478" r="70" fill="#ffd590" opacity="0.16" /><path d="M78 566 h54 v34 h-54Z" fill={BRASS_LIT} /><path d="M86 580 h38 M92 590 h26" stroke="#5f4316" strokeWidth="3.5" />
    </g>
  );
}

/** Rain across the whole picture. It falls for as long as the scene is outside, then hangs still. */
export function Rain({ moving }: { moving?: boolean }) {
  const lines = (n: number, seed: number, long: number) => range(n).map((i) => `M${((i * 137 + seed * 71) % 1700) - 40} ${((i * 211 + seed * 97) % 1060) - 90} l${-long * 0.25} ${long}`).join(' ');
  const falling = (ms: number) => (moving ? play('rain', WALK.from, ms, 'linear', Math.ceil((CAR.to - WALK.from) / ms)) : undefined);
  return (
    <g stroke={blend('#dcebe6', '#ffffff', 0.2)} strokeLinecap="round">
      <path d={lines(110, 1, 40)} strokeWidth="2" opacity="0.32" style={falling(420)} /><path d={lines(38, 5, 72)} strokeWidth="3" opacity="0.42" style={falling(300)} />
    </g>
  );
}
