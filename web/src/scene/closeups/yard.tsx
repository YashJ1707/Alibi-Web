// Close-ups in the washing area, on the terrace and at the back door.
import type { CloseUpArt } from '../art.ts';
import { WOOD, WOOD_DARK, WOOD_LIT, range } from '../bits.tsx';
import { Crumple, Fill, Glow, Grain, HALDI, PAPER, Peg, Petals, SHADE, SILK, Scrawl, Sheet, chance } from './parts.tsx';

const CANE = { base: '#8a6532', dark: '#5f431f', lit: '#b98d45' };

/** Stone paving seen from above. */
const Paving = ({ y = -60, fill = '#a08c7c', line = '#6d5a4e' }: { y?: number; fill?: string; line?: string }) => (
  <g>
    <Fill y={y} fill={fill} />
    <path d={range(7).map((i) => `M-80 ${y + 40 + i * i * 14 + i * 60} H1680`).join(' ')} stroke={line} strokeWidth="5" opacity="0.6" />
    <path d={range(9).map((i) => `M${i * 220 - 60} ${y} L${800 + (i * 220 - 860) * 1.7} 960`).join(' ')} stroke={line} strokeWidth="5" opacity="0.6" />
    <g fill={line} opacity="0.35">{range(46).map((i) => <circle key={i} cx={chance(i) * 1600} cy={y + 30 + chance(i + 50) * (900 - y)} r={2 + chance(i + 9) * 3} />)}</g>
  </g>
);

/** A point on the front of the basket: `u` along the rim, `v` down to the foot. */
const onWall = (u: number, v: number) => {
  const a = Math.PI * (1 - u);
  const x = 800 + Math.cos(a) * (450 - 72 * v);
  return `${x.toFixed(1)} ${(406 + 354 * v + Math.sin(a) * (206 - 130 * v)).toFixed(1)}`;
};
/** The strands that pass over an upright, for one of the two ways rows can start. */
const weave = (odd: number) => range(8).flatMap((row) => range(23).filter((col) => (row + col) % 2 === odd).map((col) => {
  const [u, w, v, h] = [col / 23, (col + 1) / 23, row / 8 + 0.012, (row + 1) / 8 - 0.012];
  return `M${onWall(u, v)} Q${onWall((u + w) / 2, v - 0.03)} ${onWall(w, v)} L${onWall(w, h)} Q${onWall((u + w) / 2, h + 0.03)} ${onWall(u, h)}Z`;
})).join(' ');
const WEAVE = [weave(0), weave(1)];

const Shrikhand = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M0 6 Q14 -10 40 -2 Q70 -12 104 2 Q130 -4 142 10 Q136 24 112 20 L108 40 Q100 48 98 34 L96 22 Q74 28 56 20 L52 30 Q44 36 42 22 Q14 26 0 6Z" fill="#fdf4d8" /><path d="M18 6 Q60 -2 118 8" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" />
  </g>
);

