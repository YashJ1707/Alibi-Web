import { FONTS, measure } from './words.ts';
import type { Block, Setting } from './words.ts';

/** The words of a block. In a thumbnail they are too small to read, so they become strokes. */
export function Writing({ block, setting, strokes }: { block: Block; setting: Setting; strokes: boolean }) {
  const { x, y, w, font, fill, bold, align = 'start', turn } = block;
  const { size, rows } = setting;
  const from = align === 'start' ? 0 : align === 'middle' ? w / 2 : w;
  return (
    <g transform={`translate(${x} ${y})${turn ? ` rotate(${turn})` : ''}`}>
      {strokes
        ? rows.map((row, i) => {
          const long = Math.min(w, measure(row.text, size, font));
          return <path key={i} d={`M${from - (align === 'start' ? 0 : align === 'middle' ? long / 2 : long)} ${row.y - size * 0.3} h${long}`} stroke={fill} strokeWidth={size * (bold ? 0.5 : 0.36)} opacity="0.7" />;
        })
        : rows.map((row, i) => (
          <text key={i} x={from} y={row.y} fontSize={size} fontFamily={FONTS[font].family} fontWeight={bold ? 700 : 400} fill={fill} textAnchor={align}>{row.text}</text>
        ))}
    </g>
  );
}
