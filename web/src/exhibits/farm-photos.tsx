// The constable's photographs from the farm on the ghat, 1989.
import { WOOD, WOOD_DARK, WOOD_LIT, range } from '../scene/bits.tsx';
import { chance } from '../scene/closeups/parts.tsx';
import { farmCloseups } from '../scene/farm/closeups.tsx';
import { BareFoot, CLAY, Dark, NIGHT, Pool, RED_SARI, RUST, Shroud, blot } from '../scene/farm/parts.tsx';
import type { ExhibitArt } from './art.ts';
import { Print } from './cloth.tsx';

const nobody: ReadonlySet<string> = new Set();
/** Small regular nails, by the count in the heel of the shoe. */
const HEEL: [number, number][] = [[-7, 0], [7, 0], [0, 12]];

/** One print seen from above, toe up, about 60 wide and 150 long. */
function Tread() {
  return (
    <g>
      <path d="M-26 -34 Q-34 -76 -8 -96 Q18 -102 28 -70 Q34 -44 22 -14 Q0 -4 -20 -14Z M-19 10 Q0 2 20 10 Q26 34 14 50 Q0 58 -14 50 Q-26 34 -19 10Z" fill={CLAY.deep} />
      <path d="M-26 -34 Q-34 -76 -8 -96 M-19 10 Q-26 34 -14 50" stroke="#2c100c" strokeWidth="5" fill="none" /><path d="M-6 -98 Q20 -104 30 -70 Q36 -44 24 -12 M22 12 Q28 34 16 52 Q0 60 -14 52" stroke="#e08a5e" strokeWidth="4" fill="none" opacity="0.8" strokeLinecap="round" /><path d="M-16 -76 q12 -6 26 0 M-20 -60 q18 -6 40 0 M-20 -44 q20 -6 42 0" stroke="#7c3322" strokeWidth="3" fill="none" />
      <g fill="#1c0906">{HEEL.map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y + 24} r="4" />)}</g>
    </g>
  );
}

export const clayPrints: ExhibitArt = {
  paint: (id) => (
    <Print id={id}>
      <path d="M0 0 H800 V600 H0Z" fill="#a14a30" /><path d="M0 0 H176 Q150 300 60 600 H0Z M800 0 H628 Q650 300 742 600 H800Z" fill="#3c2f2b" /><path d="M0 0 H164 Q138 300 48 600 H0Z M800 0 H640 Q662 300 754 600 H800Z" fill="#28282a" />
      <path d={range(26).map((i) => `M${120 + chance(i) * 520} ${50 + i * 20} q${30 + chance(i * 3) * 50} -12 ${80 + chance(i * 5) * 60} 2`).join(' ')} stroke="#c56a48" strokeWidth="4" fill="none" opacity="0.55" strokeLinecap="round" />
      {/* All of them the same way, up the picture. */}
      {[[352, 480, 1, -5], [470, 322, 0.86, 6], [370, 190, 0.72, -4], [454, 84, 0.6, 5]].map(([x, y, s, a]) => <g key={y} transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}><Tread /></g>)}
      {/* The constable's boot stopped at the edge, with his folding rule. */}
      <g transform="translate(548 440) rotate(-6)"><path d="M0 -120 h26 V120 h-26Z" fill="#d8b45a" stroke="#6d5320" strokeWidth="2" /><path d={range(16).map((i) => `M0 ${-112 + i * 15} h${i % 5 ? 9 : 17}`).join(' ')} stroke="#4a3714" strokeWidth="2.5" /></g>
      <Dark id={`${id}dark`} x={410} y={300} r={560} clear={0.4} o={0.7} />
    </Print>
  ),
};

