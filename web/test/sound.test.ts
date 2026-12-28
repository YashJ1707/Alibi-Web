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
  bare.cut();
  bare.ambience('rain');
  bare.hidden(true);
  bare.ambience(null);
});

/** A sound card that keeps count of what is left sounding: started and never told to stop. */
function card() {
  const live = new Set<object>();
  const made = { started: 0, levels: [] as number[] };
  const param = () => ({ value: 0, setValueAtTime() {}, exponentialRampToValueAtTime: (v: number) => void made.levels.push(v) });
  const node = () => ({ connect: (next: object) => next });
  const source = () => {
    const one = { ...node(), buffer: null, loop: false, type: '', frequency: { value: 0 }, start: () => { made.started++; live.add(one); }, stop: () => void live.delete(one) };
    return one;
  };
  class Card {
    state = 'running';
    currentTime = 0;
    sampleRate = 100;
    destination = {};
    createGain = () => ({ ...node(), gain: param() });
    createBuffer = (_: number, length: number) => ({ getChannelData: () => new Float32Array(length) });
    createBufferSource = source;
    createOscillator = source;
    createBiquadFilter = () => ({ ...node(), type: '', frequency: { value: 0 } });
  }
  return { Card, live, made };
}

test('one weather at a time, only once unlocked, and stopped by mute, a hidden page or leaving', () => {
  const sc = card();
  Object.assign(globalThis, { AudioContext: sc.Card });
  try {
    const sound = createSound(() => { throw new Error('no storage'); });
    sound.ambience('rain', 0.5);
    assert.equal(sc.made.started, 0, 'nothing before the player has touched the page');
    sound.unlock();
    assert.equal(sc.live.size, 1, 'asked for earlier, started now');
    const quiet = Math.max(...sc.made.levels);
    sound.ambience('rain', 0.5);
    sound.unlock();
    assert.equal(sc.made.started, 1, 'not started again');
    sound.ambience('rain');
    assert.ok(sc.made.levels.at(-1)! > quiet);
    sound.ambience('night');
    assert.equal(sc.live.size, 3, 'the rain gives way');
    for (const [off, on] of [[() => sound.setMuted(true), () => sound.setMuted(false)], [() => sound.hidden(true), () => sound.hidden(false)]]) {
      off!();
      assert.equal(sc.live.size, 0);
      on!();
      assert.equal(sc.live.size, 3, 'still wanted');
    }
    sound.ambience(null);
    assert.equal(sc.live.size, 0);
    sound.setMuted(true);
    sound.setMuted(false);
    assert.equal(sc.live.size, 0, 'no longer wanted');
  } finally {
    delete (globalThis as { AudioContext?: unknown }).AudioContext;
  }
});

test('the toll for a death and the reveal is heard, unless muted', () => {
  const sc = card();
  const before = globalThis.AudioContext;
  Object.assign(globalThis, { AudioContext: sc.Card });
  try {
    const sound = createSound(() => { throw new Error('no storage'); });
    sound.unlock();
    sound.toll();
    const heard = sc.made.started;
    assert.ok(heard > 0);
    sound.setMuted(true);
    sound.toll();
    assert.equal(sc.made.started, heard);
  } finally {
    Object.assign(globalThis, { AudioContext: before });
  }
});
