// The open courtyard: two storeys of carved wood under the morning sky, the mandap half built.
import type { Place } from '../art.ts';
import { BRASS, Box, Flame, Floor, Shadow, SkyFill, Strand, SunPatch, Toran, VP, WOOD, WOOD_DARK, WOOD_LIT, range } from '../bits.tsx';
import { mix } from '../light.ts';

const PILLARS = [40, 250, 490, 700, 900, 1110, 1240, 1415];

function Window({ x, y, light, lit }: { x: number; y: number; light: number; lit?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-10 134 V44 Q-10 -12 45 -16 Q100 -12 100 44 V134Z" fill={WOOD_DARK} />
      <path d="M0 126 V46 Q2 4 45 -2 Q88 4 90 46 V126Z" fill={lit ? mix('#e5a548', '#7a5a50', light) : mix('#141a38', '#4a4560', light)} />
      <g stroke={WOOD_DARK} strokeWidth="4" fill="none"><path d="M24 8 V126 M45 0 V126 M67 8 V126 M0 50 H90 M0 88 H90" /></g>
      <path d="M-28 26 L-4 34 V126 L-28 138Z M118 26 L94 34 V126 L118 138Z" fill={WOOD} />
      <path d="M-22 50 L-9 54 V84 L-22 90Z M112 50 L99 54 V84 L112 90Z M-22 100 L-9 98 V120 L-22 126Z M112 100 L99 98 V120 L112 126Z" fill={WOOD_DARK} />
      <path d="M-16 134 H106 V146 H-16Z" fill={WOOD_LIT} />
    </g>
  );
}

function Chair({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} strokeLinecap="round">
      <path d="M-30 -100 Q0 -112 30 -100 L27 -56 H-27Z" fill="#b23a35" />
      <path d="M-18 -92 V-62 M0 -95 V-62 M18 -92 V-62" stroke="#8a2a2a" strokeWidth="6" fill="none" />
      <path d="M-27 -60 L-33 0 M27 -60 L33 0 M-20 -52 L-22 -12 M20 -52 L22 -12" stroke="#8a2a2a" strokeWidth="7" fill="none" />
      <path d="M-36 -58 H36 L30 -44 H-30Z" fill="#d0524a" />
    </g>
  );
}

