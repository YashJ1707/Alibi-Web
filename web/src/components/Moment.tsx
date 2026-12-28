// What the player must see once, over everything: the reveal, shot like the opening, and a death.
import { useEffect, useId, useRef, useState } from 'react';
import type { PlayerView } from '../../../engine/view.ts';
import type { Moment } from '../moments.ts';
import { revealAt } from '../opening/timing.ts';
import { artFor, drawn } from '../scene/cases/index.ts';
import { Face } from './Face.tsx';
import { useModal } from './focus.ts';
import '../opening/opening.css';
import './events.css';

const still = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const stay = () => {};
/** Neither a held key nor the second half of a double click answers it. */
const held = (e: { repeat: boolean; preventDefault: () => void }) => { if (e.repeat) e.preventDefault(); };

interface Props {
  view: PlayerView;
  /** Once, as it comes up. */
  onToll?: () => void;
  onDone: () => void;
}

function Reveal({ view, onToll, onDone }: Props) {
  const lines = view.reveal!.text;
  const art = artFor(view.caseId);
  const id = `r${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const [shown, setShown] = useState(() => (still() ? lines.length : 0));
  const all = shown >= lines.length;
  const ref = useRef<HTMLDivElement>(null);
  const forward = useRef<HTMLButtonElement>(null);
  const skip = () => setShown(lines.length);
  const keys = useModal(ref, skip);
  useEffect(() => { onToll?.(); }, []);
  // A line comes in when the one before it has had time to be read.
  useEffect(() => {
    if (all) return;
    const at = revealAt(lines);
    const timer = setTimeout(() => setShown(shown + 1), at[shown]! - (shown ? at[shown - 1]! : 0));
    return () => clearTimeout(timer);
  }, [shown, all, lines]);
  // The button that was there has gone, and the keyboard with it.
  useEffect(() => forward.current?.focus({ preventScroll: true }), [all]);

  return (
    <div ref={ref} className="intro reveal waits" role="dialog" aria-modal="true" aria-label="What has come to light" onKeyDown={keys}>
      <div className="intro-picture intro-shot">
        <div className="intro-frame">
          <svg className="cover" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">{(drawn(art.reveal ?? {}, view.reveal!.art) ?? art.cover)(id)}</svg>
        </div>
      </div>
      <div className="intro-words">
        <h1>What has come to light</h1>
        <div className="intro-text" aria-live="polite">
          {lines.slice(0, shown).map((line, i) => <p key={i}>{line}</p>)}
        </div>
      </div>
      <div className="intro-controls">
        <span className="intro-step" />
        {all
          ? <button key="on" ref={forward} type="button" className="primary" onKeyDown={held} onClick={(e) => { if (e.detail <= 1) onDone(); }}>Carry on</button>
          : <button key="skip" ref={forward} type="button" onClick={skip}>Skip</button>}
      </div>
    </div>
  );
}

function Death({ view, suspectId, text, onToll, onDone }: Props & { suspectId: string; text: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const keys = useModal(ref, stay);
  const who = view.suspects.find((s) => s.id === suspectId);
  useEffect(() => { onToll?.(); }, []);
  return (
    <div ref={ref} className="death-screen" role="alertdialog" aria-modal="true" aria-labelledby="death-title" aria-describedby="death-text" onKeyDown={keys}>
      {who && <Face suspect={who} dead />}
      <h2 id="death-title">A death</h2>
      <p id="death-text">{text}</p>
      <button type="button" data-autofocus className="primary" onKeyDown={held} onClick={(e) => { if (e.detail <= 1) onDone(); }}>Carry on</button>
    </div>
  );
}

export function MomentScreen({ moment, ...props }: Props & { moment: Moment }) {
  return 'suspectId' in moment
    ? <Death key={moment.key} {...props} suspectId={moment.suspectId} text={moment.text} />
    : <Reveal key={moment.key} {...props} />;
}