export const warmHearth: ExhibitArt = {
  paint: (id) => (
    <Print id={id}>
      <g transform="translate(16 52) scale(0.6)"><path d="M-80 -200 H1700 V0 H-80Z" fill="#231a1a" />{farmCloseups.hearth!.paint({ visible: nobody, examined: nobody }, `${id}h-`)}</g>
      {/* A hand held over it, feeling for the heat. */}
      <g strokeLinejoin="round" strokeLinecap="round"><path d="M560 560 L640 470 L720 540 L700 620Z" fill="#8a7550" /><path d="M622 492 Q560 430 540 410 Q510 400 470 394 Q452 392 454 402 Q470 412 500 416 Q468 412 442 418 Q432 426 444 432 Q474 430 504 434 Q474 436 456 446 Q450 456 464 458 Q490 452 516 452 Q496 460 486 470 Q486 480 500 476 Q540 470 556 486 Q590 510 604 528Z" fill="#9a6244" stroke="#55301f" strokeWidth="3" /></g>
      <path d="M392 380 q-10 -16 2 -30 q10 -12 0 -28 M352 386 q-10 -16 2 -30 q8 -10 0 -24" stroke="#cbbdb4" strokeWidth="5" fill="none" opacity="0.4" strokeLinecap="round" />
    </Print>
  ),
};

export const bareFoot: ExhibitArt = {
  paint: (id) => (
    <Print id={id}>
      <path d="M0 0 H800 V600 H0Z" fill="#5b443c" /><path d={range(8).map((i) => `M${i * 130 - 60} 0 L${i * 170 - 220} 600`).join(' ')} stroke="#2a1c1b" strokeWidth="6" />
      <path d={blot(170, 40, 12)} transform="translate(250 480)" fill={RUST.deep} opacity="0.7" />
      <g transform="translate(-1040 470) scale(2.9)">
        <Shroud id={`${id}s`} light={0.6} stains={[[390, 0, 40, 14]]}>
          <path d="M360 12 Q440 -44 472 -34 L520 2 Q534 24 512 36 Q430 48 360 36Z" fill={RED_SARI.base} /><path d="M474 -32 L517 4 Q529 22 508 32 Q430 43 362 32" stroke={RED_SARI.gold} strokeWidth="7" fill="none" /><path d="M470 -16 L502 8 Q510 18 500 24 Q440 33 390 29" stroke={RED_SARI.gold} strokeWidth="1.8" fill="none" />
          <g transform="translate(556 12) scale(1.1)"><BareFoot rubbed /></g>
        </Shroud>
      </g>
      <Dark id={`${id}dark`} x={480} y={360} r={560} clear={0.35} o={0.75} />
    </Print>
  ),
};

/** The foot of the lantern, and so the mark it leaves: half its width and half its depth, at one size on every sheet. */
export const FOOT = { rx: 78, ry: 52 };

/** A greasy ring on stone, centred on the origin, where the lantern stood. */
export const KeroseneRing = () => (
  <g fill="none" strokeLinecap="round"><ellipse rx={FOOT.rx + 4} ry={FOOT.ry + 4} fill="#3a2c29" opacity="0.4" /><ellipse rx={FOOT.rx} ry={FOOT.ry} stroke="#2a201e" strokeWidth="11" opacity="0.75" /><path d="M-64 -30 q30 -26 74 -24" stroke="#c7a6b8" strokeWidth="4" opacity="0.7" /></g>
);

