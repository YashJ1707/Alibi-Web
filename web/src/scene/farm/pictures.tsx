// One Way In: the cover, the opening panels, the picture for the turn in the story, and the road at the end.
import type { CSSProperties, ReactNode } from 'react';
import { FullBody } from '../../art/Portrait.tsx';
import { Shadow, range } from '../bits.tsx';
import { chance } from '../closeups/parts.tsx';
import { farmCloseups } from './closeups.tsx';
import { Axe } from './hall.tsx';
import { BareFoot, Boughs, CLAY, Dark, Drag, FLAME, Forest, Laterite, NIGHT, Planks, Pool, RUST, Rafters, Rain, SariHem, Shroud, Spatter, blot } from './parts.tsx';
import { Print } from './veranda.tsx';

interface Id { id: string }
const full = (y: number, to = 960) => `M-80 ${y} H1680 V${to} H-80Z`;
const nothing: ReadonlySet<string> = new Set();

/** The house from the front, 700 wide and about 330 high, standing on y = 0 about the origin. */
function House({ id, light, door = 'dark', glow = true }: { id: string; light: number; door?: 'dark' | 'lit'; glow?: boolean }) {
  return (
    <g>
      <Laterite id={`${id}-wall`} x={-300} y={-170} w={600} h={170} light={light} block={56} course={28} /><path d="M-300 -170 H300 V-96 Q0 -80 -300 -96Z" fill={NIGHT} opacity="0.65" />
      <path d="M-46 0 V-128 H46 V0Z" fill="#150c0c" />{door === 'lit' && <path d="M-36 0 V-118 H36 V0Z" fill="#e39a48" />}<path d="M-46 -128 H-34 V0 H-46Z M34 -128 H46 V0 H34Z M-46 -128 H46 V-116 H-46Z" fill="#33201b" />
      {[-210, 170].map((x, i) => <g key={x}><path d={`M${x} -112 h50 v56 h-50Z`} fill={i && glow ? FLAME : '#120c0f'} /><path d={`M${x} -112 h50 v56 h-50Z M${x + 17} -112 v56 M${x + 34} -112 v56`} fill="none" stroke="#33201b" strokeWidth="6" /></g>)}
      <path d="M-390 -150 L-250 -330 H250 L390 -150 Q0 -128 -390 -150Z" fill="#3a1d19" /><path d={range(27).map((i) => `M${-250 + i * 19.2} -330 L${-390 + i * 30} ${-150 + Math.sin((i / 26) * Math.PI) * 11}`).join(' ')} stroke="#1c0e0f" strokeWidth="4" /><path d="M-284 -286 H284 M-320 -240 H320 M-356 -194 H356" stroke="#552a22" strokeWidth="3.5" opacity="0.8" /><path d="M-256 -330 H256" stroke="#6d392d" strokeWidth="12" strokeLinecap="round" />
      {[-330, -120, 100, 320].map((x) => <path key={x} d={`M${x} -146 h13 V4 h-13Z`} fill="#221614" />)}<path d="M-360 0 H360 V16 H-360Z" fill="#4c332d" />
    </g>
  );
}

/** Smoke going straight up from a cold wet roof. */
const Smoke = ({ id, x, y, h }: { id: string; x: number; y: number; h: number }) => (
  <g><linearGradient id={id} x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#c5cccb" stopOpacity="0.75" /><stop offset="1" stopColor="#c5cccb" stopOpacity="0" /></linearGradient><path d={`M${x} ${y} q-14 ${-h * 0.25} 4 ${-h * 0.45} q18 ${-h * 0.22} -6 ${-h * 0.55} h34 q10 ${h * 0.3} -10 ${h * 0.55} q-14 ${h * 0.2} -8 ${h * 0.45}Z`} fill={`url(#${id})`} /></g>
);