const basket: CloseUpArt = {
  areas: {
    'basket-list': { x: 1006, y: 598, w: 200, h: 220 },
    'basket-top': { x: 420, y: 112, w: 760, h: 474 },
    'basket-bottom': { x: 580, y: 408, w: 380, h: 172 },
  },
  paint({ visible, examined }, id) {
    const lifted = visible.has('basket-top') && examined.has('basket-top');
    return (
      <g>
        <Paving />
        <path d="M-80 60 Q180 20 280 80 Q350 130 270 180 Q150 230 -80 210Z" fill="#6f7d84" opacity="0.5" /><path d="M20 90 q80 -26 160 0" stroke="#cfe2ea" strokeWidth="6" fill="none" opacity="0.6" />
        <ellipse cx="830" cy="800" rx="500" ry="86" fill={SHADE} opacity="0.42" />
        {/* The far wall of the basket and the hollow. */}
        <ellipse cx="800" cy="400" rx="450" ry="206" fill={CANE.lit} /><ellipse cx="800" cy="406" rx="414" ry="180" fill="#3a2714" />
        <clipPath id={`${id}-in`}><path d="M386 -80 H1214 V406 A414 180 0 0 1 386 406Z" /></clipPath>
        <path d={range(15).map((i) => `M${412 + i * 56} ${400 - Math.sqrt(Math.max(0, 1 - ((i - 7) / 7.4) ** 2)) * 176} v96`).join(' ')} stroke="#6b4c26" strokeWidth="14" opacity="0.7" />
        <path d="M400 372 Q800 180 1200 372 M392 416 Q800 236 1208 416" stroke="#6b4c26" strokeWidth="8" fill="none" opacity="0.7" />
        <g clipPath={`url(#${id}-in)`}>
          <Crumple x={400} y={390} s={1.6} kind={1} fill={HALDI.deep} /><Crumple x={890} y={376} s={1.6} kind={2} fill={HALDI.base} />
          <Crumple x={470} y={450} s={1.3} sy={1.1} kind={2} fill={HALDI.pale} /><Crumple x={880} y={474} s={1.3} sy={1} kind={0} fill={HALDI.deep} />
          {visible.has('basket-bottom') ? (
            <g transform="translate(770 496) rotate(-3)">
              <path d="M-176 -58 H178 L194 76 H-190Z" fill={SHADE} opacity="0.5" transform="translate(6 10)" />
              <path d="M-184 44 Q-190 66 -174 80 H178 Q196 64 186 42Z" fill={SILK.dark} />
              <path d="M-170 -64 Q0 -78 168 -62 Q180 -10 188 56 Q0 68 -188 58 Q-182 0 -170 -64Z" fill={SILK.base} />
              <path d="M-186 60 Q0 74 188 58 M-182 70 Q0 84 184 68" stroke={SILK.lit} strokeWidth="4" fill="none" />
              <path d="M-184 22 Q0 38 184 18 L188 56 Q0 68 -188 58Z" fill={SILK.gold} />
              <path d="M-184 30 Q0 46 185 27 M-187 50 Q0 62 187 47" stroke="#9a6a1c" strokeWidth="4" fill="none" />
              <path d={range(13).map((i) => `M${-162 + i * 27} ${41 - Math.abs(i - 6) * 0.6} l8 -7 l8 7 l-8 7Z`).join(' ')} fill="#9a6a1c" />
              <path d="M-150 -52 Q-60 -34 -70 24 M-20 -68 Q30 -30 14 30 M120 -62 Q96 -20 128 20" stroke={SILK.dark} strokeWidth="6" fill="none" /><path d="M-134 -52 Q-44 -34 -54 20 M-2 -66 Q50 -30 32 28" stroke={SILK.lit} strokeWidth="8" fill="none" opacity="0.8" />
              <path d="M-170 -64 Q-120 -70 -84 -70 L-176 -14Z" fill={SILK.lit} /><path d="M-84 -70 L-176 -14" stroke={SILK.gold} strokeWidth="10" />
            </g>
          ) : (
            <g>
              <path d="M650 520 Q700 482 772 506 Q806 516 834 556 Q770 592 688 578Z" fill={SILK.base} /><path d="M676 536 Q730 512 800 548" stroke={SILK.lit} strokeWidth="6" fill="none" />
            </g>
          )}
          {!lifted && (
            <g>
              <Crumple x={416} y={330} s={1.8} sy={1.5} kind={0} fill={HALDI.base} /><Crumple x={820} y={320} s={1.85} sy={1.5} kind={1} fill={HALDI.pale} />
              <Crumple x={540} y={446} s={1.05} sy={0.75} kind={2} fill={HALDI.deep} /><Crumple x={800} y={468} s={1.2} sy={0.72} kind={1} fill={HALDI.base} />
              <Crumple x={600} y={240} s={2} sy={1.7} kind={2} fill={HALDI.deep} />
              {visible.has('basket-top') && <g>
              <Crumple x={490} y={190} s={1.6} sy={1.5} kind={1} fill={HALDI.pale} /><Crumple x={770} y={176} s={1.7} sy={1.6} kind={0} fill={HALDI.base} />
              <Crumple x={610} y={116} s={1.7} sy={1.4} kind={0} fill={HALDI.pale} />
              {/* A sleeve, and something sweet that was spilt. */}
              <path d="M820 200 Q900 190 940 260 L914 340 L858 330 L868 280 Q850 250 806 252Z" fill={HALDI.deep} stroke={HALDI.fold} strokeWidth="3" /><path d="M858 316 L918 326" stroke={HALDI.pale} strokeWidth="8" />
              <Shrikhand x={650} y={176} />
              </g>}
            </g>
          )}
        </g>
        {lifted && (
          <g>
            {/* What was on top, hung over the far rim. */}
            <Crumple x={410} y={186} s={1.5} sy={1.35} kind={1} fill={HALDI.pale} /><Crumple x={880} y={176} s={1.55} sy={1.4} kind={0} fill={HALDI.base} />
            <path d="M716 160 L744 148 H846 L874 160 L1000 300 L948 340 L884 268 Q880 340 904 404 Q800 430 688 404 Q712 340 708 268 L642 340 L590 300Z" fill={HALDI.deep} stroke={HALDI.fold} strokeWidth="4" strokeLinejoin="round" />
            <path d="M744 148 Q795 206 846 148 L836 146 Q795 184 754 146Z" fill={HALDI.pale} stroke={HALDI.fold} strokeWidth="3" /><path d="M782 180 V288 H808 V180" fill={HALDI.base} stroke={HALDI.fold} strokeWidth="3" />{[204, 236, 268].map((y) => <circle key={y} cx="795" cy={y} r="6" fill="#fbf3dd" />)}
            <path d="M600 290 L650 330 M990 290 L940 330 M693 392 Q800 416 899 392" stroke={HALDI.pale} strokeWidth="8" fill="none" /><path d="M716 180 Q722 230 708 268 M874 180 Q868 230 884 268 M742 300 Q730 350 734 398 M852 300 Q862 350 856 398" stroke={HALDI.fold} strokeWidth="5" fill="none" />
            <Shrikhand x={722} y={322} />
          </g>
        )}
        {/* The near wall. */}
        <path d="M350 406 A450 206 0 0 0 1250 406 L1176 760 Q800 900 424 760Z" fill={CANE.base} />
        <clipPath id={`${id}-wall`}><path d="M350 406 A450 206 0 0 0 1250 406 L1176 760 Q800 900 424 760Z" /></clipPath>
        <g clipPath={`url(#${id}-wall)`}>
          <path d={WEAVE[0]} fill="#b08546" /><path d={WEAVE[1]} fill="#946c37" />
          <path d="M1250 406 L1176 760 Q1080 800 990 818 L1060 540Z" fill={SHADE} opacity="0.25" />
        </g>
        <path d="M350 406 A450 206 0 0 0 1250 406" stroke={CANE.dark} strokeWidth="44" fill="none" /><path d="M350 402 A450 206 0 0 0 1250 402" stroke={CANE.lit} strokeWidth="32" fill="none" />
        <path d="M350 402 A450 206 0 0 0 1250 402" stroke={CANE.dark} strokeWidth="32" fill="none" strokeDasharray="4 30" opacity="0.7" />
        {visible.has('basket-list') && (
          <g>
            <Sheet x={1020} y={612} w={164} h={196} turn={5}><path d={range(6).map((i) => `M0 ${40 + i * 27} H164`).join(' ')} stroke="#a9c0c8" strokeWidth="2" /><Scrawl x={18} y={38} w={128} rows={3} gap={27} size={14} seed={6} weight={3} /><Scrawl x={18} y={121} w={90} rows={1} gap={27} size={20} seed={2} weight={5} ink="#a8322a" /><Scrawl x={18} y={150} w={128} rows={2} gap={27} size={14} seed={16} weight={3} /></Sheet>
            <path d="M1104 594 l10 34" stroke="#8a919c" strokeWidth="6" /><circle cx="1104" cy="594" r="11" fill="#c8483c" />
          </g>
        )}
        {/* Soap, a brush and a few pegs. */}
        <path d="M150 640 h140 l20 44 h-180Z" fill="#e08a92" /><path d="M130 684 h180 v34 h-180Z" fill="#b9606c" /><path d="M176 654 h92" stroke="#f7c4c8" strokeWidth="6" />
        <path d="M1340 300 h170 l12 34 h-190Z" fill={WOOD_LIT} /><path d="M1334 334 h186 v12 h-186Z" fill={WOOD_DARK} /><path d={range(15).map((i) => `M${1342 + i * 12} 346 v30`).join(' ')} stroke="#e8d9a8" strokeWidth="6" />
        <g transform="translate(1360 660) rotate(64)"><Peg x={0} y={0} s={1.7} /></g><g transform="translate(1440 740) rotate(-28)"><Peg x={0} y={0} s={1.7} /></g><g transform="translate(250 540) rotate(110)"><Peg x={0} y={0} s={1.5} /></g>
        <Glow id={id} />
      </g>
    );
  },
};

