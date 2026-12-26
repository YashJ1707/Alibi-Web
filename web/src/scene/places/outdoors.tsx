// Bits of the outdoor walls shared by the washing area and the back passage.
import { range } from '../bits.tsx';

/** A few bare bricks showing through old plaster. */
export function Bricks({ x, y, cols, rows, fill }: { x: number; y: number; cols: number; rows: number; fill: string }) {
  return (
    <g fill={fill}>
      {range(rows).map((r) => range(cols - (r % 3)).map((c) => <path key={`${r}-${c}`} d={`M${x + c * 46 + (r % 2) * 23} ${y + r * 22} h42 v18 h-42Z`} opacity={0.5 + ((r + c) % 3) * 0.16} />))}
    </g>
  );
}