/** The clay path under its thatch, running away from the eye to a door. Everything on it goes one way. */
function PathIn({ id, children }: Id & { children?: ReactNode }) {
  return (
    <g>
      <path d={full(-60)} fill="#0c1416" /><Forest id={`${id}-l`} x={-80} w={560} top={-60} foot={470} light={0.12} seed={5} /><Forest id={`${id}-r`} x={1120} w={560} top={-60} foot={470} light={0.12} seed={9} />
      <path d="M-80 430 H1680 V960 H-80Z" fill="#23282a" /><path d="M20 520 q80 -16 150 2 M-40 660 q90 -20 200 4 M1370 500 q80 -16 150 2 M1420 640 q90 -20 190 4 M1330 800 q90 -16 170 2 M60 820 q80 -16 160 2" stroke="#8b9c9f" strokeWidth="5" fill="none" opacity="0.45" strokeLinecap="round" />
      <Rain x={-60} y={-60} w={520} h={980} n={70} seed={2} o={0.35} long={80} /><Rain x={1150} y={-60} w={520} h={980} n={70} seed={6} o={0.35} long={80} />
      <Laterite id={`${id}-wall`} x={440} y={60} w={720} h={360} light={0.12} block={72} course={36} />
      <path d="M690 400 V120 H910 V400Z" fill="#1c1110" /><path d="M706 400 V136 H894 V400Z" fill="#e39a48" /><path d="M706 400 V136 H894 V400Z" fill="#6d2f18" opacity="0.35" /><path d="M706 136 h70 V400 h-70Z" fill="#33201a" /><path d="M716 136 v264 M740 136 v264 M762 136 v264" stroke="#1c1110" strokeWidth="4" />
      <path d="M690 396 H910 L1210 960 H390Z" fill={CLAY.deep} /><path d="M704 398 H896 L1160 960 H440Z" fill="#8a3b27" /><path d="M730 400 H870 L980 960 H620Z" fill="#c4643e" opacity="0.55" />
      <path d={range(12).map((i) => { const t = Math.pow(i / 11, 1.7); return `M${800 - 90 - t * 210} ${420 + t * 440} q${60 + t * 130} ${-8 - t * 14} ${150 + t * 330} 2`; }).join(' ')} stroke="#5a2318" strokeWidth="4" fill="none" opacity="0.6" />
      {children}
      {/* The awning. */}
      <path d="M470 -60 L560 420 M1130 -60 L1040 420" stroke="#4a3b28" strokeWidth="16" strokeLinecap="round" /><path d="M300 -60 V960 M1300 -60 V960" stroke="#5d4a2e" strokeWidth="30" /><path d="M292 -60 V960 M1292 -60 V960" stroke="#94794a" strokeWidth="5" /><path d="M285 160 h30 M285 420 h30 M285 700 h30 M1285 160 h30 M1285 420 h30 M1285 700 h30" stroke="#2b2015" strokeWidth="7" />
      <path d="M180 -60 H1420 V60 Q1100 40 1010 130 H590 Q500 40 180 60Z" fill="#33281c" /><path d={range(74).map((i) => { const x = 190 + i * 16.7; const y = Math.abs(x - 800) < 215 ? 100 : 100 - (Math.abs(x - 800) - 215) * 0.18; return `M${x.toFixed(0)} -20 l${(i % 5) - 2} ${(y + ((i * 37) % 38)).toFixed(0)}`; }).join(' ')} stroke="#6b5636" strokeWidth="6" opacity="0.8" strokeLinecap="round" />
    </g>
  );
}

const TRAIL = range(8).map((i) => { const t = Math.pow((i + 0.3) / 8, 1.6); return { x: 800 + (i % 2 ? 1 : -1) * (13 + t * 46), y: 424 + t * 450, s: 0.42 + t * 1.75, turn: i % 2 ? 174 : 186 }; });
const Trail = ({ deep = '#2a0f0b' }: { deep?: string }) => <g>{TRAIL.map((p, i) => <Print key={i} {...p} deep={deep} />)}</g>;

