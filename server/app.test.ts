import assert from 'node:assert/strict';
import { request } from 'node:http';
import type { AddressInfo } from 'node:net';
import { after, before, test } from 'node:test';
import { FakeLlmClient } from '../agents/fake.ts';
import { FIXTURE_CASES, FIXTURE_CAST, fixtureCase } from '../testing/fixture.ts';
import { createApp, MAX_BODY } from './app.ts';

/** Held calls wait here, so a game can be caught while busy. */
let hold: Promise<void> | null = null;
const fake = new FakeLlmClient();
const cases = { casesDir: FIXTURE_CASES, castDir: FIXTURE_CAST };
const server = createApp({
  client: { complete: async (r) => { await hold; return fake.complete(r); } },
  logger: () => {},
  ...cases,
});
let port = 0;

before(async () => {
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  port = (server.address() as AddressInfo).port;
});
after(() => { server.close(); server.closeAllConnections(); });

interface Out { status: number; text: string; data: Record<string, any> } // eslint-disable-line @typescript-eslint/no-explicit-any

function call(method: string, path: string, body?: unknown, headers: Record<string, string> = {}): Promise<Out> {
  const payload = body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body);
  return new Promise((resolve, reject) => {
    const req = request({
      host: '127.0.0.1', port, method, path,
      headers: { ...(payload === undefined ? {} : { 'content-type': 'application/json' }), ...headers },
    }, (res) => {
      let text = '';
      res.setEncoding('utf8').on('data', (d) => { text += d; });
      res.on('end', () => resolve({ status: res.statusCode!, text, data: JSON.parse(text) }));
    });
    req.on('error', reject);
    req.end(payload);
  });
}

const create = async () => (await call('POST', '/api/games', { caseId: 'fixture' })).data.view.gameId as string;

test('a new game is created and can be read back', async () => {
  const made = await call('POST', '/api/games', { caseId: 'fixture' });
  assert.equal(made.status, 201);
  assert.equal(made.data.wrongAccusationCost, 10);
  assert.match(made.data.view.gameId, /^[0-9a-f-]{36}$/);
  const read = await call('GET', `/api/games/${made.data.view.gameId}`);
  assert.equal(read.status, 200);
  assert.deepEqual(read.data.view, made.data.view);
});

/** Strings from the case that no browser may see before the game is over. */
function secrets(said: string[]) {
  const c = fixtureCase();
  return [
    ...c.suspects.flatMap((s) => [s.persona, s.motive, ...s.knowledge]),
    ...c.claims.filter((x) => !said.includes(x.id)).map((x) => x.text),
  ].map((s) => JSON.stringify(s).slice(1, -1));
}

test('a full game through every route leaks no secret', async () => {
  const id = await create();
  const bodies: Out[] = [];
  const post = async (action: string, body: object) => {
    const out = await call('POST', `/api/games/${id}/${action}`, body);
    assert.equal(out.status, 200, out.text);
    bodies.push(out);
    const said = (out.data.view.notebook.claims as { id: string }[]).map((x) => x.id);
    if (out.data.view.status === 'playing') {
      for (const secret of secrets(said)) assert.ok(!out.text.includes(secret), `${action} leaked: ${secret}`);
      assert.equal(out.data.view.ending, null);
      for (const key of ['"truth"', '"brokenBy"', '"unlock"', '"solution"', '"culpritId"', '"persona"', '"privateTalk"', '"proofIds"']) {
        assert.ok(!out.text.includes(key), key);
      }
    }
    return out.data.view;
  };
  for (const propId of ['desk', 'under-desk', 'printer', 'basket', 'tank']) await post('examine', { propId });
  await post('talk', { suspectId: 'bela', text: 'What did you see?', showIds: ['C-scarf', 'C-log'] });
  await post('end', {});
  await post('talk', { suspectId: 'dev', text: 'Terrace?', showIds: ['C-cans'] });
  await post('talk', { suspectId: 'dev', text: 'And?', showIds: ['d-roof'] });
  await post('accuse', { suspectId: 'chet', motiveId: 'm-dues' });
  const done = await post('talk', { suspectId: 'asha', text: 'Explain.', showIds: ['C-scarf', 'C-photo', 'C-note'] });
  assert.equal(done.status, 'solved');
  assert.equal(done.ending.how, 'confession');
  assert.ok(done.ending.timeline.length);

  const late: [string, object][] = [
    ['talk', { suspectId: 'asha', text: 'And?' }], ['end', {}], ['accuse', { suspectId: 'asha', motiveId: 'm-forgery' }],
    ['examine', { propId: 'rug' }],
  ];
  for (const [action, body] of late) {
    assert.equal((await call('POST', `/api/games/${id}/${action}`, body)).status, 409, action);
  }
});

