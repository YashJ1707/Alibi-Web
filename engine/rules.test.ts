import assert from 'node:assert/strict';
import { buildReplyInput } from '../agents/prompts.ts';
import { toPlayerView } from './view.ts';
import { test } from 'node:test';
import { offered, searchAll, turn } from '../testing/support.ts';
import { fixtureCase } from '../testing/fixture.ts';
import { newGame } from './game.ts';
import { legalMoves, messageOptions, validateMessage, validateReply } from './rules.ts';
import type { GameState, MoveOption } from './types.ts';

const c = fixtureCase();
const fresh = () => newGame(c, 'g');
const searched = () => searchAll(c, fresh(), 'office', 'wash', 'roof', 'gate');

test('ungated claims are offered as protect, accuse and share, with withhold', () => {
  assert.deepEqual(offered(c, fresh(), 'bela'), {
    share: ['b-voices'],
    accuse: ['b-door'],
    protect: ['b-asleep', 'b-dev-good'],
    withhold: [],
  });
});

test('change_story needs the old story told or already broken', () => {
  assert.equal(offered(c, fresh(), 'dev').change_story, undefined);
  const told = turn(c, searched(), 'dev', [], ['d-store']);
  assert.deepEqual(offered(c, told, 'dev', ['C-cans']), { change_story: ['d-roof'] });
  // Shown the breaker first: the old lie is gone and the new story is still reachable.
  assert.deepEqual(offered(c, searched(), 'dev', ['C-cans']), { change_story: ['d-roof'] });
});

test('change_story waits for the old story only when nothing shown forces it', () => {
  // C-scarf + c-scarf-worn opens b-scarf, but Bela never said Asha was asleep.
  const state = turn(c, searched(), 'chet', ['C-scarf'], ['c-scarf-worn']);
  assert.equal(offered(c, turn(c, state, 'bela', ['C-scarf']), 'bela').change_story, undefined);
  assert.deepEqual(offered(c, state, 'bela', ['C-scarf', 'c-scarf-worn']), { change_story: ['b-scarf'] });
  const later = turn(c, state, 'bela', ['C-scarf', 'c-scarf-worn']);
  assert.equal(offered(c, later, 'bela').change_story, undefined, 'not forced on a turn that shows nothing');
});

test('showing C-photo gets Bela\'s shawl story even before she has said Asha was asleep', () => {
  const state = turn(c, turn(c, searched(), 'dev', ['C-cans'], ['d-roof']), 'dev', ['d-roof'], ['d-photo']);
  assert.deepEqual(offered(c, state, 'bela', ['C-photo']), { change_story: ['b-scarf'] });
  const after = turn(c, state, 'bela', ['C-photo'], ['b-scarf']);
  assert.ok(after.retired.includes('b-asleep'));
  assert.ok(!Object.values(offered(c, after, 'bela')).flat().includes('b-asleep'));
});

test('a lie whose breaker the suspect already knows is never told', () => {
  const state = turn(c, searched(), 'asha', ['C-log'], ['a-visit']);
  const warned = { ...state, retired: [], notebook: { ...state.notebook, claimIds: [] } };
  const ids = Object.values(offered(c, warned, 'asha')).flat();
  assert.ok(ids.includes('a-dev-row'));
  assert.ok(!ids.includes('a-bed'));
});

test('a story already changed to is repeated as share', () => {
  const state = turn(c, searched(), 'dev', ['C-cans'], ['d-roof']);
  const options = offered(c, state, 'dev');
  assert.equal(options.change_story, undefined);
  assert.ok(options.share!.includes('d-roof'));
});

