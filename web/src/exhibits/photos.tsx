// Prints. Printed faces and clothes follow the portraits, so that people can be recognised.
import type { ReactNode } from 'react';
import { Face } from '../art/Face.tsx';
import { FullBody } from '../art/Portrait.tsx';
import { BRASS, BRASS_LIT, Strand, Toran, WOOD, WOOD_DARK, WOOD_LIT, range } from '../scene/bits.tsx';
import type { ExhibitArt } from './art.ts';
import { LAMP, Print, SHADE, SILK, ZARI } from './cloth.tsx';
import type { Exhibit } from '../../../engine/types.ts';
import type { Block } from './words.ts';

/** The camera burns short lines, such as a time, into the corner of the print. */
const burnt = ({ lines = [] }: Exhibit): Block[] => {
  const short = lines.length === 1 && lines[0]!.length <= 18;
  return short ? [{ text: lines, x: 500, y: 496, w: 246, h: 36, size: 32, min: 26, font: 'stamp', fill: '#ffa53a', bold: true, align: 'end' }] : [];
};

/** Dark behind the burnt-in time, so that it reads on any picture. */
const Corner = ({ lines }: Exhibit) => (lines?.length === 1 ? <path d="M590 496 H760 V534 H590Z" fill="#0d0819" opacity="0.6" /> : null);

