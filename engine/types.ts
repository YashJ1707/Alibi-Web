// Case file format (cases/<id>.json) and game state. Types only.

export type Move = 'protect' | 'accuse' | 'share' | 'withhold' | 'change_story';
export type ClaimMove = Exclude<Move, 'withhold'>;

/**
 * OR of ANDs over ids (clue id, claim id, "msg:<suspectId>", "event:<eventId>" or "plant:<suspectId>").
 * Absent or empty = always open.
 */
export type Gate = string[][];

export type ExhibitKind = 'photo' | 'phone' | 'receipt' | 'document' | 'diary' | 'object';
/** How a found clue looks. art names a drawing; lines is the writing on it. */
export interface Exhibit { kind: ExhibitKind; art?: string; title?: string; lines?: string[]; caption?: string }
export interface Clue { id: string; name: string; text: string; exhibit?: Exhibit }
/**
 * Something in a place the player can look at. name is public once the prop can be seen; text and
 * clues only once examined. inside: found within this one (one level). after: a sibling to examine first.
 */
export interface Prop {
  id: string; name: string; text: string; clueIds: string[]; inside?: Prop[]; after?: string;
  /** Appears once that event has fired; disappears once this one has. */
  onEvent?: string; untilEvent?: string;
}
export interface Place {
  id: string; name: string; text: string; exits: string[]; props: Prop[];
  /** Replacement descriptions; of the events that have fired, the last one wins. */
  after?: { event: string; text: string }[];
}
export interface IntroPanel { id: string; title: string; text: string; art?: string; suspectIds?: string[] }
/** A question for the player to chase. Open once opens is met (absent: from the start), closed once closes is. */
export interface Lead { id: string; question: string; hint: string; opens?: Gate; closes: Gate }
export interface Motive { id: string; label: string }

/** Ids of blocks in cast/*.json. */
export interface CastRecipe { traits: string[]; speech: string; drive: string; secrets: string[] }
export interface CastBlock { label: string; text: string }
export interface CastBlocks {
  traits: Record<string, CastBlock>;
  speech: Record<string, CastBlock>;
  drives: Record<string, CastBlock>;
  secrets: Record<string, CastBlock>;
}
export interface Voice { id: string; pitch: number }

/** A suspect as written in the case file. */
export interface SuspectFile {
  id: string;
  name: string;
  age: number;
  role: string;
  /** Public. */
  intro: string;
  cast: CastRecipe;
  /** Private: this person's ordinary life, in second person. */
  about: string;
  /** Private: what they stand to lose. */
  stakes: string;
  /** Private facts. After casting, followed by the secrets' guidance. */
  knowledge: string[];
  canMessage: string[];
  home: string;
  look: string;
  voice: Voice;
}

/** A suspect with persona and motive worked out from the recipe (engine/cast.ts). */
export interface Suspect extends SuspectFile {
  persona: string;
  motive: string;
}

export interface Claim {
  id: string;
  speakerId: string;
  /** Notebook wording; public once said. */
  text: string;
  truth: boolean;
  moves: ClaimMove[];
  targetId?: string;
  unlock?: Gate;
  replaces?: string[];
  brokenBy?: string[];
  reveals?: string[];
  /** Can no longer be said for the first time once this event has fired. */
  closedBy?: string;
}

/** What an inspector may order as an interview ends. */
export type Order = 'guard' | 'apart' | 'listen';
/** guard names one suspect; apart and listen name two. */
export interface GivenOrder { kind: Order; suspectIds: string[] }

/** Every field given must hold. */
export interface Condition {
  /** At least this many rounds have ended. */
  round?: number;
  /** At least this many questions used. */
  questions?: number;
  /** All in the notebook. */
  holds?: string[];
  /** None in the notebook. */
  lacks?: string[];
  /** Shown, said, by message, or planted. */
  knows?: { suspect: string; ids: string[] };
  /** In the latest message round. */
  messaged?: { from: string; to: string };
  planted?: { to: string; about: string };
  event?: string;
  notEvent?: string;
  /** Fired at least this many whole rounds ago. */
  since?: { event: string; rounds: number };
  /** The latest round's order. */
  guarded?: string;
  apart?: [string, string];
}

export type EventKind = 'change' | 'warning' | 'death' | 'reveal';