export const brassBasin: ExhibitArt = {
  paint: (id) => (
    <Print id={id}>
      <path d="M0 0 H800 V600 H0Z" fill="#6f544a" /><path d="M0 170 L800 120 M0 420 L800 380 M210 0 L250 160 L240 410 L210 600 M560 0 L590 136 L620 396 L640 600" stroke="#40302c" strokeWidth="7" fill="none" /><path d="M70 110 q80 -20 150 0 M600 300 q60 -14 110 0 M60 480 q70 -16 130 4" stroke="#b0a49c" strokeWidth="5" fill="none" opacity="0.4" strokeLinecap="round" />
      {/* A round greasy mark on the slab, where something with a flat foot stood. */}
      <g transform="translate(648 432)"><KeroseneRing /></g><path d="M700 474 q16 20 40 20" stroke="#2a201e" strokeWidth="8" fill="none" opacity="0.6" strokeLinecap="round" />
      <ellipse cx="318" cy="340" rx="268" ry="196" fill={NIGHT} opacity="0.5" /><ellipse cx="306" cy="308" rx="256" ry="188" fill="#c08a3a" /><path d="M56 290 Q80 124 306 120 Q440 122 516 196" stroke="#ffe3a0" strokeWidth="9" fill="none" strokeLinecap="round" /><ellipse cx="306" cy="308" rx="226" ry="162" fill="#7c5422" /><ellipse cx="306" cy="318" rx="208" ry="146" fill="#4a2417" /><ellipse cx="306" cy="318" rx="208" ry="146" fill="none" stroke="#2b110c" strokeWidth="9" /><ellipse cx="306" cy="314" rx="216" ry="152" fill="none" stroke="#6b3420" strokeWidth="4" strokeDasharray="40 8 90 12" />
      <path d="M150 300 Q190 230 300 216 M360 440 Q440 420 474 350" stroke="#a86c48" strokeWidth="6" fill="none" opacity="0.6" strokeLinecap="round" />
      <path d="M322 296 Q360 262 402 276 Q444 292 478 268 Q470 306 424 312 Q382 316 352 340 Q318 352 322 296Z" fill="#6a3aa0" /><path d="M340 304 Q376 280 410 292 Q444 300 462 286" stroke="#9a68cc" strokeWidth="7" fill="none" strokeLinecap="round" /><path d="M322 330 q-20 20 -14 50 M352 340 q-2 20 10 36" stroke="#6a3aa0" strokeWidth="6" fill="none" opacity="0.75" strokeLinecap="round" />
      <g transform="translate(602 160)"><ellipse cx="8" cy="84" rx="76" ry="20" fill={NIGHT} opacity="0.5" /><path d="M-30 -56 Q-26 -36 -34 -28 Q-72 0 -66 40 Q-56 84 0 86 Q56 84 66 40 Q72 0 34 -28 Q26 -36 30 -56Z" fill="#b57f34" /><ellipse cy="-58" rx="42" ry="13" fill="#d9a44c" /><ellipse cy="-58" rx="31" ry="8" fill="#4d3312" /><path d="M-48 36 Q-50 4 -24 -14" stroke="#ffe3a0" strokeWidth="7" fill="none" strokeLinecap="round" /></g>
      <Dark id={`${id}dark`} x={360} y={260} r={620} clear={0.4} o={0.65} />
    </Print>
  ),
};

