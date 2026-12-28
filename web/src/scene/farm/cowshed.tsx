// The animals' end of the house, under the same roof: straw, a stone trough, the gate to the yard.
import type { Place } from '../art.ts';
import { Shadow, WOOD, WOOD_DARK, WOOD_LIT, range } from '../bits.tsx';
import { chance } from '../closeups/parts.tsx';
import { mix } from '../light.ts';
import { WickLamp } from './hall.tsx';
import { Drag, Earth, Forest, Laterite, NIGHT, Planks, Pool, RUST, Rafters, Rain, Shroud, Soaked, blot } from './parts.tsx';

/** A humped farm cow, standing side on and facing left, about 330 long. The feet are at y = 0. */
function Cow({ coat, low, light, horns = true }: { coat: string; low: string; light: number; horns?: boolean }) {
  const horn = mix('#6a6258', '#c9bda4', light);
  return (
    <g strokeLinejoin="round">
      <ellipse cx="170" cy="0" rx="150" ry="12" fill={NIGHT} opacity="0.5" />
      <path d="M96 -90 L92 0 H112 L122 -90Z M252 -96 L262 0 H282 L284 -110Z" fill={low} /><path d="M118 -94 L118 0 H138 L148 -100Z M278 -110 L286 0 H306 L308 -120Z" fill={coat} /><path d="M118 -12 h20 v12 h-20Z M286 -12 h20 v12 h-20Z M92 -12 h20 v12 h-20Z M262 -12 h20 v12 h-20Z" fill="#241c1c" />
      <path d="M84 -196 Q96 -232 122 -222 Q136 -212 142 -196 Q220 -190 292 -198 Q320 -190 318 -140 Q316 -92 284 -84 Q200 -64 130 -82 Q84 -96 78 -140Z" fill={coat} /><path d="M78 -140 Q84 -96 130 -82 Q200 -64 284 -84 Q316 -92 318 -140 Q270 -104 190 -104 Q110 -106 78 -140Z" fill={low} opacity="0.7" />
      <path d="M150 -182 q-8 40 4 82 M176 -184 q-6 40 2 84 M202 -184 q-4 40 2 84 M286 -190 q-14 24 -6 60" stroke={low} strokeWidth="4" fill="none" opacity="0.7" />
      <path d="M314 -186 Q334 -150 324 -84 l8 26 h-14 l0 -26 Q322 -140 306 -170Z" fill={low} />
      <path d="M96 -200 Q66 -214 46 -206 Q16 -196 2 -152 Q-8 -128 6 -122 Q24 -118 40 -142 Q60 -150 74 -122 Q92 -112 104 -150Z" fill={coat} /><path d="M104 -150 Q92 -112 74 -122 Q66 -136 58 -144 Q84 -150 96 -186Z" fill={low} /><path d="M2 -152 Q-8 -128 6 -122 Q18 -120 26 -128 Q18 -144 2 -152Z" fill="#33282a" />
      {horns && <path d="M52 -204 Q38 -236 54 -256 Q52 -230 66 -208Z M36 -200 Q14 -224 20 -250 Q26 -224 48 -206Z" fill={horn} stroke="#3b3230" strokeWidth="2" />}<path d="M66 -196 Q92 -200 98 -184 Q80 -172 62 -184Z" fill={low} /><circle cx="36" cy="-174" r="5.5" fill="#120d10" /><circle cx="34.5" cy="-176" r="1.6" fill="#f2e6c8" /><path d="M58 -142 Q76 -128 92 -138" stroke="#7a4b2d" strokeWidth="5" fill="none" /><path d="M70 -132 q-9 16 0 20 q11 -2 8 -18Z" fill="#b98a3c" />
    </g>
  );
}