export function Cover({ id }: Id) {
  return (
    <g>
      <PathIn id={id}><Trail /><Pool id={`${id}-door`} x={800} y={430} rx={330} ry={200} o={0.5} /></PathIn>
      {/* The farm's axe, hanging nearer than anything else. */}
      <path d="M1034 -60 H1146 V960 H1034Z" fill="#33211c" /><path d="M1034 -60 H1048 V960 H1034Z" fill="#7a4c33" /><path d="M1074 -60 q10 300 -4 560 t6 460 M1118 -60 q-10 260 4 520 t-4 500" stroke="#1c1110" strokeWidth="4" fill="none" />
      <g transform="translate(1088 190) scale(1.75)"><path d="M-5 60 L-2 290" stroke={NIGHT} strokeWidth="14" opacity="0.5" transform="translate(10 6)" /><Axe light={0.42} /></g>
      <path d="M1044 268 h34 v24 h-34Z M1100 268 h34 v24 h-34Z" fill="#6f4e38" stroke="#1c1110" strokeWidth="4" />
      <Dark id={`${id}-dark`} x={830} y={430} r={960} clear={0.3} o={0.85} />
    </g>
  );
}

export function PlacePicture({ id }: Id) {
  return (
    <g>
      <Forest id={`${id}-hill`} top={-60} foot={620} light={0.34} seed={2} />
      <path d="M-80 500 Q300 420 620 500 Q900 430 1200 490 Q1480 430 1680 500 V960 H-80Z" fill="#17282a" />
      <Smoke id={`${id}-smoke`} x={872} y={250} h={330} />
      <g transform="translate(800 540) scale(0.86)"><House id={id} light={0.2} glow={false} /></g>
      <path d="M700 554 H900 L1080 960 H520Z" fill="#4a3f3d" /><path d="M690 590 H910 M660 650 H940 M630 720 H970 M596 800 H1004" stroke="#8b9c9f" strokeWidth="5" opacity="0.5" />
      <path d={`M-80 960 V640 ${range(58).map((i) => `q8 ${-50 - (i % 4) * 16} 15 0 q8 ${-36 - (i % 3) * 18} 15 0`).join(' ')} V960Z`} fill="#0d191b" /><path d="M560 960 L690 600 H910 L1040 960Z" fill="#33302f" />
      <Boughs x={70} side={1} seed={7} /><Boughs x={1540} side={-1} top={60} seed={12} />
      <Rain n={260} long={90} o={0.34} seed={3} /><Dark id={`${id}-dark`} x={810} y={400} r={1050} clear={0.3} o={0.8} />
    </g>
  );
}

