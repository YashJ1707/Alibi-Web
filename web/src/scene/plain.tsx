// Stand-ins for a cover, or the inside of a thing, that nobody has drawn.
import type { Area, CloseUpArt } from './art.ts';
import { Box, BRASS, range, Shadow, WOOD, WOOD_DARK, WOOD_LIT } from './bits.tsx';

/** A house at night with one window lit. */
export function PlainCover({ id }: { id: string }) {
  return (
    <g>
      <linearGradient id={`${id}-night`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#0d1122" />
        <stop offset="1" stopColor="#3a3358" />
      </linearGradient>
      <rect width="1600" height="900" fill={`url(#${id}-night)`} />
      <circle cx="1290" cy="170" r="58" fill="#f1e6cc" opacity="0.85" />
      <path d="M0 720 Q500 660 900 710 T1600 690 V900 H0Z" fill="#171b30" />
      <path d="M420 760 V430 H1180 V760Z" fill="#252b47" />
      <path d="M360 440 L800 230 L1240 440Z" fill="#1b2038" />
      {range(4).map((i) => (
        <g key={i}>
          <rect x={490 + i * 175} y="500" width="95" height="120" rx="6" fill={i === 2 ? '#ffc46b' : '#10152a'} />
          <path d={`M${537 + i * 175} 500 v120 M${490 + i * 175} 560 h95`} stroke="#1b2038" strokeWidth="7" />
        </g>
      ))}
      <path d="M0 850 Q800 790 1600 850 V900 H0Z" fill="#0d1122" />
    </g>
  );
}

/** Five to a row, so that everything stays inside the picture and apart. */
export const spare = (i: number, y: number): Area => ({ x: 120 + (i % 5) * 290, y: y + Math.floor(i / 5) * 190, w: 200, h: 150 });

/** A bare table with a box on it for each thing in sight. */
export function plainCloseUp(visibleIds: string[]): CloseUpArt {
  const areas = Object.fromEntries(visibleIds.map((id, i): [string, Area] => [id, spare(i, 330)]));
  return {
    areas,
    paint: (_, id) => (
      <g>
        <linearGradient id={`${id}-table`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={WOOD} />
          <stop offset="1" stopColor={WOOD_LIT} />
        </linearGradient>
        <rect width="1600" height="900" fill="#211a2c" />
        <path d="M150 230 H1450 L1600 900 H0Z" fill={`url(#${id}-table)`} />
        <path d="M112 400 H1488 M74 570 H1526 M36 740 H1564" stroke={WOOD_DARK} strokeWidth="4" opacity="0.5" />
        {Object.entries(areas).map(([key, a]) => (
          <g key={key}>
            <Shadow x={a.x + 100} y={a.y + 138} rx={92} />
            <Box x={a.x + 25} y={a.y + 50} w={150} h={88} front={BRASS} top="#e0b160" side={WOOD_DARK} />
          </g>
        ))}
      </g>
    ),
  };
}
