import assert from 'node:assert/strict';
import { test } from 'node:test';
import { haldi, offered, searchAll, turn } from '../testing/support.ts';
import { newGame } from './game.ts';
import { messageOptions, validateMessage, validateReply } from './rules.ts';
import type { GameState, MoveOption } from './types.ts';

const c = haldi();
const fresh = () => newGame(c, 'g');
const searched = () => searchAll(c, fresh(), 'study', 'laundry', 'terrace', 'back-door');

test('ungated claims are offered as protect, accuse and share, with withhold', () => {
  assert.deepEqual(offered(c, fresh(), 'kusum'), {
    share: ['K-argument'],
    accuse: ['K-backdoor'],
    protect: ['K-meera-asleep', 'K-rohit-good'],
    withhold: [],
  });
});

test('change_story needs the old story told or already broken', () => {
  assert.equal(offered(c, fresh(), 'rohit').change_story, undefined);
  const told = turn(c, searched(), 'rohit', [], ['R-storeroom']);
  assert.deepEqual(offered(c, told, 'rohit', ['E8']), { change_story: ['R-terrace'] });
  // Shown the breaker first: the old lie is gone and the new story is still reachable.
  assert.deepEqual(offered(c, searched(), 'rohit', ['E8']), { change_story: ['R-terrace'] });
});

test('change_story waits for the old story only when nothing shown forces it', () => {
  // E3 + A-greenhaldi opens K-shawl, but Kusum never said Meera was asleep.
  const state = turn(c, searched(), 'anand', ['E3'], ['A-greenhaldi']);
  assert.equal(offered(c, turn(c, state, 'kusum', ['E3']), 'kusum').change_story, undefined);
  assert.deepEqual(offered(c, state, 'kusum', ['E3', 'A-greenhaldi']), { change_story: ['K-shawl'] });
  const later = turn(c, state, 'kusum', ['E3', 'A-greenhaldi']);
  assert.equal(offered(c, later, 'kusum').change_story, undefined, 'not forced on a turn that shows nothing');
});

test('showing E4 gets Kusum\'s shawl story even before she has said Meera was asleep', () => {
  const state = turn(c, turn(c, searched(), 'rohit', ['E8'], ['R-terrace']), 'rohit', ['R-terrace'], ['R-photo']);
  assert.deepEqual(offered(c, state, 'kusum', ['E4']), { change_story: ['K-shawl'] });
  const after = turn(c, state, 'kusum', ['E4'], ['K-shawl']);
  assert.ok(after.retired.includes('K-meera-asleep'));
  assert.ok(!Object.values(offered(c, after, 'kusum')).flat().includes('K-meera-asleep'));
});

test('a lie whose breaker the suspect already knows is never told', () => {
  const state = turn(c, searched(), 'meera', ['E5'], ['M-visit']);
  const warned = { ...state, retired: [], notebook: { ...state.notebook, claimIds: [] } };
  const ids = Object.values(offered(c, warned, 'meera')).flat();
  assert.ok(ids.includes('M-rohit-fight'));
  assert.ok(!ids.includes('M-bed'));
});

test('a story already changed to is repeated as share', () => {
  const state = turn(c, searched(), 'rohit', ['E8'], ['R-terrace']);
  const options = offered(c, state, 'rohit');
  assert.equal(options.change_story, undefined);
  assert.ok(options.share!.includes('R-terrace'));
});

test('broken and retired claims are never offered again', () => {
  const told = turn(c, searched(), 'meera', [], ['M-bed']);
  const broken = turn(c, told, 'meera', ['E5'], ['M-visit']);
  assert.ok(broken.broken.includes('M-bed'));
  assert.ok(broken.retired.includes('M-bed'));
  assert.ok(!Object.values(offered(c, broken, 'meera')).flat().includes('M-bed'));
  const retiredOnly = { ...broken, broken: [] };
  assert.ok(!Object.values(offered(c, retiredOnly, 'meera')).flat().includes('M-bed'));
  const brokenOnly = { ...broken, retired: [] };
  assert.ok(!Object.values(offered(c, brokenOnly, 'meera')).flat().includes('M-bed'));
});

test('pressure: showing what bears on a locked claim removes withhold and everything else', () => {
  assert.deepEqual(offered(c, searched(), 'meera', ['E3']), { share: ['M-sunita-green'] });
  assert.deepEqual(offered(c, searched(), 'anand', ['E3']), { share: ['A-sunita-yellow'], accuse: ['A-greenhaldi'] });
});

test('pressure: showing the same thing again still works, until the claim is said', () => {
  const ignored = turn(c, searched(), 'meera', ['E3']);
  assert.deepEqual(offered(c, ignored, 'meera', ['E3']), { share: ['M-sunita-green'] });
  assert.ok('withhold' in offered(c, ignored, 'meera'), 'no pressure without showing');
  const said = turn(c, searched(), 'meera', ['E3'], ['M-sunita-green']);
  assert.ok('withhold' in offered(c, said, 'meera', ['E3']));
});

test('pressure: irrelevant evidence changes nothing', () => {
  assert.ok('withhold' in offered(c, searched(), 'kusum', ['E3']));
});

