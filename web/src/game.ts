// Talks to the server and reports to the reducer. No React here.
import { ApiError } from './api.ts';
import type { Answer, Api } from './api.ts';
import type { Board } from './board/board.ts';
import type { Action, Pending } from './state.ts';

const KEY = 'alibi.game';
const BOARD_KEY = 'alibi.board';

export type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

export interface Deps {
  api: Api;
  store: Store;
  dispatch: (action: Action) => void;
  /** Shortest time the walk back to the courtyard stays on screen. */
  interludeMs?: number;
  /** How often to ask, after a reload, whether the others have finished talking. */
  pollMs?: number;
}

/** sessionStorage can throw when the browser blocks it; the game still works without a resume. */
export function safeStore(get: () => Store): Store {
  const attempt = <T>(run: (s: Store) => T, fallback: T): T => {
    try {
      return run(get());
    } catch {
      return fallback;
    }
  };
  return {
    getItem: (k) => attempt((s) => s.getItem(k), null),
    setItem: (k, v) => attempt((s) => s.setItem(k, v), undefined),
    removeItem: (k) => attempt((s) => s.removeItem(k), undefined),
  };
}

interface Saved {
  id: string;
  opened: boolean;
  at?: string;
  /** Clue ids each thing gave up in this browser. */
  found?: Record<string, string[]>;
  /** An interrogation was being ended: the last notice seen before it, and where it was. */
  ending?: { since: number; place: string };
}

/** Whatever the browser kept is checked before it is believed. */
function saved(store: Store): Saved | null {
  try {
    const data = JSON.parse(store.getItem(KEY) ?? 'null') as Record<string, unknown> | null;
    if (typeof data?.id !== 'string') return null;
    const found = Object.entries((data.found ?? {}) as Record<string, unknown>)
      .filter((e): e is [string, string[]] => Array.isArray(e[1]) && e[1].every((x) => typeof x === 'string'));
    const ending = data.ending as Saved['ending'];
    return {
      id: data.id,
      opened: data.opened === true,
      ...(typeof data.at === 'string' ? { at: data.at } : {}),
      ...(found.length ? { found: Object.fromEntries(found) } : {}),
      ...(typeof ending?.since === 'number' && typeof ending.place === 'string' ? { ending } : {}),
    };
  } catch {
    return null;
  }
}

const save = (store: Store, data: Saved) => store.setItem(KEY, JSON.stringify(data));

/** Changes something kept with the saved game, if there is one. */
function keep(store: Store, change: (old: Saved) => Partial<Saved>): void {
  const old = saved(store);
  if (old) save(store, { ...old, ...change(old) });
}

/** Keeps the player's place, so a refresh leaves them there. */
export const keepPlace = (store: Store, at: string) => keep(store, () => ({ at }));

export const keepFound = (store: Store, propId: string, ids: string[]) =>
  keep(store, (old) => ({ found: { ...old.found, [propId]: ids } }));

/** The board belongs to one game: another game's is not this one's. */
export function savedBoard(store: Store, gameId: string): unknown {
  try {
    const data = JSON.parse(store.getItem(BOARD_KEY) ?? 'null') as { game?: unknown; board?: unknown } | null;
    return data?.game === gameId ? data.board : null;
  } catch {
    return null;
  }
}

export const keepBoard = (store: Store, gameId: string, board: Board) => store.setItem(BOARD_KEY, JSON.stringify({ game: gameId, board }));

/** Picks up a game, including one reloaded while an interrogation was being ended. */
async function resume(deps: Deps, old: Saved, first: Answer): Promise<void> {
  const { api, store, dispatch, pollMs = 1000 } = deps;
  const loaded = { type: 'loaded' as const, answer: first, opened: old.opened, at: old.at ?? null, found: old.found ?? {} };
  const { ending } = old;
  if (!ending) {
    dispatch(loaded);
    return;
  }
  const done = () => keep(store, () => ({ ending: undefined, at: ending.place }));
  if (first.view.activeSuspectId === null) {
    dispatch({ ...loaded, at: ending.place, since: ending.since });
    done();
    return;
  }
  // The round is still running on the server: wait with the player.
  dispatch(loaded);
  dispatch({ type: 'pending', pending: { kind: 'end', suspectId: first.view.activeSuspectId, place: ending.place } });
  for (let tries = 0; tries < 180; tries++) {
    await new Promise((resolve) => setTimeout(resolve, pollMs));
    const answer = await api.get(old.id);
    if (answer.view.activeSuspectId === null) {
      dispatch({ type: 'done', answer });
      done();
      return;
    }
  }
  keep(store, () => ({ ending: undefined }));
  dispatch({ type: 'failed', message: 'The interrogation did not end. Try ending it again.' });
}

/** Resumes the saved game, or offers the cases if there is none or the server has forgotten it. */
export async function load(deps: Deps): Promise<void> {
  const { api, store, dispatch } = deps;
  let lost: string | null = null;
  try {
    const old = saved(store);
    if (old) {
      try {
        await resume(deps, old, await api.get(old.id));
        return;
      } catch (err) {
        if (!(err instanceof ApiError && err.status === 404)) throw err;
        store.removeItem(KEY);
        lost = err.message;
      }
    }
    dispatch({ type: 'cases', ...await api.cases() });
    if (lost) dispatch({ type: 'failed', message: lost });
  } catch (err) {
    dispatch({ type: 'failed', message: (err as Error).message });
  }
}

/** Starts a case, at its opening panels. */
export async function chooseCase({ api, store, dispatch }: Deps, caseId: string): Promise<void> {
  try {
    const answer = await api.create(caseId);
    save(store, { id: answer.view.gameId, opened: false });
    dispatch({ type: 'loaded', answer, opened: false });
  } catch (err) {
    dispatch({ type: 'failed', message: (err as Error).message });
  }
}

export function openCase({ store, dispatch }: Deps, gameId: string): void {
  keep(store, () => ({ id: gameId, opened: true }));
  dispatch({ type: 'open' });
}

export async function newGame(deps: Deps): Promise<void> {
  deps.store.removeItem(KEY);
  deps.dispatch({ type: 'reset' });
  await load(deps);
}

/** One player action against the server. Returns whether it worked. */
export async function act(
  deps: Deps, gameId: string, pending: Pending, call: () => Promise<Answer>, lastNotice = 0,
): Promise<boolean> {
  const { api, dispatch, interludeMs = 1200 } = deps;
  dispatch({ type: 'pending', pending });
  if (pending.kind === 'end') keep(deps.store, () => ({ ending: { since: lastNotice, place: pending.place } }));
  const pause = pending.kind === 'end' ? new Promise((resolve) => setTimeout(resolve, interludeMs)) : null;
  try {
    const answer = await call();
    await pause;
    dispatch({ type: 'done', answer });
    if (pending.kind === 'end') keep(deps.store, () => ({ ending: undefined, at: pending.place }));
    return true;
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) {
      await newGame(deps);
      dispatch({ type: 'failed', message: err.message });
      return false;
    }
    keep(deps.store, () => ({ ending: undefined }));
    // The action may have half happened (a round can run before a question fails): show what is true now.
    const answer = await api.get(gameId).catch(() => undefined);
    dispatch({ type: 'failed', message: (err as Error).message, ...(answer ? { answer } : {}) });
    return false;
  }
}
