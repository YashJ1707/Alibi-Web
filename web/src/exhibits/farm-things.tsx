// Things from the farm on the ghat: the axe, clothes on a bamboo, a pencil, a ring.
import { WOOD_DARK, range } from '../scene/bits.tsx';
import { Axe } from '../scene/farm/hall.tsx';
import { Shoe } from '../scene/farm/loft.tsx';
import { Dark } from '../scene/farm/parts.tsx';
import type { ExhibitArt } from './art.ts';
import { Table, Under } from './cloth.tsx';
import { Boarding, FOOT, KeroseneRing } from './farm-photos.tsx';

/** Three plain nails, set in a triangle. */
const NAILS: [number, number][] = [[-34, 5], [-20, 1], [-20, 9]];

export const hungAxe: ExhibitArt = {
  paint: (id) => (
    <g>
      <Boarding />
      <g transform="translate(430 52) scale(1.78)">
        <path d="M-14 -6 H18 L24 40 L12 280 Q14 296 -10 294 L-6 200 L-12 40 Q-44 48 -66 72 Q-84 26 -64 -20Z" fill="#0d0819" opacity="0.45" transform="translate(9 9)" />
        {/* Its two pegs, one on each side of the handle, under the head. */}
        <path d="M-32 38 h22 v15 h-22Z M10 38 h22 v15 h-22Z" fill="#a8713f" stroke={WOOD_DARK} strokeWidth="2" /><path d="M-32 38 h22 v5 h-22Z M10 38 h22 v5 h-22Z" fill="#c99a68" />
        <Axe light={0.85} />
      </g>
      <Dark id={`${id}dark`} x={410} y={280} r={600} clear={0.4} o={0.65} />
    </g>
  ),
};

export const dryingRail: ExhibitArt = {
  paint: (id) => (
    <g>
      <path d="M0 0 H800 V600 H0Z" fill="#33211d" /><path d="M0 40 L420 -60 M0 170 L640 0 M0 300 L800 88 M0 420 L800 210" stroke="#553426" strokeWidth="24" /><path d="M0 30 L420 -70 M0 160 L640 -10 M0 290 L800 78 M0 410 L800 200" stroke="#7d4f35" strokeWidth="4" /><path d="M0 452 H800 V600 H0Z" fill="#503a30" /><path d="M100 452 L20 600 M260 452 L220 600 M420 452 V600 M580 452 L630 600 M720 452 L800 590" stroke="#2a1a18" strokeWidth="5" />
      <path d="M60 86 H760" stroke="#a5834e" strokeWidth="20" strokeLinecap="round" /><path d="M60 80 H760" stroke="#dcbf86" strokeWidth="4" /><path d="M200 74 v24 M420 74 v24 M640 74 v24" stroke="#5a4326" strokeWidth="6" />
      <g strokeLinejoin="round">
        <path d="M100 92 L140 72 H300 L340 92 L386 202 L324 222 L308 180 L316 372 Q220 394 122 372 L130 180 L112 222 L54 202Z" fill="#dccfb6" stroke="#8d7c66" strokeWidth="5" /><path d="M172 72 L220 134 L268 72 L298 108 L220 160 L142 108Z" fill="#efe6d2" stroke="#8d7c66" strokeWidth="4" /><path d="M220 160 V384 M160 240 q-12 70 0 136 M280 240 q12 70 0 136 M124 354 Q220 376 316 354" stroke="#a5937a" strokeWidth="4" fill="none" /><g fill="#7a4a48"><circle cx="232" cy="200" r="6" /><circle cx="232" cy="252" r="6" /><circle cx="232" cy="304" r="6" /></g><path d="M258 200 h40 v38 h-40Z" fill="none" stroke="#a5937a" strokeWidth="3.5" />
        <path d="M456 76 H676 L736 420 Q590 456 404 420Z" fill="#33405c" stroke="#1b2236" strokeWidth="5" /><path d="M450 70 H682 V102 H450Z" fill="#465473" /><path d={range(10).map((i) => `M${470 + i * 22} 104 L${428 + i * 33} 428`).join(' ')} stroke="#1b2236" strokeWidth="5" /><path d={range(10).map((i) => `M${476 + i * 22} 104 L${436 + i * 33} 426`).join(' ')} stroke="#6b7ea8" strokeWidth="2.5" opacity="0.6" />
      </g>
      {/* One shoe on its foot, and one tipped over to show the heel. */}
      <g transform="translate(270 536) scale(1.75)"><ellipse cx="4" cy="15" rx="64" ry="8" fill="#0d0819" opacity="0.5" /><Shoe /></g>
      <g transform="translate(530 530) rotate(-8)"><path d="M-96 8 Q0 -40 116 -14 Q140 30 100 46 Q0 66 -92 50Z" fill="#0d0819" opacity="0.5" transform="translate(8 14)" /><path d="M-96 -18 Q-104 14 -84 36 Q-54 44 -34 34 L-30 26 Q10 40 60 42 Q112 38 112 6 Q108 -28 60 -32 Q10 -32 -30 -18 L-34 -28 Q-60 -38 -96 -18Z" fill="#5b372c" stroke="#1c1113" strokeWidth="5" /><path d="M-88 -12 Q-94 12 -78 28 Q-56 34 -40 26 L-40 -18 Q-62 -28 -88 -12Z" fill="#33201c" /><path d="M-24 -10 Q20 -24 60 -22 Q98 -20 102 6 Q100 30 58 32 Q12 30 -24 18Z" fill="#a8482c" /><path d="M-12 -4 q30 -10 60 -8 M-10 10 q40 8 90 0 M60 -14 q24 2 32 14" stroke="#d2744c" strokeWidth="5" fill="none" strokeLinecap="round" /><path d="M-84 20 q14 14 38 6 l0 -8 q-20 4 -34 -4Z" fill="#a8482c" /><g fill="#d5d9de" stroke="#1c1113" strokeWidth="2">{NAILS.map(([x, y]) => <circle key={`${x}${y}`} cx={x * 1.7 - 16} cy={(y - 5) * 3 - 0} r="5.5" />)}</g></g>
      <Dark id={`${id}dark`} x={400} y={270} r={640} clear={0.42} o={0.65} />
    </g>
  ),
};

