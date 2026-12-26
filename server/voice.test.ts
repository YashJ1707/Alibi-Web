import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import test from 'node:test';
import type { TestContext } from 'node:test';
import { fileURLToPath } from 'node:url';
import type { PlayerView } from '../engine/view.ts';
import { VoiceHelper } from '../voice/helper.ts';
import { VoiceService } from '../voice/service.ts';
import { VOICE_PATH, voiceRoute } from './voice.ts';

const FAKE = fileURLToPath(new URL('../voice/fakeHelper.ts', import.meta.url));
const view = {
  gameId: 'g1',
  suspects: [{ id: 'meera', mood: 'calm' }],
  transcripts: { meera: [{ question: 'Secret question?', shownIds: [], line: 'I was at home. I saw nothing there.' }] },
} as unknown as PlayerView;

async function serve(t: TestContext, voice: VoiceService | undefined) {
  const server = createServer((req, res) => {
    const match = VOICE_PATH.exec(req.url!);
    if (!match) return void res.writeHead(418).end();
    void voiceRoute(voice, match, (id) => (id === 'g1' ? view : undefined), req, res);
  });
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r));
  t.after(() => { server.close(); voice?.stop(); });
  return `http://127.0.0.1:${(server.address() as AddressInfo).port}/api/games/`;
}

async function running() {
  const voice = new VoiceService(new VoiceHelper({ command: process.execPath, args: [FAKE] }));
  voice.start();
  for (let i = 0; !voice.ready && i < 500; i++) await new Promise((r) => setTimeout(r, 10));
  assert.ok(voice.ready);
  return voice;
}

test('parts and audio of a line the suspect said', async (t) => {
  const url = await serve(t, await running());
  const info = await (await fetch(`${url}g1/voice/meera/0`)).json();
  assert.deepEqual(info, { available: true, parts: [{ start: 0, end: 35 }] });
  const audio = await fetch(`${url}g1/voice/meera/0/0`);
  assert.equal(audio.status, 200);
  assert.equal(audio.headers.get('content-type'), 'audio/wav');
  const spoke = JSON.parse(await audio.text()) as { text: string };
  assert.equal(spoke.text, 'I was at home. I saw nothing there.');
});

test('only lines that were said can be asked for', async (t) => {
  const url = await serve(t, await running());
  for (const path of ['g2/voice/meera/0', 'g1/voice/anand/0', 'g1/voice/meera/1', 'g1/voice/meera/0/9', 'g1/voice/constructor/0']) {
    assert.equal((await fetch(url + path)).status, 404, path);
  }
  assert.equal((await fetch(`${url}g1/voice/meera/0`, { method: 'POST' })).status, 405);
});

test('without a voice: not available, and 503 for audio', async (t) => {
  for (const voice of [undefined, new VoiceService()]) {
    const url = await serve(t, voice);
    const info = await (await fetch(`${url}g1/voice/meera/0`)).json() as { available: boolean };
    assert.equal(info.available, false);
    assert.equal((await fetch(`${url}g1/voice/meera/0/0`)).status, 503);
  }
});
