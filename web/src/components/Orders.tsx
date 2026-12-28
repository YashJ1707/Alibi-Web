// The order for the constable, asked for as an interview ends. It never suggests whom.
import { useEffect, useRef, useState } from 'react';
import type { GivenOrder } from '../../../engine/types.ts';
import type { PlayerView } from '../../../engine/view.ts';
import { isDead } from '../moments.ts';
import { Face } from './Face.tsx';
import { useModal } from './focus.ts';
import { shortName } from './names.ts';
import './events.css';

type Kind = GivenOrder['kind'];

const CHOICES: Record<Kind | 'none', { title: string; what: string; people: number }> = {
  guard: { title: 'Guard one person', what: 'A constable stays beside them.', people: 1 },
  apart: { title: 'Keep two apart', what: 'Neither can pass anything to the other.', people: 2 },
  listen: { title: 'Listen in on two', what: 'A constable notes what passes between them.', people: 2 },
  none: { title: 'No order', what: 'Nobody is sent. Nothing changes.', people: 0 },
};

interface Props {
  view: PlayerView;
  onConfirm: (order?: GivenOrder) => void;
  onCancel: () => void;
}

export function Orders({ view, onConfirm, onCancel }: Props) {
  const living = view.suspects.filter((s) => !isDead(view, s.id));
  const kinds = [...(view.orders ?? []).filter((k) => CHOICES[k].people <= living.length), 'none' as const];
  const [kind, setKind] = useState<Kind | 'none' | null>(null);
  const [picked, setPicked] = useState<string[]>([]);
  const dialog = useRef<HTMLDialogElement>(null);
  const keys = useModal(dialog, onCancel);
  useEffect(() => {
    if (dialog.current && !dialog.current.open) dialog.current.showModal();
  }, []);
  const need = kind ? CHOICES[kind].people : 0;
  const ready = kind !== null && picked.length === need;
  // One more than is needed lets the earliest go.
  const pick = (id: string) => setPicked(picked.includes(id) ? picked.filter((x) => x !== id) : [...picked, id].slice(-need));

  return (
    <dialog ref={dialog} className="accuse orders" aria-labelledby="orders-title" onKeyDown={keys} onCancel={(e) => { e.preventDefault(); onCancel(); }}>
      <h2 id="orders-title">Before you go: an order for the constable</h2>
      <p>This covers only what happens as you leave. Next time needs a new order.</p>
      <div className="choices" role="group" aria-label="The order">
        {kinds.map((k, i) => (
          <button key={k} type="button" className="choice" data-autofocus={i === 0 || undefined} aria-pressed={kind === k}
            aria-labelledby={`order-${k}`} aria-describedby={`order-${k}-what`}
            onClick={() => { setKind(k); setPicked([]); }}>
            <strong id={`order-${k}`}>{CHOICES[k].title}</strong>
            <small id={`order-${k}-what`}>{CHOICES[k].what}</small>
          </button>
        ))}
      </div>
      {need > 0 && (
        <div className="faces" role="group" aria-label={need === 1 ? 'Who' : 'Which two'}>
          {living.map((s) => (
            <button key={s.id} type="button" className="pick" aria-pressed={picked.includes(s.id)} aria-label={shortName(s)} onClick={() => pick(s.id)}>
              <Face suspect={s} />
              <span>{shortName(s)}</span>
            </button>
          ))}
        </div>
      )}
      <p className="hint" role="status">{need > 0 && !ready ? `Pick ${need === 1 ? 'one person' : 'two people'}.` : ''}</p>
      <div className="row">
        <button type="button" onClick={(e) => { if (e.detail <= 1) onCancel(); }}>Cancel</button>
        <button type="button" className="primary" disabled={!ready}
          onClick={(e) => { if (e.detail <= 1) onConfirm(kind === 'none' || !kind ? undefined : { kind, suspectIds: picked }); }}>Confirm</button>
      </div>
    </dialog>
  );
}