const LINE = (x: number) => 128 + Math.sin(((x + 80) / 1760) * Math.PI) * 26;
/** A flat width of cloth over the line. */
const Hung = ({ x, w, h, fill, edge }: { x: number; w: number; h: number; fill: string; edge: string }) => {
  const y = LINE(x + w / 2);
  return (
    <g className="sway">
      <path d={`M${x} ${y} H${x + w} L${x + w + 10} ${y + h} q${-w / 4} 24 ${-w / 2} 2 q${-w / 4} -20 ${-w / 2 - 20} 6Z`} fill={fill} />
      <path d={`M${x + w * 0.28} ${y + 10} q-14 ${h / 2} -4 ${h - 16} M${x + w * 0.66} ${y + 14} q14 ${h / 2} 2 ${h - 20}`} stroke={HALDI.fold} strokeWidth="6" fill="none" opacity="0.7" />
      <path d={`M${x - 8} ${y + h - 34} q${w / 4} -20 ${w / 2 + 10} -2 q${w / 4} 20 ${w / 2 + 6} -2`} stroke={edge} strokeWidth="12" fill="none" />
      <Peg x={x + 18} y={y} /><Peg x={x + w - 18} y={y} />
    </g>
  );
};

const clothesline: CloseUpArt = {
  areas: { 'line-set': { x: 494, y: 118, w: 640, h: 590 } },
  paint({ visible }, id) {
    return (
      <g>
        <Fill fill="#cba583" /><Fill to={34} fill="#a8492f" /><path d={range(16).map((i) => `M${i * 110 - 80} 34 q55 44 110 0Z`).join(' ')} fill="#8c3a26" />
        <g fill="#a85a3c">{range(12).map((i) => <path key={i} d={`M${1190 + (i % 4) * 86 + (Math.floor(i / 4) % 2) * 34} ${560 + Math.floor(i / 4) * 40} h78 v32 h-78Z`} />)}</g>
        <path d="M40 520 q30 60 -6 120 q-14 40 10 80" stroke={SHADE} opacity="0.25" strokeWidth="5" fill="none" />
        <Fill y={740} fill="#8c6c58" /><Paving y={800} /><Fill y={796} to={812} fill={SHADE} o={0.4} />
        <path d="M80 800 Q100 690 210 690 Q320 690 340 800Z" fill="#6a7c44" opacity="0.7" />
        <path d="M-80 128 Q800 180 1680 128" stroke="#6b5138" strokeWidth="9" fill="none" /><path d="M-80 126 Q800 178 1680 126" stroke="#b39468" strokeWidth="4" fill="none" strokeDasharray="14 10" />
        {/* A kurta on the left, dupattas on the right. */}
        <g className="sway">
          <path d="M90 132 H330 L446 330 L372 372 L316 276 L342 668 Q210 700 74 668 L98 276 L20 372 L-50 330Z" fill={HALDI.deep} />
          <path d="M160 134 Q210 206 260 136 M210 176 V384 M190 176 V384 M190 384 H210" stroke={HALDI.fold} strokeWidth="6" fill="none" /><path d="M126 300 Q112 480 124 640 M290 300 Q306 480 288 640" stroke={HALDI.fold} strokeWidth="6" fill="none" opacity="0.7" />
          {[210, 262, 314].map((y) => <circle key={y} cx="200" cy={y} r="6" fill="#f4efe0" />)}
          <ellipse cx="252" cy="460" rx="40" ry="26" fill={HALDI.fold} opacity="0.25" /><Peg x={110} y={134} /><Peg x={312} y={138} />
        </g>
        <Hung x={1200} w={150} h={430} fill={HALDI.pale} edge={HALDI.deep} /><Hung x={1396} w={220} h={330} fill={HALDI.base} edge={HALDI.pale} />
        {visible.has('line-set') && (
          <g className="sway">
            {/* Kameez with a worked neck and slit sides, salwar, dupatta. */}
            <path d="M584 150 Q600 144 624 146 H718 Q746 146 762 152 L850 268 L790 316 L748 254 Q738 330 752 400 L776 664 Q672 690 568 664 L592 400 Q604 330 596 254 L556 316 L500 268Z" fill={HALDI.base} />
            <path d="M592 400 L552 640 L574 646 L592 440 M752 400 L792 640 L770 646 L752 440" fill="#b87f14" />
            <path d="M624 146 Q672 252 718 146" stroke={HALDI.pale} strokeWidth="22" fill="none" /><path d="M624 146 Q672 252 718 146" stroke="#c8602a" strokeWidth="6" fill="none" strokeDasharray="6 8" /><path d="M672 204 V330" stroke={HALDI.pale} strokeWidth="16" /><path d="M672 210 V326" stroke="#c8602a" strokeWidth="5" strokeDasharray="6 8" />
            <path d="M513 256 L570 302 M838 256 L778 302 M572 646 Q672 672 773 646" stroke={HALDI.pale} strokeWidth="12" fill="none" />
            <path d="M624 380 Q604 520 604 646 M722 380 Q742 520 742 646 M672 420 V650 M610 280 Q620 330 612 380" stroke={HALDI.fold} strokeWidth="5" fill="none" opacity="0.8" />
            <g transform="translate(744 226) rotate(24) scale(0.86)" fill="#a8560e" opacity="0.8"><path d="M-22 4 Q-26 34 0 38 Q26 36 22 2 Q0 -8 -22 4Z" /><path d="M-18 4 L-24 -28 M-6 0 L-8 -40 M7 0 L9 -38 M19 4 L26 -26 M-20 22 L-42 4" stroke="#a8560e" strokeWidth="11" strokeLinecap="round" /></g>
            <Scrawl x={690} y={634} w={62} rows={1} gap={14} size={15} seed={7} weight={4} />
            <path d="M846 166 H990 L1002 420 Q1008 560 984 640 H942 Q944 520 918 330 Q892 520 896 640 H854 Q828 560 834 420Z" fill={HALDI.pale} /><path d="M846 166 H990 V194 H846Z" fill={HALDI.base} /><path d="M868 200 Q852 420 872 610 M892 200 Q884 300 890 400 M966 200 Q984 420 966 610 M944 200 Q952 300 946 400" stroke={HALDI.fold} strokeWidth="5" fill="none" opacity="0.7" /><path d="M854 630 H896 M942 630 H984" stroke="#c8602a" strokeWidth="9" /><path d="M910 190 q-10 40 4 66 M924 190 q12 34 2 58" stroke="#f4efe0" strokeWidth="5" fill="none" />
            <path d="M1026 164 H1110 L1122 660 q-24 14 -50 0 q-26 -10 -54 4Z" fill={HALDI.deep} /><path d="M1050 176 Q1038 420 1048 640 M1086 176 Q1098 420 1090 640" stroke={HALDI.fold} strokeWidth="5" fill="none" /><path d="M1020 622 q28 -12 54 0 q26 12 47 0" stroke={HALDI.pale} strokeWidth="14" fill="none" /><path d={range(9).map((i) => `M${1022 + i * 12} 660 v26`).join(' ')} stroke={HALDI.pale} strokeWidth="4" />
            {[[606, 148], [712, 148], [866, 164], [970, 164], [1042, 162], [1096, 162]].map(([x, y]) => <Peg key={x} x={x!} y={y!} />)}
          </g>
        )}
        <g fill="#bfe0f4" opacity="0.9">{[[200, 716], [664, 716], [1260, 620], [1500, 520]].map(([x, y]) => <path key={x} d={`M${x} ${y} q9 14 0 20 q-9 -6 0 -20Z`} />)}</g>
        <Glow id={id} />
      </g>
    );
  },
};