export function RoadPicture({ id }: Id) {
  return (
    <g>
      <Forest id={`${id}-hill`} top={-60} foot={480} light={0.42} seed={11} />
      <path d="M-80 420 H1680 V960 H-80Z" fill="#26302f" />
      {/* The cut side of the hill, and all of it that has come across the road. */}
      <path d="M760 -60 Q800 120 900 220 Q960 300 1100 380 L1680 460 V-60Z" fill="#6d2f22" /><path d="M860 -60 Q900 100 1010 210 M1000 -60 Q1050 120 1190 240 M1180 -60 Q1230 100 1390 240" stroke="#8f452f" strokeWidth="16" fill="none" opacity="0.7" strokeLinecap="round" />
      <path d="M660 430 H930 L1300 960 H60Z" fill="#33363a" /><path d="M790 450 L720 960" stroke="#a9a99c" strokeWidth="11" strokeDasharray="44 40" opacity="0.7" /><path d="M640 520 h150 M520 640 h210 M420 770 h200" stroke="#a3b4b6" strokeWidth="5" opacity="0.4" strokeLinecap="round" />
      <path d="M430 560 Q470 440 610 420 Q660 330 800 330 Q960 250 1100 300 L1680 330 V960 H1180 Q1080 760 900 690 Q760 640 640 640 Q480 640 430 560Z" fill={CLAY.low} /><path d="M480 560 Q540 470 650 450 Q700 370 830 370 Q960 300 1120 350 L1680 400 V640 Q1300 520 1040 580 Q860 560 740 590 Q560 620 480 560Z" fill="#a8482c" />
      <path d="M560 540 Q640 490 760 500 M800 420 Q920 370 1050 400 M900 520 Q1080 470 1260 500 M1140 610 Q1300 580 1460 620 M700 610 q80 -14 160 6" stroke="#cd6b42" strokeWidth="10" fill="none" opacity="0.6" strokeLinecap="round" />
      {[[600, 590, 54], [742, 650, 38], [966, 640, 66], [1150, 700, 48], [520, 560, 28], [860, 470, 40]].map(([x, y, r], i) => <g key={x}><path d={blot(r!, r! * 0.72, i * 7 + 2, 8)} transform={`translate(${x} ${y})`} fill="#43312e" /><path d={blot(r! * 0.7, r! * 0.4, i * 7 + 2, 8)} transform={`translate(${x! - r! * 0.12} ${y! - r! * 0.24})`} fill="#7a5a50" /></g>)}
      {/* A tree brought down with its roots, and the telephone wire under it. */}
      <path d="M690 540 L1130 250 L1156 280 L726 574Z" fill="#3a2a24" /><path d="M700 540 L1130 256" stroke="#6b5045" strokeWidth="6" /><path d="M708 560 q-50 -8 -76 -50 M704 566 q-60 10 -90 -8 M712 570 q-40 30 -70 34 M720 566 q-10 40 -34 58" stroke="#3a2a24" strokeWidth="11" fill="none" strokeLinecap="round" /><path d="M1130 262 q30 -70 100 -90 M1110 276 q-10 -70 30 -120 M1144 268 q70 -10 120 20" stroke="#3a2a24" strokeWidth="10" fill="none" strokeLinecap="round" /><path d={blot(90, 54, 3)} transform="translate(1216 180)" fill="#1c302f" /><path d={blot(80, 50, 8)} transform="translate(1140 150)" fill="#243b39" />
      <path d="M470 600 L560 90" stroke="#4a3830" strokeWidth="18" strokeLinecap="round" /><path d="M500 128 L612 150" stroke="#4a3830" strokeWidth="13" strokeLinecap="round" /><path d="M512 118 v-16 M600 138 v-16" stroke="#c9d0cf" strokeWidth="11" strokeLinecap="round" /><path d="M-80 60 Q230 200 512 104 M600 124 Q640 330 624 420 Q616 470 660 480" stroke="#16191c" strokeWidth="5" fill="none" />
      <Boughs x={40} side={1} top={120} seed={4} /><path d="M300 960 L330 660 H346 L352 960Z M150 960 L170 680 H186 L192 960Z" fill="#d8d3c4" /><path d="M322 730 h26 v40 h-28Z M164 750 h26 v40 h-28Z" fill="#23262a" />
      <Rain n={260} long={96} o={0.36} seed={8} /><Dark id={`${id}-dark`} x={800} y={420} r={1080} clear={0.35} o={0.75} />
    </g>
  );
}

