import { useEffect, useMemo, useReducer, useRef } from 'react';
import { createApi } from './api.ts';
import { Game } from './components/Game.tsx';
import type { Actions } from './components/Game.tsx';
import { Mic } from './components/Mic.tsx';
import { act, load, newGame, openCase, safeStore } from './game.ts';
import type { Deps } from './game.ts';
import { initialState, reducer } from './state.ts';
import type { Pending } from './state.ts';

export function App() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const deps = useMemo<Deps>(() => ({ api: createApi(), store: safeStore(() => sessionStorage), dispatch }), []);
  const latest = useRef(state);
  latest.current = state;
  /** Set at once, so a second click before the next render does nothing. */
  const working = useRef(false);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    void load(deps);
  }, [deps]);

  const actions = useMemo<Actions>(() => {
    const run = (make: (gameId: string) => [Pending, Parameters<typeof act>[3]] | null) => {
      const gameId = latest.current.view?.gameId;
      if (!gameId || working.current) return;
      const step = make(gameId);
      if (!step) return;
      working.current = true;
      void act(deps, gameId, ...step).finally(() => { working.current = false; });
    };
    return {
      open: () => openCase(deps, latest.current.view!.gameId),
      visit: (suspectId) => dispatch({ type: 'visit', suspectId }),
      leave: () => dispatch({ type: 'leave' }),
      draft: (suspectId, text) => dispatch({ type: 'draft', suspectId, text }),
      attach: (suspectId, id) => dispatch({ type: 'attach', suspectId, id }),
      reread: (placeId) => dispatch({ type: 'reread', placeId }),
      closePlace: () => dispatch({ type: 'closePlace' }),
      dismissAfterwards: () => dispatch({ type: 'dismissAfterwards' }),
      accusing: (open) => dispatch({ type: 'accusing', open }),
      search: (placeId) => run((id) => [{ kind: 'search', placeId }, () => deps.api.search(id, placeId)]),
      talk: (suspectId) => run((id) => {
        const question = (latest.current.drafts[suspectId] ?? '').trim();
        const shownIds = latest.current.attached[suspectId] ?? [];
        if (!question) return null;
        return [{ kind: 'talk', suspectId, question, shownIds }, () => deps.api.talk(id, suspectId, question, shownIds)];
      }),
      end: () => run((id) => [{ kind: 'end', suspectId: latest.current.view!.activeSuspectId! }, () => deps.api.end(id)]),
      accuse: (suspectId, motiveId) => run((id) => [{ kind: 'accuse' }, () => deps.api.accuse(id, suspectId, motiveId)]),
      newGame: () => void newGame(deps),
      retry: () => { dispatch({ type: 'reset' }); void load(deps); },
    };
  }, [deps]);

  const mic = (suspectId: string) => (
    <Mic key={suspectId} disabled={state.pending !== null || state.accusing || state.view?.questionsLeft === 0}
      onText={(text) => dispatch({ type: 'dictate', suspectId, text })} />
  );

  return <Game state={state} actions={actions} extra={mic} />;
}
