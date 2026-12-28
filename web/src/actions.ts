// What the player can do, wired to the server and the reducer. No React, so it can be tested.
import type { Actions } from './components/Game.tsx';
import { firstBoard, readBoard } from './board/board.ts';
import { itemsOf } from './board/items.ts';
import { act, chooseCase, continueGame, keepBoard, keepFound, keepPlace, load, openCase, savedBoard, toMenu } from './game.ts';
import type { Deps } from './game.ts';
import type { PlayerView } from '../../engine/view.ts';
import type { Pending, UiState } from './state.ts';

export function createActions(deps: Deps, get: () => UiState): Actions {
  const { api, store, dispatch } = deps;
  /** Set at once, so a second click before the next render does nothing. */
  let working = false;
  const run = (make: (gameId: string) => [Pending, Parameters<typeof act>[3]] | null) => {
    const view = get().view;
    if (!view || working) return;
    const step = make(view.gameId);
    if (!step) return;
    working = true;
    void act(deps, view.gameId, ...step, view.notices.at(-1)?.id ?? 0).finally(() => { working = false; });
  };
  /** Asks the server about a thing the first time; looking again is only reading. */
  const examine = (view: PlayerView, propId: string) => {
    if (view.places.some((p) => p.props.some((x) => x.id === propId && x.examined))) return;
    const had = new Set(view.notebook.clues.map((c) => c.id));
    run((id) => [{ kind: 'examine', propId }, async () => {
      const answer = await api.examine(id, propId);
      const found = answer.view.notebook.clues.filter((c) => !had.has(c.id)).map((c) => c.id);
      if (found.length) keepFound(store, view.gameId, propId, found);
      return answer;
    }]);
  };
  return {
    choose: (caseId, replacing) => {
      if (working) return;
      working = true;
      void chooseCase(deps, caseId, replacing).finally(() => { working = false; });
    },
    stay: () => dispatch({ type: 'unask' }),
    continueGame: (gameId) => {
      if (working) return;
      working = true;
      void continueGame(deps, gameId).finally(() => { working = false; });
    },
    open: () => openCase(deps, get().view!.gameId),
    visit: (suspectId, place) => {
      keepPlace(store, get().view!.gameId, place);
      dispatch({ type: 'visit', suspectId, place });
    },
    go: (placeId) => {
      keepPlace(store, get().view!.gameId, placeId);
      dispatch({ type: 'go', placeId });
    },
    leave: () => dispatch({ type: 'leave' }),
    draft: (suspectId, text) => dispatch({ type: 'draft', suspectId, text }),
    attach: (suspectId, id) => dispatch({ type: 'attach', suspectId, id }),
    notebook: (open) => dispatch({ type: 'notebook', open }),
    leads: (open) => dispatch({ type: 'leads', open }),
    newsRead: () => dispatch({ type: 'newsRead' }),
    board: (open) => {
      const { view, board } = get();
      if (open && view && !board) {
        const known = itemsOf(view).map((x) => x.id);
        dispatch({ type: 'board', board: readBoard(savedBoard(store, view.gameId), known) ?? firstBoard(known) });
      }
      dispatch({ type: 'boardOpen', open });
    },
    arrange: (board) => {
      const { view } = get();
      if (!view) return;
      keepBoard(store, view.gameId, board);
      dispatch({ type: 'board', board });
    },
    closeup: () => dispatch({ type: 'closeup' }),
    dismissAfterwards: () => dispatch({ type: 'dismissAfterwards' }),
    dismissFresh: () => dispatch({ type: 'dismissFresh' }),
    accusing: (open) => dispatch({ type: 'accusing', open }),
    takeIn: () => dispatch({ type: 'takeIn' }),
    finaleDone: () => dispatch({ type: 'finaleDone' }),
    watchAgain: () => dispatch({ type: 'watchAgain' }),
    look: (propId, point) => {
      const view = get().view;
      if (working || !view) return;
      dispatch({ type: 'look', propId, point });
      examine(view, propId);
    },
    inspect: (propId) => {
      const view = get().view;
      if (working || !view) return;
      dispatch({ type: 'inspect', propId });
      examine(view, propId);
    },
    talk: (suspectId) => run((id) => {
      const question = (get().drafts[suspectId] ?? '').trim();
      const shownIds = get().attached[suspectId] ?? [];
      if (!question) return null;
      return [{ kind: 'talk', suspectId, question, shownIds }, () => api.talk(id, suspectId, question, shownIds)];
    }),
    end: (place) => run((id) => [{ kind: 'end', suspectId: get().view!.activeSuspectId!, place }, () => api.end(id)]),
    accuse: (suspectId, motiveId) => run((id) => [{ kind: 'accuse' }, () => api.accuse(id, suspectId, motiveId)]),
    toMenu: () => void toMenu(deps),
    retry: () => { dispatch({ type: 'reset' }); void load(deps); },
  };
}
