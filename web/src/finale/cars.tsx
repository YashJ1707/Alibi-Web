// The police cars, side on and facing right, with the wheels standing on y = 800.
// Both have the rear door in the same place, so that anyone can be put in either.
import type { ReactNode } from 'react';
import { BRASS, BRASS_LIT, Shadow, range } from '../scene/bits.tsx';
import { CAR, play } from './timing.ts';

export interface Parts { id: string; inside?: ReactNode; moving?: boolean }

export const DOORWAY = 'M494 692 V376 Q494 346 524 346 H706 V692Z';
export const GLASS = 'M512 484 V384 Q512 364 532 364 H692 V484Z';
export const roll = (moving?: boolean) => (moving ? play('roll', CAR.leave, CAR.to - CAR.leave, 'cubic-bezier(0.5, 0, 0.9, 0.7)') : undefined);

/** What shows through the rear door: the dark of the car, the seat, and whoever is on it. */
export function BackSeat({ id, seat, children }: { id: string; seat: string; children?: ReactNode }) {
  return (
    <g>
      <clipPath id={`${id}-doorway`}><path d={DOORWAY} /></clipPath>
      <path d={DOORWAY} fill="#191722" />
      <g clipPath={`url(#${id}-doorway)`}>
        <path d="M494 470 Q520 440 560 446 H690 V692 H494Z" fill={seat} /><path d="M494 610 H706" stroke="#191722" strokeWidth="5" opacity="0.6" />
        <path d="M494 346 H706 V500 H494Z" fill="#ffd9a0" opacity="0.13" />
        {children}
      </g>
    </g>
  );
}

/** The lamp on the roof: a glow that widens and narrows slowly as it turns. */
export function Lamp({ x, y, fill, moving, late = 0 }: { x: number; y: number; fill: string; moving?: boolean; late?: number }) {
  return (
    <g className="finale-mid" opacity="0.3" style={moving ? play('lamp', CAR.from + late, 1600, 'ease-in-out', 2) : undefined}>
      <ellipse cx={x} cy={y} rx="120" ry="34" fill={fill} opacity="0.3" /><ellipse cx={x} cy={y} rx="58" ry="20" fill={fill} opacity="0.5" />
    </g>
  );
}

