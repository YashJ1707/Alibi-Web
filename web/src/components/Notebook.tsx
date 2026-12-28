import type { PlayerView } from '../../../engine/view.ts';
import { isDead } from '../moments.ts';
import { Thumb } from './Evidence.tsx';
import { Face } from './Face.tsx';
import { shortName } from './names.ts';
import { Told, toldClass } from './Told.tsx';
import './events.css';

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
}

export function Notebook({ view, selection, onClose, onBoard }: Props) {
  const { clues, claims } = view.notebook;
  const full = selection !== undefined && selection.chosen.length >= selection.max;
  return (
    <aside className="notebook" id="notebook" aria-label="Notebook">
      {onClose && <button type="button" className="close" data-autofocus onClick={onClose}>Close</button>}
      <h2>Notebook</h2>
      <div className="pages">
        {onBoard && <button type="button" className="show" onClick={onBoard}>Open the evidence board</button>}
      </div>
      {selection && <p className="hint">Mark what you want {selection.name} to see with your next question, up to {selection.max} things.</p>}
      <p className="full" role="status" hidden={!full}>That is {selection?.max}, the most for one question. Take one back, or show the rest with your next question: {selection?.name} will not forget what you have shown.</p>
      {view.dead && (
        <>
          <h3>Dead</h3>
          <ul className="graves">
            {view.suspects.filter((s) => isDead(view, s.id)).map((s) => <li key={s.id}><Face suspect={s} dead /><span className="struck">{shortName(s)}</span></li>)}
          </ul>
        </>
      )}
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
            <h4>{isDead(view, s.id) ? <><span className="struck">{shortName(s)}</span><span className="sr-only"> (dead)</span></> : shortName(s)}</h4>
            <ul>
              {said.map((claim) => (
                <li key={claim.id} className={[claim.retired ? 'retired' : '', claim.brokenShown ? 'broken' : ''].join(' ').trim() || undefined}>
                  {claim.retired ? <s>{claim.text}</s> : <span>{claim.text}</span>}
                  {claim.retired && <em>Story since changed</em>}
                  {claim.brokenShown && <em className="stamp">Does not fit</em>}
                  {claim.overheard && <em className="heard">Overheard, not told to you</em>}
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
          <ul>{[...view.notices].reverse().map((n) => <li key={n.id} className={toldClass(n)}><Told notice={n} /></li>)}</ul>
        </>
      )}
      <h3>The case</h3>
      <p className="brief"><em>{view.brief.when} {view.brief.where}</em></p>
      <p className="brief">{view.brief.text}</p>
    </aside>
  );
}
