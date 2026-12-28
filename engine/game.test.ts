import assert from 'node:assert/strict';
import { test } from 'node:test';
import { searchAll, turn } from '../testing/support.ts';
import { fixtureCase } from '../testing/fixture.ts';
import { accuse, applyMessageRound, beginQuestion, endInterrogation, examine, newGame } from './game.ts';
import { checkState } from './save.ts';
import type { GameState, Message } from './types.ts';

const c = fixtureCase();
const fresh = () => newGame(c, 'g');
const texts = (s: GameState) => s.notices.map((n) => n.text);

test('looking is free, finds only what that prop hides, and can be repeated', () => {
  const { state, found } = examine(c, fresh(), 'desk');
  assert.deepEqual(found, ['C-note']);
  assert.deepEqual(state.notebook.clueIds, ['C-doctor', 'C-note']);
  assert.equal(state.questionsLeft, 40);
  assert.deepEqual(examine(c, state, 'desk'), { state, found: [] });
  assert.deepEqual(examine(c, state, 'shelf').found, []);
  assert.throws(() => examine(c, state, 'office'), /nothing like that/);
  assert.deepEqual(examine(c, { ...state, questionsLeft: 0 }, 'printer').found, ['C-log'], 'the scene stays open when questions run out');
  assert.throws(() => examine(c, { ...state, status: 'failed' }, 'printer'), { code: 'over' });
});

test('questions cost 1, and none can be asked at 0', () => {
  assert.equal(turn(c, fresh(), 'bela', []).questionsLeft, 39);
  assert.throws(() => beginQuestion(c, { ...fresh(), questionsLeft: 0 }, 'bela', []), /No questions left/);
});

test('only notebook items can be shown', () => {
  assert.throws(() => beginQuestion(c, fresh(), 'bela', ['C-scarf']), /notebook/);
  assert.throws(() => beginQuestion(c, fresh(), 'bela', ['a-bed']), /notebook/);
  assert.ok(beginQuestion(c, fresh(), 'bela', ['C-doctor']));
});

test('a breaker shown to the speaker gives a notice once', () => {
  const searched = searchAll(c, fresh(), 'office');
  const told = turn(c, searched, 'asha', [], ['a-bed']);
  assert.deepEqual(texts(told), []);
  const elsewhere = turn(c, told, 'bela', ['C-log']);
  assert.deepEqual(elsewhere.broken, [], 'showing someone else does not mark it');
  const caught = turn(c, told, 'asha', ['C-log']);
  assert.deepEqual(texts(caught), [
    '"Office printer log" does not fit what Asha told you earlier: "Asha says she went to bed by 11:30, exhausted after the party."',
  ]);
  assert.deepEqual(texts(turn(c, caught, 'asha', ['C-log'])), texts(caught));
});

test('a changed story says what was shown', () => {
  const told = turn(c, searchAll(c, fresh(), 'office'), 'asha', [], ['a-bed']);
  const state = turn(c, told, 'asha', ['C-log'], ['a-visit']);
  assert.equal(texts(state).at(-1), 'Asha\'s story changed when you showed "Office printer log".');
});

test('no story-change notice when the player never heard the old story', () => {
  const state = turn(c, searchAll(c, fresh(), 'office'), 'asha', ['C-log'], ['a-visit']);
  assert.ok(state.retired.includes('a-bed'));
  assert.deepEqual(texts(state), []);
});

test('the confession cannot be shown to anyone else, and costs nothing to try', () => {
  const state = searchAll(c, fresh(), 'office');
  state.notebook.claimIds.push('a-confess');
  for (const who of ['bela', 'chet', 'dev']) {
    assert.throws(() => beginQuestion(c, state, who, ['C-note', 'a-confess']), { code: 'invalid', message: 'Keep the confession for your accusation.' });
  }
  assert.ok(beginQuestion(c, state, 'asha', ['a-confess']));
});

const say = (from: string, to: string, claimIds: string[]): Message & { from: string } =>
  ({ from, to, line: 'private words', move: 'share', claimIds });

test('a message round gives the recipient the ids and shows only that two people talked', () => {
  const state = applyMessageRound(c, fresh(), 'bela', [say('asha', 'dev', ['a-dev-row'])]);
  assert.deepEqual(Object.keys(state.suspects.dev!.known), ['a-dev-row', 'msg:asha']);
  assert.deepEqual(state.suspects.chet!.known, {});
  assert.deepEqual(state.notebook, fresh().notebook, 'messages never reach the notebook');
  assert.equal(state.notices.length, 1);
  assert.deepEqual(state.notices[0]!.seen, { round: state.round, from: 'asha', to: 'dev' });
  const text = state.notices[0]!.text;
  assert.match(text, /Asha/);
  assert.match(text, /Dev/);
  assert.doesNotMatch(text, /private words|quarrel|share/);
});

