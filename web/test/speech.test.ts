import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { TestContext } from 'node:test';
import { isRecording, MAX_AUDIO } from '../../server/wav.ts';
import { ApiError } from '../src/api.ts';
import { encodeWav, MAX_SECONDS, RATE, recordListen } from '../src/record.ts';
import type { RecorderLike, Recording, Transcribe } from '../src/record.ts';
import { createTalk, HOLD_MS, recognitionCtor, recognitionListen, SWITCHED } from '../src/speech.ts';
import type { Listen, MicStream, Recognition } from '../src/speech.ts';
import { initialState, MAX_QUESTION, reducer } from '../src/state.ts';

class Fake implements Recognition {
  static made: Fake[] = [];
  lang = '';
  interimResults = false;
  continuous = false;
  onstart: Recognition['onstart'] = null;
  onresult: Recognition['onresult'] = null;
  onerror: Recognition['onerror'] = null;
  onend: Recognition['onend'] = null;
  calls: string[] = [];
  constructor() { Fake.made.push(this); }
  start() { this.calls.push('start'); }
  stop() { this.calls.push('stop'); }
  abort() { this.calls.push('abort'); }
  hear(...parts: [string, boolean][]) {
    this.onresult?.({ results: parts.map(([transcript, isFinal]) => Object.assign([{ transcript }], { isFinal })) });
  }
}

function microphone() {
  const mic = { stopped: 0, stream: { getTracks: () => [{ stop: () => { mic.stopped++; } }] } as MicStream };
  return mic;
}

interface Setup { listen?: Listen; local?: boolean; getMic?: () => Promise<MicStream>; canFallBack?: boolean }

function setup({ listen = recognitionListen(Fake), local = false, getMic, canFallBack }: Setup = {}) {
  Fake.made = [];
  const log = { phase: 'idle', interim: '', finals: [] as string[], error: '', fallbacks: 0 };
  const clock = { at: 0 };
  const talk = createTalk({
    engine: () => ({ listen, local }), now: () => clock.at, ...(getMic ? { getMic } : {}),
    fallback: () => { log.fallbacks++; return canFallBack ?? false; },
  }, {
    onPhase: (v) => { log.phase = v; },
    onInterim: (v) => { log.interim = v; },
    onFinal: (v) => log.finals.push(v),
    onError: (v) => { log.error = v; },
  });
  return { talk, log, clock };
}

const settle = () => new Promise((r) => setImmediate(r));

test('hold, speak, release: interim text shows and the final transcript comes back once', () => {
  const { talk, log, clock } = setup();
  talk.press();
  talk.press(); // key repeat
  assert.equal(Fake.made.length, 1);
  const rec = Fake.made[0]!;
  assert.deepEqual([rec.lang, rec.interimResults, rec.continuous], ['en-IN', true, true]);
  assert.equal(log.phase, 'listening');
  rec.onstart!();
  rec.hear(['Where were', false]);
  assert.equal(log.interim, 'Where were');
  rec.hear(['Where were you', true], [' last night', false]);
  assert.equal(log.interim, 'Where were you last night');
  clock.at = HOLD_MS;
  talk.release();
  talk.release();
  assert.deepEqual(rec.calls, ['start', 'stop']);
  assert.deepEqual(log.finals, [], 'nothing until recognition ends');
  rec.onend!();
  assert.deepEqual(log.finals, ['Where were you last night']);
  assert.equal(log.phase, 'idle');
  assert.equal(log.interim, '');
});

test('a tap starts, and a second tap stops', () => {
  const { talk, log, clock } = setup();
  talk.press();
  clock.at = 100;
  talk.release();
  assert.equal(log.phase, 'listening');
  clock.at = 5000;
  talk.press();
  talk.release();
  assert.equal(log.phase, 'working');
  assert.deepEqual(Fake.made[0]!.calls, ['start', 'stop']);
});

test('a click with no press or release, as from a screen reader, toggles', () => {
  const { talk, log, clock } = setup();
  talk.toggle();
  clock.at = 5000;
  assert.equal(log.phase, 'listening');
  talk.toggle();
  assert.deepEqual(Fake.made[0]!.calls, ['start', 'stop']);
});

