// Events, orders and what follows from them. Plain reading of recorded facts: no line of text is
// ever looked at, and nothing here calls a model.
import type { CaseEvent, CaseFile, Condition, GameState, Place, Suspect } from './types.ts';

export const hasFired = (state: GameState, eventId: string): boolean => state.fired?.some((x) => x.id === eventId) ?? false;
export const firedIds = (state: GameState): Set<string> => new Set(state.fired?.map((x) => x.id));
export const isDead = (state: GameState, suspectId: string): boolean => state.dead?.includes(suspectId) ?? false;

/** Kept apart by the latest order, whichever way round. */
export function isApart(state: GameState, a: string, b: string): boolean {
  return state.order?.kind === 'apart' && a !== b && state.order.suspectIds.includes(a) && state.order.suspectIds.includes(b);
}

export function conditionHolds(c: CaseFile, state: GameState, x: Condition): boolean {
  const noted = new Set([...state.notebook.clueIds, ...state.notebook.claimIds]);
  const order = state.order;
  const since = x.since && state.fired?.find((f) => f.id === x.since!.event);
  return (x.round === undefined || state.round >= x.round)
    && (x.questions === undefined || c.limits.questions - state.questionsLeft >= x.questions)
    && (x.holds === undefined || x.holds.every((id) => noted.has(id)))
    && (x.lacks === undefined || !x.lacks.some((id) => noted.has(id)))
    && (x.knows === undefined || x.knows.ids.every((id) => Object.hasOwn(state.suspects[x.knows!.suspect]?.known ?? {}, id)))
    && (x.messaged === undefined || (state.suspects[x.messaged.from]?.messages ?? [])
      .some((m) => m.round === state.round && m.from === x.messaged!.from && m.to === x.messaged!.to))
    && (x.planted === undefined || (state.planted ?? []).some((p) => p.to === x.planted!.to && p.about === x.planted!.about))
    && (x.event === undefined || hasFired(state, x.event))
    && (x.notEvent === undefined || !hasFired(state, x.notEvent))
    && (x.since === undefined || (!!since && state.round - since.round >= x.since.rounds))
    && (x.guarded === undefined || (order?.kind === 'guard' && order.suspectIds[0] === x.guarded))
    && (x.apart === undefined || isApart(state, x.apart[0], x.apart[1]));
}

/** A death needs its warning from an earlier round, happens once, and is never the culprit's. */
function mayDie(c: CaseFile, state: GameState, event: CaseEvent, round: number): boolean {
  const warned = state.fired?.find((f) => f.id === event.warnedBy);
  return event.at === 'round' && !state.dead?.length && event.dies !== c.solution.culpritId
    && !!warned && warned.round < round;
}

const harmful = (event: CaseEvent | undefined) => !!event && (event.harm === true || event.kind === 'death');

/** One harm a round: whether this round has had it. Another stays due and is tried again. */
function harmDone(c: CaseFile, state: GameState, round: number): boolean {
  return (state.fired ?? []).some((f) => f.round === round && harmful(c.events!.find((e) => e.id === f.id)));
}

/**
 * One pass over the events in case order, changing state. roundEnd: a message round has just been
 * applied; otherwise a look or an answer. Returns what fired, for the caller to announce.
 */
export function runEvents(c: CaseFile, state: GameState, roundEnd: boolean): CaseEvent[] {
  if (!c.events || state.status !== 'playing') return [];
  const round = roundEnd ? state.round : state.round + 1;
  const out: CaseEvent[] = [];
  for (const event of c.events) {
    if ((!roundEnd && event.at !== 'now') || hasFired(state, event.id)) continue;
    if (harmful(event) && harmDone(c, state, round)) continue;
    if (event.kind === 'death' && !mayDie(c, state, event, round)) continue;
    if (!event.when.some((x) => conditionHolds(c, state, x))) continue;
    if (event.unless?.some((x) => conditionHolds(c, state, x))) continue;
    (state.fired ??= []).push({ id: event.id, round });
    if (event.kind === 'death') (state.dead ??= []).push(event.dies!);
    out.push(event);
  }
  return out;
}

/** The fired events, in the order they fired. */
function firedEvents(c: CaseFile, state: GameState): CaseEvent[] {
  return (state.fired ?? []).flatMap((f) => c.events?.filter((e) => e.id === f.id) ?? []);
}

export interface Card { name: string; role: string; intro: string; changed: boolean }

/** A suspect's public card as it now reads. */
export function cardOf(c: CaseFile, state: GameState, s: Suspect): Card {
  const card: Card = { name: s.name, role: s.role, intro: s.intro, changed: false };
  for (const { card: x } of firedEvents(c, state)) {
    if (x?.suspectId !== s.id) continue;
    card.name = x.name ?? card.name;
    card.role = x.role ?? card.role;
    card.intro = x.intro ?? card.intro;
    card.changed = true;
  }
  return card;
}

/** What everyone has seen happen. */
export const publicNotices = (c: CaseFile, state: GameState): string[] =>
  firedEvents(c, state).flatMap((e) => (e.notice === undefined ? [] : [e.notice]));

export function placeText(state: GameState, place: Place): string {
  let text = place.text;
  for (const f of state.fired ?? []) text = place.after?.find((x) => x.event === f.id)?.text ?? text;
  return text;
}

export const revealFired = (c: CaseFile, state: GameState): boolean => firedEvents(c, state).some((e) => e.kind === 'reveal');

/** Only for a game that is over. */
export const afterwordFor = (c: CaseFile, state: GameState): string[] => (c.afterword ?? [])
  .filter((x) => !x.when || x.when.some((w) => conditionHolds(c, state, w)))
  .map((x) => x.text);