test('pressure: showing a suspect their own admission unlocks the next one', () => {
  const state = turn(c, searched(), 'rohit', ['E8'], ['R-terrace']);
  assert.deepEqual(offered(c, state, 'rohit', ['R-terrace']), { share: ['R-photo'] });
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
  validateMessage(c, messages(state, from), { line: 'psst', move: 'share', claimIds: [], to: 'meera', ...raw });

test('messages go only to canMessage', () => {
  assert.deepEqual(messages(fresh(), 'rohit').map((o) => o.to), ['kusum']);
  assert.equal(check(fresh(), 'rohit', { move: 'protect' }).ok, false);
  assert.ok(check(fresh(), 'rohit', { move: 'protect', to: 'kusum' }).ok);
});

test('message rules per move', () => {
  const state = searched();
  // share
  assert.deepEqual(allowed(state, 'kusum', 'meera').share, ['K-argument', 'K-backdoor', 'K-meera-asleep', 'K-rohit-good']);
  assert.ok(check(state, 'kusum', { claimIds: ['K-argument'] }).ok);
  assert.equal(check(state, 'kusum', { claimIds: [] }).ok, false);
  assert.equal(check(state, 'kusum', { claimIds: ['K-shawl'] }).ok, false);
  // protect needs no claim
  assert.ok(check(state, 'kusum', { move: 'protect' }).ok);
  // accuse needs a claim accusing someone other than the recipient
  assert.ok(check(state, 'kusum', { move: 'accuse', claimIds: ['K-backdoor'] }).ok);
  assert.equal(check(state, 'kusum', { move: 'accuse', claimIds: ['K-argument'] }).ok, false);
  assert.equal(check(state, 'kusum', { move: 'accuse', claimIds: ['K-backdoor'], to: 'anand' }).ok, false);
  // change_story needs exactly one new story of the sender's own
  assert.equal(allowed(state, 'kusum', 'meera').change_story, undefined);
  const told = turn(c, turn(c, state, 'rohit', [], ['R-storeroom']), 'rohit', ['E8']);
  assert.ok(check(told, 'rohit', { move: 'change_story', claimIds: ['R-terrace'], to: 'kusum' }).ok);
  assert.equal(check(told, 'rohit', { move: 'change_story', claimIds: [], to: 'kusum' }).ok, false);
  assert.equal(check(told, 'rohit', { move: 'change_story', claimIds: ['E8'], to: 'kusum' }).ok, false);
  // withhold is no message
  const none = validateMessage(c, messages(state, 'kusum'), { line: '', move: 'withhold', claimIds: [], to: '' });
  assert.deepEqual(none, { ok: true, value: null });
  assert.equal(check(state, 'kusum', { move: 'withhold', claimIds: ['K-argument'] }).ok, false);
});

test('a confession is in no message option, and its speaker sends nothing after it', () => {
  let state = turn(c, searched(), 'rohit', ['E8'], ['R-terrace']);
  state = turn(c, state, 'rohit', ['R-terrace'], ['R-photo']);
  const carried = (s: GameState) => JSON.stringify(c.suspects.map((x) => messageOptions(c, s, x.id)));
  const unlocked = turn(c, state, 'meera', ['E3', 'E4', 'E2']);
  assert.ok(offered(c, unlocked, 'meera').change_story!.includes('M-confess'));
  assert.ok(messages(unlocked, 'meera').length > 0);
  assert.ok(!carried(unlocked).includes('M-confess'), 'unlocked');
  const confessed = turn(c, unlocked, 'meera', [], ['M-confess']);
  assert.ok(!carried(confessed).includes('M-confess'), 'said');
  assert.deepEqual(messages(confessed, 'meera'), []);
  // Even if another suspect somehow knew it, it could not be passed on.
  const planted = structuredClone(confessed);
  planted.suspects.kusum!.known['M-confess'] = { via: 'shown' };
  assert.ok(!carried(planted).includes('M-confess'), 'known');
});

test('evidence that forces a new story leaves no way back to the lies it replaces', () => {
  const state = turn(c, turn(c, searched(), 'rohit', ['E8'], ['R-terrace']), 'rohit', ['R-terrace'], ['R-photo']);
  assert.deepEqual(offered(c, state, 'meera', ['E2', 'E3', 'E4']), { change_story: ['M-confess'] });
  assert.deepEqual(offered(c, state, 'meera', ['E3']), { share: ['M-sunita-green'] });
});

test('confessing retires every earlier lie', () => {
  let state = turn(c, searched(), 'meera', ['E3'], ['M-sunita-green']);
  state = turn(c, turn(c, state, 'rohit', ['E8'], ['R-terrace']), 'rohit', ['R-terrace'], ['R-photo']);
  state = turn(c, state, 'meera', ['E3', 'E4', 'E2'], ['M-confess']);
  for (const id of ['M-bed', 'M-visit', 'M-sunita-green']) assert.ok(state.retired.includes(id), id);
});

test('a suspect can pass on shown evidence, but not what the recipient knows', () => {
  let state = turn(c, searched(), 'kusum', ['E3']);
  assert.ok(allowed(state, 'kusum', 'meera').share!.includes('E3'));
  state = turn(c, state, 'meera', ['E3'], ['M-sunita-green']);
  assert.ok(!allowed(state, 'kusum', 'meera').share!.includes('E3'));
});

test('small talk never has to carry a claim: withhold is legal unless evidence is shown now', () => {
  const state = turn(c, searched(), 'meera', ['E3'], ['M-sunita-green']);
  for (const who of ['meera', 'kusum', 'anand', 'rohit']) {
    assert.ok('withhold' in offered(c, searched(), who), who);
    assert.ok('withhold' in offered(c, state, who), who);
  }
});
