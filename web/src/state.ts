// What the screen is showing. Game facts come only from the server's view.
import type { PlayerView } from '../../engine/view.ts';
import type { Board } from './board/board.ts';
import { isDead, momentsOf, signatures } from './moments.ts';
import type { Moment } from './moments.ts';
import type { Records } from './records.ts';
import type { Answer, CaseList, CaseSummary } from './api.ts';

export type Notice = PlayerView['notices'][number];

export type Pending =
  | { kind: 'talk'; suspectId: string; question: string; shownIds: string[] }
  | { kind: 'end'; suspectId: string; place: string }
  | { kind: 'examine'; propId: string }
  | { kind: 'accuse' }
  | { kind: 'plant'; suspectId: string; about: string };

/** A thing being looked at. `found` is what it gave up; `again` if it had been looked at before. */
export interface Look { propId: string; found: string[]; again: boolean }

/** A word the player has planted. `after` is how much had been said by then, to place it in the talk. */
export interface Planted { to: string; about: string; after: number }

/** What this browser keeps about a game beyond the server's view. */
export interface Kept {
  planted?: Planted[];
  /** Full screens already seen. */
  seen?: string[];
  /** Each place as it was when the player last stood there. */
  places?: Record<string, string>;
}

/** A question that has just come up, or been answered. */
export interface News {
  id: string;
  question: string;
  closed: boolean;
  /** Answered before the player was ever told of the question. */
  sudden?: true;
}

/** The unfinished game the menu offers to go back to. */
export interface Resume { id: string; caseId: string; title: string; questionsLeft: number }

export interface UiState {
  view: PlayerView | null;
  /** The cases to choose from, while none is chosen. */
  cases: CaseSummary[] | null;
  resume: Resume | null;
  /** A case chosen before the menu knew of the unfinished game it would replace. */
  ask: string | null;
  records: Records;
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
  /** The thing being looked at closely, and perhaps one of the things within it. `point` is where it is in the scene. */
  closeup: Look & { point: { x: number; y: number }; inner: Look | null } | null;
  /** What each thing gave up, as far as this browser saw. The server never tells. */
  found: Record<string, string[]>;
  /** The notebook drawer. */
  notebook: boolean;
  /** The drawer of things still to learn. It and the notebook take turns. */
  leads: boolean;
  /** Read out one at a time, the first first. */
  news: News[];
  /** The evidence board, once it has been looked at. It is the player's own and stays in this browser. */
  board: Board | null;
  boardOpen: boolean;
  /** The pairs seen talking have been left behind: no more bubbles over them. */
  hushed: boolean;
  accusing: boolean;
  /** The player is being asked whether to leave for the main menu. */
  exiting: boolean;
  /** Where the interview being ended is, while the constable's order is chosen. */
  ordering: string | null;
  /** Who has had a question charged in the interview in progress, as far as this page saw. */
  asked: string | null;
  planted: Planted[];
  seen: string[];
  /** The player has read the latest answer and gone on to what came of it. */
  readOn: boolean;
  /** See Kept.places. */
  known: Record<string, string>;
  /**
   * The end of a case as it is being watched: still in the room while the confession is heard, then the
   * closing scene. null at any other time, so a reloaded game opens on the report.
   */
  finale: 'room' | 'scene' | null;
}

export const MAX_QUESTION = 500;
const MAX_NEWS = 2;

export const initialState: UiState = {
  view: null, cases: null, resume: null, ask: null, records: {}, wrongAccusationCost: 0, testMode: false, voiceReady: false, listenReady: false, opened: false, visiting: null, pending: null, error: null,
  drafts: {}, attached: {}, fresh: [], afterwards: null, accusing: false, exiting: false,
  ordering: null, asked: null, planted: [], seen: [], readOn: false, known: {},
  at: null, closeup: null, found: {}, notebook: false, leads: false, news: [], board: null, boardOpen: false, hushed: false, finale: null,
};

export type Action =
  | ({ type: 'cases'; resume?: Resume | null; records?: Records } & CaseList)
  | { type: 'loaded'; answer: Answer; opened: boolean; at?: string | null; found?: Record<string, string[]>; since?: number; kept?: Kept }
  | { type: 'ask'; caseId: string; resume: Resume }
  | { type: 'unask' }
  | { type: 'open' }
  | { type: 'visit'; suspectId: string; place: string }
  | { type: 'go'; placeId: string }
  | { type: 'look'; propId: string; point: { x: number; y: number } }
  | { type: 'inspect'; propId: string }
  /** Up one level: from the thing within to what holds it, from that to the room. */
  | { type: 'closeup' }
  | { type: 'notebook'; open: boolean }
  | { type: 'leads'; open: boolean }
  | { type: 'newsRead' }
  | { type: 'board'; board: Board }
  | { type: 'boardOpen'; open: boolean }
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
  | { type: 'exiting'; open: boolean }
  | { type: 'ordering'; place: string | null }
  | { type: 'readOn' }
  | { type: 'seen'; key: string }
  | { type: 'saw'; placeId: string; signature: string }
  | { type: 'takeIn' }
  | { type: 'finaleDone' }
  | { type: 'watchAgain' }
  | { type: 'reset' };

