// Talks to the server and reports to the reducer. No React here.
import { ApiError } from './api.ts';
import type { Answer, Api } from './api.ts';
import type { Board } from './board/board.ts';
import { signatures } from './moments.ts';
import { readRecords, record } from './records.ts';
import type { Store } from './records.ts';
import type { GivenOrder } from '../../engine/types.ts';
import type { Action, Kept, Pending, Planted, Resume } from './state.ts';

const KEY = 'alibi.game';
const BOARD_KEY = 'alibi.board';
/** Kept by the tab: the id of the game this tab is in. A new tab has none, and gets the menu. */
const HERE_KEY = 'alibi.here';

export type { Store };

export interface Deps {
  api: Api;
  /** Kept when the browser is closed: the game, the board and the records. */
  store: Store;
  /** Kept by this tab alone. */
  tab: Store;
  dispatch: (action: Action) => void;
  /** Shortest time the walk back to the courtyard stays on screen. */
  interludeMs?: number;
  /** How often to ask, after a reload, whether the others have finished talking. */
  pollMs?: number;
}

/**
 * Storage can throw when the browser blocks it or is full. What it will not take is held in memory for
 * the life of the page, so that a game left for the menu can still be continued.
 */
export function safeStore(get: () => Store): Store {
  /** What the storage does not have as it should; null for a removal it refused. */
  const held = new Map<string, string | null>();
  const write = (k: string, v: string | null, run: (s: Store) => void) => {
    try {
      run(get());
      held.delete(k);
    } catch {
      held.set(k, v);
    }
  };
  return {
    getItem: (k) => {
      if (held.has(k)) return held.get(k)!;
      try {
        return get().getItem(k);
      } catch {
        return null;
      }
    },
    setItem: (k, v) => write(k, v, (s) => s.setItem(k, v)),
    removeItem: (k) => write(k, null, (s) => s.removeItem(k)),
  };
}

interface Saved extends Kept {
  /** Who has had a question charged in the interview in progress. */
  asked?: string;
  id: string;
  opened: boolean;
  at?: string;
  /** Clue ids each thing gave up in this browser. */
  found?: Record<string, string[]>;
  /** An interrogation was being ended: the last notice seen before it, and where it was. */
  ending?: { since: number; place: string; order?: GivenOrder };
}

/** Whatever the browser kept is checked before it is believed. */
function saved(store: Store): Saved | null {
  try {
    const data = JSON.parse(store.getItem(KEY) ?? 'null') as Record<string, unknown> | null;
    if (typeof data?.id !== 'string') return null;
    const found = Object.entries((data.found ?? {}) as Record<string, unknown>)
      .filter((e): e is [string, string[]] => Array.isArray(e[1]) && e[1].every((x) => typeof x === 'string'));
    const ending = data.ending as Saved['ending'];
    const given = ending?.order;
    const order = ['guard', 'apart', 'listen'].includes(given?.kind as string) && Array.isArray(given?.suspectIds)
      && given.suspectIds.every((x) => typeof x === 'string') ? given : undefined;
    const planted = (Array.isArray(data.planted) ? data.planted as Partial<Planted>[] : [])
      .filter((x): x is Planted => typeof x?.to === 'string' && typeof x.about === 'string' && typeof x.after === 'number'
        && (x.notices === undefined || (Array.isArray(x.notices) && x.notices.every((n) => typeof n === 'number'))));
    const seen = (Array.isArray(data.seen) ? data.seen as unknown[] : []).filter((x): x is string => typeof x === 'string');
    const places = Object.entries((data.places ?? {}) as Record<string, unknown>)
      .filter((e): e is [string, string] => typeof e[1] === 'string');
    return {
      id: data.id,
      opened: data.opened === true,
      ...(typeof data.at === 'string' ? { at: data.at } : {}),
      ...(found.length ? { found: Object.fromEntries(found) } : {}),
      ...(typeof ending?.since === 'number' && typeof ending.place === 'string' ? { ending: { since: ending.since, place: ending.place, ...(order ? { order } : {}) } } : {}),
      ...(typeof data.asked === 'string' ? { asked: data.asked } : {}),
      ...(planted.length ? { planted } : {}),
      ...(seen.length ? { seen } : {}),
      ...(places.length ? { places: Object.fromEntries(places) } : {}),
    };
  } catch {
    return null;
  }
}

const save = (store: Store, data: Saved) => store.setItem(KEY, JSON.stringify(data));

