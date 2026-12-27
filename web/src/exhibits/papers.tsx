// Things with writing on them. The words are set by `write`; what is drawn here is only paper, ink marks and seals.
import { BRASS, WOOD_DARK, range } from '../scene/bits.tsx';
import type { ExhibitArt } from './art.ts';
import { SHADE, Table, Under } from './cloth.tsx';
import type { Block } from './words.ts';

const INK = '#2a2118';
const BLUE = '#23356e';

/** Rows of writing too small or too far off to read. */
const scrawl = (x: number, y: number, widths: number[], step: number) =>
  widths.map((w, i) => `M${x} ${y + i * step} h${w}`).join(' ');

/** A quick signature that spells nothing. */
const SQUIGGLE = 'M0 0 q10 -34 20 -30 q8 6 -6 30 q18 -26 24 -16 q-2 14 10 10 q10 -16 16 -8 q2 12 14 4 q16 -14 24 -4 q14 8 40 -8 M-6 14 q60 -8 140 -4';

/** An exhibit's one paragraph of lines, under a heading when there is one. */
const page = (title: string | undefined, lines: string[], box: { x: number; y: number; w: number; h: number }, look: Pick<Block, 'font' | 'fill'>, size = 32): Block[] => [
  ...(title ? [{ text: [title], x: box.x, y: box.y, w: box.w, h: 74, size: 34, min: 26, lead: 1.05, font: 'serif', fill: INK, bold: true } satisfies Block] : []),
  ...(lines.length ? [{ text: lines, x: box.x, y: box.y + (title ? 84 : 0), w: box.w, h: box.h - (title ? 84 : 0), size, ...look } satisfies Block] : []),
];

