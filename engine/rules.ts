// Which moves a suspect may make, and whether a model reply is one of them.
import type {
  CaseFile, Claim, ClaimMove, GameState, Message, Move, MoveOption, RecipientOptions, Reply, SuspectState,
} from './types.ts';

export const MAX_LINE = 600;
export const MAX_CLAIMS = 2;
/** Clues and statements together with one question, so that evidence has to be chosen. */
export const MAX_SHOWN = 3;
const MOVE_ORDER: ClaimMove[] = ['change_story', 'share', 'accuse', 'protect'];
const WITHHOLD: MoveOption = { move: 'withhold', claimIds: [] };

export function suspectState(state: GameState, suspectId: string): SuspectState {
  const s = state.suspects[suspectId];
  if (!s) throw new Error(`Unknown suspect ${suspectId}`);
  return s;
}

const has = (s: SuspectState, id: string) => Object.hasOwn(s.known, id);

/** The culprit's true new story. Only the player and the culprit may ever hold it. */
export function isConfession(c: CaseFile, claim: Claim | undefined): boolean {
  return !!claim && claim.truth && claim.speakerId === c.solution.culpritId && claim.moves.includes('change_story');
}

/** The conjunctions of a claim's gate that this suspect satisfies; [[]] when ungated. */
export function satisfied(claim: Claim, s: SuspectState): string[][] {
  if (!claim.unlock?.length) return [[]];
  return claim.unlock.filter((conj) => conj.every((id) => has(s, id)));
}

export function isSaid(state: GameState, claimId: string): boolean {
  return state.notebook.claimIds.includes(claimId);
}

/**
 * Taken back: replaced by a later story and not true. A true statement that a fuller one
 * supersedes is not offered again (state.retired), but nothing was withdrawn.
 */
export function isWithdrawn(c: CaseFile, state: GameState, claimId: string): boolean {
  return state.retired.includes(claimId) && !c.claims.find((x) => x.id === claimId)!.truth;
}

/** Whether what was shown this turn bears on the gate of this not-yet-said claim. */
function isPressed(state: GameState, claim: Claim, shownNow: string[]): boolean {
  if (isSaid(state, claim.id)) return false;
  return satisfied(claim, suspectState(state, claim.speakerId)).some((conj) => conj.some((id) => shownNow.includes(id)));
}

/** Whether the suspect may voice this claim now. */
export function isSayable(c: CaseFile, state: GameState, claim: Claim, shownNow: string[] = []): boolean {
  const s = suspectState(state, claim.speakerId);
  if (state.broken.includes(claim.id) || state.retired.includes(claim.id)) return false;
  if (satisfied(claim, s).length === 0) return false;
  if (isSaid(state, claim.id)) return true;
  const brokenOnArrival = (x: Claim | undefined) => x?.brokenBy?.some((id) => has(s, id)) ?? false;
  if (brokenOnArrival(claim)) return false;
  // Evidence that forces the new story does not wait for the old one to have been told.
  if (!claim.replaces?.length || isPressed(state, claim, shownNow)) return true;
  return claim.replaces.some((id) => isSaid(state, id) || brokenOnArrival(c.claims.find((x) => x.id === id)));
}

/** A story already told can only be repeated as share, not changed to again. */
function movesFor(state: GameState, claim: Claim): ClaimMove[] {
  if (!isSaid(state, claim.id)) return claim.moves;
  return claim.moves.map((m) => (m === 'change_story' ? 'share' : m));
}

/**
 * Concrete legal moves. shownNow is what the player showed this turn: if it bears on the
 * gate of an unsaid claim, only those pressed claims are offered and withhold is not.
 */
export function legalMoves(c: CaseFile, state: GameState, suspectId: string, shownNow: string[] = []): MoveOption[] {
  const sayable = c.claims.filter((x) => x.speakerId === suspectId && isSayable(c, state, x, shownNow));
  const bearing = sayable.filter((x) => isPressed(state, x, shownNow));
  // Evidence that forces a new story leaves no room for the old one it replaces.
  const pressed = bearing.filter((x) => !bearing.some((y) => y.replaces?.includes(x.id)));
  // The evidence for a confession leaves no other way out, such as accusing somebody else instead.
  const confessing = pressed.filter((x) => isConfession(c, x));
  const offered = confessing.length ? confessing : pressed.length ? pressed : sayable;
  // Unsaid claims first, so new information leads each list.
  const ordered = [...offered].sort((a, b) => Number(isSaid(state, a.id)) - Number(isSaid(state, b.id)));
  const options: MoveOption[] = [];
  for (const move of MOVE_ORDER) {
    const claimIds = ordered.filter((x) => movesFor(state, x).includes(move)).map((x) => x.id);
    if (claimIds.length) options.push({ move, claimIds });
  }
  if (!pressed.length) options.push(WITHHOLD);
  return options;
}

export type Checked<T> = { ok: true; value: T } | { ok: false; reason: string };
const no = (reason: string): { ok: false; reason: string } => ({ ok: false, reason });

interface Fields { line: string; move: unknown; claimIds: string[]; to: unknown }

