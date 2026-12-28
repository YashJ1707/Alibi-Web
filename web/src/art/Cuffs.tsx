// Both hands held in front in a pair of handcuffs, in whatever sleeves the person wears.
import { Hand, LAMP, SHADE } from './parts.tsx';
import type { Sleeves } from './parts.tsx';

const STEEL = '#c3cad3';
const STEEL_LIT = '#f7f9fb';
const STEEL_DARK = '#2b303b';

/** One bracelet round a wrist, drawn across an arm that runs along x. */
function Bracelet() {
  return (
    <g>
      <rect x="-6.5" y="-11.5" width="13" height="23" rx="5" fill={STEEL_DARK} />
      <rect x="-4.6" y="-10" width="9.2" height="20" rx="3.6" fill={STEEL} />
      <path d="M-2.2 -8 V5" stroke={STEEL_LIT} strokeWidth="2.6" strokeLinecap="round" />
      <path d="M2.8 -8 V8" stroke="#7d8695" strokeWidth="1.8" strokeLinecap="round" />
    </g>
  );
}

/** The left arm of the drawing: down to a bent elbow, then in towards the middle. */
function Arm({ skin, cloth, s, wrist, lit }: { skin: string; cloth: string; s: Sleeves; wrist: { x: number; y: number }; lit: boolean }) {
  const { y, out } = s;
  const elbow = { x: out + 5, y: y + 122 };
  const dx = wrist.x - elbow.x;
  const dy = wrist.y - elbow.y;
  const long = Math.hypot(dx, dy);
  const turn = (Math.atan2(dy, dx) * 180) / Math.PI;
  const end = s.to === 'wrist' ? long - 5 : s.to === 'forearm' ? long * 0.5 : 9;
  const half = (at: number) => 12 - (4.2 * at) / long;
  return (
    <g>
      <path d={`M88 ${y} C${out + 12} ${y + 1} ${out + 1} ${y + 10} ${out} ${y + 26} C${out - 4} ${y + 58} ${out - 7} ${y + 92} ${out - 7} ${y + 118} Q${out - 4} ${y + 136} ${out + 9} ${y + 134} L${out + 21} ${y + 112} C${out + 23} ${y + 84} 88 ${y + 58} 94 ${y + 36}Z`} fill={cloth} />
      <g transform={`translate(${wrist.x} ${wrist.y}) rotate(${(turn - 90) * 0.55})`}><Hand x={0} y={0} side={-1} skin={s.glove ?? skin} /></g>
      <g transform={`translate(${elbow.x} ${elbow.y}) rotate(${turn})`}>
        <path d={`M0 -11 L${long + 3} -7.6 V7.6 L0 12 Q-11 10 -11 0 Q-11 -10 0 -11Z`} fill={skin} />
        <path d={`M0 -${half(0)} L${end} -${half(end)} V${half(end)} L0 ${half(0)} Q-12 11 -12 0 Q-12 -11 0 -${half(0)}Z`} fill={cloth} />
        <path d={`M4 9 L${long - 6} 5.6`} stroke={SHADE} strokeWidth="5" opacity="0.22" strokeLinecap="round" />
        <path d={`M-4 -11 Q6 -13 ${Math.max(end, 14)} -${half(end)}`} fill="none" stroke={SHADE} strokeWidth="1.8" opacity="0.5" strokeLinecap="round" />
        <path d={`M${end} -${half(end) + 0.4} V${half(end) + 0.4}`} stroke={s.trim} strokeWidth="3.6" strokeLinecap="round" />
      </g>
      {lit && <path d={`M${out + 14} ${y + 6} C${out + 6} ${y + 14} ${out + 4} ${y + 24} ${out + 3} ${y + 34} C${out} ${y + 62} ${out - 3} ${y + 90} ${out - 3} ${y + 108}`} fill="none" stroke={LAMP} strokeWidth="3" opacity="0.32" strokeLinecap="round" />}
      <g transform={`translate(${wrist.x} ${wrist.y}) rotate(${turn})`}><Bracelet /></g>
    </g>
  );
}

export function CuffedArms({ skin, skinDark, sleeves }: { skin: string; skinDark: string; sleeves: Sleeves }) {
  const wrist = { x: 98, y: sleeves.y + 168 };
  return (
    <g className="cuffs">
      <Arm skin={skin} cloth={sleeves.lit} s={sleeves} wrist={wrist} lit />
      <g transform="translate(240 0) scale(-1 1)"><Arm skin={skin} cloth={sleeves.dark} s={sleeves} wrist={wrist} lit={false} /></g>
      <path d={`M${142 + 8} ${wrist.y - 12} L${240 - sleeves.out - 12} ${sleeves.y + 134}`} stroke={skinDark} strokeWidth="3" opacity="0.35" strokeLinecap="round" />
      {/* The chain between them. */}
      {[[108.5, 3, 24], [116.2, 6, 8], [123.8, 6, -8], [131.5, 3, -24]].map(([x, dy, r]) => (
        <g key={x} transform={`translate(${x} ${wrist.y + dy!}) rotate(${r})`} fill="none">
          <ellipse rx="5.6" ry="3.9" stroke={STEEL_DARK} strokeWidth="5" />
          <ellipse rx="5.6" ry="3.9" stroke={STEEL_LIT} strokeWidth="2.3" />
        </g>
      ))}
    </g>
  );
}
