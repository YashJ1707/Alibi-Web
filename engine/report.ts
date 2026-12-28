// How a finished game went. Worked out from the state, so nothing extra is saved.
import type { CaseFile, GameState } from './types.ts';

export type How = 'confession' | 'accusation';
export type Rank = 'Master detective' | 'Inspector' | 'Sub-inspector' | 'Constable';

export interface Report {
  questionsLeft: number;
  questionsTotal: number;
  wrongAccusations: number;
  keyFound: number;
  keyTotal: number;
  /** null when the case was lost. */
  rank: Rank | null;
}

/** null unless the case was solved. */
export function howSolved(state: GameState): How | null {
  if (state.status !== 'solved') return null;
  // The notice, not the notebook: an older save may have the confession noted and still be playing.
  return state.notices.some((n) => n.kind === 'confession') ? 'confession' : 'accusation';
}

/** First match wins. Whole-number comparisons, so that no share is rounded up. */
function rankFor(how: How, wrong: number, found: number, total: number): Rank {
  const atLeast = (percent: number) => found * 100 >= total * percent;
  if (how === 'confession' && wrong === 0 && atLeast(80)) return 'Master detective';
  if (wrong === 0 && atLeast(50)) return 'Inspector';
  if (atLeast(50)) return 'Sub-inspector';
  return 'Constable';
}

export function detectiveReport(c: CaseFile, state: GameState): Report {
  const how = howSolved(state);
  const noted = new Set([...state.notebook.clueIds, ...state.notebook.claimIds]);
  const keyFound = c.solution.proofIds.filter((id) => noted.has(id)).length;
  const keyTotal = c.solution.proofIds.length;
  // The accusation that solved the case is not a wrong one.
  const wrongAccusations = c.limits.accusations - state.accusationsLeft - (how === 'accusation' ? 1 : 0);
  return {
    questionsLeft: state.questionsLeft,
    questionsTotal: c.limits.questions,
    wrongAccusations,
    keyFound,
    keyTotal,
    rank: how ? rankFor(how, wrongAccusations, keyFound, keyTotal) : null,
  };
}
