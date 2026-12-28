// State transitions. Every function returns a new state and leaves its input alone.
import { GameError } from './errors.ts';
import { cardOf, firedIds, isApart, isDead, runEvents } from './events.ts';
import { propList, visibleProps } from './props.ts';
import { isConfession, isSayable, isTold, legalMoves, MAX_SHOWN, satisfied, suspectState } from './rules.ts';
import type { CaseFile, Claim, GameState, GivenOrder, Message, MoveOption, Notice, Reply, Source, Suspect } from './types.ts';

export function newGame(c: CaseFile, gameId: string): GameState {
  return {
    gameId,
    caseId: c.id,
    status: 'playing',
    questionsLeft: c.limits.questions,
    accusationsLeft: c.limits.accusations,
    notebook: { clueIds: [...c.startClueIds], claimIds: [] },
    examined: [],
    broken: [],
    retired: [],
    wronglyAccused: [],
    active: null,
    round: 0,
    notices: [],
    suspects: Object.fromEntries(c.suspects.map((s) => [s.id, { known: {}, history: [], messages: [] }])),
  };
}

function suspect(c: CaseFile, id: string): Suspect {
  const s = c.suspects.find((x) => x.id === id);
  if (!s) throw new GameError('There is no such suspect.');
  return s;
}
export const shortName = (s: { name: string }) => s.name.split(' ')[0]!;
/** What a notice calls somebody: by the card as it now reads. */
export const calledNow = (c: CaseFile, state: GameState, s: Suspect) => shortName(cardOf(c, state, s));

function assertPlaying(state: GameState) {
  if (state.status !== 'playing') throw new GameError('This case is closed.', 'over');
}

function push(state: GameState, kind: Notice['kind'], text: string, seen?: Notice['seen']) {
  state.notices.push({ id: state.notices.length + 1, kind, text, ...(seen ? { seen } : {}) });
}
export function addNotice(state: GameState, kind: Notice['kind'], text: string): GameState {
  const next = structuredClone(state);
  push(next, kind, text);
  return next;
}

function assertAlive(c: CaseFile, state: GameState, s: Suspect) {
  if (isDead(state, s.id)) throw new GameError(`${calledNow(c, state, s)} is dead.`);
}

/** Runs the events due now, changing state, and announces what everyone can see of them. */
function happen(c: CaseFile, state: GameState, roundEnd: boolean) {
  for (const event of runEvents(c, state, roundEnd)) {
    if (event.notice === undefined) continue;
    push(state, event.kind === 'warning' || event.kind === 'death' ? event.kind : 'event', event.notice);
  }
}

/** Looking is free: the budget is for questions. Looking again changes nothing. */
export function examine(c: CaseFile, state: GameState, propId: string): { state: GameState; found: string[] } {
  assertPlaying(state);
  const place = c.places.find((p) => propList(p).some((x) => x.prop.id === propId));
  // A prop not yet visible is refused exactly like one that does not exist.
  const prop = place && visibleProps(place, new Set(state.examined), firedIds(state)).find((x) => x.prop.id === propId)?.prop;
  if (!prop) throw new GameError('There is nothing like that to look at.');
  if (state.examined.includes(propId)) return { state, found: [] };
  const next = structuredClone(state);
  next.examined.push(propId);
  const found = prop.clueIds.filter((id) => !next.notebook.clueIds.includes(id));
  next.notebook.clueIds.push(...found);
  happen(c, next, false);
  return { state: next, found };
}

/**
 * Checks a question and applies what was shown. The returned state is what the suspect
 * answers from; pass it to applyReply.
 */
