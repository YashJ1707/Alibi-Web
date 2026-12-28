// The closing scene: the arrest, or the file going into the cabinet. Pictures only; the page around it does the talking.
import { useId } from 'react';
import type { ReactElement } from 'react';
import { artFor } from '../scene/cases/index.ts';
import { CarShot, WalkShot, plainArrest } from './Arrest.tsx';
import { CaseClosed, Flashes } from './Celebration.tsx';
import { ColdCase } from './ColdCase.tsx';
import { ChargeSheet, Statement } from './Desk.tsx';
import './finale.css';
import { DESK, play } from './timing.ts';
import type { FinaleHow } from './timing.ts';

export { SCENE_MS, cues } from './timing.ts';
export type { FinaleHow, FinaleSound } from './timing.ts';

function Caption({ children }: { children: string }) {
  return (
    <g style={play('caption', 350, 400, 'ease-out')}>
      <path d="M590 806 H1010 L994 838 L1010 870 H590 L606 838Z" fill="#0d1122" opacity="0.88" /><path d="M620 814 H980 M620 862 H980" stroke="#c8913c" strokeWidth="2" />
      <text x="800" y="850" fontSize="37" fontStyle="italic" textAnchor="middle" fill="#ffc46b">{children}</text>
    </g>
  );
}

/** Fills its parent, plays once and rests on its last frame. `how` is null when the case was lost. */
export function FinaleScene({ caseId, how, look, name }: { caseId: string; how: FinaleHow; look: string | null; name: string | null }): ReactElement {
  const id = `f${useId()}`;
  const quiet = how === 'confession';
  const walk = { art: artFor(caseId).arrest ?? plainArrest, look, quiet };
  return (
    <div className="finale-scene" data-how={how ?? 'lost'} aria-hidden="true">
      <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
        {how === null ? <ColdCase id={id} /> : (
          <>
            <CarShot id={`${id}-b`} {...walk} />
            <WalkShot id={`${id}-w`} {...walk} />
            <g className="finale-shot" style={play('first', DESK.from, DESK.to, 'linear')}>
              <g className="finale-mid" style={play('push', DESK.from, DESK.to, 'linear')}>{quiet ? <Statement id={`${id}-d`} /> : <ChargeSheet id={`${id}-d`} />}</g>
              <Caption>{quiet ? 'A full confession' : 'The accusation holds'}</Caption>
            </g>
            <CaseClosed id={`${id}-c`} name={name} word={quiet ? 'CONFESSED' : 'CHARGED'} {...walk} />
            <Flashes id={id} />
          </>
        )}
      </svg>
    </div>
  );
}
