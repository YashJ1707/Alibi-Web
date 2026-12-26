import assert from 'node:assert/strict';
import { request } from 'node:http';
import type { AddressInfo } from 'node:net';
import test from 'node:test';
import type { TestContext } from 'node:test';
import { fileURLToPath } from 'node:url';
import { FakeLlmClient } from '../agents/fake.ts';
import { MAX_QUESTION } from '../agents/game.ts';
import { ListenHelper } from '../voice/listen.ts';
import { createApp } from './app.ts';
import { isRecording, MAX_AUDIO } from './wav.ts';

const FAKE = fileURLToPath(new URL('../voice/fakeHelper.ts', import.meta.url));

/** The fake helper "hears" whatever text stands where the samples would. */
function wav(said: string): Buffer {
  const data = Buffer.from(said.length % 2 ? `${said} ` : said);
  const out = Buffer.alloc(44);
  out.write('RIFF', 0);
  out.writeUInt32LE(36 + data.length, 4);
  out.write('WAVEfmt ', 8);
  [16, 0x10001, 16000, 32000, 0x100002].forEach((value, i) => out.writeUInt32LE(value, 16 + 4 * i));
  out.write('data', 36);
  out.writeUInt32LE(data.length, 40);
  return Buffer.concat([out, data]);
}

async function until(done: () => boolean) {
  for (let i = 0; !done(); i++) {
    assert.ok(i < 1000, 'timed out');
    await new Promise((r) => setTimeout(r, 10));
  }
}

async function serve(t: TestContext, listener?: ListenHelper) {
  const server = createApp({ client: new FakeLlmClient(), logger: () => {}, ...(listener ? { listener } : {}) });
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r));
  t.after(() => { listener?.stop(); server.close(); server.closeAllConnections(); });
  return (server.address() as AddressInfo).port;
}

async function running(t: TestContext, delay = 0, options: { maxRestarts?: number } = {}) {
  const logged: string[] = [];
  const listener = new ListenHelper({
    command: process.execPath, args: [FAKE, String(delay)], restartDelayMs: 1, log: (m) => logged.push(m), ...options,
  });
  const port = await serve(t, listener);
  listener.start();
  await until(() => listener.ready);
  return { port, listener, logged };
}

interface Out { status: number; data: { text?: string; error?: string; listenReady?: boolean } }

function post(port: number, body: Buffer | string, headers: Record<string, string> = {}, method = 'POST', path = '/api/transcribe'): Promise<Out> {
  return new Promise((resolve, reject) => {
    const req = request({ host: '127.0.0.1', port, method, path, headers: { 'content-type': 'audio/wav', ...headers } }, (res) => {
      let text = '';
      res.setEncoding('utf8').on('data', (d) => { text += d; });
      res.on('end', () => resolve({ status: res.statusCode!, data: JSON.parse(text) as Out['data'] }));
    });
    req.on('error', reject);
    req.end(body);
  });
}

const newGame = (port: number) =>
  post(port, JSON.stringify({ caseId: 'haldi-night' }), { 'content-type': 'application/json' }, 'POST', '/api/games');

test('a recording comes back as text only, cut to the length of a question', async (t) => {
  const { port } = await running(t);
  const out = await post(port, wav('Where were you?'));
  assert.equal(out.status, 200);
  assert.deepEqual(out.data, { text: 'Where were you?' });
  assert.equal((await post(port, wav('a'.repeat(900)))).data.text!.length, MAX_QUESTION);
});

test('the page is told whether this computer can listen', async (t) => {
  assert.equal((await newGame(await serve(t))).data.listenReady, false);
  assert.equal((await newGame((await running(t)).port)).data.listenReady, true);
});

test('only this computer\'s own page may send a recording, and only a short 16 kHz mono WAV', async (t) => {
  const { port } = await running(t);
  const changed = (at: number, value: number) => {
    const out = wav('hello!');
    out.writeUInt16LE(value, at);
    return out;
  };
  const cases: [Promise<Out>, number][] = [
    [post(port, wav('Hi'), { host: 'evil.example' }), 403],
    [post(port, wav('Hi'), { origin: 'http://evil.example' }), 403],
    [post(port, wav('Hi'), { 'content-type': 'application/json' }), 415],
    [post(port, '', {}, 'GET'), 405],
    [post(port, Buffer.alloc(MAX_AUDIO + 2)), 413],
    [post(port, 'not audio'), 400],
    [post(port, ''), 400],
    [post(port, wav('')), 400],
    [post(port, changed(22, 2)), 400], // stereo
    [post(port, changed(24, 8000)), 400],
    [post(port, changed(34, 8)), 400],
    [post(port, wav('hello!').subarray(0, 48)), 400],
  ];
  for (const [pending, status] of cases) {
    const out = await pending;
    assert.equal(out.status, status, out.data.error);
    assert.deepEqual(Object.keys(out.data), ['error']);
  }
  assert.ok(isRecording(wav('x'.repeat(MAX_AUDIO - 44))));
  assert.ok(!isRecording(wav('x'.repeat(MAX_AUDIO - 42))));
});

test('one recording at a time', async (t) => {
  const { port, listener } = await running(t, 300);
  const first = post(port, wav('One'));
  await until(() => listener.busy);
  assert.equal((await post(port, wav('Two'))).status, 429);
  assert.deepEqual((await first).data, { text: 'One' });
});

test('failures are plain, and nothing said is logged', async (t) => {
  const logs = [t.mock.method(console, 'error', () => {}), t.mock.method(console, 'warn', () => {}), t.mock.method(console, 'log', () => {})];
  const { port, listener, logged } = await running(t);
  const refused = await post(port, wav('BAD secret words'));
  assert.equal(refused.status, 503);
  assert.match(refused.data.error!, /could not be turned into text/);
  assert.equal((await post(port, wav('BOOM secret words'))).status, 503);
  await until(() => listener.ready);
  assert.equal((await post(port, wav('again'))).status, 200);
  assert.doesNotMatch([...logged, ...logs.flatMap((l) => l.mock.calls.map((c) => c.arguments.join(' ')))].join('\n'), /secret/);
});

test('without listening, or once it has been given up on, the route says so', async (t) => {
  assert.equal((await post(await serve(t), wav('Hi'))).status, 503);
  const { port } = await running(t, 0, { maxRestarts: 0 });
  await post(port, wav('BOOM'));
  assert.equal((await post(port, wav('Hi'))).status, 503);
  assert.equal((await newGame(port)).data.listenReady, false);
});