/** Changes something kept with the saved game, unless another tab has since saved a different one. */
function keep(store: Store, gameId: string, change: (old: Saved) => Partial<Saved>): void {
  const old = saved(store);
  if (old?.id === gameId) save(store, { ...old, ...change(old) });
}

/** Keeps the player's place, so a refresh leaves them there. */
export const keepPlace = (store: Store, gameId: string, at: string) => keep(store, gameId, () => ({ at }));

export const keepFound = (store: Store, gameId: string, propId: string, ids: string[]) =>
  keep(store, gameId, (old) => ({ found: { ...old.found, [propId]: ids } }));

/** Who has been asked a question in the interview in progress, or nobody. */
export const keepAsked = (store: Store, gameId: string, asked: string | undefined) => keep(store, gameId, () => ({ asked }));
export const savedAsked = (store: Store, gameId: string): string | undefined => {
  const old = saved(store);
  return old?.id === gameId ? old.asked : undefined;
};

export const keepPlanted = (store: Store, gameId: string, planted: Planted) =>
  keep(store, gameId, (old) => ({ planted: [...old.planted ?? [], planted] }));

export const keepSeen = (store: Store, gameId: string, key: string) =>
  keep(store, gameId, (old) => ({ seen: [...new Set([...old.seen ?? [], key])] }));

export const keepSaw = (store: Store, gameId: string, placeId: string, signature: string) =>
  keep(store, gameId, (old) => ({ places: { ...old.places, [placeId]: signature } }));

/** The board belongs to one game: another game's is not this one's. */
export function savedBoard(store: Store, gameId: string): unknown {
  try {
    const data = JSON.parse(store.getItem(BOARD_KEY) ?? 'null') as { game?: unknown; board?: unknown } | null;
    return data?.game === gameId ? data.board : null;
  } catch {
    return null;
  }
}

export function keepBoard(store: Store, gameId: string, board: Board): void {
  const old = saved(store);
  if (old && old.id !== gameId) return;
  store.setItem(BOARD_KEY, JSON.stringify({ game: gameId, board }));
}

/** Drops a game that is over or gone, and nothing that belongs to another. */
function forget({ store, tab }: Deps, gameId: string): void {
  if (saved(store)?.id === gameId) {
    store.removeItem(KEY);
    store.removeItem(BOARD_KEY);
  }
  if (tab.getItem(HERE_KEY) === gameId) tab.removeItem(HERE_KEY);
}

/** Picks up a game, including one reloaded while an interrogation was being ended. */
async function resume(deps: Deps, old: Saved, first: Answer): Promise<void> {
  const { api, store, dispatch, pollMs = 1000 } = deps;
  const loaded = { type: 'loaded' as const, answer: first, opened: old.opened, at: old.at ?? null, found: old.found ?? {}, kept: { planted: old.planted, seen: old.seen, places: old.places } };
  // A game saved before places were kept is taken as it now stands.
  if (!old.places) keep(store, old.id, () => ({ places: signatures(first.view) }));
  record(store, first.view);
  const { ending } = old;
  if (!ending) {
    dispatch(loaded);
    return;
  }
  const done = () => keep(store, old.id, () => ({ ending: undefined, at: ending.place }));
  if (first.view.activeSuspectId === null) {
    dispatch({ ...loaded, at: ending.place, since: ending.since, order: ending.order });
    done();
    return;
  }
  // The round is still running on the server: wait with the player.
  dispatch(loaded);
  dispatch({ type: 'pending', pending: { kind: 'end', suspectId: first.view.activeSuspectId, place: ending.place, order: ending.order } });
  for (let tries = 0; tries < 180; tries++) {
    await new Promise((resolve) => setTimeout(resolve, pollMs));
    const answer = await api.get(old.id);
    if (answer.view.activeSuspectId === null) {
      dispatch({ type: 'done', answer });
      record(store, answer.view);
      done();
      return;
    }
  }
  keep(store, old.id, () => ({ ending: undefined }));
  dispatch({ type: 'failed', message: 'The interrogation did not end. Try ending it again.' });
}

const forgotten = (err: unknown): err is ApiError => err instanceof ApiError && err.status === 404;

const offer = ({ gameId, caseId, title, questionsLeft }: Answer['view']): Resume => ({ id: gameId, caseId, title, questionsLeft });