const Can = ({ x, y, turn = 0, dent }: { x: number; y: number; turn?: number; dent?: boolean }) => (
  <g transform={`translate(${x} ${y}) rotate(${turn})`}>
    <path d={dent ? 'M-32 -112 V-62 L-25 -50 L-32 -38 V-6 Q0 12 32 -6 V-40 L22 -52 L32 -66 V-112 L24 -126 H-24Z' : 'M-32 -112 V-6 Q0 12 32 -6 V-112 L24 -126 H-24Z'} fill="#a82a22" />
    <path d="M-32 -106 Q0 -95 32 -106 V-101 Q0 -90 -32 -101Z M-30 -34 Q0 -22 30 -34 V-18 Q0 -6 -30 -18Z" fill="#e6bb55" />
    <ellipse cy="-64" rx="20" ry="18" fill="#f3e6c6" /><path d="M-8 -68 h13 v14 h-13Z" fill="#dc9428" /><path d="M5 -65 q7 0 5 6 l-5 3" stroke="#dc9428" strokeWidth="2.5" fill="none" /><path d="M-10 -67 q0 -7 7 -6 q8 -3 10 6Z" fill="#fff" />
    <path d="M12 -119 L32 -112 V-6 Q24 1 12 3Z" fill={SHADE} opacity="0.28" /><path d="M-24 -114 V-2 l7 2 V-118Z" fill="#fff" opacity="0.45" />
    {dent && <path d="M-25 -50 L-4 -45 L22 -52" stroke="#4a0f12" strokeWidth="3" fill="none" />}
    <ellipse cy="-126" rx="26" ry="7.5" fill="#e4e2ec" stroke="#8d8b9b" strokeWidth="2" /><ellipse cx="-3" cy="-124" rx="9" ry="3" fill="#0d0a14" /><path d="M-32 -6 Q0 12 32 -6" stroke="#c8c6d2" strokeWidth="6" fill="none" />
  </g>
);

