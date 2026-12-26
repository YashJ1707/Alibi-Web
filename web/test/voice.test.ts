import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Fetch } from '../src/api.ts';
import type { Clock, Frame } from '../src/speaking.ts';
import { FIRST_WAIT, STALL_WAIT, voiceChoice, voiceDriver, webPlayer } from '../src/voice.ts';
import type { Player } from '../src/voice.ts';

const LINE = 'I was in the kitchen. Ask anyone.';
const PARTS = [{ start: 0, end: 21 }, { start: 21, end: LINE.length }];

function setup(change: { available?: boolean; ready?: boolean; enabled?: boolean; hold?: (url: string) => boolean; fail?: (url: string) => boolean } = {}) {
  let time = 0;
  const waiting = new Set<{ due: number; run: () => void }>();
  const clock: Clock = {
    now: () => time,
    later: (run, ms) => {
      const mine = { due: time + ms, run };
      waiting.add(mine);
      return () => void waiting.delete(mine);
    },
  };
  /** Moves the clock, letting promises settle as it goes. */
  const advance = async (ms: number) => {
    const end = time + ms;
    for (;;) {
      await new Promise((resolve) => setImmediate(resolve));
      const next = [...waiting].sort((a, b) => a.due - b.due)[0];
      if (!next || next.due > end) break;
      waiting.delete(next);
      time = next.due;
      next.run();
    }
    time = end;
  };
  const asked: string[] = [];
  const sounds: { stopped: boolean }[] = [];
  let aborted = false;
  const fetch: Fetch = (url, init) => {
    asked.push(url);
    init?.signal?.addEventListener('abort', () => { aborted = true; });
    if (change.hold?.(url)) return new Promise<Response>(() => {});
    if (change.fail?.(url)) return Promise.resolve(new Response('{}', { status: 503 }));
    return Promise.resolve(url.endsWith('/kusum/3')
      ? Response.json({ available: change.available ?? true, parts: PARTS })
      : new Response(new ArrayBuffer(8)));
  };
  // Every part lasts one second and is loud throughout.
  const player: Player = {
    unlock() {},
    ready: () => change.ready ?? true,
    decode: async () => ({}),
    play() {
      const began = time;
      const sound = { stopped: false };
      sounds.push(sound);
      return { duration: 1, position: () => (time - began) / 1000, level: () => 0.2, stop: () => { sound.stopped = true; } };
    },
  };
  const driver = voiceDriver({ gameId: () => 'g1', enabled: () => change.enabled ?? true, player, fetch, clock });
  const frames: Frame[] = [];
  const start = () => driver.start(LINE, (f) => frames.push(f), 'kusum', 3);
  const playing = () => sounds.some((s) => !s.stopped);
  return { driver, start, advance, frames, asked, sounds, playing, last: () => frames.at(-1)!, aborted: () => aborted, idle: () => waiting.size === 0 };
}

test('the parts play in order, the next fetched ahead, the words and mouth following the sound', async () => {
  const t = setup();
  t.start();
  await t.advance(500);
  const base = '/api/games/g1/voice/kusum/3';
  assert.deepEqual(t.asked, [base, `${base}/0`, `${base}/1`]);
  assert.equal(t.sounds.length, 1);
  assert.ok(t.last().chars > 7 && t.last().chars < 14, String(t.last().chars));
  assert.ok(t.last().speaking && t.last().voiced);
  assert.notEqual(t.last().mouth, 'rest');
  await t.advance(2000);
  assert.equal(t.sounds.length, 2);
  assert.deepEqual(t.last(), { chars: LINE.length, mouth: 'rest', speaking: false, voiced: true });
  assert.ok(!t.playing() && t.idle());
  const shown = t.frames.map((f) => f.chars);
  assert.deepEqual(shown, [...shown].sort((a, b) => a - b), 'never goes backwards');
});

test('a voice not ready in time, refused, unavailable or blocked leaves a silent reading, for good', async () => {
  for (const change of [
    { hold: (url: string) => url.endsWith('/0') }, { fail: (url: string) => url.endsWith('/0') },
    { available: false }, { ready: false },
  ]) {
    const t = setup(change);
    t.start();
    await t.advance(FIRST_WAIT + 5000);
    assert.equal(t.sounds.length, 0, Object.keys(change)[0]);
    assert.deepEqual(t.last(), { chars: LINE.length, mouth: 'rest', speaking: false });
    assert.ok(t.frames.some((f) => !f.voiced && f.mouth !== 'rest'), 'so the blips play');
    assert.ok(t.idle());
  }
});

test('the words wait no longer than the first wait', async () => {
  const t = setup({ hold: () => true });
  t.start();
  await t.advance(FIRST_WAIT - 1);
  assert.equal(t.last().chars, 0);
  await t.advance(500);
  assert.ok(t.last().chars > 0);
});

test('a later part that fails or stalls is read, from where the voice got to', async () => {
  for (const change of [{ fail: (url: string) => url.endsWith('/1') }, { hold: (url: string) => url.endsWith('/1') }]) {
    const t = setup(change);
    t.start();
    await t.advance(1000 + STALL_WAIT + 3000);
    assert.equal(t.sounds.length, 1);
    assert.deepEqual(t.last(), { chars: LINE.length, mouth: 'rest', speaking: false });
    const shown = t.frames.map((f) => f.chars);
    assert.deepEqual(shown, [...shown].sort((a, b) => a - b));
  }
});

test('skip and hush stop the sound and show the line; stop sends nothing more', async () => {
  for (const how of ['skip', 'hush', 'stop'] as const) {
    const t = setup();
    const utterance = t.start();
    await t.advance(300);
    assert.ok(t.playing());
    const before = t.frames.length;
    if (how === 'hush') t.driver.hush(); else utterance[how]();
    assert.ok(!t.playing() && t.aborted() && t.idle(), how);
    if (how === 'stop') assert.equal(t.frames.length, before);
    else assert.deepEqual(t.last(), { chars: LINE.length, mouth: 'rest', speaking: false, voiced: true });
    const count = t.frames.length;
    await t.advance(5000);
    t.driver.hush();
    assert.equal(t.frames.length, count);
    assert.equal(t.sounds.length, 1);
  }
});

test('a skip before the audio arrives means it never plays; a new line silences the old one', async () => {
  const early = setup();
  early.start().skip();
  await early.advance(5000);
  assert.equal(early.sounds.length, 0);

  const t = setup();
  t.start();
  await t.advance(300);
  t.start();
  assert.ok(!t.playing());
  await t.advance(300);
  assert.equal(t.sounds.filter((s) => !s.stopped).length, 1);
});

test('switched off, nothing is asked of the server', async () => {
  const t = setup({ enabled: false });
  t.start();
  await t.advance(5000);
  assert.deepEqual(t.asked, []);
  assert.deepEqual(t.last(), { chars: LINE.length, mouth: 'rest', speaking: false });
});

test('the choice of voice is remembered, and blocked storage is harmless', () => {
  const data = new Map<string, string>();
  const store = () => ({ getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v) });
  assert.equal(voiceChoice(store).on(), true);
  voiceChoice(store).set(false);
  assert.equal(voiceChoice(store).on(), false);
  const blocked = voiceChoice(() => { throw new Error('no'); });
  blocked.set(false);
  assert.equal(blocked.on(), false);
});

test('a browser without WebAudio is never ready', async () => {
  const player = webPlayer(() => { throw new Error('none'); });
  player.unlock();
  assert.equal(player.ready(), false);
  await assert.rejects(player.decode(new ArrayBuffer(1)));
});
