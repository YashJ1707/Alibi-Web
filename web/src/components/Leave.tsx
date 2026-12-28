import { useEffect, useRef } from 'react';
import { useModal } from './focus.ts';

/** Asks before an unfinished game is given up for a new one: only one is kept. */
export function Leave({ title, onLeave, onStay }: { title: string; onLeave: () => void; onStay: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const keys = useModal(dialog, onStay);
  useEffect(() => {
    if (dialog.current && !dialog.current.open) dialog.current.showModal();
  }, []);
  return (
    <dialog ref={dialog} className="accuse leave" aria-labelledby="leave-title" aria-describedby="leave-text" onKeyDown={keys} onCancel={(e) => { e.preventDefault(); onStay(); }}>
      <h2 id="leave-title">Start a new case?</h2>
      <p id="leave-text">Only one game is kept. The unfinished game of {title} is lost, with its notebook and board.</p>
      <div className="row">
        <button type="button" data-autofocus onClick={onStay}>Keep it</button>
        {/* The second press of a double click is not an answer. */}
        <button type="button" className="danger" onClick={(e) => { if (e.detail <= 1) onLeave(); }}>Start the new case</button>
      </div>
    </dialog>
  );
}