/** Who is being talked to: an interrogation in progress always wins. */
export function roomOf(state: UiState): string | null {
  return state.view?.activeSuspectId ?? state.visiting;
}

/** The full screen to show now, if there is one and nothing else is in the way. */
export function momentDue(state: UiState): Moment | null {
  const { view } = state;
  if (!view || !state.opened || state.pending || state.ordering || state.exiting || state.accusing
    || state.boardOpen || state.closeup || state.notebook || state.leads) return null;
  // In a talk the answer is read first.
  if (roomOf(state) && !state.readOn) return null;
  return momentsOf(view, state.seen)[0] ?? null;
}

/** After an answer: who has now been charged a question, and whether whoever is visited still lives. */
function since(state: UiState, view: PlayerView): Pick<UiState, 'asked' | 'visiting'> {
  const { pending, view: before } = state;
  const charged = pending?.kind === 'talk' && view.activeSuspectId === pending.suspectId
    && !!before && view.questionsLeft < before.questionsLeft;
  const asked = charged ? pending.suspectId : view.activeSuspectId === state.asked ? state.asked : null;
  return { asked, visiting: state.visiting && isDead(view, state.visiting) ? null : state.visiting };
}

/** Questions that opened or closed between two views. */
function leadNews(before: PlayerView, now: PlayerView, queued: News[]): News[] {
  const old = new Map(before.leads.map((l) => [l.id, l.closed]));
  return now.leads.filter((l) => old.get(l.id) !== l.closed).map(({ id, question, closed }) => {
    // The slip on show is the first; one behind it has not been seen.
    const untold = !old.has(id) || queued.slice(1).some((n) => n.id === id && !n.closed);
    return { id, question, closed, ...(closed && untold ? { sudden: true as const } : {}) };
  });
}

const lookAt = (state: UiState, propId: string): Look => ({
  propId, found: state.found[propId] ?? [],
  again: state.view?.places.some((p) => p.props.some((x) => x.id === propId && x.examined)) ?? false,
});

function done(state: UiState, answer: Answer): UiState {
  const before = state.view;
  const { view } = answer;
  const seen = new Set(before?.notices.map((n) => n.id));
  const fresh = view.notices.filter((n) => !seen.has(n.id));
  const next: UiState = {
    ...state, view, wrongAccusationCost: answer.wrongAccusationCost, testMode: answer.testMode, voiceReady: answer.voiceReady === true, listenReady: answer.listenReady === true, pending: null, error: null, fresh,
  };
  if (before) {
    const news = leadNews(before, view, state.news);
    // The latest few only: the full list is a press away.
    if (news.length) next.news = [...state.news.filter((n) => !news.some((x) => x.id === n.id)), ...news].slice(-MAX_NEWS);
  }
  const pending = state.pending;
  if (pending?.kind === 'talk') {
    // A failed answer uses no question, and nothing shown with it counted, so all of it stays ready to resend.
    const unanswered = before?.questionsLeft === view.questionsLeft;
    if (!unanswered) {
      next.drafts = { ...state.drafts, [pending.suspectId]: '' };
      next.attached = { ...state.attached, [pending.suspectId]: [] };
    }
    next.visiting = pending.suspectId;
  }
  if (pending?.kind === 'plant') {
    next.visiting = pending.suspectId;
    next.planted = [...state.planted, { to: pending.suspectId, about: pending.about, after: view.transcripts[pending.suspectId]?.length ?? 0 }];
  }
  if (pending?.kind === 'end') {
    next.visiting = null;
    next.fresh = [];
    next.afterwards = fresh;
    next.at = pending.place;
    next.notebook = false;
    next.leads = false;
    next.hushed = false;
  }
  Object.assign(next, since({ ...state, visiting: next.visiting }, view));
  const { closeup } = state;
  // Something seen under a close look waits for the player to step back, along with what was already waiting.
  if (pending?.kind === 'examine' && closeup) next.fresh = [...state.fresh, ...fresh];
  if (pending?.kind === 'examine' && closeup && [closeup.propId, closeup.inner?.propId].includes(pending.propId)) {
    const had = new Set(before?.notebook.clues.map((c) => c.id));
    const found = view.notebook.clues.filter((c) => !had.has(c.id)).map((c) => c.id);
    next.closeup = closeup.propId === pending.propId ? { ...closeup, found } : { ...closeup, inner: { ...closeup.inner!, found } };
    if (found.length) next.found = { ...state.found, [pending.propId]: found };
  }
  if (pending?.kind === 'accuse') next.accusing = false;
  if (before?.status === 'playing' && view.status !== 'playing') {
    // A confession is heard out where it is made; any other end goes straight to the scene. So does
    // one found to have been made already, while someone else was being asked.
    next.finale = pending?.kind === 'talk' && pending.suspectId === view.ending?.arrested ? 'room' : 'scene';
    Object.assign(next, { news: [], notebook: false, leads: false, boardOpen: false, accusing: false, closeup: null });
  }
  return next;
}

