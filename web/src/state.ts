// What the screen is showing. Game facts come only from the server's view.
import type { PlayerView } from '../../engine/view.ts';
import type { Answer } from './api.ts';

export type Notice = PlayerView['notices'][number];

export type Pending =
  | { kind: 'talk'; suspectId: string; question: string; shownIds: string[] }
  | { kind: 'end'; suspectId: string; place: string }
  | { kind: 'examine'; propId: string }
  | { kind: 'accuse' };

export interface UiState {
  view: PlayerView | null;
  wrongAccusationCost: number;
  /** The server says its suspects are scripted. Outlives a new game. */
  testMode: boolean;
  voiceReady: boolean;
  /** The server can write down what the player says. */
  listenReady: boolean;
  /** Past the start screen. */
  opened: boolean;
  /** The place the player is standing in; null until they have walked anywhere. */
  at: string | null;
  /** The suspect being talked to before the first question. */
  visiting: string | null;
  pending: Pending | null;
  error: string | null;
  drafts: Record<string, string>;
  attached: Record<string, string[]>;
  /** Notices raised by the last action, shown prominently. */
  fresh: Notice[];
  /** What happened between interviews, until dismissed. */
  afterwards: Notice[] | null;
  /** The thing being looked at closely. `point` is where it is in the scene; `found` is what it just gave up. */
  closeup: { propId: string; point: { x: number; y: number }; found: string[]; again: boolean } | null;
  /** What each thing gave up, as far as this browser saw. The server never tells. */
  found: Record<string, string[]>;
  /** The notebook drawer. */
  notebook: boolean;
  /** The pairs seen talking have been left behind: no more bubbles over them. */
  hushed: boolean;
  accusing: boolean;
}

export const MAX_QUESTION = 500;

export const initialState: UiState = {
  view: null, wrongAccusationCost: 0, testMode: false, voiceReady: false, listenReady: false, opened: false, visiting: null, pending: null, error: null,
  drafts: {}, attached: {}, fresh: [], afterwards: null, accusing: false,
  at: null, closeup: null, found: {}, notebook: false, hushed: false,
};

export type Action =
  | { type: 'loaded'; answer: Answer; opened: boolean; at?: string | null; found?: Record<string, string[]>; since?: number }
  | { type: 'open' }
  | { type: 'visit'; suspectId: string; place: string }
  | { type: 'go'; placeId: string }
  | { type: 'look'; propId: string; point: { x: number; y: number } }
  | { type: 'closeup' }
  | { type: 'notebook'; open: boolean }
  | { type: 'dismissFresh' }
  | { type: 'leave' }
  | { type: 'draft'; suspectId: string; text: string }
  | { type: 'dictate'; suspectId: string; text: string }
  | { type: 'attach'; suspectId: string; id: string }
  | { type: 'pending'; pending: Pending }
  | { type: 'done'; answer: Answer }
  | { type: 'failed'; message: string; answer?: Answer }
  | { type: 'dismissAfterwards' }
  | { type: 'accusing'; open: boolean }
  | { type: 'reset' };

/** Who is being talked to: an interrogation in progress always wins. */
export function roomOf(state: UiState): string | null {
  return state.view?.activeSuspectId ?? state.visiting;
}