const tank: CloseUpArt = {
  areas: { 'tank-packet': { x: 640, y: 596, w: 330, h: 192 } },
  paint({ visible }, id) {
    return (
      <g>
        {/* Down the gap: sky and rooftops at the end, the tank on the left, the wall on the right. */}
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6fa3cf" /><stop offset="1" stopColor="#f8d5a2" /></linearGradient>
        <path d="M500 -60 H1200 V430 H500Z" fill={`url(#${id}-sky)`} />
        <path d="M500 330 Q700 240 860 226 Q1020 240 1200 310 V430 H500Z" fill="#7c8aa6" /><path d="M560 430 v-70 h70 v-30 l40 -26 l40 26 v44 h90 v-34 h80 v40 h110 v-60 h100 v110Z" fill="#a98a90" /><path d="M622 334 l48 -32 l48 32Z" fill="#a0452f" />
        <path d="M480 392 H1220 V480 H480Z" fill="#d8ae8a" /><path d="M480 380 H1220 V402 H480Z" fill="#efcfa8" />
        <path d="M480 478 H1220 L1680 960 H-80Z" fill="#a8785c" /><path d="M480 478 H1220 L1240 500 H460Z" fill={SHADE} opacity="0.35" />
        <path d="M430 540 H1270 M340 634 H1360 M210 770 H1500 M700 478 L560 960 M980 478 L1120 960" stroke="#6f4632" strokeWidth="5" opacity="0.6" fill="none" />
        <path d="M1180 -60 H1680 V960 H1600 L1180 500Z" fill="#c89c78" /><path d="M1180 360 L1680 180 V230 L1180 392Z" fill="#efcfa8" /><path d="M1180 -60 V500 L1210 532 V-60Z" fill={SHADE} opacity="0.28" />
        <path d="M1330 330 q40 90 -6 170 q-20 50 30 120" stroke={SHADE} opacity="0.3" strokeWidth="5" fill="none" />
        <g fill="#a85c40"><path d="M-80 540 H70 V960 H-80Z M330 520 H520 V760 L330 850Z" /></g><path d="M-80 600 H70 M-80 670 H70 M-80 740 H70 M-80 810 H70 M330 570 H520 M330 626 H520 M330 690 L520 670 M330 756 L520 716 M330 806 L520 748 M424 520 v50 M390 570 v56 M460 570 v56 M424 626 v54" stroke="#e0b090" strokeWidth="5" fill="none" /><path d="M70 540 H330 V850 L70 960Z" fill="#2a1a1c" />
        <path d="M-80 500 H548 V548 H-80Z" fill="#b08872" /><path d="M-80 536 H548 V552 H-80Z" fill={SHADE} opacity="0.5" />
        <path d="M-80 -60 H520 Q560 -40 560 20 V440 Q556 490 500 506 H-80Z" fill="#2b2e38" />
        {range(4).map((i) => <g key={i}><path d={`M-80 ${50 + i * 120} H530 Q564 ${50 + i * 120} 560 ${78 + i * 120} Q556 ${92 + i * 120} 520 ${92 + i * 120} H-80Z`} fill="#383c49" /><path d={`M-80 ${56 + i * 120} H524`} stroke="#6b7080" strokeWidth="5" opacity="0.7" /></g>)}
        <path d="M470 -60 V500" stroke="#fff" strokeWidth="26" opacity="0.1" /><path d="M560 60 h26 V900" stroke="#a8a4a0" strokeWidth="0" fill="none" />
        <path d="M1244 -60 V600 q0 24 24 24 H1680" stroke="#8f8c92" strokeWidth="26" fill="none" /><path d="M1238 -60 V600" stroke="#d5d2d0" strokeWidth="6" />
        <path d="M600 480 H1200 L1260 540 L700 920 H420Z" fill={SHADE} opacity="0.18" />
        <ellipse cx="1160" cy="716" rx="60" ry="14" fill={SHADE} opacity="0.4" /><Can x={1130} y={712} />
        <ellipse cx="1240" cy="806" rx="90" ry="16" fill={SHADE} opacity="0.4" /><Can x={1306} y={776} turn={-83} dent />
        <g transform="translate(560 838)"><ellipse cx="6" cy="8" rx="56" ry="24" fill={SHADE} opacity="0.4" /><ellipse rx="52" ry="24" fill="#16161c" /><ellipse cy="-5" rx="52" ry="24" fill="#33343e" /><ellipse cy="-5" rx="34" ry="14" fill="#22232b" stroke="#6b7080" strokeWidth="3" /></g>
        {visible.has('tank-packet') && (
          <g>
            <path d="M650 706 L724 624 L880 612 L962 690 L900 776 L716 782Z" fill={SHADE} opacity="0.35" transform="translate(6 10)" />
            <path d="M650 700 L720 618 L790 634 L884 604 L962 684 L898 768 L806 756 L714 776Z" fill="#f4e6c0" stroke="#d98a2a" strokeWidth="6" strokeLinejoin="round" />
            <path d="M720 618 L744 694 L714 776 M884 604 L868 690 L898 768 M744 694 L868 690" stroke="#a89f8a" strokeWidth="4" fill="none" />
            <path d="M672 700 l30 -36 M682 712 l28 -34 M694 724 l24 -30 M888 640 l44 44 M882 658 l36 38 M770 748 h70 M776 736 h84" stroke="#c8602a" strokeWidth="5" strokeDasharray="10 4" fill="none" />
            {[[776, 684, 1], [838, 668, 0.85]].map(([x, y, s]) => (
              <g key={x} transform={`translate(${x} ${y}) scale(${s} ${s! * 0.72})`} fill="none"><path d="M0 0 a8 8 0 0 1 14 6 a18 18 0 0 1 -32 4 a24 24 0 0 1 38 -28 a34 34 0 0 1 4 46 a42 42 0 0 1 -64 -4" stroke="#8c4f16" strokeWidth="13" strokeLinecap="round" /><path d="M0 0 a8 8 0 0 1 14 6 a18 18 0 0 1 -32 4 a24 24 0 0 1 38 -28 a34 34 0 0 1 4 46 a42 42 0 0 1 -64 -4" stroke="#e0a04a" strokeWidth="8" strokeDasharray="4 4" /></g>
            ))}
            <g fill="#c98534">{range(26).map((i) => <circle key={i} cx={730 + chance(i) * 160} cy={700 + chance(i + 40) * 56} r={2.5 + chance(i + 80) * 4} />)}{range(9).map((i) => <circle key={i} cx={650 + chance(i + 5) * 300} cy={776 + chance(i + 60) * 10} r="4" />)}</g>
          </g>
        )}
        <path d="M940 548 q30 -26 56 0 q-26 18 -56 0Z M1020 566 q20 -20 40 2" fill="#6a7c44" stroke="#4c5c30" strokeWidth="3" />
        <Glow id={id} x={0.52} y={0.4} />
      </g>
    );
  },
};

