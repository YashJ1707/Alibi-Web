// Things picked up in the house, laid out under the lamp.
import type { ReactNode } from 'react';
import { WOOD, WOOD_DARK, WOOD_LIT, range } from '../scene/bits.tsx';
import { blend } from '../scene/light.ts';
import type { ExhibitArt } from './art.ts';
import { LAMP, SHADE, SILK, Table, Under, ZARI } from './cloth.tsx';

/** A turned metal piece standing on y: radius r at the foot, t at the top, swelling (or drawn in) by b. */
function Turned({ id, cx, y, h, r, t = r, b = 0, k = 0.17 }: { id: string; cx: number; y: number; h: number; r: number; t?: number; b?: number; k?: number }) {
  const m = (r + t) / 2 + b * 2;
  return (
    <g>
      <path d={`M${cx - r} ${y} A${r} ${r * k} 0 0 0 ${cx + r} ${y} Q${cx + m} ${y - h / 2} ${cx + t} ${y - h} A${t} ${t * k} 0 0 1 ${cx - t} ${y - h} Q${cx - m} ${y - h / 2} ${cx - r} ${y}Z`} fill={`url(#${id}brass)`} />
      <ellipse cx={cx} cy={y - h} rx={t} ry={t * k} fill="#e5b75c" />
      <path d={`M${cx - t} ${y - h} A${t} ${t * k} 0 0 0 ${cx + t} ${y - h}`} fill="none" stroke="#ffe9a8" strokeWidth="1.6" opacity="0.8" />
    </g>
  );
}

function BrassFill({ id }: { id: string }) {
  return (
    <linearGradient id={`${id}brass`} x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#8a5a1f" />
      <stop offset="0.2" stopColor="#f2cc74" />
      <stop offset="0.32" stopColor="#fff0b8" />
      <stop offset="0.46" stopColor="#cf9a40" />
      <stop offset="0.78" stopColor="#87551f" />
      <stop offset="1" stopColor="#4d2d18" />
    </linearGradient>
  );
}

const CRUST = '#4a1210';

