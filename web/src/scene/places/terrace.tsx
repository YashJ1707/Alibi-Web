// The terrace, open to the old city.
import type { Place } from '../art.ts';
import { Box, Floor, Shadow, SkyFill, Strand, Toran, WOOD, WOOD_DARK, WOOD_LIT, range } from '../bits.tsx';
import { mix } from '../light.ts';

function Plant({ x, y, s, pot, leaf, flowers }: { x: number; y: number; s: number; pot: string; leaf: string; flowers?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g className="sway">
        <path d="M0 -50 V-104 M0 -64 L-26 -100 M0 -72 L28 -108" stroke="#4a5a2a" strokeWidth="5" fill="none" />
        {[[-30, -104, -30], [-12, -122, -8], [14, -126, 18], [32, -108, 40], [-22, -82, -60], [24, -86, 60], [0, -104, 0]].map(([cx, cy, turn], i) => (
          <ellipse key={i} cx={cx} cy={cy} rx="13" ry="23" transform={`rotate(${turn} ${cx} ${cy})`} fill={leaf} opacity={i % 2 ? 1 : 0.85} />
        ))}
        {flowers && [[-26, -112], [8, -132], [30, -96], [-6, -92]].map(([cx, cy]) => <circle key={cx} cx={cx} cy={cy} r="7" fill="#f6f1e0" />)}
      </g>
      <path d="M-34 -52 H34 L24 0 H-24Z" fill={pot} />
      <path d="M-40 -60 H40 V-48 H-40Z" fill={pot} />
      <path d="M-40 -48 H40" stroke="#000" strokeOpacity="0.25" strokeWidth="4" />
    </g>
  );
}

