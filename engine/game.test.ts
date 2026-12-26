import assert from 'node:assert/strict';
import { test } from 'node:test';
import { haldi, searchAll, turn } from '../testing/support.ts';
import { accuse, applyMessageRound, beginQuestion, endInterrogation, examine, newGame } from './game.ts';
import type { GameState, Message } from './types.ts';

const c = haldi();
const fresh = () => newGame(c, 'g');
const texts = (s: GameState) => s.notices.map((n) => n.text);

test('looking is free, finds only what that prop hides, and can be repeated', () => {
  const { state, found } = examine(c, fresh(), 'desk');
  assert.deepEqual(found, ['E2']);
  assert.deepEqual(state.notebook.clueIds, ['E9', 'E2']);
  assert.equal(state.questionsLeft, 40);
  assert.deepEqual(examine(c, state, 'desk'), { state, found: [] });
  assert.deepEqual(examine(c, state, 'bookshelf').found, []);
  assert.throws(() => examine(c, state, 'study'), /nothing like that/);
  assert.deepEqual(examine(c, { ...state, questionsLeft: 0 }, 'printer').found, ['E5'], 'the scene stays open when questions run out');
  assert.throws(() => examine(c, { ...state, status: 'failed' }, 'printer'), { code: 'over' });
});

test('questions cost 1, and none can be asked at 0', () => {
  assert.equal(turn(c, fresh(), 'kusum', []).questionsLeft, 39);
  assert.throws(() => beginQuestion(c, { ...fresh(), questionsLeft: 0 }, 'kusum', []), /No questions left/);
});

test('only notebook items can be shown', () => {
  assert.throws(() => beginQuestion(c, fresh(), 'kusum', ['E3']), /notebook/);
  assert.throws(() => beginQuestion(c, fresh(), 'kusum', ['M-bed']), /notebook/);
  assert.ok(beginQuestion(c, fresh(), 'kusum', ['E9']));
});

test('a breaker shown to the speaker gives a notice once', () => {
  const searched = searchAll(c, fresh(), 'study');
  const told = turn(c, searched, 'meera', [], ['M-bed']);
  assert.deepEqual(texts(told), []);
  const elsewhere = turn(c, told, 'kusum', ['E5']);
  assert.deepEqual(elsewhere.broken, [], 'showing someone else does not mark it');
  const caught = turn(c, told, 'meera', ['E5']);
  assert.deepEqual(texts(caught), ['That does not fit what Meera told you earlier.']);
  assert.deepEqual(texts(turn(c, caught, 'meera', ['E5'])), texts(caught));
});

test('a changed story says what was shown', () => {
  const told = turn(c, searchAll(c, fresh(), 'study'), 'meera', [], ['M-bed']);
  const state = turn(c, told, 'meera', ['E5'], ['M-visit']);
  assert.equal(texts(state).at(-1), "Meera's story changed when you showed the Study printer log.");
});

test('no story-change notice when the player never heard the old story', () => {
  const state = turn(c, searchAll(c, fresh(), 'study'), 'meera', ['E5'], ['M-visit']);
  assert.ok(state.retired.includes('M-bed'));
  assert.deepEqual(texts(state), []);
});

test('the confession cannot be shown to anyone else, and costs nothing to try', () => {
  const state = searchAll(c, fresh(), 'study');
  state.notebook.claimIds.push('M-confess');
  for (const who of ['kusum', 'anand', 'rohit']) {
    assert.throws(() => beginQuestion(c, state, who, ['E2', 'M-confess']), { code: 'invalid', message: 'Keep the confession for your accusation.' });
  }
  assert.ok(beginQuestion(c, state, 'meera', ['M-confess']));
});

const say = (from: string, to: string, claimIds: string[]): Message & { from: string } =>
  ({ from, to, line: 'private words', move: 'share', claimIds });