export function beginQuestion(
  c: CaseFile, state: GameState, suspectId: string, shownIds: string[],
): { state: GameState; options: MoveOption[] } {
  assertPlaying(state);
  const who = suspect(c, suspectId);
  assertAlive(c, state, who);
  if (state.active && state.active.suspectId !== suspectId) throw new GameError('End the current interrogation first.');
  if (state.questionsLeft <= 0) throw new GameError('No questions left. You can still accuse.');
  if (new Set(shownIds).size !== shownIds.length) throw new GameError('You listed the same item twice.');
  if (shownIds.length > MAX_SHOWN) {
    throw new GameError(`Show at most ${MAX_SHOWN} things with one question. What you have shown still counts, so put the rest with the next.`);
  }
  const notebook = [...state.notebook.clueIds, ...state.notebook.claimIds];
  if (!shownIds.every((id) => notebook.includes(id))) throw new GameError('You can only show what is in your notebook.');

  // A confession now ends the case, but a game saved before it did may still be playing with one noted.
  if (suspectId !== c.solution.culpritId && shownIds.some((id) => isConfession(c, c.claims.find((x) => x.id === id)))) {
    throw new GameError('Keep the confession for your accusation.');
  }

  const next = structuredClone(state);
  next.active ??= { suspectId, asked: 0 };
  const s = suspectState(next, suspectId);
  for (const id of shownIds) s.known[id] ??= { via: 'shown' };
  const caught = c.claims.filter((x) =>
    x.speakerId === suspectId && next.notebook.claimIds.includes(x.id) && !next.broken.includes(x.id)
    && x.brokenBy?.some((id) => shownIds.includes(id)));
  if (caught.length) {
    next.broken.push(...caught.map((x) => x.id));
    // Named in the notebook's words, which the player already has.
    const quoted = caught.map((x) => `"${x.text}"`).join(' and ');
    // Named, so that it cannot be read as being about what the suspect says next.
    const against = shownIds.filter((id) => caught.some((x) => x.brokenBy!.includes(id)));
    const labels = [...new Set(against.map((id) => shownLabel(c, next, id, suspectId)))];
    const names = labels.join(' and ');
    const heard = caught.every((x) => !isTold(next, x.id));
    push(next, 'broken', `${names.charAt(0).toUpperCase()}${names.slice(1)} ${labels.length > 1 ? 'do' : 'does'} not fit what `
      + `${calledNow(c, next, who)} ${heard ? 'was overheard saying' : 'told you earlier'}: ${quoted}`);
  }
  return { state: next, options: legalMoves(c, next, suspectId, [...shownIds, ...freshPlants(next, suspectId)]) };
}

/** What this suspect has been told and not yet answered: it presses like something just shown. */
export function freshPlants(state: GameState, suspectId: string): string[] {
  return (state.planted ?? []).filter((p) => p.fresh && p.to === suspectId).map((p) => `plant:${p.about}`);
}

/**
 * After an answer, a planted word presses no more, unless something else took the answer and a
 * statement it opens is still waiting to be told.
 */
function spendPlants(c: CaseFile, state: GameState, suspectId: string, said: string[]) {
  for (const p of state.planted ?? []) {
    if (p.to !== suspectId || !p.fresh) continue;
    const word = `plant:${p.about}`;
    const opens = c.claims.filter((x) => x.speakerId === suspectId && x.unlock?.some((ids) => ids.includes(word)));
    const waiting = !opens.some((x) => said.includes(x.id))
      && opens.some((x) => !isTold(state, x.id) && isSayable(c, state, x, [word]));
    if (!waiting) delete p.fresh;
  }
}

/**
 * Tells a suspect that another has named them. Not a question, but it opens the interrogation,
 * as a question would.
 */
export function plant(c: CaseFile, state: GameState, to: string, about: string): GameState {
  assertPlaying(state);
  if (!c.plants) throw new GameError('You have no such thing to tell them.');
  const who = suspect(c, to);
  const named = suspect(c, about);
  assertAlive(c, state, who);
  assertAlive(c, state, named);
  if (!c.plants.pairs.some((p) => p.to === to && p.about === about)) throw new GameError('You have no such thing to tell them.');
  if (state.active && state.active.suspectId !== to) throw new GameError('End the current interrogation first.');
  if (state.planted?.some((p) => p.to === to && p.about === about)) throw new GameError('You have already told them that.');
  const left = state.plantsLeft ?? c.plants.count;
  if (left <= 0) throw new GameError('You have used that trick as often as you dare.');
  const next = structuredClone(state);
  next.active ??= { suspectId: to, asked: 0 };
  suspectState(next, to).known[`plant:${about}`] ??= { via: 'planted' };
  (next.planted ??= []).push({ to, about, fresh: true });
  next.plantsLeft = left - 1;
  happen(c, next, false);
  return next;
}

