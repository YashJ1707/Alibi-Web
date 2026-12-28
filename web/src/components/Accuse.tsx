import { useEffect, useRef, useState } from 'react';
import type { PlayerView } from '../../../engine/view.ts';
import { isDead } from '../moments.ts';
import { Face } from './Face.tsx';
import { useModal } from './focus.ts';
import './events.css';
import { shortName } from './names.ts';

interface Props {
  view: PlayerView;
  cost: number;
  busy: boolean;
  onAccuse: (suspectId: string, motiveId: string) => void;
  onCancel: () => void;
}

export function Accuse({ view, cost, busy, onAccuse, onCancel }: Props) {
  const [suspectId, setSuspect] = useState('');
  const [motiveId, setMotive] = useState('');
  const [confirming, setConfirming] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const keys = useModal(dialog, () => { if (!busy) onCancel(); });
  useEffect(() => {
    if (dialog.current && !dialog.current.open) dialog.current.showModal();
  }, []);
  // Each step starts at its own first control.
  useEffect(() => {
    dialog.current?.querySelector<HTMLElement>('[data-autofocus]')?.focus({ preventScroll: true });
  }, [confirming]);

  // One who has died since being picked is no longer picked.
  const suspect = view.suspects.find((s) => s.id === suspectId && !isDead(view, s.id));
  const motive = view.motives.find((m) => m.id === motiveId);
  const lost = Math.min(cost, view.questionsLeft);

  return (
    <dialog ref={dialog} className="accuse" aria-labelledby="accuse-title" onKeyDown={keys} onCancel={(e) => { e.preventDefault(); if (!busy) onCancel(); }}>
      <h2 id="accuse-title">Name the killer</h2>
      {confirming && suspect && motive ? (
        <div>
          <p className="charge">You accuse <strong>{suspect.name}</strong>. Motive: <strong>{motive.label.toLowerCase()}</strong>.</p>
          <p>
            If you are wrong, you lose one accusation and {lost} questions.
            {view.accusationsLeft === 1 && ' This is your last: the case will go cold.'}
          </p>
          <div className="row">
            <button type="button" data-autofocus disabled={busy} onClick={() => setConfirming(false)}>Think again</button>
            <button type="button" className="danger" disabled={busy} onClick={(e) => { if (e.detail <= 1) onAccuse(suspect.id, motive.id); }}>Make the accusation</button>
          </div>
        </div>
      ) : (
        <form onSubmit={(e) => { e.preventDefault(); if (suspect && motive) setConfirming(true); }}>
          <fieldset className="who">
            <legend>Who did it?</legend>
            {view.suspects.map((s) => {
              const dead = isDead(view, s.id);
              const first = view.suspects.find((x) => !isDead(view, x.id))?.id;
              return (
                <label key={s.id} className={dead ? 'dead' : undefined}>
                  <input type="radio" data-autofocus={s.id === (suspectId || first) ? true : undefined} name="suspect" value={s.id} disabled={dead} checked={suspectId === s.id} onChange={() => setSuspect(s.id)} />
                  <Face suspect={s} dead={dead} />
                  <span className={dead ? 'struck' : undefined}>{shortName(s)}{dead && <span className="sr-only"> (dead)</span>}</span>
                </label>
              );
            })}
          </fieldset>
          <fieldset className="why">
            <legend>Why?</legend>
            {view.motives.map((m) => (
              <label key={m.id}>
                <input type="radio" name="motive" value={m.id} checked={motiveId === m.id} onChange={() => setMotive(m.id)} />
                <span>{m.label}</span>
              </label>
            ))}
          </fieldset>
          <div className="row">
            {/* A double click on the step before must not fall through to the button now under the pointer. */}
            <button type="button" onClick={(e) => { if (e.detail <= 1) onCancel(); }}>Not yet</button>
            <button type="submit" className="primary" disabled={!suspect || !motive}>Continue</button>
          </div>
        </form>
      )}
    </dialog>
  );
}
