import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { useModal } from './focus.ts';

interface Question {
  title: string;
  children: ReactNode;
  /** The answer that changes nothing: it has the keyboard, and Escape gives it. */
  stay: string;
  onStay: () => void;
  leave: string;
  onLeave: () => void;
  /** Leaving loses something. */
  danger?: boolean;
}

function Panel({ title, children, stay, onStay, leave, onLeave, danger }: Question) {
  const dialog = useRef<HTMLDialogElement>(null);
  const keys = useModal(dialog, onStay);
  useEffect(() => {
    if (dialog.current && !dialog.current.open) dialog.current.showModal();
  }, []);
  return (
    <dialog ref={dialog} className="accuse leave" aria-labelledby="leave-title" aria-describedby="leave-text" onKeyDown={keys} onCancel={(e) => { e.preventDefault(); onStay(); }}>
      <h2 id="leave-title">{title}</h2>
      <p id="leave-text">{children}</p>
      <div className="row">
        <button type="button" data-autofocus onClick={onStay}>{stay}</button>
        {/* The second press of a double click is not an answer. */}
        <button type="button" className={danger ? 'danger' : 'primary'} onClick={(e) => { if (e.detail <= 1) onLeave(); }}>{leave}</button>
      </div>
    </dialog>
  );
}

/** Asks before an unfinished game is given up for a new one: only one is kept. */
export function Leave({ title, onLeave, onStay }: { title: string; onLeave: () => void; onStay: () => void }) {
  return (
    <Panel title="Start a new case?" stay="Keep it" onStay={onStay} leave="Start the new case" onLeave={onLeave} danger>
      Only one game is kept. The unfinished game of {title} is lost, with its notebook and board.
    </Panel>
  );
}

/** The way out of a case in the middle of it. Nothing is lost. */
export function Exit({ onLeave, onStay }: { onLeave: () => void; onStay: () => void }) {
  return (
    <Panel title="Leave the case?" stay="Keep playing" onStay={onStay} leave="Exit to main menu" onLeave={onLeave}>
      The case is kept: Continue on the main menu brings it back while the game server is running.
    </Panel>
  );
}
