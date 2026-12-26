// The only object that may be sent to a browser. Built field by field: never spread a case object.
import { openLeads } from './leads.ts';
import type { OpenLead } from './leads.ts';
import { visibleProps } from './props.ts';
import type { CaseFile, Clue, Exhibit, GameState, IntroPanel, Notice, Status } from './types.ts';

export type Mood = 'calm' | 'nervous' | 'angry' | 'sad';

export interface PlayerView {
  gameId: string;
  caseId: string;
  title: string;
  tagline: string;
  basedOn: string | null;
  intro: IntroPanel[];
  startPlaceId: string;
  brief: { where: string; when: string; text: string };
  status: Status;
  questionsLeft: number;
  questionsTotal: number;
  accusationsLeft: number;
  motives: { id: string; label: string }[];
  suspects: { id: string; name: string; age: number; role: string; intro: string; mood: Mood; home: string; look: string }[];
  places: { id: string; name: string; text: string; exits: string[]; props: { id: string; name: string; examined: boolean; text: string | null; within?: string }[] }[];
  notebook: {
    clues: { id: string; name: string; text: string; exhibit?: Exhibit }[];
    claims: { id: string; speakerId: string; text: string; brokenShown: boolean; retired: boolean }[];
  };
  transcripts: Record<string, { question: string; shownIds: string[]; line: string; revealedIds: string[] }[]>;
  /** Only leads that have opened. */
  leads: OpenLead[];
  notices: Notice[];
  activeSuspectId: string | null;
  ending: { timeline: { time: string; text: string }[]; explain: { id: string; text: string }[] } | null;
}

/** Derived only from things the player has already seen. */
function mood(c: CaseFile, state: GameState, suspectId: string): Mood {
  if (state.wronglyAccused.includes(suspectId)) return 'angry';
  const said = c.claims.filter((x) => x.speakerId === suspectId && state.notebook.claimIds.includes(x.id));
  if (said.some((x) => x.replaces?.some((old) => state.notebook.claimIds.includes(old)))) return 'sad';
  const history = state.suspects[suspectId]?.history ?? [];
  if (said.some((x) => state.broken.includes(x.id)) || history.some((h) => h.shownIds.length)) return 'nervous';
  return 'calm';
}

function exhibitView(x: Exhibit): Exhibit {
  return {
    kind: x.kind,
    ...(x.art === undefined ? {} : { art: x.art }),
    ...(x.title === undefined ? {} : { title: x.title }),
    ...(x.lines === undefined ? {} : { lines: [...x.lines] }),
    ...(x.caption === undefined ? {} : { caption: x.caption }),
  };
}

function clueView(c: Clue) {
  return { id: c.id, name: c.name, text: c.text, ...(c.exhibit ? { exhibit: exhibitView(c.exhibit) } : {}) };
}

function panelView(x: IntroPanel): IntroPanel {
  return {
    id: x.id, title: x.title, text: x.text,
    ...(x.art === undefined ? {} : { art: x.art }),
    ...(x.suspectIds === undefined ? {} : { suspectIds: [...x.suspectIds] }),
  };
}

export function toPlayerView(c: CaseFile, state: GameState): PlayerView {
  return {
    gameId: state.gameId,
    caseId: c.id,
    title: c.title,
    tagline: c.tagline,
    basedOn: c.basedOn ?? null,
    intro: c.intro.map(panelView),
    startPlaceId: c.startPlaceId,
    brief: { where: c.brief.where, when: c.brief.when, text: c.brief.text },
    status: state.status,
    questionsLeft: state.questionsLeft,
    questionsTotal: c.limits.questions,
    accusationsLeft: state.accusationsLeft,
    motives: c.motives.map((m) => ({ id: m.id, label: m.label })),
    suspects: c.suspects.map((s) => ({
      id: s.id, name: s.name, age: s.age, role: s.role, intro: s.intro, mood: mood(c, state, s.id),
      home: s.home, look: s.look,
    })),
    places: c.places.map((p) => ({
      id: p.id, name: p.name, text: p.text, exits: [...p.exits],
      props: visibleProps(p, new Set(state.examined)).map(({ prop: x, parent }) => {
        const examined = state.examined.includes(x.id);
        return { id: x.id, name: x.name, examined, text: examined ? x.text : null, ...(parent ? { within: parent.id } : {}) };
      }),
    })),
    notebook: {
      clues: state.notebook.clueIds.map((id) => {
        return clueView(c.clues.find((x) => x.id === id)!);
      }),
      claims: state.notebook.claimIds.map((id) => {
        const claim = c.claims.find((x) => x.id === id)!;
        return {
          id: claim.id, speakerId: claim.speakerId, text: claim.text,
          brokenShown: state.broken.includes(id), retired: state.retired.includes(id),
        };
      }),
    },
    transcripts: Object.fromEntries(c.suspects.map((s) => [
      s.id,
      state.suspects[s.id]!.history.map((h) => ({ question: h.question, shownIds: [...h.shownIds], line: h.line, revealedIds: [...h.revealedIds] })),
    ])),
    leads: openLeads(c, state.notebook),
    notices: state.notices.map((n) => ({
      id: n.id, kind: n.kind, text: n.text,
      ...(n.seen ? { seen: { round: n.seen.round, from: n.seen.from, to: n.seen.to } } : {}),
    })),
    activeSuspectId: state.active?.suspectId ?? null,
    ending: state.status === 'playing' ? null : {
      timeline: c.timeline.map((t) => ({ time: t.time, text: t.text })),
      explain: c.solution.explain.map((e) => ({ id: e.id, text: e.text })),
    },
  };
}
