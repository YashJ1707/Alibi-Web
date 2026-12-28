// A police jeep of 1989: a flat bonnet, a canvas top, a spare wheel on the back. The rear door is where the other cars have it.
import { Shadow, range } from '../scene/bits.tsx';
import { BackSeat, DOORWAY, GLASS, Lamp, roll } from './cars.tsx';
import type { Parts } from './cars.tsx';
import { CAR, play } from './timing.ts';

const BLUE = { lit: '#47608f', base: '#2c3f68', low: '#1a2642' };
const CANVAS = { lit: '#8f835f', base: '#6f6549', low: '#453e2f' };

export function CanvasJeep({ id, inside, moving }: Parts) {
  return (
    <g>
      <Shadow x={796} y={802} rx={550} ry={26} o={0.5} />
      <path d="M626 312 v-14 h56 v14Z" fill="#23252e" /><path d="M632 298 q0 -38 22 -38 q22 0 22 38Z" fill="#b8392f" /><path d="M641 290 q1 -18 11 -22" stroke="#ffc9b8" strokeWidth="5" fill="none" strokeLinecap="round" /><Lamp x={654} y={276} fill="#ff8a70" moving={moving} />
      {/* The spare wheel, then the tub and the long flat nose. */}
      <ellipse cx="244" cy="590" rx="30" ry="82" fill="#1b1c22" stroke="#3a3c46" strokeWidth="6" /><ellipse cx="240" cy="590" rx="10" ry="30" fill="#8f929c" />
      <path d="M272 730 V500 H984 L1010 476 H1226 Q1262 480 1266 514 V730Z" fill={BLUE.base} /><path d="M272 730 V650 H1266 V730Z" fill={BLUE.low} /><path d="M276 508 H984 L1014 484 H1222" stroke={BLUE.lit} strokeWidth="7" fill="none" strokeLinecap="round" />
      {/* Canvas over hoops, laced at the sides. */}
      <path d="M272 506 V360 Q276 318 326 314 H880 Q910 316 920 340 L984 502Z" fill={CANVAS.base} /><path d="M286 352 Q296 326 334 324 H876" stroke={CANVAS.lit} strokeWidth="8" fill="none" strokeLinecap="round" /><path d="M300 330 Q330 350 324 500 M400 318 Q414 400 406 500 M470 316 V500" stroke={CANVAS.low} strokeWidth="5" fill="none" /><path d="M330 384 H456 V462 H330Z" fill="#333f4c" stroke={CANVAS.low} strokeWidth="6" /><path d="M362 462 L390 384 H412 L384 462Z" fill="#fff" opacity="0.12" /><path d={range(8).map((i) => `M${282 + i * 26} 498 l8 16`).join(' ')} stroke="#d9cfae" strokeWidth="4" strokeLinecap="round" />
      <path d="M728 500 V362 H872 Q884 362 890 374 L942 500Z" fill="#333f4c" /><path d="M908 352 L984 502" stroke="#1b1c22" strokeWidth="12" strokeLinecap="round" /><path d="M780 500 L816 362 H846 L812 500Z" fill="#fff" opacity="0.12" />
      {/* The driver, no more than a shape. */}
      <path d="M806 500 Q808 454 842 450 Q876 454 878 500Z M820 426 Q820 402 844 402 Q868 402 868 426 Q866 448 844 450 Q822 448 820 426Z M814 418 q4 -26 30 -26 q26 0 32 24 l12 5 q-30 6 -74 -3Z" fill="#161c28" />
      <text x="862" y="626" fontSize="56" fontWeight="700" letterSpacing="6" textAnchor="middle" fill="#f1e6cc">POLICE</text><path d="M718 500 V712 M996 500 V640" stroke={BLUE.low} strokeWidth="5" /><path d="M734 532 h38" stroke="#aab2bc" strokeWidth="8" strokeLinecap="round" /><path d={range(6).map((i) => `M${1044 + i * 26} 520 v56`).join(' ')} stroke={BLUE.low} strokeWidth="8" strokeLinecap="round" />
      <path d="M1244 500 h26 q8 0 8 12 V690 h-34Z" fill={BLUE.low} /><path d="M1210 528 h36 v56 h-36Z" fill="#8f929c" /><path d="M1236 520 q42 6 42 36 q0 30 -42 36Z" fill="#fff0c0" /><path d="M1258 690 h72 v28 h-72Z M224 690 h52 v28 h-52Z" fill="#8f929c" />
      <BackSeat id={id} seat="#3d3a35">{inside}</BackSeat>
      <g className="finale-hinge" style={moving ? play('shut', CAR.seated, CAR.shut - CAR.seated, 'cubic-bezier(0.6, 0, 0.9, 0.6)') : undefined}>
        <path fillRule="evenodd" d={`${DOORWAY} ${GLASS}`} fill={CANVAS.base} /><path d="M494 500 H706 V692 H494Z" fill={BLUE.base} /><path d="M494 650 H706 V692 H494Z" fill={BLUE.low} /><path d="M494 506 H706" stroke={BLUE.lit} strokeWidth="6" />
        <path d={GLASS} fill="#bcd3e6" opacity="0.06" /><path d="M530 484 L562 364 H586 L554 484Z" fill="#fff" opacity="0.12" /><path d={`${DOORWAY} ${GLASS}`} fill="none" stroke="#1a1f2e" strokeWidth="4" /><path d="M512 530 h38" stroke="#aab2bc" strokeWidth="8" strokeLinecap="round" />
      </g>
      {[424, 1142].map((x) => (
        <g key={x}>
          <path d={`M${x - 116} 700 V640 Q${x - 110} 612 ${x - 70} 610 H${x + 70} Q${x + 110} 612 ${x + 116} 640 V700Z`} fill={BLUE.low} /><path d={`M${x - 104} 632 Q${x - 96} 618 ${x - 66} 618 H${x + 66}`} stroke={BLUE.lit} strokeWidth="5" fill="none" strokeLinecap="round" />
          <g className="finale-wheel" style={roll(moving)}><circle cx={x} cy="726" r="76" fill="#17181d" /><circle cx={x} cy="726" r="70" fill="none" stroke="#3a3c46" strokeWidth="9" strokeDasharray="13 9" /><circle cx={x} cy="726" r="42" fill="#8f929c" /><circle cx={x} cy="726" r="17" fill="#4a4c57" />{range(5).map((i) => <circle key={i} cx={(x + 29 * Math.cos((i * Math.PI * 2) / 5)).toFixed(1)} cy={(726 + 29 * Math.sin((i * Math.PI * 2) / 5)).toFixed(1)} r="5" fill="#33353f" />)}</g>
        </g>
      ))}
      {/* Red mud, thrown up as far as the doors. */}
      <path d="M300 730 q40 -34 60 -4 q50 -40 90 0 M560 726 q30 -26 60 0 q40 -34 90 2 q50 -26 80 0 q40 -30 90 2 M1190 724 q40 -34 70 0" stroke="#a8482c" strokeWidth="13" fill="none" opacity="0.75" strokeLinecap="round" /><path d="M536 712 H1020 V726 H536Z" fill="#17181d" />
    </g>
  );
}
