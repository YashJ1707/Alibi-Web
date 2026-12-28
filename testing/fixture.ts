// A small case that only the tests use, with its own cast blocks, so that no edit to cases/ or
// cast/ can change what the engine, agent, CLI and server tests check.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { FakeLlmClient } from '../agents/fake.ts';
import type { FakeScript } from '../agents/fake.ts';
import { GameSession } from '../agents/game.ts';
import type { CallLog } from '../agents/log.ts';
import { loadCase, readBlocks } from '../engine/loader.ts';
import type { CaseFile, CastBlocks } from '../engine/types.ts';
import { validateCase } from '../engine/validate.ts';
import type { CaseReport } from '../engine/validate.ts';

export const FIXTURE_CASES = fileURLToPath(new URL('./fixture/cases', import.meta.url));
export const FIXTURE_CAST = fileURLToPath(new URL('./fixture/cast', import.meta.url));

export const fixtureCase = (): CaseFile => loadCase('fixture', FIXTURE_CASES, FIXTURE_CAST);
export const fixtureBlocks = (): CastBlocks => readBlocks(FIXTURE_CAST);
export const validateFixture = (c: CaseFile): CaseReport => validateCase(c, fixtureBlocks());

/** The case file as written, before parsing and casting. */
export const rawFixture = (): Record<string, unknown> =>
  JSON.parse(readFileSync(new URL('./fixture/cases/fixture.json', import.meta.url), 'utf8')) as Record<string, unknown>;

export function fixtureSession(script?: FakeScript) {
  const caseFile = fixtureCase();
  const client = new FakeLlmClient(script);
  const logs: CallLog[] = [];
  const s = new GameSession({ caseFile, client, logger: (e) => logs.push(e), gameId: 'test-game' });
  return { s, client, logs, caseFile };
}

/** The case for events, orders, plants and pushes. Uses the fixture's cast blocks. */
export const EVENT_CASES = fileURLToPath(new URL('./events/cases', import.meta.url));
export const lanternCase = (): CaseFile => loadCase('lantern', EVENT_CASES, FIXTURE_CAST);
export const rawLantern = (): Record<string, unknown> =>
  JSON.parse(readFileSync(new URL('./events/cases/lantern.json', import.meta.url), 'utf8')) as Record<string, unknown>;
