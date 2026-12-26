import assert from 'node:assert/strict';
import test from 'node:test';
import { ListenHelper } from '../voice/listen.ts';
import { VoiceService } from '../voice/service.ts';
import { localModels } from './models.ts';

const voice = new VoiceService();
const listener = new ListenHelper({ command: 'none', args: [] });
const installed = { voice: () => voice, listener: () => listener };

test('ALIBI_VOICE and ALIBI_LISTEN each switch off their own model only', () => {
  for (const [env, speaks, listens] of [
    [{}, true, true], [{ ALIBI_VOICE: '0' }, false, true], [{ ALIBI_LISTEN: '0' }, true, false],
    [{ ALIBI_VOICE: '0', ALIBI_LISTEN: '0' }, false, false],
  ] as const) {
    const got = localModels(env, installed);
    assert.equal(got.voice === voice, speaks, JSON.stringify(env));
    assert.equal(got.listener === listener, listens, JSON.stringify(env));
  }
});