export const copyingPencil: ExhibitArt = {
  paint: (id) => (
    <g>
      <Table id={id} />
      <Under d="M150 120 L690 92 L716 486 L176 514Z" /><path d="M150 120 L690 92 L716 486 L176 514Z" fill="#f1e7cf" />
      {/* Two strokes on the constable's paper: dry above, wetted below. */}
      <path d="M220 200 q40 -34 74 0 t74 -4 t74 0 t74 -4 t74 -2" stroke="#77747c" strokeWidth="9" fill="none" strokeLinecap="round" /><path d="M232 436 q40 -34 74 0 t74 -4 t74 0 t74 -4 t74 -2" stroke="#6a3aa0" strokeWidth="15" fill="none" strokeLinecap="round" /><path d="M430 420 q26 -34 60 -8 q22 34 -10 46 q-52 6 -50 -38Z" fill="#6a3aa0" opacity="0.35" /><circle cx="640" cy="446" r="9" fill="#6a3aa0" opacity="0.6" />
      <g transform="translate(424 316) rotate(-5)">
        <path d="M-166 -26 H120 L190 4 L120 34 H-166Z" fill="#0d0819" opacity="0.4" transform="translate(8 22)" />
        <path d="M-170 -32 H116 V32 H-170 Q-182 0 -170 -32Z" fill="#6d1a20" /><path d="M-172 -32 H116 V-12 H-176Z" fill="#a03038" /><path d="M-176 12 H116 V32 H-170Z" fill="#43101a" /><path d="M-160 -24 H100" stroke="#d67a78" strokeWidth="4" strokeLinecap="round" />
        <path d="M116 -32 L178 -8 V8 L116 32 Q104 22 116 12 Q104 0 116 -12 Q104 -22 116 -32Z" fill="#d9b483" /><path d="M116 -12 L178 -8 V0 H116 Q106 -6 116 -12Z" fill="#efd3a6" /><path d="M172 -10 L200 0 L172 10 Q166 0 172 -10Z" fill="#3e2a5c" /><path d="M178 -5 L196 0" stroke="#8a63b8" strokeWidth="3" />
        <path d="M-170 -32 Q-182 0 -170 32 L-164 22 L-170 8 L-162 -6 L-168 -20Z" fill="#c9a273" />{/* Tooth marks. */}<path d="M-140 -30 q6 8 0 16 M-122 -30 q6 8 0 14 M-132 30 q6 -8 0 -14" stroke="#33090f" strokeWidth="4" fill="none" />
        {/* The number stamped in the wood. */}
        <path d="M-32 -13 l10 -7 V18 M-32 18 h20 M20 18 V-20 L-2 6 H30" stroke="#33090f" strokeWidth="6.5" fill="none" strokeLinejoin="round" strokeLinecap="round" /><path d="M-30 -11 l10 -7 V20" stroke="#e6b84f" strokeWidth="1.8" fill="none" /><path d="M22 20 V-18 L0 7" stroke="#e6b84f" strokeWidth="1.8" fill="none" />
      </g>
    </g>
  ),
};

