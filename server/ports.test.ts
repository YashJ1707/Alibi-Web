import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import type { ChildProcess } from 'node:child_process';
import { createServer } from 'node:net';
import type { AddressInfo, Server } from 'node:net';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { settings } from './ports.ts';

const main = fileURLToPath(new URL('./main.ts', import.meta.url));
const dev = fileURLToPath(new URL('./dev.ts', import.meta.url));

test('test mode has its own ports, and the real game keeps 8787 and 5173', () => {
  assert.deepEqual(settings({}), { testMode: false, api: 8787, web: 5173 });
  assert.deepEqual(settings({ ALIBI_FAKE_LLM: '1' }), { testMode: true, api: 8788, web: 5174 });
  assert.deepEqual(settings({ ALIBI_FAKE_LLM: '1', ALIBI_API_PORT: '9001', ALIBI_WEB_PORT: '9002' }), { testMode: true, api: 9001, web: 9002 });
  assert.deepEqual(settings({ ALIBI_API_PORT: '9001' }), { testMode: false, api: 9001, web: 5173 });
});

test('test mode refuses the real addresses, and nonsense is refused', () => {
  for (const port of ['8787', '5173']) {
    for (const name of ['ALIBI_API_PORT', 'ALIBI_WEB_PORT']) {
      assert.throws(() => settings({ ALIBI_FAKE_LLM: '1', [name]: port }), /real game/);
    }
  }
  for (const bad of ['abc', '0', '70000', '1.5']) assert.throws(() => settings({ ALIBI_API_PORT: bad }), /port number/);
  assert.throws(() => settings({ ALIBI_API_PORT: '9001', ALIBI_WEB_PORT: '9001' }), /both/);
});

async function listen(): Promise<{ server: Server; port: number }> {
  const server = createServer();
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  return { server, port: (server.address() as AddressInfo).port };
}

const close = (server: Server) => new Promise((resolve) => server.close(resolve));

async function freePort(): Promise<number> {
  const { server, port } = await listen();
  await close(server);
  return port;
}

const env = (api: number, web: number) => ({ ...process.env, ALIBI_FAKE_LLM: '1', ALIBI_API_PORT: String(api), ALIBI_WEB_PORT: String(web) });

function output(child: ChildProcess): () => string {
  let text = '';
  for (const stream of [child.stdout!, child.stderr!]) stream.setEncoding('utf8').on('data', (d: string) => { text += d; });
  return () => text;
}

test('with the server port taken, dev fails with a clear message and never opens the page', async () => {
  const other = await listen();
  const child = spawn(process.execPath, [dev], { env: env(other.port, await freePort()), stdio: 'pipe' });
  const text = output(child);
  try {
    const code = await new Promise((resolve) => child.on('close', resolve));
    assert.equal(code, 1);
    assert.match(text(), new RegExp(`Port ${other.port} is already in use`));
    assert.doesNotMatch(text(), /VITE|Local:/i);
  } finally {
    child.kill();
    await close(other.server);
  }
});

test('a server started in test mode says so in what it sends the browser', async () => {
  const port = await freePort();
  const child = spawn(process.execPath, [main], { env: env(port, await freePort()), stdio: ['ignore', 'pipe', 'pipe', 'ipc'] });
  const text = output(child);
  try {
    await new Promise((resolve, reject) => {
      child.once('message', resolve);
      child.once('exit', () => reject(new Error(text())));
    });
    const res = await fetch(`http://127.0.0.1:${port}/api/games`, {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ caseId: 'haldi-night' }),
    });
    const data = (await res.json()) as { testMode: boolean; view: object };
    assert.equal(data.testMode, true);
    assert.ok(!('testMode' in data.view), 'not part of the case data');
  } finally {
    const gone = new Promise((resolve) => child.once('exit', resolve));
    child.kill();
    await gone;
  }
});
