// Chooses the screen. All state comes in as props, so it can be rendered in tests.
import type { ReactNode } from 'react';
import { roomOf } from '../state.ts';
import type { SpeechDriver } from '../speaking.ts';
import type { Notice, UiState } from '../state.ts';
import type { FinaleSound } from '../finale/Scene.tsx';
import { Accuse } from './Accuse.tsx';
import { CaseList } from './CaseList.tsx';
import { Ending } from './Ending.tsx';
import { Finale } from './Finale.tsx';
import { Intro } from './Intro.tsx';
import { World } from './World.tsx';
import type { WorldActions } from './World.tsx';

export interface Actions extends WorldActions {
  choose: (caseId: string) => void;
  open: () => void;
  accusing: (open: boolean) => void;
  accuse: (suspectId: string, motiveId: string) => void;
  retry: () => void;
  /** The closing scene is over, or was skipped. */
  finaleDone: () => void;
  watchAgain: () => void;
}

export interface Audio {
  muted: boolean;
  onMute: () => void;
  onMouth: (suspectId: string) => void;
  onWalk: () => void;
  /** A stamp has fallen across a talk. */
  onStamp?: (kind: Notice['kind']) => void;
  /** Something in the closing scene should be heard. */
  onCue?: (sound: FinaleSound) => void;
  voice?: SpeechDriver;
  /** The player's choice; offered only while the server can speak. */
  voiceOn?: boolean;
  onVoice?: () => void;
}

/** Shown on every screen while the server's suspects are scripted. */
export const TEST_BANNER = 'Test mode: scripted replies, not real suspects';

interface Props {
  state: UiState;
  actions: Actions;
  extra?: (suspectId: string) => ReactNode;
  audio?: Audio;
}

export function Game(props: Props) {
  return (
    <>
      {props.state.testMode && <p className="test-banner" role="note">{TEST_BANNER}</p>}
      {screen(props)}
    </>
  );
}

function screen({ state, actions, extra, audio }: Props) {
  const { view } = state;
  if (!view && state.cases) return <CaseList cases={state.cases} error={state.error} onChoose={actions.choose} />;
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
  if (view.status !== 'playing' && state.finale !== 'room') {
    if (state.finale === 'scene') return <Finale view={view} onCue={audio?.onCue} onDone={actions.finaleDone} />;
    return <Ending view={view} board={state.boardOpen ? state.board : null} onBoard={actions.board} onArrange={actions.arrange} onNew={actions.newGame} onWatch={actions.watchAgain} />;
  }
  if (!state.opened) return <Intro view={view} onOpen={actions.open} onLeave={actions.newGame} />;

  const busy = state.pending !== null;
  const talking = roomOf(state);
  return (
    <>
      <World view={view} state={state} actions={actions} audio={audio} extra={talking ? extra?.(talking) : undefined} />
      {state.pending?.kind === 'end' && (
        <div className="interlude" role="status" tabIndex={-1}>
          <p>You step away...</p>
          <small>Behind you, voices drop to a murmur.</small>
        </div>
      )}
      {state.accusing && (
        <Accuse view={view} cost={state.wrongAccusationCost} busy={busy} onAccuse={actions.accuse} onCancel={() => actions.accusing(false)} />
      )}
    </>
  );
}