test('broken and retired claims are never offered again', () => {
  const told = turn(c, searched(), 'asha', [], ['a-bed']);
  const broken = turn(c, told, 'asha', ['C-log'], ['a-visit']);
  assert.ok(broken.broken.includes('a-bed'));
  assert.ok(broken.retired.includes('a-bed'));
  assert.ok(!Object.values(offered(c, broken, 'asha')).flat().includes('a-bed'));
  const retiredOnly = { ...broken, broken: [] };
  assert.ok(!Object.values(offered(c, retiredOnly, 'asha')).flat().includes('a-bed'));
  const brokenOnly = { ...broken, retired: [] };
  assert.ok(!Object.values(offered(c, brokenOnly, 'asha')).flat().includes('a-bed'));
});

test('pressure: showing what bears on a locked claim removes withhold and everything else', () => {
  assert.deepEqual(offered(c, searched(), 'asha', ['C-scarf']), { share: ['a-other-scarf'] });
  assert.deepEqual(offered(c, searched(), 'chet', ['C-scarf']), { share: ['c-wife-yellow'], accuse: ['c-scarf-worn'] });
});

test('pressure: showing the same thing again still works, until the claim is said', () => {
  const ignored = turn(c, searched(), 'asha', ['C-scarf']);
  assert.deepEqual(offered(c, ignored, 'asha', ['C-scarf']), { share: ['a-other-scarf'] });
  assert.ok('withhold' in offered(c, ignored, 'asha'), 'no pressure without showing');
  const said = turn(c, searched(), 'asha', ['C-scarf'], ['a-other-scarf']);
  assert.ok('withhold' in offered(c, said, 'asha', ['C-scarf']));
});

test('pressure: irrelevant evidence changes nothing', () => {
  assert.ok('withhold' in offered(c, searched(), 'bela', ['C-scarf']));
});

test('pressure: showing a suspect their own admission unlocks the next one', () => {
  const state = turn(c, searched(), 'dev', ['C-cans'], ['d-roof']);
  assert.deepEqual(offered(c, state, 'dev', ['d-roof']), { share: ['d-photo'] });
});

test('every invalid interrogation reply is rejected', () => {
  const options: MoveOption[] = [
    { move: 'share', claimIds: ['a', 'b', 'c'] },
    { move: 'withhold', claimIds: [] },
  ];
  const ok = { line: 'Yes.', move: 'share', claimIds: ['a', 'b'] };
  assert.ok(validateReply(options, ok).ok);
  assert.ok(validateReply(options, { line: 'No.', move: 'withhold', claimIds: [] }).ok);
  const bad: unknown[] = [
    null, 'text', [], { line: 'x', move: 'share' }, { ...ok, extra: 1 },
    { ...ok, line: '  ' }, { ...ok, line: 5 }, { ...ok, line: 'x'.repeat(601) },
    { ...ok, move: 'accuse' }, { ...ok, move: 'confess' },
    { ...ok, claimIds: [] }, { ...ok, claimIds: ['a', 'b', 'c'] }, { ...ok, claimIds: ['z'] },
    { ...ok, claimIds: ['a', 'a'] }, { ...ok, claimIds: 'a' },
    { line: 'No.', move: 'withhold', claimIds: ['a'] },
  ];
  for (const raw of bad) assert.equal(validateReply(options, raw).ok, false, JSON.stringify(raw));
  assert.equal(validateReply([{ move: 'share', claimIds: ['a'] }], { line: 'No.', move: 'withhold', claimIds: [] }).ok, false);
});

const messages = (state: GameState, from: string) => messageOptions(c, state, from);
const allowed = (state: GameState, from: string, to: string) =>
  Object.fromEntries(messages(state, from).find((o) => o.to === to)!.moves.map((m) => [m.move, m.claimIds]));
const check = (state: GameState, from: string, raw: object) =>
  validateMessage(c, messages(state, from), { line: 'psst', move: 'share', claimIds: [], to: 'asha', ...raw });

test('messages go only to canMessage', () => {
  assert.deepEqual(messages(fresh(), 'dev').map((o) => o.to), ['bela']);
  assert.equal(check(fresh(), 'dev', { move: 'protect' }).ok, false);
  assert.ok(check(fresh(), 'dev', { move: 'protect', to: 'bela' }).ok);
});

