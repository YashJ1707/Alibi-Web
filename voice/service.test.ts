import assert from 'node:assert/strict';
import test from 'node:test';
import type { TestContext } from 'node:test';
import { fileURLToPath } from 'node:url';
import { VoiceHelper } from './helper.ts';
import type { HelperOptions } from './helper.ts';
import { VoiceService } from './service.ts';
import type { LineRef } from './service.ts';

const FAKE = fileURLToPath(new URL('./fakeHelper.ts', import.meta.url));

async function start(t: TestContext, options: Partial<HelperOptions> = {}, delay = 0) {
  const messages: string[] = [];
  const helper = new VoiceHelper({
    command: process.execPath, args: [FAKE, String(delay)], restartDelayMs: 1, log: (m) => messages.push(m), ...options,
  });
  const voice = new VoiceService(helper);
  t.after(() => voice.stop());
  voice.start();
  await until(() => voice.ready);
  return { voice, helper, messages };
}

async function until(done: () => boolean) {
  for (let i = 0; !done(); i++) {
    assert.ok(i < 1000, 'timed out');
    await new Promise((r) => setTimeout(r, 10));
  }
}

const ref = (line: string, exchange = 0, extra: Partial<LineRef> = {}): LineRef =>
  ({ gameId: 'g', suspectId: 'meera', exchange, line, mood: 'calm', voice: { id: 'en_priya', pitch: 1 }, ...extra });
const request = (wav: Buffer | null) => JSON.parse(String(wav)) as { voice: string; speed: number; text: string };

test('a part is spoken in the suspect\'s voice, converted, at the speed for the mood', async (t) => {
  const { voice } = await start(t);
  const line = ref('I was at the wada all evening. I saw nothing at all.', 0,
    { suspectId: 'kusum', mood: 'nervous', voice: { id: 'hi_shivani', pitch: 1 } });
  const info = voice.info(line);
  assert.equal(info.available, true);
  assert.equal(info.parts.length, 2);
  assert.deepEqual(request(await voice.part(line, 0)), { voice: 'hi_shivani', speed: 0.95, text: 'I was at the वाडा all evening.' });
  assert.equal(request(await voice.part(line, 1)).text, 'I saw nothing at all.');
  assert.equal(await voice.part(line, 2), null);
});

test('a voice that is not installed, or none, falls back, and the pitch is kept near 1', async (t) => {
  const { voice } = await start(t);
  const cases: [LineRef['voice'], string, number][] = [
    [{ id: 'no_such_voice', pitch: 1 }, 'en_arjun', 1],
    [{ id: 'constructor', pitch: Number.NaN }, 'en_arjun', 1],
    [undefined, 'en_arjun', 1],
    [{ id: 'en_priya', pitch: 1.1 }, 'en_priya', 0.864],
    [{ id: 'en_priya', pitch: 9 }, 'en_priya', 0.826],
  ];
  for (const [i, [asked, id, speed]] of cases.entries()) {
    const line = ref('Hello there, inspector.', i, { voice: asked });
    assert.deepEqual(request(await voice.part(line, 0)), { voice: id, speed, text: 'Hello there, inspector.' });
  }
});

test('pitch is applied by changing the sample rate of the audio', async (t) => {
  const wav = Buffer.alloc(46);
  wav.write('RIFF', 0);
  wav.writeUInt32LE(24000, 24);
  wav.writeUInt16LE(2, 32);
  const { voice, helper } = await start(t);
  helper.speak = async () => wav;
  const out = (await voice.part(ref('Hello there, inspector.', 0, { voice: { id: 'en_dev', pitch: 1.1 } }), 0))!;
  assert.deepEqual([out.readUInt32LE(24), out.readUInt32LE(28)], [26400, 52800]);
  assert.equal(wav.readUInt32LE(24), 24000, 'the original is left alone');
});

test('a newer line goes first and the unasked parts of the older one are dropped', async (t) => {
  const spokenTexts: string[] = [];
  const { voice, helper } = await start(t, {}, 20);
  const speak = helper.speak.bind(helper);
  helper.speak = (r) => { spokenTexts.push(r.text); return speak(r); };
  voice.say(ref('Old sentence number one. Old sentence number two. Old sentence number three.', 0));
  const newer = ref('New sentence number one. New sentence number two.', 1);
  voice.say(newer);
  await voice.part(newer, 1);
  await new Promise((r) => setTimeout(r, 80));
  assert.deepEqual(spokenTexts, ['Old sentence number one.', 'New sentence number one.', 'New sentence number two.']);
});

test('only a few lines are kept, and an old one is made again if asked for', async (t) => {
  const { voice } = await start(t);
  for (let i = 0; i < 7; i++) await voice.part(ref(`This is line number ${i} of the talk.`, i), 0);
  assert.equal(request(await voice.part(ref('This is line number 0 of the talk.', 0), 0)).text, 'This is line number 0 of the talk.');
});

test('one refused sentence does not stop the helper', async (t) => {
  const { voice, helper } = await start(t);
  assert.equal(await voice.part(ref('This one is BAD for sure.', 0), 0), null);
  assert.ok(await voice.part(ref('This one is perfectly fine.', 1), 0));
  assert.equal(helper.restarts, 0);
});

test('a crash is restarted a limited number of times, then the game plays silently', async (t) => {
  const { voice, helper, messages } = await start(t, { maxRestarts: 1 });
  assert.equal(await voice.part(ref('BOOM goes the first one.', 0), 0), null);
  await until(() => voice.ready);
  assert.equal(await voice.part(ref('BOOM goes the second one.', 1), 0), null);
  assert.equal(voice.ready, false);
  assert.equal(helper.restarts, 1);
  assert.equal(voice.info(ref('Still here, inspector.', 2)).available, false);
  assert.match(messages.at(-1)!, /Giving up/);
});

test('a sentence that hangs is abandoned and the helper replaced', async (t) => {
  const { voice, helper } = await start(t, { requestTimeoutMs: 100 });
  assert.equal(await voice.part(ref('HANG on a moment, inspector.', 0), 0), null);
  await until(() => voice.ready);
  assert.equal(helper.restarts, 1);
});

test('a caller who goes away is not kept waiting', async (t) => {
  const { voice } = await start(t, {}, 200);
  const gone = new AbortController();
  const waiting = voice.part(ref('A slow sentence for you.'), 0, gone.signal);
  gone.abort();
  assert.equal(await waiting, null);
});

test('a command that does not exist leaves the voice off', async (t) => {
  const messages: string[] = [];
  const voice = new VoiceService(new VoiceHelper({ command: 'no-such-program', args: [], maxRestarts: 0, log: (m) => messages.push(m) }));
  t.after(() => voice.stop());
  voice.start();
  await until(() => messages.length > 0);
  assert.equal(voice.ready, false);
});

test('without an installation everything is quiet', async () => {
  const voice = new VoiceService();
  voice.start();
  voice.say(ref('Hello there, inspector.'));
  assert.equal(voice.ready, false);
  assert.equal(await voice.part(ref('Hello there, inspector.'), 0), null);
});
