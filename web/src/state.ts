// What the screen is showing. Game facts come only from the server's view.
import type { PlayerView } from '../../engine/view.ts';
import type { Answer } from './api.ts';

export type Notice = PlayerView['notices'][number];

export type Pending =
  | { kind: 'talk'; suspectId: string; question: string; shownIds: string[] }
  | { kind: 'end'; suspectId: string }
  | { kind: 'search'; placeId: string }
  | { kind: 'accuse' };

export interface UiState {
  view: PlayerView | null;
  wrongAccusationCost: number;
  /** Past the start screen. */
  opened: boolean;
  /** The suspect whose room is open before the first question. */
  visiting: string | null;
  pending: Pending | null;
  error: string | null;
  drafts: Record<string, string>;
  attached: Record<string, string[]>;
  /** Notices raised by the last action, shown prominently. */
  fresh: Notice[];
  /** What happened between interviews, until dismissed. */
  afterwards: Notice[] | null;
  /** The place whose findings are on screen. */
  place: { placeId: string; found: string[] } | null;
  accusing: boolean;
}

export const MAX_QUESTION = 500;

export const initialState: UiState = {
  view: null, wrongAccusationCost: 0, opened: false, visiting: null, pending: null, error: null,
  drafts: {}, attached: {}, fresh: [], afterwards: null, place: null, accusing: false,
};

export type Action =
  | { type: 'loaded'; answer: Answer; opened: boolean }
  | { type: 'open' }
  | { type: 'visit'; suspectId: string }
  | { type: 'leave' }
  | { type: 'draft'; suspectId: string; text: string }
  | { type: 'dictate'; suspectId: string; text: string }
  | { type: 'attach'; suspectId: string; id: string }
  | { type: 'pending'; pending: Pending }
  | { type: 'done'; answer: Answer }
  | { type: 'failed'; message: string; answer?: Answer }
  | { type: 'dismissAfterwards' }
  | { type: 'reread'; placeId: string }
  | { type: 'closePlace' }
  | { type: 'accusing'; open: boolean }
  | { type: 'reset' };

/** The room on screen: an interrogation in progress always wins. */
export function roomOf(state: UiState): string | null {
  return state.view?.activeSuspectId ?? state.visiting;
}

function done(state: UiState, answer: Answer): UiState {
  const before = state.view;
  const { view } = answer;
  const seen = new Set(before?.notices.map((n) => n.id));
  const fresh = view.notices.filter((n) => !seen.has(n.id));
  const next: UiState = {
    ...state, view, wrongAccusationCost: answer.wrongAccusationCost, pending: null, error: null, fresh,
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
  }
  if (pending?.kind === 'search') {
    const had = new Set(before?.notebook.clues.map((c) => c.id));
    next.place = { placeId: pending.placeId, found: view.notebook.clues.filter((c) => !had.has(c.id)).map((c) => c.id) };
  }
  if (pending?.kind === 'accuse') next.accusing = false;
  return next;
}

export function reducer(state: UiState, action: Action): UiState {
  switch (action.type) {
    case 'loaded':
      return {
        ...initialState, view: action.answer.view, wrongAccusationCost: action.answer.wrongAccusationCost,
        opened: action.opened,
      };
    case 'open':
      return { ...state, opened: true };
    case 'visit':
      return { ...state, visiting: action.suspectId, error: null, fresh: [], afterwards: null, place: null };
    case 'leave':
      return { ...state, visiting: null, error: null, fresh: [] };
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
      return { ...state, pending: action.pending, error: null, fresh: [], afterwards: null };
    case 'done':
      return done(state, action.answer);
    case 'failed':
      return {
        ...state, pending: null, error: action.message, accusing: false,
        ...(action.answer ? { view: action.answer.view } : {}),
      };
    case 'dismissAfterwards':
      return { ...state, afterwards: null };
    case 'reread':
      return { ...state, place: { placeId: action.placeId, found: [] } };
    case 'closePlace':
      return { ...state, place: null };
    case 'accusing':
      return { ...state, accusing: action.open };
    case 'reset':
      return initialState;
  }
}
