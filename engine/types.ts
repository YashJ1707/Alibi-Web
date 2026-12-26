// Case file format (cases/<id>.json) and game state. Types only.

export type Move = 'protect' | 'accuse' | 'share' | 'withhold' | 'change_story';
export type ClaimMove = Exclude<Move, 'withhold'>;

/** OR of ANDs over ids (clue id, claim id, or "msg:<suspectId>"). Absent or empty = always open. */
export type Gate = string[][];

export interface Clue { id: string; name: string; text: string }
/** Something in a place the player can look at. name is public; text and clues only once examined. */
export interface Prop { id: string; name: string; text: string; clueIds: string[] }
export interface Place { id: string; name: string; text: string; props: Prop[] }
export interface Motive { id: string; label: string }

export interface Suspect {
  id: string;
  name: string;
  age: number;
  role: string;
  /** Public. */
  intro: string;
  persona: string;
  motive: string;
  knowledge: string[];
  canMessage: string[];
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
}

export interface CaseFile {
  id: string;
  title: string;
  brief: { where: string; when: string; text: string };
  limits: { questions: number; accusations: number; wrongAccusationCost: number };
  motives: Motive[];
  clues: Clue[];
  startClueIds: string[];
  places: Place[];
  suspects: Suspect[];
  claims: Claim[];
  timeline: { time: string; text: string }[];
  solution: { culpritId: string; motiveId: string; proofIds: string[] };
}

/** How a suspect came to know an id. */
export type Source =
  | { via: 'shown' }
  | { via: 'said' }
  | { via: 'message'; afterSpeakingTo: string };

export interface Exchange {
  question: string;
  shownIds: string[];
  line: string;
  move: Move;
  claimIds: string[];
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
  kind: 'broken' | 'story' | 'seen' | 'silent' | 'verdict';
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
}

/** A legal move and the claim ids it may carry (empty for withhold). */
export interface MoveOption { move: Move; claimIds: string[] }

export interface Reply { line: string; move: Move; claimIds: string[] }

export interface RecipientOptions { to: string; moves: MoveOption[] }

export interface Message extends Reply { to: string }