/** A clue's name inside a sentence. Quoted, so no name needs an article: neither "the Rohit's photo" nor "showed Doctor's note". */
export const clueLabel = (name: string) => `"${name}"`;

/** A thing shown, as a notice to the suspect it was shown to calls it. */
function shownLabel(c: CaseFile, state: GameState, id: string, shownTo: string): string {
  const clue = c.clues.find((x) => x.id === id);
  if (clue) return clueLabel(clue.name);
  const said = c.claims.find((x) => x.id === id)!;
  return said.speakerId === shownTo ? 'an earlier statement' : `what ${calledNow(c, state, suspect(c, said.speakerId))} said`;
}

/** Why a story changed, in words the player can see. */
function storyNotice(c: CaseFile, state: GameState, claim: Claim, shownIds: string[]): string {
  const who = calledNow(c, state, suspect(c, claim.speakerId));
  const s = suspectState(state, claim.speakerId);
  const conjunctions = satisfied(claim, s, state);
  // "You showed what Meera said" reads badly of Meera: their own words are quoted back to them.
  const showed = (ids: string[]) => {
    const own = (id: string) => c.claims.some((x) => x.id === id && x.speakerId === claim.speakerId);
    const things = [...new Set(ids.filter((id) => !own(id)).map((id) => shownLabel(c, state, id, claim.speakerId)))];
    const parts = [
      ...(things.length ? [`showed ${things.join(' and ')}`] : []),
      ...(ids.some(own) ? ['quoted an earlier statement back'] : []),
    ];
    return `${who}'s story changed when you ${parts.join(' and ')}.`;
  };
  const shown = [...new Set(conjunctions.flat().filter((id) => shownIds.includes(id)))];
  if (shown.length) return showed(shown);
  const told = freshPlants(state, claim.speakerId).find((id) => conjunctions.flat().includes(id));
  if (told) {
    return `${who}'s story changed when you said that ${calledNow(c, state, suspect(c, told.slice('plant:'.length)))} had named ${who}.`;
  }
  if (conjunctions.flat().some((id) => id.startsWith('event:'))) return `${who}'s story changed after what has happened.`;
  for (const id of conjunctions.flat()) {
    const source: Source | undefined = s.known[id];
    if (source?.via === 'message') {
      // Their own interview set off that round: naming them would read as talking to themselves.
      if (source.afterSpeakingTo === claim.speakerId) return `${who}'s story changed after the household talked.`;
      return `${who}'s story changed after you spoke to ${calledNow(c, state, suspect(c, source.afterSpeakingTo))}.`;
    }
  }
  const earlier = [...new Set(conjunctions[0] ?? [])].filter((id) => !/^(msg|plant|event):/.test(id));
  if (earlier.length) return showed(earlier);
  return `${who}'s story changed.`;
}