export const courtyard: Place = {
  props: {
    mandap: { x: 680, y: 232, w: 240, h: 390 },
    tulsi: { x: 150, y: 560, w: 170, h: 250 },
    rangoli: { x: 660, y: 758, w: 280, h: 102 },
    chairs: { x: 1285, y: 615, w: 215, h: 210 },
  },
  exits: {
    kitchen: { x: 70, y: 325, w: 150, h: 228 },
    study: { x: 1272, y: 325, w: 132, h: 275 },
    laundry: { x: 1430, y: 325, w: 128, h: 275, lift: 42 },
  },
  paint(light, id) {
    const plaster = mix('#57435e', '#dcae84', light);
    const plasterDim = mix('#3f3048', '#b88766', light);
    const inside = mix('#1b1430', '#4a3038', light);
    return {
      far: (
        <g>
          <SkyFill id={id} light={light} height={420} />
          <g fill="#dfe6ff" opacity={0.4 * (1 - light * 2)}>
            {range(40).map((i) => <circle key={i} cx={(i * 263) % 1600} cy={(i * 41) % 70 + 4} r={i % 6 === 0 ? 2 : 1.1} />)}
          </g>
          <circle cx="1270" cy={90 - light * 60} r="90" fill="#ffd9a0" opacity={light * 0.45} />
          <g className="bird" fill="none" stroke={mix('#1c1a30', '#3a2f38', light)} strokeWidth="3" strokeLinecap="round">
            {[[0, 34], [46, 20], [84, 42]].map(([x, y], i) => <path key={i} className="wing" d={`M${x} ${y} q9 -9 17 0 q8 -9 17 0`} />)}
          </g>
        </g>
      ),
      back: (
        <g>
          {/* Tiled roof. */}
          <path d="M-80 86 L-20 52 H1620 L1680 86Z" fill={mix('#4a2233', '#a8492f', light)} />
          <g stroke={mix('#321726', '#7a3222', light)} strokeWidth="3" fill="none">
            <path d="M-40 69 H1640" />
            {range(52).map((i) => <path key={i} d={`M${i * 32 - 20} 52 L${VPx(i * 32 - 20)} 86`} />)}
          </g>
          <path d="M-20 52 H1620" stroke={mix('#6b3a48', '#d0714a', light)} strokeWidth="9" />
          <path d="M-80 86 H1680 V102 H-80Z" fill={WOOD_DARK} />
          {range(58).map((i) => <path key={i} d={`M${i * 30 - 70} 102 h18 l-9 15Z`} fill={WOOD} />)}

          {/* Upper storey. */}
          <path d="M-80 102 H1680 V300 H-80Z" fill={plasterDim} />
          <path d="M-80 102 H1680 v40 H-80Z" fill="#140d1c" opacity="0.28" />
          {[130, 360, 590, 920, 1150, 1380].map((x, i) => <Window key={x} x={x} y={152} light={light} lit={i === 1} />)}
          {PILLARS.map((x) => <path key={x} d={`M${x - 9} 102 h18 v198 h-18Z M${x - 30} 102 h60 q-20 6 -21 26 h-18 q-1 -20 -21 -26Z`} fill={WOOD} />)}
          {/* Gallery railing. */}
          <path d="M-80 250 H1680 V262 H-80Z" fill={WOOD_LIT} />
          {range(84).map((i) => <path key={i} d={`M${i * 21 - 70} 262 q8 10 0 17 q-7 7 0 21 h6 q7 -14 0 -21 q-8 -7 0 -17Z`} fill={WOOD} />)}
          <path d="M-80 298 H1680 V330 H-80Z" fill={WOOD_DARK} />
          <path d="M-80 298 H1680 v7 H-80Z" fill={WOOD_LIT} />

          {/* Ground floor verandah, in shade behind the pillars. */}
          <path d="M-80 330 H1680 V610 H-80Z" fill={plaster} />
          <path d="M-80 330 H1680 V400 H-80Z" fill="#140d1c" opacity="0.3" />
          <path d="M-80 552 H1680 V610 H-80Z" fill={mix('#35283c', '#8d6552', light)} />
          {[330, 560, 980].map((x) => (
            <g key={x}>
              <path d={`M${x} 560 V420 Q${x + 4} 392 ${x + 42} 384 Q${x + 80} 392 ${x + 84} 420 V560Z`} fill={WOOD_DARK} />
              <path d={`M${x + 8} 560 V424 Q${x + 12} 402 ${x + 42} 395 Q${x + 72} 402 ${x + 76} 424 V560Z`} fill={WOOD} />
              <path d={`M${x + 42} 396 V560 M${x + 16} 440 h20 v40 h-20Z M${x + 50} 440 h20 v40 h-20Z M${x + 16} 496 h20 v44 h-20Z M${x + 50} 496 h20 v44 h-20Z`} stroke={WOOD_DARK} strokeWidth="3" fill="none" />
              <circle cx={x + 34} cy="486" r="4" fill={BRASS} />
              <circle cx={x + 50} cy="486" r="4" fill={BRASS} />
            </g>
          ))}

          {/* Kitchen door: stove light inside. */}
          <path d="M70 562 V372 Q76 336 145 328 Q214 336 220 372 V562Z" fill={WOOD_DARK} />
          <path d="M82 556 V376 Q90 348 145 342 Q200 348 208 376 V556Z" fill={mix('#c8782c', '#d99a5a', light)} />
          <path d="M82 376 Q90 348 145 342 Q200 348 208 376 V430 H82Z" fill="#40200f" opacity="0.45" />
          <path d="M96 470 H194 V480 H96Z M110 480 V552 H118 V480 M176 480 V552 H184 V480" fill="#5a2c16" />
          <g fill={BRASS}><ellipse cx="124" cy="462" rx="17" ry="12" /><path d="M148 470 q-4 -32 18 -32 q22 0 18 32Z" /></g>
          <Flame x={138} y={520} s={0.9} light={light} />
          <path d="M82 376 Q90 348 118 345 V556 H82Z" fill={WOOD} />
          <path d="M64 556 H226 V568 H64Z" fill="#8d8290" />

          {/* The stair to the study. */}
          <path d="M1262 600 V372 Q1268 334 1332 328 Q1396 334 1402 372 V600Z" fill={WOOD_DARK} />
          <path d="M1274 596 V376 Q1282 346 1332 342 Q1382 346 1390 376 V596Z" fill={inside} />
          {range(9).map((i) => (
            <g key={i}>
              <path d={`M${1276 + i * 8} ${590 - i * 24} H1388 v24 H${1276 + i * 8}Z`} fill={mix('#3b2633', '#8a5a3c', light * (1 - i / 14))} />
              <path d={`M${1276 + i * 8} ${590 - i * 24} H1388`} stroke={mix('#7a5a62', '#d8a06a', light)} strokeWidth="4" />
            </g>
          ))}
          <path d="M1278 530 L1370 344" stroke={WOOD_LIT} strokeWidth="8" strokeLinecap="round" />
          <path d="M1284 520 V580 M1312 464 V526 M1340 408 V470" stroke={WOOD_LIT} strokeWidth="6" />

          {/* The way through to the washing area. */}
          <path d="M1430 600 V372 Q1436 334 1496 328 Q1556 334 1562 372 V600Z" fill={WOOD_DARK} />
          <path d="M1442 596 V376 Q1450 346 1496 342 Q1542 346 1550 376 V596Z" fill={mix('#3a3a66', '#e8c794', light)} />
          <path d="M1442 520 H1550 V596 H1442Z" fill={mix('#2b2a48', '#a58a70', light)} />
          <path d="M1442 420 Q1496 446 1550 416" stroke="#6b5a48" strokeWidth="3" fill="none" />
          <g className="sway"><path d="M1452 426 h34 l-4 78 q-13 8 -26 0Z" fill="#e2ac2c" /><path d="M1496 432 h30 l4 64 q-18 8 -34 0Z" fill="#f0cd63" /></g>

          <Toran from={74} to={216} y={334} sag={16} size={6} />
          <Toran from={1266} to={1398} y={334} sag={14} size={6} />
          <Toran from={1434} to={1558} y={334} sag={14} size={6} />

          {/* Carved pillars with brackets and stone bases. */}
          {PILLARS.map((x) => (
            <g key={x}>
              <path d={`M${x - 58} 330 q46 2 45 50 h26 q-1 -48 45 -50Z`} fill={WOOD} />
              <path d={`M${x - 46} 336 q28 4 31 30 M${x + 46} 336 q-28 4 -31 30`} stroke={WOOD_LIT} strokeWidth="3" fill="none" />
              <path d={`M${x - 13} 376 h26 v196 h-26Z`} fill={WOOD} />
              <path d={`M${x < 800 ? x + 4 : x - 13} 376 h9 v196 h-9Z`} fill={mix('#7a4c3c', '#c4834a', light)} />
              <path d={`M${x - 20} 376 h40 v13 h-40Z M${x - 17} 398 h34 v7 h-34Z M${x - 18} 552 h36 v11 h-36Z`} fill={WOOD_LIT} />
              <path d={`M${x - 20} 570 h40 l7 30 h-54Z`} fill={mix('#605a72', '#a89a8c', light)} />
              <path d={`M${x - 27} 600 h54 v10 h-54Z`} fill={mix('#443f58', '#847667', light)} />
            </g>
          ))}
          {PILLARS.slice(0, -1).map((x, i) => <Toran key={x} from={x + 14} to={PILLARS[i + 1]! - 14} y={333} sag={i === 0 || i > 5 ? 8 : 22} size={5.5} leaves={false} />)}
        </g>
      ),
      mid: (
        <g>
          <Floor id={id} y={608} far={mix('#4d4262', '#c2a080', light)} near={mix('#2c253c', '#7f6354', light)} line={mix('#1d1830', '#5a4238', light)} cols={11} rows={5} />
          <SunPatch light={light} d="M940 610 L1330 610 L1180 900 L560 900Z" o={0.24} />

          {/* Mandap. */}
          <g>
            <Shadow x={800} y={712} rx={200} ry={30} o={0.25} />
            <path d="M712 660 V300 M888 660 V300" stroke="#8a6a35" strokeWidth="11" strokeLinecap="round" />
            <path d="M712 302 H888 M662 262 L712 302 M938 262 L888 302" stroke="#8a6a35" strokeWidth="9" strokeLinecap="round" fill="none" />
            <path d="M662 262 H938" stroke="#b98d45" strokeWidth="12" strokeLinecap="round" />
            <g className="sway">
              <path d="M660 262 Q730 296 800 262 L795 282 Q744 322 694 300 Q684 380 700 430 Q668 470 676 540 Q656 480 652 420 Q668 340 660 262Z" fill={mix('#8e3428', '#e0621f', light)} />
              <path d="M668 282 Q676 380 664 470 M686 298 Q672 370 690 424" stroke="#a8401c" strokeWidth="4" fill="none" opacity="0.7" />
              <path d="M660 262 Q730 310 800 262 Q736 336 660 282Z" fill="#e3a72f" />
              <path d="M668 418 h34 v12 h-36Z" fill="#f2bb2c" />
            </g>
            <Toran from={800} to={938} y={266} sag={22} size={7} />
            <Toran from={712} to={888} y={308} sag={30} size={6} />
            <path d="M662 705 V250 M938 705 V250" stroke="#b98d45" strokeWidth="15" strokeLinecap="round" />
            <path d="M666 705 V252 M942 705 V252" stroke="#d9b05e" strokeWidth="4" />
            {[330, 420, 510, 600].map((y) => <path key={y} d={`M654 ${y} h16 M930 ${y} h16`} stroke="#6e5127" strokeWidth="4" />)}
            <Strand x={938} y={272} len={190} size={7} />
            {/* A string of pegs with last night's prints, and a note on the far pole. */}
            <path d="M718 420 Q800 440 884 418" stroke="#efe4c8" strokeWidth="2.5" fill="none" />
            {[728, 758, 822, 852].map((x, i) => (
              <g key={x}>
                <path d={`M${x} 429 h22 v28 h-22Z`} fill="#fbf8f0" /><path d={`M${x + 3} 432 h16 v16 h-16Z`} fill={i % 2 ? '#7a3040' : '#c9952e'} />
                <path d={`M${x + 11} 422 v11`} stroke={WOOD_LIT} strokeWidth="4" />
              </g>
            ))}
            <path d="M800 424 v11" stroke={WOOD_LIT} strokeWidth="4" />
            <g className="sway"><path d="M898 486 q14 -6 32 2 v36 q-16 -8 -34 -2Z" fill="#f1e7cf" /><path d="M902 496 q10 -3 22 2 M902 504 q10 -3 22 2 M901 512 q8 -3 14 1" stroke="#4c4456" strokeWidth="2" fill="none" /></g>
            {/* A ladder left against it. */}
            <g stroke="#7d5a2c" strokeLinecap="round" fill="none">
              <path d="M1022 672 L946 318 M1070 664 L982 316" strokeWidth="9" />
              <path d="M1008 610 L1056 606 M994 544 L1038 540 M980 478 L1020 475 M966 414 L1003 411" strokeWidth="7" />
            </g>
          </g>

          {/* Tulsi vrindavan. */}
          <Shadow x={235} y={796} rx={84} />
          <Box x={176} y={764} w={118} h={30} front={mix('#7a6068', '#c59a74', light)} top={mix('#9a808a', '#e6c096', light)} side={mix('#54404e', '#96704f', light)} />
          <Box x={190} y={680} w={90} h={84} front={mix('#8a6468', '#d8a170', light)} top={mix('#a88088', '#ecc28c', light)} side={mix('#5c424c', '#a57450', light)} />
          <path d="M214 752 V712 q21 -26 42 0 V752Z" fill={mix('#2c1c24', '#6b3f2c', light)} />
          <path d="M222 746 h26 l-6 -8 h-14Z" fill="#8c5a30" />
          <path d="M182 680 h106 l-6 -16 h-94Z M194 664 h82 v-12 h-82Z" fill={mix('#9a737a', '#e8b880', light)} />
          <path d="M200 692 h70 M200 700 h70" stroke="#b4541a" strokeWidth="3" />
          <path d="M235 652 V610 M235 640 L214 612 M235 634 L258 606" stroke="#5a6a30" strokeWidth="4" fill="none" />
          <g className="sway">
            {[[212, 610, 24, 15], [258, 606, 24, 16], [235, 592, 22, 17], [200, 634, 18, 12], [270, 632, 18, 12], [235, 624, 26, 14]].map(([cx, cy, rx, ry], i) => (
              <ellipse key={i} cx={cx} cy={cy} rx={rx} ry={ry} fill={i % 2 ? '#5c8f46' : '#47753a'} />
            ))}
            <path d="M206 604 q8 -6 14 2 M250 598 q8 -4 14 4 M228 584 q8 -6 14 2" stroke="#93bf6c" strokeWidth="2.5" fill="none" />
          </g>

          {/* Rangoli lotus. */}
          <g transform="translate(800 812) scale(1 0.34)">
            <circle r="132" fill={mix('#4a3a62', '#d2b090', light)} opacity="0.5" />
            {range(12).map((i) => <path key={i} transform={`rotate(${i * 30})`} d="M0 -46 Q30 -86 0 -128 Q-30 -86 0 -46Z" fill={i % 2 ? '#d94f7a' : '#f0862a'} stroke="#f4ead6" strokeWidth="4" />)}
            {range(8).map((i) => <path key={i} transform={`rotate(${i * 45})`} d="M0 -10 Q24 -40 0 -70 Q-24 -40 0 -10Z" fill="#f2bb2c" stroke="#f4ead6" strokeWidth="4" />)}
            <circle r="24" fill="#3f8a6a" stroke="#f4ead6" strokeWidth="5" />
            {range(24).map((i) => <circle key={i} transform={`rotate(${i * 15 + 7})`} cy="-142" r="5" fill="#f4ead6" />)}
          </g>
          <path d="M850 800 q40 4 66 22 q-34 4 -66 -22Z" fill="#c9a98a" opacity="0.55" />

          {/* Chairs. */}
          <Shadow x={1400} y={782} rx={100} />
          {range(4).map((i) => <Chair key={i} x={1428} y={778 - i * 17} s={1.04} />)}
          {range(2).map((i) => <Chair key={i} x={1468} y={752 - i * 17} s={0.9} />)}
          <g transform="translate(1366 800) rotate(-96)"><Chair x={0} y={30} s={1.06} /></g>

          {/* Loose marigolds and a basket of them by the mandap. */}
          <Shadow x={560} y={690} rx={44} />
          <path d="M522 652 h76 l-10 38 h-56Z" fill="#8a6532" />
          <path d="M526 664 h68 M530 676 h60" stroke="#5f431f" strokeWidth="3" />
          {range(16).map((i) => <circle key={i} cx={530 + (i * 23) % 62} cy={650 - (i * 7) % 16} r="9" fill={i % 3 ? '#e2711f' : '#f2bb2c'} stroke="#b4541a" />)}
          {[[610, 702], [628, 690], [498, 700], [1040, 720], [1062, 731]].map(([cx, cy], i) => <ellipse key={i} cx={cx} cy={cy} rx="8" ry="5" fill={i % 2 ? '#f2bb2c' : '#e2711f'} />)}
        </g>
      ),
      front: (
        <g>
          {/* The pillar beside you, and the toran overhead. */}
          <g fill={mix('#120d1e', '#3a2118', light)}>
            <path d="M-80 -60 H44 L30 120 Q70 140 34 170 L30 760 Q52 780 56 800 L60 960 H-80Z" />
            <path d="M1680 -60 H1564 L1578 120 Q1540 140 1574 170 L1578 760 Q1556 780 1552 800 L1548 960 H1680Z" />
            <path d="M20 -60 H1580 V-4 H20Z" />
          </g>
          <Toran from={20} to={420} y={-10} sag={20} size={8} />
          <Toran from={420} to={800} y={-10} sag={16} size={8} />
          <Toran from={800} to={1180} y={-10} sag={16} size={8} />
          <Toran from={1180} to={1580} y={-10} sag={20} size={8} />
          <Strand x={420} y={-6} len={56} size={8} />
          <Strand x={1180} y={-6} len={56} size={8} />
        </g>
      ),
    };
  },
};

/** Roof tile ridges lean in towards the middle as they come down. */
function VPx(x: number): number {
  return x + (x - VP.x) * 0.07;
}