export function VictimPicture({ id }: Id) {
  return (
    <g>
      <g transform="translate(0 -140)">
      <path d={full(-60, 320)} fill="#2b2123" /><Laterite id={id} x={-80} y={200} w={1760} h={120} light={0.18} block={128} course={58} />
      {/* The third, through the far door. */}
      <path d="M1036 320 V60 H1400 V320Z" fill="#160e0f" /><path d="M1054 320 V78 H1382 V320Z" fill="#33251f" /><path d="M1054 300 Q1200 276 1382 300 V320 H1054Z" fill="#7d6432" /><Pool id={`${id}-far`} x={1220} y={250} rx={200} ry={150} o={0.4} /><g transform="translate(1090 306) scale(0.56)"><Shroud id={`${id}-c`} light={0.45} stains={[[38, -42, 48, 32], [110, 8, 40, 14]]} /></g>
      <path d={full(320, 1110)} fill="#4b3833" /><path d={range(17).map((i) => `M${800 + (i - 8) * 150} 320 L${800 + (i - 8) * 330} 1110`).join(' ')} stroke="#211617" strokeWidth="6" />
      <Drag d="M1660 400 Q1280 420 960 470" w={60} seed={7} /><path d={blot(300, 44, 9)} transform="translate(520 480)" fill={RUST.deep} opacity="0.85" /><path d={blot(420, 62, 4)} transform="translate(560 640)" fill={RUST.base} opacity="0.85" /><path d={blot(300, 40, 14)} transform="translate(540 650)" fill={RUST.deep} opacity="0.8" /><Spatter x={420} y={320} r={300} n={30} seed={6} />
      <g transform="translate(150 440) scale(1.32)"><Shroud id={`${id}-a`} light={0.5} stains={[[36, -44, 50, 32], [106, 8, 40, 14]]} /></g>
      <g transform="translate(80 606) scale(1.5)">
        <Shroud id={`${id}-b`} light={0.56} stains={[[38, -42, 60, 37], [112, 8, 48, 17], [200, -52, 36, 20]]}>
          <SariHem out={false} />
        </Shroud>
      </g>
      </g>
      <Dark id={`${id}-dark`} x={840} y={340} r={980} clear={0.3} o={0.85} />
    </g>
  );
}

export function PrintsPicture({ id }: Id) {
  return (
    <g>
      <PathIn id={id}><Trail /><Pool id={`${id}-door`} x={800} y={420} rx={300} ry={170} o={0.4} /></PathIn>
      <Dark id={`${id}-dark`} x={800} y={470} r={940} clear={0.35} o={0.8} />
    </g>
  );
}

export function HearthPicture({ id }: Id) {
  return (
    <g>
      <path d={full(-60)} fill="#33251f" />
      <g transform="translate(200 -17) scale(1.2 0.78)">{farmCloseups.hearth!.paint({ visible: nothing, examined: nothing }, `${id}-h`)}</g>
      <path d="M-80 -60 H150 V960 H-80Z" fill="#120c0e" /><path d="M150 -60 h34 V960 h-34Z" fill="#33211c" />
      <path d="M288 -60 H704 V190 H288Z" fill="#2f2322" />
      {/* Washed, and stood up to dry. */}
      <path d="M474 192 l-8 -92 h84 l-8 92Z" fill="#c3cac7" stroke="#59625f" strokeWidth="5" /><path d="M484 112 l6 66" stroke="#fff" strokeWidth="8" strokeLinecap="round" />
      <g transform="translate(662 112)"><ellipse cx="6" cy="78" rx="70" ry="9" fill={NIGHT} opacity="0.5" /><circle r="78" fill="#c3cac7" stroke="#59625f" strokeWidth="5" /><circle r="56" fill="none" stroke="#7e8885" strokeWidth="5" /><path d="M-52 -34 Q-28 -64 14 -62" stroke="#fff" strokeWidth="9" fill="none" strokeLinecap="round" /><path d="M20 22 q9 14 0 20 q-9 -6 0 -20Z M-24 30 q9 14 0 20 q-9 -6 0 -20Z" fill="#eef6f4" /></g>
      <Dark id={`${id}-dark`} x={800} y={420} r={960} clear={0.3} o={0.8} />
    </g>
  );
}