export interface CaseEvent {
  id: string;
  /** now: after any look or answer, and at a round's end. round: only at a round's end. */
  at: 'now' | 'round';
  /** Any one is enough. */
  when: Condition[];
  /** Any one prevents it, this time. */
  unless?: Condition[];
  /** Public. */
  notice?: string;
  kind: EventKind;
  dies?: string;
  /** At most one such event a round: another waits, still due. A death is always one. */
  harm?: true;
  /** A warning event that must have fired in an earlier round. */
  warnedBy?: string;
  card?: { suspectId: string; name?: string; role?: string; intro?: string };
}

export interface Plants { count: number; pairs: { to: string; about: string }[] }

export interface CaseFile {
  id: string;
  title: string;
  tagline: string;
  /** A short public credit. */
  basedOn?: string;
  intro: IntroPanel[];
  /** Harmless facts every suspect knows. */
  common: string[];
  /** startTime is when the inspector's clock starts, as 24-hour "HH:MM". */
  brief: { where: string; when: string; text: string; startTime?: string };
  limits: { questions: number; accusations: number; wrongAccusationCost: number };
  motives: Motive[];
  clues: Clue[];
  startPlaceId: string;
  startClueIds: string[];
  places: Place[];
  suspects: Suspect[];
  claims: Claim[];
  leads: Lead[];
  timeline: { time: string; text: string }[];
  /** Public content warning. */
  warning?: string;
  /** The night in question, when it was not last night: public, for example "Sunday night". */
  night?: string;
  orders?: Order[];
  plants?: Plants;
  /** Sent to the browser only once a reveal event has fired. */
  reveal?: { art: string; text: string[] };
  events?: CaseEvent[];
  /** The road not taken; sent only when the game is over. */
  afterword?: { when?: Condition[]; text: string }[];
  /** statements: a recipient gets what was passed, never the sender's words. */
  messages?: 'statements';
  /** Words no line may say until one of allow is noted, carried or (event:<id>) fired. */
  secretWords?: { words: string[]; allow: string[] }[];
  pushes?: { from: string; to: string; claimIds: string[]; until?: number }[];
  solution: { culpritId: string; motiveId: string; proofIds: string[]; explain: { id: string; text: string }[] };
}

/** A parsed case file, before casting. */
export type CaseDraft = Omit<CaseFile, 'suspects'> & { suspects: SuspectFile[] };

/** How a suspect came to know an id. */
export type Source =
  | { via: 'shown' }
  | { via: 'said' }
  | { via: 'planted' }
  | { via: 'message'; afterSpeakingTo: string };

export interface Exchange {
  question: string;
  shownIds: string[];
  line: string;
  move: Move;
  claimIds: string[];
  /** Clues handed over in this answer. */
  revealedIds: string[];
}

export interface MessageRecord {
  round: number;
  from: string;
  to: string;
  line: string;
  move: Exclude<Move, 'withhold'>;
  claimIds: string[];
}

export interface Notice {
  id: number;
  kind: 'broken' | 'story' | 'confession' | 'seen' | 'silent' | 'verdict' | 'event' | 'warning' | 'death' | 'overheard';
  text: string;
  /** For 'seen': who was seen going to whom, and after which interrogation. */
  seen?: { round: number; from: string; to: string };
}

export interface SuspectState {
  known: Record<string, Source>;
  history: Exchange[];
  /** Private: messages this suspect sent or received. */
  messages: MessageRecord[];
}

export type Status = 'playing' | 'solved' | 'failed';

export interface GameState {
  gameId: string;
  caseId: string;
  status: Status;
  questionsLeft: number;
  accusationsLeft: number;
  /** The player's notebook. */
  notebook: { clueIds: string[]; claimIds: string[] };
  /** Prop ids. */
  examined: string[];
  broken: string[];
  retired: string[];
  wronglyAccused: string[];
  /** The interrogation in progress; asked counts charged questions. */
  active: { suspectId: string; asked: number } | null;
  round: number;
  notices: Notice[];
  suspects: Record<string, SuspectState>;
  // All below are absent until first used, and from older saves.
  /** In firing order. round is the round it fired in: the one in progress, or the one just ended. */
  fired?: { id: string; round: number }[];
  plantsLeft?: number;
  /** fresh until the one told has next answered a question. */
  planted?: { to: string; about: string; fresh?: boolean }[];
  /** Claims in the notebook that their speaker has not told the player. */
  overheard?: string[];
  dead?: string[];
  /** The latest round's order. */
  order?: GivenOrder;
}

/** A legal move and the claim ids it may carry (empty for withhold). */
export interface MoveOption { move: Move; claimIds: string[] }

export interface Reply { line: string; move: Move; claimIds: string[] }

export interface RecipientOptions { to: string; moves: MoveOption[] }

export interface Message extends Reply { to: string }