/** Records a validated reply to a question started with beginQuestion. A confession ends the case. */
export function applyReply(
  c: CaseFile, state: GameState, suspectId: string, question: string, shownIds: string[], reply: Reply,
  { charge = true }: { charge?: boolean } = {},
): GameState {
  const next = structuredClone(state);
  const s = suspectState(next, suspectId);
  let changed: Claim | undefined;
  let confessed = false;
  const revealedIds: string[] = [];
  for (const id of reply.claimIds) {
    const claim = c.claims.find((x) => x.id === id)!;
    if (isTold(next, id)) continue;
    // One only overheard is told now for the first time, with all that goes with it.
    if (next.notebook.claimIds.includes(id)) next.overheard = next.overheard!.filter((x) => x !== id);
    else next.notebook.claimIds.push(id);
    confessed ||= isConfession(c, claim);
    s.known[id] ??= { via: 'said' };
    for (const clueId of claim.reveals ?? []) {
      s.known[clueId] ??= { via: 'said' };
      // Only what is new to the player is handed over.
      if (next.notebook.clueIds.includes(clueId)) continue;
      next.notebook.clueIds.push(clueId);
      revealedIds.push(clueId);
    }
    if (claim.replaces?.length) {
      next.retired.push(...claim.replaces.filter((old) => !next.retired.includes(old)));
      // A story the player never heard cannot be seen to change.
      if (claim.replaces.some((old) => state.notebook.claimIds.includes(old))) changed ??= claim;
    }
  }
  // A confession is its own news: no story notice beside it, even if the old story was never heard.
  if (confessed) push(next, 'confession', `${calledNow(c, next, suspect(c, suspectId))} has confessed.`);
  else if (changed) push(next, 'story', storyNotice(c, next, changed, shownIds));
  s.history.push({ question, shownIds: [...shownIds], line: reply.line, move: reply.move, claimIds: [...reply.claimIds], revealedIds });
  if (charge) {
    next.questionsLeft -= 1;
    if (next.active) next.active.asked += 1;
    spendPlants(c, next, suspectId, reply.claimIds);
  }
  // The case is over: there is no interrogation to end and no message round to run.
  if (confessed) {
    next.status = 'solved';
    next.active = null;
  }
  // A turn lost to a fault fires nothing.
  if (charge) happen(c, next, false);
  return next;
}

/**
 * Sets the order for the round about to run, or clears the last one. Refuses one the case does not
 * offer, one naming the dead, or one naming somebody twice.
 */
export function applyOrder(c: CaseFile, state: GameState, order?: GivenOrder): GameState {
  const next = structuredClone(state);
  delete next.order;
  if (!order) return next;
  if (!c.orders?.includes(order.kind)) throw new GameError('You cannot give that order.');
  const wanted = order.kind === 'guard' ? 1 : 2;
  if (order.suspectIds.length !== wanted) throw new GameError(`That order names ${wanted === 1 ? 'one person' : 'two people'}.`);
  if (new Set(order.suspectIds).size !== wanted) throw new GameError('That order names the same person twice.');
  for (const id of order.suspectIds) assertAlive(c, next, suspect(c, id));
  next.order = { kind: order.kind, suspectIds: [...order.suspectIds] };
  return next;
}

/** What passed between the two being listened to goes in the notebook, never the words used. */
function listen(c: CaseFile, state: GameState, [a, b]: string[]) {
  const passed = [a!, b!].flatMap((from) => suspectState(state, from).messages
    .filter((m) => m.round === state.round && m.from === from && m.to === (from === a ? b : a))
    .flatMap((m) => m.claimIds))
    .filter((id) => !isConfession(c, c.claims.find((x) => x.id === id)));
  let added = false;
  for (const id of passed) {
    const clue = c.clues.some((x) => x.id === id);
    const noted = clue ? state.notebook.clueIds : state.notebook.claimIds;
    if (noted.includes(id)) continue;
    noted.push(id);
    if (!clue) (state.overheard ??= []).push(id);
    added = true;
  }
  const names = `${calledNow(c, state, suspect(c, a!))} and ${calledNow(c, state, suspect(c, b!))}`;
  if (!passed.length) push(state, 'overheard', `Your constable listened, but nothing of note passed between ${names}.`);
  else if (!added) push(state, 'overheard', `Your constable listened to ${names} and heard nothing you had not noted.`);
  else push(state, 'overheard', `Your constable overheard ${names}. What passed between them is in your notebook.`);
}

/** Ends the interrogation. interviewed is set when a message round is now due. */
export function endInterrogation(state: GameState): { state: GameState; interviewed: string | null } {
  assertPlaying(state);
  if (!state.active) throw new GameError('You are not interrogating anyone.');
  const next = structuredClone(state);
  const { suspectId, asked } = state.active;
  next.active = null;
  return { state: next, interviewed: asked > 0 ? suspectId : null };
}