export function PeoplePicture({ id }: Id) {
  return (
    <g>
      <Forest id={`${id}-hill`} top={-60} foot={640} light={0.42} seed={6} /><path d={full(600)} fill="#3b3c3d" />
      <Rain n={230} long={92} o={0.42} seed={5} />
      <Rafters y={76} light={0.25} /><path d={range(38).map((i) => `M${-60 + i * 46} 90 q3 ${90 + (i % 4) * 60} -4 ${200 + (i % 5) * 70}`).join(' ')} stroke="#d5e2e0" strokeWidth="3.5" fill="none" opacity="0.3" />
      <path d={full(700)} fill="#4a3a39" /><path d="M-80 700 H1680 V716 H-80Z" fill="#7a6058" /><path d="M200 716 L-60 960 M560 716 L480 960 M1040 716 L1120 960 M1400 716 L1660 960 M-80 810 H1680" stroke="#2a2022" strokeWidth="6" />
      {[70, 1500].map((x) => <g key={x}><path d={`M${x} 76 h38 V716 h-38Z`} fill="#33211c" /><path d={`M${x} 76 h10 V716 h-10Z`} fill="#6a4431" /></g>)}
      {([['rekha', 262], ['tony', 610], ['anusuya', 966], ['dattaram', 1312]] as const).map(([look, x], i) => <g key={look} className="opening-figure" style={{ '--n': i } as CSSProperties}><g transform={`translate(${x - 141} 96) scale(1.18)`}><Shadow x={120} y={634} rx={90} /><FullBody look={look} mood="calm" /></g></g>)}
      <Pool id={`${id}-lamp`} x={790} y={300} rx={900} ry={520} o={0.2} />
    </g>
  );
}

export function JobPicture({ id }: Id) {
  return (
    <g>
      <path d={full(-60, 640)} fill="#2e2425" /><Laterite id={id} x={-80} y={500} w={1760} h={140} light={0.2} block={128} course={48} />
      {/* The front door from inside. Its bar still lies in one bracket; the rest of it is in splinters. */}
      <path d="M560 640 V-40 H1040 V640Z" fill="#150d0d" /><path d="M590 640 V-20 H1010 V640Z" fill="#52676a" /><path d="M590 470 q60 -80 120 -20 q60 -90 130 -10 q80 -70 170 10 V640 H590Z" fill="#20312f" /><Rain x={600} y={-20} w={400} h={640} n={70} seed={7} o={0.45} long={74} />
      <g transform="rotate(5 610 640)"><Planks x={600} y={-10} w={240} h={650} n={4} light={0.4} /><path d="M600 80 h240 v44 h-240Z M600 480 h240 v44 h-240Z" fill="#5a3b2a" stroke="#1c1212" strokeWidth="5" /><path d="M840 230 l-34 24 l30 26 l-44 30 l48 40 V230Z" fill="#26393a" /></g>
      <path d="M556 262 h56 v74 h-56 v-20 h32 v-34 h-32Z M1044 262 h-56 v74 h56 v-20 h-32 v-34 h32Z" fill="#4b5258" stroke="#15181b" strokeWidth="4" /><path d="M500 280 L690 288 L664 296 L706 306 L650 308 L688 320 L500 316Z" fill="#8a5c3b" stroke="#24150f" strokeWidth="4" strokeLinejoin="round" /><path d="M1100 280 L930 270 L958 284 L900 288 L950 298 L916 312 L1100 316Z" fill="#8a5c3b" stroke="#24150f" strokeWidth="4" strokeLinejoin="round" />
      <path d={full(640)} fill="#46342f" /><path d={range(15).map((i) => `M${800 + (i - 7) * 170} 640 L${800 + (i - 7) * 300} 960`).join(' ')} stroke="#1f1516" strokeWidth="6" /><path d="M640 668 l70 -12 M760 690 l54 16 M900 660 l64 12 M700 720 l40 -20 M860 720 l70 -8" stroke="#a87045" strokeWidth="9" strokeLinecap="round" />
      {/* The inspector's own pressure lamp, hung from the beam. */}
      <path d="M940 -60 V186" stroke="#15181b" strokeWidth="6" /><g transform="translate(940 400)"><path d="M-44 0 q0 -44 44 -46 q44 2 44 46Z" fill="#aab2b0" stroke="#3b4142" strokeWidth="4" /><path d="M-28 -46 h56 v-86 h-56Z" fill="#fff1c4" /><path d="M-13 -58 q-8 -40 13 -62 q21 22 13 62Z" fill="#fff" /><path d="M-28 -46 V-132 M28 -46 V-132 M-9 -46 V-132 M9 -46 V-132" stroke="#4b5253" strokeWidth="4" /><path d="M-52 -132 Q0 -176 52 -132Z" fill="#7a8482" stroke="#3b4142" strokeWidth="4" /><path d="M-46 -30 Q-86 -210 0 -214 Q86 -210 46 -30" stroke="#3b4142" strokeWidth="5" fill="none" /></g>
      <Pool id={`${id}-lamp`} x={940} y={310} rx={700} ry={470} o={0.55} /><Dark id={`${id}-dark`} x={1000} y={400} r={1000} clear={0.3} o={0.8} />
    </g>
  );
}

