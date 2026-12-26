// Talks to the server and reports to the reducer. No React here.
import { ApiError } from './api.ts';
import type { Answer, Api } from './api.ts';
import type { Action, Pending } from './state.ts';

export const CASE_ID = 'haldi-night';
const KEY = 'alibi.game';

export type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

export interface Deps {
  api: Api;
  store: Store;
  dispatch: (action: Action) => void;
  /** Shortest time the walk back to the courtyard stays on screen. */
  interludeMs?: number;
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

function saved(store: Store): { id: string; opened: boolean } | null {
  try {
    const data = JSON.parse(store.getItem(KEY) ?? 'null') as { id?: unknown; opened?: unknown } | null;
    return typeof data?.id === 'string' ? { id: data.id, opened: data.opened === true } : null;
  } catch {
    return null;
  }
}

const save = (store: Store, id: string, opened: boolean) => store.setItem(KEY, JSON.stringify({ id, opened }));

/** Resumes the saved game, or starts one if there is none or the server has forgotten it. */
export async function load({ api, store, dispatch }: Deps): Promise<void> {
  try {
    const old = saved(store);
    if (old) {
      try {
        dispatch({ type: 'loaded', answer: await api.get(old.id), opened: old.opened });
        return;
      } catch (err) {
        if (!(err instanceof ApiError && err.status === 404)) throw err;
        store.removeItem(KEY);
      }
    }
    const answer = await api.create(CASE_ID);
    save(store, answer.view.gameId, false);
    dispatch({ type: 'loaded', answer, opened: false });
  } catch (err) {
    dispatch({ type: 'failed', message: (err as Error).message });
  }
}

export function openCase({ store, dispatch }: Deps, gameId: string): void {
  save(store, gameId, true);
  dispatch({ type: 'open' });
}

export async function newGame(deps: Deps): Promise<void> {
  deps.store.removeItem(KEY);
  deps.dispatch({ type: 'reset' });
  await load(deps);
}

/** One player action against the server. Returns whether it worked. */
export async function act(deps: Deps, gameId: string, pending: Pending, call: () => Promise<Answer>): Promise<boolean> {
  const { api, dispatch, interludeMs = 1200 } = deps;
  dispatch({ type: 'pending', pending });
  const pause = pending.kind === 'end' ? new Promise((resolve) => setTimeout(resolve, interludeMs)) : null;
  try {
    const answer = await call();
    await pause;
    dispatch({ type: 'done', answer });
    return true;
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) {
      await newGame(deps);
      return false;
    }
    // The action may have half happened (a round can run before a question fails): show what is true now.
    const answer = await api.get(gameId).catch(() => undefined);
    dispatch({ type: 'failed', message: (err as Error).message, ...(answer ? { answer } : {}) });
    return false;
  }
}
