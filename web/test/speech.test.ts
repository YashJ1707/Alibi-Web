import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createPushToTalk, recognitionCtor } from '../src/speech.ts';
import type { Recognition } from '../src/speech.ts';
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

function setup(Ctor: new () => Recognition = Fake) {
  Fake.made = [];
  const log = { listening: false, interim: '', finals: [] as string[], error: '' };
  const talk = createPushToTalk(Ctor, {
    onListening: (v) => { log.listening = v; },
    onInterim: (v) => { log.interim = v; },
    onFinal: (v) => log.finals.push(v),
    onError: (v) => { log.error = v; },
  });
  return { talk, log };
}

test('hold, speak, release: interim text shows and the final transcript comes back once', () => {
  const { talk, log } = setup();
  talk.press();
  talk.press(); // key repeat
  assert.equal(Fake.made.length, 1);
  const rec = Fake.made[0]!;
  assert.deepEqual([rec.lang, rec.interimResults, rec.continuous], ['en-IN', true, true]);
  assert.ok(log.listening);
  rec.onstart!();
  rec.hear(['Where were', false]);
  assert.equal(log.interim, 'Where were');
  rec.hear(['Where were you', true], [' last night', false]);
  assert.equal(log.interim, 'Where were you last night');
  talk.release();
  talk.release();
  assert.deepEqual(rec.calls, ['start', 'stop']);
  assert.deepEqual(log.finals, [], 'nothing until recognition ends');
  rec.onend!();
  assert.deepEqual(log.finals, ['Where were you last night']);
  assert.equal(log.listening, false);
  assert.equal(log.interim, '');
});

test('release before recognition has started still stops it', () => {
  const { talk } = setup();
  talk.press();
  talk.release();
  const rec = Fake.made[0]!;
  rec.onstart!();
  assert.deepEqual(rec.calls, ['start', 'stop', 'stop']);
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
  assert.equal(log.listening, false);
});

test('pressing again while the last one finishes keeps both', () => {
  const { talk, log } = setup();
  talk.press();
  Fake.made[0]!.hear(['First', true]);
  talk.release();
  talk.press();
  assert.deepEqual(log.finals, ['First']);
  assert.deepEqual(Fake.made[0]!.calls, ['start', 'stop', 'abort']);
  assert.equal(Fake.made.length, 2);
  assert.ok(log.listening);
});

test('each failure gives a clear message that points back to typing', () => {
  for (const [code, pattern] of [['not-allowed', /blocked.*type/], ['no-speech', /did not hear.*type/], ['network', /server.*type/],
    ['audio-capture', /No microphone.*type/], ['something-new', /failed.*type/]] as const) {
    const { talk, log } = setup();
    talk.press();
    Fake.made[0]!.onerror!({ error: code });
    Fake.made[0]!.onend!();
    assert.match(log.error, pattern, code);
    assert.equal(log.listening, false);
    assert.deepEqual(log.finals, []);
  }
  const silent = setup();
  silent.talk.press();
  Fake.made[0]!.onend!();
  assert.match(silent.log.error, /did not hear/);
});

test('a recogniser that will not start is reported', () => {
  const { talk, log } = setup(class extends Fake { override start(): void { throw new Error('InvalidStateError'); } });
  talk.press();
  assert.match(log.error, /failed/);
  assert.equal(log.listening, false);
});

test('the browser constructor is found under either name, or not at all', () => {
  assert.equal(recognitionCtor({ SpeechRecognition: Fake }), Fake);
  assert.equal(recognitionCtor({ webkitSpeechRecognition: Fake }), Fake);
  assert.equal(recognitionCtor({}), undefined);
});

test('spoken words go into the box, after what was typed, and are not sent', () => {
  const typed = reducer(initialState, { type: 'draft', suspectId: 'kusum', text: 'Tai, ' });
  const state = reducer(typed, { type: 'dictate', suspectId: 'kusum', text: 'where were you?' });
  assert.equal(state.drafts.kusum, 'Tai, where were you?');
  assert.equal(state.pending, null);
  const long = reducer(state, { type: 'dictate', suspectId: 'kusum', text: 'x'.repeat(900) });
  assert.equal(long.drafts.kusum!.length, MAX_QUESTION);
});
