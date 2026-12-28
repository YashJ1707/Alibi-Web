import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createSound } from '../src/sound.ts';

test('mute is remembered, and a browser without sound or storage stays quiet', () => {
  const data = new Map<string, string>();
  const store = () => ({ getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v) });
  createSound(store).setMuted(true);
  assert.equal(createSound(store).muted(), true);

  const bare = createSound(() => { throw new Error('SecurityError'); });
  assert.equal(bare.muted(), false);
  bare.setMuted(true);
  assert.equal(bare.muted(), true);
  bare.unlock(); // no AudioContext under node
  bare.footsteps();
  bare.paper();
  bare.sting();
  for (const cue of ['chord', 'signature', 'stamp', 'camera', 'door', 'seal'] as const) bare[cue]();
  bare.blip('meera');
});