test('a message round gives the recipient the ids and shows only that two people talked', () => {
  const state = applyMessageRound(c, fresh(), 'kusum', [say('kusum', 'meera', ['K-argument'])]);
  assert.deepEqual(Object.keys(state.suspects.meera!.known), ['K-argument', 'msg:kusum']);
  assert.deepEqual(state.suspects.anand!.known, {});
  assert.deepEqual(state.notebook, fresh().notebook, 'messages never reach the notebook');
  assert.equal(state.notices.length, 1);
  assert.deepEqual(state.notices[0]!.seen, { round: state.round, from: 'kusum', to: 'meera' });
  const text = state.notices[0]!.text;
  assert.match(text, /Kusum/);
  assert.match(text, /Meera/);
  assert.doesNotMatch(text, /private words|voices|share/);
});

test('at most one message per suspect per round', () => {
  const state = applyMessageRound(c, fresh(), 'kusum', [
    say('kusum', 'meera', ['K-argument']), say('kusum', 'anand', ['K-argument']),
  ]);
  assert.equal(state.notices.length, 1);
  assert.deepEqual(state.suspects.anand!.known, {});
});

test('a story unlocked by a message is put down to the interrogation before it', () => {
  // Rohit's R-meera-came is gated on msg:meera; use a change_story gated on a message instead.
  const custom = haldi();
  const terrace = custom.claims.find((x) => x.id === 'R-terrace')!;
  terrace.unlock = [['msg:meera']];
  let state = turn(custom, newGame(custom, 'g'), 'rohit', [], ['R-storeroom']);
  state = applyMessageRound(custom, endInterrogation(state).state, 'anand', [say('meera', 'rohit', [])]);
  state = turn(custom, state, 'rohit', [], ['R-terrace']);
  assert.equal(texts(state).at(-1), "Rohit's story changed after you spoke to Anand.");
});

test('a message never breaks a claim; only showing does', () => {
  let state = turn(c, fresh(), 'meera', [], ['M-bed']);
  state = applyMessageRound(c, endInterrogation(state).state, 'meera', [say('kusum', 'meera', ['E5'])]);
  assert.deepEqual(state.broken, []);
});

test('endInterrogation reports a round only after a question, and only once', () => {
  const asked = turn(c, fresh(), 'kusum', []);
  const closed = endInterrogation(asked);
  assert.equal(closed.interviewed, 'kusum');
  assert.throws(() => endInterrogation(closed.state), /not interrogating/);
  const unasked = beginQuestion(c, fresh(), 'kusum', []).state;
  assert.equal(endInterrogation(unasked).interviewed, null);
});

test('a second suspect cannot be questioned until the first is finished', () => {
  const state = turn(c, fresh(), 'kusum', []);
  assert.throws(() => beginQuestion(c, state, 'meera', []), /End the current/);
});

test('a wrong verdict costs 10 questions and does not say which half was wrong', () => {
  const culprit = accuse(c, fresh(), 'anand', 'plot-forgery');
  const motive = accuse(c, fresh(), 'meera', 'property-will');
  assert.equal(culprit.questionsLeft, 30);
  assert.equal(culprit.accusationsLeft, 1);
  assert.equal(culprit.status, 'playing');
  assert.deepEqual(texts(culprit), texts(motive));
});

test('two wrong accusations fail the case, never going below 0 questions', () => {
  let state = accuse(c, { ...fresh(), questionsLeft: 4 }, 'anand', 'unpaid-dues');
  assert.equal(state.questionsLeft, 0);
  state = accuse(c, state, 'rohit', 'unpaid-dues');
  assert.equal(state.status, 'failed');
  assert.throws(() => accuse(c, state, 'meera', 'plot-forgery'), /closed/);
  assert.throws(() => examine(c, state, 'desk'), /closed/);
});

test('the right culprit and motive solve it, even with no questions left', () => {
  assert.equal(accuse(c, { ...fresh(), questionsLeft: 0 }, 'meera', 'plot-forgery').status, 'solved');
  assert.throws(() => accuse(c, fresh(), 'meera', 'nonsense'), /no such motive/);
  assert.throws(() => accuse(c, fresh(), 'sunita', 'plot-forgery'), /no such suspect/);
});

test('state transitions do not mutate their input', () => {
  const state = fresh();
  const copy = structuredClone(state);
  examine(c, state, 'desk');
  turn(c, state, 'kusum', [], ['K-argument']);
  accuse(c, state, 'anand', 'unpaid-dues');
  assert.deepEqual(state, copy);
});
