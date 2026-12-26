import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { PassThrough } from 'node:stream';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { FakeLlmClient } from '../agents/fake.ts';
import { GameSession } from '../agents/game.ts';
import type { LlmRequest } from '../agents/llm.ts';
import { haldi } from '../testing/support.ts';
import { runTerminal } from './terminal.ts';

const script = fileURLToPath(new URL('./play.ts', import.meta.url));
const play = (input: string) =>
  spawnSync(process.execPath, [script, 'haldi-night', '--fake'], { input, encoding: 'utf8', timeout: 30_000 });

test('piped commands run in order and the game exits at EOF', () => {
  const run = play('bogus\nsearch study\ntalk meera\nWhere were you?\nshow E5\nAnd this?\ndone\nnotebook\n');
  assert.equal(run.status, 0, run.stderr);
  assert.match(run.stdout, /Unknown command/);
  assert.match(run.stdout, /story changed when you showed the Study printer log/);
  assert.match(run.stdout, /Interrogation over\.[\s\S]*Left: 37 questions or searches/);
});

test('solving from the terminal prints the ending', () => {
  const run = play('accuse meera plot-forgery\n');
  assert.equal(run.status, 0, run.stderr);
  assert.match(run.stdout, /CASE SOLVED[\s\S]*6:10 am/);
});

test('input ending while a slow suspect answers still runs the queued lines', async () => {
  class Slow extends FakeLlmClient {
    override async complete(request: LlmRequest) {
      await new Promise((done) => setTimeout(done, 5));
      return super.complete(request);
    }
  }
  const session = new GameSession({ caseFile: haldi(), client: new Slow(), logger: () => {} });
  const input = new PassThrough();
  const output = new PassThrough();
  let printed = '';
  output.setEncoding('utf8').on('data', (d: string) => { printed += d; });
  input.end('talk kusum\nWhat happened?\nAnd then?\ndone\nnotebook\n');
  await runTerminal(session, input, output);
  assert.match(printed, /Interrogation over\.[\s\S]*Left: 38 questions/);
});

test('the terminal never prints anything the player has not found', async () => {
  const caseFile = haldi();
  const client = new FakeLlmClient((_req, input) => {
    if (input.task !== 'message') return undefined;
    const r = (input.recipients as { to: string }[])[0]!;
    return { line: 'SECRET-MESSAGE-WORDS', move: 'protect', claimIds: [], to: r.to };
  });
  const session = new GameSession({ caseFile, client, logger: () => {} });
  const input = new PassThrough();
  const output = new PassThrough();
  let printed = '';
  output.setEncoding('utf8').on('data', (d: string) => { printed += d; });
  input.end('help\nsearch study\ntalk kusum\nWhat happened?\nshow E5\nAnd this?\ndone\ntalk meera\nYou?\ndone\nnotebook\naccuse anand unpaid-dues\nnotebook\nquit\n');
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