/** The picture for the turn in the story. Nothing before it may look like this one. */
export function RevealPicture({ id }: Id) {
  return (
    <g>
      <path d={full(-60, 560)} fill="#5e4437" /><path d={range(18).map((i) => `M${(i * 197) % 1650 - 40} ${30 + ((i * 89) % 440)} q34 -14 66 2`).join(' ')} stroke="#7d5f4c" strokeWidth="5" fill="none" strokeLinecap="round" /><Laterite id={id} x={-80} y={460} w={1760} h={100} light={0.4} block={128} course={50} />
      <Pool id={`${id}-wall`} x={860} y={250} rx={620} ry={470} o={0.7} />
      {/* The big silvered frame, down off its nail: somebody is standing where the picture was. */}
      <path d="M560 14 H1002 V494 H560Z" fill={NIGHT} opacity="0.5" transform="translate(16 18)" /><path d="M560 14 H1002 V494 H560Z" fill="#a9a9a6" /><path d="M560 14 H1002 L964 52 H598 V456 L560 494Z" fill="#dcdbd4" /><path d="M576 30 H986 V478 H576Z" fill="none" stroke="#565a60" strokeWidth="7" strokeDasharray="6 16" /><path d="M602 56 H960 V452 H602Z" fill="#8b7052" /><path d="M602 56 H960 V72 H602Z" fill={NIGHT} opacity="0.4" /><path d="M620 440 L770 60 h60 L690 440Z" fill="#fff" opacity="0.1" />
      <path d={full(556)} fill="#4d3830" /><path d={range(17).map((i) => `M${800 + (i - 8) * 150} 556 L${800 + (i - 8) * 300} 960`).join(' ')} stroke="#211617" strokeWidth="6" />
      {/* One line of clay, in from the door, stopping where she stands. */}
      {range(7).map((i) => <g key={i} transform={`translate(${-10 + i * 104} ${620 + (i % 2) * 34}) rotate(${-84 + (i % 2) * 6})`}><Print x={0} y={0} s={1.25} deep="#a8482c" /></g>)}
      <g transform="translate(652 18) scale(1.08)"><Shadow x={120} y={634} rx={96} /><FullBody look="rekha" mood="sad" /></g>
      {/* Its garland hangs in front of her. */}
      <g>{range(33).map((i) => { const t = i / 32; const x = 584 + t * 394; const y = 34 + Math.sin(t * Math.PI) * 350; return <circle key={i} cx={x.toFixed(1)} cy={y.toFixed(1)} r="13" fill={i % 3 ? '#a5642c' : '#c9953c'} stroke="#4a2a18" strokeWidth="2.5" />; })}</g>
      {/* The other sheet, and the sari that was lent. */}
      <g transform="translate(1730 770) scale(-1.5 1.5)"><Shroud id={`${id}-s`} light={0.5} stains={[[38, -42, 56, 34], [112, 8, 46, 16], [200, -52, 34, 18]]}><SariHem out /><g transform="translate(546 14) scale(1.04)"><BareFoot rubbed /></g></Shroud></g>
      <Pool id={`${id}-lamp`} x={780} y={330} rx={760} ry={560} o={0.28} /><Dark id={`${id}-dark`} x={830} y={360} r={980} clear={0.35} o={0.8} />
    </g>
  );
}