test('letting go while the permission box is up does not stop the listening that follows', async () => {
  const mic = microphone();
  let allow!: (stream: MicStream) => void;
  const { talk, log, clock } = setup({ getMic: () => new Promise((r) => { allow = r; }) });
  talk.press();
  assert.equal(log.phase, 'asking');
  assert.equal(Fake.made.length, 0, 'nothing listens until the microphone is allowed');
  clock.at = 3000;
  talk.release(); // to click "Allow"
  allow(mic.stream);
  await settle();
  assert.equal(log.phase, 'listening');
  assert.equal(log.error, '');
  assert.equal(mic.stopped, 1, 'the recogniser opens its own');
  clock.at = 9000;
  talk.press();
  assert.deepEqual(Fake.made[0]!.calls, ['start', 'stop']);
});

test('cancelling while permission is pending releases the microphone when it arrives', async () => {
  const mic = microphone();
  let allow!: (stream: MicStream) => void;
  const { talk, log } = setup({ getMic: () => new Promise((r) => { allow = r; }) });
  talk.press();
  talk.cancel();
  allow(mic.stream);
  await settle();
  assert.equal(mic.stopped, 1);
  assert.equal(Fake.made.length, 0);
  assert.equal(log.phase, 'idle');
});

test('the microphone being refused, missing or taken each has its own message', async () => {
  for (const [name, pattern] of [['NotAllowedError', /blocked.*type/], ['NotFoundError', /No microphone.*type/],
    ['NotReadableError', /Another program.*type/], ['TypeError', /failed.*type/]] as const) {
    const { talk, log } = setup({ getMic: () => Promise.reject(Object.assign(new Error('no'), { name })) });
    talk.press();
    await settle();
    assert.match(log.error, pattern, name);
    assert.equal(log.phase, 'idle');
  }
});

test('cancel aborts and delivers nothing, even if results arrive late', () => {
  const { talk, log } = setup();
  talk.press();
  const rec = Fake.made[0]!;
  rec.hear(['secret', false]);
  const late = rec.onend!;
  talk.cancel();
  talk.cancel();
  late();
  assert.deepEqual(rec.calls, ['start', 'abort']);
  assert.equal(rec.onresult, null);
  assert.deepEqual(log.finals, []);
  assert.equal(log.phase, 'idle');
});

test('pressing again while the last one finishes keeps both', () => {
  const { talk, log } = setup();
  talk.press();
  Fake.made[0]!.hear(['First', true]);
  talk.stop();
  talk.press();
  assert.deepEqual(log.finals, ['First']);
  assert.deepEqual(Fake.made[0]!.calls, ['start', 'stop', 'abort']);
  assert.equal(Fake.made.length, 2);
  assert.equal(log.phase, 'listening');
});

test('each failure gives a clear message that points back to typing', () => {
  for (const [code, pattern] of [['not-allowed', /blocked.*type/], ['no-speech', /did not hear.*type/], ['network', /server.*type/],
    ['audio-capture', /No microphone.*type/], ['something-new', /failed.*type/]] as const) {
    const { talk, log } = setup();
    talk.press();
    Fake.made[0]!.onerror!({ error: code });
    Fake.made[0]!.onend!();
    assert.match(log.error, pattern, code);
    assert.equal(log.phase, 'idle');
    assert.deepEqual(log.finals, []);
  }
  const silent = setup();
  silent.talk.press();
  Fake.made[0]!.onend!();
  assert.match(silent.log.error, /did not hear/);
});

test('only a browser service that cannot be used hands over to this computer', () => {
  for (const [code, asked] of [['network', 1], ['service-not-allowed', 1], ['not-allowed', 0], ['no-speech', 0]] as const) {
    const { talk, log } = setup({ canFallBack: true });
    talk.press();
    Fake.made[0]!.onerror!({ error: code });
    Fake.made[0]!.onend!();
    assert.equal(log.fallbacks, asked, code);
    assert.equal(log.error === SWITCHED, asked === 1, code);
  }
});

test('a recogniser that will not start is reported', () => {
  const { talk, log } = setup({ listen: recognitionListen(class extends Fake { override start(): void { throw new Error('InvalidStateError'); } }) });
  talk.press();
  assert.match(log.error, /failed/);
  assert.equal(log.phase, 'idle');
});

test('the browser constructor is found under either name, or not at all', () => {
  assert.equal(recognitionCtor({ SpeechRecognition: Fake }), Fake);
  assert.equal(recognitionCtor({ webkitSpeechRecognition: Fake }), Fake);
  assert.equal(recognitionCtor({}), undefined);
});

