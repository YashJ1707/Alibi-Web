// The house you walk through, with whatever is laid over it: a talk, a close look, the notebook.
import { useCallback, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import type { PlayerView } from '../../../engine/view.ts';
import { HOMES, START_PLACE } from '../scene/scenes.tsx';
import { Stage } from '../scene/Stage.tsx';
import { whereabouts } from '../scene/whereabouts.ts';
import { roomOf } from '../state.ts';
import type { UiState } from '../state.ts';
import { Caption } from './Caption.tsx';
import { CloseUp } from './CloseUp.tsx';
import { Drawer } from './Drawer.tsx';
import { FloorPlan } from './FloorPlan.tsx';
import type { Audio } from './Game.tsx';
import { Header } from './Header.tsx';
import { morning, shortName } from './names.ts';
import { Notebook } from './Notebook.tsx';
import { currentPlace } from './rules.ts';
import { Talk } from './Talk.tsx';
import type { TalkActions } from './Talk.tsx';

export interface WorldActions extends TalkActions {
  visit: (suspectId: string, place: string) => void;
  go: (placeId: string) => void;
  look: (propId: string, point: { x: number; y: number }) => void;
  closeup: () => void;
  dismissAfterwards: () => void;
  dismissFresh: () => void;
  accusing: (open: boolean) => void;
}

interface Props {
  view: PlayerView;
  state: UiState;
  actions: WorldActions;
  audio?: Audio;
  extra?: ReactNode;
}

export function World({ view, state, actions, audio, extra }: Props) {
  const start = view.places.some((p) => p.id === START_PLACE) ? START_PLACE : view.places[0]!.id;
  const standings = whereabouts(view.suspects.map((s) => s.id), HOMES, view.notices, start);
  const suspect = view.suspects.find((s) => s.id === roomOf(state));
  const talkPlace = suspect ? standings[suspect.id]!.place : null;
  const place = currentPlace(view, talkPlace ?? state.at, start);
  const at = place.id;
  const [walking, setWalking] = useState(false);
  const busy = state.pending !== null;
  const closeAll = useCallback(() => actions.closeup(), [actions]);

  const selection = suspect && {
    name: shortName(suspect), chosen: state.attached[suspect.id] ?? [], disabled: busy || view.questionsLeft === 0,
    toggle: (id: string) => actions.attach(suspect.id, id),
  };
  const toast = !suspect && (state.afterwards !== null || state.fresh.length > 0 || state.error !== null);

  // A panel that appears takes the keyboard, and Escape puts it away.
  const toasts = useRef<HTMLDivElement>(null);
  const overlaid = state.notebook || state.accusing || state.closeup !== null;
  useEffect(() => {
    if (toast) toasts.current?.querySelector('button')?.focus({ preventScroll: true });
  }, [toast, state.afterwards, state.fresh, state.error]);
  useEffect(() => {
    if (!toast || overlaid) return;
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      actions.dismissFresh();
      actions.dismissAfterwards();
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [toast, overlaid, actions]);

  // Stepping away from someone leaves the keyboard on them.
  const talked = useRef<string | null>(null);
  useEffect(() => {
    if (!suspect && talked.current && !toast) {
      document.querySelector<SVGElement>(`[data-person="${talked.current}"]`)?.focus({ preventScroll: true });
    }
    talked.current = suspect?.id ?? null;
  }, [suspect, toast]);

  return (
    <div className={suspect ? 'shell talking' : 'shell'}>
      <Header view={view} busy={busy} muted={audio?.muted ?? false} onMute={() => audio?.onMute()}
        voice={state.voiceReady && audio?.onVoice ? { on: audio.voiceOn === true, toggle: audio.onVoice } : undefined}
        onNotebook={() => actions.notebook(!state.notebook)} onAccuse={() => actions.accusing(true)} />
      <div className="world">
        <Stage view={view} place={at} light={morning(view)} standings={standings} talkingTo={suspect?.id ?? null}
          zoomAt={state.closeup?.point ?? null} disabled={busy || state.closeup !== null || state.accusing}
          bubbles={!state.hushed} onProp={actions.look} onGo={actions.go} onPerson={actions.visit} onWalk={audio?.onWalk}
          onWalking={setWalking} />

        {!suspect && !toast && !state.closeup && (
          <Caption key={at} name={place.name} text={place.text} />
        )}
        <p className="sr-only" role="status">{suspect ? '' : `You are in: ${place.name}.`}</p>

        <div className="toasts" aria-live="polite" ref={toasts}>
          {toast && state.error && (
            <section className="panel">
              <p className="error" role="alert">{state.error}</p>
              <button type="button" onClick={actions.dismissFresh}>Close</button>
            </section>
          )}
          {toast && state.fresh.length > 0 && (
            <section className="panel fresh">
              <ul>{state.fresh.map((n) => <li key={n.id}>{n.text}</li>)}</ul>
              <button type="button" onClick={actions.dismissFresh}>Carry on</button>
            </section>
          )}
          {!suspect && state.afterwards && (
            <section className="panel afterwards">
              <h2>While your back was turned</h2>
              {state.afterwards.length === 0
                ? <p>The house is quiet. Nobody seems to have spoken to anybody.</p>
                : <ul>{state.afterwards.map((n) => <li key={n.id}>{n.text}</li>)}</ul>}
              <button type="button" onClick={actions.dismissAfterwards}>Carry on</button>
            </section>
          )}
        </div>

        {suspect && (
          <Talk key={suspect.id} view={view} state={state} suspect={suspect} place={at} actions={actions}
            onMouth={audio?.onMouth} voice={audio?.voice} extra={extra}
            canReplay={state.voiceReady && audio?.voiceOn === true && !audio.muted} />
        )}
        {state.closeup && !suspect && (
          <CloseUp key={state.closeup.propId} view={view} {...state.closeup} onClose={closeAll} />
        )}
        {state.notebook && (
          <Drawer onClose={() => actions.notebook(false)}>
            <Notebook view={view} selection={selection} onClose={() => actions.notebook(false)} />
          </Drawer>
        )}
      </div>
      {!suspect && (
        <FloorPlan view={view} here={at} disabled={busy || walking} onGo={actions.go}
          where={Object.fromEntries(Object.values(standings).map((s) => [s.suspectId, s.place]))} />
      )}
    </div>
  );
}