export const plainRing: ExhibitArt = {
  paint: (id) => (
    <g>
      <Table id={id} />
      <Under d="M170 96 H640 V520 H170Z" /><path d="M170 96 Q400 70 640 96 Q660 310 640 520 Q400 540 170 520 Q150 300 170 96Z" fill="#b9b3a5" /><path d="M230 120 Q260 300 220 500 M560 110 Q530 300 580 510 M200 200 Q400 230 620 190 M190 430 Q400 400 630 440" stroke="#8d877c" strokeWidth="6" fill="none" opacity="0.6" /><path d="M250 110 Q280 300 240 510" stroke="#e8e2d2" strokeWidth="7" fill="none" opacity="0.6" />
      {/* A thin gold band standing on its edge, worn on one side, the inside turned to the light. */}
      <ellipse cx="420" cy="432" rx="170" ry="26" fill="#0d0819" opacity="0.4" />
      <path fillRule="evenodd" d="M404 120 A150 158 0 1 1 403.9 120Z M396 148 A122 130 0 1 0 396.1 148Z" fill="#c8912e" /><path d="M396 148 A122 130 0 0 1 396 408 Q470 420 512 350 Q552 270 510 190 Q470 132 396 148Z" fill="#8a5a1a" />
      <path d="M262 230 Q290 130 400 126 Q500 128 540 220" stroke="#ffe9a6" strokeWidth="9" fill="none" strokeLinecap="round" /><path d="M258 300 Q268 400 370 426" stroke="#f0c65e" strokeWidth="6" fill="none" strokeLinecap="round" />
      {/* Cut on the inside, too worn and too small to read here. */}
      <path d="M516 214 l12 -6 M524 232 l13 -4 M530 250 q8 -6 12 4 M533 272 l12 0 M532 290 q8 -5 12 2 M528 310 l12 4 M520 330 l11 7" stroke="#f0c65e" strokeWidth="3.5" fill="none" strokeLinecap="round" /><path d="M300 180 l-9 -12 M286 200 l-12 -9" stroke={WOOD_DARK} strokeWidth="2.5" opacity="0.6" />
    </g>
  ),
};

