// The case closed: press bulbs, case papers settling on the desk, a few brass flecks, the photograph and the seal.
import type { CSSProperties } from 'react';
import { measure } from '../exhibits/words.ts';
import { BRASS, BRASS_LIT, range } from '../scene/bits.tsx';
import { Pair } from './Arrest.tsx';
import type { Walk } from './Arrest.tsx';
import { DeskTop, scrawl } from './Desk.tsx';
import { Rain } from './outside.tsx';
import { Seal } from './Seal.tsx';
import { CLOSED, FLASHES, SCENE_MS, play } from './timing.ts';

/** Small, soft and local, at the cameras: never a flash of the whole picture. */
export function Flashes({ id }: { id: string }) {
  const at = [[330, 640], [1290, 620], [628, 792], [420, 200]];
  return (
    <g>
      <radialGradient id={`${id}-bulb`}><stop offset="0" stopColor="#fff8e4" /><stop offset="0.25" stopColor="#ffeec4" stopOpacity="0.7" /><stop offset="1" stopColor="#ffe2a8" stopOpacity="0" /></radialGradient>
      {FLASHES.map((ms, i) => <circle key={ms} className="finale-gone finale-flash" cx={at[i]![0]} cy={at[i]![1]} r="105" fill={`url(#${id}-bulb)`} style={play('flash', ms, 480, 'ease-out')} />)}
    </g>
  );
}

const PAPERS = [[196, 236, -14], [1392, 214, 11], [262, 664, 17], [1330, 610, -9], [958, 826, 6], [610, 838, -12], [946, 74, -7]];

/** They come to rest around the middle, where the photograph and the seal will be. */
export function Drift() {
  const slip = (i: number, spin: number): CSSProperties => ({ '--sway': `${i % 2 ? 90 : -80}px`, '--spin': `${spin}deg` } as CSSProperties);
  return (
    <g className="finale-drift">
      {PAPERS.map(([x, y, turn], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${turn})`}>
          <g style={{ ...slip(i, i % 2 ? 26 : -30), ...play('paper', 5250 + i * 110, SCENE_MS - 5250 - 770, 'cubic-bezier(0.3, 0.4, 0.5, 1)') }}>
            <path d="M-72 -94 H80 V102 H-72Z" fill="#0b0714" opacity="0.28" /><path d="M-78 -100 H74 V96 H-78Z" fill={i % 3 ? '#f1e6cc' : '#e4d5b2'} />
            <path d="M-34 -76 H34" stroke="#594a37" strokeWidth="6" opacity="0.6" /><path d={range(6).map((r) => scrawl(-60, -40 + r * 23, r === 5 ? 40 : 92, r + i)).join(' ')} fill="none" stroke="#594a37" strokeWidth="2" opacity="0.6" />
          </g>
        </g>
      ))}
      {range(24).map((i) => (
        <g key={i} transform={`translate(${40 + ((i * 397) % 1530)} ${50 + ((i * 263) % 800)})`}>
          <g style={{ ...slip(i, 160 + (i % 5) * 60), ...play('fleck', 5300 + (i % 8) * 90, 1950, 'cubic-bezier(0.3, 0.5, 0.6, 1)') }}><path d="M-8 -3 L7 -4 L8 3 L-7 4Z" fill={i % 3 ? BRASS : BRASS_LIT} transform={`rotate(${(i * 47) % 180})`} /></g>
        </g>
      ))}
    </g>
  );
}

/** The picture the papers took: the convict in handcuffs, the constable and the car. */
function Photograph({ id, name, ...walk }: Walk & { id: string; name: string | null }) {
  const size = name === null ? 0 : Math.min(32, (32 * 340) / Math.max(1, measure(name, 32, 'serif')));
  return (
    <g>
      <path d="M-196 -262 H212 V294 H-196Z" fill="#0b0714" opacity="0.4" /><path d="M-206 -276 H206 V282 H-206Z" fill="#f6efdf" />
      <clipPath id={`${id}-print`}><path d="M-186 -256 H186 V222 H-186Z" /></clipPath>
      <g clipPath={`url(#${id}-print)`}>
        <g transform="translate(-640 -436) scale(0.86)">{walk.art.outside(`${id}-out`)}<g transform="translate(-176 -40)">{walk.art.car({ id: `${id}-car` })}</g></g>
        <path d="M-186 -256 H186 V222 H-186Z" fill="#1c1233" opacity="0.25" />
        <g transform="translate(-196 -240) scale(1.12)"><Pair {...walk} /></g>
        {walk.art.rain && <g transform="translate(-200 -260) scale(0.5)"><Rain /></g>}
        <path d="M-186 -256 H186 V222 H-186Z" fill="#c98a2e" opacity="0.08" />
      </g>
      <path d="M-186 -256 H186 V222 H-186Z" fill="none" stroke="#8a7a5c" strokeWidth="2" />
      {name !== null && <text y="262" fontSize={size} textAnchor="middle" fill="#2a2118">{name}</text>}
      <path d="M-20 -300 v52 q0 14 14 14 q14 0 14 -14 v-60 q0 -22 -20 -22 q-20 0 -20 22 v66" fill="none" stroke="#8b90a0" strokeWidth="6" strokeLinecap="round" />
    </g>
  );
}

/** The desk with the case file on it, then what falls, the photograph, and the seal over everything. */
export function CaseClosed({ id, name, word, ...walk }: Walk & { id: string; name: string | null; word: string }) {
  return (
    <g>
      <g className="finale-desk" style={play('in', CLOSED.from, 260, 'linear')}>
        <DeskTop id={`${id}-top`} />
        <path d="M372 98 H1250 V812 H372Z" fill="#0b0714" opacity="0.35" /><path d="M356 84 H620 l22 -34 h170 l22 34 H1236 V796 H356Z" fill="#b98f55" /><path d="M380 110 H1212 V776 H380Z" fill="#cfa869" /><path d="M796 110 V776" stroke="#a37a43" strokeWidth="5" />
        <path d="M826 134 H1190 V752 H826Z" fill="#f1e6cc" /><path d="M900 176 H1116" stroke="#594a37" strokeWidth="9" opacity="0.6" /><path d={range(12).map((i) => scrawl(856, 226 + i * 42, 280, i + 1)).join(' ')} fill="none" stroke="#594a37" strokeWidth="2.6" opacity="0.5" />
      </g>
      <Drift />
      <g className="finale-photo"><g className="finale-mid" style={play('lay', CLOSED.photo, 420, 'cubic-bezier(0.2, 0.7, 0.3, 1)')}><Photograph id={`${id}-photo`} name={name} {...walk} /></g></g>
      <g className="finale-seal"><g className="finale-mid" style={play('seal', CLOSED.seal - 230, 330, 'ease-in')}><Seal over={['CASE', 'CLOSED']} word={word} /></g></g>
    </g>
  );
}