export const oilLamp: ExhibitArt = {
  paint: (id) => {
    const cx = 280;
    const groove = (y: number, r: number, w = 5) => <path d={`M${cx - r} ${y} A${r} ${r * 0.17} 0 0 0 ${cx + r} ${y}`} fill="none" stroke={CRUST} strokeWidth={w} />;
    return (
      <g>
        <Table id={id} />
        <BrassFill id={id} />
        {/* The shadow it throws, and a ring of oil where it stood. */}
        <path d="M260 556 L640 470 Q740 452 748 476 Q740 508 660 520 L400 590Z" fill="#0d0819" opacity="0.35" />
        <ellipse cx={cx + 14} cy="556" rx="186" ry="36" fill="#0d0819" opacity="0.5" />
        <path d="M104 556 Q100 588 190 588 Q240 600 330 586 Q300 578 250 578 Q150 574 104 556Z" fill="#d6a545" opacity="0.35" />

        <Turned id={id} cx={cx} y={548} h={18} r={154} />
        {groove(531, 143, 7)}
        <Turned id={id} cx={cx} y={526} h={12} r={136} t={130} />
        {groove(514, 124, 7)}
        <Turned id={id} cx={cx} y={510} h={52} r={116} t={40} b={-20} />
        <Turned id={id} cx={cx} y={462} h={11} r={52} />
        {groove(451, 40)}
        <Turned id={id} cx={cx} y={450} h={26} r={30} t={22} b={-4} />
        <Turned id={id} cx={cx} y={426} h={48} r={20} b={16} />
        <Turned id={id} cx={cx} y={378} h={9} r={34} />
        <Turned id={id} cx={cx} y={368} h={78} r={22} t={16} b={-3} />
        <Turned id={id} cx={cx} y={290} h={8} r={30} />
        <Turned id={id} cx={cx} y={282} h={34} r={15} b={12} />
        <Turned id={id} cx={cx} y={248} h={7} r={26} />
        <Turned id={id} cx={cx} y={241} h={24} r={14} t={30} b={-4} />
        {/* The oil dish, with five lips for five wicks. */}
        <path d={`M${cx - 132} 186 Q${cx - 96} 226 ${cx - 28} 228 H${cx + 28} Q${cx + 96} 226 ${cx + 132} 186Z`} fill={`url(#${id}brass)`} />
        <path d={`M${cx - 150} 178 L${cx - 112} 166 Q${cx} 146 ${cx + 112} 166 L${cx + 150} 178 L${cx + 118} 196 Q${cx + 96} 206 ${cx + 84} 206 L${cx + 78} 222 L${cx + 50} 211 Q${cx} 218 ${cx - 50} 211 L${cx - 78} 222 L${cx - 84} 206 Q${cx - 106} 204 ${cx - 118} 196Z`} fill="#e9bd62" stroke="#8a5a1f" strokeWidth="2" strokeLinejoin="round" />
        <ellipse cx={cx} cy="184" rx="104" ry="20" fill="#3b2415" />
        <path d={`M${cx - 96} 190 Q${cx} 212 ${cx + 96} 190 Q${cx} 200 ${cx - 96} 190Z`} fill="#a8742c" />
        {[[-150, 178, -90, 183], [150, 178, 90, 183], [-78, 221, -52, 196], [78, 221, 52, 196]].map(([x1, y1, x2, y2]) => (
          <g key={`${x1}${y1}`}>
            <path d={`M${cx + x1!} ${y1} L${cx + x2!} ${y2}`} stroke="#eadfc6" strokeWidth="6" strokeLinecap="round" />
            <path d={`M${cx + x1!} ${y1} l${(x2! - x1!) * 0.25} ${(y2! - y1!) * 0.25}`} stroke="#15101a" strokeWidth="8" strokeLinecap="round" />
          </g>
        ))}
        <Turned id={id} cx={cx} y={186} h={12} r={24} t={13} />
        <Turned id={id} cx={cx} y={174} h={44} r={9} t={7} />
        <Turned id={id} cx={cx} y={130} h={6} r={18} />
        <Turned id={id} cx={cx} y={124} h={26} r={10} b={9} />
        <path d={`M${cx - 10} 98 Q${cx - 4} 82 ${cx} 52 Q${cx + 4} 82 ${cx + 10} 98Z`} fill={`url(#${id}brass)`} />

        {/* Where a cloth went over the foot: broad dull arcs across the shine. */}
        <g fill="none" stroke="#f7e2ac" strokeLinecap="round" opacity="0.5">
          <path d="M196 502 Q226 514 268 512" strokeWidth="8" />
          <path d="M222 487 Q240 494 270 493" strokeWidth="5" />
        </g>

        {/* The foot of it through a glass. */}
        <path d="M398 520 L520 350" stroke="#e9dcc0" strokeWidth="2.5" strokeDasharray="7 7" />
        <circle cx="392" cy="526" r="15" fill="none" stroke="#e9dcc0" strokeWidth="3" />
        <path d="M694 330 L758 412" stroke="#0d0819" strokeWidth="30" strokeLinecap="round" opacity="0.4" transform="translate(8 10)" />
        <path d="M694 330 L758 412" stroke={WOOD} strokeWidth="26" strokeLinecap="round" />
        <path d="M690 336 L750 412" stroke={WOOD_LIT} strokeWidth="6" strokeLinecap="round" />
        <circle cx="608" cy="222" r="150" fill="#0d0819" opacity="0.35" />
        <clipPath id={`${id}glass`}><circle cx="600" cy="214" r="138" /></clipPath>
        <g clipPath={`url(#${id}glass)`}>
          <path d="M450 60 H750 V360 H450Z" fill="#dca951" />
          <path d="M450 60 H750 V104 Q600 146 450 104Z" fill="#f0ca76" />
          <path d="M450 104 Q600 146 750 104 V126 Q600 168 450 126Z" fill={CRUST} />
          <path d="M450 126 Q600 168 750 126 V214 Q600 256 450 214Z" fill="#cf9840" />
          <path d="M450 214 Q600 256 750 214 V240 Q600 282 450 240Z" fill={CRUST} />
          <path d="M450 240 Q600 282 750 240 V360 H450Z" fill="#b57c30" />
          <path d="M450 126 Q600 168 750 126 M450 240 Q600 282 750 240" fill="none" stroke="#ffeeb6" strokeWidth="5" />
          {/* Dried in the grooves, flaking over the edge. */}
          <path d="M486 122 q14 14 34 12 q24 20 46 9 q30 10 52 3 q16 8 40 -5 q20 -2 40 -12" fill="none" stroke="#7c1d17" strokeWidth="6" strokeLinecap="round" />
          <path d="M470 232 q30 18 58 16 q22 16 46 8 q34 12 58 2 q36 4 78 -20" fill="none" stroke="#8a2119" strokeWidth="7" strokeLinecap="round" />
          <path d="M520 256 q4 16 -2 26 q10 -4 12 -22Z M634 262 q2 12 10 14 q0 -10 -2 -16Z" fill="#6a1814" />
          {/* The faces between are rubbed clean, but greasy. */}
          <g fill="none" stroke="#fff1c4" strokeLinecap="round">
            <path d="M482 166 Q560 196 640 184 M500 192 Q570 214 690 192 M520 302 Q610 320 680 296" strokeWidth="9" opacity="0.45" />
            <path d="M478 180 Q560 210 660 196 M508 318 Q600 334 670 314 M490 92 Q560 108 640 104" strokeWidth="4" opacity="0.55" />
          </g>
          {/* A single thread, snagged where the edge is rough. */}
          <path d="M592 236 q14 -8 24 6 C640 262 588 284 612 306 C634 324 668 300 652 284 C642 274 632 288 644 300" transform="translate(3 4)" fill="none" stroke="#3a1d10" strokeWidth="5" opacity="0.5" />
          <path d="M592 236 q14 -8 24 6 C640 262 588 284 612 306 C634 324 668 300 652 284 C642 274 632 288 644 300" fill="none" stroke={SILK.mid} strokeWidth="7" strokeLinecap="round" />
          <path d="M592 235 q14 -8 24 6 C640 261 588 283 612 305 C634 323 668 299 652 283" fill="none" stroke="#7fdba6" strokeWidth="2" strokeLinecap="round" />
        </g>
        <path d="M386 520 q12 4 6 13 q-8 8 4 13" fill="none" stroke={SILK.lit} strokeWidth="3" strokeLinecap="round" />
        <circle cx="600" cy="214" r="138" fill="none" stroke="#2a2536" strokeWidth="14" />
        <circle cx="600" cy="214" r="139" fill="none" stroke="#a9a4ba" strokeWidth="3" />
        <path d="M494 152 Q520 100 574 90" fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round" opacity="0.6" />
      </g>
    );
  },
};