class FakeRecorder implements RecorderLike {
  static last: FakeRecorder;
  ondataavailable: RecorderLike['ondataavailable'] = null;
  onstop: RecorderLike['onstop'] = null;
  stops = 0;
  constructor() { FakeRecorder.last = this; }
  start() {}
  stop() {
    if (this.stops++) throw new Error('InvalidStateError');
    this.ondataavailable!({ data: new Blob(['sound']) });
    this.onstop!();
  }
}

function recorded(samples: Float32Array, transcribe: Transcribe = async () => ' Where were you? ') {
  const mic = microphone();
  const sent: Uint8Array[] = [];
  const recording: Recording = { Recorder: FakeRecorder, decode: async () => samples };
  const listen = recordListen(recording, (wav, signal) => { sent.push(wav); return transcribe(wav, signal); });
  return { ...setup({ listen, local: true, getMic: async () => mic.stream }), mic, sent };
}

const speech = (seconds: number) => new Float32Array(Math.round(seconds * RATE)).fill(0.2);

test('tap to record, tap to stop: the words come back and nothing is left open', async () => {
  const { talk, log, mic, sent } = recorded(speech(1));
  talk.press();
  talk.release();
  await settle();
  talk.press();
  assert.equal(log.phase, 'working');
  assert.equal(mic.stopped, 1);
  talk.press(); // one recording at a time
  await settle();
  assert.deepEqual(log.finals, ['Where were you?']);
  assert.equal(sent.length, 1);
  assert.ok(isRecording(Buffer.from(sent[0]!)));
});

test('a recording stops by itself at 30 seconds, and is cut to that', async (t: TestContext) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { talk, log, mic, sent } = recorded(speech(31));
  talk.press();
  talk.release();
  await settle();
  t.mock.timers.tick(MAX_SECONDS * 1000 - 1);
  assert.equal(log.phase, 'listening');
  t.mock.timers.tick(1);
  assert.equal(log.phase, 'working');
  assert.equal(mic.stopped, 1);
  await settle();
  assert.equal(sent[0]!.length, MAX_AUDIO);
  assert.ok(isRecording(Buffer.from(sent[0]!)));
});

test('silence is not sent, and a refusal from the server is shown', async () => {
  const quiet = recorded(new Float32Array(RATE));
  quiet.talk.press();
  quiet.talk.release();
  await settle();
  quiet.talk.press();
  await settle();
  assert.deepEqual(quiet.sent, []);
  assert.match(quiet.log.error, /did not hear/);

  const busy = recorded(speech(1), async () => { throw new ApiError('Still writing.', 429); });
  busy.talk.press();
  busy.talk.release();
  await settle();
  busy.talk.press();
  await settle();
  assert.equal(busy.log.error, 'Still writing.');
  assert.equal(busy.log.phase, 'idle');
});

test('cancelling releases the microphone and throws away what was said, at any point', async () => {
  let answer!: (text: string) => void;
  let signal: AbortSignal | undefined;
  for (const when of ['recording', 'writing'] as const) {
    const run = recorded(speech(1), (_, s) => { signal = s; return new Promise((r) => { answer = r; }); });
    run.talk.press();
    run.talk.release();
    await settle();
    if (when === 'writing') {
      run.talk.press();
      await settle();
    }
    run.talk.cancel();
    if (when === 'writing') {
      assert.ok(signal!.aborted);
      answer('late words');
    }
    await settle();
    assert.ok(run.mic.stopped >= 1, when);
    assert.equal(run.sent.length, when === 'writing' ? 1 : 0, when);
    assert.deepEqual(run.log.finals, [], when);
    assert.equal(run.log.phase, 'idle');
  }
});

test('the WAV holds 16-bit samples, clipped to range', () => {
  const wav = Buffer.from(encodeWav(new Float32Array([0, 1, -2])));
  assert.ok(isRecording(wav));
  assert.deepEqual([wav.readInt16LE(44), wav.readInt16LE(46), wav.readInt16LE(48)], [0, 32767, -32767]);
});

test('spoken words go into the box, after what was typed, and are not sent', () => {
  const typed = reducer(initialState, { type: 'draft', suspectId: 'kusum', text: 'Tai, ' });
  const state = reducer(typed, { type: 'dictate', suspectId: 'kusum', text: 'where were you?' });
  assert.equal(state.drafts.kusum, 'Tai, where were you?');
  assert.equal(state.pending, null);
  const long = reducer(state, { type: 'dictate', suspectId: 'kusum', text: 'x'.repeat(900) });
  assert.equal(long.drafts.kusum!.length, MAX_QUESTION);
});
