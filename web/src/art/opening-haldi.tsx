// The opening pictures of Haldi Night. The captions lie over the bottom third, so each subject sits above it.
import type { CSSProperties } from 'react';
import { BRASS, BRASS_LIT, Box, Floor, Shadow, Strand, Toran, WOOD, WOOD_DARK, WOOD_LIT, range } from '../scene/bits.tsx';
import { blend } from '../scene/light.ts';
import { courtyard } from '../scene/places/courtyard.tsx';
import { study } from '../scene/places/study.tsx';
import { FullBody } from './Portrait.tsx';

const NIGHT = '#0d0a18';
const INK = '#27283a';
const KHAKI = '#a8905c';

/** Light lying on things, fading out to nothing. */
function Pool({ id, x, y, rx, ry = rx, o = 0.6, tint = '#ffbe5c' }: { id: string; x: number; y: number; rx: number; ry?: number; o?: number; tint?: string }) {
  return (
    <g>
      <radialGradient id={id}><stop offset="0" stopColor={tint} stopOpacity={o} /><stop offset="0.45" stopColor={tint} stopOpacity={o * 0.36} /><stop offset="1" stopColor={tint} stopOpacity="0" /></radialGradient>
      <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={`url(#${id})`} />
    </g>
  );
}

/** Darkness everywhere but round one point. */
function Dark({ id, x, y, r, o = 0.85, clear = 0.25 }: { id: string; x: number; y: number; r: number; o?: number; clear?: number }) {
  return (
    <g>
      <radialGradient id={id} gradientUnits="userSpaceOnUse" cx={x} cy={y} r={r}><stop offset={clear} stopColor={NIGHT} stopOpacity="0" /><stop offset="1" stopColor={NIGHT} stopOpacity={o} /></radialGradient>
      <rect x="-80" y="-60" width="1760" height="1020" fill={`url(#${id})`} />
    </g>
  );
}

/** A clay lamp about 60 wide, standing on the origin. `glow` is the id of a gradient to light it with; without one it is out. */
function Diya({ x, y, s = 1, glow }: { x: number; y: number; s?: number; glow?: string }) {
  const lit = glow !== undefined;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cy="1" rx="34" ry="6" fill={NIGHT} opacity="0.5" />{lit && <circle cx="24" cy="-36" r="96" fill={`url(#${glow})`} />}
      <path d="M-30 -20 Q-26 2 0 2 Q24 2 34 -22Z" fill={lit ? '#a8532f' : '#4a3038'} /><path d="M-30 -20 Q-6 -30 34 -22 Q8 -10 -30 -20Z" fill={lit ? '#e39a4c' : '#2a1c28'} />
      {lit ? <g className="flicker"><path d="M24 -54 Q35 -34 24 -23 Q13 -34 24 -54Z" fill="#ffb13d" /><path d="M24 -42 Q29 -32 24 -26 Q19 -32 24 -42Z" fill="#fff0b8" /></g> : <path d="M26 -24 l3 -6" stroke="#17111e" strokeWidth="3" strokeLinecap="round" />}
    </g>
  );
}

type GuestKind = 'saree' | 'kurta' | 'dance' | 'clap';

/** A guest against the light, 600 tall, feet on the origin. `flip` turns the lit side to the left. */
function Guest({ x, y, s, kind, tone, second, flip = false }: { x: number; y: number; s: number; kind: GuestKind; tone: string; second: string; flip?: boolean }) {
  const skin = '#5a3026';
  const rim = '#ffb35a';
  const arm = (d: string, w = 26) => <><path d={d} stroke={skin} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none" /></>;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <ellipse rx="104" ry="13" fill={NIGHT} opacity="0.45" />
      {kind === 'dance' && arm('M-62 -470 Q-128 -540 -104 -640')}
      {kind === 'kurta' ? (
        <g>
          <path d="M-62 -200 L-50 -8 H-10 L-2 -190Z M62 -200 L50 -8 H10 L2 -190Z" fill={second} /><path d="M-60 -4 q8 -14 44 -8 v12 h-44Z M60 -4 q-8 -14 -44 -8 v12 h44Z" fill={NIGHT} />
          <path d="M-26 -522 Q-88 -508 -94 -440 L-78 -330 L-84 -160 Q0 -146 84 -160 L78 -330 L94 -440 Q88 -508 26 -522Z" fill={tone} />
          <path d="M-86 -462 Q-116 -380 -100 -276 M88 -462 Q122 -400 70 -330 L26 -352" stroke={tone} strokeWidth="36" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M0 -520 V-170" stroke={second} strokeWidth="5" /><path d="M84 -160 L79 -330 M95 -450 Q88 -508 34 -520" stroke={rim} strokeWidth="7" fill="none" strokeLinecap="round" opacity="0.85" />
          <ellipse cx="-100" cy="-256" rx="15" ry="20" fill={skin} /><ellipse cx="20" cy="-354" rx="17" ry="14" fill={skin} />
        </g>
      ) : (
        <g>
          <path d="M-24 -518 Q-70 -504 -76 -440 Q-80 -370 -52 -310 Q-78 -150 -96 -4 Q0 12 96 -4 Q80 -150 56 -310 Q80 -370 76 -440 Q70 -504 24 -518Z" fill={tone} />
          <path d="M-54 -310 Q-20 -160 -34 2 M-12 -300 Q14 -160 4 4 M26 -306 Q48 -150 44 2" stroke={second} strokeWidth="5" fill="none" opacity="0.7" /><path d="M-95 -20 Q0 -4 95 -20 V-4 Q0 12 -96 -4Z" fill={second} />
          <path d="M-54 -320 Q-14 -420 26 -518 Q74 -506 78 -430 Q36 -330 -44 -292Z" fill={second} />
          <path d="M96 -6 Q80 -150 57 -310 Q81 -370 77 -440 Q70 -504 30 -517" stroke={rim} strokeWidth="7" fill="none" strokeLinecap="round" opacity="0.85" />
          {kind === 'saree' && arm('M-70 -462 Q-104 -390 -62 -330 L6 -350')}
          {kind === 'clap' && <>{arm('M-68 -462 Q-90 -380 -10 -404 L44 -440')}{arm('M68 -462 Q110 -390 54 -438')}</>}
          {kind === 'dance' && <>{arm('M66 -470 Q130 -520 112 -628')}<path d="M-108 -626 h22 M100 -616 h24" stroke={BRASS_LIT} strokeWidth="7" /></>}
        </g>
      )}
      <path d="M-15 -548 h30 v36 q-15 12 -30 0Z" fill={skin} />
      <ellipse cy="-572" rx="33" ry="41" fill={skin} /><path d="M12 -536 Q34 -550 33 -580" stroke={rim} strokeWidth="6" fill="none" strokeLinecap="round" />
      <path d="M-35 -562 Q-42 -620 0 -620 Q40 -620 34 -574 Q22 -596 4 -596 Q-22 -594 -35 -562Z" fill="#1b1016" />
      {kind !== 'kurta' && <><circle cx="-38" cy="-576" r="22" fill="#1b1016" /><path d="M-56 -586 Q-40 -606 -20 -596" stroke="#f3e0b8" strokeWidth="9" strokeDasharray="7 3" fill="none" /></>}
    </g>
  );
}