export const sleepingDog: ExhibitArt = {
  paint: (id) => {
    const coat = '#c4964a';
    const low = '#8a6230';
    return (
      <Print id={id}>
        <path d="M0 0 H800 V600 H0Z" fill="#4c3b33" /><path d="M0 0 H800 V190 H0Z" fill="#5d2f26" /><path d="M0 64 H800 M0 130 H800 M90 0 V64 M270 0 V64 M450 0 V64 M630 0 V64 M180 64 V130 M360 64 V130 M540 64 V130 M720 64 V130 M60 130 V190 M240 130 V190 M430 130 V190 M610 130 V190" stroke="#2f1814" strokeWidth="6" /><path d="M0 184 H800 V212 H0Z" fill={NIGHT} opacity="0.5" />
        <path d={range(80).map((i) => `M${(chance(i) * 800).toFixed(0)} ${(220 + chance(i * 3) * 330).toFixed(0)} l${((chance(i * 5) - 0.5) * 90).toFixed(0)} ${((chance(i * 7) - 0.5) * 24).toFixed(0)}`).join(' ')} stroke="#b7944c" strokeWidth="5" strokeLinecap="round" opacity="0.8" />
        <g strokeLinejoin="round" strokeLinecap="round">
          <ellipse cx="450" cy="470" rx="320" ry="34" fill={NIGHT} opacity="0.55" />
          <path d="M700 420 Q770 440 740 480 Q640 510 560 486 L570 460 Q650 470 694 452Z" fill={low} />
          <path d="M270 450 Q250 320 400 270 Q560 220 670 320 Q740 400 690 462 Q560 496 340 480Z" fill={coat} /><path d="M520 470 Q500 340 590 330 Q690 340 704 420 Q700 470 640 480 H500 Q500 470 520 470Z" fill={low} /><path d="M370 300 q-30 60 -10 120 M420 280 q-26 60 -8 116 M470 268 q-20 50 -6 100" stroke={low} strokeWidth="8" fill="none" /><path d="M300 330 Q400 252 540 262" stroke="#ecc57e" strokeWidth="7" fill="none" opacity="0.7" />
          {/* Both forelegs out in front, and the chin on them. */}
          <path d="M400 478 Q260 452 124 474 Q104 488 122 500 H420Z" fill={low} /><path d="M400 460 Q290 440 176 462 Q92 466 84 484 Q84 500 108 502 H200 Q320 506 420 500Z" fill={coat} /><path d="M104 484 v14 M124 480 v18" stroke={low} strokeWidth="5" />
          <path d="M390 330 Q350 286 290 308 Q240 330 226 372 L140 416 Q112 432 126 450 Q150 466 220 458 Q300 470 360 430 Q410 392 390 330Z" fill={coat} /><path d="M126 450 Q150 466 220 458 Q300 470 360 430 Q380 412 388 390 Q330 432 250 434 Q190 436 128 438Z" fill={low} /><path d="M124 432 q6 -18 26 -14 l8 14 l-18 14 q-16 0 -16 -14Z" fill="#17101a" /><path d="M150 450 q40 6 70 -4" stroke="#4d2f18" strokeWidth="4" fill="none" />
          <path d="M334 306 Q400 300 412 366 Q410 410 384 420 Q352 380 334 306Z" fill={low} /><path d="M286 312 Q262 282 230 300 Q240 326 268 334Z" fill={low} /><path d="M236 380 q18 14 40 2" stroke="#2c1a10" strokeWidth="6" fill="none" /><path d="M232 362 q18 -12 38 -4" stroke={low} strokeWidth="5" fill="none" />
          <path d="M352 432 Q396 420 404 370" stroke="#5a2a22" strokeWidth="13" fill="none" /><path d="M404 410 Q470 470 560 510 L800 540" stroke="#8c979a" strokeWidth="9" fill="none" strokeDasharray="15 8" />
        </g>
        <Dark id={`${id}dark`} x={330} y={380} r={560} clear={0.4} o={0.7} />
      </Print>
    );
  },
};

