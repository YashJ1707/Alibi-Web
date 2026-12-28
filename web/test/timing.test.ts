import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MIN_SHOT_MS, revealAt, sentences, shotMs } from '../src/opening/timing.ts';

const words = (n: number) => Array.from({ length: n }, () => 'word').join(' ');

test('a shot lasts as long as its words take to read, and never too short', () => {
  assert.equal(shotMs('Go.'), MIN_SHOT_MS);
  assert.equal(shotMs(words(20)), 8000);
  const whole = shotMs('The title of a case.') + 7 * shotMs(words(22));
  assert.ok(whole > 60_000 && whole < 75_000, `${whole}`);
});

test('text is cut into its sentences, which come in one after another', () => {
  const parts = sentences('  It was 6.10 in the morning. "Who is there?" Mr. Rao said nothing!  ');
  assert.deepEqual(parts, ['It was 6.10 in the morning.', '"Who is there?"', 'Mr. Rao said nothing!']);
  assert.deepEqual(sentences('No full stop'), ['No full stop']);
  const at = revealAt(parts);
  assert.equal(at.length, 3);
  assert.ok(at[0]! > 0 && at[1]! > at[0]! && at[2]! > at[1]!);
  assert.ok(at[2]! < shotMs(parts.join(' ')), 'all there before the shot ends');
});
