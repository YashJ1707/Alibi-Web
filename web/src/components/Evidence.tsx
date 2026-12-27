// A piece of evidence as a thing: small wherever it is mentioned, large when asked for.
import { useEffect, useRef, useState } from 'react';
import type { PlayerView } from '../../../engine/view.ts';
import { Exhibit } from '../exhibits/Exhibit.tsx';
import { useModal } from './focus.ts';
import { accidental } from './rules.ts';

export type Clue = PlayerView['notebook']['clues'][number];

export function Enlarged({ clue, onClose }: { clue: Clue; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const opened = useRef(0);
  const keys = useModal(dialog, onClose);
  useEffect(() => {
    opened.current = performance.now();
    if (dialog.current && !dialog.current.open) dialog.current.showModal();
  }, []);
  return (
    <dialog ref={dialog} className="enlarged" aria-label={clue.name} onKeyDown={keys}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onClick={(e) => { if (e.target === e.currentTarget && !accidental(e.detail, performance.now() - opened.current)) onClose(); }}>
      <div className="enlarged-in">
        {clue.exhibit && <div className="enlarged-art"><Exhibit exhibit={clue.exhibit} name={clue.name} size="full" /></div>}
        <div className="enlarged-words">
          <h2>{clue.name}</h2>
          <p>{clue.text}</p>
          <button type="button" data-autofocus onClick={onClose}>Put it back</button>
        </div>
      </div>
    </dialog>
  );
}

/** The drawing, small; pressing it opens it large. Nothing at all for evidence that has no drawing. */
export function Thumb({ clue }: { clue: Clue }) {
  const [open, setOpen] = useState(false);
  if (!clue.exhibit) return null;
  return (
    <>
      <button type="button" className="thumb" aria-label={`Look closer: ${clue.name}`} aria-haspopup="dialog" onClick={() => setOpen(true)}>
        <Exhibit exhibit={clue.exhibit} name={clue.name} size="thumb" />
      </button>
      {open && <Enlarged clue={clue} onClose={() => setOpen(false)} />}
    </>
  );
}

/** What a thing gave up, on the card about it. */
export function Finds({ clues, again }: { clues: Clue[]; again: boolean }) {
  return clues.map((c) => (
    <div key={c.id} className="evidence">
      <p className="tag">Evidence</p>
      <h3>{c.name}</h3>
      <Thumb clue={c} />
      <p>{c.text}</p>
      <p className="into">{again ? 'In your notebook' : 'Goes into your notebook'}</p>
    </div>
  ));
}