/** Resumes the game this tab is in. Otherwise shows the menu, offering the saved game if it can go on. */
export async function load(deps: Deps): Promise<void> {
  const { api, store, tab, dispatch } = deps;
  let lost: string | null = null;
  let unfinished: Resume | null = null;
  try {
    const old = saved(store);
    if (old) {
      const here = tab.getItem(HERE_KEY) === old.id;
      try {
        const answer = await api.get(old.id);
        if (here) {
          await resume(deps, old, answer);
          return;
        }
        const { view } = answer;
        // A finished game stays saved: a tab that is still in it must find its report after a refresh.
        if (view.status === 'playing') unfinished = offer(view);
        else record(store, view);
      } catch (err) {
        if (!forgotten(err)) throw err;
        forget(deps, old.id);
        lost = err.message;
      }
    }
    dispatch({ type: 'cases', ...await api.cases(), resume: unfinished, records: readRecords(store) });
    if (lost) dispatch({ type: 'failed', message: lost });
  } catch (err) {
    dispatch({ type: 'failed', message: (err as Error).message });
  }
}

/** The saved game as it is now, if it can still be played. */
async function unfinishedGame({ api }: Deps, id: string): Promise<Resume | null> {
  try {
    const { view } = await api.get(id);
    return view.status === 'playing' ? offer(view) : null;
  } catch (err) {
    if (forgotten(err)) return null;
    throw err;
  }
}

/**
 * Starts a case, at its opening. `replacing` is the unfinished game the player agreed to lose. The saved
 * game is read again here, for another tab may have saved one since the menu was drawn.
 */
export async function chooseCase(deps: Deps, caseId: string, replacing?: string): Promise<void> {
  const { api, store, tab, dispatch } = deps;
  try {
    const old = saved(store);
    if (old && old.id !== replacing) {
      const resume = await unfinishedGame(deps, old.id);
      if (resume) {
        dispatch({ type: 'ask', caseId, resume });
        return;
      }
    }
    const answer = await api.create(caseId);
    save(store, { id: answer.view.gameId, opened: false, places: signatures(answer.view) });
    store.removeItem(BOARD_KEY);
    tab.setItem(HERE_KEY, answer.view.gameId);
    dispatch({ type: 'loaded', answer, opened: false });
  } catch (err) {
    dispatch({ type: 'failed', message: (err as Error).message });
  }
}

/** Goes back into the game the menu named. If another is saved by now, the menu is drawn afresh. */
export async function continueGame(deps: Deps, id: string): Promise<void> {
  if (saved(deps.store)?.id !== id) {
    await toMenu(deps);
    return;
  }
  deps.tab.setItem(HERE_KEY, id);
  deps.dispatch({ type: 'reset' });
  await load(deps);
}

export function openCase({ store, dispatch }: Deps, gameId: string): void {
  keep(store, gameId, () => ({ opened: true }));
  dispatch({ type: 'open' });
}

/** Leaves whatever is on screen for the menu. Nothing unfinished is lost. */
export async function toMenu(deps: Deps): Promise<void> {
  deps.tab.removeItem(HERE_KEY);
  deps.dispatch({ type: 'reset' });
  await load(deps);
}

/** One player action against the server. Returns whether it worked. */
export async function act(
  deps: Deps, gameId: string, pending: Pending, call: () => Promise<Answer>, lastNotice = 0,
): Promise<boolean> {
  const { api, dispatch, interludeMs = 1200 } = deps;
  dispatch({ type: 'pending', pending });
  if (pending.kind === 'end') keep(deps.store, gameId, () => ({ ending: { since: lastNotice, place: pending.place, order: pending.order } }));
  const pause = pending.kind === 'end' ? new Promise((resolve) => setTimeout(resolve, interludeMs)) : null;
  try {
    const answer = await call();
    await pause;
    dispatch({ type: 'done', answer });
    record(deps.store, answer.view);
    if (pending.kind === 'end') keep(deps.store, gameId, () => ({ ending: undefined, at: pending.place }));
    return true;
  } catch (err) {
    if (forgotten(err)) {
      forget(deps, gameId);
      await toMenu(deps);
      dispatch({ type: 'failed', message: err.message });
      return false;
    }
    keep(deps.store, gameId, () => ({ ending: undefined }));
    // The action may have half happened (a round can run before a question fails): show what is true now.
    const answer = await api.get(gameId).catch(() => undefined);
    dispatch({ type: 'failed', message: (err as Error).message, ...(answer ? { answer } : {}) });
    if (answer) record(deps.store, answer.view);
    if (pending.kind === 'end' && answer?.view.activeSuspectId === null) keep(deps.store, gameId, () => ({ at: pending.place }));
    return false;
  }
}
