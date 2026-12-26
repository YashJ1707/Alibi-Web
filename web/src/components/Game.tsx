// Chooses the screen. All state comes in as props, so it can be rendered in tests.
import type { ReactNode } from 'react';
import { roomOf } from '../state.ts';
import type { UiState } from '../state.ts';
import { Accuse } from './Accuse.tsx';
import { Ending } from './Ending.tsx';
import { Header } from './Header.tsx';
import { House } from './House.tsx';
import type { HouseActions } from './House.tsx';
import { Room } from './Room.tsx';
import type { RoomActions } from './Room.tsx';
import { StartScreen } from './StartScreen.tsx';

export interface Actions extends HouseActions, RoomActions {
  open: () => void;
  accusing: (open: boolean) => void;
  accuse: (suspectId: string, motiveId: string) => void;
  newGame: () => void;
  retry: () => void;
}

export function Game({ state, actions, extra }: { state: UiState; actions: Actions; extra?: (suspectId: string) => ReactNode }) {
  const { view } = state;
  if (!view) {
    return (
      <main className="loading">
        {state.error ? (
          <>
            <p className="error" role="alert">{state.error}</p>
            <button type="button" onClick={actions.retry}>Try again</button>
          </>
        ) : <p role="status">Lighting the lamps...</p>}
      </main>
    );
  }
  if (view.status !== 'playing') return <Ending view={view} onNew={actions.newGame} />;
  if (!state.opened) return <StartScreen view={view} onOpen={actions.open} />;

  const busy = state.pending !== null;
  const suspect = view.suspects.find((s) => s.id === roomOf(state));
  return (
    <>
      <Header view={view} busy={busy} onAccuse={() => actions.accusing(true)} />
      {suspect
        ? <Room key={suspect.id} view={view} state={state} suspect={suspect} actions={actions} extra={extra?.(suspect.id)} />
        : <House view={view} state={state} actions={actions} />}
      {state.pending?.kind === 'end' && (
        <div className="interlude" role="status">
          <p>You step out into the courtyard...</p>
          <small>Behind you, voices drop to a murmur.</small>
        </div>
      )}
      {state.accusing && (
        <Accuse view={view} cost={state.wrongAccusationCost} busy={busy} onAccuse={actions.accuse} onCancel={() => actions.accusing(false)} />
      )}
    </>
  );
}
