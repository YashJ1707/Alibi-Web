import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import type { PlayerView } from '../../../engine/view.ts';
import { Portrait } from '../art/Portrait.tsx';
import { MAX_QUESTION } from '../state.ts';
import type { UiState } from '../state.ts';
import { itemName, moodWords, shortName } from './names.ts';
import type { Suspect } from './names.ts';
import { Notebook } from './Notebook.tsx';

export interface RoomActions {
  draft: (suspectId: string, text: string) => void;
  attach: (suspectId: string, id: string) => void;
  talk: (suspectId: string) => void;
  end: () => void;
  leave: () => void;
}

interface Props {
  view: PlayerView;
  state: UiState;
  suspect: Suspect;
  actions: RoomActions;
  /** Extra controls beside the question box, such as the microphone. */
  extra?: ReactNode;
}

export function Room({ view, state, suspect, actions, extra }: Props) {
  const who = shortName(suspect);
  const draft = state.drafts[suspect.id] ?? '';
  const attached = state.attached[suspect.id] ?? [];
  const history = view.transcripts[suspect.id] ?? [];
  const asking = state.pending?.kind === 'talk' ? state.pending : null;
  const busy = state.pending !== null;
  const spent = view.questionsLeft === 0;
  const interrogating = view.activeSuspectId === suspect.id;

  const log = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [history.length, asking, state.fresh.length]);
  // Disabling the box while waiting drops focus; give it back.
  useEffect(() => {
    if (!busy) box.current?.focus({ preventScroll: true });
  }, [busy]);

  const send = () => {
    if (!busy && !spent && draft.trim()) actions.talk(suspect.id);
  };

  return (
    <div className="room">
      <section className="sitter" aria-label={suspect.name}>
        <Portrait suspectId={suspect.id} mood={suspect.mood} label={`${suspect.name}, looking ${moodWords[suspect.mood]}`} />
        <div>
          <h2>{suspect.name}</h2>
          <p className="role">{suspect.role}, {suspect.age}</p>
          <p>{suspect.intro}</p>
          {interrogating ? (
            <button type="button" className="end" disabled={busy} onClick={actions.end}>End interrogation</button>
          ) : (
            <button type="button" disabled={busy} onClick={actions.leave}>Back to the house</button>
          )}
          {interrogating && <p className="quiet">When you leave, the household gets a chance to talk among themselves.</p>}
        </div>
      </section>

      <main className="talk">
        <div className="log" role="log" aria-live="polite" aria-label={`Your conversation with ${who}`} ref={log} tabIndex={0}>
          {history.length === 0 && !asking && <p className="quiet">{who} waits for your first question.</p>}
          {history.map((h, i) => (
            <div key={i} className="exchange">
              <p className="you"><b>You</b> {h.question}</p>
              {h.shownIds.length > 0 && <p className="shown">You showed: {h.shownIds.map((id) => itemName(view, id)).join(' / ')}</p>}
              <p className="them"><b>{who}</b> {h.line}</p>
            </div>
          ))}
          {asking && (
            <div className="exchange">
              <p className="you"><b>You</b> {asking.question}</p>
              {asking.shownIds.length > 0 && <p className="shown">You showed: {asking.shownIds.map((id) => itemName(view, id)).join(' / ')}</p>}
              <p className="thinking">{who} is choosing the words<span aria-hidden="true" className="dots"><i>.</i><i>.</i><i>.</i></span></p>
            </div>
          )}
          {state.fresh.map((n) => <p key={n.id} className={`notice ${n.kind}`}>{n.text}</p>)}
        </div>

        {state.error && <p className="error" role="alert">{state.error}</p>}

        <form className="composer" onSubmit={(e) => { e.preventDefault(); send(); }}>
          {attached.length > 0 && (
            <ul className="attached" aria-label="Showing with this question">
              {attached.map((id) => (
                <li key={id}>
                  <button type="button" disabled={busy} onClick={() => actions.attach(suspect.id, id)} aria-label={`Do not show: ${itemName(view, id)}`}>
                    <span>{itemName(view, id)}</span><b aria-hidden="true">×</b>
                  </button>
                </li>
              ))}
            </ul>
          )}
          <label htmlFor="question">Your question for {who}</label>
          <textarea id="question" ref={box} rows={3} maxLength={MAX_QUESTION} value={draft} disabled={busy || spent}
            onChange={(e) => actions.draft(suspect.id, e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                send();
              }
            }} />
          {spent && <p className="quiet">No questions left. You can still accuse.</p>}
          <div className="composer-row">
            {extra}
            <a className="to-notebook" href="#notebook">Show evidence</a>
            <button type="submit" className="primary" disabled={busy || spent || !draft.trim()}>Ask</button>
          </div>
        </form>
      </main>

      <Notebook view={view} selection={{ name: who, chosen: attached, disabled: busy || spent, toggle: (id) => actions.attach(suspect.id, id) }} />
    </div>
  );
}