export const huskBundle: ExhibitArt = {
  paint: (id) => (
    <Print id={id}>
      <path d="M0 0 H800 V600 H0Z" fill="#8f7440" /><path d={range(260).map((i) => `M${(chance(i) * 800).toFixed(0)} ${(chance(i * 3) * 600).toFixed(0)} l${(8 + chance(i * 5) * 12).toFixed(0)} ${((chance(i * 7) - 0.5) * 14).toFixed(0)}`).join(' ')} stroke="#d9bd78" strokeWidth="6" strokeLinecap="round" />
      <g strokeLinejoin="round">
        {/* The cloth it was in, opened out: a strip off an old sari. */}
        <path d="M70 90 Q160 50 290 78 L420 50 Q590 70 716 96 Q748 250 720 360 L738 500 Q600 540 450 516 Q250 548 84 506 Q56 380 80 270Z" fill="#7a3f4a" stroke="#40202a" strokeWidth="6" /><path d="M110 110 Q300 96 690 124 M106 480 Q380 512 700 476 M180 90 Q160 300 190 510 M610 90 Q640 300 606 510" stroke="#a5626e" strokeWidth="5" fill="none" /><path d="M300 130 Q330 200 290 260 M520 420 Q560 440 540 490 M150 340 Q200 360 210 420" stroke="#40202a" strokeWidth="5" fill="none" opacity="0.6" />
        {/* The photograph, creased where it was folded over on itself. */}
        <g transform="translate(120 128) rotate(-5)"><path d="M8 10 H344 V244 H8Z" fill="#0d0819" opacity="0.4" /><path d="M0 0 H336 V234 H0Z" fill="#efe3c8" /><path d="M12 12 H324 V178 H12Z" fill="#8b7052" />
          <path d="M12 150 H324 V178 H12Z" fill="#5e4632" /><path d="M12 24 q26 22 52 0 q26 22 52 0 q26 22 52 0 q26 22 52 0 q26 22 52 0 q26 22 52 0" stroke="#e2c98f" strokeWidth="6" fill="none" strokeDasharray="2 6" strokeLinecap="round" />
          {/* On one chair a framed picture; on the other a bride, turned to it. */}
          <path d="M62 60 h78 v96 h-78Z" fill="#cbb98f" stroke="#5e4632" strokeWidth="5" /><path d="M74 146 q4 -30 27 -30 q23 0 27 30Z" fill="#4b3828" /><path d="M86 92 q0 -20 15 -20 q15 0 15 20 q0 22 -15 24 q-15 -2 -15 -24Z" fill="#b08c66" /><path d="M85 88 q0 -22 16 -22 q16 0 16 22 q-6 -10 -16 -10 q-10 0 -16 10Z" fill="#33241a" /><path d="M94 102 q7 -4 14 0" stroke="#33241a" strokeWidth="3" fill="none" /><path d="M58 58 Q101 150 144 58" stroke="#f0ddb0" strokeWidth="8" fill="none" strokeDasharray="1 9" strokeLinecap="round" />
          <path d="M196 178 Q192 116 226 106 Q214 74 240 62 Q270 56 280 84 Q286 100 276 112 Q306 124 306 178Z" fill="#4d2f2a" /><path d="M226 106 Q210 84 222 70 Q232 60 250 66 Q256 88 246 106 Q236 114 226 106Z" fill="#b98a64" /><path d="M222 76 L214 88 L223 91" fill="#b98a64" /><path d="M221 72 Q236 54 262 62 Q250 72 246 100 Q240 78 221 72Z" fill="#241814" /><path d="M196 178 Q194 124 222 110 Q240 122 262 112 M262 60 Q288 74 284 106" stroke="#e2c98f" strokeWidth="5" fill="none" /><path d="M227 82 h7 M224 98 l7 1" stroke="#2b1a14" strokeWidth="3" strokeLinecap="round" />
          <path d="M168 0 V234" stroke="#fffaf0" strokeWidth="6" /><path d="M172 0 V234" stroke="#8a7350" strokeWidth="3" />
        </g>
        {/* What a married woman wears and what she takes off. */}
        <g fill="none"><path d="M500 156 Q474 286 566 296 Q664 292 646 152" stroke="#17111a" strokeWidth="9" strokeDasharray="1 10" strokeLinecap="round" /><path d="M512 156 Q490 272 566 282 Q648 280 634 152" stroke="#17111a" strokeWidth="9" strokeDasharray="1 10" strokeLinecap="round" /></g><g fill="#e6b84f" stroke="#7a5a20" strokeWidth="3"><path d="M536 292 q0 -16 15 -16 q15 0 15 16 q-15 16 -30 0Z M568 292 q0 -16 15 -16 q15 0 15 16 q-15 16 -30 0Z" /></g>
        <g fill="none" stroke="#c7ccd4" strokeWidth="9"><ellipse cx="520" cy="446" rx="22" ry="17" /><ellipse cx="572" cy="462" rx="22" ry="17" /></g><g fill="#e8ebef" stroke="#6f7480" strokeWidth="2"><circle cx="520" cy="429" r="7" /><circle cx="572" cy="445" r="7" /></g>
        <g fill="none" stroke="#1d6b45" strokeWidth="9"><ellipse cx="640" cy="390" rx="58" ry="46" /><ellipse cx="650" cy="376" rx="58" ry="46" /><ellipse cx="638" cy="362" rx="58" ry="46" /><ellipse cx="650" cy="348" rx="58" ry="46" /></g><path d="M596 330 q18 -24 52 -26 M590 350 q0 -10 4 -16 M604 402 q4 18 22 28" stroke="#8fdcae" strokeWidth="4" fill="none" strokeLinecap="round" />
      </g>
    </Print>
  ),
  write: ({ title, lines = [] }) => [
    ...(title ? [{ text: [title], x: 142, y: 306, w: 316, h: 34, size: 25, min: 18, font: 'hand' as const, fill: '#4b3522', bold: true, align: 'middle' as const, turn: -5 }] : []),
    ...(lines.length ? [{ text: lines, x: 134, y: 392, w: 340, h: 118, size: 25, min: 19, font: 'hand' as const, fill: '#f6e6d2', bold: true, lead: 1.12, gap: 0.2 }] : []),
  ],
};