/** Below the farm on the day the road is open: the steps, the wet road, and the house over it. The ground is at y = 800. */
export function FarmRoad({ id }: Id) {
  return (
    <g>
      <Forest id={`${id}-hill`} top={-60} foot={560} light={0.36} seed={14} />
      <path d="M-80 520 Q300 430 640 470 Q1000 430 1300 480 Q1500 450 1680 500 V740 H-80Z" fill="#1f3130" />
      <g transform="translate(800 478) scale(0.98)"><House id={id} light={0.32} door="lit" /></g>
      <path d="M700 494 H900 L960 720 H640Z" fill="#6a4c44" /><path d={range(8).map((i) => { const y = 510 + i * 27; const k = (y - 494) / 226; return `M${700 - k * 60} ${y} H${900 + k * 60}`; }).join(' ')} stroke="#30211f" strokeWidth="7" /><path d={range(8).map((i) => { const y = 516 + i * 27; const k = (y - 494) / 226; return `M${712 - k * 60} ${y} H${888 + k * 60}`; }).join(' ')} stroke="#a3b4b0" strokeWidth="3" opacity="0.6" />
      <Laterite id={`${id}-bank`} x={-80} y={610} w={720} h={110} light={0.3} block={84} course={37} /><Laterite id={`${id}-bank2`} x={960} y={610} w={720} h={110} light={0.3} block={84} course={37} /><path d={`M-80 616 ${range(24).map((i) => `q8 ${-30 - (i % 4) * 9} 15 0 q8 ${-20 - (i % 3) * 9} 15 0`).join(' ')} V622 H-80Z M960 616 ${range(24).map((i) => `q8 ${-26 - (i % 3) * 11} 15 0 q8 ${-22 - (i % 4) * 8} 15 0`).join(' ')} V622 H960Z`} fill="#24403a" />
      <linearGradient id={`${id}-wet`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4b4f51" /><stop offset="1" stopColor="#262a2d" /></linearGradient><path d={full(716)} fill={`url(#${id}-wet)`} /><path d="M-80 716 H1680 V734 H-80Z" fill="#7a3a28" /><path d="M740 736 H860 L910 940 H690Z" fill="#ffc87a" opacity="0.2" />
      <path d="M300 760 h150 M1060 772 h170 M520 806 h110 M930 830 h190 M180 850 h220 M1280 850 h170 M660 880 h230" stroke="#b5c8c6" strokeWidth="4" opacity="0.4" strokeLinecap="round" /><path d="M60 740 q120 26 240 8 M1180 744 q160 24 330 4" stroke="#a8482c" strokeWidth="12" fill="none" opacity="0.6" strokeLinecap="round" />
      <path d="M118 760 L140 240" stroke="#3a2c26" strokeWidth="16" strokeLinecap="round" /><path d="M96 282 L190 288" stroke="#3a2c26" strokeWidth="11" strokeLinecap="round" /><path d="M-80 220 Q20 300 106 270 M182 276 Q500 420 900 250 Q1300 120 1680 200" stroke="#16191c" strokeWidth="4" fill="none" />
      <path d={range(10).map((i) => `M${-60 + i * 180} ${900 + chance(i) * 40} h60`).join(' ')} stroke="#a8482c" strokeWidth="6" opacity="0.4" strokeLinecap="round" />
    </g>
  );
}