export const terrace: Place = {
  props: {
    tank: { x: 90, y: 192, w: 270, h: 476 },
    parapet: { x: 420, y: 452, w: 240, h: 150 },
    cot: { x: 378, y: 668, w: 296, h: 165 },
    plants: { x: 1150, y: 616, w: 230, h: 210 },
  },
  exits: { study: { x: 1394, y: 340, w: 160, h: 300 } },
  paint(light, id) {
    const parapet = mix('#5a4c6a', '#d8ae8a', light);
    const house = mix('#362c4e', '#b88a68', light);
    const roof = mix('#47223a', '#a0452f', light);
    const hill = mix('#2b2c5a', '#8e9ab0', light);
    const city = mix('#232148', '#a98a90', light);
    const tank = mix('#181a2c', '#2b2e38', light);
    const brick = mix('#4a2a40', '#a85c40', light);
    return {
      far: (
        <g>
          <SkyFill id={id} light={light} height={520} />
          <g fill="#dfe6ff" opacity={0.4 * (1 - light * 2)}>
            {range(60).map((i) => <circle key={i} cx={(i * 263) % 1600} cy={(i * 71) % 230 + 6} r={i % 7 === 0 ? 2.2 : 1.1} />)}
          </g>
          <circle cx="1210" cy={360 - light * 230} r="120" fill="#ffd9a0" opacity={0.18 + light * 0.2} />
          <circle cx="1210" cy={360 - light * 230} r="44" fill={mix('#ffb27a', '#fff2c8', light)} />
          <g fill={mix('#6a5a8a', '#fff4e4', light)} opacity="0.5">
            <path d="M180 120 q40 -34 90 -12 q50 -26 96 6 q44 0 56 26 H170Z M820 76 q30 -28 70 -8 q44 -18 74 14 H806Z" />
          </g>
          {/* Parvati hill and the old city. */}
          <path d="M-80 420 Q120 330 300 240 L340 238 Q520 320 760 392 Q980 340 1180 380 Q1380 330 1680 394 V520 H-80Z" fill={hill} />
          <path d="M298 242 v-26 h10 l8 -18 v-16 l6 -22 l6 22 v16 l8 18 h8 v26Z" fill={hill} />
          {range(24).map((i) => {
            const x = i * 74 - 80;
            const h = 50 + ((i * 37) % 60);
            return (
              <g key={i}>
                <path d={`M${x} 520 v-${h} h66 v${h}Z`} fill={city} />
                {i % 3 === 0 && <path d={`M${x - 4} ${520 - h} l37 -24 l37 24Z`} fill={roof} />}
                {i % 4 === 1 && <path d={`M${x + 14} ${534 - h} h12 v16 h-12Z M${x + 40} ${534 - h} h12 v16 h-12Z`} fill="#ffcf7a" opacity={0.9 - light * 0.75} />}
              </g>
            );
          })}
          <g className="bird" fill="none" stroke={mix('#12102a', '#3a2f38', light)} strokeWidth="3.5" strokeLinecap="round">
            {[[0, 150], [56, 126], [108, 162], [150, 138]].map(([x, y]) => <path key={x} className="wing" d={`M${x} ${y} q10 -10 19 0 q9 -10 19 0`} />)}
          </g>
        </g>
      ),
      back: (
        <g>
          {/* The wing across the courtyard. */}
          <path d="M430 404 L466 364 H1010 L1046 404Z" fill={roof} />
          <path d={range(20).map((i) => `M${480 + i * 27} 364 L${452 + i * 30} 404`).join(' ')} stroke="#000" strokeOpacity="0.25" strokeWidth="3" />
          <path d="M448 402 H1030 V560 H448Z" fill={house} />
          {[480, 660, 750, 840, 930].map((x) => <path key={x} d={`M${x} 494 V440 q28 -30 56 0 V494Z`} fill={mix('#161430', '#5a4048', light)} stroke={WOOD_DARK} strokeWidth="6" />)}
          <circle cx="598" cy="456" r="70" fill="#ffc05a" opacity={0.2 - light * 0.16} />
          <path d="M556 494 V436 q42 -40 84 0 V494Z" fill={mix('#f4b856', '#8a6a5c', light)} stroke={WOOD_DARK} strokeWidth="8" />
          <path d="M598 418 V494 M556 456 H640" stroke={WOOD_DARK} strokeWidth="5" />
          <path d="M448 504 H1030 v10 H448Z" fill={WOOD} />

          {/* The parapet. */}
          <path d="M-80 510 H1680 V622 H-80Z" fill={parapet} />
          <path d="M-80 496 H1680 V520 H-80Z" fill={mix('#76688a', '#efcfa8', light)} />
          <path d="M-80 520 H1680 v10 H-80Z" fill="#140d1c" opacity="0.25" />
          {range(30).map((i) => <path key={i} d={`M${i * 60 - 60} 586 v-28 q14 -20 28 0 v28Z`} fill={mix('#211a38', '#6a4a44', light)} />)}
          <path d="M-80 598 H1680 V624 H-80Z" fill={mix('#443854', '#a87e64', light)} />

          {/* The stair head, with the door down to the study. */}
          <path d="M1384 640 V292 H1680 V640Z" fill={mix('#4c4060', '#caa07c', light)} />
          <path d="M1366 300 L1400 252 H1680 V300Z" fill={roof} />
          <path d="M1366 298 H1680 v14 H1366Z" fill={WOOD_DARK} />
          <path d="M1410 640 V372 Q1416 344 1474 340 Q1532 344 1538 372 V640Z" fill={WOOD_DARK} />
          <path d="M1424 636 V376 Q1430 358 1474 354 Q1518 358 1524 376 V636Z" fill={mix('#120e24', '#40282c', light)} />
          <path d="M1424 376 L1460 396 V612 L1424 636Z" fill={WOOD} />
          {range(4).map((i) => <path key={i} d={`M${1462} ${620 - i * 30} h${62 - i * 8}`} stroke={mix('#6a5878', '#c48c60', light)} strokeWidth="6" />)}
          <Toran from={1412} to={1536} y={352} sag={20} size={6} />
        </g>
      ),
      mid: (
        <g>
          <Floor id={id} y={622} far={mix('#4a3c5a', '#c08a6a', light)} near={mix('#2a2238', '#80523e', light)} line={mix('#1a1428', '#553024', light)} cols={12} rows={5} />

          {/* Water tank. */}
          <Shadow x={228} y={668} rx={150} />
          <path d="M108 660 V470 h46 v190Z M302 660 V470 h46 v190Z" fill={brick} />
          <path d="M170 648 V470 h34 v178Z M262 648 V470 h24 v178Z" fill={mix('#341c30', '#7c4230', light)} />
          <path d={range(7).map((i) => `M108 ${494 + i * 25} h46 M302 ${494 + i * 25} h46`).join(' ')} stroke={mix('#2c1828', '#e0b090', light)} strokeWidth="3" />
          <Box x={96} y={446} w={264} h={28} d={0.07} front={mix('#4c3e5c', '#b08872', light)} top={mix('#6a5a7a', '#d8b294', light)} side={mix('#342a44', '#80604e', light)} />
          <path d="M112 248 V436 Q228 466 344 436 V248Z" fill={tank} />
          <ellipse cx="228" cy="248" rx="116" ry="28" fill={mix('#2a2e48', '#444854', light)} />
          <ellipse cx="228" cy="236" rx="44" ry="12" fill={tank} />
          <ellipse cx="228" cy="228" rx="44" ry="11" fill={mix('#343854', '#565a66', light)} />
          <path d="M112 302 q116 30 232 0 M112 356 q116 30 232 0 M112 410 q116 30 232 0" stroke="#000" strokeOpacity="0.45" strokeWidth="7" fill="none" />
          <path d="M134 266 V430" stroke="#fff" strokeOpacity={0.1 + light * 0.2} strokeWidth="12" strokeLinecap="round" />
          <path d="M344 420 h22 V640" stroke={mix('#5a5a74', '#a8a4a0', light)} strokeWidth="10" fill="none" />

          {/* Poles with a string of marigolds. */}
          <path d="M392 624 V200 M1100 624 V200" stroke={WOOD_DARK} strokeWidth="11" />
          <Toran from={392} to={1100} y={206} sag={40} size={7} />

          {/* String cot. */}
          <Shadow x={524} y={820} rx={160} />
          <path d="M396 784 v44 M640 784 v44 M424 718 v40 M612 718 v40" stroke={WOOD} strokeWidth="14" strokeLinecap="round" />
          <path d="M424 722 H612 L652 786 H384Z" fill={mix('#5a4c5c', '#cfb088', light)} />
          <path d={`${range(10).map((i) => `M${434 + i * 19} 722 L${398 + i * 27} 786`).join(' ')} ${range(5).map((i) => `M${416 - i * 7} ${735 + i * 11} H${620 + i * 7}`).join(' ')}`} stroke={mix('#392c40', '#8c6c46', light)} strokeWidth="3" fill="none" />
          <path d="M424 722 H612 L652 786 H384Z" fill="none" stroke={WOOD_LIT} strokeWidth="11" strokeLinejoin="round" />
          <path d="M438 730 h70 l10 30 h-92Z" fill={mix('#4a2c4c', '#a8404a', light)} />
          <path d="M434 743 h80 M430 752 h86" stroke={mix('#86648a', '#f0c060', light)} strokeWidth="4" />
          <g fill="#dbeaff" opacity={0.6 - light * 0.4}>{range(8).map((i) => <circle key={i} cx={440 + ((i * 47) % 180)} cy={728 + ((i * 29) % 44)} r="2.5" />)}</g>

          {/* Plants in clay pots. */}
          <Shadow x={1262} y={808} rx={130} />
          <Plant x={1214} y={790} s={1.25} pot={mix('#6a3444', '#b4603c', light)} leaf={mix('#27483e', '#4f8a3e', light)} />
          <Plant x={1322} y={810} s={1.02} pot={mix('#58303c', '#9c5034', light)} leaf={mix('#2c503e', '#5f9a48', light)} flowers />
        </g>
      ),
      front: (
        <g>
          <path d="M-80 960 V832 H330 L300 866 H96 L70 960Z" fill={mix('#120f22', '#4a2c24', light)} />
          <g className="sway" fill={mix('#17142a', '#35502e', light)}>
            <path d="M-100 -60 H250 Q220 30 150 26 Q160 100 76 96 Q80 180 -100 170Z" />
          </g>
          <Strand x={70} y={50} len={110} size={9} />
          <path d="M-80 20 Q800 110 1680 0" stroke={mix('#0c0a18', '#3a2a28', light)} strokeWidth="4" fill="none" />
          <path d="M1570 960 V760 Q1600 720 1680 730 V960Z" fill={mix('#120f22', '#4a2c24', light)} />
        </g>
      ),
    };
  },
};