export const pocketDiary: ExhibitArt = {
  paint: (id) => {
    const cover = 'M20 40 Q20 24 38 24 H742 Q762 24 762 42 V562 Q762 580 744 580 H38 Q20 580 20 564Z';
    return (
      <g>
        <Table id={id} />
        <Under d={cover} />
        <path d={cover} fill="#6d2222" />
        <path d="M30 40 H752 V570 H30Z" fill="none" stroke="#a8453a" strokeWidth="3" />
        <linearGradient id={`${id}left`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#efe0bd" /><stop offset="0.8" stopColor="#e3d1a8" /><stop offset="1" stopColor="#a58c62" />
        </linearGradient>
        <linearGradient id={`${id}right`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#b59c70" /><stop offset="0.12" stopColor="#f0e3c4" /><stop offset="1" stopColor="#f6ecd2" />
        </linearGradient>
        <path d="M44 46 H740 V560 H44Z" fill="#c9b588" />
        <path d="M48 38 Q170 30 276 46 V556 Q170 542 48 552Z" fill={`url(#${id}left)`} />
        <path d="M276 46 Q480 26 732 38 V552 Q480 540 276 556Z" fill={`url(#${id}right)`} />
        <path d="M276 46 V556" stroke="#6d5634" strokeWidth="3" />
        <path d={range(11).map((i) => `M66 ${104 + i * 40} H262 M296 ${104 + i * 40} H720`).join(' ')} stroke="#9bb0bd" strokeWidth="1.6" opacity="0.6" />
        <path d="M340 44 V552" stroke="#c4574a" strokeWidth="2" opacity="0.5" />
        {/* Yesterday's page: letters hung from a line, as Marathi is written, and too faded to read. */}
        <g stroke={BLUE} fill="none" strokeWidth="3" strokeLinecap="round" opacity="0.5">
          {range(10).map((row) => range(row % 3 === 2 ? 2 : 3).map((word) => {
            const x = 70 + word * 64 + (row % 2) * 4;
            const y = 82 + row * 40;
            const w = 44 + ((row * 5 + word * 7) % 12);
            return <path key={`${row}-${word}`} d={`M${x} ${y} h${w} M${x + 8} ${y} v17 M${x + 8} ${y + 8} q-9 -2 -6 6 M${x + 22} ${y} v18 M${x + 22} ${y + 9} q10 -6 9 3 q-2 6 -7 5 M${x + w - 6} ${y} v17 ${(row + word) % 2 ? `M${x + 12} ${y} q6 -12 14 0` : `M${x + w - 6} ${y + 8} q-8 0 -8 7`}`} />;
          }))}
        </g>
        {/* Ribbon and pen. */}
        <path d="M284 40 Q300 300 288 548 L280 600 L292 588 L302 600 Q308 300 294 40Z" fill="#c98a2e" />
        <path d="M284 40 Q300 300 288 548" fill="none" stroke="#7a4f16" strokeWidth="2" />
        <path d="M44 46 H740" stroke="#fff6dc" strokeWidth="2" opacity="0.6" />
      </g>
    );
  },
  write: ({ lines = [] }) => (lines.length ? [{ text: lines, x: 352, y: 64, w: 362, h: 476, size: 38, min: 27, lead: 1.18, gap: 0.5, font: 'hand', fill: BLUE, bold: true }] : []),
};

const LOGGED = /^(printed|from|to|sent|device|user|time|date|log|job|pages?|copies)\b/i;

export const printedWill: ExhibitArt = {
  paint: (id) => (
    <g>
      <Table id={id} />
      {/* The printer: lid with a feeder of blank sheets, body, mouth, tray. */}
      <path d="M96 226 H716 V300 H96Z" fill="#0d0819" opacity="0.4" transform="translate(14 20)" />
      <path d="M236 70 L256 -10 H560 L580 70Z" fill="#fbf8f0" /><path d="M250 70 L268 -10 H548 L564 70Z" fill="#dcd7cc" />
      <path d="M112 62 H700 L728 112 H84Z" fill="#b9b6c2" />
      <path d="M112 62 H700 L704 70 H108Z" fill="#ebe9f0" />
      <path d="M84 112 H728 V236 Q728 246 716 246 H96 Q84 246 84 236Z" fill="#8a8796" />
      <path d="M84 112 H728 V120 H84Z" fill="#d6d3de" />
      <path d="M600 112 H728 V236 Q728 246 716 246 H600Z" fill={SHADE} opacity="0.2" />
      <path d="M118 180 H694 V226 H118Z" fill="#17151f" />
      <path d="M560 130 h66 v30 h-66Z" fill="#26343a" /><path d="M568 138 h40 M568 148 h26" stroke="#8fd0a8" strokeWidth="4" />
      <circle cx="650" cy="145" r="7" fill="#7be08a" /><circle cx="676" cy="145" r="9" fill="#5c596a" />
      <path d="M104 226 H708 L752 600 H60Z" fill="#6a6776" /><path d="M118 226 H694 L700 262 H112Z" fill="#17151f" opacity="0.5" />

      {/* The log, on its own sheet of perforated paper. */}
      <g transform="rotate(3 600 400)">
        <path d="M462 208 H738 V572 H462Z" fill="#0d0819" opacity="0.35" transform="translate(8 8)" />
        <path d="M462 200 H738 V566 H462Z" fill="#eef1ea" />
        <path d="M462 200 H738 V228 H462Z" fill={SHADE} opacity="0.45" />
        <path d={range(5).map((i) => `M480 ${250 + i * 64} H720 v32 H480Z`).join(' ')} fill="#d4e2dc" />
        <g fill="#6a6776">{range(11).map((i) => <g key={i}><circle cx="470" cy={246 + i * 30} r="3.6" /><circle cx="730" cy={246 + i * 30} r="3.6" /></g>)}</g>
        <path d={scrawl(486, 500, [150, 190, 120], 22)} stroke="#7a8580" strokeWidth="5" strokeDasharray="22 7 40 7 12 7" />
      </g>
      {/* The page itself, still curling from the rollers. */}
      <g transform="rotate(-2 260 400)">
        <path d="M112 204 H446 V600 H112Z" fill="#0d0819" opacity="0.4" transform="translate(9 9)" />
        <path d="M112 200 H446 V640 H112Z" fill="#fbf7ea" />
        <path d="M112 200 H446 V232 H112Z" fill={SHADE} opacity="0.4" />
        <path d="M190 254 h178" stroke={INK} strokeWidth="9" /><path d="M222 272 h114" stroke={INK} strokeWidth="4" opacity="0.6" />
        <path d={scrawl(136, 482, [286, 270, 286, 180], 17)} stroke="#9a9384" strokeWidth="4.5" />
        {/* Room for a signature, and none there. */}
        <path d="M274 584 h148" stroke={INK} strokeWidth="2.5" /><path d="M136 584 h96" stroke={INK} strokeWidth="2.5" />
      </g>
    </g>
  ),
  write: ({ lines = [] }) => {
    const log = lines.filter((l) => LOGGED.test(l));
    const will = lines.filter((l) => !LOGGED.test(l));
    return [
      ...(will.length ? [{ text: will, x: 128, y: 290, w: 298, h: 176, size: 29, min: 24, lead: 1.16, gap: 0.35, turn: -2, font: 'serif', fill: INK } satisfies Block] : []),
      ...(log.length ? [{ text: log, x: 488, y: 250, w: 242, h: 236, size: 24, min: 21, gap: 0.7, turn: 3, font: 'mono', fill: '#1d2a2a', bold: true } satisfies Block] : []),
    ];
  },
};

export const doctorNote: ExhibitArt = {
  paint: (id) => {
    const sheet = 'M150 26 H650 V590 H150Z';
    return (
      <g>
        <Table id={id} />
        <Under d="M126 8 H674 V640 H126Z" />
        <path d="M126 8 H674 V640 H126Z" fill="#6f4327" /><path d="M126 8 H674 V14 H126Z M126 8 h6 V640 h-6Z" fill="#a5663a" />
        <path d={sheet} fill="#0d0819" opacity="0.4" transform="translate(5 6)" />
        <path d={sheet} fill="#f8f5ec" />
        {/* The clip. */}
        <path d="M320 0 H480 V34 Q480 44 470 44 H330 Q320 44 320 34Z" fill="#a9a6b4" /><path d="M320 28 H480 v6 H320Z" fill="#5c596a" />
        {/* Letterhead: a red cross, a rule. */}
        <circle cx="206" cy="98" r="34" fill="#fff" stroke="#b5392c" strokeWidth="4" />
        <path d="M197 74 h18 v15 h15 v18 h-15 v15 h-18 v-15 h-15 v-18 h15Z" fill="#b5392c" />
        <path d="M170 148 H630" stroke="#b5392c" strokeWidth="4" /><path d="M170 155 H630" stroke="#b5392c" strokeWidth="1.5" />
        <path d={range(6).map((i) => `M176 ${212 + i * 44} H624`).join(' ')} stroke="#9bb0bd" strokeWidth="1.6" opacity="0.6" />
        {/* Signed and stamped, as illegibly as ever. */}
        <path d={SQUIGGLE} transform="translate(456 528) scale(1.15)" fill="none" stroke={BLUE} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        <g transform="translate(272 506) rotate(-14)" fill="none" stroke="#6b3f8c" opacity="0.65">
          <circle r="54" strokeWidth="4" /><circle r="36" strokeWidth="2.5" />
          <circle r="45" strokeWidth="9" strokeDasharray="7 4 3 5 9 4" /><path d="M-24 -8 h48 M-18 6 h36" strokeWidth="6" strokeDasharray="9 3 5 3" />
        </g>
        {/* A stethoscope across the corner. */}
        <g fill="none" strokeLinecap="round">
          <path d="M800 210 Q660 250 706 380 Q740 470 700 540" stroke="#0d0819" strokeWidth="15" opacity="0.4" transform="translate(8 10)" />
          <path d="M800 210 Q660 250 706 380 Q740 470 700 540" stroke="#26303f" strokeWidth="14" /><path d="M790 208 Q654 250 700 376" stroke="#66788f" strokeWidth="3.5" />
        </g>
        <circle cx="702" cy="548" r="38" fill="#0d0819" opacity="0.4" /><circle cx="696" cy="542" r="37" fill="#c9c6d2" /><circle cx="696" cy="542" r="27" fill="#8a8796" /><path d="M672 530 Q680 514 698 514" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
      </g>
    );
  },
  write: ({ title, lines = [] }) => [
    ...(title ? [{ text: [title], x: 256, y: 72, w: 374, h: 72, size: 38, min: 27, lead: 1.02, font: 'serif', fill: '#7c231b', bold: true } satisfies Block] : []),
    ...(lines.length ? [{ text: lines, x: 180, y: 172, w: 446, h: 262, size: 42, min: 27, lead: 1.1, gap: 0.45, font: 'hand', fill: BLUE, bold: true } satisfies Block] : []),
  ],
};

const CAPITALS = /^[^a-z]*[A-Z]{3}[^a-z]*$/;
const QUOTED = /["“]([^"”]+)["”]/;
/** Who signed, taken from a first line such as "Seller: Some Name". */
const signer = (lines: string[]) => /^[^:]+:\s*(.+)$/.exec(lines[0] ?? '');

export const saleDeed: ExhibitArt = {
  paint: (id, { lines = [] }) => {
    const sheet = 'M56 -10 H744 V610 H56Z';
    return (
      <g>
        <Table id={id} />
        <Under d={sheet} />
        <linearGradient id={`${id}deed`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f0d9c8" /><stop offset="0.4" stopColor="#f3e8d0" /><stop offset="1" stopColor="#ecdfc2" /></linearGradient>
        <path d={sheet} fill={`url(#${id}deed)`} />
        {/* The printed head of stamp paper: engine-turned border, a rosette for the value, a spoked wheel. */}
        <path d="M74 10 H726 V150 H74Z" fill="#d9a595" opacity="0.55" />
        <g fill="none" stroke="#8e3a3a">
          {range(7).map((i) => <path key={i} d={`M74 ${28 + i * 17} ${range(16).map((k) => `q10.2 ${(k + i) % 2 ? 13 : -13} 20.4 0 t20.4 0`).join(' ')}`} strokeWidth="1.3" opacity="0.5" />)}
          <path d="M74 10 H726 V150 H74Z" strokeWidth="5" /><path d="M83 19 H717 V141 H83Z" strokeWidth="1.8" />
        </g>
        {[154, 646].map((x) => (
          <g key={x} transform={`translate(${x} 80)`}>
            <circle r="50" fill="#f3dccb" stroke="#8e3a3a" strokeWidth="3" />
            {range(12).map((i) => <ellipse key={i} rx="46" ry="13" fill="none" stroke="#8e3a3a" strokeWidth="1.3" transform={`rotate(${i * 15})`} />)}
            <circle r="25" fill="#8e3a3a" />
            <path d="M-11 -13 H12 M-11 -4 H12 M-11 -13 H-3 Q8 -12 8 -4 Q7 5 -4 5 H-9 L7 17" fill="none" stroke="#f8e6d4" strokeWidth="4" strokeLinejoin="round" />
          </g>
        ))}
        <g transform="translate(400 80)">
          <ellipse rx="66" ry="56" fill="#f3dccb" stroke="#8e3a3a" strokeWidth="3" />
          <circle r="40" fill="none" stroke="#8e3a3a" strokeWidth="6" /><circle r="9" fill="#8e3a3a" />
          <path d={range(24).map((i) => { const a = (i * Math.PI) / 12; return `M0 0 L${(Math.cos(a) * 38).toFixed(1)} ${(Math.sin(a) * 38).toFixed(1)}`; }).join(' ')} stroke="#8e3a3a" strokeWidth="2.4" />
        </g>
        <path d="M92 168 V600" stroke="#c4574a" strokeWidth="1.8" opacity="0.6" />
        {lines.some((l) => !QUOTED.test(l) && CAPITALS.test(l)) && <path d="M118 360 H538 V412 H118Z M124 366 H532 V406 H124Z" transform="rotate(-2 128 366)" fill="none" stroke="#4b3f9c" strokeWidth="3" opacity="0.8" />}
        {/* The seal of the copy. */}
        <g transform="translate(178 516) rotate(-12)" fill="none" stroke="#4b3f9c" opacity="0.7">
          <circle r="62" strokeWidth="4.5" /><circle r="41" strokeWidth="2.5" /><circle r="52" strokeWidth="10" strokeDasharray="8 4 4 5 11 4" />
          <path d="M-26 -11 h52 M-20 2 h40 M-26 15 h52" strokeWidth="6" strokeDasharray="10 3 6 3" />
        </g>
        {/* The signature on its line, ringed in soft pencil. */}
        <path d="M282 520 H672" stroke={INK} strokeWidth="2" />
        {!signer(lines) && <path d={SQUIGGLE} transform="translate(360 506) scale(1.6)" fill="none" stroke={BLUE} strokeWidth="3" strokeLinecap="round" />}
        <g fill="none" stroke="#5e5b66" strokeLinecap="round">
          <path d="M276 494 C270 446 380 430 500 434 C640 436 704 458 700 494 C694 536 580 548 470 544 C340 542 270 528 278 484 C284 456 340 442 392 438" strokeWidth="4" opacity="0.85" />
          <path d="M283 498 C290 530 380 546 480 548" strokeWidth="2" opacity="0.5" />
        </g>
      </g>
    );
  },
  write: ({ title, lines = [] }) => {
    const signed = signer(lines);
    const note = lines.find((l) => QUOTED.test(l));
    // A line all in capitals is not typed: it is a rubber stamp.
    const stamp = lines.find((l) => l !== note && CAPITALS.test(l));
    const typed = lines.filter((l) => l !== note && l !== stamp);
    return [
      ...(title ? [{ text: [title], x: 106, y: 162, w: 602, h: 44, size: 34, min: 26, font: 'serif', fill: INK, bold: true, align: 'middle' } satisfies Block] : []),
      ...(typed.length ? [{ text: typed, x: 110, y: 212, w: 600, h: stamp ? 126 : 206, size: 31, min: 25, gap: 0.3, font: 'serif', fill: INK } satisfies Block] : []),
      ...(stamp ? [{ text: [stamp], x: 128, y: 366, w: 400, h: 44, size: 31, min: 22, turn: -2, font: 'sans', fill: '#4b3f9c', bold: true, align: 'middle' } satisfies Block] : []),
      ...(signed ? [{ text: [signed[1]!], from: [], x: 290, y: 458, w: 384, h: 58, size: 42, min: 20, font: 'script', fill: BLUE, align: 'middle' } satisfies Block] : []),
      ...(note ? [{ text: [QUOTED.exec(note)![1]!], from: [note], x: 420, y: 556, w: 300, h: 40, size: 34, min: 24, turn: -2, font: 'hand', fill: '#55525e', bold: true } satisfies Block] : []),
    ];
  },
};

export const plainDocument: ExhibitArt = {
  paint: (id, { lines = [] }) => {
    const sheet = 'M128 20 H616 L672 76 V584 H128Z';
    return (
      <g>
        <Table id={id} />
        <Under d={sheet} />
        <path d={sheet} fill="#f4ecd8" />
        <path d="M616 20 V76 H672Z" fill="#cdbf9c" />
        <path d="M128 208 H672 M128 396 H672" stroke="#d9ccab" strokeWidth="2" opacity="0.6" />
        {!lines.length && <path d={scrawl(168, 180, [450, 420, 460, 390, 440, 300], 44)} stroke="#a39a86" strokeWidth="8" />}
        <path d="M600 -6 v70 q0 14 -13 14 q-13 0 -13 -14 V4 q0 -8 7 -8 q8 0 8 8 v48" fill="none" stroke={BRASS} strokeWidth="5" />
      </g>
    );
  },
  write: ({ title, lines = [] }) => page(title, lines, { x: 166, y: 48, w: 470, h: 516 }, { font: 'serif', fill: INK }, 34),
};

export const plainReceipt: ExhibitArt = {
  paint: (id, { lines = [] }) => {
    const slip = `M200 -10 H600 V572 ${range(20).map((i) => `l-10 ${i % 2 ? -14 : 14} l-10 ${i % 2 ? 14 : -14}`).join(' ')}Z`;
    return (
      <g>
        <Table id={id} />
        <path d="M0 520 H800 V600 H0Z" fill={WOOD_DARK} opacity="0.35" />
        <Under d={slip} />
        <path d={slip} fill="#fbfaf4" />
        <path d="M200 -10 h26 V570 h-26Z" fill="#fff" /><path d="M560 -10 H600 V566 H560Z" fill={SHADE} opacity="0.06" />
        <path d="M226 112 H574 M226 466 H574" stroke="#4d4a55" strokeWidth="3" strokeDasharray="10 7" />
        {!lines.length && range(6).map((i) => <path key={i} d={`M232 ${160 + i * 48} h${150 + ((i * 37) % 50)} M510 ${160 + i * 48} h56`} stroke="#8d8a94" strokeWidth="8" />)}
        {/* Bars across the foot. */}
        <path d={range(34).map((i) => `M${240 + i * 9.6} 484 v56`).join(' ')} stroke="#26242e" strokeWidth="4.5" opacity="0.8" />
      </g>
    );
  },
  write: ({ title, lines = [] }) => [
    ...(title ? [{ text: [title], x: 230, y: 24, w: 340, h: 78, size: 32, min: 24, lead: 1.1, font: 'mono', fill: INK, bold: true, align: 'middle' } satisfies Block] : []),
    ...(lines.length ? [{ text: lines, x: 230, y: 128, w: 340, h: 326, size: 29, min: 23, font: 'mono', fill: INK } satisfies Block] : []),
  ],
};