/** The dog, lying with its head up and its mind made up. About 230 long. */
function Dog({ light }: { light: number }) {
  const coat = mix('#7a5c2e', '#c4964a', light);
  const low = mix('#4d3820', '#8a6230', light);
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <ellipse cx="110" cy="2" rx="122" ry="12" fill={NIGHT} opacity="0.5" />
      <path d="M196 -20 Q236 -30 232 -56 Q228 -70 218 -62 Q218 -44 188 -44Z" fill={low} />
      <path d="M50 -20 Q54 -84 98 -92 Q160 -96 194 -66 Q222 -36 204 -4 Q150 4 60 0Z" fill={coat} /><path d="M140 -4 Q128 -52 164 -62 Q204 -58 208 -18 Q204 0 184 0 H120 q4 -10 20 -4Z" fill={low} /><path d="M88 -76 q-10 26 -4 50 M108 -82 q-8 24 -4 46 M126 -82 q-6 20 -3 38" stroke={low} strokeWidth="3.5" fill="none" />
      <path d="M62 -40 Q28 -20 2 -14 Q-12 -8 -4 2 H70Z" fill={coat} /><path d="M80 -14 Q50 -6 24 -2 q-8 6 2 8 h60Z" fill={low} />
      <path d="M92 -92 Q88 -132 56 -140 Q36 -144 24 -124 L-10 -104 Q-22 -94 -12 -86 L22 -80 Q40 -62 74 -56Z" fill={coat} /><path d="M-10 -86 L22 -80 Q40 -62 74 -56 L88 -80 Q50 -82 26 -94Z" fill={low} /><path d="M-12 -93 L18 -88 L14 -80 L-10 -84Z" fill="#2a1216" /><path d="M-9 -93 l3 6 l3 -5 l3 6 l3 -5 l4 6 l3 -4" stroke="#f0e6cf" strokeWidth="2.5" fill="none" /><path d="M-18 -101 q0 -8 10 -7 l4 8 l-8 6Z" fill="#17101a" />
      <path d="M58 -138 Q62 -160 84 -160 Q88 -140 78 -122Z M44 -140 Q42 -160 58 -164 Q66 -148 62 -132Z" fill={low} /><circle cx="28" cy="-112" r="4.6" fill="#17101a" /><path d="M18 -120 l16 2" stroke={low} strokeWidth="4" />
      <path d="M58 -76 Q80 -66 96 -84" stroke="#5a2a22" strokeWidth="8" fill="none" /><circle cx="80" cy="-70" r="5" fill="none" stroke="#9aa3a6" strokeWidth="3" />
    </g>
  );
}

/** A tall basket-woven bin for husk, 130 wide and 270 high, standing on y = 0. */
function Bin({ light, open = false }: { light: number; open?: boolean }) {
  const cane = mix('#54422c', '#a5824c', light);
  const low = mix('#30261c', '#694d2b', light);
  return (
    <g strokeLinejoin="round">
      <ellipse cx="0" cy="0" rx="82" ry="12" fill={NIGHT} opacity="0.5" />
      <path d="M-54 0 Q-78 -120 -58 -232 H58 Q78 -120 54 0 Q0 14 -54 0Z" fill={cane} /><path d="M20 -232 H58 Q78 -120 54 0 Q36 6 20 7 Q44 -120 20 -232Z" fill={low} opacity="0.7" />
      <path d={range(11).map((i) => { const y = -14 - i * 21; const w = 58 + Math.sin(((i + 1) / 12) * Math.PI) * 10; return `M${-w} ${y} Q0 ${y + 14} ${w} ${y}`; }).join(' ')} stroke={low} strokeWidth="4" fill="none" /><path d={range(9).map((i) => `M${-48 + i * 12} -230 Q${(-48 + i * 12) * 1.26} -120 ${-44 + i * 11} 4`).join(' ')} stroke={low} strokeWidth="2.5" fill="none" opacity="0.7" />
      {open ? <g><ellipse cx="0" cy="-232" rx="58" ry="13" fill="#140d0c" /><path d="M-58 -232 a58 13 0 0 1 116 0" stroke={cane} strokeWidth="6" fill="none" /></g> : (
        <g>
          <path d="M-66 -230 Q0 -214 66 -230 L52 -254 Q0 -266 -52 -254Z" fill={mix('#6b5538', '#bd9a5e', light)} stroke={low} strokeWidth="3" /><path d="M-14 -258 h28 v-8 h-28Z" fill={low} />
          {/* A strip of cloth over the lid and under the rim, and a very good knot. */}
          <path d="M-54 -190 Q-34 -224 -18 -262 M54 -190 Q34 -224 18 -262 M-62 -192 Q0 -176 62 -192" stroke="#8d4a55" strokeWidth="11" fill="none" strokeLinecap="round" /><path d="M-6 -192 q-22 -8 -30 8 q14 14 32 2 M8 -192 q22 -8 30 8 q-14 14 -32 2 M-4 -178 l-12 34 l14 -6 l8 -28 l12 32 l12 -10 l-18 -28Z" fill="#a85e68" stroke="#5a2c36" strokeWidth="3" /><path d="M-11 -196 h22 v20 h-22Z" fill="#c07a82" stroke="#5a2c36" strokeWidth="3" />
        </g>
      )}
    </g>
  );
}

