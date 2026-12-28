// The walk to the car and the drive away. Whoever is arrested is drawn from their look alone.
import type { ReactNode } from 'react';
import { FullBody } from '../art/Portrait.tsx';
import type { ArrestArt } from '../scene/art.ts';
import { PlainCover } from '../scene/plain.tsx';
import { range } from '../scene/bits.tsx';
import { Jeep } from './cars.tsx';
import { Officer } from './Officer.tsx';
import { Rain } from './outside.tsx';
import { CAR, WALK, play } from './timing.ts';

/** For a case with no street of its own. */
export const plainArrest: ArrestArt = { outside: (id) => <PlainCover id={id} />, car: (parts) => <Jeep {...parts} />, uniform: 'modern' };

export interface Walk { art: ArrestArt; look: string | null; quiet: boolean }

/** The convict in handcuffs: head down if they confessed, stiff and upright if not. */
function Convict({ look, quiet }: { look: string; quiet: boolean }) {
  return <g className={quiet ? 'finale-bowed' : 'finale-stiff'}><FullBody look={look} mood={quiet ? 'sad' : 'angry'} cuffed /></g>;
}

/** The two of them side by side, 402 wide, a hand on the convict's arm. */
export function Pair({ art, look, quiet, moving = false }: Walk & { moving?: boolean }) {
  const step = (late: number): React.CSSProperties | undefined => (moving ? play(quiet ? 'trudge' : 'march', WALK.from + late, quiet ? 1100 : 480, 'ease-in-out', quiet ? 2 : 5) : undefined);
  return (
    <g>
      {look !== null && <g className="finale-feet" style={step(0)}><Convict look={look} quiet={quiet} /></g>}
      <g transform="translate(162 0)"><g className="finale-feet" style={moving ? play('march', WALK.from + 90, 550, 'ease-in-out', 4) : undefined}><Officer uniform={art.uniform} reach /></g></g>
    </g>
  );
}

export function WalkShot({ id, ...walk }: Walk & { id: string }) {
  return (
    <g className="finale-shot" style={play('show', WALK.from, WALK.to - WALK.from, 'linear')}>
      <g style={play('street', WALK.from, WALK.to - WALK.from, 'linear')}><g transform="translate(-280 -190) scale(1.35)">{walk.art.outside(id)}</g></g>
      <rect width="1600" height="900" fill="#1c1233" opacity="0.2" />
      <g style={play('along', WALK.from, WALK.to - WALK.from, 'linear')}><g transform="translate(546 62) scale(1.56)"><Pair {...walk} moving /></g></g>
      {walk.art.rain && <Rain moving />}
    </g>
  );
}

/** Someone from the papers, from behind, with a camera held up. The bulb is at the origin. */
function Press({ x, y, s, hat }: { x: number; y: number; s: number; hat: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill="#15121f">
      <path d="M-170 330 Q-168 190 -96 168 Q-60 150 -20 168 Q46 190 48 330Z" /><path d="M-92 110 Q-92 58 -56 58 Q-20 58 -20 110 Q-22 160 -56 164 Q-90 160 -92 110Z" />
      {hat && <path d="M-124 88 Q-56 70 12 88 Q6 102 -56 98 Q-118 102 -124 88Z M-96 84 Q-94 30 -56 32 Q-18 30 -16 84Z" />}
      <path d="M20 200 L40 90 L62 96 L50 220Z" /><path d="M-14 26 H62 V96 H-14Z" /><path d="M10 26 V8 H-4 V-10 H18 V26Z" /><path d="M-16 28 H60" stroke="#6d6680" strokeWidth="4" />
    </g>
  );
}

const SEAT = 'translate(510 362) scale(0.75)';

export function CarShot({ id, ...walk }: Walk & { id: string }) {
  const { art, look, quiet } = walk;
  const convict: ReactNode = look !== null && <g transform={SEAT}><Convict look={look} quiet={quiet} /></g>;
  return (
    <g className="finale-shot" style={play('show', CAR.from, CAR.to - CAR.from, 'linear')}>
      <g className="finale-by-car">
        {art.outside(id)}
        <g style={play('leave', CAR.leave, CAR.to - CAR.leave, 'cubic-bezier(0.5, 0, 0.9, 0.7)')}>
          {art.car({ id: `${id}-car`, moving: true, inside: <g style={play('in', CAR.seated - 100, 1, 'linear')}>{convict}</g> })}
        </g>
        <g className="finale-gone finale-board" style={play('board', CAR.board, CAR.seated - CAR.board)}>{convict}</g>
        <g transform="translate(511 332) scale(-0.76 0.76)"><Officer uniform={art.uniform} reach /></g>
      </g>
      {art.rain && <Rain moving />}
      {range(3).map((i) => <Press key={i} x={[330, 1290, 628][i]!} y={[640, 620, 792][i]!} s={[0.95, 1, 0.62][i]!} hat={art.uniform === 'period' && i !== 2} />)}
    </g>
  );
}
