import { GameSession } from '../agents/game.ts';
import { FakeLlmClient } from '../agents/fake.ts';
import type { FakeScript } from '../agents/fake.ts';
import type { CallLog } from '../agents/log.ts';
import * as game from '../engine/game.ts';
import { loadCase } from '../engine/loader.ts';
import { legalMoves } from '../engine/rules.ts';
import type { CaseFile, GameState, Reply } from '../engine/types.ts';

export const haldi = (): CaseFile => loadCase('haldi-night');

export function session(script?: FakeScript) {
  const caseFile = haldi();
  const client = new FakeLlmClient(script);
  const logs: CallLog[] = [];
  const s = new GameSession({ caseFile, client, logger: (e) => logs.push(e), gameId: 'test-game' });
  return { s, client, logs, caseFile };
}

/** One engine turn with a chosen reply; fails if the reply was not on offer. */
export function turn(c: CaseFile, state: GameState, suspectId: string, shown: string[], claimIds: string[] = []): GameState {
  const active = state.active && state.active.suspectId !== suspectId ? game.endInterrogation(state).state : state;
  const q = game.beginQuestion(c, active, suspectId, shown);
  const option = claimIds.length
    ? q.options.find((o) => claimIds.every((id) => o.claimIds.includes(id)))
    : { move: 'withhold' as const };
  if (!option) throw new Error(`${claimIds.join()} not on offer: ${JSON.stringify(q.options)}`);
  const reply: Reply = { line: 'ok', move: option.move, claimIds };
  return game.applyReply(c, q.state, suspectId, 'q', shown, reply);
}

export function searchAll(c: CaseFile, state: GameState, ...places: string[]): GameState {
  return places.reduce((s, p) => game.search(c, s, p).state, state);
}

/** legalMoves after showing ids, as { move: claimIds }. */
export function offered(c: CaseFile, state: GameState, suspectId: string, shown: string[] = []) {
  const options = shown.length ? game.beginQuestion(c, { ...state, active: null }, suspectId, shown).options
    : legalMoves(c, state, suspectId);
  return Object.fromEntries(options.map((o) => [o.move, o.claimIds]));
}