test('message rules per move', () => {
  const state = searched();
  // share
  assert.deepEqual(allowed(state, 'bela', 'asha').share, ['b-voices', 'b-door', 'b-asleep', 'b-dev-good']);
  assert.ok(check(state, 'bela', { claimIds: ['b-voices'] }).ok);
  assert.equal(check(state, 'bela', { claimIds: [] }).ok, false);
  assert.equal(check(state, 'bela', { claimIds: ['b-scarf'] }).ok, false);
  // protect needs no claim
  assert.ok(check(state, 'bela', { move: 'protect' }).ok);
  // accuse needs a claim accusing someone other than the recipient
  assert.ok(check(state, 'bela', { move: 'accuse', claimIds: ['b-door'] }).ok);
  assert.equal(check(state, 'bela', { move: 'accuse', claimIds: ['b-voices'] }).ok, false);
  assert.equal(check(state, 'bela', { move: 'accuse', claimIds: ['b-door'], to: 'chet' }).ok, false);
  // change_story needs exactly one new story of the sender's own
  assert.equal(allowed(state, 'bela', 'asha').change_story, undefined);
  const told = turn(c, turn(c, state, 'dev', [], ['d-store']), 'dev', ['C-cans']);
  assert.ok(check(told, 'dev', { move: 'change_story', claimIds: ['d-roof'], to: 'bela' }).ok);
  assert.equal(check(told, 'dev', { move: 'change_story', claimIds: [], to: 'bela' }).ok, false);
  assert.equal(check(told, 'dev', { move: 'change_story', claimIds: ['C-cans'], to: 'bela' }).ok, false);
  // withhold is no message
  const none = validateMessage(c, messages(state, 'bela'), { line: '', move: 'withhold', claimIds: [], to: '' });
  assert.deepEqual(none, { ok: true, value: null });
  assert.equal(check(state, 'bela', { move: 'withhold', claimIds: ['b-voices'] }).ok, false);
});

test('a confession is in no message option, and its speaker sends nothing after it', () => {
  let state = turn(c, searched(), 'dev', ['C-cans'], ['d-roof']);
  state = turn(c, state, 'dev', ['d-roof'], ['d-photo']);
  const carried = (s: GameState) => JSON.stringify(c.suspects.map((x) => messageOptions(c, s, x.id)));
  const unlocked = turn(c, state, 'asha', ['C-scarf', 'C-photo', 'C-note']);
  assert.ok(offered(c, unlocked, 'asha').change_story!.includes('a-confess'));
  assert.ok(messages(unlocked, 'asha').length > 0);
  assert.ok(!carried(unlocked).includes('a-confess'), 'unlocked');
  const confessed = turn(c, unlocked, 'asha', [], ['a-confess']);
  assert.ok(!carried(confessed).includes('a-confess'), 'said');
  assert.deepEqual(messages(confessed, 'asha'), []);
  // Even if another suspect somehow knew it, it could not be passed on.
  const planted = structuredClone(confessed);
  planted.suspects.bela!.known['a-confess'] = { via: 'shown' };
  assert.ok(!carried(planted).includes('a-confess'), 'known');
});

test('evidence that forces a new story leaves no way back to the lies it replaces', () => {
  const state = turn(c, turn(c, searched(), 'dev', ['C-cans'], ['d-roof']), 'dev', ['d-roof'], ['d-photo']);
  assert.deepEqual(offered(c, state, 'asha', ['C-note', 'C-scarf', 'C-photo']), { change_story: ['a-confess'] });
  assert.deepEqual(offered(c, state, 'asha', ['C-scarf']), { share: ['a-other-scarf'] });
});

test('confessing retires every earlier lie', () => {
  let state = turn(c, searched(), 'asha', ['C-scarf'], ['a-other-scarf']);
  state = turn(c, turn(c, state, 'dev', ['C-cans'], ['d-roof']), 'dev', ['d-roof'], ['d-photo']);
  state = turn(c, state, 'asha', ['C-scarf', 'C-photo', 'C-note'], ['a-confess']);
  for (const id of ['a-bed', 'a-visit', 'a-other-scarf']) assert.ok(state.retired.includes(id), id);
});