export const burntLetters: ExhibitArt = {
  paint: (id) => (
    <Print id={id}>
      <path d="M0 0 H800 V600 H0Z" fill="#171114" /><path d="M0 0 H800 V96 H0Z" fill="#5b2c22" /><path d="M0 48 H800 M130 0 V48 M330 0 V48 M530 0 V48 M720 0 V48 M40 48 V96 M230 48 V96 M430 48 V96 M630 48 V96" stroke="#2f1814" strokeWidth="6" /><path d="M0 96 H800 V150 H0Z" fill="#080507" />
      <path d="M0 330 Q200 250 420 270 Q640 250 800 330 V600 H0Z" fill="#7f7876" /><path d="M40 420 Q240 330 440 350 Q640 330 780 420 V600 H40Z" fill="#a49c97" />
      <g strokeLinejoin="round">
        {range(11).map((i) => { const x = 190 + (i % 4) * 110 + (i > 7 ? 60 : 0); const y = 452 - Math.floor(i / 4) * 74 - (i % 2) * 18; return <g key={i} transform={`translate(${x} ${y}) rotate(${(chance(i * 3) - 0.5) * 40})`}><path d="M-104 -46 Q-40 -70 30 -52 Q76 -62 108 -40 Q98 8 114 48 Q40 34 -12 54 Q-66 44 -112 56 Q-94 6 -104 -46Z" fill={i % 3 ? '#1c171d' : '#302930'} stroke="#8b838c" strokeWidth="3.5" /><path d="M-80 -26 q80 -20 164 -4 M-82 -6 q84 -18 168 -2 M-84 14 q80 -14 150 -4 M-80 32 q50 -8 90 -4" stroke="#9a929b" strokeWidth="4" fill="none" opacity="0.55" /></g>; })}
        <path d="M150 380 q20 -14 44 0 M470 300 q22 -10 40 6 M330 480 q20 -14 48 2" stroke="#e05a24" strokeWidth="6" fill="none" strokeLinecap="round" /><path d="M156 378 q14 -8 30 0" stroke="#ffc46b" strokeWidth="3" fill="none" />
        {/* One that rolled clear. */}
        <g transform="translate(524 392) rotate(9)"><path d="M8 10 H224 V142 H8Z" fill="#0d0819" opacity="0.5" /><path d="M0 0 H216 L206 40 L220 82 L206 134 L150 126 L92 138 L0 130Z" fill="#dccb9e" /><path d="M0 0 L108 74 L216 0" stroke="#8f7a52" strokeWidth="5" fill="none" /><path d="M216 0 L206 40 L220 82 L206 134 L150 126 L92 138 L104 116 L150 108 L178 92 L176 54 L192 16Z" fill="#2f1c14" /><path d="M104 116 L150 108 L178 92 L176 54 L192 16" stroke="#a5642c" strokeWidth="8" fill="none" /></g>
      </g>
      <Pool id={`${id}glow`} x={350} y={400} rx={420} ry={260} o={0.28} tone="#ff7a30" /><Dark id={`${id}dark`} x={420} y={380} r={560} clear={0.4} o={0.7} />
    </Print>
  ),
};

/** Shared with the objects: a plain board to lay or hang things on. */
export const Boarding = () => (
  <g><path d="M0 0 H800 V600 H0Z" fill={WOOD_DARK} />{range(6).map((i) => <path key={i} d={`M${i * 134 + 3} 0 h128 V600 h-128Z`} fill={i % 2 ? '#573a2b' : '#614130'} />)}<path d={range(18).map((i) => `M${i * 45 + 16} ${chance(i) * 200} q${i % 2 ? 8 : -8} 120 0 260`).join(' ')} stroke={WOOD} strokeWidth="3" fill="none" opacity="0.8" /><path d={range(6).map((i) => `M${i * 134 + 6} 0 V600`).join(' ')} stroke={WOOD_LIT} strokeWidth="2" opacity="0.4" /></g>
);