/** A length of the silk hanging in folds: u runs across it and v down it, both 0..1. */
function hanging(p: { x1: number; x2: number; y1: number; spread: number; y2: number; folds: number; wave: number; dark: number }) {
  const phase = (u: number) => u * p.folds * Math.PI * 2 + Math.sin(u * 7) * 0.9;
  const at = (u: number, v: number): [number, number] => {
    const mid = (p.x1 + p.x2) / 2;
    const x = p.x1 + (p.x2 - p.x1) * u;
    return [
      x + (x - mid) * p.spread * v + Math.sin(phase(u) + 1.2) * p.wave * 0.5 * v,
      p.y1 + (p.y2 - p.y1) * v + Math.cos(phase(u)) * p.wave * v * v,
    ];
  };
  const point = (u: number, v: number) => at(u, v).map((n) => n.toFixed(1)).join(' ');
  /** A band between two heights, shaded fold by fold. */
  const band = (v1: number | ((u: number) => number), v2: number, c: { lit: string; mid: string; deep: string }, from = 0, to = 1, n = 84) => (
    <g>
      {range(n).map((i) => {
        const a = from + ((to - from) * i) / n;
        const z = Math.min(to, from + ((to - from) * (i + 1.25)) / n);
        const light = Math.sin(phase((a + z) / 2)) * 0.5 + 0.5;
        const own = light > 0.5 ? blend(c.mid, c.lit, (light - 0.5) * 2) : blend(c.deep, c.mid, light * 2);
        const top = (u: number) => (typeof v1 === 'number' ? v1 : Math.min(v2, v1(u)));
        return <path key={i} d={`M${point(a, top(a))} L${point(z, top(z))} L${point(z, v2)} L${point(a, v2)}Z`} fill={blend(own, '#0d0819', p.dark)} />;
      })}
    </g>
  );
  return { at, point, band };
}

