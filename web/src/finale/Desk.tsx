// The first shot: the paper that settles it. Handwriting is strokes only, so nothing on it can be read.
import { BRASS, BRASS_LIT, WOOD, WOOD_DARK, WOOD_LIT, range } from '../scene/bits.tsx';
import { DESK, play } from './timing.ts';

const INK = '#27324f';
const SIGNATURE = 'M664 606 C676 566 700 540 704 562 C706 590 676 628 688 622 C708 610 716 584 726 588 C732 594 720 616 732 612 C746 606 748 584 758 588 C764 594 752 616 766 612 C784 604 790 556 800 552 C808 554 790 612 802 614 C818 612 822 586 834 590 C842 596 830 616 846 612 C866 604 868 584 880 588 C888 594 876 614 896 610 C916 606 930 594 944 586';

/** A desk from above, lit from the left. */
export function DeskTop({ id }: { id: string }) {
  return (
    <g>
      <linearGradient id={`${id}-desk`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={WOOD_LIT} /><stop offset="0.5" stopColor={WOOD} /><stop offset="1" stopColor={WOOD_DARK} /></linearGradient>
      <radialGradient id={`${id}-pool`} cx="0.42" cy="0.4" r="0.72"><stop offset="0" stopColor="#ffd590" stopOpacity="0.34" /><stop offset="0.55" stopColor="#1c1233" stopOpacity="0.1" /><stop offset="1" stopColor="#120b1c" stopOpacity="0.72" /></radialGradient>
      <rect x="-80" y="-60" width="1760" height="1020" fill={`url(#${id}-desk)`} />
      <path d={range(7).map((i) => `M-80 ${60 + i * 134} H1680`).join(' ')} stroke={WOOD_DARK} strokeWidth="4" opacity="0.55" /><path d={range(16).map((i) => `M${(i * 263) % 1500} ${20 + i * 56} q120 ${i % 2 ? 12 : -10} 260 0`).join(' ')} stroke={WOOD_DARK} strokeWidth="2.5" opacity="0.35" fill="none" />
      <rect x="-80" y="-60" width="1760" height="1020" fill={`url(#${id}-pool)`} />
    </g>
  );
}

/** A row of joined-up writing from x to about x + w. */
export const scrawl = (x: number, y: number, w: number, seed: number): string => {
  let at = x;
  let d = '';
  for (let word = 0; at < x + w; word += 1) {
    const n = 3 + ((word * 5 + seed * 3) % 5);
    if (word > 0 && at + n * 12 > x + w) break;
    d += `M${at} ${y} ${range(n).map((i) => `q4 ${-7 - ((i * 7 + seed + word) % 4) * 3} 7 -1 q2 4 5 1`).join(' ')} `;
    at += n * 12 + 13;
  }
  return d;
};

/** A steel-nibbed pen whose point is at the origin. */
function Pen() {
  return (
    <g transform="rotate(38)">
      <path d="M10 26 L70 -220 L92 -212 L24 32Z" fill="#0b0714" opacity="0.25" transform="translate(22 14)" />
      <path d="M0 0 L-9 -34 Q0 -44 9 -34Z" fill={BRASS_LIT} /><path d="M0 -4 V-30" stroke="#7a5220" strokeWidth="1.8" /><path d="M-10 -34 H10 L14 -84 H-14Z" fill="#17131a" /><path d="M-14 -84 H14 V-94 H-14Z" fill={BRASS} /><path d="M-14 -94 H14 L15 -250 Q0 -270 -15 -250Z" fill="#6b2a22" /><path d="M-8 -100 V-246" stroke="#c0705a" strokeWidth="4" strokeLinecap="round" /><path d="M-15 -168 H15 V-178 H-15Z" fill={BRASS} />
    </g>
  );
}

export function Statement({ id }: { id: string }) {
  return (
    <g>
      <DeskTop id={id} />
      <g transform="rotate(-2 800 420)">
        <path d="M596 82 H1040 V790 H596Z" fill="#0b0714" opacity="0.35" /><path d="M612 50 H1024 V774 H612Z" fill="#ddcda8" transform="rotate(2.5 800 420)" /><path d="M584 60 H1020 V770 H584Z" fill="#f4ead2" />
        <path d="M696 110 H908" stroke={INK} strokeWidth="11" opacity="0.75" /><path d="M740 134 H864" stroke={INK} strokeWidth="5" opacity="0.5" /><path d="M640 60 V770" stroke="#c98a80" strokeWidth="2" />
        <path d={range(9).map((i) => scrawl(662, 200 + i * 37, i === 8 ? 150 : 300, i + 2)).join(' ')} fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" opacity="0.8" />
        <path d="M656 634 H966" stroke="#8a7a5c" strokeWidth="2.5" />
        <path d={SIGNATURE} pathLength="1" strokeDasharray="1" fill="none" stroke={INK} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" style={play('write', DESK.mark, 950, 'linear')} />
        <g style={{ offsetPath: `path('${SIGNATURE}')`, offsetRotate: '0deg', offsetDistance: '100%', ...play('follow', DESK.mark, 950, 'linear') }}><Pen /></g>
      </g>
    </g>
  );
}

export function ChargeSheet({ id }: { id: string }) {
  return (
    <g>
      <DeskTop id={id} />
      <g transform="rotate(1.5 800 420)">
        <path d="M598 82 H1042 V790 H598Z" fill="#0b0714" opacity="0.35" /><path d="M580 56 H1020 V770 H580Z" fill="#efe3c6" /><path d="M596 72 H1004 V754 H596Z" fill="none" stroke="#6d5f4b" strokeWidth="3" />
        <path d="M690 112 H910" stroke="#2a2118" strokeWidth="13" opacity="0.8" /><path d="M596 144 H1004 M596 212 H1004 M596 280 H1004 M596 640 H1004 M800 144 V280 M740 640 V754" stroke="#6d5f4b" strokeWidth="2.5" />
        <path d="M612 164 h70 M816 164 h84 M612 232 h92 M816 232 h60 M612 662 h74 M756 662 h94" stroke="#6d5f4b" strokeWidth="6" />
        <path d={[scrawl(616, 198, 140, 3), scrawl(820, 198, 130, 5), scrawl(616, 266, 120, 7), scrawl(820, 266, 140, 2), ...range(8).map((i) => scrawl(622, 326 + i * 40, 330, i + 4)), scrawl(618, 720, 80, 1), scrawl(766, 724, 190, 6)].join(' ')} fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" opacity="0.75" />
      </g>
      <g transform="translate(800 470) rotate(-9)" style={play('in', DESK.mark, 60, 'linear')} fill="none" stroke="#a3271d">
        <rect x="-190" y="-58" width="380" height="116" rx="8" strokeWidth="9" /><rect x="-176" y="-44" width="352" height="88" rx="4" strokeWidth="3" />
        <text y="25" fontSize="70" fontWeight="700" textAnchor="middle" textLength="318" lengthAdjust="spacingAndGlyphs" fill="#a3271d" stroke="none">CHARGED</text>
      </g>
      {/* The rubber stamp, seen as it comes down. */}
      <g style={play('stamp', DESK.mark - 330, 920, 'cubic-bezier(0.5, 0, 0.7, 1)')}>
        <g transform="translate(800 470) rotate(-9)">
          <path d="M-206 -50 H206 V82 H-206Z" fill="#0b0714" opacity="0.35" /><path d="M-204 -64 H204 V60 H-204Z" fill={WOOD_DARK} /><path d="M-204 -64 H204 V38 H-204Z" fill={WOOD_LIT} /><path d="M-190 -52 H190" stroke="#c08a58" strokeWidth="5" strokeLinecap="round" />
          <ellipse cy="-10" rx="66" ry="30" fill={WOOD_DARK} /><path d="M-30 -14 Q-44 -90 -56 -136 H56 Q44 -90 30 -14 Q0 4 -30 -14Z" fill={WOOD} /><ellipse cy="-146" rx="64" ry="46" fill={WOOD_LIT} /><path d="M-40 -160 Q-20 -182 14 -180" stroke="#d9a878" strokeWidth="7" fill="none" strokeLinecap="round" />
        </g>
      </g>
    </g>
  );
}
