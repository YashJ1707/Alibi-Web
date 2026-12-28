import { GameSession } from '../agents/game.ts';
import { FakeLlmClient } from '../agents/fake.ts';
import type { FakeScript } from '../agents/fake.ts';
import type { CallLog } from '../agents/log.ts';
import { readFileSync } from 'node:fs';
import { firedIds } from '../engine/events.ts';
import * as game from '../engine/game.ts';
import { loadCase } from '../engine/loader.ts';
import { visibleProps } from '../engine/props.ts';
import { legalMoves } from '../engine/rules.ts';
import type { CaseFile, GameState, Reply } from '../engine/types.ts';

export const haldi = (): CaseFile => loadCase('haldi-night');

/** The case file as written, before parsing and casting. */
export const rawHaldi = (): Record<string, unknown> =>
  JSON.parse(readFileSync(new URL('../cases/haldi-night.json', import.meta.url), 'utf8')) as Record<string, unknown>;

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

/** Looks at everything in these places. */
export function lookAround(s: GameSession, ...places: string[]) {
  // Again for what a first look brings into view.
  const left = () => s.view.places.filter((p) => places.includes(p.id)).flatMap((p) => p.props).filter((x) => !x.examined);
  for (let next = left(); next.length; next = left()) next.forEach((x) => s.examine(x.id));
}

export function searchAll(c: CaseFile, state: GameState, ...places: string[]): GameState {
  let out = state;
  for (const place of c.places.filter((p) => places.includes(p.id))) {
    const left = () => visibleProps(place, new Set(out.examined), firedIds(out)).filter((x) => !out.examined.includes(x.prop.id));
    for (let next = left(); next.length; next = left()) {
      for (const x of next) out = game.examine(c, out, x.prop.id).state;
    }
  }
  return out;
}

/** legalMoves after showing ids, as { move: claimIds }. */
export function offered(c: CaseFile, state: GameState, suspectId: string, shown: string[] = []) {
  const options = shown.length ? game.beginQuestion(c, { ...state, active: null }, suspectId, shown).options
    : legalMoves(c, state, suspectId);
  return Object.fromEntries(options.map((o) => [o.move, o.claimIds]));
}
