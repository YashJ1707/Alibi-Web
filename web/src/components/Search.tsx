// A thing with other things in it, drawn close: look at them one by one, then step back out.
import { useEffect, useId, useRef } from 'react';
import type { PlayerView } from '../../../engine/view.ts';
import type { CaseArt } from '../scene/art.ts';
import { drawn } from '../scene/cases/index.ts';
import { Hotspot } from '../scene/hotspot.tsx';
import { plainCloseUp, spare } from '../scene/plain.tsx';
import type { UiState } from '../state.ts';
import { Finds } from './Evidence.tsx';
import { useModal } from './focus.ts';
import { openingTail, propsWithin } from './rules.ts';
import '../scene/scene.css';

interface Props {
  view: PlayerView;
  place: PlayerView['places'][number];
  art: CaseArt;
  closeup: NonNullable<UiState['closeup']>;
  onInspect: (propId: string) => void;
  /** Up one level. */
  onClose: () => void;
}

const nothing = () => {};

export function Search({ view, place, art, closeup, onInspect, onClose }: Props) {
  const id = `n${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const frame = useRef<HTMLDivElement>(null);
  const picture = useRef<HTMLDivElement>(null);
  const opened = useRef(0);
  const keys = useModal(frame, onClose);
  useEffect(() => {
    opened.current = performance.now();
    // On a phone the drawing is wider than the window: start in the middle of it.
    const el = picture.current;
    if (el) el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
  }, []);

  const prop = place.props.find((p) => p.id === closeup.propId)!;
  const things = propsWithin(place, prop.id);
  const thing = things.find((p) => p.id === closeup.inner?.propId);
  const shown = thing ?? prop;
  const look = (thing && closeup.inner) || closeup;
  const clues = view.notebook.clues.filter((c) => look.found.includes(c.id));

  // Stepping back from a thing takes its card away. If the keyboard was on that card, it goes to the thing.
  const looked = useRef<string | undefined>(undefined);
  useEffect(() => {
    const before = things.findIndex((t) => t.id === looked.current);
    looked.current = thing?.id;
    if (!thing && before >= 0 && !frame.current?.contains(document.activeElement)) {
      picture.current?.querySelectorAll<SVGElement>('.hot')[before]?.focus({ preventScroll: true });
    }
  }, [thing, things]);

  // In the order they came into sight, so that a stand-in drawing does not move what is already there.
  const order = useRef<string[]>([]);
  order.current = [...order.current, ...things.map((t) => t.id).filter((x) => !order.current.includes(x))];
  const drawing = drawn(art.closeups, prop.id) ?? plainCloseUp(order.current);
  const state = { visible: new Set(things.map((t) => t.id)), examined: new Set(things.filter((t) => t.examined).map((t) => t.id)) };
  let spares = 0;

  return (
    <div ref={frame} className="search" role="dialog" aria-modal="true" aria-label={prop.name} onKeyDown={keys}>
      <div className="search-view" ref={picture} tabIndex={-1} data-autofocus>
        <svg viewBox="0 0 1600 900" className="scene-art" data-closeup={prop.id}>
          <g pointerEvents="none">{drawing.paint(state, id)}</g>
          {things.map((t, i) => (
            <Hotspot key={t.id} exit={false} tag={t.name} label={`${t.examined ? 'Look again' : 'Examine'}: ${t.name}`}
              area={drawn(drawing.areas, t.id) ?? spare(spares++, 130)} done={t.examined} delay={(i * 1.3) % 6}
              disabled={false} big={1.6} onPick={() => onInspect(t.id)} onFocus={nothing} />
          ))}
        </svg>
      </div>
      <section className="card">
        <div className="card-text" key={shown.id} aria-live="polite">
          {thing && <p className="from">{prop.name}</p>}
          <h2>{shown.name}</h2>
          {shown.text === null ? <p className="looking">Looking closely...</p> : <p>{shown.text}</p>}
          <Finds clues={clues} again={look.again} />
        </div>
        <button type="button" onClick={(e) => { if (!openingTail(e.detail, performance.now() - opened.current)) onClose(); }}>Step back</button>
      </section>
      <p className="sr-only" role="status">{things.length === 1 ? 'One thing in sight.' : `${things.length} things in sight.`}</p>
    </div>
  );
}