/** The house round the yard, as it is in the game, at night. */
function Yard({ id, light = 0 }: { id: string; light?: number }) {
  const { far, back } = courtyard.paint(light, id);
  return <g>{far}{back}<path d="M1442 366 H1550 V596 H1442Z" fill={blend('#1b1430', '#3d2a34', light)} /></g>;
}

/** The near pillars, one each side, in shade. */
const Pillars = () => <path d="M-80 -60 H44 L30 120 Q70 140 34 170 L30 760 Q52 780 56 800 L60 960 H-80Z M1680 -60 H1556 L1570 120 Q1530 140 1566 170 L1570 760 Q1548 780 1544 800 L1540 960 H1680Z" fill="#150e1c" />;

/** The haldi: a yard full of lamps and people, and the bowl they have come for. */
export function Haldi({ id }: { id: string }) {
  const bowl = 610;
  return (
    <g>
      <Yard id={`${id}-yard`} />
      <Floor id={id} y={608} far="#6b4448" near="#2a1a2c" line="#1b1222" cols={11} rows={5} />
      <rect x="-80" y="-60" width="1760" height="1020" fill="#1a0d22" opacity="0.38" />
      <Pool id={`${id}-warm`} x={800} y={470} rx={860} ry={470} o={0.62} tint="#ff9a3c" />
      {/* Lanterns on their chains. */}
      {[[250, 200], [560, 150], [1040, 150], [1350, 200]].map(([x, y], i) => (
        <g key={x}>
          <path d={`M${x} -60 V${y! - 34}`} stroke={BRASS} strokeWidth="3" /><Pool id={`${id}-lantern${i}`} x={x!} y={y!} rx={190} o={0.6} />
          <path d={`M${x! - 20} ${y! - 24} L${x} ${y! - 42} L${x! + 20} ${y! - 24}Z M${x! - 18} ${y! + 24} h36 l-8 10 h-20Z`} fill={BRASS} /><path d={`M${x! - 20} ${y! - 24} h40 l4 24 l-6 24 h-36 l-6 -24Z`} fill="#ffe7a8" /><path d={`M${x! - 7} ${y! - 24} v48 M${x! + 7} ${y! - 24} v48`} stroke={BRASS} strokeWidth="3" />
        </g>
      ))}
      {/* Guests: the far ones first. */}
      {([[660, 630, 0.42, 'clap', '#7a2f3a', '#c9772c', false], [742, 624, 0.4, 'kurta', '#a8584a', '#4a3030', false], [866, 624, 0.4, 'saree', '#7a3a68', '#d08a34', true], [944, 630, 0.42, 'dance', '#8a3c22', '#dc9a34', true],
        [90, 690, 0.53, 'kurta', '#6d4a50', '#38242e', false], [210, 668, 0.49, 'saree', '#7a3350', '#c08030', false], [330, 684, 0.52, 'dance', '#a05a1e', '#6d2030', false], [452, 660, 0.47, 'kurta', '#b98a52', '#5a3a30', false], [560, 648, 0.45, 'saree', '#5e2f5a', '#c9862e', false],
        [1046, 648, 0.45, 'kurta', '#6a5470', '#33222e', true], [1150, 662, 0.48, 'clap', '#b0662a', '#6a2432', true], [1268, 684, 0.52, 'saree', '#b04a62', '#d9982c', true], [1390, 670, 0.49, 'dance', '#8a2c40', '#d08a30', true], [1510, 692, 0.53, 'kurta', '#8f4a5c', '#432c30', true],
      ] as const).map(([x, y, s, kind, tone, second, flip]) => <Guest key={x} x={x} y={y} s={s} kind={kind} tone={tone} second={second} flip={flip} />)}

      {/* The bowl on its low stool. */}
      <Pool id={`${id}-glow`} x={800} y={bowl - 40} rx={420} ry={250} o={0.7} tint="#ffc24a" />
      <ellipse cx="800" cy="806" rx="330" ry="40" fill={NIGHT} opacity="0.55" />
      <path d="M560 742 H1040 L1064 772 H536Z" fill={WOOD_LIT} /><path d="M536 772 H1064 V796 H536Z" fill={WOOD} /><path d="M566 796 h40 l-6 26 h-28Z M994 796 h40 l-6 26 h-28Z" fill={WOOD_DARK} /><path d="M556 784 H1044" stroke={BRASS} strokeWidth="4" strokeDasharray="14 10" />
      <linearGradient id={`${id}-brass`} x1="0" x2="1"><stop offset="0" stopColor="#6e4318" /><stop offset="0.3" stopColor="#f0c566" /><stop offset="0.55" stopColor="#b97c2a" /><stop offset="1" stopColor="#573314" /></linearGradient>
      <path d={`M560 ${bowl} Q572 ${bowl + 146} 726 ${bowl + 152} H874 Q1028 ${bowl + 146} 1040 ${bowl}Z`} fill={`url(#${id}-brass)`} />
      <path d={`M577 ${bowl + 62} Q800 ${bowl + 118} 1023 ${bowl + 62} M592 ${bowl + 86} Q800 ${bowl + 142} 1008 ${bowl + 86}`} stroke="#6e4318" strokeWidth="5" fill="none" />
      <ellipse cx="800" cy={bowl} rx="256" ry="60" fill={BRASS_LIT} /><ellipse cx="800" cy={bowl + 3} rx="234" ry="50" fill="#7a4e1c" />
      <radialGradient id={`${id}-haldi`} cx="0.42" cy="0.3" r="0.8"><stop offset="0" stopColor="#ffe066" /><stop offset="0.5" stopColor="#f2ae1c" /><stop offset="1" stopColor="#b9700f" /></radialGradient>
      <path d={`M572 ${bowl + 8} Q630 ${bowl - 24} 690 ${bowl - 32} Q740 ${bowl - 74} 806 ${bowl - 70} Q872 ${bowl - 70} 916 ${bowl - 30} Q980 ${bowl - 22} 1028 ${bowl + 8} Q980 ${bowl + 50} 800 ${bowl + 52} Q620 ${bowl + 50} 572 ${bowl + 8}Z`} fill={`url(#${id}-haldi)`} />
      <path d={`M700 ${bowl - 22} Q760 ${bowl - 50} 830 ${bowl - 40} Q872 ${bowl - 30} 850 ${bowl - 12} Q800 ${bowl + 4} 768 ${bowl - 14} M640 ${bowl + 14} Q720 ${bowl + 34} 800 ${bowl + 26} T960 ${bowl + 10}`} stroke="#c47c10" strokeWidth="7" fill="none" strokeLinecap="round" /><path d={`M716 ${bowl - 36} Q756 ${bowl - 60} 800 ${bowl - 60}`} stroke="#fff3b0" strokeWidth="7" fill="none" strokeLinecap="round" />
      {/* Mango leaves and marigolds round the rim. */}
      {[[590, 26, 150], [676, 46, 120], [924, 46, 60], [1010, 26, 30]].map(([x, dy, turn]) => <path key={x} transform={`translate(${x} ${bowl + dy!}) rotate(${turn})`} d="M0 0 Q36 -22 86 0 Q36 22 0 0Z" fill="#4f7f42" stroke="#2f5230" strokeWidth="2.5" />)}
      {[[574, 24], [606, 38], [642, 48], [958, 48], [994, 38], [1026, 24]].map(([x, dy], i) => <g key={x}><circle cx={x} cy={bowl + dy!} r="20" fill={i % 2 ? '#f2bb2c' : '#e8761f'} stroke="#a84a14" strokeWidth="2" /><circle cx={x} cy={bowl + dy! - 2} r="10" fill={i % 2 ? '#e79a1e' : '#c9540f'} /></g>)}
      <radialGradient id={`${id}-flame`}><stop offset="0" stopColor="#ffcf70" stopOpacity="0.7" /><stop offset="0.35" stopColor="#ffa63c" stopOpacity="0.25" /><stop offset="1" stopColor="#ffa63c" stopOpacity="0" /></radialGradient>
      {[[470, 770, 1], [392, 744, 0.86], [310, 768, 1], [218, 752, 0.92], [1132, 770, 1], [1212, 744, 0.86], [1292, 768, 1], [1386, 752, 0.92]].map(([x, y, s]) => <Diya key={x} x={x!} y={y!} s={s} glow={`${id}-flame`} />)}

      {/* Marigolds overhead, close. */}
      <Toran from={-30} to={400} y={26} sag={52} size={12} /><Toran from={400} to={800} y={20} sag={44} size={11} /><Toran from={800} to={1200} y={20} sag={44} size={11} /><Toran from={1200} to={1630} y={26} sag={52} size={12} />
      <Strand x={400} y={24} len={150} size={11} /><Strand x={1200} y={24} len={150} size={11} />
      <Dark id={`${id}-dark`} x={800} y={470} r={1000} clear={0.36} o={0.94} />
    </g>
  );
}

