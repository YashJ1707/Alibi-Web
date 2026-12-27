// Smaller finds: a card, a cheque, an envelope, a packet, a letter.
import { WOOD, WOOD_LIT, range } from '../scene/bits.tsx';
import type { ExhibitArt } from './art.ts';
import { SHADE, Table, Under } from './cloth.tsx';
import type { Block } from './words.ts';

const INK = '#2a2118';
const BLUE = '#23356e';
/** Latin capitals only: nothing in small letters, and nothing in another script. */
const CAPITALS = /^(?=.*[A-Z]{3})[A-Z\d\s.,:;'&()/-]+$/;

export const visitingCard: ExhibitArt = {
  paint: (id) => (
    <g>
      <path d="M0 0 H800 V600 H0Z" fill={WOOD} />
      <path d="M0 0 H800 V92 H0Z" fill="#8c2f2a" /><path d="M0 84 H800 v12 H0Z" fill="#d9a441" />
      <path d="M0 210 H800 M0 380 H800 M0 540 H800" stroke="#3a2016" strokeWidth="5" /><path d="M40 150 q200 20 420 0 M300 460 q220 -16 460 6 M60 575 q160 -10 300 0" fill="none" stroke={WOOD_LIT} strokeWidth="4" opacity="0.5" />
      <linearGradient id={`${id}card`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fffdf6" /><stop offset="1" stopColor="#e2dac8" /></linearGradient>
      <g transform="rotate(-3 400 320)">
        <Under d="M90 140 H710 V496 H90Z" />
        <path d="M90 140 H710 V496 H90Z" fill={`url(#${id}card)`} />
        <path d="M108 158 H692 V478 H108Z" fill="none" stroke="#33424f" strokeWidth="2" />
        <path d="M134 298 h110" stroke="#c9a04a" strokeWidth="5" />
        {/* The scales of a lawyer. */}
        <g transform="translate(622 216)" stroke="#33424f" strokeWidth="4.5" fill="none" strokeLinecap="round">
          <path d="M0 -34 V34 M-20 36 H20 M-36 -24 H36 M-36 -24 l-13 34 h26Z M36 -24 l-13 34 h26Z" /><path d="M-51 10 q15 16 30 0Z M21 10 q15 16 30 0Z" fill="#33424f" />
        </g>
        {/* A thumb dipped in red powder. */}
        <g transform="translate(646 440) rotate(24)">
          <ellipse rx="32" ry="42" fill="#c2202c" opacity="0.8" />
          <path d="M-20 16 Q-18 -24 0 -26 Q18 -24 20 16 M-12 24 Q-12 -13 0 -15 Q12 -13 12 24 M-4 28 Q-5 -3 0 -4 Q5 -3 4 28 M-27 2 Q-24 -36 0 -37 Q24 -36 27 2" fill="none" stroke="#f0a8a0" strokeWidth="3" opacity="0.75" />
        </g>
      </g>
      <g fill="#c2202c">{range(14).map((i) => <circle key={i} cx={650 + ((i * 47) % 120)} cy={520 + ((i * i * 17) % 62)} r={1.5 + (i % 3)} opacity="0.8" />)}</g>
      <g transform="translate(78 92)">{range(11).map((i) => <ellipse key={i} rx="15" ry="36" fill={i % 2 ? '#e2711f' : '#f2bb2c'} stroke="#b4541a" transform={`rotate(${i * 32.7}) translate(0 -20)`} />)}<circle r="17" fill="#c25a16" /></g>
    </g>
  ),
  write: ({ title, lines = [] }) => {
    const [first, ...rest] = title ? [title, ...lines] : lines;
    return [
      ...(first ? [{ text: [first], x: 128, y: 190, w: 430, h: 96, size: 46, min: 30, lead: 1.02, turn: -3, font: 'serif', fill: '#24303b', bold: true } satisfies Block] : []),
      ...(rest.length ? [{ text: rest, x: 136, y: 326, w: 440, h: 134, size: 33, min: 25, turn: -3, font: 'serif', fill: '#3c4a56' } satisfies Block] : []),
    ];
  },
};

/** The words across a cheque are struck over it; anything else on it is the signature. */
const cheque = (lines: string[]) => ({ across: lines.filter((l) => CAPITALS.test(l)), by: lines.filter((l) => !CAPITALS.test(l)) });

export const chequeBook: ExhibitArt = {
  paint: (id) => (
    <g>
      <Table id={id} />
      <Under d="M24 122 H776 V482 H24Z" />
      <path d="M24 122 H776 V486 H24Z" fill="#2c3f6b" />
      {range(4).map((i) => <path key={i} d={`M30 ${132 - i * 3} H${770 - i} V${476 - i * 3} H30Z`} fill={i % 2 ? '#e6e3ee' : '#c4c1d2'} />)}
      <path d="M30 122 H766 V466 H30Z" fill="#e4e6f6" />
      <clipPath id={`${id}leaf`}><path d="M214 122 H766 V466 H214Z" /></clipPath>
      <g clipPath={`url(#${id}leaf)`} fill="none" stroke="#9aa4d6" strokeWidth="1.3" opacity="0.6">
        {range(18).map((i) => <ellipse key={i} cx="490" cy="294" rx="250" ry="64" transform={`rotate(${i * 10} 490 294)`} />)}
      </g>
      {/* The stub, filled in, then the perforation. */}
      <path d="M30 122 H206 V466 H30Z" fill="#f2eedf" />
      <path d="M46 186 H190 M46 236 H190 M46 286 H190 M46 336 H190 M46 400 H190" stroke="#9aa4d6" strokeWidth="2" />
      <path d="M50 178 q8 -16 12 0 t12 0 t14 -2 t12 2 t16 -2 M50 228 q6 -18 14 0 t16 0 t10 -4 t14 4 t18 0 t10 -2 M50 278 q8 -12 12 0 t14 0 t16 0 M50 328 q10 -18 14 0 t12 0 t14 0 t14 -3 t12 3 M60 390 q8 -18 14 0 t14 0 t12 -2" fill="none" stroke={BLUE} strokeWidth="3" strokeLinecap="round" />
      <path d="M210 122 V466" stroke="#6a6f94" strokeWidth="4" strokeDasharray="3 8" strokeLinecap="round" />
      {/* The bank's mark and the empty rules of the leaf. */}
      <path d="M236 176 l26 -20 l26 20Z M240 180 h44 v5 h-44Z M244 188 h7 v22 h-7Z M258 188 h7 v22 h-7Z M272 188 h7 v22 h-7Z M236 213 h52 v6 h-52Z" fill="#2c3f6b" />
      <path d="M302 170 h130 M302 190 h84" stroke="#2c3f6b" strokeWidth="8" />
      <path d={range(8).map((i) => `M${586 + i * 20} 156 h18 v24 h-18Z`).join(' ')} fill="none" stroke="#5e6796" strokeWidth="2" />
      <path d="M236 264 H740 M236 308 H560 M580 284 h160 v40 h-160Z" fill="none" stroke="#5e6796" strokeWidth="2.5" />
      <path d="M540 416 H740" stroke="#2a2118" strokeWidth="2.5" />
      <path d="M280 448 h40 M336 448 h70 M424 448 h52" stroke="#2a2118" strokeWidth="11" strokeDasharray="5 3 9 3 3 3" />
      <path d="M230 366 L700 150 M250 420 L740 194" stroke={BLUE} strokeWidth="4.5" strokeLinecap="round" />
    </g>
  ),
  write: ({ lines = [] }) => {
    const { across, by } = cheque(lines);
    return [
      ...(across.length ? [{ text: across, x: 296, y: 346, w: 460, h: 62, size: 48, min: 28, turn: -24.6, font: 'sans', fill: BLUE, bold: true, align: 'middle' } satisfies Block] : []),
      ...(by.length ? [{ text: by, x: 556, y: 372, w: 190, h: 50, size: 36, min: 24, turn: -5, font: 'hand', fill: BLUE } satisfies Block] : []),
    ];
  },
};

export const emptyEnvelope: ExhibitArt = {
  paint: (id) => (
    <g>
      <Table id={id} />
      <Under d="M96 214 H704 V548 H96Z" />
      {/* The flap thrown back, its gummed edge torn. */}
      <path d="M96 222 L230 62 l24 10 l20 -16 l30 14 l26 -18 l34 16 l28 -14 l30 16 l34 -18 l26 16 l32 -12 l26 14 l22 -8 L704 222Z" fill="#a87c48" />
      <path d="M230 62 l24 10 l20 -16 l30 14 l26 -18 l34 16 l28 -14 l30 16 l34 -18 l26 16 l32 -12 l26 14 l22 -8 l14 20 l-32 6 l-30 -10 l-34 14 l-30 -14 l-36 14 l-30 -14 l-32 12 l-36 -12 l-28 14 l-24 -8 l-26 12Z" fill="#efd9ac" />
      {/* Nothing between the two sheets. */}
      <path d="M96 222 Q400 130 704 222 L704 260 H96Z" fill="#8a6234" />
      <path d="M112 222 Q400 146 688 222 Q400 300 112 222Z" fill="#20131a" />
      <path d="M150 214 Q400 160 650 214" fill="none" stroke="#5c3f28" strokeWidth="4" />
      <linearGradient id={`${id}manila`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#dbb27a" /><stop offset="1" stopColor="#a87c48" /></linearGradient>
      <path d="M96 222 Q400 306 704 222 V548 H96Z" fill={`url(#${id}manila)`} />
      <path d="M96 222 Q400 306 704 222" fill="none" stroke="#f3d6a4" strokeWidth="5" />
      <path d="M96 548 L250 430 M704 548 L550 430 M640 300 l30 60 l-12 50 M130 300 l22 40" fill="none" stroke="#8a6234" strokeWidth="3" opacity="0.6" />
      <path d="M98 226 V546" stroke="#f3d6a4" strokeWidth="4" opacity="0.7" />
    </g>
  ),
  write: ({ title, lines = [] }) => {
    const text = title ? [title, ...lines] : lines;
    return text.length ? [{ text, x: 160, y: 342, w: 490, h: 176, size: 62, min: 28, turn: -2, font: 'hand', fill: BLUE, bold: true }] : [];
  },
};

/** A fried coil, ridged all the way round. */
function Coil({ x, y, s = 1, turn = 0 }: { x: number; y: number; s?: number; turn?: number }) {
  const spiral = range(66).map((i) => {
    const a = i * 0.29;
    const r = 7 + i * 0.86;
    return `${i ? 'L' : 'M'}${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`;
  }).join(' ');
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${s})`} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <circle r="66" fill="#0d0819" opacity="0.35" cx="3" cy="3" />
      <circle r="58" fill="#5a2e12" />
      <path d={spiral} stroke="#6b3814" strokeWidth="17" />
      <path d={spiral} stroke="#c47f30" strokeWidth="13.5" />
      <path d={spiral} stroke="#eab765" strokeWidth="14" strokeDasharray="1.6 5.4" strokeLinecap="butt" />
      <path d={spiral} stroke="#8a4a1a" strokeWidth="2.5" />
    </g>
  );
}

export const chakliPacket: ExhibitArt = {
  paint: (id) => (
    <g>
      <linearGradient id={`${id}slab`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#a08d86" /><stop offset="1" stopColor="#3f394e" /></linearGradient>
      <path d="M0 0 H800 V600 H0Z" fill={`url(#${id}slab)`} />
      <path d="M0 190 L800 160 M560 170 L620 600" stroke="#2f2a3c" strokeWidth="3" opacity="0.5" />
      <Under d="M110 210 L560 170 L590 540 L150 566Z" dx={16} dy={18} />
      {/* The far side of the packet, what is in it, then the printed near side. */}
      <path d="M112 210 Q330 120 560 172 L566 260 L118 300Z" fill="#cbb78e" /><path d="M130 212 Q330 142 546 180 L550 260 L134 290Z" fill="#6d5a40" />
      <Coil x={228} y={208} s={0.95} turn={30} /><Coil x={454} y={196} s={0.92} turn={200} /><Coil x={340} y={190} s={1.05} turn={110} />
      <path d="M112 236 L190 254 L262 240 L350 258 L440 236 L564 218 L592 542 L150 568Z" fill="#f3e4c4" />
      <path d="M112 236 L190 254 L262 240 L350 258 L440 236 L564 218" fill="none" stroke="#fffaf0" strokeWidth="5" />
      <path d="M440 236 L564 218 L592 542 L470 549Z" fill={SHADE} opacity="0.1" />
      {/* A dinner card's printed edge: a rule, and mangoes. */}
      <path d="M146 288 L548 264 L570 518 L172 542Z" fill="none" stroke="#a02c2c" strokeWidth="5" /><path d="M156 298 L540 275 L560 508 L181 531Z" fill="none" stroke="#d9a441" strokeWidth="3" />
      {[[190, 324, 0], [514, 304, 90], [536, 484, 180], [212, 502, 270]].map(([x, y, r]) => <g key={r} transform={`translate(${x} ${y}) rotate(${r})`}><path d="M-14 14 Q-22 -16 8 -18 Q24 -14 16 -4 Q10 -10 4 -4 Q14 14 -14 14Z" fill="#a02c2c" /><circle cx="-3" cy="3" r="4.5" fill="#d9a441" /></g>)}
      <path d="M262 240 L286 562 M112 236 L190 380 L150 568 M440 236 L470 549" fill="none" stroke="#bfa676" strokeWidth="3" opacity="0.55" />
      <path d="M420 540 q20 -14 44 -4 q30 -6 34 8 q-34 10 -78 -4Z" fill="#c58d35" opacity="0.35" />
      <Coil x={680} y={392} turn={70} />
      <g fill="#b8742c">{range(20).map((i) => <path key={i} d={`M${612 + ((i * 97) % 160)} ${486 + ((i * i * 13) % 88)} l${5 + (i % 4) * 2} -3 l3 ${4 + (i % 3)} l-7 3Z`} />)}</g>
    </g>
  ),
  write: ({ title, lines = [] }) => {
    const text = title ? [title, ...lines] : lines;
    return text.length ? [{ text, x: 218, y: 352, w: 286, h: 140, size: 44, min: 26, turn: -3.4, font: 'serif', fill: '#8a2424', bold: true, align: 'middle' }] : [];
  },
};

export const foldedLetter: ExhibitArt = {
  paint: (id) => {
    const sheet = 'M92 22 L400 14 L706 24 L712 300 L704 582 L400 590 L96 580 L88 300Z';
    return (
      <g>
        <Table id={id} />
        <Under d={sheet} />
        <path d={sheet} fill="#efe6cf" />
        {/* Eight panels, each catching the light its own way. */}
        {range(8).map((i) => {
          const x = 92 + (i % 4) * 153;
          return <path key={i} d={`M${x} ${i < 4 ? 20 : 300} h153 v${i < 4 ? 280 : 284} h-153Z`} fill={(i + (i > 3 ? 1 : 0)) % 2 ? SHADE : '#fff'} opacity={(i + (i > 3 ? 1 : 0)) % 2 ? 0.055 : 0.3} />;
        })}
        <path d="M245 18 V586 M400 14 V590 M551 18 V586 M88 300 H712" stroke="#b7a67d" strokeWidth="3" opacity="0.7" /><path d="M248 18 V586 M403 14 V590 M554 18 V586 M88 303 H712" stroke="#fffdf4" strokeWidth="2" />
      </g>
    );
  },
  write: ({ title, lines = [] }) => {
    const last = lines.length > 1 && lines.at(-1)!.length <= 26 ? lines.at(-1)! : undefined;
    const body = last ? lines.slice(0, -1) : lines;
    return [
      ...(title ? [{ text: [title], x: 130, y: 48, w: 540, h: 52, size: 36, min: 26, font: 'hand', fill: INK, bold: true } satisfies Block] : []),
      ...(body.length ? [{ text: body, x: 130, y: title ? 122 : 60, w: 540, h: title ? 350 : 412, size: 40, min: 27, lead: 1.2, gap: 0.5, font: 'hand', fill: INK, bold: true } satisfies Block] : []),
      ...(last ? [{ text: [last], x: 370, y: 492, w: 300, h: 64, size: 44, min: 26, font: 'script', fill: INK, align: 'end' } satisfies Block] : []),
    ];
  },
};
