// Telling a suspect that another has named them: who, then a plain warning that it cannot be taken back.
import { useEffect, useRef, useState } from 'react';
import type { PlayerView } from '../../../engine/view.ts';
import { Face } from './Face.tsx';
import { useModal } from './focus.ts';
import { shortName } from './names.ts';
import type { Suspect } from './names.ts';
import './events.css';

/** Whom this suspect may be told of. */
export const plantable = (view: PlayerView, to: string): Suspect[] => {
  if (!view.plants || view.plants.left <= 0) return [];
  const about = view.plants.pairs.filter((p) => p.to === to).map((p) => p.about);
  return view.suspects.filter((s) => about.includes(s.id));
};

interface Props {
  view: PlayerView;
  suspect: Suspect;
  onPlant: (about: string) => void;
  onCancel: () => void;
}

export function Plant({ view, suspect, onPlant, onCancel }: Props) {
  const who = shortName(suspect);
  const [about, setAbout] = useState<Suspect | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const keys = useModal(dialog, onCancel);
  useEffect(() => {
    if (dialog.current && !dialog.current.open) dialog.current.showModal();
  }, []);
  // Each step starts at its own first control.
  useEffect(() => {
    dialog.current?.querySelector<HTMLElement>('[data-autofocus]')?.focus({ preventScroll: true });
  }, [about]);

  return (
    <dialog ref={dialog} className="accuse plant" aria-labelledby="plant-title" onKeyDown={keys} onCancel={(e) => { e.preventDefault(); onCancel(); }}>
      <h2 id="plant-title">{about ? 'Tell them this?' : `Who has named ${who}?`}</h2>
      {about ? (
        <>
          <p className="charge">You will tell {who} that <strong>{shortName(about)}</strong> has named them.</p>
          <p>It may be a lie. It cannot be taken back.</p>
          <div className="row">
            <button type="button" data-autofocus onClick={() => setAbout(null)}>Think again</button>
            {/* A double click on the face before must not say it. */}
            <button type="button" className="danger" onClick={(e) => { if (e.detail <= 1) onPlant(about.id); }}>Tell {who}</button>
          </div>
        </>
      ) : (
        <>
          <p>Say that one of these has named {who}. It may or may not be so.</p>
          <div className="faces">
            {plantable(view, suspect.id).map((s, i) => (
              <button key={s.id} type="button" className="pick" data-autofocus={i === 0 || undefined} aria-label={`${shortName(s)} has named ${who}`} onClick={() => setAbout(s)}>
                <Face suspect={s} />
                <span>{shortName(s)}</span>
              </button>
            ))}
          </div>
          <div className="row">
            <button type="button" onClick={onCancel}>Cancel</button>
          </div>
        </>
      )}
    </dialog>
  );
}