export function reducer(state: UiState, action: Action): UiState {
  switch (action.type) {
    case 'cases':
      return { ...initialState, cases: action.cases, testMode: action.testMode, resume: action.resume ?? null, records: action.records ?? {} };
    case 'loaded':
      return {
        ...initialState, view: action.answer.view, wrongAccusationCost: action.answer.wrongAccusationCost,
        testMode: action.answer.testMode,
        voiceReady: action.answer.voiceReady === true,
        listenReady: action.answer.listenReady === true,
        opened: action.opened, at: action.at ?? null, found: action.found ?? {},
        // The page was reloaded while the others were talking: show what came of it, this once.
        afterwards: action.since === undefined ? null : action.answer.view.notices.filter((n) => n.id > action.since!),
        planted: action.kept?.planted ?? [], seen: action.kept?.seen ?? [],
        known: { ...signatures(action.answer.view), ...action.kept?.places },
      };
    case 'ask':
      return { ...state, ask: action.caseId, resume: action.resume, error: null };
    case 'unask':
      return { ...state, ask: null };
    case 'open':
      return { ...state, opened: true };
    case 'visit':
      return { ...state, visiting: action.suspectId, at: action.place, error: null, fresh: [], afterwards: null, closeup: null, boardOpen: false };
    case 'go':
      return { ...state, at: action.placeId, error: null, fresh: [], afterwards: null, closeup: null };
    case 'look':
      return {
        ...state, error: null, fresh: [], afterwards: null,
        closeup: { ...lookAt(state, action.propId), point: action.point, inner: null },
      };
    case 'inspect':
      return state.closeup ? { ...state, closeup: { ...state.closeup, inner: lookAt(state, action.propId) } } : state;
    case 'closeup':
      return { ...state, closeup: state.closeup?.inner ? { ...state.closeup, inner: null } : null };
    case 'notebook':
      return { ...state, notebook: action.open, leads: false };
    case 'leads':
      return { ...state, leads: action.open, notebook: false };
    case 'newsRead':
      return { ...state, news: state.news.slice(1) };
    case 'board':
      return { ...state, board: action.board };
    case 'boardOpen':
      return { ...state, boardOpen: action.open, notebook: false, leads: false };
    case 'dismissFresh':
      return { ...state, fresh: [], error: null };
    case 'leave':
      return { ...state, visiting: null, error: null, fresh: [], notebook: false, leads: false };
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
      if (!now.includes(action.id) && now.length >= (state.view?.maxShown ?? 0)) return state;
      const next = now.includes(action.id) ? now.filter((x) => x !== action.id) : [...now, action.id];
      return { ...state, attached: { ...state.attached, [action.suspectId]: next } };
    }
    case 'pending':
      return {
        ...state, pending: action.pending, error: null, fresh: [], afterwards: null,
        hushed: state.hushed || action.pending.kind === 'talk', ordering: null, readOn: false,
      };
    case 'done':
      return done(state, action.answer);
    case 'failed':
      // The reply was lost on the way, and it ended the case: take it as if it had arrived.
      if (state.view?.status === 'playing' && action.answer && action.answer.view.status !== 'playing') return done(state, action.answer);
      return {
        ...state, pending: null, error: action.message, accusing: false,
        closeup: state.pending?.kind === 'examine' ? null : state.closeup,
        ...(action.answer ? since(state, action.answer.view) : {}),
        ...(action.answer ? { view: action.answer.view, testMode: action.answer.testMode, voiceReady: action.answer.voiceReady === true, listenReady: action.answer.listenReady === true } : {}),
      };
    case 'dismissAfterwards':
      return { ...state, afterwards: null };
    case 'accusing':
      return { ...state, accusing: action.open, notebook: false, leads: false };
    // Whatever is open stays as it is underneath, so that the keyboard can go back to the button.
    case 'exiting':
      return { ...state, exiting: action.open };
    case 'ordering':
      return { ...state, ordering: action.place };
    case 'readOn':
      return { ...state, readOn: true };
    case 'seen':
      return state.seen.includes(action.key) ? state : { ...state, seen: [...state.seen, action.key] };
    case 'saw':
      return { ...state, known: { ...state.known, [action.placeId]: action.signature } };
    case 'takeIn':
      return state.finale === 'room' ? { ...state, finale: 'scene', fresh: [] } : state;
    case 'finaleDone':
      return state.finale === 'scene' ? { ...state, finale: null } : state;
    case 'watchAgain':
      return state.view?.ending && state.finale === null ? { ...state, finale: 'scene', boardOpen: false } : state;
    case 'reset':
      return { ...initialState, testMode: state.testMode };
  }
}