/** Points an even step apart along a string hung from two corners, `wide` to each side and `deep` in the middle. */
function garland(wide: number, deep: number): [number, number][] {
  const points: [number, number][] = [];
  for (let i = 0; i <= 600; i += 1) {
    const a = (Math.PI * i) / 600;
    const p: [number, number] = [-wide * Math.cos(a) * (1 + 0.05 * Math.sin(a)), deep * Math.pow(Math.sin(a), 0.62)];
    const last = points.at(-1);
    if (!last || Math.hypot(p[0] - last[0], p[1] - last[1]) >= 19) points.push(p);
  }
  return points;
}

/** An elderly man in a frame, unsmiling, 272 x 332 from the origin. */
function OldMan({ id }: { id: string }) {
  return (
    <g>
      <radialGradient id={`${id}-paper`} cx="0.4" cy="0.35" r="0.85"><stop offset="0" stopColor="#b9a988" /><stop offset="1" stopColor="#4c4140" /></radialGradient>
      <clipPath id={`${id}-photo`}><path d="M0 0 H272 V332 H0Z" /></clipPath>
      <path d="M0 0 H272 V332 H0Z" fill={`url(#${id}-paper)`} />
      <g clipPath={`url(#${id}-photo)`}>
        <path d="M8 340 Q12 262 74 244 L112 228 H160 L198 244 Q260 262 264 340Z" fill="#e4dac4" /><path d="M46 340 Q48 270 84 242 L112 230 L132 340Z M226 340 Q224 270 188 242 L160 230 L140 340Z" fill="#4a3a3c" /><path d="M108 226 L136 262 L164 226 L160 210 H112Z" fill="#9c6b50" /><path d="M106 224 L130 266 L112 274 L96 236Z M166 224 L142 266 L160 274 L176 236Z" fill="#f3ead6" /><path d="M136 270 V340" stroke="#b9ab90" strokeWidth="3" />
        <ellipse cx="80" cy="154" rx="11" ry="20" fill="#a87557" /><ellipse cx="192" cy="154" rx="11" ry="20" fill="#8d5f47" />
        <path d="M82 134 Q80 74 136 72 Q192 74 190 134 Q190 178 170 204 Q152 224 136 224 Q120 224 102 204 Q82 178 82 134Z" fill="#b98565" /><path d="M150 74 Q192 80 190 134 Q190 178 170 204 Q156 220 140 224 Q172 180 164 120 Q162 92 150 74Z" fill="#8a5a45" opacity="0.6" />
        {/* White hair, gone from the top. */}
        <path d="M80 148 Q66 100 92 76 Q90 104 86 146Z M192 148 Q206 100 180 76 Q182 104 186 146Z" fill="#e8e2d6" /><path d="M96 84 Q112 66 136 66 Q160 66 176 84 Q156 74 136 76 Q114 76 96 84Z" fill="#d8d0c2" />
        <path d="M94 128 Q108 118 126 128 M146 128 Q164 118 178 128" stroke="#ddd5c8" strokeWidth="7" fill="none" strokeLinecap="round" /><path d="M100 146 q12 -11 25 0 q-12 8 -25 0Z M147 146 q12 -11 25 0 q-12 8 -25 0Z" fill="#f3ead8" /><circle cx="113" cy="144.5" r="5" fill="#241612" /><circle cx="160" cy="144.5" r="5" fill="#241612" /><path d="M98 146 q14 -13 28 0 M146 146 q14 -13 28 0" stroke="#2a1a18" strokeWidth="3.5" fill="none" strokeLinecap="round" /><path d="M100 155 q12 6 24 0 M148 155 q12 6 24 0 M104 104 Q136 98 168 104 M110 94 Q136 90 162 94" stroke="#7c4e3c" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        <path d="M137 138 Q148 160 146 170 Q136 178 126 170" stroke="#7c4e3c" strokeWidth="3.5" fill="none" strokeLinecap="round" /><path d="M100 194 Q112 176 136 182 Q160 176 172 194 Q154 192 136 194 Q118 192 100 194Z" fill="#efe9dd" stroke="#bdb3a2" strokeWidth="1.5" /><path d="M122 203 Q136 200 150 203" stroke="#6d3a30" strokeWidth="3.5" strokeLinecap="round" fill="none" />
      </g>
      <path d="M0 0 H120 L30 332 H0Z" fill="#fff" opacity="0.06" />
    </g>
  );
}

/** Folding spectacles, open, about 150 wide, lying at the origin. */
const Spectacles = () => (
  <g fill="none" stroke="#17131c" strokeWidth="6" strokeLinecap="round">
    <path d="M-62 -12 L-40 -46 L24 -50 M62 -12 L52 -46 L-8 -52" stroke={BRASS} strokeWidth="4" /><ellipse cx="-35" rx="30" ry="18" fill="#dfeef0" fillOpacity="0.28" /><ellipse cx="35" rx="30" ry="18" fill="#dfeef0" fillOpacity="0.28" /><path d="M-7 -3 q7 -8 14 0" /><path d="M-50 -6 q8 -7 18 -7 M20 -6 q8 -7 18 -7" stroke="#fff6dc" strokeWidth="3" />
  </g>
);

