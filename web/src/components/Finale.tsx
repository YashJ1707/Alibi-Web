// The end of a case: the closing scene over the whole window. The pictures are FinaleScene's; the
// words read out, the sounds and the way on to the report are here.
import { useEffect, useRef, useState } from 'react';
import type { PlayerView } from '../../../engine/view.ts';
import { cues, FinaleScene, SCENE_MS } from '../finale/Scene.tsx';
import type { FinaleSound } from '../finale/Scene.tsx';
import { WALK } from '../finale/timing.ts';

/** How long the last picture stays up before the report. */
export const HOLD_MS = 2500;

const WORDS = {
  confession: { opening: 'A full confession', closing: 'Case closed: confessed.' },
  accusation: { opening: 'The accusation holds', closing: 'Case closed: charged.' },
  lost: { opening: 'The case goes cold', closing: 'Unsolved.' },
};

interface Props {
  view: PlayerView;
  onCue?: (sound: FinaleSound) => void;
  onDone: () => void;
}

export function Finale({ view, onCue, onDone }: Props) {
  const how = view.ending?.how ?? null;
  const arrested = view.suspects.find((s) => s.id === view.ending?.arrested) ?? null;
  const words = WORDS[how ?? 'lost'];
  // Without movement there is nothing to wait for: the last picture stands until the player moves on.
  const [still] = useState(() => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [said, setSaid] = useState(() => (still ? [words.opening, words.closing] : [words.opening]));
  const latest = useRef({ onCue, onDone });
  latest.current = { onCue, onDone };

  useEffect(() => {
    if (still) return;
    const sounds = cues(how);
    const timers = sounds.map(({ at, sound }) => setTimeout(() => latest.current.onCue?.(sound), at));
    const say = (at: number, text: string) => timers.push(setTimeout(() => setSaid((now) => [...now, text]), at));
    if (arrested) say(WALK.from, `${arrested.name} is taken into custody.`);
    say(sounds.find((c) => c.sound === 'seal')!.at, words.closing);
    timers.push(setTimeout(() => latest.current.onDone(), SCENE_MS + HOLD_MS));
    return () => timers.forEach(clearTimeout);
    // The scene is set once: the same ending, played from the start.
  }, [still, how, arrested?.name, words]);

  // The keyboard rests on the heading, so that a key still held from the last button presses nothing.
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus({ preventScroll: true }), []);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !e.repeat) latest.current.onDone();
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, []);

  return (
    <main className="finale">
      <h1 ref={heading} tabIndex={-1} data-home className="sr-only">The end of the case</h1>
      <div className="finale-stage">
        <FinaleScene caseId={view.caseId} how={how} look={arrested?.look ?? null} name={arrested?.name ?? null} />
      </div>
      <div className="sr-only" aria-live="polite">{said.map((text) => <p key={text}>{text}</p>)}</div>
      {/* The second half of a double click on the button before is not a wish to skip. */}
      <button type="button" className={still ? 'primary' : undefined} onClick={(e) => { if (e.detail <= 1) onDone(); }}>
        {still ? 'Read the report' : 'Skip'}
      </button>
    </main>
  );
}