function fields(raw: unknown, keys: string[]): Checked<Fields> {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return no('reply must be a JSON object');
  const o = raw as Record<string, unknown>;
  const got = Object.keys(o).sort().join(',');
  if (got !== [...keys].sort().join(',')) return no(`reply must have exactly the fields ${keys.join(', ')}`);
  if (typeof o.line !== 'string') return no('line must be a string');
  if (o.line.length > MAX_LINE) return no(`line must be at most ${MAX_LINE} characters`);
  const ids = o.claimIds;
  if (!Array.isArray(ids) || !ids.every((x) => typeof x === 'string')) return no('claimIds must be an array of strings');
  if (new Set(ids).size !== ids.length) return no('claimIds must not repeat');
  return { ok: true, value: { line: o.line, move: o.move, claimIds: ids as string[], to: o.to } };
}

export function validateReply(options: MoveOption[], raw: unknown): Checked<Reply> {
  const f = fields(raw, ['line', 'move', 'claimIds']);
  if (!f.ok) return f;
  const { line, claimIds } = f.value;
  if (!line.trim()) return no('line must not be empty');
  const option = options.find((o) => o.move === f.value.move);
  if (!option) return no(`move must be one of: ${options.map((o) => o.move).join(', ')}`);
  if (option.move === 'withhold') {
    if (claimIds.length) return no('withhold carries no claimIds');
  } else {
    if (claimIds.length < 1 || claimIds.length > MAX_CLAIMS) return no(`${option.move} needs 1 to ${MAX_CLAIMS} claimIds`);
    if (!claimIds.every((id) => option.claimIds.includes(id))) return no(`claimIds for ${option.move} must come from: ${option.claimIds.join(', ')}`);
  }
  return { ok: true, value: { line: line.trim(), move: option.move, claimIds } };
}

/** What a suspect may send, per recipient, computed from the pre-round state. */
export function messageOptions(c: CaseFile, state: GameState, senderId: string): RecipientOptions[] {
  const sender = c.suspects.find((x) => x.id === senderId);
  if (!sender) return [];
  const confessions = c.claims.filter((x) => isConfession(c, x)).map((x) => x.id);
  // Once confessed, the culprit's free text could retell it, so they send nothing at all.
  if (confessions.some((id) => isSaid(state, id) && c.claims.find((x) => x.id === id)!.speakerId === senderId)) return [];
  const mine = suspectState(state, senderId);
  const own = c.claims.filter((x) => x.speakerId === senderId);
  const change = legalMoves(c, state, senderId).find((o) => o.move === 'change_story')?.claimIds ?? [];
  const gone = (id: string) => own.some((x) => x.id === id) && (state.broken.includes(id) || state.retired.includes(id));
  return sender.canMessage.map((to) => {
    const theirs = suspectState(state, to);
    const passable = [...new Set([
      ...own.filter((x) => isSayable(c, state, x)).map((x) => x.id),
      ...Object.keys(mine.known).filter((id) => !id.startsWith('msg:') && !gone(id)),
    ])].filter((id) => !has(theirs, id) && !confessions.includes(id));
    const accusing = passable.filter((id) => {
      const x = c.claims.find((y) => y.id === id);
      return x?.moves.includes('accuse') && x.targetId !== to && x.targetId !== senderId;
    });
    const moves: MoveOption[] = [];
    if (passable.length) moves.push({ move: 'share', claimIds: passable });
    moves.push({ move: 'protect', claimIds: passable });
    // accuse: claimIds is the whole pool, and must include one of accusing (see validateMessage).
    if (accusing.length) moves.push({ move: 'accuse', claimIds: [...accusing, ...passable.filter((id) => !accusing.includes(id))] });
    const news = change.filter((id) => !has(theirs, id) && !confessions.includes(id));
    if (news.length) moves.push({ move: 'change_story', claimIds: news });
    moves.push(WITHHOLD);
    return { to, moves };
  });
}

/** Valid withhold yields null (no message). */
export function validateMessage(c: CaseFile, options: RecipientOptions[], raw: unknown): Checked<Message | null> {
  const f = fields(raw, ['line', 'move', 'claimIds', 'to']);
  if (!f.ok) return f;
  const { line, claimIds, to } = f.value;
  const move = f.value.move as Move;
  if (move === 'withhold') {
    return claimIds.length ? no('withhold carries no claimIds') : { ok: true, value: null };
  }
  const recipient = options.find((o) => o.to === to);
  if (!recipient) return no(`to must be one of: ${options.map((o) => o.to).join(', ')}`);
  const option = recipient.moves.find((o) => o.move === move);
  if (!option) return no(`move to ${recipient.to} must be one of: ${recipient.moves.map((o) => o.move).join(', ')}`);
  if (!line.trim()) return no('line must not be empty');
  if (!claimIds.every((id) => option.claimIds.includes(id))) return no(`claimIds for ${move} must come from: ${option.claimIds.join(', ') || '(none)'}`);
  if (move === 'share' && claimIds.length === 0) return no('share needs at least 1 claimId');
  if (move === 'change_story' && claimIds.length !== 1) return no('change_story needs exactly 1 claimId');
  if (move === 'accuse') {
    const accuses = claimIds.some((id) => {
      const x = c.claims.find((y) => y.id === id);
      return x?.moves.includes('accuse') && x.targetId !== recipient.to;
    });
    if (!accuses) return no('accuse needs a claim that accuses someone other than the recipient');
  }
  return { ok: true, value: { line: line.trim(), move, claimIds, to: recipient.to } };
}
