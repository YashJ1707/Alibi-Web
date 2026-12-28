// What the player can do, wired to the server and the reducer. No React, so it can be tested.
import type { Actions } from './components/Game.tsx';
import { firstBoard, readBoard } from './board/board.ts';
import { itemsOf } from './board/items.ts';
import {
  act, chooseCase, continueGame, keepAsked, keepBoard, keepFound, keepPlace, keepPlanted, keepSaw, keepSeen, load, openCase, savedAsked, savedBoard, toMenu,
} from './game.ts';
import type { Deps } from './game.ts';
import type { GivenOrder } from '../../engine/types.ts';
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
    // What has been looked at may be further on than what is shown.
    if ((get().held?.view ?? view).places.some((p) => p.props.some((x) => x.id === propId && x.examined))) return;
    const had = new Set(view.notebook.clues.map((c) => c.id));
    run((id) => [{ kind: 'examine', propId }, async () => {
      const answer = await api.examine(id, propId);
      const found = answer.view.notebook.clues.filter((c) => !had.has(c.id)).map((c) => c.id);
      if (found.length) keepFound(store, view.gameId, propId, found);
      return answer;
    }]);
  };
  const end = (place: string, order?: GivenOrder) => run((id) => [{ kind: 'end', suspectId: get().view!.activeSuspectId!, place, ...(order ? { order } : {}) }, async () => {
    const answer = await api.end(id, order);
    keepAsked(store, id, undefined);
    return answer;
  }]);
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
      const before = get().view!.questionsLeft;
      return [{ kind: 'talk', suspectId, question, shownIds }, async () => {
        const answer = await api.talk(id, suspectId, question, shownIds);
        if (answer.view.activeSuspectId !== suspectId) keepAsked(store, id, undefined);
        else if (answer.view.questionsLeft < before) keepAsked(store, id, suspectId);
        return answer;
      }];
    }),
    end: (place) => {
      const { view, asked } = get();
      // An order is offered for an interview that will earn a round: one with a question in it.
      const who = view?.activeSuspectId;
      if (view?.orders && view.status === 'playing' && who && (asked === who || savedAsked(store, view.gameId) === who)) {
        dispatch({ type: 'ordering', place });
      } else end(place);
    },
    order: (given) => {
      const { ordering } = get();
      if (ordering !== null) end(ordering, given);
    },
    cancelOrder: () => dispatch({ type: 'ordering', place: null }),
    plant: (suspectId, about) => run((id) => [{ kind: 'plant', suspectId, about }, async () => {
      const last = get().view!.notices.at(-1)?.id ?? 0;
      const answer = await api.plant(id, suspectId, about);
      const notices = answer.view.notices.filter((n) => n.id > last).map((n) => n.id);
      keepPlanted(store, id, { to: suspectId, about, after: answer.view.transcripts[suspectId]?.length ?? 0, ...(notices.length ? { notices } : {}) });
      return answer;
    }]),
    readOn: () => dispatch({ type: 'readOn' }),
    seen: (key) => {
      const { view } = get();
      if (view) keepSeen(store, view.gameId, key);
      dispatch({ type: 'seen', key });
    },
    saw: (placeId, signature) => {
      const { view } = get();
      if (view) keepSaw(store, view.gameId, placeId, signature);
      dispatch({ type: 'saw', placeId, signature });
    },
    accuse: (suspectId, motiveId) => run((id) => [{ kind: 'accuse' }, () => api.accuse(id, suspectId, motiveId)]),
    exiting: (open) => dispatch({ type: 'exiting', open }),
    toMenu: () => void toMenu(deps),
    retry: () => { dispatch({ type: 'reset' }); void load(deps); },
  };
}
