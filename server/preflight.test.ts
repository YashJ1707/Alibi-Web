import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import type { ChildProcess } from 'node:child_process';
import { EventEmitter } from 'node:events';
import { mkdtempSync, rmSync } from 'node:fs';
import { createServer } from 'node:net';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { PassThrough } from 'node:stream';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { flags, launch } from './flags.ts';
import { MESSAGES, preflight } from './preflight.ts';
import type { Preflight } from './preflight.ts';

type Answer = { code?: number; stdout?: string } | 'hang' | 'error' | 'throw';

/** A claude that answers `--version` and `auth status` as told. */
function fake(version: Answer, auth: Answer = {}) {
  const calls: { command: string; args: string[]; shell: unknown }[] = [];
  let killed = 0;
  const spawn: NonNullable<Preflight['spawn']> = (command, args, options) => {
    calls.push({ command, args, shell: options.shell });
    const answer = args[0] === '--version' ? version : auth;
    if (answer === 'throw') throw new Error('spawn UNKNOWN');
    const child = Object.assign(new EventEmitter(), { stdout: new PassThrough(), kill: () => { killed++; return true; } });
    if (answer === 'error') queueMicrotask(() => child.emit('error', new Error('ENOENT')));
    else if (answer !== 'hang') {
      child.stdout.on('end', () => child.emit('close', answer.code ?? 0));
      queueMicrotask(() => child.stdout.end(answer.stdout ?? ''));
    }
    return child as unknown as ChildProcess;
  };
  return { spawn, calls, killed: () => killed };
}

const claude = { command: 'claude' };
const base = { testMode: false, claude, exists: () => true, timeoutMs: 20 };
const signedIn = { stdout: '{"loggedIn": true, "authMethod": "claude.ai"}' };

test('starts when claude runs and is signed in, and asks only those two things', async () => {
  const { spawn, calls } = fake({}, signedIn);
  assert.equal(await preflight({ ...base, spawn }), null);
  assert.deepEqual(calls, [
    { command: 'claude', args: ['--version'], shell: false },
    { command: 'claude', args: ['auth', 'status'], shell: false },
  ]);
});

test('missing packages are reported first, in test mode too', async () => {
  const { spawn, calls } = fake({});
  for (const testMode of [true, false]) {
    assert.equal(await preflight({ ...base, testMode, spawn, exists: () => false }), MESSAGES.packages);
  }
  assert.equal(calls.length, 0);
});

test('test mode asks nothing about claude', async () => {
  const { spawn, calls } = fake('throw');
  assert.equal(await preflight({ ...base, testMode: true, spawn, claude: { problem: 'missing' } }), null);
  assert.equal(calls.length, 0);
});

test('claude that cannot be found or run stops the start', async () => {
  for (const problem of ['missing', 'shim'] as const) {
    assert.equal(await preflight({ ...base, spawn: fake({}).spawn, claude: { problem } }), MESSAGES[problem]);
  }
  for (const version of ['error', 'throw', { code: 1 }] as const) {
    assert.equal(await preflight({ ...base, spawn: fake(version).spawn }), MESSAGES.missing);
  }
});

test('a signed-out claude stops the start', async () => {
  // What 2.1 prints and exits with when nobody is signed in.
  const { spawn } = fake({}, { code: 1, stdout: '{"loggedIn": false, "authMethod": "none"}' });
  assert.equal(await preflight({ ...base, spawn }), MESSAGES.signedOut);
});

test('an unclear answer lets the game start', async () => {
  const unclear: Answer[] = [
    { code: 1 }, { code: 1, stdout: "error: unknown command 'auth'" }, { stdout: 'null' }, { stdout: '{}' }, 'error',
  ];
  for (const auth of unclear) assert.equal(await preflight({ ...base, spawn: fake({}, auth).spawn }), null);
  const slow = fake({}, 'hang');
  assert.equal(await preflight({ ...base, spawn: slow.spawn }), null);
  assert.equal(slow.killed(), 1);
  assert.equal(await preflight({ ...base, spawn: fake('hang', signedIn).spawn }), null);
});

test('every message gives a fix, and offers the demo where it helps', () => {
  assert.match(MESSAGES.packages, /npm install/);
  for (const message of [MESSAGES.missing, MESSAGES.shim]) assert.match(message, /code\.claude\.com\/docs\/en\/setup/);
  for (const message of [MESSAGES.missing, MESSAGES.shim, MESSAGES.signedOut]) assert.match(message, /npm run demo/);
});

test('reads --demo and --open, and refuses anything else', () => {
  assert.deepEqual(flags([]), { demo: false, open: false });
  assert.deepEqual(flags(['--demo', '--open']), { demo: true, open: true });
  assert.throws(() => flags(['--open', '--prot=1']), /Unknown option: --prot=1/);
});

test('dev stops at an unknown option before it starts anything', async () => {
  const dev = fileURLToPath(new URL('./dev.ts', import.meta.url));
  const child = spawn(process.execPath, [dev, '--nope'], { stdio: 'pipe' });
  let text = '';
  for (const stream of [child.stdout, child.stderr]) stream.setEncoding('utf8').on('data', (d: string) => { text += d; });
  const code = await new Promise((resolve) => child.on('close', resolve));
  assert.equal(code, 1);
  assert.match(text, /^Unknown option: --nope\./);
  assert.doesNotMatch(text, /\n\s+at /);
});

test('--demo turns test mode on, and --open is passed to Vite', () => {
  for (const [args, fake, open] of [[[], undefined, false], [['--open'], undefined, true], [['--demo', '--open'], '1', true]] as const) {
    const env: Record<string, string | undefined> = {};
    const { vite } = launch([...args], env);
    assert.equal(env.ALIBI_FAKE_LLM, fake);
    assert.equal(vite.includes('--open'), open);
    assert.match(vite[0]!, /vite\.js$/);
  }
});

async function freePort(): Promise<string> {
  const server = createServer();
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address() as AddressInfo;
  await new Promise((resolve) => server.close(resolve));
  return String(port);
}

/** Runs dev.ts where no claude can be found, and stops it as soon as a game server is up. */
async function devWithoutClaude(args: string[]): Promise<{ code: unknown; text: string }> {
  const empty = mkdtempSync(join(tmpdir(), 'alibi-nopath-'));
  const env = Object.fromEntries(Object.entries(process.env).filter(([name]) => !['PATH', 'ALIBI_FAKE_LLM'].includes(name.toUpperCase())));
  Object.assign(env, { PATH: empty, ALIBI_API_PORT: await freePort(), ALIBI_WEB_PORT: await freePort() });
  const child = spawn(process.execPath, [fileURLToPath(new URL('./dev.ts', import.meta.url)), ...args], { env, stdio: 'pipe' });
  let text = '';
  for (const stream of [child.stdout, child.stderr]) {
    stream.setEncoding('utf8').on('data', (d: string) => {
      text += d;
      if (text.includes('Game server on')) child.kill();
    });
  }
  const timer = setTimeout(() => child.kill(), 10_000);
  const code = await new Promise((resolve) => child.on('close', resolve));
  clearTimeout(timer);
  rmSync(empty, { recursive: true, force: true });
  return { code, text };
}

test('dev starts nothing when the preflight finds a problem', async () => {
  const { code, text } = await devWithoutClaude([]);
  assert.equal(code, 1);
  assert.equal(text.trim(), MESSAGES.missing);
});

test('dev --demo starts scripted suspects without claude', async () => {
  const { text } = await devWithoutClaude(['--demo']);
  assert.match(text, /Game server on .*TEST MODE/);
});