const SEEN = [
  (a: string, b: string) => `${a} and ${b} were seen talking.`,
  (a: string, b: string) => `You notice ${a} speaking quietly with ${b}.`,
  (a: string, b: string) => `A constable saw ${a} take ${b} aside.`,
];

/** Whether what arrived lets the recipient say something they could not say before. */
function opensSomething(c: CaseFile, before: GameState, after: GameState, to: string): boolean {
  const sayable = (state: GameState) => legalMoves(c, state, to).flatMap((o) => o.claimIds);
  const had = new Set(sayable(before));
  return sayable(after).some((id) => !had.has(id));
}

/**
 * Applies the round's messages in case order. They were all chosen from the same earlier state.
 * The player sees at most one pair talking, only when it makes something new available, and
 * never the same two people twice.
 */
export function applyMessageRound(
  c: CaseFile, state: GameState, interviewed: string, messages: (Message & { from: string })[],
): GameState {
  const next = structuredClone(state);
  next.round += 1;
  const sent = new Set<string>();
  let noticed: { index: number; from: Suspect; to: string } | undefined;
  const pair = (a: string, b: string) => [a, b].sort().join();
  const sighted = new Set(state.notices.flatMap((n) => (n.seen ? [pair(n.seen.from, n.seen.to)] : [])));
  c.suspects.forEach((sender, index) => {
    const m = messages.find((x) => x.from === sender.id);
    if (!m || m.move === 'withhold' || sent.has(sender.id)) return;
    if (isDead(next, sender.id) || isDead(next, m.to) || isApart(next, sender.id, m.to)) return;
    sent.add(sender.id);
    const record = { round: next.round, from: sender.id, to: m.to, line: m.line, move: m.move, claimIds: [...m.claimIds] };
    suspectState(next, sender.id).messages.push(record);
    const before = structuredClone(next);
    const recipient = suspectState(next, m.to);
    recipient.messages.push(record);
    const delivered = [...m.claimIds, `msg:${sender.id}`];
    for (const id of delivered) {
      recipient.known[id] ??= { via: 'message', afterSpeakingTo: interviewed };
    }
    if (!noticed && !sighted.has(pair(sender.id, m.to)) && opensSomething(c, before, next, m.to)) {
      noticed = { index, from: sender, to: m.to };
    }
  });
  if (noticed) {
    const { from, to, index } = noticed;
    const wording = SEEN[(next.round + index) % SEEN.length]!;
    push(next, 'seen', wording(calledNow(c, next, from), calledNow(c, next, suspect(c, to))), { round: next.round, from: from.id, to });
  }
  if (next.order?.kind === 'listen') listen(c, next, next.order.suspectIds);
  happen(c, next, true);
  return next;
}

/** A wrong verdict never says which half was wrong. */
export function accuse(c: CaseFile, state: GameState, suspectId: string, motiveId: string): GameState {
  assertPlaying(state);
  const who = suspect(c, suspectId);
  assertAlive(c, state, who);
  if (!c.motives.some((m) => m.id === motiveId)) throw new GameError('There is no such motive.');
  if (state.accusationsLeft <= 0) throw new GameError('You have no accusations left.', 'over');
  const next = structuredClone(state);
  next.accusationsLeft -= 1;
  if (suspectId === c.solution.culpritId && motiveId === c.solution.motiveId) {
    next.status = 'solved';
    next.active = null;
    push(next, 'verdict', 'The accusation holds. Case solved.');
    return next;
  }
  const cost = Math.min(c.limits.wrongAccusationCost, next.questionsLeft);
  next.questionsLeft -= cost;
  if (!next.wronglyAccused.includes(who.id)) next.wronglyAccused.push(who.id);
  push(next, 'verdict', `That accusation does not hold up. You lose ${cost} questions.`);
  if (next.accusationsLeft === 0) {
    next.status = 'failed';
    next.active = null;
    push(next, 'verdict', 'You have no accusations left. The case goes cold.');
  }
  return next;
}