test('a suspect can pass on shown evidence, but not what the recipient knows', () => {
  let state = turn(c, searched(), 'bela', ['C-scarf']);
  assert.ok(allowed(state, 'bela', 'asha').share!.includes('C-scarf'));
  state = turn(c, state, 'asha', ['C-scarf'], ['a-other-scarf']);
  assert.ok(!allowed(state, 'bela', 'asha').share!.includes('C-scarf'));
});

test('small talk never has to carry a claim: withhold is legal unless evidence is shown now', () => {
  const state = turn(c, searched(), 'asha', ['C-scarf'], ['a-other-scarf']);
  for (const who of ['asha', 'bela', 'chet', 'dev']) {
    assert.ok('withhold' in offered(c, searched(), who), who);
    assert.ok('withhold' in offered(c, state, who), who);
  }
});

test('a true statement that a later one supersedes is not marked as taken back', () => {
  const custom = fixtureCase();
  custom.claims.find((x) => x.id === 'a-confess')!.replaces!.push('a-dev-row');
  let state = turn(custom, searchAll(custom, newGame(custom, 'g'), 'office', 'wash', 'roof'), 'asha', [], ['a-bed']);
  state = turn(custom, state, 'asha', [], ['a-dev-row']);
  state = turn(custom, turn(custom, state, 'dev', ['C-cans'], ['d-roof']), 'dev', ['d-roof'], ['d-photo']);
  state = turn(custom, state, 'asha', ['C-scarf', 'C-photo', 'C-note'], ['a-confess']);

  const marked = Object.fromEntries(toPlayerView(custom, state).notebook.claims.map((x) => [x.id, x.retired]));
  assert.equal(marked['a-bed'], true);
  assert.equal(marked['a-dev-row'], false);
  assert.ok(!Object.values(offered(custom, state, 'asha')).flat().includes('a-dev-row'), 'superseded, so not offered again');
  const input = buildReplyInput(custom, state, 'asha', { question: 'q', shownIds: [], options: legalMoves(custom, state, 'asha') });
  assert.ok((input.yourStoryNow as string[]).includes(custom.claims.find((x) => x.id === 'a-dev-row')!.text));
  assert.ok(!(input.noLongerTrue as string[]).includes(custom.claims.find((x) => x.id === 'a-dev-row')!.text));
});

test('evidence that calls for the confession leaves no other statement on offer beside it', () => {
  const custom = fixtureCase();
  // Something else the same evidence would open.
  custom.claims.find((x) => x.id === 'a-dev-row')!.unlock = [['C-note']];
  let state = searchAll(custom, newGame(custom, 'g'), 'office', 'wash', 'roof');
  state = turn(custom, turn(custom, state, 'dev', ['C-cans'], ['d-roof']), 'dev', ['d-roof'], ['d-photo']);
  state = turn(custom, state, 'asha', ['C-scarf', 'C-photo']);
  assert.deepEqual(offered(custom, state, 'asha', ['C-note']), { change_story: ['a-confess'] });
});

test('a claim is marked only once its speaker takes it back or is shown what breaks it', () => {
  const c = fixtureCase();
  const marks = (state: GameState) => {
    const x = toPlayerView(c, state).notebook.claims.find((y) => y.id === 'a-bed')!;
    return [x.brokenShown, x.retired];
  };
  let state = turn(c, searchAll(c, newGame(c, 'g'), 'office'), 'asha', [], ['a-bed']);
  // The printer log is in the notebook, which is for the player to put to Asha, not the game.
  assert.deepEqual(marks(state), [false, false]);
  state = turn(c, state, 'asha', ['C-log']);
  assert.deepEqual(marks(state), [true, false]);
});
