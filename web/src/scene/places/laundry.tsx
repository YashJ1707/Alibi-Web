// The washing area: an open yard with the line strung across it, the tap and the basket.
import type { Place } from '../art.ts';
import { BRASS, BRASS_LIT, Box, Floor, Shadow, SkyFill, Strand, SunPatch, Toran, WOOD, WOOD_DARK, WOOD_LIT, range } from '../bits.tsx';
import { mix } from '../light.ts';
import { Bricks } from './outdoors.tsx';

const ROPE = (x: number) => { const t = (x - 340) / 760; return 250 + 4 * t * (1 - t) * 42; };

function Cloth({ x, w, h, fill, fold }: { x: number; w: number; h: number; fill: string; fold: string }) {
  const y = ROPE(x + w / 2) - 4;
  return (
    <g className="sway" style={{ animationDelay: `-${(x % 37) / 9}s` }}>
      <path d={`M${x} ${y} H${x + w} L${x + w + 6} ${y + h} q${-w / 4} 16 ${-w / 2} 2 q${-w / 4} -14 ${-w / 2 - 12} 4Z`} fill={fill} />
      <path d={`M${x + w * 0.3} ${y + 6} q-6 ${h / 2} -2 ${h - 8} M${x + w * 0.68} ${y + 8} q8 ${h / 2} 2 ${h - 4}`} stroke={fold} strokeWidth="4" fill="none" />
      <path d={`M${x + 8} ${y - 8} v16 M${x + w - 8} ${y - 8} v16`} stroke={WOOD_LIT} strokeWidth="7" strokeLinecap="round" />
    </g>
  );
}

function Kurta({ x, fill, fold }: { x: number; fill: string; fold: string }) {
  const y = ROPE(x + 45) - 4;
  return (
    <g className="sway" style={{ animationDelay: `-${(x % 41) / 8}s` }}>
      <path d={`M${x + 16} ${y} h58 l30 62 l-20 10 l-14 -30 l8 118 q-33 12 -66 0 l8 -118 l-14 30 l-20 -10Z`} fill={fill} />
      <path d={`M${x + 34} ${y} q11 20 22 0 M${x + 45} ${y + 14} v54`} stroke={fold} strokeWidth="4" fill="none" />
      <path d={`M${x + 22} ${y - 8} v16 M${x + 68} ${y - 8} v16`} stroke={WOOD_LIT} strokeWidth="7" strokeLinecap="round" />
    </g>
  );
}