export const silkShawl: ExhibitArt = {
  paint: (id) => {
    const back = hanging({ x1: 150, x2: 420, y1: 84, spread: 0.12, y2: 530, folds: 4, wave: 12, dark: 0.36 });
    const front = hanging({ x1: 210, x2: 610, y1: 74, spread: 0.2, y2: 486, folds: 5, wave: 17, dark: 0 });
    const length = (c: ReturnType<typeof hanging>, tassels: number) => (
      <g>
        <g strokeLinecap="round">
          {range(tassels).map((i) => {
            const [x, y] = c.at((i + 0.5) / tassels, 1);
            const stiff = c === front && i > tassels * 0.8;
            return (
              <g key={i} stroke={stiff ? '#33271a' : i % 2 ? '#c9952f' : '#e6bb55'} strokeWidth="2.6" fill="none">
                <path d={stiff ? `M${x} ${y - 2} l-3 30 M${x} ${y} l3 26` : `M${x} ${y - 2} q-3 14 -5 32 M${x} ${y - 2} q1 16 0 34 M${x} ${y - 2} q4 14 6 31`} />
                <circle cx={x} cy={y + 5} r="2.6" fill={stiff ? '#33271a' : ZARI.lit} stroke="none" />
              </g>
            );
          })}
        </g>
        {c.band(0, 1, SILK)}
        {/* A narrow gold edge up the sides, a line, then the broad woven border. */}
        {c.band(0, 1, ZARI, 0, 0.03, 3)}
        {c.band(0, 1, ZARI, 0.97, 1, 3)}
        {c.band(0.675, 0.69, ZARI)}
        {c.band(0.715, 0.965, ZARI)}
        {c.band(0.745, 0.752, SILK)}
        {c.band(0.925, 0.932, SILK)}
        {range(19).map((i) => {
          const u = 0.05 + i * 0.05;
          const d = `M${c.point(u, 0.77)} L${c.point(u + 0.02, 0.84)} L${c.point(u, 0.91)} L${c.point(u - 0.02, 0.84)}Z`;
          return <g key={i}><path d={d} fill={c === back ? '#0b3125' : SILK.deep} /><path d={`M${c.point(u, 0.805)} L${c.point(u + 0.008, 0.84)} L${c.point(u, 0.875)} L${c.point(u - 0.008, 0.84)}Z`} fill={c === back ? '#9a722c' : ZARI.lit} /></g>;
        })}
        {range(5).flatMap((row) => range(9).map((i) => {
          const [x, y] = c.at(0.1 + i * 0.1 + (row % 2) * 0.05, 0.14 + row * 0.115);
          return i === 8 && row % 2 ? null : <path key={`${row}-${i}`} d={`M${x} ${y - 7} q5 6 0 12 q-5 -6 0 -12Z`} fill={c === back ? '#8a6a2c' : ZARI.mid} />;
        }))}
      </g>
    );
    const oil = { lit: '#4b4424', mid: '#2b2a18', deep: '#12140e' };
    const rust = { lit: '#a04a26', mid: '#74290f', deep: '#451508' };
    return (
      <g>
        <Table id={id} />
        <path d="M190 100 H640 L690 520 Q560 580 420 548 Q300 600 170 566Z" transform="translate(16 18)" fill="#0d0819" opacity="0.3" />
        {length(back, 20)}
        {length(front, 30)}
        {/* The corner that dried hard. */}
        {front.band((u) => 1.02 - (u - 0.69) * 1.35 + Math.sin(u * 60) * 0.018, 1, oil, 0.7, 1, 34)}
        {front.band((u) => 1.0 - (u - 0.8) * 1.5 + Math.sin(u * 90) * 0.02, 0.985, rust, 0.8, 0.985, 24)}
        <g fill="none" strokeLinejoin="round" strokeLinecap="round">
          <path d={`M${front.point(0.8, 0.94)} L${front.point(0.87, 0.86)} L${front.point(0.91, 0.93)} L${front.point(0.97, 0.76)}`} stroke="#0e0b0a" strokeWidth="3" />
          <path d={`M${front.point(0.79, 0.92)} L${front.point(0.865, 0.84)} M${front.point(0.915, 0.9)} L${front.point(0.965, 0.73)}`} stroke="#d8c58a" strokeWidth="3" opacity="0.7" />
        </g>
        {/* The rail it hangs over, and the turn of cloth on top. */}
        <path d="M40 78 H760" stroke={WOOD_DARK} strokeWidth="26" strokeLinecap="round" />
        <path d="M44 72 H756" stroke={WOOD_LIT} strokeWidth="9" strokeLinecap="round" />
        <path d="M148 92 Q142 52 172 52 H590 Q618 52 612 92 Q560 74 500 88 Q400 72 330 90 Q240 74 148 92Z" fill={SILK.mid} />
        <path d="M160 62 Q300 50 596 60" fill="none" stroke={SILK.lit} strokeWidth="9" strokeLinecap="round" />
        <path d="M150 90 Q146 54 172 53 L184 53 Q160 60 164 88Z M611 92 Q616 54 590 53 L578 53 Q602 60 598 86Z" fill={ZARI.mid} />
        <path d="M232 88 q6 -24 0 -34 M356 86 q-8 -20 2 -34 M470 86 q8 -20 0 -34 M548 82 q-6 -16 2 -30" fill="none" stroke={SILK.deep} strokeWidth="4" opacity="0.7" />
      </g>
    );
  },
};

