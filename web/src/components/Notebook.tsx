import { useState } from 'react';
import type { PlayerView } from '../../../engine/view.ts';
import { Thumb } from './Evidence.tsx';
import { Leave } from './Leave.tsx';
import { shortName } from './names.ts';

export interface Selection {
  name: string;
  chosen: string[];
  /** The most that can go with one question. */
  max: number;
  disabled: boolean;
  toggle: (id: string) => void;
}

function Show({ id, selection, what }: { id: string; selection: Selection; what: string }) {
  const on = selection.chosen.includes(id);
  const full = !on && selection.chosen.length >= selection.max;
  return (
    <button type="button" className="show" aria-pressed={on} disabled={selection.disabled || full} onClick={() => selection.toggle(id)}
      aria-label={`Show ${selection.name} this: ${what}`}>
      {on ? 'Showing this' : 'Show this'}
    </button>
  );
}

interface Props {
  view: PlayerView;
  selection?: Selection;
  onClose?: () => void;
  onBoard?: () => void;
  /** Back to the list of cases. Null while the game is waiting for an answer. */
  onLeave?: (() => void) | null;
}

export function Notebook({ view, selection, onClose, onBoard, onLeave }: Props) {
  const [leaving, setLeaving] = useState(false);
  const { clues, claims } = view.notebook;
  const full = selection !== undefined && selection.chosen.length >= selection.max;
  return (
    <aside className="notebook" id="notebook" aria-label="Notebook">
      {onClose && <button type="button" className="close" data-autofocus onClick={onClose}>Close</button>}
      <h2>Notebook</h2>
      <div className="pages">
        {onBoard && <button type="button" className="show" onClick={onBoard}>Open the evidence board</button>}
        {onLeave !== undefined && <button type="button" className="show" disabled={!onLeave} onClick={() => setLeaving(true)}>Other cases</button>}
      </div>
      {leaving && onLeave && <Leave title={view.title} onLeave={onLeave} onStay={() => setLeaving(false)} />}
      {selection && <p className="hint">Mark what you want {selection.name} to see with your next question, up to {selection.max} things.</p>}
      <p className="full" role="status" hidden={!full}>That is {selection?.max}, the most for one question. Take one back, or show the rest with your next question: {selection?.name} will not forget what you have shown.</p>
      <h3>Evidence</h3>
      {clues.length === 0 && <p className="empty">Nothing yet. Look around the house.</p>}
      <ul>
        {clues.map((clue) => (
          <li key={clue.id}>
            <div className="item">
              <Thumb clue={clue} />
              <div>
                <strong>{clue.name}</strong>
                <span>{clue.text}</span>
              </div>
            </div>
            {selection && <Show id={clue.id} selection={selection} what={clue.name} />}
          </li>
        ))}
      </ul>
      <h3>Statements</h3>
      {claims.length === 0 && <p className="empty">Nobody has told you anything yet.</p>}
      {view.suspects.map((s) => {
        const said = claims.filter((c) => c.speakerId === s.id);
        if (!said.length) return null;
        return (
          <section key={s.id}>
            <h4>{shortName(s)}</h4>
            <ul>
              {said.map((claim) => (
                <li key={claim.id} className={[claim.retired ? 'retired' : '', claim.brokenShown ? 'broken' : ''].join(' ').trim() || undefined}>
                  {claim.retired ? <s>{claim.text}</s> : <span>{claim.text}</span>}
                  {claim.retired && <em>Story since changed</em>}
                  {claim.brokenShown && <em className="stamp">Does not fit</em>}
                  {selection && <Show id={claim.id} selection={selection} what={claim.text} />}
                </li>
              ))}
            </ul>
          </section>
        );
      })}
      {view.notices.length > 0 && (
        <>
          <h3>Noticed</h3>
          <ul>{[...view.notices].reverse().map((n) => <li key={n.id}>{n.text}</li>)}</ul>
        </>
      )}
      <h3>The case</h3>
      <p className="brief"><em>{view.brief.when} {view.brief.where}</em></p>
      <p className="brief">{view.brief.text}</p>
    </aside>
  );
}