const parapet: CloseUpArt = {
  areas: { 'parapet-marks': { x: 610, y: 566, w: 400, h: 200 } },
  paint({ visible }, id) {
    return (
      <g>
        {/* The wing across the courtyard, and into its window. */}
        <Fill fill="#b88a68" /><Fill to={30} fill="#a0452f" /><path d={range(28).map((i) => `M${i * 62 - 60} -60 V30`).join(' ')} stroke="#7a3222" strokeWidth="6" /><Fill y={30} to={56} fill={WOOD_DARK} />
        {[90, 1230].map((x) => <g key={x}><path d={`M${x} 400 V190 Q${x + 110} 90 ${x + 220} 190 V400Z`} fill={WOOD_DARK} /><path d={`M${x + 20} 396 V198 Q${x + 110} 118 ${x + 200} 198 V396Z`} fill={WOOD} /><path d={`M${x + 110} 150 V396 M${x + 20} 280 H${x + 200}`} stroke={WOOD_DARK} strokeWidth="9" /></g>)}
        <ellipse cx="790" cy="240" rx="330" ry="250" fill="#ffc766" opacity="0.2" />
        <path d="M570 424 V180 Q580 84 790 76 Q1000 84 1010 180 V424Z" fill={WOOD_DARK} /><path d="M594 404 V186 Q606 106 790 100 Q974 106 986 186 V404Z" fill="#f0bf70" />
        <path d="M640 404 V170 H730 V404Z" fill="#7a4a2c" /><path d="M650 180 h70 v50 h-70Z M650 242 h70 v50 h-70Z M650 304 h70 v50 h-70Z" fill="#4a2a1e" /><path d="M656 230 v-36 M668 230 v-42 M680 230 v-34 M694 230 v-40 M656 292 v-40 M670 292 v-34 M690 292 v-42 M660 354 v-38 M700 354 v-34" stroke="#c8803c" strokeWidth="9" />
        <path d="M810 336 H966 V350 H810Z M822 350 h14 v54 h-14Z M926 350 h32 v54 h-32Z" fill="#6d4128" /><path d="M842 336 v-10 h40 v10Z M912 336 q-2 -30 14 -30 q18 0 16 30Z" fill={PAPER} /><path d="M846 190 h52 v64 h-52Z" fill={PAPER} stroke="#8a5a1e" strokeWidth="7" />
        <path d="M790 100 V404 M594 220 H986" stroke={WOOD_DARK} strokeWidth="12" /><path d="M594 186 L520 206 V432 L594 404Z M986 186 L1060 206 V432 L986 404Z" fill={WOOD_LIT} /><path d="M534 222 L580 210 V300 L534 314Z M1046 222 L1000 210 V300 L1046 314Z" fill={WOOD} />
        <path d="M550 420 H1030 V444 H550Z" fill={WOOD_LIT} /><Fill y={452} to={482} fill={WOOD} /><Fill y={482} to={530} fill="#6d5148" /><path d={range(9).map((i) => `M${i * 200 - 60} 482 v60`).join(' ')} stroke={WOOD} strokeWidth="26" />

        {/* The ledge. */}
        <path d="M-80 524 H1680 V800 H-80Z" fill="#e2bd98" /><path d="M-80 520 H1680 V534 H-80Z" fill="#f7dfbc" /><path d="M-80 800 H1680 V960 H-80Z" fill="#b98e6c" /><path d="M-80 796 H1680 V818 H-80Z" fill="#8f6a50" />
        <path d="M250 534 L190 796 M1290 534 L1384 796" stroke="#a87e64" strokeWidth="6" />
        <g fill="#b08c70" opacity="0.6">{range(60).map((i) => <circle key={i} cx={chance(i) * 1600} cy={546 + chance(i + 70) * 240} r={2 + chance(i + 5) * 4} />)}</g>
        <g fill="#9aa07a" opacity="0.7"><path d="M60 720 q30 -36 70 -10 q40 -10 40 24 q-20 34 -60 22 q-50 6 -50 -36Z M1470 580 q30 -20 60 0 q20 24 -10 34 q-50 6 -50 -34Z" /></g>
        <path d="M1090 560 q40 60 10 110 q-10 60 30 124" stroke="#a07a5e" strokeWidth="5" fill="none" />
        {visible.has('parapet-marks') && (
          <g strokeLinecap="round" fill="none">
            {[[812, 610, 0.85], [682, 712, 1], [940, 718, 1]].map(([x, y, s], i) => (
              <g key={x} transform={`translate(${x} ${y}) scale(${s}) rotate(${i * 24 - 18})`}>
                <ellipse rx="50" ry="27" fill="#fff0d8" /><ellipse rx="30" ry="16" fill="#cfa88a" /><ellipse rx="30" ry="16" fill="none" stroke="#5e4034" strokeWidth="8" strokeDasharray="70 8 40 12" />
                <path d="M-8 -40 q34 -8 74 10 M6 -30 q26 -4 54 10 M-62 16 q14 16 42 21" stroke="#6e4c3c" strokeWidth="5.5" /><path d="M-8 -35 q34 -8 72 10 M-60 21 q14 16 40 21" stroke="#fff6e6" strokeWidth="4" />
              </g>
            ))}
          </g>
        )}
        {/* A crow's feather and a dropped flower. */}
        <path d="M300 690 Q380 620 470 640 Q420 700 312 700Z" fill="#23222e" /><path d="M280 712 Q380 670 462 642" stroke="#6b7080" strokeWidth="4" fill="none" />
        <Petals at={[[1240, 640], [1270, 664], [500, 760], [1410, 730]]} />
        <Glow id={id} x={0.5} y={0.3} />
      </g>
    );
  },
};