export const cowshed: Place = {
  props: {
    'inner-door': { x: 184, y: 226, w: 156, h: 384, lift: 40 },
    'third-sheet': { x: 196, y: 672, w: 536, h: 180 },
    'husk-bin': { x: 838, y: 330, w: 156, h: 306 },
    'husk-bin-empty': { x: 800, y: 330, w: 224, h: 322 },
    trough: { x: 768, y: 690, w: 420, h: 162 },
    'trough-night': { x: 768, y: 690, w: 420, h: 162 },
    gate: { x: 1062, y: 220, w: 250, h: 396 },
    dog: { x: 1212, y: 636, w: 270, h: 190 },
  },
  exits: {
    hall: { x: 56, y: 226, w: 112, h: 384 },
    veranda: { x: 1424, y: 220, w: 132, h: 396 },
  },
  paint(day, id, now) {
    const late = !!now?.dead.size;
    const light = late ? 0.1 : day * 0.62;
    const dark = mix('#1a1214', '#2e1d19', light);
    const beam = mix('#241917', '#46291d', light);
    const stone = mix('#4d4a4d', '#8a807a', light);
    const wet = mix('#8b9c9f', '#c6d2cd', light);
    const emptied = now?.visible.has('husk-bin-empty');
    const straw = mix('#7a6232', '#c3a052', light);
    const night = now?.visible.has('trough-night');
    return {
      far: <Forest id={`${id}-yard`} x={1040} w={600} top={100} foot={470} light={light} seed={6} />,
      back: (
        <g>
          <Laterite id={id} x={-80} y={100} w={1150} h={516} light={light * 0.8} block={116} course={56} /><Laterite id={`${id}-b`} x={1316} y={100} w={106} h={516} light={light * 0.7} block={116} course={56} /><path d="M1558 100 H1680 V616 H1558Z" fill={dark} />
          <path d="M-80 100 H1070 V240 Q600 300 -80 220Z" fill={NIGHT} opacity="0.45" />

          {/* The door to the kitchen, standing open on this side. */}
          <path d="M46 616 V214 H180 V616Z" fill={dark} /><path d="M58 616 V226 H168 V616Z" fill="#100b0c" /><path d="M58 616 V470 L168 540 V616Z" fill="#5a3018" opacity="0.6" /><path d="M112 540 V360 h40 V566Z" fill="#241715" />
          <path d="M184 222 H336 V614 H184Z" fill={NIGHT} opacity="0.4" transform="translate(8 4)" /><Planks x={184} y={222} w={152} h={392} n={5} light={light} />
          <path d="M184 258 h152 v26 h-152Z M184 402 h152 v26 h-152Z" fill={mix('#3d2a22', '#7a4b2d', light)} stroke={dark} strokeWidth="3" /><path d="M318 340 h12 v40 h-12Z" fill="#1d2024" />
          <path d={blot(56, 34, 4)} transform="translate(256 556)" fill={RUST.base} opacity="0.55" />
          <path d={range(22).map((i) => { const x = 208 + chance(i * 3) * 92; const y = 512 + chance(i * 5) * 40; return `M${x.toFixed(0)} ${y.toFixed(0)} q${((chance(i) - 0.5) * 12).toFixed(0)} 22 ${((chance(i * 7) - 0.5) * 20).toFixed(0)} ${(36 + chance(i * 9) * 26).toFixed(0)}`; }).join(' ')} stroke={mix('#a8947c', '#e6d2b0', light)} strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d={range(12).map((i) => { const x = 212 + chance(i * 4 + 1) * 86; const y = 520 + chance(i * 6 + 1) * 40; return `M${x.toFixed(0)} ${y.toFixed(0)} q${((chance(i) - 0.5) * 12).toFixed(0)} 18 ${((chance(i * 7) - 0.5) * 16).toFixed(0)} ${(30 + chance(i * 9) * 20).toFixed(0)}`; }).join(' ')} stroke={RUST.base} strokeWidth="5" fill="none" strokeLinecap="round" />
          <path d="M46 610 H344 V624 H46Z" fill={mix('#3a2a22', '#6f4a30', light)} /><path d="M190 612 H330" stroke="#0a0708" strokeWidth="4" />

          {/* The cows and the calf, tied along the wall. */}
          <path d="M392 396 H800" stroke={beam} strokeWidth="15" strokeLinecap="round" />
          <g transform={`translate(${late ? 492 : 458} 606) scale(0.98)`}><Cow coat={mix('#5b534c', '#b3a693', light)} low={mix('#3a3433', '#7a6c60', light)} light={light} /></g>
          <g transform={`translate(${late ? 440 : 372} 622) scale(0.9)`}><Cow coat={mix('#4a2f22', '#8a5434', light)} low={mix('#2c1c18', '#57331f', light)} light={light} /></g>
          <g transform={`translate(${late ? 720 : 706} 624) scale(0.4)`}><Cow horns={false} coat={mix('#5b4030', '#a87048', light)} low={mix('#382620', '#6f4529', light)} light={light} /></g>

          {/* The bin. */}
          <g transform="translate(916 616)"><Bin light={light} open={emptied} /></g>

          {/* The yard gate, on bare streaming rock. */}
          <path d="M1070 458 Q1200 440 1316 462 V616 H1070Z" fill={mix('#3d3636', '#7a5a4e', light)} /><path d="M1424 458 H1558 V616 H1424Z" fill={mix('#38322f', '#6d5147', light)} />
          <path d="M1084 500 q40 -12 90 2 M1190 536 q50 -14 110 2 M1100 572 q60 -14 130 2 M1436 510 q40 -12 100 2 M1450 566 q40 -12 90 0" stroke={wet} strokeWidth="4" fill="none" opacity="0.45" strokeLinecap="round" />
          <Rain x={1064} y={150} w={260} h={450} n={34} seed={4} o={0.42} /><Rain x={1424} y={150} w={134} h={450} n={18} seed={7} o={0.42} />
          <path d="M1056 100 h20 V620 h-20Z M1306 100 h20 V620 h-20Z M1412 100 h18 V620 h-18Z M1550 100 h18 V620 h-18Z" fill={mix('#39281f', '#6a4329', light)} />
          <path d="M1084 330 H1304 M1084 420 H1304 M1084 510 H1304 M1084 590 H1304" stroke={mix('#54402f', '#9a6f45', light)} strokeWidth="13" strokeLinecap="round" /><path d="M1096 306 V612 M1292 306 V612 M1098 590 L1290 332" stroke={mix('#4a3627', '#80573a', light)} strokeWidth="13" strokeLinecap="round" /><path d="M1290 412 q22 -12 24 6 q-2 14 -20 8 q14 -18 26 6" stroke="#8c979a" strokeWidth="3.5" fill="none" />
          {/* Round to the front, along the wall. */}
          <path d="M1430 616 L1470 470 H1510 L1550 616Z" fill={mix('#4b4140', '#8a6a5c', light)} /><path d="M1430 220 H1550 V262 Q1490 280 1430 262Z" fill={mix('#241a1a', '#3d2a24', light)} />

          <Rafters y={110} light={light * 0.8} />
        </g>
      ),
      mid: (
        <g>
          <Earth id={id} y={616} far={mix('#33282a', '#59443a', light)} near={mix('#443638', '#76594a', light)} sweep={mix('#5a4a45', '#93705a', light)} />
          <path d={range(130).map((i) => { const y = 632 + Math.pow(chance(i * 3), 1.2) * 236; return `M${(chance(i) * 1240 - 20).toFixed(0)} ${y.toFixed(0)} l${((chance(i * 5) - 0.5) * 70).toFixed(0)} ${((chance(i * 7) - 0.5) * 16).toFixed(0)}`; }).join(' ')} stroke={straw} strokeWidth="3.5" strokeLinecap="round" opacity="0.75" />
          {/* From the middle of the floor to the foot of the door. */}
          <path d={blot(92, 24, 12)} transform="translate(640 664)" fill={RUST.base} opacity="0.85" /><path d={blot(62, 14, 14)} transform="translate(636 665)" fill={RUST.deep} opacity="0.8" /><Drag d="M640 666 Q470 640 276 634" w={34} seed={5} />
          {/* The third, on clean straw. */}
          <path d="M186 836 Q170 806 230 800 Q460 778 690 800 Q752 806 736 836 Q700 866 460 864 Q210 866 186 836Z" fill={mix('#6d582e', '#ab8a42', light)} /><path d={range(56).map((i) => `M${(190 + chance(i * 2) * 520).toFixed(0)} ${(802 + chance(i * 9) * 54).toFixed(0)} l${((chance(i * 4) - 0.5) * 80).toFixed(0)} ${((chance(i) - 0.5) * 22).toFixed(0)}`).join(' ')} stroke={mix('#8d733c', '#d9bb6a', light)} strokeWidth="4" strokeLinecap="round" />
          <g transform="translate(246 806)"><Shroud id={`${id}-three`} light={light + 0.15} stains={[[38, -42, 48, 32], [96, 10, 34, 14]]} /></g>

          {emptied && (
            <g>
              <path d="M806 650 Q820 616 900 612 Q1000 606 1034 640 Q1060 668 960 676 Q820 680 806 650Z" fill={mix('#7d6636', '#c8a85c', light)} /><path d={range(46).map((i) => `M${(816 + chance(i) * 220).toFixed(0)} ${(618 + chance(i * 3) * 54).toFixed(0)} l${(6 + chance(i * 5) * 8).toFixed(0)} ${((chance(i * 7) - 0.5) * 8).toFixed(0)}`).join(' ')} stroke={mix('#a08a50', '#ecd592', light)} strokeWidth="3.5" strokeLinecap="round" />
              <path d="M968 612 l74 -10 l14 16 l-76 12Z" fill={mix('#6b5538', '#bd9a5e', light)} stroke={dark} strokeWidth="3" />
              <path d="M868 654 Q850 636 868 624 Q890 612 918 622 Q940 634 924 654 Q896 664 868 654Z M890 622 q-12 -14 -22 -12 q4 14 18 16 M900 622 q10 -16 22 -14 q-4 14 -18 18" fill="#8d4a55" stroke="#4a2630" strokeWidth="3" />
            </g>
          )}

          {/* The trough: one stone, hollowed, as long as a man. */}
          <Shadow x={978} y={842} rx={212} />
          <path d="M776 738 L792 712 H1164 L1182 738 L1172 844 H788Z" fill={stone} /><path d="M776 738 H1182 L1172 844 H788Z" fill={mix('#3b383c', '#6d645f', light)} /><path d="M776 738 L792 712 H1164 L1182 738Z" fill={mix('#6b686a', '#a89d95', light)} /><path d="M798 735 L808 719 H1150 L1162 735Z" fill={night ? '#3b1013' : mix('#22343a', '#4f6c70', light)} />
          {night ? <g><path d="M806 733 L812 722 H1000 Q1060 726 1100 734Z" fill={RUST.wet} opacity="0.7" /><path d="M940 730 q-4 -24 24 -28 q34 -4 44 14 q8 14 -4 19 q-40 8 -64 -5Z" fill={mix('#5d5552', '#9d8a80', light)} stroke="#2b2422" strokeWidth="3" /><path d="M948 716 q22 -14 50 -4 q-6 14 -28 14 q-18 0 -22 -10Z" fill={RUST.base} opacity="0.85" /><Soaked x={896} y={762} rx={54} ry={22} seed={7} /><path d="M868 770 v44 M892 772 v60 M918 768 v34 M850 762 v22" stroke={RUST.base} strokeWidth="7" strokeLinecap="round" /><path d={blot(84, 16, 40)} transform="translate(884 850)" fill={RUST.base} opacity="0.85" /></g>
            : <path d="M830 726 q40 -5 90 0 M980 730 q50 -5 110 0" stroke={wet} strokeWidth="3" fill="none" opacity="0.8" strokeLinecap="round" />}
          <path d="M806 760 l18 20 M850 800 l26 8 M1040 770 l34 10 M1110 806 l22 -12 M930 820 l30 6" stroke={mix('#565256', '#8f847c', light)} strokeWidth="4" strokeLinecap="round" opacity="0.7" /><path d="M790 830 q20 -14 60 -8 q30 8 50 18 H788Z" fill={mix('#25332c', '#4a5c43', light)} opacity="0.6" />
          {/* Rain off the roof, by a split bamboo. */}
          <path d="M1190 616 L1128 690" stroke={mix('#54432c', '#a08250', light)} strokeWidth="15" strokeLinecap="round" /><path d="M1186 614 L1126 686" stroke={wet} strokeWidth="4" strokeLinecap="round" /><path d="M1126 694 q-8 12 -8 30" stroke={wet} strokeWidth="5" fill="none" strokeLinecap="round" opacity="0.8" /><ellipse className="ripple" cx="1116" cy="727" rx="22" ry="5" fill="none" stroke={wet} strokeWidth="2.5" />

          {/* The dog, chained to the post. */}
          <path d="M1318 604 Q1350 660 1330 716 Q1322 742 1340 754" stroke="#8c979a" strokeWidth="6" fill="none" strokeDasharray="9 5" strokeLinecap="round" />
          <g transform="translate(1250 806)"><Dog light={light} /></g>
          {/* Somebody's sandals, kept close. */}
          <g strokeLinejoin="round"><path d="M1218 816 q28 -9 58 0 q4 8 -4 11 h-50 q-9 -4 -4 -11Z" fill="#7a4a2c" stroke="#33190f" strokeWidth="2.5" /><path d="M1228 815 q8 -13 24 -11 l8 10" stroke="#a5683c" strokeWidth="5" fill="none" /><path d="M1262 826 q28 -9 58 0 q4 8 -4 11 h-50 q-9 -4 -4 -11Z" fill="#7a4a2c" stroke="#33190f" strokeWidth="2.5" /><path d="M1272 825 q8 -13 24 -11 l8 10" stroke="#a5683c" strokeWidth="5" fill="none" /></g>
          {late && <g>{[[380, 650, 1], [742, 690, 1.1], [1036, 690, 0.9], [1204, 852, 1.1]].map(([x, y, s], i) => <g key={x}><WickLamp x={x!} y={y!} s={s!} lit light={0.4} /><Pool id={`${id}-l${i}`} x={x! + 38} y={y! - 60} rx={330} ry={250} o={0.36} /></g>)}</g>}
        </g>
      ),
      front: (
        <g>
          <path d="M-80 -60 H1680 V16 H-80Z" fill="#0c080a" /><path d="M-80 -60 H16 V960 H-80Z" fill="#0f0b0d" /><path d="M1680 -60 H1588 V960 H1680Z" fill="#0f0b0d" /><path d="M14 -60 h14 V960 h-14Z" fill={WOOD_DARK} /><path d="M24 -60 h4 V960 h-4Z" fill={mix(WOOD_DARK, WOOD, light)} opacity="0.6" /><path d="M1576 -60 h12 V960 h-12Z" fill={WOOD_DARK} stroke={WOOD_LIT} strokeWidth="0" />
        </g>
      ),
    };
  },
};