/** What he kept: accounts, a diary, and himself on the wall. */
export function Victim({ id }: { id: string }) {
  return (
    <g>
      <linearGradient id={`${id}-wall`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1c2632" /><stop offset="1" stopColor="#33403f" /></linearGradient>
      <rect x="-80" y="-60" width="1760" height="1020" fill={`url(#${id}-wall)`} />
      <path d="M-80 470 H1680 V960 H-80Z" fill="#33201f" /><path d={range(13).map((i) => `M${-60 + i * 138} 488 h112 v130 h-112Z`).join(' ')} fill="none" stroke={WOOD_DARK} strokeWidth="6" /><path d="M-80 460 H1680 v14 H-80Z" fill={WOOD} />
      <Pool id={`${id}-pool`} x={790} y={300} rx={700} ry={470} o={0.6} />
      {/* The photograph. */}
      <path d="M652 58 H976 V442 H652Z" fill={NIGHT} opacity="0.45" /><path d="M638 40 H962 V424 H638Z" fill={BRASS} /><path d="M638 40 H962 L948 54 H652 V410 L638 424Z" fill={BRASS_LIT} /><path d="M656 58 H944 V406 H656Z" fill={WOOD_DARK} />
      <g transform="translate(664 66)"><OldMan id={id} /></g>
      {/* Its garland: two rows of marigold, hung from the corners. */}
      {[0, 1].flatMap((row) => garland(158 + row * 20, 388 + row * 20).map(([x, y], i) => <circle key={`${row}-${i}`} cx={800 + x} cy={48 + y} r="12.5" fill={(i + row) % 4 === 0 ? '#f2bb2c' : '#df6c1c'} stroke="#a84a14" strokeWidth="1.5" />))}
      <path d="M800 462 q16 24 0 46 q-16 -22 0 -46Z M786 460 q-6 24 -26 34 q2 -26 26 -34Z M814 460 q6 24 26 34 q-2 -26 -26 -34Z" fill="#4f7f42" />
      {[642, 958].map((x) => <circle key={x} cx={x} cy="48" r="20" fill="#f2bb2c" stroke="#a84a14" strokeWidth="2" />)}

      {/* His table. */}
      <linearGradient id={`${id}-top`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5b3520" /><stop offset="0.5" stopColor="#8f5a34" /><stop offset="1" stopColor="#4a2b1e" /></linearGradient>
      <path d="M150 566 H1450 L1680 800 V960 H-80 V800Z" fill={`url(#${id}-top)`} /><path d="M100 618 Q800 604 1500 618 M20 700 Q800 680 1580 700 M-60 780 Q800 764 1660 780" stroke="#472a1c" strokeWidth="3" fill="none" opacity="0.6" />
      <Pool id={`${id}-table`} x={800} y={620} rx={560} ry={130} o={0.45} />
      {/* Account books in red cloth, each tied with its own string. */}
      <ellipse cx="540" cy="650" rx="190" ry="24" fill={NIGHT} opacity="0.5" />
      {[[382, 604, 310, '#8e2f28', '#b14a3a'], [398, 562, 286, '#7a2a30', '#a03e40'], [376, 520, 302, '#97382a', '#bd5640'], [404, 480, 262, '#6d2830', '#93404a']].map(([x, y, w, front, top], i) => (
        <g key={y}>
          <Box x={+x!} y={+y!} w={+w!} h={40} d={0.13} front={String(front)} top={String(top)} side="#4a1a1e" />
          <path d={`M${+x! + 8} ${+y! + 9} H${+x! + +w! - 8} V${+y! + 31} H${+x! + 8}Z`} fill="#e6d8b6" /><path d={`M${+x! + 8} ${+y! + 15} h${+w! - 16} M${+x! + 8} ${+y! + 20} h${+w! - 16} M${+x! + 8} ${+y! + 26} h${+w! - 16}`} stroke="#b5a27c" strokeWidth="2" />
          <path d={`M${+x! + 90 + i * 14} ${+y!} v40 M${+x! + 100 + i * 14} ${+y!} v40`} stroke="#efe2c0" strokeWidth="4" />
        </g>
      ))}
      {/* A pocket diary, shut, with its ribbon, and his spectacles in front of it. */}
      <ellipse cx="920" cy="636" rx="120" ry="18" fill={NIGHT} opacity="0.5" />
      <path d="M836 534 L984 526 L1012 600 L836 612Z" fill="#6b4226" /><path d="M836 612 L1012 600 V626 L836 640Z" fill="#e8dcbc" /><path d="M836 620 L1012 608 M836 628 L1012 616" stroke="#b5a27c" strokeWidth="2" /><path d="M836 640 L1012 626 V632 L836 647Z M829 534 h9 v112 h-9Z" fill="#472a1a" /><path d="M848 543 L976 536 L998 592 L848 602Z" fill="none" stroke="#a97a45" strokeWidth="3" /><path d="M958 527 L982 602 L982 628" stroke="#2a1a18" strokeWidth="9" fill="none" /><path d="M880 640 q-6 20 6 34 l12 -6 l-4 -30Z" fill="#a83a32" />
      <g transform="translate(768 628) scale(0.85)"><Spectacles /></g>
      <Dark id={`${id}-dark`} x={800} y={400} r={960} clear={0.36} o={0.92} />
    </g>
  );
}

const STEPS = 11;

/** After midnight: the lamps out, the stair, one window. */
export function Midnight({ id }: { id: string }) {
  const at = (i: number) => ({ y: 772 - i * 34, half: 256 - i * 11.5 });
  const wood = (t: number) => blend('#171428', '#6d4530', t);
  return (
    <g>
      <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0a0e20" /><stop offset="1" stopColor="#222b4e" /></linearGradient>
      <rect x="-80" y="-60" width="1760" height="1020" fill={`url(#${id}-sky)`} />
      <g fill="#cdd6f4">{range(44).map((i) => <circle key={i} cx={(i * 263) % 1600} cy={(i * 37) % 66} r={i % 6 === 0 ? 2.2 : 1.2} opacity={0.3 + (i % 4) * 0.15} />)}</g>
      {/* The house: tiles, the upper wall, the gallery. */}
      <path d="M-80 66 H1680 V112 H-80Z" fill="#241728" /><path d={range(56).map((i) => `M${i * 32 - 60} 66 v46`).join(' ')} stroke="#150e1b" strokeWidth="4" /><path d="M-80 66 H1680" stroke="#4a3448" strokeWidth="5" /><path d="M-80 110 H1680 v12 H-80Z" fill="#120c17" />
      <path d="M-80 122 H1680 V400 H-80Z" fill="#282440" /><path d="M-80 400 H1680 V650 H-80Z" fill="#1c1930" />
      <Pool id={`${id}-spill`} x={800} y={250} rx={560} ry={330} o={0.6} tint="#f5a03c" />
      {[60, 330, 1170, 1440].map((x) => <g key={x}><path d={`M${x - 8} 330 V196 Q${x + 50} 140 ${x + 108} 196 V330Z`} fill="#14101f" /><path d={`M${x} 322 V200 Q${x + 48} 156 ${x + 48} 156 V322Z M${x + 52} 322 V156 Q${x + 52} 156 ${x + 100} 200 V322Z`} fill="#211b34" /><path d={`M${x + 8} 226 h30 v36 h-30Z M${x + 62} 226 h30 v36 h-30Z M${x + 8} 276 h30 v36 h-30Z M${x + 62} 276 h30 v36 h-30Z`} fill="none" stroke="#14101f" strokeWidth="4" /></g>)}
      {/* The one window with a light in it. */}
      <path d="M676 350 V206 Q684 134 800 128 Q916 134 924 206 V350Z" fill={WOOD_DARK} />
      <linearGradient id={`${id}-lit`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffc65e" /><stop offset="0.6" stopColor="#ffe6a0" /><stop offset="1" stopColor="#f3a83e" /></linearGradient>
      <path d="M694 338 V210 Q702 152 800 146 Q898 152 906 210 V338Z" fill={`url(#${id}-lit)`} />
      {/* Curtains, half drawn. */}
      <path d="M694 338 V210 Q702 160 760 149 Q752 250 716 338Z M906 338 V210 Q898 160 840 149 Q848 250 884 338Z" fill="#b8572c" opacity="0.75" /><path d="M712 190 Q718 260 702 330 M888 190 Q882 260 898 330 M738 168 Q738 240 716 312 M862 168 Q862 240 884 312" stroke="#8a3c22" strokeWidth="5" fill="none" opacity="0.8" />
      <path d="M800 146 V338 M747 152 V338 M853 152 V338 M694 222 H906 M694 280 H906" stroke={WOOD_DARK} strokeWidth="8" /><path d="M694 210 L646 224 V352 L694 338Z M906 210 L954 224 V352 L906 338Z" fill="#7a4a2c" /><path d="M686 228 l-30 8 v44 l30 -6Z M686 288 l-30 6 v42 l30 -10Z M914 228 l30 8 v44 l-30 -6Z M914 288 l30 6 v42 l-30 -10Z" fill="none" stroke={WOOD_DARK} strokeWidth="4" /><path d="M660 338 H940 V354 H660Z" fill="#a86c3a" />
      <Pool id={`${id}-halo`} x={800} y={244} rx={300} ry={230} o={0.5} />
      {/* The gallery rail, broken by the head of the stair. */}
      {([[-80, 660], [940, 1680]] as const).map(([from, to]) => (
        <g key={from}><path d={`M${from} 344 H${to} v12 H${from}Z`} fill="#4a3240" />{range(Math.floor((to - from) / 24)).map((i) => <path key={i} d={`M${from + 8 + i * 24} 356 q9 11 0 18 q-7 7 0 24 h7 q7 -16 0 -24 q-9 -8 0 -18Z`} fill="#33233a" />)}</g>
      ))}
      <path d="M-80 398 H1680 V432 H-80Z" fill="#170f1d" /><path d="M-80 398 H1680 v6 H-80Z" fill="#4f3546" />
      {/* The verandah under it, all shut. */}
      {[130, 330, 1130, 1330].map((x) => <g key={x}><path d={`M${x} 652 V496 Q${x + 60} 448 ${x + 120} 496 V652Z`} fill="#0f0b18" /><path d={`M${x + 10} 652 V500 Q${x + 60} 462 ${x + 110} 500 V652Z`} fill="#1a1428" /><path d={`M${x + 60} 474 V652`} stroke="#0f0b18" strokeWidth="5" /></g>)}
      {[60, 280, 490, 1110, 1290, 1510].map((x) => <g key={x}><path d={`M${x - 44} 432 q32 4 32 44 h24 q0 -40 32 -44Z`} fill="#241828" /><path d={`M${x - 12} 474 h24 v150 h-24Z`} fill="#241828" /><path d={`M${x < 800 ? x + 5 : x - 12} 474 h7 v150 h-7Z`} fill="#4a3240" /><path d={`M${x - 18} 622 h36 l6 32 h-48Z`} fill="#2e2a44" /></g>)}
      <Floor id={id} y={650} far="#2c2946" near="#0f0d1a" line="#0b0914" cols={11} rows={5} />
      <Pool id={`${id}-floor-light`} x={800} y={800} rx={430} ry={70} o={0.2} />

      {/* The stair. */}
      <path d="M526 780 H1074 L1094 800 H506Z" fill={NIGHT} opacity="0.6" />
      {range(STEPS).map((i) => {
        const a = at(i), b = at(i + 1);
        const t = Math.pow((i + 1) / STEPS, 1.6) * 0.95 + 0.06;
        const tread = Math.max(2.5, 13 - i);
        return (
          <g key={i}>
            <path d={`M${800 - a.half} ${a.y} V${b.y + tread} H${800 + a.half} V${a.y}Z`} fill={wood(t * 0.62)} />
            <path d={`M${800 - a.half} ${b.y + tread} L${800 - b.half} ${b.y} H${800 + b.half} L${800 + a.half} ${b.y + tread}Z`} fill={blend('#2d2947', '#d89048', t)} />
            <path d={`M${800 - a.half} ${b.y + tread} H${800 + a.half}`} stroke={blend('#4c4668', '#ffc878', t)} strokeWidth="3.5" />
          </g>
        );
      })}
      {/* Banisters. */}
      {[-1, 1].map((k) => (
        <g key={k}>
          <path d={`M${800 + k * 264} 776 L${800 + k * 140} 398 L${800 + k * 156} 398 L${800 + k * 290} 776Z`} fill="#20162a" />
          {range(STEPS).map((i) => { const a = at(i + 0.4); const x = 800 + k * (a.half + 18); const h = 118 - i * 5.4; return <path key={i} d={`M${x} ${a.y} V${a.y - h}`} stroke={blend('#33253a', '#a86a38', i / STEPS)} strokeWidth={9 - i * 0.4} strokeLinecap="round" />; })}
          <path d={`M${800 + k * 282} 652 L${800 + k * 151} 338`} stroke={WOOD_DARK} strokeWidth="21" strokeLinecap="round" />
          <linearGradient id={`${id}-rail${k + 1}`} x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#54415a" /><stop offset="1" stopColor="#f0ab58" /></linearGradient>
          <path d={`M${800 + k * 277} 646 L${800 + k * 147} 332`} stroke={`url(#${id}-rail${k + 1})`} strokeWidth="6" strokeLinecap="round" />
          <path d={`M${800 + k * 283 - 17} 794 V634 h34 V794Z`} fill="#2c1d30" /><path d={`M${800 + k * 283 - (k < 0 ? -9 : 17)} 794 V634 h8 V794Z`} fill="#5c4452" /><path d={`M${800 + k * 283 - 23} 634 h46 v-12 h-46Z`} fill="#4a3240" /><circle cx={800 + k * 283} cy="604" r="21" fill="#3a2838" /><path d={`M${800 + k * 283 - k * 12} 592 a18 18 0 0 1 ${k * 10} -7`} stroke="#a47a64" strokeWidth="4" fill="none" strokeLinecap="round" />
        </g>
      ))}
      {/* Last night's flowers and lamps, dark now. */}
      <g opacity="0.34"><Toran from={60} to={490} y={440} sag={30} size={7} leaves={false} /><Toran from={1110} to={1510} y={440} sag={30} size={7} leaves={false} /></g>
      {[446, 374, 1156, 1228].map((x, i) => <Diya key={x} x={x} y={i % 2 ? 796 : 780} />)}
      {[474, 1184].map((x) => <path key={x} d={`M${x} 746 q-12 -22 2 -42 q14 -20 0 -44`} stroke="#a9a3c4" strokeWidth="3" fill="none" opacity="0.3" strokeLinecap="round" />)}
      <Dark id={`${id}-dark`} x={800} y={330} r={960} clear={0.3} o={0.9} />
    </g>
  );
}

/** Striped tape between two points. */
function Tape({ from: [x1, y1], to: [x2, y2], w = 24 }: { from: [number, number]; to: [number, number]; w?: number }) {
  const length = Math.hypot(x2 - x1, y2 - y1);
  return (
    <g transform={`translate(${x1} ${y1}) rotate(${(Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI})`}>
      <path d={`M0 ${-w / 2} H${length} v${w} H0Z`} fill="#e8b92c" /><path d={range(Math.floor(length / (w * 1.9))).map((i) => `M${i * w * 1.9 + 4} ${w / 2} l${w * 0.6} ${-w} h${w * 0.6} l${-w * 0.6} ${w}Z`).join(' ')} fill="#1c1822" /><path d={`M0 ${-w / 2} H${length} M0 ${w / 2} H${length}`} stroke="#8a6c12" strokeWidth="1.5" />
    </g>
  );
}

/** Where he was found, before anybody has touched the room again. */
export function MurderSite({ id }: { id: string }) {
  return (
    <g>
      <rect x="-80" y="-60" width="1760" height="1020" fill="#1b1828" />
      {/* The study's own back wall, left bare between the window and the door. */}
      <clipPath id={`${id}-bare`}><path d="M936 150 H1104 V440 H936Z" /></clipPath>
      <g transform="translate(-60 -150) scale(0.95)">{study.paint(0.12, `${id}-room`).back}<g clipPath={`url(#${id}-bare)`}><path d="M-80 -60 H1680 V610 H-80Z" fill={`url(#${id}-room-wall)`} /></g></g>
      <linearGradient id={`${id}-dusk`} x1="0" y1="0" x2="0" y2="1"><stop offset="0.1" stopColor={NIGHT} stopOpacity="0.86" /><stop offset="1" stopColor={NIGHT} stopOpacity="0.3" /></linearGradient>
      <path fillRule="evenodd" d="M-80 -60 H1680 V432 H-80Z M524 10 V296 H804 V10Z" fill={`url(#${id}-dusk)`} />
      <Floor id={id} y={430} far="#6e5460" near="#2a1d2e" line="#17101e" cols={16} />
      {/* The rug, with everything on it kept high, clear of the caption. */}
      <g transform="translate(0 -145)">
      <path d="M430 580 H1260 L1400 830 H290Z" fill="#7d3040" /><path d="M452 594 H1238 L1360 812 H330Z" fill="none" stroke="#dca94c" strokeWidth="6" />
      {/* First light: in at the window, and its four panes lying across the floor. */}
      <linearGradient id={`${id}-beam`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#cfe0ff" stopOpacity="0" /><stop offset="0.45" stopColor="#cfe0ff" stopOpacity="0.2" /><stop offset="1" stopColor="#cfe0ff" stopOpacity="0.02" /></linearGradient>
      <path transform="translate(112 0)" d="M476 588 H622 L620 654 H444Z M636 588 H782 L816 654 H634Z M438 666 H620 L618 762 H392Z M634 666 H822 L872 762 H632Z" fill="#cfe0ff" opacity="0.32" />

      {/* The desk. */}
      <g transform="translate(160 0)">
      <Shadow x={990} y={650} rx={186} o={0.5} />
      <Box x={810} y={462} w={350} h={28} d={0.16} front="#96603a" top="#a87048" side={WOOD} />
      <Box x={824} y={490} w={322} h={156} d={0.08} front={WOOD} top={WOOD} side={WOOD_DARK} />
      {[838, 1052].map((x) => <g key={x}>{range(3).map((i) => <g key={i}><path d={`M${x} ${500 + i * 47} h82 v38 h-82Z`} fill="#6b4028" stroke={WOOD_DARK} strokeWidth="4" /><path d={`M${x + 30} ${519 + i * 47} h22`} stroke={BRASS} strokeWidth="5" strokeLinecap="round" /></g>)}</g>)}
      <path d="M932 500 H1040 V636 H932Z" fill="#4a2b1e" stroke={WOOD_DARK} strokeWidth="4" /><path d="M812 464 H1158" stroke="#dba676" strokeWidth="3" />
      {/* Account books and a blotter, left as they were. */}
      <path d="M912 456 L932 436 H1040 L1050 456Z" fill="#33503f" /><path d="M926 451 L940 440 H1030 L1036 451Z" fill="#d8cdb0" />
      <g><path d="M1064 456 h84 v-14 h-84Z" fill="#8e2f28" /><path d="M1070 442 h74 v-13 h-74Z" fill="#6d2830" /><path d="M1066 429 h76 v-12 h-76Z" fill="#97382a" /><path d="M1096 456 v-39 M1104 456 v-39" stroke="#e6d8b6" strokeWidth="3" /></g>
      <path d="M842 456 h34 v-32 h-34Z" fill="#4a6672" /><path d="M850 426 l-6 -34 M858 426 l2 -40 M866 426 l10 -32" stroke="#1c1822" strokeWidth="4.5" strokeLinecap="round" />
      </g>

      {/* An outline in white tape on the rug, nobody in it, and the tape round it. */}
      <g transform="translate(804 668) scale(0.9 0.44)" fill="none" stroke="#fffdf4" strokeWidth="11" strokeLinejoin="round">
        <path d="M-164 -8 Q-204 -4 -210 -38 Q-210 -76 -170 -78 Q-138 -76 -134 -48 Q-116 -66 -88 -68 L-70 -112 Q-52 -148 -8 -146 Q8 -138 -4 -124 L-36 -112 L-40 -72 L24 -70 Q48 -104 92 -104 L176 -74 Q194 -60 178 -46 L98 -62 L80 -36 L196 -20 Q212 -4 194 10 L76 14 L10 6 L-44 8 L-70 48 L-126 66 Q-148 62 -140 44 L-104 22 L-102 0 Q-122 0 -134 -20 Q-146 -10 -164 -8Z" />
      </g>
      <g transform="translate(166 0)"><Tape from={[356, 594]} to={[800, 594]} w={9} /><Tape from={[354, 592]} to={[272, 750]} w={13} /><Tape from={[268, 750]} to={[866, 750]} w={17} /><Tape from={[802, 592]} to={[864, 750]} w={13} /></g>

      {/* The tea, set down by the door and never drunk. */}
      <g transform="translate(44 30)">
      <Shadow x={1392} y={618} rx={96} o={0.5} />
      <path d="M1306 606 L1330 574 H1462 L1484 606Z" fill="#a9b4bc" /><path d="M1322 600 L1340 580 H1452 L1468 600Z" fill="#7d8992" /><path d="M1306 606 H1484 v8 H1306Z" fill="#dfe8ec" />
      <path d="M1346 590 q-20 -6 -18 -26 q2 -18 26 -18 h20 q24 2 24 20 q0 20 -20 24Z" fill="#cfdadf" /><path d="M1328 566 l-20 -14 l-4 6 l22 20Z" fill="#cfdadf" /><path d="M1396 556 q22 -4 20 12 q-2 12 -20 12" stroke="#cfdadf" strokeWidth="6" fill="none" /><path d="M1346 546 q16 -12 32 0Z" fill="#9aa6ae" /><circle cx="1362" cy="538" r="5" fill="#dfe8ec" />
      <path d="M1420 572 h34 l-4 24 h-26Z" fill="#f4f1e6" /><path d="M1454 576 q14 0 10 12 q-4 6 -12 4" stroke="#f4f1e6" strokeWidth="4" fill="none" /><ellipse cx="1437" cy="572" rx="17" ry="4.5" fill="#8a5432" />
      </g>

      </g>
      <path d="M567 22 H761 L960 625 H506Z" fill={`url(#${id}-beam)`} />
      {/* The doorway we are looking through, with tape across the foot of it. */}
      <path d="M-80 -60 H336 V960 H-80Z M1536 -60 H1680 V960 H1536Z" fill="#120c17" /><path d="M318 -60 V960 M1554 -60 V960" stroke="#4a3028" strokeWidth="7" /><path d="M254 -60 V960 M1602 -60 V960" stroke="#241622" strokeWidth="9" />
      <Tape from={[-80, 610]} to={[500, 960]} w={32} /><Tape from={[1680, 680]} to={[1220, 960]} w={32} />
      <Dark id={`${id}-dark`} x={860} y={440} r={1000} clear={0.45} o={0.94} />
    </g>
  );
}

/** One of four, with their shadow, in a group of their own so that the page can light them in turn. */
function Standing({ look, x, i }: { look: string; x: number; i: number }) {
  return (
    <g className="opening-figure" style={{ '--n': i } as CSSProperties}>
      <g transform={`translate(${x - 144} 84) scale(1.2)`}><Shadow x={120} y={636} rx={86} o={0.5} /><FullBody look={look} mood="calm" /></g>
    </g>
  );
}

/** The four of them, in the yard. */
export function People({ id }: { id: string }) {
  return (
    <g>
      <g transform="translate(-160 -76) scale(1.2)"><Yard id={`${id}-yard`} light={0.1} /></g>
      <Floor id={id} y={652} far="#5f4e62" near="#2a2134" line="#1c1628" cols={9} rows={5} />
      <rect x="-80" y="-60" width="1760" height="1020" fill="#150f22" opacity="0.52" />
      <Pool id={`${id}-warm`} x={800} y={350} rx={900} ry={440} o={0.42} />
      <Pool id={`${id}-ground`} x={800} y={850} rx={860} ry={130} o={0.34} />
      <Toran from={-30} to={400} y={-8} sag={34} size={11} /><Toran from={400} to={800} y={-8} sag={30} size={11} /><Toran from={800} to={1200} y={-8} sag={30} size={11} /><Toran from={1200} to={1630} y={-8} sag={34} size={11} />
      <Pillars />
      {['meera', 'kusum', 'anand', 'rohit'].map((look, i) => <Standing key={look} look={look} x={278 + i * 348} i={i} />)}
      <Dark id={`${id}-dark`} x={800} y={420} r={1080} clear={0.55} o={0.75} />
    </g>
  );
}

/** A police cap from the front, about 330 wide, its band standing on the origin. */
export function PeakedCap({ id }: { id: string }) {
  return (
    <g>
      <linearGradient id={`${id}-cloth`} x1="0" y1="0" x2="1" y2="0.6"><stop offset="0" stopColor="#d8c08a" /><stop offset="0.5" stopColor={KHAKI} /><stop offset="1" stopColor="#5f4e30" /></linearGradient>
      <path d="M-128 -74 Q-190 -92 -168 -136 Q-120 -190 0 -192 Q120 -190 168 -136 Q190 -92 128 -74 Q0 -40 -128 -74Z" fill={`url(#${id}-cloth)`} /><path d="M-160 -120 Q-110 -172 0 -174 Q110 -172 160 -120" stroke="#ead6a6" strokeWidth="4" fill="none" opacity="0.6" /><path d="M-128 -74 Q-170 -84 -170 -112 Q-100 -84 0 -82 Q100 -84 170 -112 Q170 -84 128 -74 Q0 -40 -128 -74Z" fill="#6f5c38" opacity="0.7" />
      <path d="M-128 -76 Q0 -40 128 -76 L124 -14 Q0 24 -124 -14Z" fill="#2b2433" /><path d="M-127 -58 Q0 -22 127 -58 M-125 -32 Q0 4 125 -32" stroke="#8a2f2c" strokeWidth="7" fill="none" />
      <path d="M-124 -16 Q0 22 124 -16 Q146 20 82 44 Q0 66 -82 44 Q-146 20 -124 -16Z" fill="#120e16" /><path d="M-104 16 Q0 52 104 14" stroke="#8d8798" strokeWidth="5" fill="none" strokeLinecap="round" opacity="0.7" />
      <path d="M-122 -20 Q0 18 122 -20" stroke={BRASS} strokeWidth="9" fill="none" /><path d="M-122 -22 Q0 16 122 -22" stroke={BRASS_LIT} strokeWidth="3" fill="none" /><circle cx="-122" cy="-22" r="9" fill={BRASS_LIT} /><circle cx="122" cy="-22" r="9" fill={BRASS} />
      {/* A plain star in a ring. */}
      <circle cy="-76" r="34" fill="#6f4a1a" /><circle cy="-78" r="32" fill={BRASS} /><path d={`M${range(10).map((i) => { const a = (i * Math.PI) / 5; const r = i % 2 ? 10 : 25; return `${(Math.sin(a) * r).toFixed(1)} ${(-78 - Math.cos(a) * r).toFixed(1)}`; }).join(' L')}Z`} fill={BRASS_LIT} />
    </g>
  );
}

/** Morning, and the inspector's things on the verandah wall. */
export function Job({ id }: { id: string }) {
  const marks = (x: number, y: number, w: number, n: number, seed: number) => range(n).map((i) => `M${x} ${y + i * 26} h${w - ((i * 37 + seed * 23) % 70)}`).join(' ');
  return (
    <g>
      <g transform="translate(-120 -96) scale(1.15)"><Yard id={`${id}-yard`} light={1} /></g>
      <Floor id={id} y={602} far="#c2a080" near="#7f6354" line="#5a4238" cols={11} rows={5} />
      <Pool id={`${id}-sun`} x={840} y={200} rx={760} ry={420} o={0.45} tint="#ffd58a" />
      {/* The mandap: four poles, one side draped, the roof still open. */}
      <Shadow x={800} y={566} rx={270} o={0.3} />
      <g stroke="#8a6a35" strokeLinecap="round" fill="none"><path d="M680 540 V132 M930 540 V132" strokeWidth="13" /><path d="M680 134 H930 M596 86 L680 134 M1014 86 L930 134" strokeWidth="11" /></g>
      <path d="M592 86 H1018" stroke="#c4974c" strokeWidth="16" strokeLinecap="round" />
      <path d="M592 88 Q700 142 806 88 L798 116 Q720 176 648 142 Q630 260 654 330 Q606 392 616 500 Q588 410 582 320 Q606 206 592 88Z" fill="#d9601f" /><path d="M606 118 Q618 256 598 392 M634 142 Q612 246 640 324" stroke="#a03c18" strokeWidth="6" fill="none" opacity="0.7" /><path d="M592 88 Q700 156 806 88 Q710 194 592 116Z" fill="#eab236" /><path d="M606 312 h52 v18 h-54Z" fill="#f2bb2c" />
      <Toran from={806} to={1016} y={92} sag={30} size={10} />
      <path d="M596 590 V70 M1014 590 V70" stroke="#c4974c" strokeWidth="21" strokeLinecap="round" /><path d="M601 590 V72 M1019 590 V72" stroke="#e6c27a" strokeWidth="5" /><path d={range(5).map((i) => `M585 ${190 + i * 84} h22 M1003 ${190 + i * 84} h22`).join(' ')} stroke="#6e5127" strokeWidth="5" />
      <g stroke="#7d5a2c" strokeLinecap="round" fill="none"><path d="M1142 586 L1026 150 M1206 578 L1078 146" strokeWidth="12" /><path d="M1124 516 L1186 510 M1104 440 L1162 434 M1084 364 L1140 358 M1064 288 L1118 282 M1044 212 L1096 207" strokeWidth="9" /></g>
      <path d="M-80 -60 H560 L-80 560Z M1680 -60 H1500 L1130 540 H1680Z" fill="#20122e" opacity="0.28" /><path d="M620 -60 H1500 L1130 540 H380Z" fill="#ffd890" opacity="0.16" />
      <Pillars />

      {/* The wall in front of us. */}
      <linearGradient id={`${id}-ledge`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#a5846c" /><stop offset="0.5" stopColor="#7d5e52" /><stop offset="1" stopColor="#33232f" /></linearGradient>
      <path d="M-80 540 H1680 V960 H-80Z" fill={`url(#${id}-ledge)`} /><path d="M-80 540 H1680 v8 H-80Z" fill="#d8b28c" /><path d="M200 548 L60 900 M620 548 L590 900 M1010 548 L1040 900 M1420 548 L1560 900" stroke="#5c4340" strokeWidth="4" opacity="0.6" />
      {/* The notebook: open, ruled, a few lines used. */}
      <path d="M560 716 L640 520 H966 L1052 716 L1040 742 H572Z" fill={NIGHT} opacity="0.4" /><path d="M548 700 L632 508 H968 L1050 700Z" fill="#23304c" /><path d="M548 700 H1050 v12 H548Z" fill="#141d32" />
      <path d="M568 690 L644 506 Q720 490 800 508 V694 Q690 676 568 690Z" fill="#f3e9cf" /><path d="M1032 690 L956 506 Q880 490 800 508 V694 Q910 676 1032 690Z" fill="#fbf4de" /><path d="M800 508 V694" stroke="#b9a987" strokeWidth="5" /><path d="M784 505 L800 508 V694 L778 685Z M816 505 L800 508 V694 L822 685Z" fill="#8a7658" opacity="0.3" />
      <g transform="matrix(1 0 -0.2 0.9 0 0)" fill="none" strokeLinecap="round"><path d={marks(794, 594, 100, 6, 1)} stroke="#3b4668" strokeWidth="6" strokeDasharray="26 8 14 8 34 8" /><path d={marks(958, 594, 122, 3, 2)} stroke="#3b4668" strokeWidth="6" strokeDasharray="18 8 40 8 22 8" /><path d="M956 682 h110 M956 708 h110 M956 734 h110" stroke="#c9bb98" strokeWidth="3" /></g>
      <path d="M784 498 q16 -8 32 0 v18 h-32Z" fill={BRASS} />
      <g transform="translate(900 640) rotate(-24)"><path d="M0 10 H190 l10 8 l-10 8 H20Z" fill={NIGHT} opacity="0.35" /><path d="M36 -9 H190 Q202 0 190 9 H36Z" fill="#1f3264" /><path d="M42 -4 H186" stroke="#6f8bd0" strokeWidth="3" /><path d="M36 -8 L14 -6 V6 L36 8Z" fill="#141d38" /><path d="M14 -6 L-14 0 L14 6Z" fill={BRASS_LIT} /><path d="M-10 0 H8" stroke="#6e4318" strokeWidth="1.5" /><path d="M96 -10 h10 v20 h-10Z M106 -13 h56 v5 h-56Z" fill={BRASS} /></g>
      {/* The watch, strap curled. */}
      <g transform="translate(396 626) scale(0.92 0.66)"><ellipse cx="6" cy="16" rx="124" ry="60" fill={NIGHT} opacity="0.35" /><g transform="rotate(-8)"><path d="M-40 -38 L-196 -27 Q-212 0 -196 27 L-40 38Z M40 -38 L176 -28 V28 L40 38Z" fill="#5a3424" /><path d="M-46 -30 L-190 -20 M-46 30 L-190 20 M46 -30 L170 -21 M46 30 L170 21" stroke="#9a6a48" strokeWidth="2.5" strokeDasharray="8 5" /><path d="M-176 0 h3 M-154 0 h3 M-132 0 h3 M-110 0 h3" stroke="#1d100c" strokeWidth="8" strokeLinecap="round" /><path d="M170 -36 h30 v72 h-30Z M170 0 h34" fill="none" stroke="#c4ccce" strokeWidth="7" /></g><circle r="66" fill="#8f98a0" /><circle r="56" fill="#f6f1e0" /><circle r="66" fill="none" stroke="#dfe8ec" strokeWidth="5" /><path d="M64 -8 h14 v16 h-14Z" fill="#8f98a0" /><path d={range(12).map((i) => { const a = (i * Math.PI) / 6; return `M${(Math.sin(a) * 50).toFixed(1)} ${(-Math.cos(a) * 50).toFixed(1)} L${(Math.sin(a) * 42).toFixed(1)} ${(-Math.cos(a) * 42).toFixed(1)}`; }).join(' ')} stroke={INK} strokeWidth="5" /><path d="M0 0 L-14 25 M0 0 L22 -34" stroke={INK} strokeWidth="6" strokeLinecap="round" /><circle r="5" fill={INK} /></g>
      <ellipse cx="1180" cy="668" rx="186" ry="26" fill={NIGHT} opacity="0.45" /><g transform="translate(1176 622) rotate(-3)"><PeakedCap id={`${id}-cap`} /></g>
      <Dark id={`${id}-dark`} x={800} y={440} r={1050} clear={0.5} o={0.82} />
    </g>
  );
}