const MUD = '#6a4a30';
/** One Kolhapuri from above, toe towards -y, 100 by 240. */
const Chappal = ({ mended }: { mended?: boolean }) => (
  <g>
    <path d="M-44 -70 Q-46 -122 2 -124 Q48 -118 46 -62 Q36 0 40 60 Q42 118 0 122 Q-42 118 -38 60 Q-34 0 -44 -70Z" fill="#4a2a18" transform="translate(5 9)" />
    <path d="M-44 -70 Q-46 -122 2 -124 Q48 -118 46 -62 Q36 0 40 60 Q42 118 0 122 Q-42 118 -38 60 Q-34 0 -44 -70Z" fill="#a8683a" />
    <path d="M-36 -68 Q-36 -112 2 -114 Q38 -110 37 -62 Q27 0 31 60 Q32 108 0 112 Q-32 108 -29 60 Q-25 0 -36 -68Z" fill="none" stroke="#6b3c1e" strokeWidth="3" strokeDasharray="7 5" />
    <path d="M-20 66 q20 -24 40 0 q-4 34 -20 34 q-18 0 -20 -34Z" fill="#8a5029" opacity="0.7" />
    <path d="M-46 0 Q-30 -46 0 -48 Q32 -46 44 0 L38 24 Q26 -20 0 -20 Q-24 -20 -36 24Z" fill="#6e3a1c" /><path d="M-40 6 Q-26 -32 0 -34 Q28 -32 40 6" stroke="#d9a45a" strokeWidth="5" fill="none" strokeDasharray="8 5" />
    <path d="M-9 -42 L-4 -88 H8 L11 -42Z" fill="#6e3a1c" /><path d="M-26 -62 Q-14 -92 4 -76 Q-2 -58 -16 -52" stroke="#6e3a1c" strokeWidth="9" fill="none" />
    <circle cy="-36" r="9" fill="#d9a45a" />
    {mended && <g stroke="#e8f4f0" strokeWidth="4" strokeLinecap="round" fill="none"><path d="M18 -48 l12 24 M26 -48 l0 28 M34 -40 l-10 20 M16 -34 l24 6 M20 -24 l20 -8" /><path d="M40 -30 q18 -8 14 -24" strokeWidth="3" /></g>}
    <path d="M-48 -84 Q-44 -132 4 -130 Q54 -124 50 -76 Q40 -70 40 -88 Q30 -118 2 -112 Q-32 -112 -34 -84 Q-42 -72 -48 -84Z M-42 74 q14 -4 14 20 q18 22 36 12 q14 -4 22 -26 q12 -4 14 6 q-6 46 -46 44 q-38 -4 -40 -56Z" fill={MUD} />
    <path d="M-40 -96 q6 -20 24 -26 M-34 96 q8 18 24 20" stroke="#94704c" strokeWidth="5" fill="none" strokeLinecap="round" />
  </g>
);