test('a pair is shown only when the message makes something new available', () => {
  // Neither a fact of no use, nor one that only bears on a story, opens anything.
  const idle = applyMessageRound(c, fresh(), 'bela', [say('bela', 'asha', ['b-scarf']), say('chet', 'bela', ['c-home'])]);
  assert.deepEqual(idle.notices, []);
  assert.deepEqual(Object.keys(idle.suspects.asha!.known), ['b-scarf', 'msg:bela'], 'the message still arrived');

  const opened = applyMessageRound(c, fresh(), 'bela', [say('bela', 'asha', ['b-scarf']), say('asha', 'dev', [])]);
  assert.deepEqual(opened.notices.map((n) => [n.seen!.from, n.seen!.to]), [['asha', 'dev']]);
});

test('the same two people are never shown twice, whoever speaks, and only one pair a round', () => {
  const custom = fixtureCase();
  const claim = (id: string) => custom.claims.find((x) => x.id === id)!;
  claim('b-dev-good').unlock = [['msg:dev']];
  claim('d-camera').unlock = [['a-dev-row']];
  claim('d-row').unlock = [['msg:bela']];
  const round = (state: GameState, ...messages: (Message & { from: string })[]) =>
    applyMessageRound(custom, state, 'chet', messages);
  const pairs = (state: GameState) => state.notices.map((n) => `${n.seen!.from}>${n.seen!.to}`);

  const first = round(newGame(custom, 'g'), say('asha', 'dev', []));
  assert.deepEqual(pairs(first), ['asha>dev']);
  assert.deepEqual(pairs(round(first, say('asha', 'dev', ['a-dev-row']))), ['asha>dev'], 'something new, but the same two');
  assert.deepEqual(pairs(round(first, say('dev', 'bela', []))), ['asha>dev', 'dev>bela']);
  const both = round(newGame(custom, 'g'), say('asha', 'dev', []), say('dev', 'bela', []));
  assert.equal(both.notices.length, 1);
  // The other way about is the same two people.
  const back = round(round(newGame(custom, 'g'), say('dev', 'bela', [])), say('bela', 'dev', []));
  assert.deepEqual(pairs(back), ['dev>bela']);
});

test('at most one message per suspect per round', () => {
  const state = applyMessageRound(c, fresh(), 'bela', [
    say('bela', 'asha', ['b-voices']), say('bela', 'chet', ['b-voices']),
  ]);
  assert.deepEqual(Object.keys(state.suspects.asha!.known), ['b-voices', 'msg:bela']);
  assert.deepEqual(state.suspects.chet!.known, {});
});

test('a story unlocked by a message is put down to the interrogation before it', () => {
  // Dev's d-visit is gated on msg:asha; use a change_story gated on a message instead.
  const custom = fixtureCase();
  const terrace = custom.claims.find((x) => x.id === 'd-roof')!;
  terrace.unlock = [['msg:asha']];
  let state = turn(custom, newGame(custom, 'g'), 'dev', [], ['d-store']);
  state = applyMessageRound(custom, endInterrogation(state).state, 'chet', [say('asha', 'dev', [])]);
  state = turn(custom, state, 'dev', [], ['d-roof']);
  assert.equal(texts(state).at(-1), "Dev's story changed after you spoke to Chet.");
});

test('a message never breaks a claim; only showing does', () => {
  let state = turn(c, fresh(), 'asha', [], ['a-bed']);
  state = applyMessageRound(c, endInterrogation(state).state, 'asha', [say('bela', 'asha', ['C-log'])]);
  assert.deepEqual(state.broken, []);
});

test('endInterrogation reports a round only after a question, and only once', () => {
  const asked = turn(c, fresh(), 'bela', []);
  const closed = endInterrogation(asked);
  assert.equal(closed.interviewed, 'bela');
  assert.throws(() => endInterrogation(closed.state), /not interrogating/);
  const unasked = beginQuestion(c, fresh(), 'bela', []).state;
  assert.equal(endInterrogation(unasked).interviewed, null);
});

test('a second suspect cannot be questioned until the first is finished', () => {
  const state = turn(c, fresh(), 'bela', []);
  assert.throws(() => beginQuestion(c, state, 'asha', []), /End the current/);
});