/** A present-day police jeep: white, high and square, with a lamp bar. */
export function Jeep({ id, inside, moving }: Parts) {
  const white = '#e9e5dc';
  const low = '#b9b6bd';
  const blue = '#2d4a86';
  const red = '#a5382c';
  return (
    <g>
      <Shadow x={796} y={802} rx={560} ry={26} o={0.5} />
      <path d="M560 318 V304 h206 v14Z" fill="#23252e" /><path d="M566 304 q2 -28 24 -28 h68 v28Z" fill={red} /><path d="M668 304 v-28 h68 q22 0 24 28Z" fill={blue} /><path d="M584 284 h58 M682 284 h46" stroke="#fff" strokeWidth="5" opacity="0.5" strokeLinecap="round" />
      <Lamp x={612} y={286} fill="#ff8a70" moving={moving} /><Lamp x={716} y={286} fill="#8fb4ff" moving={moving} late={800} />
      <path d="M250 730 V486 L284 344 Q290 318 318 318 H906 Q934 318 948 340 L1046 478 L1282 506 Q1326 512 1330 556 V730Z" fill={white} />
      <path d="M250 730 V640 H1330 V730Z" fill={low} /><path d="M300 326 H920" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
      <path d="M306 484 L326 372 Q330 360 342 360 H470 V484Z" fill="#33425c" /><path d="M728 484 V360 H894 Q908 360 916 370 L998 484Z" fill="#33425c" />
      <path d="M340 484 L372 360 H404 L372 484Z M800 484 L836 360 H880 L844 484Z" fill="#fff" opacity="0.13" />
      {/* The driver, no more than a shape. */}
      <path d="M836 484 Q838 446 872 442 Q906 446 908 484Z M850 418 Q850 394 874 394 Q898 394 898 418 Q896 440 874 442 Q852 440 850 418Z M844 410 q4 -26 30 -26 q26 0 32 24 l12 5 q-30 6 -74 -3Z" fill="#1c2233" />
      <path d="M250 556 H1330 V588 H250Z" fill={blue} /><path d="M250 594 H1330 V604 H250Z" fill={red} />
      <path d="M718 346 V700 M1010 490 V640 M482 346 V700" stroke="#77747f" strokeWidth="4" /><path d="M732 520 h40 v10 h-40Z" fill="#4a4c57" />
      <text x="862" y="670" fontSize="58" fontWeight="700" letterSpacing="6" textAnchor="middle" fill={blue}>POLICE</text>
      <path d="M1274 528 h44 q8 20 4 44 h-48Z" fill="#fff3cf" stroke="#77747f" strokeWidth="4" /><path d="M252 520 h20 v60 h-20Z" fill={red} />
      <path d="M1296 668 h56 q10 0 10 12 v34 h-66Z M226 676 h50 v40 h-50Z" fill="#2a2c35" /><path d="M520 712 H1010 V726 H520Z" fill="#2a2c35" />
      <path d="M996 470 l28 0 v-34 h-22Z" fill="#23252e" />
      <BackSeat id={id} seat="#4a4457">{inside}</BackSeat>
      <g className="finale-hinge" style={moving ? play('shut', CAR.seated, CAR.shut - CAR.seated, 'cubic-bezier(0.6, 0, 0.9, 0.6)') : undefined}>
        <path fillRule="evenodd" d={`${DOORWAY} ${GLASS}`} fill={white} /><path d="M494 640 H706 V692 H494Z" fill={low} />
        <path d={GLASS} fill="#bcd3e6" opacity="0.06" /><path d="M530 484 L562 364 H586 L554 484Z" fill="#fff" opacity="0.13" />
        <path d="M494 556 H706 V588 H494Z" fill={blue} /><path d="M494 594 H706 V604 H494Z" fill={red} />
        <path d={`${DOORWAY} ${GLASS}`} fill="none" stroke="#77747f" strokeWidth="4" /><path d="M508 516 h42 v10 h-42Z" fill="#4a4c57" />
      </g>
      {[424, 1142].map((x) => (
        <g key={x}>
          <path d={`M${x - 104} 732 Q${x - 96} 622 ${x} 620 Q${x + 96} 622 ${x + 104} 732Z`} fill="#23252e" />
          <g className="finale-wheel" style={roll(moving)}>
            <circle cx={x} cy="726" r="76" fill="#1b1c22" /><circle cx={x} cy="726" r="68" fill="none" stroke="#33353f" strokeWidth="5" /><circle cx={x} cy="726" r="42" fill="#a6a8b1" /><circle cx={x} cy="726" r="15" fill="#4a4c57" />
            {range(5).map((i) => <path key={i} d={`M${x - 6} 712 L${x - 9} 690 h18 l-3 22Z`} fill="#5d606c" transform={`rotate(${i * 72} ${x} 726)`} />)}
          </g>
        </g>
      ))}
    </g>
  );
}