export const patchedLantern: ExhibitArt = {
  paint: (id) => (
    <g>
      <path d="M0 0 H800 V600 H0Z" fill="#54413b" /><path d="M0 0 H800 V330 H0Z" fill="#33262a" /><path d="M0 330 H800" stroke="#1d1417" strokeWidth="7" /><path d="M0 110 H800 M0 220 H800 M180 0 V110 M520 0 V110 M60 110 V220 M350 110 V220 M660 110 V220 M200 220 V330 M560 220 V330" stroke="#221a1e" strokeWidth="6" /><path d="M0 470 L800 440 M170 330 L90 600 M600 330 L690 600" stroke="#33262a" strokeWidth="6" />
      {/* Where it was first set down: the ring its foot leaves. */}
      <g transform="translate(236 500)"><KeroseneRing /></g>
      <g transform="translate(456 508)" strokeLinejoin="round" strokeLinecap="round">
        <path d="M-96 6 Q-40 60 90 36 L250 -6 Q200 -40 60 -34Z" fill="#0d0819" opacity="0.45" />
        <path d="M54 26 q38 -8 58 8 q-6 20 -38 18 q-26 -4 -20 -26Z" fill="#2a201e" opacity="0.85" /><path d="M72 32 q16 -4 28 4" stroke="#c7a6b8" strokeWidth="4" fill="none" />
        {/* The wire handle, and the two tubes of the frame. */}
        <path d="M-70 -318 C-96 -470 96 -470 70 -318" stroke="#1c2024" strokeWidth="10" fill="none" /><path d="M-68 -334 C-86 -456 60 -466 66 -350" stroke="#7c8588" strokeWidth="3" fill="none" /><path d="M-22 -430 H22" stroke="#7a4a30" strokeWidth="17" /><path d="M-20 -434 H18" stroke="#b07a50" strokeWidth="4" />
        <path d="M-54 -60 C-112 -90 -106 -250 -70 -318 H-30 M54 -60 C112 -90 106 -250 70 -318 H30" stroke="#1c2024" strokeWidth="19" fill="none" /><path d="M-54 -60 C-112 -90 -106 -250 -70 -318 H-30 M54 -60 C112 -90 106 -250 70 -318 H30" stroke="#4b5458" strokeWidth="12" fill="none" /><path d="M-86 -110 Q-102 -210 -72 -306 M88 -120 Q98 -200 76 -290" stroke="#98a2a2" strokeWidth="3" fill="none" />
        {/* The foot: a plain round ring of tin, wider than the tank on it. */}
        <path d={`M${-FOOT.rx} -20 V0 A${FOOT.rx} 28 0 0 0 ${FOOT.rx} 0 V-20Z`} fill="#6d7675" stroke="#1c2024" strokeWidth="4" /><ellipse cy="-20" rx={FOOT.rx} ry="26" fill="#8d9794" stroke="#1c2024" strokeWidth="4" /><path d="M-70 4 Q-54 20 -24 25" stroke="#c9d1cb" strokeWidth="4" fill="none" /><path d="M46 -6 q4 16 0 28 M58 -10 q5 14 2 26" stroke="#2a201e" strokeWidth="5" fill="none" opacity="0.8" />
        <path d="M-60 -24 Q-70 -84 -34 -100 H34 Q70 -84 60 -24 Q0 -2 -60 -24Z" fill="#4b5458" stroke="#1c2024" strokeWidth="4" /><path d="M-50 -32 Q-56 -78 -30 -90" stroke="#a9b3b1" strokeWidth="6" fill="none" /><path d="M20 -92 Q52 -80 50 -26 Q36 -18 14 -15 Q34 -50 20 -92Z" fill="#2c3338" /><path d="M-8 -30 l12 5 M22 -56 l-10 9 M-26 -48 l7 8" stroke="#8a4a2c" strokeWidth="7" />
        <path d="M-36 -122 H36 V-98 H-36Z" fill="#343b40" stroke="#1c2024" strokeWidth="4" /><path d="M-28 -110 h56" stroke="#7c8588" strokeWidth="6" strokeDasharray="4 8" />
        {/* Two panes between iron strips. The right one is broken, and has red paper pasted over it. */}
        <path d="M-40 -122 Q-78 -196 -36 -276 H36 Q78 -196 40 -122Z" fill="#75898b" /><path d="M-40 -122 Q-78 -196 -36 -276 H-12 Q-50 -196 -18 -122Z" fill="#a9bbb9" opacity="0.6" /><path d="M-12 -122 v-22 q-8 -8 0 -18 q8 10 0 18" stroke="#2b2326" strokeWidth="6" fill="none" />
        <path d="M2 -118 L44 -120 Q56 -142 63 -168 L58 -186 L66 -204 Q60 -246 42 -280 L2 -282Z" fill="#b02c28" stroke="#5f1518" strokeWidth="3" /><path d="M8 -274 L36 -274 Q42 -262 46 -250 Q24 -240 6 -250Z M8 -170 Q34 -176 56 -166 L50 -146 Q30 -152 8 -146Z" fill="#d65243" /><path d="M10 -232 L34 -214 L24 -196 L46 -180 M24 -196 L10 -186" stroke="#6d1719" strokeWidth="4" fill="none" /><path d="M2 -282 L-8 -268 L2 -254 L-6 -234 L2 -216 L-7 -196 L2 -176 L-5 -152 L2 -118Z" fill="#c43c34" />
        <path d="M-40 -122 Q-78 -196 -36 -276 M40 -122 Q78 -196 36 -276 M-10 -122 V-276" stroke="#1c2024" strokeWidth="6" fill="none" /><path d="M-52 -164 Q-58 -212 -38 -252" stroke="#f3f7f0" strokeWidth="6" fill="none" opacity="0.7" />
        <path d="M-52 -276 H52 L38 -312 H-38Z M-30 -312 V-340 H30 V-312Z" fill="#4b5458" stroke="#1c2024" strokeWidth="4" /><path d="M-38 -340 H38 L24 -358 H-24Z" fill="#6d7675" stroke="#1c2024" strokeWidth="4" /><path d="M-42 -284 L-32 -306" stroke="#a9b3b1" strokeWidth="5" /><path d="M-14 -326 h7 M0 -326 h7 M14 -326 h7" stroke="#14171a" strokeWidth="9" />
      </g>
      <Dark id={`${id}dark`} x={430} y={320} r={620} clear={0.45} o={0.6} />
    </g>
  ),
};