export const nightWindow: ExhibitArt = {
  paint: (id, exhibit) => (
    <Print id={id}>
      <linearGradient id={`${id}sky`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0b1030" /><stop offset="1" stopColor="#33386a" /></linearGradient>
      <path d="M40 34 H760 V180 H40Z" fill={`url(#${id}sky)`} />
      {/* The shutter stayed open long enough for the stars to move. */}
      <g fill="none" stroke="#dfe4ff" strokeLinecap="round">
        {range(34).map((i) => {
          const r = 60 + i * 21;
          const a = -2.6 + ((i * 47) % 100) / 58;
          const p = (t: number) => `${(610 + Math.cos(t) * r).toFixed(1)} ${(30 + Math.abs(Math.sin(t)) * r * 0.32).toFixed(1)}`;
          return <path key={i} d={`M${p(a)} A${r} ${r * 0.6} 0 0 1 ${p(a + 0.07)}`} strokeWidth={1.2 + (i % 3) * 0.6} opacity={0.35 + (i % 4) * 0.15} />;
        })}
      </g>
      {/* Tiled roof and the upper wall across the way. */}
      <path d="M40 126 L110 82 H700 L760 118 V170 H40Z" fill="#1c1a38" />
      <path d={`${range(34).map((i) => `M${110 + i * 18} 82 L${46 + i * 21.6} 160`).join(' ')} M80 104 H734 M60 128 H760`} stroke="#34325c" strokeWidth="3" />
      <path d="M40 156 H760 V172 H40Z" fill="#0e0c1f" />
      <path d="M40 172 H760 V430 H40Z" fill="#2a2a50" />
      <radialGradient id={`${id}spill`} cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#ffb44e" stopOpacity="0.75" /><stop offset="1" stopColor="#ffb44e" stopOpacity="0" /></radialGradient>
      <ellipse cx="400" cy="300" rx="330" ry="250" fill={`url(#${id}spill)`} />
      {[96, 640].map((x) => (
        <g key={x}>
          <path d={`M${x} 400 V250 Q${x + 34} 214 ${x + 68} 250 V400Z`} fill="#141330" stroke="#3d3a62" strokeWidth="6" />
          <path d={`M${x + 34} 232 V400 M${x} 310 h68`} stroke="#3d3a62" strokeWidth="4" />
        </g>
      ))}
      {/* The lit window: same arch, shutters and curtains as the room has. */}
      <path d="M252 424 V244 Q262 176 400 170 Q538 176 548 244 V424Z" fill="#1b0f14" />
      <linearGradient id={`${id}lit`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffcf74" /><stop offset="0.6" stopColor="#ffe6a2" /><stop offset="1" stopColor="#f6b24e" /></linearGradient>
      <clipPath id={`${id}pane`}><path d="M270 412 V248 Q280 192 400 186 Q520 192 530 248 V412Z" /></clipPath>
      <g clipPath={`url(#${id}pane)`}>
        <path d="M260 180 H540 V420 H260Z" fill={`url(#${id}lit)`} />
        <path d="M286 214 h50 v140 h-50Z" fill="#d08a3c" opacity="0.6" />
        <path d="M286 248 h50 M286 284 h50 M286 320 h50" stroke="#a5642a" strokeWidth="4" opacity="0.7" />
        {/* The desk with its lamp. */}
        <circle cx="478" cy="312" r="58" fill="#fff6d0" opacity="0.7" />
        <path d="M424 356 H540 V370 H424Z M432 370 h12 v60 h-12Z M476 370 h64 v60 h-64Z" fill="#3a1d16" />
        <path d="M484 356 v-40 M468 356 h32" stroke="#3a1d16" strokeWidth="6" /><path d="M462 318 L474 290 H496 L508 318Z" fill="#fffbe6" stroke="#8a5530" strokeWidth="3" />
        <path d="M434 356 v-8 h26 v8Z M438 348 v-6 h20 v6Z" fill="#5c2c1e" />
        {/* Someone against the light. */}
        <g>
          <path d="M360 236 q0 -27 21 -27 q21 0 21 27 q0 19 -11 27 v14 h-20 v-14 q-11 -8 -11 -27Z" fill="#170d1c" />
          <path d="M371 266 C352 276 334 282 330 308 C324 346 322 390 318 430 H436 C434 384 430 338 424 306 C420 282 406 276 391 266 Q381 274 371 266Z" fill="#1d1522" />
          <path d="M348 296 Q342 356 340 420 M364 300 Q366 350 360 420 M418 316 Q420 366 422 420" fill="none" stroke="#3a2a35" strokeWidth="3" />
          {/* A thread of light down the edge of the cloth. */}
          <path d="M389 268 C398 300 398 350 392 424" fill="none" stroke="#170d1c" strokeWidth="9" />
          <path d="M391 267 C402 300 402 350 396 424" fill="none" stroke="#ffd75e" strokeWidth="4" />
          <path d="M424 306 C430 338 434 384 436 424" fill="none" stroke="#ffd75e" strokeWidth="2.5" opacity="0.8" />
        </g>
        <path d="M262 180 Q300 220 284 300 Q276 360 284 420 H256Z M540 180 Q506 220 518 300 Q526 360 518 420 H546Z" fill="#8c3d34" />
      </g>
      <path d="M270 246 L222 232 V436 L270 412Z M530 246 L578 232 V436 L530 412Z" fill="#4a2a24" stroke="#1b0f14" strokeWidth="4" />
      <path d="M262 262 L232 254 V326 L262 322Z M262 336 L232 342 V414 L262 398Z M538 262 L568 254 V326 L538 322Z M538 336 L568 342 V414 L538 398Z" fill="none" stroke="#8a5530" strokeWidth="3" />
      <path d="M240 412 H560 V428 H240Z" fill="#6a3c2c" />
      {/* Gallery rail and the dark well of the courtyard, with the last lamps smeared by the long exposure. */}
      <path d="M40 430 H760 V446 H40Z" fill="#15122a" />
      <path d="M40 446 H760 V540 H40Z" fill="#12102a" />
      <path d="M330 446 L300 540 H520 L480 446Z" fill="#ffb44e" opacity="0.16" />
      <g fill="none" stroke="#ffb858" strokeLinecap="round"><path d="M70 470 q50 20 96 4 M196 478 q30 12 60 2" strokeWidth="4" opacity="0.6" /><path d="M560 466 q30 14 62 0" strokeWidth="3" opacity="0.5" /></g>
      {/* The parapet the camera stood on. */}
      <path d="M40 520 Q240 500 420 516 T760 508 V540 H40Z" fill="#07060f" />
      <Corner {...exhibit} />
    </Print>
  ),
  write: burnt,
};

const HEAD = 0.56;

/** A hand hanging at (x, y). */
const Hand = ({ x, y, skin }: { x: number; y: number; skin: string }) => (
  <path d={`M${x - 7} ${y} h14 q5 18 0 34 q-7 8 -13 0 q-6 -16 -1 -34Z`} fill={skin} />
);

/** The head of the family: grey, moustached, spectacled, not smiling. In the 240 x 640 box of the other figures. */
function Elder({ id }: { id: string }) {
  const skin = '#b87c57';
  const face = 'M120 56 C154 56 173 80 173 118 C173 150 168 170 154 185 C143 195 133 200 120 200 C107 200 97 195 86 185 C72 170 67 150 67 118 C67 80 86 56 120 56Z';
  return (
    <g>
      <ellipse cx="120" cy="635" rx="66" ry="8" fill="#0b0714" opacity="0.4" />
      <path d="M92 440 H148 L142 622 H124 L120 480 L116 622 H98Z" fill="#e2dccd" />
      <path d="M96 616 h22 v14 q-14 8 -26 2Z M122 616 h22 l4 16 q-12 6 -26 -2Z" fill="#6d3719" />
      <path d="M102 112 h36 v26 h-36Z" fill="#99623f" />
      <path d="M104 122 Q120 136 136 122 C160 128 182 132 186 156 L172 230 C172 300 178 400 182 480 Q150 494 122 486 L118 486 Q88 494 58 480 C62 400 68 300 68 230 L54 156 C58 132 80 128 104 122Z" fill="#f4f0e6" />
      <path d="M150 128 C170 134 180 140 172 230 C172 300 178 400 182 480 L154 488 C158 380 156 240 150 128Z" fill={SHADE} opacity="0.18" />
      <path d="M104 122 Q120 136 136 122 L136 130 Q120 146 104 130Z" fill="#dcd5c4" />
      <path d="M120 140 V250 M92 300 q-6 90 -10 180 M148 300 q6 90 10 180 M84 220 q14 10 26 8" fill="none" stroke="#b9b09c" strokeWidth="2" />
      <g fill={BRASS}><circle cx="124" cy="158" r="2.4" /><circle cx="124" cy="182" r="2.4" /><circle cx="124" cy="206" r="2.4" /></g>
      <path d="M82 130 C62 132 52 142 50 160 C46 220 46 280 48 336 H70 C70 280 76 230 86 190Z" fill="#faf7ee" /><path d="M158 130 C178 132 188 142 190 160 C194 220 194 280 192 336 H170 C170 280 164 230 154 190Z" fill="#d8d2c4" />
      <Hand x={59} y={334} skin={skin} /><Hand x={181} y={334} skin={skin} />
      <g transform={`translate(${120 * (1 - HEAD)} ${26 - 56 * HEAD}) scale(${HEAD})`}>
        <g fill={skin}><ellipse cx="67" cy="134" rx="9" ry="16" /><ellipse cx="173" cy="134" rx="9" ry="16" /></g>
        <path d={face} fill={skin} />
        <clipPath id={`${id}elder`}><path d={face} /></clipPath>
        <g clipPath={`url(#${id}elder)`}><path d="M152 40 C140 92 168 112 154 148 C146 176 132 190 112 206 H200 V40Z" fill={SHADE} opacity="0.2" /><path d="M64 92 C74 130 72 160 100 200 H40 V90Z" fill={LAMP} opacity="0.25" /></g>
        <path d="M96 84 Q120 78 144 84 M94 93 Q120 87 146 93 M96 150 Q86 162 90 176 M144 150 Q154 162 150 176" fill="none" stroke="#7a4630" strokeWidth="2" opacity="0.7" />
        <Face mood="angry" look={{ brow: '#a9a4a4', browWeight: 6, lip: '#8a4a42', iris: '#35200f' }} />
        {/* Receding grey hair, moustache, spectacles. */}
        <path d="M66 138 C56 96 66 64 92 52 C110 44 134 44 150 52 C174 64 184 96 174 138 C174 112 168 92 154 78 C138 70 102 70 86 78 C72 92 66 112 66 138Z" fill="#c4bfc0" />
        <path d="M70 118 Q74 88 90 72 M170 118 Q166 88 150 72 M96 60 Q120 52 144 60" fill="none" stroke="#8a8488" strokeWidth="3" />
        <path d="M120 158 C108 152 92 158 84 172 C98 176 112 174 120 168 C128 174 142 176 156 172 C148 158 132 152 120 158Z" fill="#dcd8d6" stroke="#8a8488" strokeWidth="1.6" />
        <g fill="#dfe9f5" fillOpacity="0.2" stroke="#2a2430" strokeWidth="4"><ellipse cx="97" cy="127" rx="20" ry="16" /><ellipse cx="143" cy="127" rx="20" ry="16" /><path d="M117 125 q3 -4 6 0 M77 123 l-9 -3 M163 123 l9 -3" fill="none" /></g>
        <path d="M112 82 q8 -14 16 0 q-8 8 -16 0Z M74 150 q8 -8 14 4 q-6 10 -14 -4Z M154 152 q8 -10 14 0 q-6 10 -14 0Z" fill="#f2bb2c" />
      </g>
    </g>
  );
}

const TURMERIC = { lit: '#ffd84f', mid: '#f2b91f', deep: '#c98510' };

/** A woman in yellow from her covered head to the hem. */
function InYellow({ id }: { id: string }) {
  const skin = '#c58a63';
  const face = 'M120 60 C151 60 168 84 168 119 C168 148 159 168 143 183 C135 191 128 196 120 196 C112 196 105 191 97 183 C81 168 72 148 72 119 C72 84 89 60 120 60Z';
  return (
    <g>
      <ellipse cx="120" cy="635" rx="70" ry="8" fill="#0b0714" opacity="0.4" />
      <path d="M100 612 h16 v16 q-12 8 -20 2Z M124 612 h16 l4 18 q-10 6 -20 -2Z" fill={skin} />
      <path d="M104 140 C84 146 68 152 66 176 L82 280 H158 L174 176 C172 152 156 146 136 140Z" fill={TURMERIC.deep} />
      <path d="M78 262 Q120 280 164 256 C174 330 178 480 182 614 Q150 624 120 618 Q90 624 58 614 C62 480 66 330 80 280Z" fill={TURMERIC.mid} />
      <path d="M150 284 C172 330 178 480 182 614 L152 620 C158 480 156 380 140 288Z" fill={SHADE} opacity="0.2" />
      <path d="M106 292 Q100 450 94 618 M118 292 Q116 450 112 618 M130 292 Q132 450 130 618 M142 292 Q146 450 148 618" fill="none" stroke={TURMERIC.deep} strokeWidth="3" />
      <path d="M58 596 Q90 606 120 600 Q150 606 181 596 L182 614 Q150 624 120 618 Q90 624 58 614Z" fill="#e2711f" />
      <path d="M84 150 C68 156 62 168 62 184 L66 262 L84 264 L92 190Z" fill="#dca117" /><path d="M66 260 L84 262 C84 300 80 330 77 356 H66Z" fill={skin} /><path d="M66 336 l12 1 M66 343 l12 1 M66 329 l12 1" stroke="#e2711f" strokeWidth="4" /><Hand x={71} y={354} skin={skin} />
      <path d="M175 236 L155 240 L163 356 H174Z" fill={skin} /><Hand x={168} y={354} skin={skin} />
      {/* The end of the saree: up over the head, then down across the front. */}
      <path d="M70 124 C60 60 90 28 122 28 C156 28 180 62 170 124 C176 146 184 160 184 190 C184 236 180 262 174 280 L152 276 C120 304 96 306 78 300 L80 272 C112 250 140 210 144 152 L100 152 C84 156 72 150 70 124Z" fill={TURMERIC.mid} />
      <path d="M144 152 C140 210 112 250 80 272 L78 288 C120 262 148 214 154 154Z" fill="#e2711f" />
      <path d="M164 160 C166 206 146 256 104 296 M174 180 C174 220 164 250 146 276" fill="none" stroke={TURMERIC.deep} strokeWidth="3" />
      <path d="M106 118 h28 v22 l10 14 Q120 184 96 154 l10 -14Z" fill="#a56b49" />
      <path d="M100 146 Q120 182 140 146" fill="none" stroke="#1d1414" strokeWidth="3" strokeDasharray="1 4" strokeLinecap="round" /><circle cx="120" cy="166" r="4" fill={BRASS_LIT} />
      <g transform={`translate(${120 * (1 - HEAD)} ${44 - 60 * HEAD}) scale(${HEAD})`}>
        <path d={face} fill={skin} />
        <clipPath id={`${id}yellow`}><path d={face} /></clipPath>
        <g clipPath={`url(#${id}yellow)`}><path d="M152 40 C140 92 166 112 152 148 C144 176 130 188 112 204 H200 V40Z" fill={SHADE} opacity="0.16" /><path d="M86 146 q8 -8 14 2 q-6 10 -14 -2Z M142 146 q8 -8 14 2 q-6 10 -14 -2Z" fill="#f2bb2c" /></g>
        <Face mood="calm" look={{ brow: '#231612', browWeight: 3.2, lip: '#b0404a', iris: '#3d2416', lashes: true }} />
        <path d="M68 130 C62 80 88 54 120 54 C152 54 178 80 172 130 C168 104 152 82 120 68 C88 82 72 104 68 130Z" fill="#1c1212" />
        <path d="M58 140 C46 70 82 34 120 34 C158 34 194 70 182 140 C178 92 156 60 120 58 C84 60 62 92 58 140Z" fill={TURMERIC.lit} /><path d="M64 128 C66 88 88 62 120 60 C152 62 174 88 176 128" fill="none" stroke="#e2711f" strokeWidth="6" />
        <path d="M120 58 V84" stroke={BRASS_LIT} strokeWidth="3" /><circle cx="120" cy="88" r="6" fill="#e2711f" /><circle cx="120" cy="101" r="4" fill="#a01f2c" />
        <g fill="#f2bb2c" stroke="#e2711f" strokeWidth="2"><circle cx="70" cy="152" r="7" /><circle cx="170" cy="152" r="7" /></g>
      </g>
    </g>
  );
}

/** The green and gold silk worn over both shoulders, in the 240 x 640 box. */
function Worn() {
  const side = (
    <g>
      <path d="M108 118 C88 122 58 128 51 158 C42 236 40 330 42 424 Q74 436 108 428 C112 330 100 230 113 150Z" fill={SILK.mid} />
      <path d="M100 122 C82 126 60 132 55 160 C48 236 47 330 49 380 L62 384 C62 300 66 220 78 160Z" fill={SILK.lit} />
      <path d="M92 150 C82 220 82 310 84 384 M74 170 C68 240 68 310 70 384" fill="none" stroke={SILK.deep} strokeWidth="4" />
      {/* Broad border down the front and round the foot, with its row of diamonds. */}
      <path d="M108 118 L116 152 C104 232 114 330 110 430 L91 432 C95 330 84 232 98 150 L98 121Z" fill={ZARI.mid} />
      <path d="M95 152 C84 232 93 330 90 378" fill="none" stroke={ZARI.lit} strokeWidth="2.5" />
      <path d="M42 380 Q74 392 110 384 L110 430 Q74 438 42 426Z" fill={ZARI.mid} />
      <path d="M42 385 Q74 397 110 389 M42 421 Q74 433 110 425" fill="none" stroke={SILK.deep} strokeWidth="2.5" />
      <path d="M42 380 Q74 392 110 384" fill="none" stroke={ZARI.lit} strokeWidth="3" />
      {range(4).map((i) => <path key={i} d={`M${52 + i * 16} ${396 + (i % 3)} l6 11 l-6 11 l-6 -11Z`} fill={SILK.deep} />)}
      {range(7).map((i) => <path key={i} d={`M${105 - Math.sin(i * 0.5) * 6} ${172 + i * 30} l4 7 l-4 7 l-4 -7Z`} fill={SILK.deep} />)}
      <path d={range(12).map((i) => `M${44 + i * 5.8} ${429 + Math.sin((i / 11) * Math.PI) * 5} l-1 17`).join(' ')} stroke={ZARI.mid} strokeWidth="2.4" />
    </g>
  );
  return (
    <g>
      {side}
      <g transform="translate(240 0) scale(-1 1)">{side}</g>
      <path d="M132 118 C160 124 186 130 190 160 C198 236 200 330 198 426 L168 432 C172 330 170 220 156 150Z" fill={SHADE} opacity="0.2" />
    </g>
  );
}

const Someone = ({ x, s, children }: { x: number; s: number; children: ReactNode }) => (
  <g transform={`translate(${x - 120 * s} ${490 - 636 * s}) scale(${s})`}>{children}</g>
);

export const groupHaldi: ExhibitArt = {
  paint: (id, exhibit) => (
    <Print id={id}>
      <linearGradient id={`${id}wall`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3a2546" /><stop offset="1" stopColor="#94573f" /></linearGradient>
      <path d="M40 34 H760 V430 H40Z" fill={`url(#${id}wall)`} />
      {/* The gallery above, doorways behind, carved posts. */}
      <path d="M40 34 H760 V66 H40Z" fill={WOOD_DARK} /><path d="M40 62 H760 V72 H40Z" fill={WOOD_LIT} />
      {[150, 400, 650].map((x) => <path key={x} d={`M${x - 52} 430 V190 Q${x} 132 ${x + 52} 190 V430Z`} fill="#24162e" stroke={WOOD} strokeWidth="7" />)}
      {[66, 275, 525, 734].map((x) => (
        <g key={x}><path d={`M${x - 11} 72 h22 V434 h-22Z`} fill={WOOD} /><path d={`M${x - 11} 72 h6 V434 h-6Z`} fill={WOOD_LIT} /><path d={`M${x - 24} 72 h48 l-10 24 h-28Z`} fill={WOOD_LIT} /></g>
      ))}
      <path d="M40 430 H760 V540 H40Z" fill="#8a5c48" /><path d="M40 430 H760 V442 H40Z" fill="#3a2230" opacity="0.5" />
      <path d="M160 430 L60 540 M280 430 L230 540 M400 430 V540 M520 430 L570 540 M640 430 L740 540 M40 474 H760" stroke="#5c3a34" strokeWidth="3" />
      <Toran from={66} to={275} y={82} sag={24} size={7} leaves={false} /><Toran from={275} to={525} y={82} sag={28} size={7} leaves={false} /><Toran from={525} to={734} y={82} sag={24} size={7} leaves={false} />
      <Strand x={66} y={96} len={150} size={6} /><Strand x={734} y={96} len={150} size={6} />
      <g>
        {range(17).map((i) => <g key={i}><circle cx={62 + i * 42} cy={128 + (i % 4) * 6} r="13" fill={LAMP} opacity="0.25" /><circle cx={62 + i * 42} cy={128 + (i % 4) * 6} r="4.5" fill="#fff3c8" /></g>)}
      </g>

      <Someone x={124} s={0.68}><FullBody look="kusum" mood="calm" /></Someone>
      <Someone x={262} s={0.7}><FullBody look="meera" mood="calm" /><Worn /></Someone>
      <Someone x={398} s={0.72}><Elder id={id} /></Someone>
      <Someone x={536} s={0.705}><FullBody look="anand" mood="calm" /></Someone>
      <Someone x={672} s={0.68}><InYellow id={id} /></Someone>

      {/* Turmeric in a brass bowl, and petals. */}
      <g transform="translate(330 512)"><ellipse cx="0" cy="10" rx="40" ry="7" fill="#0b0714" opacity="0.4" /><path d="M-34 -8 Q-28 14 0 14 Q28 14 34 -8Z" fill={BRASS} /><ellipse cy="-8" rx="34" ry="8" fill={BRASS_LIT} /><ellipse cy="-8" rx="27" ry="5.5" fill="#f2b91f" /></g>
      <g fill="#e2711f">{range(16).map((i) => <ellipse key={i} cx={70 + ((i * 83) % 480)} cy={492 + ((i * 29) % 36)} rx="5" ry="2.4" />)}</g>
      <path d="M40 34 H760 V534 H40Z" fill={LAMP} opacity="0.06" />
      <Corner {...exhibit} />
    </Print>
  ),
  write: burnt,
};

/** A picture of nothing in particular: the house from its gate at dusk. */
export const plainPhoto: ExhibitArt = {
  paint: (id, exhibit) => (
    <Print id={id}>
      <linearGradient id={`${id}dusk`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#41518c" /><stop offset="1" stopColor="#f0a878" /></linearGradient>
      <path d="M40 34 H760 V540 H40Z" fill={`url(#${id}dusk)`} />
      <circle cx="610" cy="150" r="40" fill="#ffe2a8" />
      <path d="M40 300 Q160 220 280 290 T520 270 T760 300 V540 H40Z" fill="#6a5582" />
      <path d="M150 260 L230 200 H560 L640 260 V420 H150Z" fill="#7a4632" /><path d="M130 262 L226 188 H566 L662 262Z" fill="#4c2a2c" />
      <path d="M352 420 V320 Q396 276 440 320 V420Z" fill="#24162e" /><path d="M196 300 h64 v72 h-64Z M530 300 h64 v72 h-64Z" fill="#ffc46b" stroke={WOOD_DARK} strokeWidth="7" /><path d="M228 300 v72 M562 300 v72" stroke={WOOD_DARK} strokeWidth="5" />
      <path d="M40 418 H760 V540 H40Z" fill="#4c3a4a" /><path d="M352 420 L250 540 H560 L440 420Z" fill="#8a6a5c" />
      <Corner {...exhibit} />
    </Print>
  ),
  write: burnt,
};
