// Hand-written runtime validation of the case file shape and its references.
import type { CaseFile, Claim, ClaimMove, Gate, Prop } from './types.ts';

type Obj = Record<string, unknown>;

const CLAIM_MOVES: ClaimMove[] = ['protect', 'accuse', 'share', 'change_story'];

function fail(path: string, expected: string): never {
  throw new Error(`Case file: ${path} must be ${expected}`);
}
function obj(v: unknown, path: string, keys: string[]): Obj {
  if (typeof v !== 'object' || v === null || Array.isArray(v)) fail(path, 'an object');
  for (const key of Object.keys(v)) {
    if (!keys.includes(key)) throw new Error(`Case file: ${path} has unknown field "${key}"`);
  }
  return v as Obj;
}
function str(v: unknown, path: string): string {
  if (typeof v !== 'string' || v.trim() === '') fail(path, 'a non-empty string');
  return v;
}
function num(v: unknown, path: string): number {
  if (typeof v !== 'number' || !Number.isInteger(v) || v < 0) fail(path, 'a non-negative integer');
  return v;
}
function list<T>(v: unknown, path: string, item: (x: unknown, p: string) => T): T[] {
  if (!Array.isArray(v)) fail(path, 'an array');
  return v.map((x, i) => item(x, `${path}[${i}]`));
}
const strings = (v: unknown, path: string): string[] => list(v, path, str);

function prop(v: unknown, path: string): Prop {
  const o = obj(v, path, ['id', 'name', 'text', 'clueIds']);
  return {
    id: str(o.id, `${path}.id`), name: str(o.name, `${path}.name`), text: str(o.text, `${path}.text`),
    clueIds: strings(o.clueIds, `${path}.clueIds`),
  };
}

function claim(v: unknown, path: string): Claim {
  const o = obj(v, path, ['id', 'speakerId', 'text', 'truth', 'moves', 'targetId', 'unlock', 'replaces', 'brokenBy', 'reveals']);
  if (typeof o.truth !== 'boolean') fail(`${path}.truth`, 'a boolean');
  const moves = list(o.moves, `${path}.moves`, (m, p) => {
    const move = str(m, p) as ClaimMove;
    if (!CLAIM_MOVES.includes(move)) fail(p, `one of ${CLAIM_MOVES.join(', ')}`);
    return move;
  });
  const out: Claim = {
    id: str(o.id, `${path}.id`),
    speakerId: str(o.speakerId, `${path}.speakerId`),
    text: str(o.text, `${path}.text`),
    truth: o.truth,
    moves,
  };
  if (o.targetId !== undefined) out.targetId = str(o.targetId, `${path}.targetId`);
  if (o.unlock !== undefined) out.unlock = list(o.unlock, `${path}.unlock`, strings) as Gate;
  if (o.replaces !== undefined) out.replaces = strings(o.replaces, `${path}.replaces`);
  if (o.brokenBy !== undefined) out.brokenBy = strings(o.brokenBy, `${path}.brokenBy`);
  if (o.reveals !== undefined) out.reveals = strings(o.reveals, `${path}.reveals`);
  return out;
}

export function parseCase(data: unknown): CaseFile {
  const o = obj(data, 'root', [
    'id', 'title', 'brief', 'limits', 'motives', 'clues', 'startClueIds', 'places', 'suspects', 'claims', 'timeline', 'solution',
  ]);
  const brief = obj(o.brief, 'brief', ['where', 'when', 'text']);
  const limits = obj(o.limits, 'limits', ['questions', 'accusations', 'wrongAccusationCost']);
  const solution = obj(o.solution, 'solution', ['culpritId', 'motiveId', 'proofIds']);
  return {
    id: str(o.id, 'id'),
    title: str(o.title, 'title'),
    brief: { where: str(brief.where, 'brief.where'), when: str(brief.when, 'brief.when'), text: str(brief.text, 'brief.text') },
    limits: {
      questions: num(limits.questions, 'limits.questions'),
      accusations: num(limits.accusations, 'limits.accusations'),
      wrongAccusationCost: num(limits.wrongAccusationCost, 'limits.wrongAccusationCost'),
    },
    motives: list(o.motives, 'motives', (v, p) => {
      const m = obj(v, p, ['id', 'label']);
      return { id: str(m.id, `${p}.id`), label: str(m.label, `${p}.label`) };
    }),
    clues: list(o.clues, 'clues', (v, p) => {
      const c = obj(v, p, ['id', 'name', 'text']);
      return { id: str(c.id, `${p}.id`), name: str(c.name, `${p}.name`), text: str(c.text, `${p}.text`) };
    }),
    startClueIds: strings(o.startClueIds, 'startClueIds'),
    places: list(o.places, 'places', (v, p) => {
      const x = obj(v, p, ['id', 'name', 'text', 'props']);
      return { id: str(x.id, `${p}.id`), name: str(x.name, `${p}.name`), text: str(x.text, `${p}.text`), props: list(x.props, `${p}.props`, prop) };
    }),
    suspects: list(o.suspects, 'suspects', (v, p) => {
      const s = obj(v, p, ['id', 'name', 'age', 'role', 'intro', 'persona', 'motive', 'knowledge', 'canMessage']);
      return {
        id: str(s.id, `${p}.id`),
        name: str(s.name, `${p}.name`),
        age: num(s.age, `${p}.age`),
        role: str(s.role, `${p}.role`),
        intro: str(s.intro, `${p}.intro`),
        persona: str(s.persona, `${p}.persona`),
        motive: str(s.motive, `${p}.motive`),
        knowledge: strings(s.knowledge, `${p}.knowledge`),
        canMessage: strings(s.canMessage, `${p}.canMessage`),
      };
    }),
    claims: list(o.claims, 'claims', claim),
    timeline: list(o.timeline, 'timeline', (v, p) => {
      const t = obj(v, p, ['time', 'text']);
      return { time: str(t.time, `${p}.time`), text: str(t.text, `${p}.text`) };
    }),
    solution: {
      culpritId: str(solution.culpritId, 'solution.culpritId'),
      motiveId: str(solution.motiveId, 'solution.motiveId'),
      proofIds: strings(solution.proofIds, 'solution.proofIds'),
    },
  };
}