function done(state: UiState, answer: Answer): UiState {
  const before = state.view;
  const { view } = answer;
  const seen = new Set(before?.notices.map((n) => n.id));
  const fresh = view.notices.filter((n) => !seen.has(n.id));
  const next: UiState = {
    ...state, view, wrongAccusationCost: answer.wrongAccusationCost, testMode: answer.testMode, voiceReady: answer.voiceReady === true, listenReady: answer.listenReady === true, pending: null, error: null, fresh,
  };
  const pending = state.pending;
  if (pending?.kind === 'talk') {
    // A suspect who could not be reached costs nothing, so the question stays ready to resend.
    const unanswered = fresh.some((n) => n.kind === 'silent') && before?.questionsLeft === view.questionsLeft;
    if (!unanswered) {
      next.drafts = { ...state.drafts, [pending.suspectId]: '' };
      next.attached = { ...state.attached, [pending.suspectId]: [] };
    }
    next.visiting = pending.suspectId;
  }
  if (pending?.kind === 'end') {
    next.visiting = null;
    next.fresh = [];
    next.afterwards = fresh;
    next.at = pending.place;
    next.notebook = false;
    next.hushed = false;
  }
  if (pending?.kind === 'examine' && state.closeup?.propId === pending.propId) {
    const had = new Set(before?.notebook.clues.map((c) => c.id));
    const found = view.notebook.clues.filter((c) => !had.has(c.id)).map((c) => c.id);
    next.closeup = { ...state.closeup, found };
    if (found.length) next.found = { ...state.found, [pending.propId]: found };
  }
  if (pending?.kind === 'accuse') next.accusing = false;
  return next;
}

export function reducer(state: UiState, action: Action): UiState {
  switch (action.type) {
    case 'loaded':
      return {
        ...initialState, view: action.answer.view, wrongAccusationCost: action.answer.wrongAccusationCost,
        testMode: action.answer.testMode,
        voiceReady: action.answer.voiceReady === true,
        listenReady: action.answer.listenReady === true,
        opened: action.opened, at: action.at ?? null, found: action.found ?? {},
        // The page was reloaded while the others were talking: show what came of it, this once.
        afterwards: action.since === undefined ? null : action.answer.view.notices.filter((n) => n.id > action.since!),
      };
    case 'open':
      return { ...state, opened: true };
    case 'visit':
      return { ...state, visiting: action.suspectId, at: action.place, error: null, fresh: [], afterwards: null, closeup: null };
    case 'go':
      return { ...state, at: action.placeId, error: null, fresh: [], afterwards: null, closeup: null };
    case 'look':
      return {
        ...state, error: null, fresh: [], afterwards: null,
        closeup: {
          propId: action.propId, point: action.point, found: state.found[action.propId] ?? [],
          again: state.view?.places.some((p) => p.props.some((x) => x.id === action.propId && x.examined)) ?? false,
        },
      };
    case 'closeup':
      return { ...state, closeup: null };
    case 'notebook':
      return { ...state, notebook: action.open };
    case 'dismissFresh':
      return { ...state, fresh: [], error: null };
    case 'leave':
      return { ...state, visiting: null, error: null, fresh: [], notebook: false };
    case 'draft':
      return { ...state, drafts: { ...state.drafts, [action.suspectId]: action.text } };
    case 'dictate': {
      // Spoken words join what is already in the box, for the player to edit.
      const typed = (state.drafts[action.suspectId] ?? '').trimEnd();
      const text = (typed ? `${typed} ${action.text}` : action.text).slice(0, MAX_QUESTION);
      return { ...state, drafts: { ...state.drafts, [action.suspectId]: text } };
    }
    case 'attach': {
      const now = state.attached[action.suspectId] ?? [];
      const next = now.includes(action.id) ? now.filter((x) => x !== action.id) : [...now, action.id];
      return { ...state, attached: { ...state.attached, [action.suspectId]: next } };
    }
    case 'pending':
      return {
        ...state, pending: action.pending, error: null, fresh: [], afterwards: null,
        hushed: state.hushed || action.pending.kind === 'talk',
      };
    case 'done':
      return done(state, action.answer);
    case 'failed':
      return {
        ...state, pending: null, error: action.message, accusing: false,
        closeup: state.pending?.kind === 'examine' ? null : state.closeup,
        ...(action.answer ? { view: action.answer.view, testMode: action.answer.testMode, voiceReady: action.answer.voiceReady === true, listenReady: action.answer.listenReady === true } : {}),
      };
    case 'dismissAfterwards':
      return { ...state, afterwards: null };
    case 'accusing':
      return { ...state, accusing: action.open, notebook: false };
    case 'reset':
      return { ...initialState, testMode: state.testMode };
  }
}