test('bad input is refused with a plain message', async () => {
  const id = await create();
  const at = (action: string, body: unknown, headers?: Record<string, string>) => call('POST', `/api/games/${id}/${action}`, body, headers);
  const cases: [Promise<Out>, number][] = [
    [call('POST', '/api/games', { caseId: '../package' }), 400],
    [call('POST', '/api/games', { caseId: 'no-such-case' }), 404],
    [call('POST', '/api/games', {}), 400],
    [call('POST', '/api/games', '{'), 400],
    [call('POST', '/api/games', '[1]'), 400],
    [call('POST', '/api/games', 'caseId=haldi-night', { 'content-type': 'text/plain' }), 415],
    [call('POST', `/api/games/${id}/end`), 415],
    [call('POST', '/api/games', { caseId: 'x'.repeat(MAX_BODY) }), 413],
    [at('talk', { suspectId: 'bela', text: '   ', showIds: [] }), 400],
    [at('talk', { suspectId: 'bela', text: 'a'.repeat(501), showIds: [] }), 400],
    [at('talk', { suspectId: 'bela', text: 'Hi', showIds: 'C-doctor' }), 400],
    [at('talk', { suspectId: 'bela', text: 'Hi', showIds: ['C-scarf'] }), 400],
    [at('talk', { suspectId: 'nobody', text: 'Hi' }), 400],
    [at('search', { placeId: 'office' }), 404],
    [at('examine', { propId: '__proto__' }), 400],
    [at('examine', {}), 400],
    [at('end', {}), 400],
    [at('accuse', { suspectId: 'asha' }), 400],
    [call('GET', '/api/games/00000000-0000-0000-0000-000000000000'), 404],
    [call('POST', '/api/games/nope/end', {}), 404],
    [call('GET', '/api/nothing'), 404],
    [call('GET', '/api/games/../cases/haldi-night.json'), 404],
    [call('GET', '/cases/haldi-night.json'), 404],
    [call('GET', '/api/games'), 405],
    [call('GET', `/api/games/${id}/talk`), 405],
  ];
  for (const [pending, status] of cases) {
    const out = await pending;
    assert.equal(out.status, status, out.text);
    assert.deepEqual(Object.keys(out.data), ['error']);
    assert.doesNotMatch(out.text, /\bat \w|[\\/](agents|engine|server|Users)[\\/]|\.ts\b/);
  }
});

test('only pages on this computer may call', async () => {
  const id = await create();
  const get = (headers: Record<string, string>) => call('GET', `/api/games/${id}`, undefined, headers);
  assert.equal((await get({ host: 'evil.example' })).status, 403);
  assert.equal((await get({ host: `127.0.0.1.evil.example:${port}` })).status, 403);
  assert.equal((await get({ origin: 'http://evil.example' })).status, 403);
  assert.equal((await get({ origin: 'http://localhost:9999' })).status, 403);
  assert.equal((await get({ origin: 'null' })).status, 403);
  assert.equal((await get({ host: 'localhost:5173', origin: 'http://localhost:5173' })).status, 200);
  assert.equal((await get({ host: '127.0.0.1:5173', origin: 'http://127.0.0.1:5173' })).status, 200);
});

test('a busy game answers 409 until the suspect has replied', async () => {
  const id = await create();
  let release = () => {};
  hold = new Promise((resolve) => { release = resolve; });
  const first = call('POST', `/api/games/${id}/talk`, { suspectId: 'bela', text: 'One?' });
  await new Promise((resolve) => setTimeout(resolve, 100));
  for (const [action, body] of [['talk', { suspectId: 'bela', text: 'Two?' }], ['end', {}], ['examine', { propId: 'desk' }],
    ['accuse', { suspectId: 'asha', motiveId: 'm-forgery' }]] as const) {
    assert.equal((await call('POST', `/api/games/${id}/${action}`, body)).status, 409, action);
  }
  release();
  hold = null;
  assert.equal((await first).status, 200);
});

test('an unexpected failure tells the browser nothing about it', async (t) => {
  t.mock.method(console, 'error', () => {});
  const broken = createApp({ ...cases, client: fake, logger: () => { throw new Error('secret detail in C:/somewhere'); } });
  await new Promise<void>((resolve) => broken.listen(0, '127.0.0.1', resolve));
  const usual = port;
  try {
    port = (broken.address() as AddressInfo).port;
    const res = await call('POST', `/api/games/${await create()}/talk`, { suspectId: 'bela', text: 'Hello?' });
    assert.equal(res.status, 500);
    assert.deepEqual(res.data, { error: 'Something went wrong on the server.' });
  } finally {
    port = usual;
    broken.close();
    broken.closeAllConnections();
  }
});

test('every answer says whether the suspects are scripted, outside the case view', async () => {
  const real = await call('POST', '/api/games', { caseId: 'fixture' });
  assert.equal(real.data.testMode, false);
  assert.ok(!('testMode' in real.data.view));

  const testing = createApp({ ...cases, client: fake, logger: () => {}, testMode: true });
  await new Promise<void>((resolve) => testing.listen(0, '127.0.0.1', resolve));
  try {
    const res = await fetch(`http://127.0.0.1:${(testing.address() as AddressInfo).port}/api/games`, {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ caseId: 'fixture' }),
    });
    assert.equal(((await res.json()) as { testMode: boolean }).testMode, true);
    const list = await fetch(`http://127.0.0.1:${(testing.address() as AddressInfo).port}/api/cases`);
    assert.equal(((await list.json()) as { testMode: boolean }).testMode, true);
  } finally {
    testing.close();
    testing.closeAllConnections();
  }
});

test('the case list gives only what the start screen needs', async () => {
  const out = await call('GET', '/api/cases');
  assert.equal(out.status, 200);
  const c = fixtureCase();
  const list = out.data.cases as { id: string }[];
  assert.deepEqual(list.find((x) => x.id === c.id), { id: c.id, title: c.title, tagline: c.tagline, basedOn: c.basedOn ?? null });
  for (const x of list) assert.deepEqual(Object.keys(x).sort(), ['basedOn', 'id', 'tagline', 'title']);
  assert.equal(out.data.testMode, false);
  assert.equal((await call('POST', '/api/cases', {})).status, 405);
});