test('a wrong verdict costs 10 questions and does not say which half was wrong', () => {
  const culprit = accuse(c, fresh(), 'chet', 'm-forgery');
  const motive = accuse(c, fresh(), 'asha', 'm-will');
  assert.equal(culprit.questionsLeft, 30);
  assert.equal(culprit.accusationsLeft, 1);
  assert.equal(culprit.status, 'playing');
  assert.deepEqual(texts(culprit), texts(motive));
});

test('two wrong accusations fail the case, never going below 0 questions', () => {
  let state = accuse(c, { ...fresh(), questionsLeft: 4 }, 'chet', 'm-dues');
  assert.equal(state.questionsLeft, 0);
  state = accuse(c, state, 'dev', 'm-dues');
  assert.equal(state.status, 'failed');
  assert.throws(() => accuse(c, state, 'asha', 'm-forgery'), /closed/);
  assert.throws(() => examine(c, state, 'desk'), /closed/);
});

test('the right culprit and motive solve it, even with no questions left', () => {
  assert.equal(accuse(c, { ...fresh(), questionsLeft: 0 }, 'asha', 'm-forgery').status, 'solved');
  assert.throws(() => accuse(c, fresh(), 'asha', 'nonsense'), /no such motive/);
  assert.throws(() => accuse(c, fresh(), 'sunita', 'm-forgery'), /no such suspect/);
});

test('state transitions do not mutate their input', () => {
  const state = fresh();
  const copy = structuredClone(state);
  examine(c, state, 'desk');
  turn(c, state, 'bela', [], ['b-voices']);
  accuse(c, state, 'chet', 'm-dues');
  assert.deepEqual(state, copy);
});

test('no more than three things can be shown with one question', () => {
  const state = searchAll(c, fresh(), 'office', 'wash');
  const four = ['C-note', 'C-scarf', 'C-lamp', 'C-log'];
  assert.throws(() => beginQuestion(c, state, 'asha', four), { code: 'invalid', message: /at most 3 things with one question/ });
  state.notebook.claimIds.push('a-bed');
  assert.throws(() => beginQuestion(c, state, 'asha', [...four.slice(0, 3), 'a-bed']), /at most 3/, 'statements count too');
  assert.ok(beginQuestion(c, state, 'asha', four.slice(0, 3)));
});

test('a gate needing more than three things is met over several questions', () => {
  const custom = fixtureCase();
  custom.claims.find((x) => x.id === 'a-confess')!.unlock = [['C-scarf', 'C-photo', 'C-note', 'C-log']];
  const state = searchAll(custom, newGame(custom, 'g'), 'office', 'wash');
  state.notebook.clueIds.push('C-photo');
  const options = (from: GameState, shown: string[]) => beginQuestion(custom, from, 'asha', shown).options.flatMap((o) => o.claimIds);
  const first = turn(custom, state, 'asha', ['C-scarf', 'C-photo', 'C-note']);
  assert.ok(!options(state, ['C-log']).includes('a-confess'), 'the fourth alone is not enough');
  assert.deepEqual(options(first, ['C-log']), ['a-confess'], 'the three shown earlier still count');
});

test('a clue the player already has is not handed over again', () => {
  const roof = turn(c, searchAll(c, fresh(), 'roof'), 'dev', ['C-cans'], ['d-roof']);
  const told = turn(c, roof, 'dev', ['d-roof'], ['d-photo']);
  assert.deepEqual(told.suspects.dev!.history.at(-1)!.revealedIds, ['C-photo']);
  const had = structuredClone(roof);
  had.notebook.clueIds.push('C-photo');
  const again = turn(c, had, 'dev', ['d-roof'], ['d-photo']);
  assert.deepEqual(again.suspects.dev!.history.at(-1)!.revealedIds, []);
  assert.deepEqual(again.notebook.clueIds.filter((id) => id === 'C-photo'), ['C-photo']);
  assert.ok(again.suspects.dev!.known['C-photo'], 'they still know they gave it');
});

test('a change brought on by the round after their own interview does not name them', () => {
  // Bela's new story rests on something told in the round that followed their own questioning.
  const custom = fixtureCase();
  custom.claims.find((x) => x.id === 'b-scarf')!.unlock = [['msg:chet']];
  const change = (interviewed: string) => {
    let state = turn(custom, newGame(custom, 'g'), 'bela', [], ['b-asleep']);
    state.suspects.bela!.known['msg:chet'] = { via: 'message', afterSpeakingTo: interviewed };
    state = turn(custom, state, 'bela', [], ['b-scarf']);
    return texts(state).at(-1);
  };
  assert.equal(change('bela'), "Bela's story changed after the household talked.");
  assert.equal(change('chet'), "Bela's story changed after you spoke to Chet.");
});

