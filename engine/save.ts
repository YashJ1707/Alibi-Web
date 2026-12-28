// Checks a saved game against its case before it is played on. A save is a file on disk, so
// nothing in it is taken on trust: exact fields, and only ids the case has.
import { propList } from './props.ts';
import type { CaseFile, Exchange, GameState, GivenOrder, MessageRecord, Notice, Source, SuspectState } from './types.ts';

type Obj = Record<string, unknown>;

function bad(): never {
  // Says nothing about what was wrong: the message reaches the player.
  throw new Error('That saved game is damaged or belongs to another case.');
}
function obj(v: unknown, required: string[], optional: string[] = []): Obj {
  if (typeof v !== 'object' || v === null || Array.isArray(v)) bad();
  const keys = Object.keys(v);
  if (!keys.every((k) => required.includes(k) || optional.includes(k)) || !required.every((k) => keys.includes(k))) bad();
  return v as Obj;
}
const text = (v: unknown): string => (typeof v === 'string' ? v : bad());
const int = (v: unknown, max = Number.MAX_SAFE_INTEGER): number =>
  (typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= max ? v : bad());
const list = <T>(v: unknown, item: (x: unknown) => T): T[] => (Array.isArray(v) ? v.map(item) : bad());
const oneOf = <T extends string>(v: unknown, allowed: ReadonlySet<string> | readonly T[]): T => {
  const value = text(v);
  const ok = Array.isArray(allowed) ? allowed.includes(value) : (allowed as ReadonlySet<string>).has(value);
  return ok ? (value as T) : bad();
};

