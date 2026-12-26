// The only object that may be sent to a browser. Built field by field: never spread a case object.
import type { CaseFile, GameState, Notice, Status } from './types.ts';

export type Mood = 'calm' | 'nervous' | 'angry' | 'sad';

export interface PlayerView {
  gameId: string;
  caseId: string;
  title: string;
  brief: { where: string; when: string; text: string };
  status: Status;
  questionsLeft: number;
  questionsTotal: number;
  accusationsLeft: number;
  motives: { id: string; label: string }[];
  suspects: { id: string; name: string; age: number; role: string; intro: string; mood: Mood }[];
  places: { id: string; name: string; text: string; props: { id: string; name: string; examined: boolean; text: string | null }[] }[];
  notebook: {
    clues: { id: string; name: string; text: string }[];
    claims: { id: string; speakerId: string; text: string; brokenShown: boolean; retired: boolean }[];
  };
  transcripts: Record<string, { question: string; shownIds: string[]; line: string }[]>;
  notices: Notice[];
  activeSuspectId: string | null;
  ending: { timeline: { time: string; text: string }[] } | null;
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

export function toPlayerView(c: CaseFile, state: GameState): PlayerView {
  return {
    gameId: state.gameId,
    caseId: c.id,
    title: c.title,
    brief: { where: c.brief.where, when: c.brief.when, text: c.brief.text },
    status: state.status,
    questionsLeft: state.questionsLeft,
    questionsTotal: c.limits.questions,
    accusationsLeft: state.accusationsLeft,
    motives: c.motives.map((m) => ({ id: m.id, label: m.label })),
    suspects: c.suspects.map((s) => ({
      id: s.id, name: s.name, age: s.age, role: s.role, intro: s.intro, mood: mood(c, state, s.id),
    })),
    places: c.places.map((p) => ({
      id: p.id, name: p.name, text: p.text,
      props: p.props.map((x) => {
        const examined = state.examined.includes(x.id);
        return { id: x.id, name: x.name, examined, text: examined ? x.text : null };
      }),
    })),
    notebook: {
      clues: state.notebook.clueIds.map((id) => {
        const clue = c.clues.find((x) => x.id === id)!;
        return { id: clue.id, name: clue.name, text: clue.text };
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
      state.suspects[s.id]!.history.map((h) => ({ question: h.question, shownIds: [...h.shownIds], line: h.line })),
    ])),
    notices: state.notices.map((n) => ({
      id: n.id, kind: n.kind, text: n.text,
      ...(n.seen ? { seen: { round: n.seen.round, from: n.seen.from, to: n.seen.to } } : {}),
    })),
    activeSuspectId: state.active?.suspectId ?? null,
    ending: state.status === 'playing' ? null : { timeline: c.timeline.map((t) => ({ time: t.time, text: t.text })) },
  };
}