test('a notice names only what was shown that does not fit, and never a suspect\'s words to themselves', () => {
  const custom = fixtureCase();
  const claim = (id: string) => custom.claims.find((x) => x.id === id)!;
  claim('a-visit').unlock = [['a-dev-row']];
  claim('a-bed').brokenBy = ['C-log', 'b-voices'];
  let state = searchAll(custom, newGame(custom, 'g'), 'office', 'wash');
  state = turn(custom, state, 'bela', [], ['b-voices']);
  state = turn(custom, state, 'asha', [], ['a-bed']);
  state = turn(custom, state, 'asha', [], ['a-dev-row']);

  const lamp = beginQuestion(custom, state, 'asha', ['C-lamp', 'b-voices']).state;
  assert.equal(texts(lamp).at(-1), `What Bela said does not fit what Asha told you earlier: "${claim('a-bed').text}"`);
  state = turn(custom, state, 'asha', ['a-dev-row'], ['a-visit']);
  assert.equal(texts(state).at(-1), "Asha's story changed when you quoted an earlier statement back.");
});

test('two statements by one speaker are named once when neither fits', () => {
  const custom = fixtureCase();
  custom.claims.find((x) => x.id === 'a-bed')!.brokenBy = ['b-voices', 'b-scarf'];
  let state = searchAll(custom, newGame(custom, 'g'), 'office', 'wash');
  state = turn(custom, state, 'asha', [], ['a-bed']);
  state.notebook.claimIds.push('b-voices', 'b-scarf');
  const caught = beginQuestion(custom, state, 'asha', ['b-voices', 'b-scarf']).state;
  assert.match(texts(caught).at(-1)!, /^What Bela said does not fit what Asha told you earlier: /);
});

/** Everything looked at, with the roof photo got out of Dev, so that the confession is one question off. */
function readyToConfess(): GameState {
  let state = searchAll(c, fresh(), 'office', 'wash', 'roof');
  state = turn(c, state, 'dev', ['C-cans'], ['d-roof']);
  return turn(c, state, 'dev', ['d-roof'], ['d-photo']);
}
const PRESS = ['C-scarf', 'C-photo', 'C-note'];

test('a confession solves the case, is charged, and raises only its own notice', () => {
  // The old story has been told, so a story notice would otherwise be due.
  const told = turn(c, readyToConfess(), 'asha', [], ['a-bed']);
  const state = turn(c, told, 'asha', PRESS, ['a-confess']);
  assert.equal(state.status, 'solved');
  assert.equal(state.active, null);
  assert.equal(state.questionsLeft, told.questionsLeft - 1);
  assert.equal(state.suspects.asha!.history.length, told.suspects.asha!.history.length + 1);
  assert.deepEqual(state.notices.slice(told.notices.length).map((n) => [n.kind, n.text]), [['confession', 'Asha has confessed.']]);
  assert.throws(() => beginQuestion(c, state, 'asha', []), { code: 'over', message: 'This case is closed.' });
  assert.throws(() => accuse(c, state, 'asha', 'm-forgery'), { code: 'over' });
  assert.throws(() => examine(c, state, 'shelf'), { code: 'over' });
  assert.throws(() => endInterrogation(state), { code: 'over' });
  assert.deepEqual(checkState(c, JSON.parse(JSON.stringify(state))), state, 'and it saves and loads');
});

test('a confession ends the case even if the old story was never heard', () => {
  const state = turn(c, readyToConfess(), 'asha', PRESS, ['a-confess']);
  assert.equal(state.status, 'solved');
  assert.deepEqual(state.notices.map((n) => n.kind), ['confession']);
});

test('what was shown with the question that forced it is still marked as not fitting', () => {
  const custom = fixtureCase();
  custom.claims.find((x) => x.id === 'a-bed')!.brokenBy = ['C-note'];
  const told = turn(custom, readyToConfess(), 'asha', [], ['a-bed']);
  const state = turn(custom, told, 'asha', PRESS, ['a-confess']);
  assert.deepEqual(state.notices.slice(told.notices.length).map((n) => n.kind), ['broken', 'confession']);
});

test('a partial admission does not end the game', () => {
  const told = turn(c, readyToConfess(), 'asha', [], ['a-bed']);
  const state = turn(c, told, 'asha', ['C-log'], ['a-visit']);
  assert.equal(state.status, 'playing');
  assert.equal(state.active!.suspectId, 'asha');
  assert.equal(state.notices.at(-1)!.kind, 'story');
});
