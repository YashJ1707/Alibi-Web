import assert from 'node:assert/strict';
import { test } from 'node:test';
import { session } from '../../testing/support.ts';
import { nextInside } from '../src/components/focus.ts';
import { accidental, openingTail, currentPlace, follows, saidUpTo } from '../src/components/rules.ts';

test('a stored or unknown place falls back to the start', () => {
  const view = session().s.view;
  assert.equal(currentPlace(view, 'study', 'courtyard').id, 'study');
  assert.equal(currentPlace(view, 'moon', 'courtyard').id, 'courtyard');
  assert.equal(currentPlace(view, null, 'nowhere').id, view.places[0]!.id);
});

test('a line is new once: not after a failed question', () => {
  let said = 0;
  const step = (length: number, asking: boolean) => {
    said = saidUpTo(said, length, asking);
    return !asking && length > said;
  };
  assert.equal(step(0, true), false);
  assert.equal(step(1, false), true);
  assert.equal(step(1, false), true, 'still playing across other renders');
  assert.equal(step(1, true), false);
  assert.equal(step(1, false), false, 'the question failed: the old line stays quiet');
  step(1, true);
  assert.equal(step(2, false), true);
});

test('the talk follows the words until the player scrolls up, and again at the bottom', () => {
  const at = (top: number) => ({ top, height: 1000, window: 400 });
  assert.equal(follows(true, 300, at(300)), true);
  assert.equal(follows(true, 300, at(250)), false);
  assert.equal(follows(false, 250, at(270)), false, 'on the way down but not there');
  assert.equal(follows(false, 270, at(600)), true);
  assert.equal(follows(true, 500, { top: 500, height: 1200, window: 400 }), true, 'new words are not a scroll');
});

test('a double click, or a click just as it opened, does not close', () => {
  assert.equal(accidental(2, 1000), true);
  assert.equal(accidental(1, 100), true);
  assert.equal(accidental(1, 500), false);
  assert.equal(accidental(0, 10), false, 'the keyboard');
});

test('Tab goes round inside an overlay', () => {
  assert.equal(nextInside(3, 2, false), 0);
  assert.equal(nextInside(3, 0, true), 2);
  assert.equal(nextInside(3, -1, false), 0);
  assert.equal(nextInside(3, -1, true), 2);
});

test('a button ignores only the tail of the double click that opened it', () => {
  assert.equal(openingTail(1, 10), false);
  assert.equal(openingTail(0, 10), false);
  assert.equal(openingTail(2, 100), true);
  assert.equal(openingTail(2, 900), false);
});