const laneDoor: CloseUpArt = {
  areas: { 'door-chappals': { x: 406, y: 550, w: 420, h: 206 }, 'door-bolt': { x: 1020, y: 226, w: 390, h: 170 } },
  paint({ visible }, id) {
    return (
      <g>
        {/* The lane outside in the early light. */}
        <path d="M200 -60 H960 V700 H200Z" fill="#ffe6ae" /><path d="M200 60 H960 V440 H200Z" fill="#d1a27e" /><path d="M200 24 L960 40 V84 L200 74Z" fill="#a8492f" /><path d="M200 74 L960 84 V98 L200 90Z" fill={WOOD_DARK} />
        <path d="M470 440 V210 Q540 150 610 210 V440Z" fill={WOOD_DARK} /><path d="M486 440 V218 Q540 174 594 218 V440Z" fill="#4f7486" /><path d="M540 196 V440 M500 250 h28 v70 h-28Z M552 250 h28 v70 h-28Z" stroke="#2c4654" strokeWidth="5" fill="none" />
        <path d="M720 180 h120 v110 h-120Z" fill="#5a4048" stroke={WOOD_DARK} strokeWidth="9" /><path d="M750 180 v110 M780 180 v110 M810 180 v110" stroke={WOOD_DARK} strokeWidth="6" />
        <path d="M200 350 H960 V440 H200Z" fill="#a87a60" /><path d="M200 440 H960 V640 H200Z" fill="#8d7a68" />
        <g fill="#a8947e" stroke="#6d5a4a" strokeWidth="4">{range(30).map((i) => { const row = Math.floor(i / 10); return <ellipse key={i} cx={235 + (i % 10) * 78 + (row % 2) * 34} cy={464 + row * 34} rx={36} ry={14 + row * 1.5} />; })}</g>
        <path d="M330 480 q120 -26 230 6 q40 26 -40 38 q-150 14 -190 -44Z" fill="#6b5138" opacity="0.85" /><path d="M400 490 q50 -12 90 2" stroke="#d8c8a0" strokeWidth="5" fill="none" />

        {/* The stone step. */}
        <path d="M250 552 H930 L960 742 H200Z" fill="#c9b9a4" /><path d="M250 552 H930 L932 562 H248Z" fill="#ece0ca" /><path d="M200 742 H960 V786 H200Z" fill="#8f7f70" />
        <path d="M300 640 q60 -10 90 6 M640 574 q80 -8 130 6 M820 690 q40 8 80 0" stroke="#a3927e" strokeWidth="4" fill="none" />
        <g fill={MUD}>{[[300, 590, 34, 10], [368, 660, 22, 8], [838, 610, 40, 11], [872, 700, 26, 9], [330, 716, 40, 11], [806, 660, 14, 5], [640, 566, 26, 7]].map(([x, y, rx, ry]) => <ellipse key={x} cx={x} cy={y} rx={rx} ry={ry} opacity="0.8" />)}{range(20).map((i) => <circle key={i} cx={270 + chance(i) * 640} cy={574 + chance(i + 30) * 150} r={2 + chance(i + 3) * 4} opacity="0.7" />)}</g>
        {visible.has('door-chappals') && (
          <g>
            <ellipse cx="612" cy="690" rx="180" ry="56" fill={SHADE} opacity="0.25" />
            <g transform="translate(505 656) scale(1.24 0.76) rotate(-14)"><Chappal /></g><g transform="translate(706 656) scale(1.24 0.76) rotate(24)"><Chappal mended /></g>
          </g>
        )}

        {/* Wall, stone frame and floor on this side. */}
        <path d="M-80 -60 H150 V786 H-80Z" fill="#c09a78" /><path d="M-80 520 H150 V786 H-80Z" fill="#8a6450" /><path d="M150 -60 H232 V786 H150Z" fill="#b5a291" /><path d="M222 -60 H240 V770 H222Z" fill="#80705f" /><path d="M150 180 h82 M150 420 h82 M150 640 h82" stroke="#80705f" strokeWidth="5" /><path d="M180 262 h38 v74 h-38Z" fill="#1c1822" stroke="#8f8b9c" strokeWidth="6" />
        <path d="M-80 786 H1680 V960 H-80Z" fill="#8a7464" /><path d="M200 786 H960 L1100 960 H120Z" fill="#ffd58a" opacity="0.3" /><path d="M-80 870 H1680 M300 786 L180 960 M700 786 L720 960 M1100 786 L1260 960" stroke="#5b483c" strokeWidth="5" />
        {/* The door, swung in. */}
        <path d="M926 -60 H1480 V936 L926 772Z" fill="#8a5030" /><path d="M1480 -60 H1512 V946 L1480 936Z" fill={WOOD_DARK} />
        <path d="M1020 -60 V800 M1124 -60 V832 M1236 -60 V864 M1356 -60 V900" stroke={WOOD_DARK} strokeWidth="8" /><path d="M1028 -60 V802 M1132 -60 V834 M1244 -60 V866 M1364 -60 V902" stroke="#b8754a" strokeWidth="4" />
        <Grain x={940} y={-20} w={520} h={760} n={22} seed={12} o={0.22} />
        <path d="M926 62 L1480 20 V108 L926 140Z M926 604 L1480 690 V786 L926 684Z" fill={WOOD} /><path d="M926 62 L1480 20 V28 L926 70Z M926 604 L1480 690 V698 L926 612Z" fill={WOOD_LIT} />
        {range(5).map((i) => <g key={i} fill="#8a8694"><circle cx={974 + i * 112} cy={98 - i * 8} r="10" /><circle cx={974 + i * 112} cy={652 + i * 19} r="10" /></g>)}
        <path d="M900 -60 h30 V776 h-30Z" fill={WOOD_DARK} /><path d="M912 150 h90 v34 h-90Z M912 540 h90 v34 h-90Z" fill="#4c4956" />
        <path d="M1404 282 L1470 278 V352 L1404 354Z" fill="#4c4956" /><path d="M1414 290 h44 v52 h-44Z" fill="#1c1822" />
        {visible.has('door-bolt') && (
          <g>
            {/* Drawn back: the bar stops short of the door's edge. */}
            <path d="M1040 262 L1390 246 V384 L1040 380Z" fill="#4c4956" /><path d="M1040 262 L1390 246 V254 L1040 270Z" fill="#77738a" />
            <path d="M1030 302 L1350 296 V334 L1030 338Z" fill="#9a96a8" /><path d="M1030 304 L1350 298 V307 L1030 313Z" fill="#d6d3de" /><path d="M1030 330 L1350 326 V334 L1030 338Z" fill="#5e5a6c" /><ellipse cx="1350" cy="315" rx="9" ry="19" fill="#c6c3d0" />
            {[1078, 1208, 1316].map((x) => <g key={x}><path d={`M${x} 276 h34 v88 h-34Z`} fill="#6c6878" /><path d={`M${x} 276 h8 v88 h-8Z`} fill="#a5a1b2" /><circle cx={x + 17} cy="286" r="5" fill="#2e2b38" /><circle cx={x + 17} cy="354" r="5" fill="#2e2b38" /></g>)}
            <path d="M1160 318 V372" stroke="#77738a" strokeWidth="18" strokeLinecap="round" /><circle cx="1160" cy="376" r="17" fill="#9a96a8" /><circle cx="1155" cy="371" r="6" fill="#d6d3de" />
            <path d="M1254 300 q12 14 2 32 M1290 302 q8 10 4 26 M1050 318 h20" stroke="#a8582c" strokeWidth="6" fill="none" opacity="0.8" />
          </g>
        )}
        <path d="M60 786 L96 250" stroke={WOOD_LIT} strokeWidth="14" strokeLinecap="round" /><path d="M36 700 h50 l10 110 h-84Z" fill="#c9a45a" /><path d="M46 712 l-20 94 M58 712 l-8 96 M70 712 l4 96" stroke="#8a6a2c" strokeWidth="4" />
        <Glow id={id} x={0.36} y={0.4} />
      </g>
    );
  },
};

export const yardCloseups = { basket, clothesline, tank, parapet, 'lane-door': laneDoor };
