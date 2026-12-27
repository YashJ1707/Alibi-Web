// The clickable things. Every prop is drawn and highlighted the same way.
import type { KeyboardEvent } from 'react';
import type { Area } from './art.ts';
import type { Point } from './types.ts';

export function Hotspot({ area, label, tag, exit, done, disabled, delay, big = 1, onPick, onFocus }: {
  area: Area; label: string; tag: string; exit: boolean;
  /** Looked at: it no longer glints, and is ticked. Exits leave it out. */
  done?: boolean; disabled: boolean; delay: number;
  /** Makes the name and the tick this much larger, where the drawing itself is shown small. */
  big?: number;
  onPick(at: Point): void; onFocus(at: Point): void;
}) {
  const { x, y, w, h } = area;
  const at = { x: x + w / 2, y: y + h / 2 };
  const tagWidth = Math.round((tag.length * 11.5 + (exit ? 62 : 34)) * big);
  // Exit labels are always showing, so they keep further in from the edges of a narrower window.
  const [from, to] = exit ? [170, 1430] : [44, 1556];
  const tagX = Math.min(to - tagWidth, Math.max(from, at.x - tagWidth / 2));
  // Above the thing where there is room, otherwise just inside its top edge.
  const tagY = y > 150 ? y - 6 - 32 * big - (area.lift ?? 0) : y + 8;
  const key = (e: KeyboardEvent) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    if (!disabled) onPick(at);
  };
  return (
    <g className={`hot ${exit ? 'hot-exit' : 'hot-prop'}`} role="button" tabIndex={disabled ? -1 : 0} aria-label={label}
      aria-disabled={disabled || undefined} onClick={disabled ? undefined : () => onPick(at)} onKeyDown={key} onFocus={() => onFocus(at)}>
      <rect className="hot-area" x={x} y={y} width={w} height={h} fill="#000" fillOpacity="0" />
      <g className="hot-glow" fill="none" stroke="#ffcf6b" pointerEvents="none">
        <rect x={x} y={y} width={w} height={h} rx="34" strokeWidth="18" opacity="0.14" />
        <rect x={x} y={y} width={w} height={h} rx="34" strokeWidth="8" opacity="0.3" />
        <rect x={x} y={y} width={w} height={h} rx="34" strokeWidth="2.5" />
      </g>
      {done === false && (
        <g transform={`translate(${x + w * 0.74} ${y + h * 0.24})`} pointerEvents="none">
          <path className="glint" style={{ animationDelay: `${delay}s` }} d="M0 -15 Q2 -2 15 0 Q2 2 0 15 Q-2 2 -15 0 Q-2 -2 0 -15Z" fill="#fff3c9" />
        </g>
      )}
      {done && (
        <g className="hot-done" transform={`translate(${x + w - 24} ${y + 24}) scale(${big})`} pointerEvents="none">
          <circle r="15" fill="#171228" fillOpacity="0.82" stroke="#e3a72f" strokeWidth="1.5" />
          <path d="M-7 0 L-2 6 L7 -6" fill="none" stroke="#fbeecb" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
      <g className="hot-tag" pointerEvents="none">
        {exit && Math.abs(tagX + tagWidth / 2 - at.x) > 50 && (
          // A label pushed off its door points back at it.
          <path d={`M${at.x < tagX + tagWidth / 2 ? tagX + 14 : tagX + tagWidth - 14} ${tagY + 30} L${Math.min(at.x, x + w - 20)} ${y + 22}`} stroke="#e3a72f" strokeWidth="3" strokeLinecap="round" />
        )}
        <rect x={tagX} y={tagY} width={tagWidth} height={32 * big} rx={16 * big} fill="#171228" fillOpacity="0.9" stroke="#e3a72f" strokeWidth="1.5" />
        <text x={tagX + tagWidth / 2 - (exit ? 12 : 0)} y={tagY + 22 * big} textAnchor="middle" fontSize={20 * big} fill="#fbeecb">{tag}</text>
        {exit && <path d={`M${tagX + tagWidth - 30} ${tagY + 16} h14 m-6 -6 l6 6 l-6 6`} stroke="#e3a72f" strokeWidth="2.5" fill="none" />}
      </g>
    </g>
  );
}
