import { useEffect, useRef } from 'react';
import type { PlayerView } from '../../../engine/view.ts';
import { Portrait } from '../art/Portrait.tsx';
import { Wada } from '../art/Wada.tsx';
import type { UiState } from '../state.ts';
import { moodWords, shortName } from './names.ts';
import { Notebook } from './Notebook.tsx';

export interface HouseActions {
  visit: (suspectId: string) => void;
  search: (placeId: string) => void;
  reread: (placeId: string) => void;
  closePlace: () => void;
  dismissAfterwards: () => void;
}

function Findings({ view, state, onClose }: { view: PlayerView; state: UiState; onClose: () => void }) {
  const place = view.places.find((p) => p.id === state.place?.placeId);
  if (!place || !state.place) return null;
  const found = view.notebook.clues.filter((c) => state.place!.found.includes(c.id));
  return (
    <section className="panel findings" aria-label={place.name}>
      <h2>{place.name}</h2>
      <p>{place.text}</p>
      {found.map((c) => (
        <p key={c.id} className="found"><strong>Found: {c.name}.</strong> {c.text}</p>
      ))}
      {found.length === 0 && <p className="quiet">Nothing new to take away from here.</p>}
      <button type="button" onClick={onClose}>Close</button>
    </section>
  );
}

export function House({ view, state, actions }: { view: PlayerView; state: UiState; actions: HouseActions }) {
  const busy = state.pending !== null;
  // The button that led here is gone; keep keyboard and screen reader users in place.
  const top = useRef<HTMLElement>(null);
  useEffect(() => { top.current?.focus(); }, []);
  const recent = [...view.notices].reverse().slice(0, 6);
  return (
    <div className="house">
      <main ref={top} tabIndex={-1}>
        <div aria-live="polite">
          {state.afterwards && (
            <section className="panel afterwards">
              <h2>While you were in the courtyard</h2>
              {state.afterwards.length === 0
                ? <p>The house is quiet. Nobody seems to have spoken to anybody.</p>
                : <ul>{state.afterwards.map((n) => <li key={n.id}>{n.text}</li>)}</ul>}
              <button type="button" onClick={actions.dismissAfterwards}>Carry on</button>
            </section>
          )}
          {state.fresh.length > 0 && (
            <ul className="fresh">{state.fresh.map((n) => <li key={n.id}>{n.text}</li>)}</ul>
          )}
        </div>
        {state.error && <p className="error" role="alert">{state.error}</p>}

        <section className="scene" aria-label="The house">
          <Wada />
          <ul className="places">
            {view.places.map((p) => (
              <li key={p.id} className={`place place-${p.id}`}>
                <button type="button" className={p.searched ? 'searched' : undefined}
                  disabled={busy || (!p.searched && view.questionsLeft === 0)}
                  onClick={() => (p.searched ? actions.reread(p.id) : actions.search(p.id))}>
                  <span>{p.searched ? p.name : `Search the ${p.name.toLowerCase()}`}</span>
                  {p.searched && <small>searched</small>}
                </button>
              </li>
            ))}
          </ul>
        </section>
        <p className="quiet cost">A search costs one question.</p>
        <div aria-live="polite"><Findings view={view} state={state} onClose={actions.closePlace} /></div>

        <section aria-label="Suspects">
          <h2>Who will you question?</h2>
          <ul className="suspects">
            {view.suspects.map((s) => (
              <li key={s.id}>
                <Portrait suspectId={s.id} mood={s.mood} />
                <h3>{s.name}, {s.age}</h3>
                <p className="role">{s.role}</p>
                <p>{s.intro}</p>
                <p className="quiet">Looks {moodWords[s.mood]}.</p>
                <button type="button" disabled={busy} onClick={() => actions.visit(s.id)}>Question {shortName(s)}</button>
              </li>
            ))}
          </ul>
        </section>

        {recent.length > 0 && (
          <section className="notices" aria-label="Recent notices">
            <h2>What you have noticed</h2>
            <ul>{recent.map((n) => <li key={n.id} className={n.kind}>{n.text}</li>)}</ul>
          </section>
        )}
      </main>
      <Notebook view={view} />
    </div>
  );
}
