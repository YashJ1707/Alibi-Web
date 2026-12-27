// Hand-written runtime validation of the case file shape and its references.
import type {
  CaseDraft, CastRecipe, Claim, ClaimMove, Clue, Exhibit, ExhibitKind, Gate, IntroPanel, Lead, Place, Prop, SuspectFile,
} from './types.ts';
import { propList } from './props.ts';

type Obj = Record<string, unknown>;

const CLAIM_MOVES: ClaimMove[] = ['protect', 'accuse', 'share', 'change_story'];
const EXHIBIT_KINDS: ExhibitKind[] = ['photo', 'phone', 'receipt', 'document', 'diary', 'object'];

export function fail(path: string, expected: string): never {
  throw new Error(`Case file: ${path} must be ${expected}`);
}
export function obj(v: unknown, path: string, keys: string[]): Obj {
  if (typeof v !== 'object' || v === null || Array.isArray(v)) fail(path, 'an object');
  for (const key of Object.keys(v)) {
    if (!keys.includes(key)) throw new Error(`Case file: ${path} has unknown field "${key}"`);
  }
  return v as Obj;
}
export function str(v: unknown, path: string): string {
  if (typeof v !== 'string' || v.trim() === '') fail(path, 'a non-empty string');
  return v;
}
function clock(v: unknown, path: string): string {
  if (typeof v !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(v)) fail(path, 'a time as "HH:MM", 24-hour');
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

const gate = (v: unknown, path: string): Gate => list(v, path, strings);

function prop(v: unknown, path: string, nested = false): Prop {
  // One level only: a prop inside another may not hold props itself.
  const o = obj(v, path, ['id', 'name', 'text', 'clueIds', 'after', ...(nested ? [] : ['inside'])]);
  const out: Prop = {
    id: str(o.id, `${path}.id`), name: str(o.name, `${path}.name`), text: str(o.text, `${path}.text`),
    clueIds: strings(o.clueIds, `${path}.clueIds`),
  };
  if (o.inside !== undefined) out.inside = list(o.inside, `${path}.inside`, (x, p) => prop(x, p, true));
  if (o.after !== undefined) out.after = str(o.after, `${path}.after`);
  return out;
}

function place(v: unknown, path: string): Place {
  const o = obj(v, path, ['id', 'name', 'text', 'exits', 'props']);
  return {
    id: str(o.id, `${path}.id`), name: str(o.name, `${path}.name`), text: str(o.text, `${path}.text`),
    exits: strings(o.exits, `${path}.exits`), props: list(o.props, `${path}.props`, (x, p) => prop(x, p)),
  };
}

function exhibit(v: unknown, path: string): Exhibit {
  const o = obj(v, path, ['kind', 'art', 'title', 'lines', 'caption']);
  const kind = str(o.kind, `${path}.kind`) as ExhibitKind;
  if (!EXHIBIT_KINDS.includes(kind)) fail(`${path}.kind`, `one of ${EXHIBIT_KINDS.join(', ')}`);
  const out: Exhibit = { kind };
  if (o.art !== undefined) out.art = str(o.art, `${path}.art`);
  if (o.title !== undefined) out.title = str(o.title, `${path}.title`);
  if (o.lines !== undefined) out.lines = strings(o.lines, `${path}.lines`);
  if (o.caption !== undefined) out.caption = str(o.caption, `${path}.caption`);
  return out;
}

function clue(v: unknown, path: string): Clue {
  const o = obj(v, path, ['id', 'name', 'text', 'exhibit']);
  const out: Clue = { id: str(o.id, `${path}.id`), name: str(o.name, `${path}.name`), text: str(o.text, `${path}.text`) };
  if (o.exhibit !== undefined) out.exhibit = exhibit(o.exhibit, `${path}.exhibit`);
  return out;
}

function panel(v: unknown, path: string): IntroPanel {
  const o = obj(v, path, ['id', 'title', 'text', 'art', 'suspectIds']);
  const out: IntroPanel = { id: str(o.id, `${path}.id`), title: str(o.title, `${path}.title`), text: str(o.text, `${path}.text`) };
  if (o.art !== undefined) out.art = str(o.art, `${path}.art`);
  if (o.suspectIds !== undefined) out.suspectIds = strings(o.suspectIds, `${path}.suspectIds`);
  return out;
}

function recipe(v: unknown, path: string): CastRecipe {
  const o = obj(v, path, ['traits', 'speech', 'drive', 'secrets']);
  const traits = strings(o.traits, `${path}.traits`);
  if (traits.length < 1 || traits.length > 3) fail(`${path}.traits`, 'one to three ids');
  return {
    traits, speech: str(o.speech, `${path}.speech`), drive: str(o.drive, `${path}.drive`),
    secrets: strings(o.secrets, `${path}.secrets`),
  };
}

function suspect(v: unknown, path: string): SuspectFile {
  const s = obj(v, path, [
    'id', 'name', 'age', 'role', 'intro', 'cast', 'about', 'stakes', 'knowledge', 'canMessage', 'home', 'look', 'voice',
  ]);
  const voice = obj(s.voice, `${path}.voice`, ['id', 'pitch']);
  const pitch = voice.pitch;
  if (typeof pitch !== 'number' || !Number.isFinite(pitch) || pitch <= 0) fail(`${path}.voice.pitch`, 'a positive number');
  return {
    id: str(s.id, `${path}.id`),
    name: str(s.name, `${path}.name`),
    age: num(s.age, `${path}.age`),
    role: str(s.role, `${path}.role`),
    intro: str(s.intro, `${path}.intro`),
    cast: recipe(s.cast, `${path}.cast`),
    about: str(s.about, `${path}.about`),
    stakes: str(s.stakes, `${path}.stakes`),
    knowledge: strings(s.knowledge, `${path}.knowledge`),
    canMessage: strings(s.canMessage, `${path}.canMessage`),
    home: str(s.home, `${path}.home`),
    look: str(s.look, `${path}.look`),
    voice: { id: str(voice.id, `${path}.voice.id`), pitch },
  };
}

function lead(v: unknown, path: string): Lead {
  const o = obj(v, path, ['id', 'question', 'hint', 'opens', 'closes']);
  const out: Lead = {
    id: str(o.id, `${path}.id`), question: str(o.question, `${path}.question`), hint: str(o.hint, `${path}.hint`),
    closes: gate(o.closes, `${path}.closes`),
  };
  if (o.opens !== undefined) out.opens = gate(o.opens, `${path}.opens`);
  return out;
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
  if (o.unlock !== undefined) out.unlock = gate(o.unlock, `${path}.unlock`);
  if (o.replaces !== undefined) out.replaces = strings(o.replaces, `${path}.replaces`);
  if (o.brokenBy !== undefined) out.brokenBy = strings(o.brokenBy, `${path}.brokenBy`);
  if (o.reveals !== undefined) out.reveals = strings(o.reveals, `${path}.reveals`);
  return out;
}

export function parseCase(data: unknown): CaseDraft {
  const o = obj(data, 'root', [
    'id', 'title', 'tagline', 'basedOn', 'brief', 'intro', 'common', 'limits', 'motives', 'clues', 'startPlaceId',
    'startClueIds', 'places', 'suspects', 'claims', 'leads', 'timeline', 'solution',
  ]);
  const brief = obj(o.brief, 'brief', ['where', 'when', 'text', 'startTime']);
  const limits = obj(o.limits, 'limits', ['questions', 'accusations', 'wrongAccusationCost']);
  const solution = obj(o.solution, 'solution', ['culpritId', 'motiveId', 'proofIds', 'explain']);
  return {
    id: str(o.id, 'id'),
    title: str(o.title, 'title'),
    tagline: str(o.tagline, 'tagline'),
    ...(o.basedOn === undefined ? {} : { basedOn: str(o.basedOn, 'basedOn') }),
    brief: {
      where: str(brief.where, 'brief.where'), when: str(brief.when, 'brief.when'), text: str(brief.text, 'brief.text'),
      ...(brief.startTime === undefined ? {} : { startTime: clock(brief.startTime, 'brief.startTime') }),
    },
    intro: list(o.intro, 'intro', panel),
    common: strings(o.common, 'common'),
    limits: {
      questions: num(limits.questions, 'limits.questions'),
      accusations: num(limits.accusations, 'limits.accusations'),
      wrongAccusationCost: num(limits.wrongAccusationCost, 'limits.wrongAccusationCost'),
    },
    motives: list(o.motives, 'motives', (v, p) => {
      const m = obj(v, p, ['id', 'label']);
      return { id: str(m.id, `${p}.id`), label: str(m.label, `${p}.label`) };
    }),
    clues: list(o.clues, 'clues', clue),
    startPlaceId: str(o.startPlaceId, 'startPlaceId'),
    startClueIds: strings(o.startClueIds, 'startClueIds'),
    places: list(o.places, 'places', place),
    suspects: list(o.suspects, 'suspects', suspect),
    claims: list(o.claims, 'claims', claim),
    leads: list(o.leads, 'leads', lead),
    timeline: list(o.timeline, 'timeline', (v, p) => {
      const t = obj(v, p, ['time', 'text']);
      return { time: str(t.time, `${p}.time`), text: str(t.text, `${p}.text`) };
    }),
    solution: {
      culpritId: str(solution.culpritId, 'solution.culpritId'),
      motiveId: str(solution.motiveId, 'solution.motiveId'),
      proofIds: strings(solution.proofIds, 'solution.proofIds'),
      explain: list(solution.explain, 'solution.explain', (v, p) => {
        const e = obj(v, p, ['id', 'text']);
        return { id: str(e.id, `${p}.id`), text: str(e.text, `${p}.text`) };
      }),
    },
  };
}

/** Duplicate and dangling ids, and field rules. Returns one message per problem. */
export function referenceErrors(c: CaseDraft): string[] {
  const errors: string[] = [];
  const clueIds = new Set(c.clues.map((x) => x.id));
  const claimIds = new Set(c.claims.map((x) => x.id));
  const suspectIds = new Set(c.suspects.map((x) => x.id));
  const motiveIds = new Set(c.motives.map((x) => x.id));
  const placeIds = new Set(c.places.map((x) => x.id));

  const unique = (ids: string[], what: string) => {
    ids.filter((id, i) => ids.indexOf(id) !== i).forEach((id) => errors.push(`duplicate ${what} id "${id}"`));
  };
  unique([...c.clues.map((x) => x.id), ...c.claims.map((x) => x.id)], 'clue/claim');
  unique(c.suspects.map((x) => x.id), 'suspect');
  unique(c.places.map((x) => x.id), 'place');
  unique(c.places.flatMap((p) => propList(p).map((x) => x.prop.id)), 'prop');
  unique(c.motives.map((x) => x.id), 'motive');
  unique(c.leads.map((x) => x.id), 'lead');
  unique(c.intro.map((x) => x.id), 'intro panel');
  unique(c.solution.explain.map((x) => x.id), 'explain');

  const need = (set: Set<string>, ids: string[], where: string) => {
    ids.filter((id) => !set.has(id)).forEach((id) => errors.push(`${where} refers to unknown id "${id}"`));
  };
  const known = new Set([...clueIds, ...claimIds]);

  need(clueIds, c.startClueIds, 'startClueIds');
  for (const p of c.places) {
    if (p.props.length === 0) errors.push(`place ${p.id} has no props to look at`);
    need(placeIds, p.exits, `place ${p.id} exits`);
    if (p.exits.includes(p.id)) errors.push(`place ${p.id} has an exit to itself`);
    for (const { prop: x, siblings } of propList(p)) {
      need(clueIds, x.clueIds, `prop ${x.id}`);
      if (x.after !== undefined && (x.after === x.id || !siblings.some((s) => s.id === x.after))) {
        errors.push(`prop ${x.id} is after "${x.after}", which is not a prop beside it`);
      }
    }
  }
  need(placeIds, [c.startPlaceId], 'startPlaceId');
  if (c.intro.length < 3 || c.intro.length > 5) errors.push('intro needs 3 to 5 panels');
  c.intro.forEach((x) => need(suspectIds, x.suspectIds ?? [], `intro panel ${x.id}`));
  for (const x of c.leads) {
    for (const [field, value] of [['opens', x.opens], ['closes', x.closes]] as const) {
      if (value === undefined) continue;
      if (!value.length || value.some((conj) => !conj.length)) errors.push(`lead ${x.id} ${field} is empty or has an empty conjunction`);
      need(known, value.flat(), `lead ${x.id} ${field}`);
    }
  }
  c.suspects.forEach((s) => {
    need(suspectIds, s.canMessage, `suspect ${s.id} canMessage`);
    need(placeIds, [s.home], `suspect ${s.id} home`);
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
  const explained = c.solution.explain.map((x) => x.id);
  explained.filter((id) => !c.solution.proofIds.includes(id)).forEach((id) => errors.push(`solution.explain has "${id}", which is not a proof`));
  c.solution.proofIds.filter((id) => !explained.includes(id)).forEach((id) => errors.push(`solution.explain does not cover proof ${id}`));
  return errors;
}
