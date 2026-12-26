import assert from 'node:assert/strict';
import test from 'node:test';
import { splitParts } from './parts.ts';

const pieces = (line: string) => splitParts(line).map((p) => line.slice(p.start, p.end));
const covers = (line: string) => assert.equal(pieces(line).join(''), line);

test('one part per sentence, covering the whole line', () => {
  const line = 'I went to bed by eleven. I saw nothing at all! Why do you ask me?';
  assert.deepEqual(pieces(line), ['I went to bed by eleven. ', 'I saw nothing at all! ', 'Why do you ask me?']);
});

test('very short sentences are merged, at either end', () => {
  assert.deepEqual(pieces('No. No. I did not go there.'), ['No. No. I did not go there.']);
  assert.deepEqual(pieces('I did not go there at all. Never.'), ['I did not go there at all. Never.']);
});

test('abbreviations and times do not end a sentence', () => {
  assert.equal(pieces('I paid Mr. S. Pawar Rs. 500 at 1 a.m. on the lane.').length, 1);
  assert.equal(pieces('It was about 1 a.m. Then I went back to my room.').length, 2);
});

test('a long first sentence is cut at a clause so the voice starts sooner', () => {
  const line = 'Inspector, I will not be walked through my father\'s house by a shawl, a sheet of paper and a great deal of guessing about it.';
  assert.equal(pieces(line).length, 2);
  covers(line);
});

test('no part is too long, even without punctuation', () => {
  const line = 'word '.repeat(200);
  assert.ok(pieces(line).every((p) => p.length <= 240));
  covers(line);
  covers('');
  covers('Hm.');
});
