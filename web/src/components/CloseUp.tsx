import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { PlayerView } from '../../../engine/view.ts';
import { closeUpShot } from '../scene/camera.ts';
import { SCENE } from '../scene/scenes.tsx';
import { useModal } from './focus.ts';
import { accidental, openingTail } from './rules.ts';

interface Props {
  view: PlayerView;
  propId: string;
  /** Where the thing is, in scene units. */
  point: { x: number; y: number };
  found: string[];
  /** Looked at before: what it gave up is already in the notebook. */
  again: boolean;
  onClose: () => void;
}

/** A paper card over the zoomed scene: what is there, and what it gave up. */
export function CloseUp({ view, propId, point, found, again, onClose }: Props) {
  const prop = view.places.flatMap((p) => p.props).find((p) => p.id === propId);
  const clues = view.notebook.clues.filter((c) => found.includes(c.id));
  const frame = useRef<HTMLDivElement>(null);
  const opened = useRef(0);
  const [side, setSide] = useState('right');
  const keys = useModal(frame, onClose);
  useEffect(() => { opened.current = performance.now(); }, []);
  useLayoutEffect(() => {
    const place = () => {
      const el = frame.current;
      if (el) setSide(closeUpShot({ width: el.clientWidth, height: el.clientHeight }, SCENE, point).card);
    };
    place();
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [point]);
  const close = (detail: number, ignore: typeof accidental) => {
    if (!ignore(detail, performance.now() - opened.current)) onClose();
  };
  if (!prop) return null;
  return (
    <div ref={frame} className={`closeup ${side}`} onKeyDown={keys}
      // A press on the dimmed room must not take the keyboard away from the card.
      onMouseDown={(e) => { if (e.target === e.currentTarget) e.preventDefault(); }}
      onClick={(e) => { if (e.target === e.currentTarget) close(e.detail, accidental); }}>
      <section className="card" tabIndex={-1} role="dialog" aria-modal="true" aria-label={prop.name}>
        <h2>{prop.name}</h2>
        <div aria-live="polite">
          {prop.text === null ? <p className="looking">Looking closely...</p> : <p>{prop.text}</p>}
          {clues.map((c) => (
            <div key={c.id} className="evidence">
              <p className="tag">Evidence</p>
              <h3>{c.name}</h3>
              <p>{c.text}</p>
              <p className="into">{again ? 'In your notebook' : 'Goes into your notebook'}</p>
            </div>
          ))}
        </div>
        <button type="button" data-autofocus onClick={(e) => close(e.detail, openingTail)}>Step back</button>
      </section>
    </div>
  );
}