export function checkState(c: CaseFile, data: unknown): GameState {
  const clueIds = new Set(c.clues.map((x) => x.id));
  const claimIds = new Set(c.claims.map((x) => x.id));
  const itemIds = new Set([...clueIds, ...claimIds]);
  const suspectIds = new Set(c.suspects.map((x) => x.id));
  const propIds = new Set(c.places.flatMap((p) => propList(p).map((x) => x.prop.id)));
  const pairs = c.plants?.pairs ?? [];
  const knownIds = new Set([...itemIds, ...c.suspects.map((s) => `msg:${s.id}`), ...pairs.map((p) => `plant:${p.about}`)]);
  const eventIds = new Set(c.events?.map((e) => e.id));
  const ids = (v: unknown, allowed: Set<string>) => list(v, (x) => oneOf<string>(x, allowed));
  const moves = ['protect', 'accuse', 'share', 'withhold', 'change_story'] as const;

  const source = (v: unknown): Source => {
    const via = (v as Obj | null)?.via;
    if (via === 'message') {
      const o = obj(v, ['via', 'afterSpeakingTo']);
      return { via, afterSpeakingTo: oneOf<string>(o.afterSpeakingTo, suspectIds) };
    }
    obj(v, ['via']);
    return { via: oneOf(via, ['shown', 'said', 'planted'] as const) };
  };
  const exchange = (v: unknown): Exchange => {
    const o = obj(v, ['question', 'shownIds', 'line', 'move', 'claimIds', 'revealedIds']);
    return {
      question: text(o.question), shownIds: ids(o.shownIds, itemIds), line: text(o.line),
      move: oneOf(o.move, moves), claimIds: ids(o.claimIds, claimIds), revealedIds: ids(o.revealedIds, clueIds),
    };
  };
  const message = (v: unknown): MessageRecord => {
    const o = obj(v, ['round', 'from', 'to', 'line', 'move', 'claimIds']);
    return {
      round: int(o.round), from: oneOf<string>(o.from, suspectIds), to: oneOf<string>(o.to, suspectIds), line: text(o.line),
      move: oneOf(o.move, ['protect', 'accuse', 'share', 'change_story'] as const), claimIds: ids(o.claimIds, itemIds),
    };
  };
  const notice = (v: unknown): Notice => {
    const o = obj(v, ['id', 'kind', 'text'], ['seen']);
    const out: Notice = {
      id: int(o.id),
      kind: oneOf(o.kind, ['broken', 'story', 'confession', 'seen', 'silent', 'verdict', 'event', 'warning', 'death', 'overheard'] as const),
      text: text(o.text),
    };
    if (o.seen !== undefined) {
      const s = obj(o.seen, ['round', 'from', 'to']);
      out.seen = { round: int(s.round), from: oneOf<string>(s.from, suspectIds), to: oneOf<string>(s.to, suspectIds) };
    }
    return out;
  };

  const o = obj(data, [
    'gameId', 'caseId', 'status', 'questionsLeft', 'accusationsLeft', 'notebook', 'examined', 'broken', 'retired',
    'wronglyAccused', 'active', 'round', 'notices', 'suspects',
  ], ['fired', 'plantsLeft', 'planted', 'overheard', 'dead', 'order']);
  const notebook = obj(o.notebook, ['clueIds', 'claimIds']);
  let active: GameState['active'] = null;
  if (o.active !== null) {
    const a = obj(o.active, ['suspectId', 'asked']);
    active = { suspectId: oneOf<string>(a.suspectId, suspectIds), asked: int(a.asked) };
  }
  const all = obj(o.suspects, [...suspectIds]);
  const suspects = Object.fromEntries([...suspectIds].map((id): [string, SuspectState] => {
    const s = obj(all[id], ['known', 'history', 'messages']);
    const known = obj(s.known, [], [...knownIds]);
    return [id, {
      known: Object.fromEntries(Object.entries(known).map(([k, v]) => [k, source(v)])),
      history: list(s.history, exchange),
      messages: list(s.messages, message),
    }];
  }));
  if (o.caseId !== c.id) bad();
  const once = (keys: string[]) => (new Set(keys).size === keys.length ? keys : bad());
  const added: Partial<GameState> = {};
  if (o.fired !== undefined) {
    added.fired = list(o.fired, (v) => {
      const f = obj(v, ['id', 'round']);
      return { id: oneOf<string>(f.id, eventIds), round: int(f.round, int(o.round) + 1) };
    });
    once(added.fired.map((f) => f.id));
  }
  if (o.plantsLeft !== undefined) added.plantsLeft = int(o.plantsLeft, c.plants ? c.plants.count : bad());
  if (o.planted !== undefined) {
    added.planted = list(o.planted, (v) => {
      const p = obj(v, ['to', 'about'], ['fresh']);
      if (!pairs.some((x) => x.to === p.to && x.about === p.about)) bad();
      if (p.fresh !== undefined && p.fresh !== true) bad();
      return { to: text(p.to), about: text(p.about), ...(p.fresh ? { fresh: true } : {}) };
    });
    once(added.planted.map((p) => `${p.to}:${p.about}`));
  }
  // Nobody has been told a name that was never planted.
  for (const [to, s] of Object.entries(suspects)) {
    if (Object.keys(s.known).some((id) => id.startsWith('plant:') && !added.planted?.some((p) => p.to === to && `plant:${p.about}` === id))) bad();
  }
  if (o.overheard !== undefined) {
    const noted = new Set(ids(notebook.claimIds, claimIds));
    added.overheard = once(ids(o.overheard, noted));
  }
  // Each plant spends one.
  const spent = added.planted?.length ?? 0;
  if ((o.plantsLeft !== undefined || spent) && added.plantsLeft !== (c.plants?.count ?? 0) - spent) bad();
  // Who is dead follows from what has fired; a save may not say otherwise.
  const killed = c.events?.filter((e) => added.fired?.some((f) => f.id === e.id)).flatMap((e) => e.dies ?? []) ?? [];
  const dead = o.dead === undefined ? [] : once(list(o.dead, text));
  if (killed.length > 1 || (o.dead !== undefined && (dead.length !== killed.length || !dead.every((x) => killed.includes(x))))) bad();
  if (killed.length) added.dead = killed;
  if (o.order !== undefined) {
    const g = obj(o.order, ['kind', 'suspectIds']);
    const kind = oneOf<GivenOrder['kind']>(g.kind, new Set(c.orders));
    const named = once(ids(g.suspectIds, suspectIds));
    if (named.length !== (kind === 'guard' ? 1 : 2)) bad();
    added.order = { kind, suspectIds: named };
  }

  return {
    ...added,
    gameId: text(o.gameId),
    caseId: c.id,
    status: oneOf(o.status, ['playing', 'solved', 'failed'] as const),
    questionsLeft: int(o.questionsLeft, c.limits.questions),
    accusationsLeft: int(o.accusationsLeft, c.limits.accusations),
    notebook: { clueIds: ids(notebook.clueIds, clueIds), claimIds: ids(notebook.claimIds, claimIds) },
    // A prop renamed since the game was saved is simply looked at again.
    examined: list(o.examined, text).filter((id) => propIds.has(id)),
    broken: ids(o.broken, claimIds),
    retired: ids(o.retired, claimIds),
    wronglyAccused: ids(o.wronglyAccused, suspectIds),
    active,
    round: int(o.round),
    notices: list(o.notices, notice),
    suspects,
  };
}
