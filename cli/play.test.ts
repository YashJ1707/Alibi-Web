import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { PassThrough } from 'node:stream';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { FakeLlmClient } from '../agents/fake.ts';
import { GameSession } from '../agents/game.ts';
import type { LlmRequest } from '../agents/llm.ts';
import { loadCase } from '../engine/loader.ts';
import { fixtureCase } from '../testing/fixture.ts';
import { runTerminal } from './terminal.ts';

const script = fileURLToPath(new URL('./play.ts', import.meta.url));
// The script only plays real cases, so what is typed here is taken from the case, never from its story.
const real = loadCase(readdirSync(new URL('../cases', import.meta.url)).find((f) => f.endsWith('.json'))!.slice(0, -5));
const play = (input: string) =>
  spawnSync(process.execPath, [script, real.id, '--fake'], { input, encoding: 'utf8', timeout: 30_000 });

test('piped commands run in order and the game exits at EOF', () => {
  const thing = real.places.flatMap((p) => p.props).find((x) => !x.after)!;
  const run = play(`bogus\nlook ${thing.id}\ntalk ${real.suspects[0]!.id}\nWhere were you?\nAnd this?\ndone\nnotebook\n`);
  assert.equal(run.status, 0, run.stderr);
  assert.match(run.stdout, /Unknown command/);
  assert.match(run.stdout, new RegExp(`Interrogation over\\.[\\s\\S]*Left: ${real.limits.questions - 2} questions`));
});

test('solving from the terminal prints the ending', () => {
  const run = play(`accuse ${real.solution.culpritId} ${real.solution.motiveId}\n`);
  assert.equal(run.status, 0, run.stderr);
  const [, after] = run.stdout.split('CASE SOLVED');
  for (const t of real.timeline) assert.ok(after?.includes(t.text), t.time);
});

/** Runs typed lines through the terminal loop on a session and gives back what was printed. */
async function typed(session: GameSession, lines: string): Promise<string> {
  const input = new PassThrough();
  const output = new PassThrough();
  let printed = '';
  output.setEncoding('utf8').on('data', (d: string) => { printed += d; });
  input.end(lines);
  await runTerminal(session, input, output);
  return printed;
}

test('typed commands drive the game, and a changed story is announced', async () => {
  const session = new GameSession({ caseFile: fixtureCase(), client: new FakeLlmClient(), logger: () => {} });
  const printed = await typed(session, 'bogus\nlook printer\ntalk asha\nWhere were you?\nshow C-log\nAnd this?\ndone\nnotebook\n');
  assert.match(printed, /Unknown command/);
  assert.match(printed, /story changed when you showed "Office printer log"/);
  assert.match(printed, /Interrogation over\.[\s\S]*Left: 38 questions/);
});

test('input ending while a slow suspect answers still runs the queued lines', async () => {
  class Slow extends FakeLlmClient {
    override async complete(request: LlmRequest) {
      await new Promise((done) => setTimeout(done, 5));
      return super.complete(request);
    }
  }
  const session = new GameSession({ caseFile: fixtureCase(), client: new Slow(), logger: () => {} });
  const input = new PassThrough();
  const output = new PassThrough();
  let printed = '';
  output.setEncoding('utf8').on('data', (d: string) => { printed += d; });
  input.end('talk bela\nWhat happened?\nAnd then?\ndone\nnotebook\n');
  await runTerminal(session, input, output);
  assert.match(printed, /Interrogation over\.[\s\S]*Left: 38 questions/);
});

test('the terminal never prints anything the player has not found', async () => {
  const caseFile = fixtureCase();
  const client = new FakeLlmClient((_req, input) => {
    if (input.task !== 'message') return undefined;
    const all = input.recipients as { to: string }[];
    const r = all.find((x) => x.to === 'dev') ?? all[0]!;
    return { line: 'SECRET-MESSAGE-WORDS', move: 'protect', claimIds: [], to: r.to };
  });
  const session = new GameSession({ caseFile, client, logger: () => {} });
  const input = new PassThrough();
  const output = new PassThrough();
  let printed = '';
  output.setEncoding('utf8').on('data', (d: string) => { printed += d; });
  input.end('help\ngo study\nlook printer\ntalk bela\nWhat happened?\nshow C-log\nAnd this?\ndone\ntalk asha\nYou?\ndone\nnotebook\naccuse chet m-dues\nnotebook\nquit\n');
  await runTerminal(session, input, output);

  const view = session.view;
  const found = new Set([...view.notebook.clues, ...view.notebook.claims].map((x) => x.id));
  const hidden = [
    'SECRET-MESSAGE-WORDS',
    ...caseFile.suspects.flatMap((s) => [s.persona, s.motive, ...s.knowledge]),
    ...caseFile.clues.filter((x) => !found.has(x.id)).map((x) => x.text),
    ...caseFile.claims.filter((x) => !found.has(x.id)).map((x) => x.text),
    ...caseFile.timeline.map((t) => t.text),
  ];
  assert.match(printed, /were seen talking|speaking quietly|aside/);
  for (const text of hidden) assert.ok(!printed.includes(text), `printed: ${text}`);
});

test('a confession ends the terminal game: the report is printed and nothing more is read', async () => {
  const session = new GameSession({ caseFile: fixtureCase(), client: new FakeLlmClient(), logger: () => {} });
  const printed = await typed(session, 'look desk\nlook basket\nlook tank\ntalk dev\nshow C-cans\nTerrace?\nshow d-roof\nAnd?\n'
    + 'talk asha\nshow C-scarf,C-photo,C-note\nExplain.\nnotebook\n');
  assert.match(printed, /\* Asha has confessed\.[\s\S]*\nCONFESSION\n\nCASE SOLVED[\s\S]*Detective's report[\s\S]*Rank: /);
  assert.doesNotMatch(printed, /Statements:/);
});
