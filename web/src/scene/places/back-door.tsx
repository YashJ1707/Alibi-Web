// The back passage: the plank door to the lane, an old bicycle and the meter board.
import type { Place } from '../art.ts';
import { BRASS, Box, Flame, Floor, Room, Shadow, Strand, SunPatch, Toran, WOOD, WOOD_DARK, WOOD_LIT, range } from '../bits.tsx';
import { mix } from '../light.ts';
import { Bricks } from './outdoors.tsx';

function Wheel({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} fill="none">
      <path d="M-70 -6 A70 70 0 1 1 70 -6 Q62 58 34 62 H-34 Q-62 58 -70 -6Z" stroke="#1c1822" strokeWidth="12" strokeLinejoin="round" />
      <path d={range(8).map((i) => `M0 0 L${(Math.cos((i * Math.PI) / 4) * 58).toFixed(1)} ${(Math.sin((i * Math.PI) / 4) * 52).toFixed(1)}`).join(' ')} stroke="#8a8694" strokeWidth="2.5" />
      <circle r="58" stroke="#8a8694" strokeWidth="4" />
      <circle r="9" fill="#55505e" />
    </g>
  );
}

export const backDoor: Place = {
  props: {
    'lane-door': { x: 668, y: 190, w: 270, h: 446 },
    bicycle: { x: 190, y: 540, w: 390, h: 240 },
    meter: { x: 1088, y: 246, w: 190, h: 250, lift: 40 },
  },
  exits: { laundry: { x: 1366, y: 262, w: 156, h: 380 } },
  paint(light, id) {
    const wall = mix('#453a5c', '#cda47e', light);
    const plank = mix('#43283a', '#8a5030', light);
    const day = mix('#6a76b8', '#ffe6ae', light);
    return {
      back: (
        <Room id={id} left={130} right={1470} top={84} bottom={620} wall={wall} wallLow={mix('#352c48', '#a27c60', light)}
          side={mix('#2c2540', '#8c684f', light)} ceiling={mix('#1c172a', '#4a3224', light)}>
          <path d="M130 500 H1470 V620 H130Z" fill={mix('#2f2842', '#8a6450', light)} />
          <Bricks x={170} y={420} cols={5} rows={5} fill={mix('#5c2e48', '#a4563a', light)} />
          <Bricks x={960} y={130} cols={3} rows={3} fill={mix('#5c2e48', '#a4563a', light)} />
          <path d="M520 130 q30 60 -4 110 q-16 34 8 70 M1330 150 q-20 40 6 90" stroke="#140d1c" strokeOpacity="0.3" strokeWidth="3" fill="none" />

          {/* The door to the lane under a stone frame and a small grille. */}
          <path d="M664 636 V180 H942 V636Z" fill={mix('#5a5270', '#b5a291', light)} />
          <path d="M688 626 V206 H918 V626Z" fill={WOOD_DARK} />
          <path d="M700 620 V292 H906 V620Z" fill={plank} />
          <path d={range(4).map((i) => `M${741 + i * 41} 292 V620`).join(' ')} stroke={WOOD_DARK} strokeWidth="5" />
          <path d="M700 326 H906 v24 H700Z M700 552 H906 v24 H700Z" fill={WOOD} />
          {range(6).map((i) => <circle key={i} cx={720 + i * 33} cy="338" r="5" fill="#8a8694" />)}
          {range(6).map((i) => <circle key={i} cx={720 + i * 33} cy="564" r="5" fill="#8a8694" />)}
          <path d="M800 438 h100 v20 h-100Z" fill="#6c6878" />
          <path d="M808 432 h14 v32 h-14Z M852 432 h14 v32 h-14Z M890 430 h14 v36 h-14Z" fill="#8f8b9c" />
          <path d="M836 448 v26" stroke="#8f8b9c" strokeWidth="9" strokeLinecap="round" />
          <path d="M700 220 H906 V280 H700Z" fill={day} />
          <path d={range(7).map((i) => `M${726 + i * 26} 220 V280`).join(' ')} stroke={WOOD_DARK} strokeWidth="7" />
          <path d="M700 620 h206 v6 h-206Z" fill={day} opacity="0.8" />
          <path d="M650 624 H956 v18 H650Z" fill={mix('#6e688a', '#cabcaa', light)} />
          <Toran from={668} to={938} y={188} sag={24} size={7} />

          {/* Meter board. */}
          <path d="M1102 262 H1264 V478 H1102Z" fill={WOOD} />
          <path d="M1124 282 H1242 V384 H1124Z" fill={mix('#4a4862', '#b8b6b0', light)} />
          <path d="M1140 298 H1226 V340 H1140Z" fill="#101018" />
          <text x="1183" y="328" textAnchor="middle" fontSize="24" fontFamily="monospace" fill="#d8e0d0">04721</text>
          <circle cx="1146" cy="364" r="6" fill="#e8483c" />
          <path d="M1168 360 h60 v8 h-60Z" fill="#2a2830" />
          <path d="M1124 404 h48 v54 h-48Z M1192 404 h50 v54 h-50Z" fill="#d8d0c0" />
          <path d="M1140 414 v16 M1156 414 v16 M1208 420 h18" stroke="#4a4450" strokeWidth="5" />
          <path d="M1148 458 q-20 70 40 80 q60 0 62 -70 q40 -200 -30 -360 M1218 458 q10 40 -20 60 M1160 282 q-60 -90 -160 -130" stroke="#1c1822" strokeWidth="6" fill="none" />
          <path d="M1140 450 l30 -16 M1196 500 l26 18" stroke="#d8c26a" strokeWidth="12" />
          <path d="M130 120 Q420 210 640 130 Q830 196 1000 152 Q1220 220 1470 116" stroke="#1c1822" strokeWidth="3" fill="none" />
          {range(17).map((i) => {
            const x = 170 + i * 79;
            const y = x < 640 ? 122 + Math.sin(((x - 130) / 510) * Math.PI) * 40 : x < 1000 ? 135 + Math.sin(((x - 640) / 360) * Math.PI) * 30 : 138 + Math.sin(((x - 1000) / 470) * Math.PI) * 36;
            const colour = ['#ff6a5a', '#ffd45a', '#6ad8a0', '#6ab0ff'][i % 4]!;
            return (
              <g key={i}>
                <circle cx={x} cy={y + 12} r="16" fill={colour} opacity={0.28 - light * 0.18} />
                <circle cx={x} cy={y + 12} r="7" fill={colour} />
              </g>
            );
          })}

          {/* A lamp in its niche. */}
          <path d="M446 344 V286 Q480 248 514 286 V344Z" fill={mix('#241a30', '#7a5240', light)} />
          <path d="M438 344 h84 v12 h-84Z" fill={mix('#6e688a', '#cabcaa', light)} />
          <path d="M466 340 h28 l-6 -10 h-16Z" fill={BRASS} />
          <Flame x={480} y={332} light={light} />

          {/* The way back to the washing area. */}
          <path d="M1370 652 V302 Q1376 266 1444 262 Q1512 266 1518 302 V676Z" fill={WOOD_DARK} />
          <path d="M1384 646 V306 Q1390 282 1444 278 Q1498 282 1504 306 V668Z" fill={mix('#2b2a52', '#f4d9a2', light)} />
          <path d="M1384 508 H1504 V668 L1384 646Z" fill={mix('#242040', '#b89878', light)} />
          <path d="M1384 360 Q1444 392 1504 354" stroke={mix('#7a6a70', '#6b5138', light)} strokeWidth="3" fill="none" />
          <g className="sway"><path d="M1400 370 h38 l-4 86 q-15 9 -30 0Z" fill="#e2ac2c" /><path d="M1452 372 h34 l6 70 q-22 9 -46 0Z" fill="#f0cd63" /></g>
          <Strand x={1390} y={298} len={60} size={6} />
          <Strand x={1500} y={298} len={60} size={6} />
        </Room>
      ),
      mid: (
        <g>
          <Floor id={id} y={620} far={mix('#443c58', '#a8907c', light)} near={mix('#241f34', '#665244', light)} line={mix('#18142a', '#3e3028', light)} cols={8} rows={4} />
          {/* Daylight under and through the door. */}
          <SunPatch light={light} d="M704 642 H904 L1040 900 H560Z" o={0.24} />

          {/* Bicycle. */}
          <Shadow x={386} y={758} rx={200} />
          <Wheel x={280} y={692} />
          <Wheel x={490} y={692} />
          <g stroke="#5e6a4a" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <path d="M280 692 L346 610 H452 L490 692 M346 610 L390 696 L452 610 M280 692 H390 M452 610 L442 572" />
          </g>
          <path d="M346 610 L336 584" stroke="#8a8694" strokeWidth="8" />
          <path d="M308 586 q28 -16 60 -2 q-28 16 -60 2Z" fill="#2a1c1c" />
          <path d="M442 572 q30 -14 48 6 M442 572 q-18 -2 -28 8" stroke="#8a8694" strokeWidth="8" fill="none" strokeLinecap="round" />
          <circle cx="390" cy="696" r="20" fill="none" stroke="#8a8694" strokeWidth="6" />
          <path d="M390 696 L412 724 h18" stroke="#8a8694" strokeWidth="7" strokeLinecap="round" />
          <path d="M224 610 h82 v10 h-82Z M238 620 l30 56" stroke="#5e6a4a" strokeWidth="5" fill="#4a5438" />
          <path d="M300 652 q10 -8 16 2 M440 640 q8 -6 14 4" stroke="#a8582c" strokeWidth="6" fill="none" />

          {/* Sacks and a crate of wedding things. */}
          <Shadow x={1180} y={742} rx={140} />
          <Box x={1070} y={668} w={130} h={72} d={0.1} front={WOOD} top={WOOD_LIT} side={WOOD_DARK} />
          <path d="M1070 692 h130 M1070 716 h130 M1102 668 v72 M1166 668 v72" stroke={WOOD_DARK} strokeWidth="4" />
          {range(9).map((i) => <circle key={i} cx={1084 + i * 13} cy={662 - (i % 2) * 8} r="10" fill={i % 3 ? '#e2711f' : '#f2bb2c'} />)}
          <path d="M1212 742 Q1200 660 1240 632 L1228 606 Q1270 626 1310 604 L1302 632 Q1344 668 1328 742Z" fill={mix('#54485e', '#b8985c', light)} />
          <path d="M1236 634 q34 14 66 0" stroke={WOOD_DARK} strokeWidth="6" fill="none" />
        </g>
      ),
      front: (
        <g>
          <path d="M-80 -60 H40 Q78 200 34 420 L-80 480Z" fill={mix('#100c1a', '#3a2418', light)} />
          <path d="M1680 960 V720 Q1590 724 1570 800 Q1520 840 1534 960Z" fill={mix('#100c1a', '#3a2418', light)} />
          <ellipse cx="1600" cy="724" rx="54" ry="14" fill={mix('#1e1a2c', '#6a4428', light)} />
          <path d="M-80 960 V834 Q30 812 80 868 L110 960Z" fill={mix('#100c1a', '#3a2418', light)} />
          <Toran from={-60} to={320} y={-14} sag={34} size={9} />
        </g>
      ),
    };
  },
};
