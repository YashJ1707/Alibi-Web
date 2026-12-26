// A plain room for a place this house has no drawing of.
import type { Area, Place } from '../art.ts';
import { Box, Floor, Room, Shadow, WOOD, WOOD_DARK, WOOD_LIT } from '../bits.tsx';
import { mix } from '../light.ts';

export function fallback(propIds: string[], exitIds: string[]): Place {
  // Doors along the back wall; small things on the floor, eight to a row, a second row in front.
  const props = Object.fromEntries(propIds.map((id, i): [string, Area] => [id, { x: 100 + (i % 8) * 180, y: 630 + Math.floor(i / 8) * 120, w: 140, h: 110 }]));
  const exits = Object.fromEntries(exitIds.map((id, i): [string, Area] => [id, { x: 120 + i * 290, y: 460, w: 200, h: 150 }]));
  return {
    props,
    exits,
    paint: (light, id) => ({
      back: (
        <g>
          <Room id={id} left={90} right={1510} top={80} bottom={610} wall={mix('#4a3d55', '#c9a585', light)} wallLow={mix('#3a2f45', '#a8805f', light)}
            side={mix('#2f2739', '#8a664e', light)} ceiling={mix('#211a2c', '#4a3226', light)} />
          <Floor id={id} y={610} far={mix('#38304a', '#8f735f', light)} near={mix('#221c30', '#5d473c', light)} line="#1a1424" />
        </g>
      ),
      mid: (
        <g>
          {Object.entries(exits).map(([key, a]) => <path key={key} d={`M${a.x + 40} ${a.y + 150} v-100 q60 -60 120 0 v100Z`} fill={WOOD_DARK} />)}
          {Object.entries(props).map(([key, a]) => (
            <g key={key}>
              <Shadow x={a.x + 70} y={a.y + 100} rx={64} />
              <Box x={a.x + 20} y={a.y + 44} w={100} h={56} front={WOOD} top={WOOD_LIT} side={WOOD_DARK} />
            </g>
          ))}
        </g>
      ),
    }),
  };
}
