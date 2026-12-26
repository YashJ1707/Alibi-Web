import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beats, timerDriver } from '../src/speaking.ts';
import type { Clock, Frame } from '../src/speaking.ts';
import { useSpeech } from '../src/useSpeech.ts';

/** The time at which the given number of characters first shows. */
const shownAt = (line: string, chars: number) => beats(line).find((b) => b.chars >= chars)!.at;

test('beats start and end at rest, move forward and end with the whole line', () => {
  for (const line of ['I was asleep. Ask Kusum, please!', 'No', 'हो, मी होते।', 'Fine 🙂']) {
    const all = beats(line);
    assert.equal(all[0]!.mouth, 'rest');
    assert.equal(all[0]!.chars, 0);
    assert.equal(all.at(-1)!.mouth, 'rest');
    assert.equal(all.at(-1)!.chars, line.length);
    for (const [i, b] of all.slice(1).entries()) {
      assert.ok(b.at > all[i]!.at && b.chars >= all[i]!.chars, line);
      assert.doesNotMatch(line.slice(0, b.chars), /[\uD800-\uDBFF]$/, 'never half a character');
    }
  }
  assert.deepEqual(beats(''), [{ at: 0, chars: 0, mouth: 'rest' }]);
});

test('a character takes about 30 ms, with a longer wait at a comma and the longest at a full stop', () => {
  assert.equal(shownAt('abcdef', 4) - shownAt('abcdef', 3), 30);
  const comma = shownAt('ab, cd', 4) - shownAt('ab, cd', 3);
  const stop = shownAt('ab. cd', 4) - shownAt('ab. cd', 3);
  assert.ok(comma > 100 && stop > comma, `${comma} ${stop}`);
  assert.equal(shownAt('at 3.5 pm', 6) - shownAt('at 3.5 pm', 5), 30, 'no pause inside a number');
  assert.equal(beats('ab, cd').find((b) => b.chars === 3)!.mouth, 'rest');
});

test('the mouth uses every shape and holds each one long enough not to flicker', () => {
  const all = beats('Amit saw you by the old tulsi, I am sure of it.');
  assert.deepEqual(new Set(all.map((b) => b.mouth)), new Set(['rest', 'small', 'wide', 'round']));
  const changes = all.filter((b, i) => i > 0 && b.mouth !== all[i - 1]!.mouth && b.mouth !== 'rest');
  for (const [i, c] of changes.slice(1).entries()) assert.ok(c.at - changes[i]!.at >= 80);
});

function fakeClock() {
  let time = 0;
  let waiting: { due: number; run: () => void } | null = null;
  const clock: Clock = {
    now: () => time,
    later: (run, ms) => {
      const mine = { due: time + ms, run };
      waiting = mine;
      return () => { if (waiting === mine) waiting = null; };
    },
  };
  const advance = (ms: number) => {
    const end = time + ms;
    while (waiting && waiting.due <= end) {
      const { due, run } = waiting;
      waiting = null;
      time = due;
      run();
    }
    time = end;
  };
  return { clock, advance, idle: () => waiting === null };
}

function play(line: string) {
  const fake = fakeClock();
  const frames: Frame[] = [];
  const utterance = timerDriver(fake.clock).start(line, (f) => frames.push(f));
  return { ...fake, frames, utterance };
}

test('the timer driver reveals the line in order, then falls silent', () => {
  const line = 'Hello, inspector.';
  const { frames, advance, idle } = play(line);
  assert.deepEqual(frames, [{ chars: 0, mouth: 'rest', speaking: true }]);
  advance(100);
  assert.equal(frames.at(-1)!.chars, 3);
  advance(5000);
  assert.deepEqual(frames.at(-1), { chars: line.length, mouth: 'rest', speaking: false });
  assert.ok(idle());
});

test('skip shows everything at once and only once; stop sends nothing more', () => {
  const skipped = play('A long answer. With two parts.');
  skipped.advance(90);
  skipped.utterance.skip();
  skipped.utterance.skip();
  assert.deepEqual(skipped.frames.at(-1), { chars: 30, mouth: 'rest', speaking: false });
  assert.equal(skipped.frames.filter((f) => !f.speaking).length, 1);
  assert.ok(skipped.idle());

  const stopped = play('Another answer.');
  stopped.utterance.stop();
  const count = stopped.frames.length;
  stopped.advance(5000);
  assert.equal(stopped.frames.length, count);
  assert.ok(stopped.idle());
});

test('before any timer runs, the hook hides a new line unless asked to show it at once', () => {
  function Probe({ line, instant }: { line: string | null; instant?: boolean }) {
    const s = useSpeech(line, { instant });
    return createElement('p', null, `${s.chars} ${s.mouth} ${s.speaking}`);
  }
  const html = (line: string | null, instant?: boolean) => renderToStaticMarkup(createElement(Probe, { line, instant }));
  assert.equal(html('Hello'), '<p>0 rest true</p>');
  assert.equal(html('Hello', true), '<p>5 rest false</p>');
  assert.equal(html(null), '<p>0 rest false</p>');
});