const SOLE = 'M72 0 C116 0 138 36 133 92 C129 142 112 180 115 232 C118 294 104 340 69 340 C34 340 23 294 27 236 C30 182 7 144 7 88 C7 36 32 0 72 0Z';

/** A leather sandal from above, toe up, in a 140 x 340 box. */
function Chappal({ children }: { children?: ReactNode }) {
  return (
    <g>
      <path d={SOLE} transform="translate(7 10)" fill="#2a160f" />
      <path d={SOLE} transform="translate(3 5)" fill="#5d3018" />
      <path d={SOLE} fill="#a9652f" />
      <path d="M72 10 C108 10 127 42 122 92 C118 142 102 180 105 232 C107 288 96 330 69 330 C43 330 34 288 37 236 C40 182 18 144 18 88 C18 42 38 10 72 10Z" fill="none" stroke="#f0cd8c" strokeWidth="2.6" strokeDasharray="7 5" />
      {/* Years of the same foot. */}
      <path d="M72 26 C100 26 112 54 108 92 C104 118 40 118 34 90 C30 52 44 26 72 26Z M70 236 C96 236 98 312 70 314 C42 312 44 236 70 236Z" fill="#5f3318" opacity="0.55" />
      <path d="M42 40 a9 8 0 1 0 18 0 a9 8 0 1 0 -18 0" fill="#5f3318" opacity="0.7" />
      {/* The band over the foot with its side flaps, the plait, and the ring for the toe. */}
      <path d="M-4 126 Q70 92 144 126 L140 178 Q70 142 0 178Z" fill="#1d0f0c" opacity="0.45" transform="translate(5 9)" />
      <path d="M-6 122 Q70 84 146 122 L142 176 Q70 136 -2 176Z" fill="#8a4a22" />
      <path d="M-6 122 Q70 84 146 122 L145 131 Q70 94 -5 131Z M-3 166 Q70 126 143 166 L142 176 Q70 136 -2 176Z" fill="#c98544" />
      <path d="M6 148 Q70 112 134 148" fill="none" stroke="#f0cd8c" strokeWidth="3" strokeDasharray="3 6" />
      <path d="M-6 122 l-9 18 l12 36 M146 122 l9 18 l-12 36" fill="#6d3719" stroke="#4a2413" strokeWidth="2" />
      <path d="M58 116 L52 56 M70 112 L62 54 M80 114 L70 56" stroke="#6d3719" strokeWidth="9" strokeLinecap="round" />
      <path d="M54 108 l22 -8 M53 96 l21 -8 M52 84 l20 -8 M50 72 l19 -8" stroke="#e0a45c" strokeWidth="5" strokeLinecap="round" />
      <path d="M38 62 Q40 28 62 30 Q82 34 78 62" fill="none" stroke="#6d3719" strokeWidth="12" strokeLinecap="round" />
      <path d="M41 54 Q46 34 60 34" fill="none" stroke="#e0a45c" strokeWidth="4" strokeLinecap="round" />
      <circle cx="66" cy="104" r="11" fill="#b5392c" /><circle cx="66" cy="104" r="5" fill="#e6bb55" />
      {children}
    </g>
  );
}

const WET = '#4b3422';
const DRY = '#8a6a48';