/** Duplicate and dangling ids, and field rules. Returns one message per problem. */
export function referenceErrors(c: CaseFile): string[] {
  const errors: string[] = [];
  const clueIds = new Set(c.clues.map((x) => x.id));
  const claimIds = new Set(c.claims.map((x) => x.id));
  const suspectIds = new Set(c.suspects.map((x) => x.id));
  const motiveIds = new Set(c.motives.map((x) => x.id));

  const unique = (ids: string[], what: string) => {
    ids.filter((id, i) => ids.indexOf(id) !== i).forEach((id) => errors.push(`duplicate ${what} id "${id}"`));
  };
  unique([...c.clues.map((x) => x.id), ...c.claims.map((x) => x.id)], 'clue/claim');
  unique(c.suspects.map((x) => x.id), 'suspect');
  unique(c.places.map((x) => x.id), 'place');
  unique(c.places.flatMap((p) => p.props.map((x) => x.id)), 'prop');
  unique(c.motives.map((x) => x.id), 'motive');

  const need = (set: Set<string>, ids: string[], where: string) => {
    ids.filter((id) => !set.has(id)).forEach((id) => errors.push(`${where} refers to unknown id "${id}"`));
  };
  const known = new Set([...clueIds, ...claimIds]);

  need(clueIds, c.startClueIds, 'startClueIds');
  for (const p of c.places) {
    if (p.props.length === 0) errors.push(`place ${p.id} has no props to look at`);
    p.props.forEach((x) => need(clueIds, x.clueIds, `prop ${x.id}`));
  }
  c.suspects.forEach((s) => {
    need(suspectIds, s.canMessage, `suspect ${s.id} canMessage`);
    if (s.canMessage.includes(s.id)) errors.push(`suspect ${s.id} can message themselves`);
  });
  for (const x of c.claims) {
    const where = `claim ${x.id}`;
    need(suspectIds, [x.speakerId], `${where} speakerId`);
    if (x.moves.length === 0) errors.push(`${where} has no moves`);
    if (x.targetId !== undefined) need(suspectIds, [x.targetId], `${where} targetId`);
    if ((x.moves.includes('protect') || x.moves.includes('accuse')) && x.targetId === undefined) {
      errors.push(`${where} needs a targetId for protect or accuse`);
    }
    if (x.moves.includes('change_story') && !x.replaces?.length) errors.push(`${where} needs replaces for change_story`);
    if (!x.truth && !x.brokenBy?.length) errors.push(`${where} is a lie with no brokenBy (unbreakable)`);
    for (const conj of x.unlock ?? []) {
      if (conj.length === 0) errors.push(`${where} unlock has an empty conjunction`);
      for (const id of conj) {
        if (id.startsWith('msg:')) need(suspectIds, [id.slice(4)], `${where} unlock`);
        else need(known, [id], `${where} unlock`);
      }
    }
    need(claimIds, x.replaces ?? [], `${where} replaces`);
    for (const id of x.replaces ?? []) {
      const old = c.claims.find((y) => y.id === id);
      if (old && old.speakerId !== x.speakerId) errors.push(`${where} replaces another suspect's claim ${id}`);
    }
    need(known, x.brokenBy ?? [], `${where} brokenBy`);
    for (const id of x.brokenBy ?? []) {
      if (c.claims.find((y) => y.id === id)?.speakerId === x.speakerId) {
        errors.push(`${where} brokenBy ${id} is the speaker's own claim; a breaker must be a clue or another suspect`);
      }
    }
    need(clueIds, x.reveals ?? [], `${where} reveals`);
  }
  need(suspectIds, [c.solution.culpritId], 'solution.culpritId');
  need(motiveIds, [c.solution.motiveId], 'solution.motiveId');
  need(known, c.solution.proofIds, 'solution.proofIds');
  if (c.solution.proofIds.length === 0) errors.push('solution.proofIds is empty');
  return errors;
}
