// The opening panels, one at a time, before the player walks in.
import { useState } from 'react';
import type { PlayerView } from '../../../engine/view.ts';
import { Portrait } from '../art/Portrait.tsx';
import { Cover } from './Cover.tsx';

interface Props {
  view: PlayerView;
  onOpen: () => void;
  /** Back to the list of cases. */
  onLeave: () => void;
}

export function Intro({ view, onOpen, onLeave }: Props) {
  const [index, setIndex] = useState(0);
  const panels = view.intro.length ? view.intro : [{ id: 'brief', title: view.title, text: view.brief.text }];
  const panel = panels[index]!;
  const people = view.suspects.filter((s) => panel.suspectIds?.includes(s.id));
  const last = index === panels.length - 1;
  return (
    <main className="start opening">
      <div className="start-art"><Cover caseId={view.caseId} picture={panel.art} /></div>
      <div className="start-card">
        <p className="eyebrow">{view.title}</p>
        {view.basedOn && <p className="based">{view.basedOn}</p>}
        <div key={panel.id} className="intro-panel">
          <h1 tabIndex={-1} data-home>{panel.title}</h1>
          <p>{panel.text}</p>
          {people.length > 0 && (
            <ul className="people">
              {people.map((s) => (
                <li key={s.id}>
                  <Portrait look={s.look} mood={s.mood} />
                  <strong>{s.name}</strong>
                  <small>{s.role}</small>
                </li>
              ))}
            </ul>
          )}
        </div>
        <p className="sr-only" role="status">{`${panel.title}. ${panel.text}`}</p>
        <div className="row steps">
          {index === 0
            ? <button type="button" onClick={onLeave}>All cases</button>
            : <button type="button" onClick={() => setIndex(index - 1)}>Back</button>}
          <span className="step">{index + 1} of {panels.length}</span>
          {!last && <button type="button" onClick={onOpen}>Skip</button>}
          {/* The same button all along, so that it keeps the keyboard; a fast click on "Next" must not open the case. */}
          <button type="button" className="primary" onClick={(e) => { if (!last) setIndex(index + 1); else if (e.detail <= 1) onOpen(); }}>
            {last ? 'Open the case' : 'Next'}
          </button>
        </div>
      </div>
    </main>
  );
}
