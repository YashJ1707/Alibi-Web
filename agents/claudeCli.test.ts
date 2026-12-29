import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { PassThrough } from 'node:stream';
import { test } from 'node:test';
import { haldi } from '../testing/support.ts';
import { ClaudeCliClient, claudeCommand, parseOutput } from './claudeCli.ts';
import type { Spawn } from './claudeCli.ts';
import { GameSession } from './game.ts';

interface Call { command: string; args: string[]; cwd: string; shell: unknown; files: string[]; persona: string; stdin: string }

/** A claude process that answers with stdout, or hangs when stdout is null. */
function fakeSpawn(stdout: string | null, code = 0) {
  const calls: Call[] = [];
  let killed = 0;
  const spawn: Spawn = (command, args, options) => {
    const cwd = String(options.cwd);
    const call: Call = {
      command, args, cwd, shell: options.shell, files: readdirSync(cwd),
      persona: readFileSync(args[args.indexOf('--system-prompt-file') + 1]!, 'utf8'), stdin: '',
    };
    calls.push(call);
    const child = Object.assign(new EventEmitter(), {
      stdin: new PassThrough(), stdout: new PassThrough(), stderr: new PassThrough(),
      kill: () => { killed++; return true; },
    });
    child.stdin.setEncoding('utf8').on('data', (d: string) => { call.stdin += d; });
    child.stdin.on('end', () => {
      if (stdout === null) return;
      child.stdout.end(stdout);
      child.stdout.on('end', () => child.emit('close', code));
    });
    return child as unknown as ReturnType<Spawn>;
  };
  return { spawn, calls, killed: () => killed };
}

const answer = JSON.stringify({
  is_error: false, result: '', duration_ms: 1234, total_cost_usd: 0.01,
  structured_output: { line: 'Saheb...', move: 'withhold', claimIds: [] },
});

test('runs claude with exactly the required flags, from a temp dir, with text on stdin', async () => {
  const { spawn, calls } = fakeSpawn(answer);
  const session = new GameSession({ caseFile: haldi(), client: new ClaudeCliClient({ spawn, command: 'the-claude' }), logger: () => {} });
  const question = 'PLAYERWORDS"; rm -rf / & echo %PATH%';
  await session.talk('kusum', question);
  assert.equal(session.view.transcripts.kusum![0]!.line, 'Saheb...');
  const [call] = calls;
  assert.ok(call);
  assert.equal(call.command, 'the-claude');
  assert.equal(call.shell, false);
  const [persona, schema] = [call.args[call.args.indexOf('--system-prompt-file') + 1]!, call.args.at(-1)!];
  assert.deepEqual(call.args, [
    '-p', '--safe-mode', '--tools', '', '--strict-mcp-config', '--no-session-persistence',
    '--system-prompt-file', persona, '--model', 'haiku', '--output-format', 'json', '--json-schema', schema,
  ]);
  assert.ok(call.args.every((a) => !a.includes('PLAYERWORDS')));
  assert.ok(!call.persona.includes('PLAYERWORDS'));
  assert.equal((JSON.parse(call.stdin) as { inspectorSays: string }).inspectorSays, question);
  assert.ok(call.cwd.startsWith(tmpdir()));
  assert.ok(persona.startsWith(call.cwd));
  assert.deepEqual(call.files, ['persona.txt']);
  assert.equal(existsSync(call.cwd), false, 'temp dir removed');
});

const request = { suspectId: 'kusum', system: 's', input: '{}', schema: {} };

test('starts the claude found on this computer unless told otherwise', async () => {
  const { spawn, calls } = fakeSpawn(answer);
  await new ClaudeCliClient({ spawn }).complete(request);
  assert.equal(calls[0]!.command, claudeCommand());
});

test('a hung call is killed after the timeout', async () => {
  const { spawn, calls, killed } = fakeSpawn(null);
  await assert.rejects(new ClaudeCliClient({ spawn, timeoutMs: 20 }).complete(request), /timed out/);
  assert.equal(killed(), 1);
  assert.equal(existsSync(calls[0]!.cwd), false);
});

test('failures are errors', async () => {
  await assert.rejects(new ClaudeCliClient({ spawn: fakeSpawn('oops', 1).spawn }).complete(request), /exited with 1/);
  assert.throws(() => parseOutput('not json', 0), /did not return JSON/);
  assert.throws(() => parseOutput('{"is_error":true,"result":"limit"}', 0), /limit/);
});

test('reads the reply, time and cost', () => {
  assert.deepEqual(parseOutput(answer, 9), { output: { line: 'Saheb...', move: 'withhold', claimIds: [] }, ms: 1234, costUsd: 0.01 });
});