export const laundry: Place = {
  props: {
    clothesline: { x: 372, y: 236, w: 690, h: 236 },
    basket: { x: 500, y: 610, w: 236, h: 196 },
    tap: { x: 1100, y: 470, w: 220, h: 262 },
  },
  exits: {
    courtyard: { x: 82, y: 268, w: 160, h: 362 },
    'back-door': { x: 1372, y: 268, w: 160, h: 362 },
  },
  paint(light, id) {
    const wall = mix('#4a3d60', '#d6b08a', light);
    const stone = mix('#565070', '#a89c90', light);
    const top = mix('#6e688a', '#cabcaa', light);
    const side = mix('#3d3854', '#776c66', light);
    const haldi = mix('#a9801f', '#f0b822', light);
    const pale = mix('#b59a58', '#f7dc7c', light);
    const deep = mix('#8a5a1c', '#dd8f1c', light);
    const fold = mix('#6e5018', '#b7791a', light);
    return {
      far: (
        <g>
          <SkyFill id={id} light={light} height={300} />
          <g fill={mix('#1b1c40', '#8aa08c', light)}>
            <path d="M60 200 q50 -110 130 -60 q60 -70 130 -10 q70 10 60 90 H60Z M1150 200 q30 -90 110 -70 q50 -90 140 -20 q90 0 100 90Z" />
          </g>
          <path d="M520 190 h90 v-60 l40 -26 l40 26 v60 h120 v-40 h70 v60 H520Z" fill={mix('#232250', '#c09a8a', light)} />
          <g className="bird" style={{ animationDelay: '-14s' }} fill="none" stroke={mix('#1c1a30', '#3a2f38', light)} strokeWidth="3" strokeLinecap="round">
            {[[0, 80], [52, 66]].map(([x, y]) => <path key={x} className="wing" d={`M${x} ${y} q9 -9 17 0 q8 -9 17 0`} />)}
          </g>
        </g>
      ),
      back: (
        <g>
          {/* The yard wall with its tiled coping. */}
          <path d="M-80 176 H1680 V620 H-80Z" fill={wall} />
          <path d="M-80 540 H1680 V620 H-80Z" fill={mix('#332c48', '#8c6c58', light)} />
          <path d="M-80 156 H1680 V182 H-80Z" fill={mix('#5a2a38', '#a8492f', light)} />
          {range(46).map((i) => <path key={i} d={`M${i * 38 - 70} 182 q19 20 38 0Z`} fill={mix('#46202e', '#8c3a26', light)} />)}
          <Bricks x={290} y={470} cols={4} rows={4} fill={mix('#63324a', '#a85a3c', light)} />
          <Bricks x={900} y={206} cols={4} rows={3} fill={mix('#63324a', '#a85a3c', light)} />
          <g fill={mix('#2c3a44', '#6a7c44', light)} opacity="0.75">
            <ellipse cx="1150" cy="612" rx="90" ry="22" /><ellipse cx="1230" cy="600" rx="46" ry="30" /><ellipse cx="330" cy="614" rx="70" ry="18" />
          </g>

          {/* Courtyard doorway on the left. */}
          <path d="M86 628 V304 Q92 270 162 266 Q232 270 238 304 V628Z" fill={WOOD_DARK} />
          <path d="M102 620 V308 Q108 286 162 282 Q216 286 222 308 V620Z" fill={mix('#2a2648', '#f2d49c', light)} />
          <path d="M102 500 H222 V620 H102Z" fill={mix('#1f1b36', '#b08b6c', light)} />
          <path d="M140 556 V346 M192 560 V342 M140 360 H192" stroke={mix('#54404c', '#a97e3e', light)} strokeWidth="9" />
          <path d="M140 362 q26 26 52 -2 l-4 16 q-22 22 -44 2Z" fill="#e2711f" />
          <Toran from={96} to={228} y={290} sag={20} size={6} />

          {/* The passage through to the lane side, on the right. */}
          <path d="M1376 628 V304 Q1382 270 1452 266 Q1522 270 1528 304 V628Z" fill={WOOD_DARK} />
          <path d="M1392 620 V308 Q1398 286 1452 282 Q1506 286 1512 308 V620Z" fill={mix('#141228', '#6a5048', light)} />
          <path d="M1426 560 V394 q26 -26 52 0 V560Z" fill={mix('#2c1c24', '#7a4a2c', light)} />
          <path d="M1452 382 V560 M1430 440 h44" stroke={WOOD_DARK} strokeWidth="4" />
          <path d="M1392 620 L1426 560 H1478 L1512 620Z" fill={mix('#2a2440', '#9a8070', light)} />
          <Strand x={1396} y={300} len={70} size={6} />
          <Strand x={1508} y={300} len={70} size={6} />

          {/* The line, tied to two pegs. */}
          <path d="M340 250 Q720 334 1100 250" stroke={mix('#8a7a78', '#6b5138', light)} strokeWidth="4" fill="none" />
          <path d="M340 236 v28 M1100 236 v28" stroke={WOOD} strokeWidth="12" strokeLinecap="round" />
          <Kurta x={390} fill={haldi} fold={fold} />
          <Cloth x={514} w={84} h={170} fill={pale} fold={haldi} />
          <Kurta x={620} fill={deep} fold={fold} />
          <Cloth x={752} w={118} h={116} fill={haldi} fold={fold} />
          <Kurta x={890} fill={pale} fold={haldi} />
          <Cloth x={1012} w={50} h={150} fill={deep} fold={fold} />
        </g>
      ),
      mid: (
        <g>
          <Floor id={id} y={620} far={mix('#48405e', '#b39c86', light)} near={mix('#29243a', '#74604f', light)} line={mix('#1c182c', '#4a3a30', light)} cols={9} rows={4} />
          <SunPatch light={light} d="M520 624 L980 624 L880 900 L280 900Z" o={0.26} />

          {/* Tap. */}
          <path d="M1140 480 h120 v140 h-120Z" fill={mix('#3a3656', '#90847c', light)} />
          <path d="M1200 486 v34 q0 14 -16 14 h-22 v16" stroke={BRASS} strokeWidth="13" fill="none" strokeLinecap="round" />
          <path d="M1184 500 h32 M1200 486 v-6" stroke={BRASS_LIT} strokeWidth="7" strokeLinecap="round" />
          <Shadow x={1210} y={726} rx={130} />
          <Box x={1110} y={690} w={200} h={34} d={0.14} front={stone} top={top} side={side} />
          <path d="M1282 708 q4 -60 -26 -60 h-20 q-30 2 -28 60Z" fill={mix('#62688a', '#aeb6bc', light)} transform="translate(18 -12)" />
          <ellipse cx="1262" cy="636" rx="30" ry="7" fill={mix('#8a90ae', '#d8dee2', light)} />
          <path d="M1234 660 h56" stroke={side} strokeWidth="4" />
          <circle className="drip" cx="1162" cy="556" r="5" fill="#bfe0f4" />
          <ellipse cx="1162" cy="688" rx="30" ry="7" fill={mix('#343a60', '#6f8c9a', light)} />
          <ellipse className="ripple" cx="1162" cy="688" rx="26" ry="6" fill="none" stroke="#dff2ff" strokeWidth="2.5" />
          {/* Washing paddle and soap. */}
          <path d="M1336 720 l34 -104" stroke={WOOD_LIT} strokeWidth="14" strokeLinecap="round" />
          <path d="M1328 744 l12 -38" stroke={WOOD} strokeWidth="26" strokeLinecap="round" />
          <path d="M1116 682 h34 v-12 h-34Z" fill="#d9707a" />

          {/* Basket. */}
          <Shadow x={618} y={798} rx={130} />
          <path d="M514 690 H722 L694 800 Q618 816 542 800Z" fill="#8a6532" />
          <path d="M522 718 Q618 736 714 718 M530 748 Q618 766 706 748 M538 778 Q618 794 698 778" stroke="#5f431f" strokeWidth="6" fill="none" />
          <path d={range(9).map((i) => `M${536 + i * 21} 694 L${552 + i * 17} 804`).join(' ')} stroke="#b08a48" strokeWidth="5" fill="none" />
          <path d="M516 692 q4 -60 54 -44 q22 -42 68 -20 q48 -18 56 26 q34 4 28 38Z" fill={haldi} />
          <path d="M548 682 q30 -40 74 -20 q-10 16 -40 20Z M632 660 q40 -18 60 18 q-30 12 -60 -18Z" fill={pale} />
          <path d="M588 646 q22 16 56 6 M542 668 q26 -6 40 12 M652 648 q-8 22 20 36" stroke={fold} strokeWidth="5" fill="none" />
          <path d="M690 684 q40 4 40 62 q-18 8 -24 -8 q-2 -34 -28 -40Z" fill={deep} />
          <path d="M578 690 q14 -22 38 -16 q18 2 30 16Z" fill={mix('#174a40', '#22805a', light)} />
          <path d="M588 688 q16 -12 44 -4" stroke={mix('#1f6650', '#3aa477', light)} strokeWidth="3" fill="none" />
          <ellipse cx="618" cy="692" rx="106" ry="9" fill="none" stroke="#b08a48" strokeWidth="9" />
          <path d="M664 700 l32 4 l-5 38 l-30 -4Z" fill="#f1e7cf" />
          <path d="M669 711 l20 2 M668 719 l20 3 M667 727 l12 2" stroke="#4c4456" strokeWidth="2.5" />

          {/* A water drum and a brass ghanga. */}
          <Shadow x={352} y={668} rx={62} />
          <path d="M304 540 h96 v124 q-48 12 -96 0Z" fill={mix('#2c3a6a', '#3f7a9a', light)} />
          <path d="M304 580 q48 10 96 0 M304 626 q48 10 96 0" stroke={mix('#1e2850', '#2c5872', light)} strokeWidth="6" fill="none" />
          <ellipse cx="352" cy="540" rx="48" ry="11" fill={mix('#46568a', '#6aa4c0', light)} />
          <path d="M336 540 q-26 -10 -20 -30 q6 -16 26 -18 l-4 -12 h28 l-4 12 q20 2 26 18 q6 20 -20 30Z" fill={BRASS} />
          <ellipse cx="352" cy="480" rx="17" ry="4" fill={BRASS_LIT} />
        </g>
      ),
      front: (
        <g>
          <path d="M-80 960 V760 Q10 744 44 790 Q96 812 76 866 L118 960Z" fill={mix('#120f22', '#2e3a22', light)} />
          <g className="sway" fill={mix('#17142a', '#3f6b3a', light)}>
            <path d="M1700 -60 H1360 Q1420 40 1480 34 Q1470 90 1540 80 Q1544 150 1610 130 Q1600 210 1700 200Z" />
            <path d="M-100 -60 H190 Q150 30 100 24 Q110 90 40 84 Q40 140 -100 130Z" />
          </g>
          <Toran from={1360} to={1680} y={-6} sag={26} size={8} />
          <path d="M1540 960 Q1530 800 1600 770 L1680 790 V960Z" fill={mix('#120f22', '#2e3a22', light)} />
          <path d="M1570 790 q-40 -50 -20 -80 q34 20 30 76 M1600 780 q10 -60 50 -70 q4 44 -40 74" fill={mix('#1a1730', '#4f7f42', light)} />
          <path d="M40 800 q30 -60 70 -52 q-10 44 -60 62" fill={mix('#1a1730', '#4f7f42', light)} />
          <path d="M-80 -60 H0 V300 H-80Z" fill={WOOD_DARK} />
        </g>
      ),
    };
  },
};