/** A black saloon of the 1930s: long bonnet, sweeping wings, running board, round lamps. */
export function Saloon({ id, inside, moving }: Parts) {
  const black = '#20212b';
  const deep = '#14151c';
  const shine = '#5c6276';
  return (
    <g>
      <Shadow x={796} y={802} rx={560} ry={26} o={0.5} />
      <path d="M612 326 v-14 h76 v14Z" fill={BRASS} /><path d="M622 312 q0 -44 28 -44 q28 0 28 44Z" fill="#4f7fc4" /><path d="M632 304 q2 -24 14 -28" stroke="#d9e8ff" strokeWidth="5" fill="none" strokeLinecap="round" />
      <Lamp x={650} y={290} fill="#9cc2ff" moving={moving} />
      {/* The spare wheel at the back, then the body. */}
      <ellipse cx="262" cy="600" rx="24" ry="70" fill={deep} stroke="#3a3d4b" strokeWidth="6" />
      <path d="M268 712 Q262 560 300 456 Q336 354 440 336 Q600 316 800 326 Q872 330 900 374 L950 484 L1222 500 Q1256 504 1258 540 V712Z" fill={black} />
      <path d="M318 440 Q352 362 446 348 Q610 330 796 340" fill="none" stroke={shine} strokeWidth="6" strokeLinecap="round" /><path d="M292 504 H956 L1216 518" fill="none" stroke={BRASS} strokeWidth="4" />
      <path d="M338 482 Q352 398 424 374 L470 366 V482Z" fill="#3c4a57" /><path d="M728 482 V364 H806 Q852 366 870 398 L908 482Z" fill="#3c4a57" /><path d="M380 482 L420 376 L444 370 L408 482Z M790 482 L824 366 L850 376 L822 482Z" fill="#fff" opacity="0.13" />
      {/* The driver, no more than a shape. */}
      <path d="M786 482 Q788 450 820 446 Q852 450 854 482Z M800 424 Q800 402 822 402 Q844 402 844 424 Q842 446 822 448 Q802 446 800 424Z M794 416 q4 -26 28 -26 q26 0 30 24 l12 5 q-30 6 -70 -3Z" fill="#141a24" />
      <path d={range(9).map((i) => `M${1010 + i * 22} 540 l-10 84`).join(' ')} stroke={deep} strokeWidth="6" /><path d={range(9).map((i) => `M${1014 + i * 22} 540 l-10 84`).join(' ')} stroke="#3a3d4b" strokeWidth="2" /><path d="M718 336 V700 M968 494 V700" stroke={deep} strokeWidth="5" /><path d="M734 526 h36" stroke="#c4ccce" strokeWidth="7" strokeLinecap="round" />
      <text x="846" y="622" fontSize="52" fontWeight="700" letterSpacing="7" textAnchor="middle" fill="#f1e6cc">POLICE</text>
      <path d="M1250 498 h22 q10 0 10 14 V692 h-32Z" fill="#c4ccce" /><path d="M1256 520 h20 M1256 540 h20 M1256 560 h20 M1256 580 h20 M1256 600 h20 M1256 620 h20 M1256 640 h20" stroke="#6a717d" strokeWidth="4" />
      <BackSeat id={id} seat="#5b3a30">{inside}</BackSeat>
      <g className="finale-hinge" style={moving ? play('shut', CAR.seated, CAR.shut - CAR.seated, 'cubic-bezier(0.6, 0, 0.9, 0.6)') : undefined}>
        <path fillRule="evenodd" d={`${DOORWAY} ${GLASS}`} fill={black} /><path d={GLASS} fill="#bcd3e6" opacity="0.06" /><path d="M530 484 L562 364 H586 L554 484Z" fill="#fff" opacity="0.12" />
        <path d="M494 504 H706" stroke={BRASS} strokeWidth="4" /><path d={`${DOORWAY} ${GLASS}`} fill="none" stroke="#3a3d4b" strokeWidth="4" /><path d="M512 526 h36" stroke="#c4ccce" strokeWidth="7" strokeLinecap="round" /><path d="M514 660 Q600 648 690 660" stroke={shine} strokeWidth="4" fill="none" opacity="0.5" />
      </g>
      {/* Wheels under the wings, and the running board between them. */}
      {[424, 1142].map((x) => (
        <g key={x} className="finale-wheel" style={roll(moving)}>
          <circle cx={x} cy="726" r="76" fill={deep} /><circle cx={x} cy="726" r="58" fill="#6d6a5c" /><circle cx={x} cy="726" r="50" fill="#23242e" />
          <path d={range(12).map((i) => `M${x} 726 L${(x + 54 * Math.cos((i * Math.PI) / 6)).toFixed(1)} ${(726 + 54 * Math.sin((i * Math.PI) / 6)).toFixed(1)}`).join(' ')} stroke="#b3ab8c" strokeWidth="4" /><circle cx={x} cy="726" r="15" fill={BRASS_LIT} />
        </g>
      ))}
      <path d="M258 716 Q268 606 390 600 Q500 598 540 706 H1010 Q1036 598 1160 596 Q1270 598 1290 700 L1264 706 Q1240 640 1150 638 Q1068 640 1042 728 H520 Q486 642 408 642 Q320 644 290 728Z" fill={deep} />
      <path d="M284 690 Q302 618 392 612 Q476 612 516 676 M1036 676 Q1068 610 1160 608 Q1238 610 1266 668" fill="none" stroke={shine} strokeWidth="5" strokeLinecap="round" /><path d="M548 710 H1006" stroke="#8b90a0" strokeWidth="4" />
      <path d="M1210 548 v44" stroke="#8b90a0" strokeWidth="8" /><circle cx="1222" cy="540" r="36" fill="#8b90a0" /><path d="M1226 506 q38 6 38 34 q0 28 -38 34Z" fill="#fff0c0" />
      <path d="M1286 690 h34 v22 h-34Z M232 690 h32 v22 h-32Z" fill="#c4ccce" />
    </g>
  );
}