export const muddyChappals: ExhibitArt = {
  paint: (id) => (
    <g>
      <linearGradient id={`${id}step`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#a39a9c" />
        <stop offset="1" stopColor="#4c4658" />
      </linearGradient>
      <path d="M0 0 H800 V600 H0Z" fill={`url(#${id}step)`} />
      <path d="M0 330 L800 316 M262 134 L248 324 M560 134 L584 320 M410 322 L404 600" stroke="#3d3749" strokeWidth="4" opacity="0.6" />
      <g fill="#fff" opacity="0.12"><path d="M90 200 q30 -10 60 4 q-20 14 -60 -4Z M640 420 q40 -8 70 6 q-30 12 -70 -6Z M330 560 q30 -6 40 4 q-20 8 -40 -4Z" /></g>
      {/* The foot of the door, its bolt drawn back out of the socket. */}
      <path d="M0 0 H800 V112 H0Z" fill={WOOD} />
      <path d="M0 0 H800 V8 H0Z M196 0 h10 v112 h-10Z M402 0 h10 v112 h-10Z M606 0 h10 v112 h-10Z" fill={WOOD_DARK} />
      <path d="M0 112 H800 V136 H0Z" fill="#1a1020" />
      <path d="M0 104 H800 V114 H0Z" fill={WOOD_LIT} />
      <path d="M452 34 h22 v44 h-22Z M540 34 h22 v44 h-22Z M664 34 h26 v44 h-26Z" fill="#2c2a35" />
      <path d="M426 49 H610 v14 H426Z" fill="#b3aebb" /><path d="M426 49 H610 v4 H426Z" fill="#f2eef4" />
      <path d="M508 56 v30" stroke="#b3aebb" strokeWidth="11" strokeLinecap="round" />
      <path d="M672 50 h18 v13 h-18Z" fill="#0c0912" />

      {/* Mud trodden in from outside. */}
      <g fill={WET} opacity="0.85">
        <path d="M44 420 q30 -44 84 -24 q36 -20 58 14 q34 6 14 40 q10 40 -40 40 q-40 24 -72 -8 q-56 -8 -44 -62Z" />
        <path d="M596 176 q40 -22 74 2 q40 6 28 36 q10 30 -36 30 q-44 16 -58 -14 q-34 -24 -8 -54Z" />
        <path d="M640 500 q50 -20 84 6 q30 26 -14 42 q-54 16 -80 -8 q-14 -26 10 -40Z" />
        {[[232, 200, 9], [210, 236, 5], [580, 292, 8], [720, 300, 11], [744, 330, 5], [40, 540, 10], [90, 560, 6], [610, 580, 7], [118, 340, 7], [400, 190, 6], [418, 560, 8]].map(([x, y, r]) => <ellipse key={`${x}`} cx={x} cy={y} rx={r! * 1.4} ry={r} />)}
      </g>
      <g fill={DRY} opacity="0.7">
        <path d="M66 424 q26 -26 62 -10 q22 -8 34 12 q-20 14 -46 8 q-26 12 -50 -10Z M616 188 q26 -10 46 4 q-18 14 -46 -4Z M658 512 q26 -8 44 4 q-18 14 -44 -4Z" />
      </g>

      {[{ at: 'translate(230 196) rotate(-9 70 170) scale(1.1)', mirror: false }, { at: 'translate(420 204) rotate(15 70 170) scale(1.1)', mirror: true }].map(({ at, mirror }) => (
        <g key={at} transform={at}>
          <path d={SOLE} transform="translate(18 20)" fill="#0d0819" opacity="0.45" />
          <g transform={mirror ? 'translate(140 0) scale(-1 1)' : undefined}>
            <Chappal>
              {/* Caked round the edge, up over the heel and across the toe. */}
              <path d="M2 100 C-14 40 24 -14 74 -10 C128 -8 150 44 140 100 Q134 90 128 98 C132 44 112 12 84 14 Q74 24 62 12 C34 14 16 50 18 92 Q8 90 2 100Z" fill={WET} />
              <path d="M20 218 C10 300 28 356 70 354 C112 354 130 300 122 214 Q112 226 108 244 Q112 270 94 276 Q96 300 74 296 Q54 306 50 282 Q34 274 34 246 Q30 226 20 218Z" fill={WET} />
              <path d="M10 66 C16 24 42 0 74 0 C100 0 118 14 126 38 Q108 14 78 8 Q36 8 10 66Z M30 262 Q34 328 68 342 Q44 344 30 306Z M108 262 q8 20 -4 48 q-12 -20 4 -48Z M56 318 q14 -8 30 2 q-10 12 -30 -2Z" fill={DRY} />
              <path d="M12 138 q12 -14 24 -4 q14 2 8 14 q-14 10 -32 -10Z M100 140 q14 -8 26 2 q2 14 -12 12 q-14 0 -14 -14Z M84 206 q12 -6 14 6 q-8 10 -14 -6Z" fill={WET} />
              <path d="M18 138 q8 -8 16 -2 q-6 8 -16 2Z M106 142 q8 -4 14 2 q-6 6 -14 -2Z" fill={DRY} />
              <path d="M24 306 l10 -8 l-4 -14 M112 300 l-10 -4 l2 -12 M34 14 l10 6 M120 22 l-8 8" fill="none" stroke="#2a1a10" strokeWidth="2.4" />
            </Chappal>
          </g>
        </g>
      ))}
      <path d="M0 0 H800 V600 H0Z" fill={LAMP} opacity="0.07" />
    </g>
  ),
};

/** A drinks can standing on y = 0, 150 wide and 270 tall, with a made-up label. */
function Can({ id, dent }: { id: string; dent?: boolean }) {
  const side = dent
    ? 'M-75 -238 Q-75 -252 -62 -262 H62 Q75 -252 75 -238 L74 -150 L52 -122 L75 -92 V-14 Q75 0 60 6 Q0 20 -60 6 Q-75 0 -75 -14 V-84 L-60 -118 L-75 -140Z'
    : 'M-75 -238 Q-75 -252 -62 -262 H62 Q75 -252 75 -238 V-14 Q75 0 60 6 Q0 20 -60 6 Q-75 0 -75 -14Z';
  const clip = `${id}can${dent ? 'b' : 'a'}`;
  return (
    <g>
      <clipPath id={clip}><path d={side} /></clipPath>
      <path d={side} fill="#c8c6d2" />
      <g clipPath={`url(#${clip})`}>
        <path d="M-80 -236 Q0 -212 80 -236 V-16 Q0 10 -80 -16Z" fill="#a82a22" />
        <path d="M-80 -92 Q0 -64 80 -92 V-54 Q0 -26 -80 -54Z M-80 -226 Q0 -202 80 -226 V-216 Q0 -192 -80 -216Z" fill="#e6bb55" />
        <ellipse cx="0" cy="-146" rx="46" ry="42" fill="#f3e6c6" />
        <ellipse cx="0" cy="-146" rx="39" ry="35" fill="none" stroke="#a82a22" strokeWidth="3" />
        {/* A mug with a head on it. */}
        <path d="M-18 -152 h30 v28 q-15 6 -30 0Z" fill="#dc9428" />
        <path d="M12 -148 q14 0 12 11 q-2 9 -12 8" fill="none" stroke="#dc9428" strokeWidth="5" />
        <path d="M-22 -152 q-2 -12 10 -11 q4 -10 14 -4 q14 -3 14 14Z" fill="#fff" stroke="#cbb98e" strokeWidth="1.5" />
        <path d="M-75 -262 H-52 V20 H-75Z M52 -262 H80 V20 H52Z" fill={SHADE} opacity="0.35" />
        <path d="M22 -262 H80 V20 H22Z" fill={SHADE} opacity="0.25" />
        <path d="M-44 -262 H-28 V20 H-44Z" fill="#fff" opacity="0.5" />
        {dent && <path d="M-75 -140 L-60 -118 L-75 -84 M-60 -118 L-10 -108 L52 -122 M75 -150 L52 -122 L75 -92 M-10 -108 L-24 -84" fill="none" stroke="#4a0f12" strokeWidth="4" />}
        {dent && <path d="M-56 -124 L-10 -114 L48 -128" fill="none" stroke="#ffd9c0" strokeWidth="4" opacity="0.7" />}
      </g>
      {/* The lid: rim, open mouth, ring pull. */}
      <ellipse cx="0" cy="-262" rx="64" ry="17" fill="#8d8b9b" />
      <ellipse cx="0" cy="-263" rx="62" ry="15" fill="#e4e2ec" />
      <ellipse cx="0" cy="-261" rx="53" ry="11.5" fill="#b0aebc" />
      <ellipse cx="-4" cy="-256" rx="22" ry="6" fill="#0d0a14" />
      <ellipse cx="6" cy="-266" rx="15" ry="4.4" fill="none" stroke="#f6f5fa" strokeWidth="4" />
    </g>
  );
}

export const cansAndCap: ExhibitArt = {
  paint: (id) => (
    <g>
      <linearGradient id={`${id}roof`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#a08d86" />
        <stop offset="1" stopColor="#3f394e" />
      </linearGradient>
      <path d="M0 0 H800 V600 H0Z" fill={`url(#${id}roof)`} />
      {/* The foot of a black water tank, and grit on the slab. */}
      <path d="M0 0 H800 V166 Q400 220 0 166Z" fill="#17151f" />
      <path d="M0 44 Q400 96 800 44 M0 104 Q400 158 800 104" fill="none" stroke="#3a3748" strokeWidth="12" />
      <path d="M0 166 Q400 220 800 166 V196 Q400 252 0 196Z" fill="#0d0819" opacity="0.4" />
      <path d="M0 420 L280 398 L330 420 L520 392 L800 410 M330 420 L360 600" fill="none" stroke="#2f2a3c" strokeWidth="3" opacity="0.5" />
      <g fill="#241f30" opacity="0.4">{range(44).map((i) => <circle key={i} cx={(i * 137) % 800} cy={240 + ((i * 89) % 350)} r={1.5 + (i % 3)} />)}</g>

      <path d="M160 470 L360 414 Q420 408 400 440 L250 500Z" fill="#0d0819" opacity="0.35" />
      <ellipse cx="190" cy="466" rx="88" ry="20" fill="#0d0819" opacity="0.5" />
      <g transform="translate(180 452)"><Can id={id} /></g>

      <path d="M300 520 Q420 560 590 440 L600 470 Q470 580 320 552Z" fill="#0d0819" opacity="0.45" />
      <g transform="translate(326 470) rotate(74)"><Can id={id} dent /></g>
      <path d="M598 402 q18 10 14 26 q-20 8 -30 -4Z" fill="#c58d35" opacity="0.5" />

      {/* A lens cap: ridged rim, two spring catches, a loop for its cord. */}
      <g transform="translate(622 500)">
        <ellipse cx="10" cy="20" rx="122" ry="66" fill="#0d0819" opacity="0.5" />
        <path d="M-112 0 A112 60 0 0 0 112 0 V14 A112 60 0 0 1 -112 14Z" fill="#0c0b12" />
        <path d={range(37).map((i) => { const a = (i / 36) * Math.PI; return `M${(Math.cos(a) * 112).toFixed(1)} ${(Math.sin(a) * 60).toFixed(1)} v14`; }).join(' ')} stroke="#5c5a6c" strokeWidth="2.4" />
        <ellipse rx="112" ry="60" fill="#262531" />
        <ellipse rx="112" ry="60" fill="none" stroke="#6d6b7e" strokeWidth="2.5" />
        <ellipse rx="94" ry="49" fill="#1a1922" stroke="#454354" strokeWidth="2" />
        <path d="M-88 -16 Q-60 -22 -40 -14 V14 Q-60 22 -88 16 Q-94 0 -88 -16Z M88 -16 Q60 -22 40 -14 V14 Q60 22 88 16 Q94 0 88 -16Z" fill="#3b3a48" stroke="#0c0b12" strokeWidth="3" />
        <path d="M-78 -12 v24 M-69 -14 v28 M-60 -15 v30 M-51 -13 v26 M78 -12 v24 M69 -14 v28 M60 -15 v30 M51 -13 v26" stroke="#7d7b90" strokeWidth="3" />
        <path d="M-84 -34 A100 52 0 0 1 10 -52" fill="none" stroke="#e8e4f4" strokeWidth="5" strokeLinecap="round" opacity="0.6" />
        <path d="M104 24 q40 10 34 40 q-10 34 -70 24" fill="none" stroke="#17151f" strokeWidth="5" />
      </g>
      <path d="M0 0 H800 V600 H0Z" fill={LAMP} opacity="0.05" />
    </g>
  ),
};

/** Something with no drawing yet: wrapped, sealed and tagged. */
export const plainObject: ExhibitArt = {
  paint: (id) => {
    const bag = 'M212 96 H588 L604 520 Q400 548 196 520Z';
    return (
      <g>
        <Table id={id} />
        <Under d={bag} />
        <path d={bag} fill="#b98d5a" />
        <path d="M212 96 H588 L592 190 Q400 206 208 190Z" fill="#cda06a" />
        <path d="M208 190 Q400 206 592 190" fill="none" stroke="#7a5530" strokeWidth="4" />
        <path d="M250 240 L300 500 M548 250 Q520 380 540 504 M300 330 L420 300 L500 360" fill="none" stroke="#8f6838" strokeWidth="4" opacity="0.6" />
        <path d="M228 104 L214 510" stroke="#f0cf9a" strokeWidth="6" opacity="0.6" />
        <circle cx="400" cy="194" r="30" fill="#7c1d1d" /><circle cx="400" cy="194" r="20" fill="none" stroke="#c4574a" strokeWidth="4" />
        <path d="M426 206 Q500 240 508 290" fill="none" stroke="#efe3c8" strokeWidth="4" />
        <g transform="rotate(9 520 380)">
          <path d="M452 290 h110 l26 28 v150 h-162 v-150Z" fill="#f1e6cc" stroke="#a08a5e" strokeWidth="2" />
          <circle cx="507" cy="308" r="8" fill="#5a4a34" />
          <path d="M446 350 h120 M446 380 h120 M446 410 h84" stroke="#a08a5e" strokeWidth="4" />
        </g>
      </g>
    );
  },
};
