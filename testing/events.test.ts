// Events, orders, planted words and pushes, on the lantern case.
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Readable, Writable } from 'node:stream';
import type { AddressInfo } from 'node:net';
import { test } from 'node:test';
import { FakeLlmClient } from '../agents/fake.ts';
import type { FakeScript } from '../agents/fake.ts';
import { GameSession } from '../agents/game.ts';
import { secretProblem } from '../agents/lineCheck.ts';
import { referenceErrors } from '../engine/caseFile.ts';
import { buildMessageInput, buildReplyInput, buildSystemPrompt, messageSchema } from '../agents/prompts.ts';
import { replacement, suspectRef } from '../cli/orders.ts';
import { runTerminal } from '../cli/terminal.ts';
import { turn as cliTurn } from '../cli/turn.ts';
import { conditionHolds } from '../engine/events.ts';
import * as game from '../engine/game.ts';
import { listCases } from '../engine/loader.ts';
import { legalMoves, messageOptions, validateMessage } from '../engine/rules.ts';
import { checkState } from '../engine/save.ts';
import type { CaseEvent, CaseFile, Condition, GameState, GivenOrder, Message } from '../engine/types.ts';
import { validateCase } from '../engine/validate.ts';
import { toPlayerView } from '../engine/view.ts';
import { createApp } from '../server/app.ts';
import type { VoiceService } from '../voice/service.ts';
import { createApi } from '../web/src/api.ts';
import { EVENT_CASES, FIXTURE_CASES, FIXTURE_CAST, fixtureBlocks, lanternCase, rawLantern } from './fixture.ts';
import { offered, turn } from './support.ts';

const guard = (id: string): GivenOrder => ({ kind: 'guard', suspectIds: [id] });
const apart = (a: string, b: string): GivenOrder => ({ kind: 'apart', suspectIds: [a, b] });
const listen = (a: string, b: string): GivenOrder => ({ kind: 'listen', suspectIds: [a, b] });
const fired = (s: GameState) => s.fired?.map((f) => f.id) ?? [];
const fresh = (c: CaseFile = lanternCase()) => game.newGame(c, 'g');
const look = (c: CaseFile, s: GameState, ...props: string[]) => props.reduce((out, id) => game.examine(c, out, id).state, s);
const texts = (s: GameState, kind: string) => s.notices.filter((n) => n.kind === kind).map((n) => n.text);
const sent = (from: string, to: string, ...claimIds: string[]): Message & { from: string } =>
  ({ from, to, line: `words of ${from}`, move: 'share', claimIds });

/** Asks somebody one question and ends the interview, so that a round runs. */
function round(c: CaseFile, state: GameState, order?: GivenOrder, messages: (Message & { from: string })[] = [], who = 'asha') {
  const asked = state.active ? state : turn(c, state, who, []);
  const ended = game.endInterrogation(asked);
  return game.applyMessageRound(c, game.applyOrder(c, ended.state, order), ended.interviewed!, messages);
}

/** The lantern case with a change made to a copy of it. */
function changed(change: (c: CaseFile) => void): CaseFile {
  const c = structuredClone(lanternCase());
  change(c);
  return c;
}
const event = (c: CaseFile, id: string) => c.events!.find((e) => e.id === id)!;

// --- Conditions -----------------------------------------------------------

test('every field of a condition is read, and all given must hold', () => {
  const c = lanternCase();
  const state = fresh(c);
  state.round = 3;
  state.questionsLeft = c.limits.questions - 4;
  state.notebook.clueIds.push('C-note');
  state.suspects.dev!.known['C-wick'] = { via: 'shown' };
  state.suspects.dev!.messages.push({ round: 3, from: 'dev', to: 'asha', line: 'x', move: 'share', claimIds: [] });
  state.planted = [{ to: 'dev', about: 'asha' }];
  state.fired = [{ id: 'threat', round: 2 }];
  const holds = (x: Condition, order?: GivenOrder) => conditionHolds(c, { ...state, ...(order ? { order } : {}) }, x);
  const cases: [Condition, Condition, GivenOrder?][] = [
    [{ round: 3 }, { round: 4 }],
    [{ questions: 4 }, { questions: 5 }],
    [{ holds: ['C-note'] }, { holds: ['C-note', 'C-wick'] }],
    [{ lacks: ['C-wick'] }, { lacks: ['C-wick', 'C-note'] }],
    [{ knows: { suspect: 'dev', ids: ['C-wick'] } }, { knows: { suspect: 'asha', ids: ['C-wick'] } }],
    [{ messaged: { from: 'dev', to: 'asha' } }, { messaged: { from: 'asha', to: 'dev' } }],
    [{ planted: { to: 'dev', about: 'asha' } }, { planted: { to: 'asha', about: 'chitra' } }],
    [{ event: 'threat' }, { event: 'sweep' }],
    [{ notEvent: 'sweep' }, { notEvent: 'threat' }],
    [{ since: { event: 'threat', rounds: 1 } }, { since: { event: 'threat', rounds: 2 } }],
    [{ guarded: 'bala' }, { guarded: 'dev' }, guard('bala')],
    [{ apart: ['dev', 'bala'] }, { apart: ['dev', 'asha'] }, apart('bala', 'dev')],
  ];
  for (const [yes, no, order] of cases) {
    assert.equal(holds(yes, order), true, JSON.stringify(yes));
    assert.equal(holds(no, order), false, JSON.stringify(no));
  }
  assert.equal(holds({ round: 3, questions: 5 }), false);
  assert.equal(holds({ messaged: { from: 'dev', to: 'asha' } }, undefined), true);
  assert.equal(conditionHolds(c, { ...state, round: 4 }, { messaged: { from: 'dev', to: 'asha' } }), false, 'an older round');
  assert.equal(holds({ guarded: 'bala' }), false, 'no order');
});

// --- Events and their effects ----------------------------------------------

test('a look fires a warning at once, with its notice, its lead and what it unlocks', () => {
  const c = lanternCase();
  const before = fresh(c);
  assert.ok(!offered(c, before, 'dev').share!.includes('D-fear'));
  assert.ok(!toPlayerView(c, before).leads.some((l) => l.id === 'l-note'));
  const state = look(c, before, 'drawer');
  assert.deepEqual(fired(state), ['threat']);
  assert.deepEqual(state.fired, [{ id: 'threat', round: 1 }]);
  assert.deepEqual(texts(state, 'warning'), ['The note is meant for Bala.']);
  assert.ok(offered(c, state, 'dev').share!.includes('D-fear'), 'sayable');
  assert.ok(offered(c, state, 'dev').withhold, 'not pressed');
  assert.ok(toPlayerView(c, state).leads.some((l) => l.id === 'l-note'));
  assert.deepEqual(fired(look(c, state, 'drawer', 'boat')), ['threat'], 'it fires once');
});

test('a reveal brings a prop into sight and is carried by the view only once fired', () => {
  const c = lanternCase();
  const before = fresh(c);
  const props = (s: GameState) => toPlayerView(c, s).places[0]!.props.map((p) => p.id);
  assert.ok(!props(before).includes('shelf'));
  assert.equal(toPlayerView(c, before).reveal, undefined);
  assert.throws(() => game.examine(c, before, 'shelf'), /nothing like that/);
  assert.ok(!offered(c, before, 'bala').share!.includes('B-late'));
  const state = look(c, before, 'lamp', 'boat');
  assert.deepEqual(fired(state), ['ledger']);
  assert.deepEqual(toPlayerView(c, state).reveal, c.reveal);
  assert.ok(offered(c, state, 'bala').share!.includes('B-late'));
  assert.deepEqual(look(c, state, 'shelf').notebook.clueIds, ['C-wick', 'C-rope', 'C-ledger']);
});

test('a round event removes a prop, closes a claim, changes a card and rewords a place; a clue held stays', () => {
  const c = lanternCase();
  let state = look(c, fresh(c), 'bin');
  state = round(c, round(c, state));
  assert.ok(offered(c, state, 'chitra').share!.includes('C-evening'));
  state = round(c, state);
  assert.deepEqual(fired(state), ['sweep']);
  const view = toPlayerView(c, state);
  assert.equal(view.places[0]!.text, 'The room has been swept bare.');
  assert.ok(!view.places[0]!.props.some((p) => p.id === 'bin'));
  assert.ok(view.notebook.clues.some((x) => x.id === 'C-stub'));
  assert.ok(!offered(c, state, 'chitra').share!.includes('C-evening'));
  assert.deepEqual(view.suspects.find((s) => s.id === 'chitra'), {
    ...toPlayerView(c, fresh(c)).suspects.find((s) => s.id === 'chitra')!,
    role: 'Cook and part owner', intro: 'She owns a share of the lodge.', changed: true,
  });
  assert.deepEqual(texts(state, 'event'), ['Somebody has swept the lodge room.']);
});

test('a claim already said can still be repeated after it closes, and the last place text wins', () => {
  const c = lanternCase();
  let state = turn(c, fresh(c), 'chitra', [], ['C-evening']);
  state = round(c, round(c, round(c, state), undefined, [], 'chitra'), undefined, [], 'chitra');
  assert.ok(offered(c, state, 'chitra').share!.includes('C-evening'));
  state.fired!.push({ id: 'death', round: 3 });
  assert.equal(toPlayerView(c, state).places[0]!.text, 'The room is silent.');
});

test('the warning is always at least a round before the death', () => {
  const c = lanternCase();
  // Warned during the first interview: the round that ends it cannot kill.
  let state = round(c, look(c, fresh(c), 'drawer'));
  assert.equal(state.dead, undefined);
  state = round(c, state);
  assert.deepEqual(state.dead, ['bala']);
  assert.deepEqual(texts(state, 'death'), ['Bala is found dead in the shed.']);
  // Warned after that round, during the second interview: nobody dies until the third ends.
  let later = look(c, round(c, fresh(c)), 'drawer');
  later = round(c, later);
  assert.equal(later.dead, undefined);
  assert.deepEqual(round(c, later).dead, ['bala']);
});

test('a warning from the round just ending does not count', () => {
  const c = changed((x) => { event(x, 'threat').at = 'round'; event(x, 'threat').when = [{ round: 1 }]; });
  const state = round(c, fresh(c));
  assert.deepEqual(fired(state), ['threat']);
  assert.deepEqual(round(c, state).dead, ['bala']);
});

test('a guard prevents the death, for this time or through an event for good', () => {
  const c = lanternCase();
  let state = round(c, look(c, fresh(c), 'drawer'));
  state = round(c, state, guard('bala'));
  assert.deepEqual(fired(state), ['threat', 'watch']);
  assert.equal(round(c, round(c, state)).dead, undefined);
  // Guarding somebody else does nothing.
  const other = round(c, round(c, look(c, fresh(c), 'drawer')), guard('dev'));
  assert.deepEqual(other.dead, ['bala']);
  // Without the lasting event, the guard only holds while it is given.
  const once = changed((x) => { x.events = x.events!.filter((e) => e.id !== 'watch'); event(x, 'death').when = [{ event: 'threat' }]; });
  const held = round(once, round(once, look(once, fresh(once), 'drawer')), guard('bala'));
  assert.equal(held.dead, undefined);
  assert.deepEqual(round(once, held).dead, ['bala']);
});

test('at most one death, never the culprit, and only as a round ends', () => {
  const two = changed((x) => { x.events!.push({ ...event(x, 'death'), id: 'second', dies: 'dev' }); });
  const state = round(two, round(two, round(two, look(two, fresh(two), 'drawer'))));
  assert.deepEqual(state.dead, ['bala']);
  assert.ok(!fired(state).includes('second'));
  const culprit = changed((x) => { event(x, 'death').dies = 'asha'; });
  assert.equal(round(culprit, round(culprit, look(culprit, fresh(culprit), 'drawer'))).dead, undefined);
  const now = changed((x) => { event(x, 'death').at = 'now'; });
  assert.equal(look(now, round(now, look(now, fresh(now), 'drawer')), 'boat').dead, undefined);
});


test('the dead are out of everything, and what they said stays', () => {
  const c = lanternCase();
  let state = turn(c, fresh(c), 'bala', [], ['B-light']);
  state = round(c, round(c, look(c, state, 'drawer')));
  assert.deepEqual(state.dead, ['bala']);
  assert.throws(() => game.beginQuestion(c, state, 'bala', []), /Bala is dead/);
  assert.throws(() => game.beginQuestion(c, state, 'bala', ['C-note']), /Bala is dead/);
  assert.throws(() => game.plant(c, state, 'dev', 'bala'), /Bala is dead/);
  assert.throws(() => game.applyOrder(c, state, guard('bala')), /Bala is dead/);
  assert.throws(() => game.applyOrder(c, state, listen('asha', 'bala')), /Bala is dead/);
  assert.throws(() => game.accuse(c, state, 'bala', 'm-rent'), /Bala is dead/);
  assert.deepEqual(messageOptions(c, state, 'bala'), []);
  for (const id of ['asha', 'chitra', 'dev']) assert.ok(!messageOptions(c, state, id).some((o) => o.to === 'bala'), id);
  const after = round(c, state, undefined, [sent('asha', 'bala', 'A-supper'), sent('bala', 'dev', 'B-light')]);
  assert.equal(after.suspects.bala!.messages.length, 0);
  const view = toPlayerView(c, after);
  assert.deepEqual(view.dead, ['bala']);
  assert.ok(view.notebook.claims.some((x) => x.id === 'B-light'));
});

test('a reveal plays once and the game being over stops all events', () => {
  const c = changed((x) => { event(x, 'ledger').when = [{ holds: ['A-jetty'] }]; });
  let state = look(c, fresh(c), 'lamp', 'boat');
  state = turn(c, state, 'asha', ['C-wick', 'C-rope'], ['A-jetty']);
  assert.equal(state.status, 'solved');
  assert.deepEqual(fired(state), []);
  assert.deepEqual(toPlayerView(c, state).ending!.afterword, c.afterword!.map((x) => x.text));
  const lost = changed((x) => { x.limits.accusations = 1; });
  const over = game.accuse(lost, look(lost, fresh(lost), 'drawer'), 'dev', 'm-rent');
  assert.equal(over.status, 'failed');
  assert.throws(() => game.examine(lost, over, 'boat'), /closed/);
});

test('the road not taken is read from how the game ended', () => {
  const c = lanternCase();
  const watched = round(c, round(c, look(c, fresh(c), 'drawer')), guard('bala'));
  assert.equal(toPlayerView(c, watched).ending, null);
  const done = game.accuse(c, watched, 'asha', 'm-boat');
  assert.deepEqual(toPlayerView(c, done).ending!.afterword, ['The boats were sold in spring.']);
});

test('a turn lost to a fault charges nothing and fires nothing', async () => {
  const c = changed((x) => { event(x, 'threat').when = [{ questions: 0 }]; });
  let down = true;
  const client = new FakeLlmClient(() => (down ? new Error('down') : undefined));
  const s = new GameSession({ caseFile: c, client, logger: () => {} });
  await s.talk('dev', 'Well?');
  assert.equal(s.snapshot().fired, undefined);
  assert.equal(s.view.questionsLeft, c.limits.questions);
  down = false;
  await s.talk('dev', 'Well?');
  assert.deepEqual(fired(s.snapshot()), ['threat']);
});

// --- Orders -----------------------------------------------------------------

test('an order must be offered and name the living, once each', () => {
  const c = lanternCase();
  const state = fresh(c);
  assert.throws(() => game.applyOrder({ ...c, orders: ['guard'] }, state, apart('asha', 'dev')), /cannot give/);
  assert.throws(() => game.applyOrder(c, state, apart('dev', 'dev')), /twice/);
  assert.throws(() => game.applyOrder(c, state, { kind: 'guard', suspectIds: ['dev', 'asha'] }), /one person/);
  assert.throws(() => game.applyOrder(c, state, guard('nobody')), /no such suspect/);
  assert.deepEqual(game.applyOrder(c, state, guard('dev')).order, guard('dev'));
  assert.equal(game.applyOrder(c, game.applyOrder(c, state, guard('dev'))).order, undefined, 'one round only');
});

test('apart keeps a pair from messaging each other, both ways', () => {
  const c = lanternCase();
  const state = game.applyOrder(c, fresh(c), apart('dev', 'chitra'));
  assert.ok(!messageOptions(c, state, 'dev').some((o) => o.to === 'chitra'));
  assert.ok(!messageOptions(c, state, 'chitra').some((o) => o.to === 'dev'));
  assert.ok(messageOptions(c, state, 'dev').some((o) => o.to === 'asha'));
  assert.equal(round(c, fresh(c), apart('dev', 'chitra'), [sent('dev', 'chitra', 'D-walk')]).suspects.chitra!.messages.length, 0);
});

test('listening notes what passed, marked overheard, and never the words', () => {
  const c = lanternCase();
  const state = round(c, fresh(c), listen('chitra', 'bala'),
    [sent('bala', 'chitra', 'B-light'), sent('chitra', 'bala', 'C-oven', 'C-ash'), sent('dev', 'asha', 'D-walk')]);
  // In the order the pair was named.
  assert.deepEqual(state.notebook.claimIds, ['C-oven', 'B-light']);
  assert.ok(state.notebook.clueIds.includes('C-ash'));
  assert.deepEqual(state.overheard, ['C-oven', 'B-light']);
  assert.match(texts(state, 'overheard')[0]!, /overheard Chitra and Bala/);
  assert.ok(!JSON.stringify(toPlayerView(c, state)).includes('words of'));
  assert.deepEqual(toPlayerView(c, state).notebook.claims.map((x) => x.overheard), [true, true]);
  assert.match(texts(round(c, fresh(c), listen('asha', 'dev')), 'overheard')[0]!, /nothing of note passed/);
  assert.match(texts(round(c, state, listen('chitra', 'bala'), [sent('bala', 'chitra', 'B-light')]), 'overheard').at(-1)!, /had not noted/);
  // A confession is never taken up, even from a message that somehow carried one.
  assert.deepEqual(round(c, fresh(c), listen('asha', 'dev'), [sent('asha', 'dev', 'A-jetty')]).notebook.claimIds, []);
});

test('an overheard statement is still its speaker\'s to tell, and can be shown to be false', () => {
  const c = lanternCase();
  const state = round(c, fresh(c), listen('chitra', 'dev'), [sent('chitra', 'dev', 'C-asleep', 'C-oven')]);
  assert.ok(offered(c, state, 'chitra').share!.includes('C-oven'));
  const told = turn(c, state, 'chitra', [], ['C-oven']);
  assert.deepEqual(told.overheard, ['C-asleep']);
  assert.ok(told.notebook.clueIds.includes('C-ash'), 'what goes with it is handed over on the telling');
  assert.deepEqual(told.notebook.claimIds, ['C-asleep', 'C-oven']);
  const q = game.beginQuestion(c, told, 'chitra', ['C-ash']);
  assert.ok(q.state.broken.includes('C-asleep'));
  assert.match(texts(q.state, 'broken')[0]!, /Chitra was overheard saying/);
  assert.deepEqual(q.options.map((o) => o.claimIds), [['C-steps'], ['C-steps']], 'pressed, though never told');
});

// --- Planted words ----------------------------------------------------------

test('a planted word presses the claim it completes, once, and costs a plant and no question', () => {
  const c = lanternCase();
  const before = fresh(c);
  assert.ok(!Object.values(offered(c, before, 'chitra')).flat().includes('C-loan'));
  const state = game.plant(c, before, 'chitra', 'dev');
  assert.equal(state.plantsLeft, 1);
  assert.equal(state.questionsLeft, c.limits.questions);
  assert.deepEqual(state.active, { suspectId: 'chitra', asked: 0 });
  assert.deepEqual(state.suspects.chitra!.known['plant:dev'], { via: 'planted' });
  const q = game.beginQuestion(c, state, 'chitra', []);
  assert.deepEqual(q.options, [{ move: 'share', claimIds: ['C-loan'] }]);
  const answered = game.applyReply(c, q.state, 'chitra', 'q', [], { line: 'ok', move: 'share', claimIds: ['C-loan'] });
  assert.ok(legalMoves(c, answered, 'chitra').some((o) => o.move === 'withhold'));
  assert.ok(!game.beginQuestion(c, answered, 'chitra', []).options.every((o) => o.claimIds.includes('C-loan')));
  assert.equal(toPlayerView(c, state).plants!.left, 1);
  assert.deepEqual(toPlayerView(c, state).plants!.pairs, c.plants!.pairs.slice(1));
});

test('once answered, a planted word presses no more', () => {
  const c = changed((x) => {
    x.claims.find((y) => y.id === 'C-oven')!.unlock = [['plant:dev']];
  });
  const state = turn(c, game.plant(c, fresh(c), 'chitra', 'dev'), 'chitra', [], ['C-loan']);
  // C-oven rests on the same word and is unsaid: now it may be said, but need not be.
  const options = game.beginQuestion(c, state, 'chitra', []).options;
  assert.ok(options.some((o) => o.move === 'withhold'));
  assert.ok(options.some((o) => o.claimIds.includes('C-oven')));
});

test('a story changed by a planted word says so', () => {
  const c = changed((x) => {
    x.claims.find((y) => y.id === 'C-steps')!.unlock = [['plant:dev']];
  });
  let state = turn(c, fresh(c), 'chitra', [], ['C-asleep']);
  state = game.plant(c, state, 'chitra', 'dev');
  state = turn(c, state, 'chitra', [], ['C-steps']);
  assert.deepEqual(texts(state, 'story'), ['Chitra\'s story changed when you said that Dev had named Chitra.']);
});

test('planting is refused off the list, twice, past the count and during another interview', () => {
  const c = lanternCase();
  const state = game.plant(c, fresh(c), 'chitra', 'dev');
  assert.throws(() => game.plant(c, state, 'chitra', 'dev'), /already/);
  assert.throws(() => game.plant(c, state, 'chitra', 'asha'), /no such thing/);
  assert.throws(() => game.plant(c, state, 'asha', 'chitra'), /End the current/);
  const two = game.plant(c, game.endInterrogation(state).state, 'asha', 'chitra');
  assert.equal(game.endInterrogation(two).interviewed, null, 'no question, no round');
  assert.throws(() => game.plant(c, game.endInterrogation(two).state, 'dev', 'asha'), /as often/);
  assert.throws(() => game.plant({ ...c, plants: undefined }, fresh(c), 'chitra', 'dev'), /no such thing/);
});

test('the one told hears it as a fixed item, in this and later prompts, and nobody else does', () => {
  const c = lanternCase();
  const state = game.plant(c, fresh(c), 'chitra', 'dev');
  const q = game.beginQuestion(c, state, 'chitra', []);
  const input = buildReplyInput(c, q.state, 'chitra', { question: 'Well?', shownIds: [], options: q.options });
  assert.deepEqual(input.inspectorHasToldYou, [{ id: 'plant:dev', text: 'The inspector says that Dev Nair has named you.' }]);
  assert.match(String(input.now), /just told you/);
  assert.ok(!('youKnow' in input));
  const message = buildMessageInput(c, q.state, 'chitra', 'chitra', messageOptions(c, q.state, 'chitra'));
  assert.ok('inspectorHasToldYou' in message);
  for (const id of ['asha', 'bala', 'dev']) {
    assert.ok(!('inspectorHasToldYou' in buildMessageInput(c, q.state, id, 'chitra', messageOptions(c, q.state, id))), id);
  }
  assert.ok(messageOptions(c, q.state, 'chitra').every((o) => o.moves.every((m) => !m.claimIds.includes('plant:dev'))));
});

test('public notices and changed cards reach prompts once fired, and not before', () => {
  const c = lanternCase();
  const inputs = (s: GameState) => ['asha', 'bala', 'dev'].map((id) => buildMessageInput(c, s, id, 'asha', messageOptions(c, s, id)));
  for (const input of inputs(fresh(c))) {
    assert.ok(!('whatEveryoneHereHasSeenSince' in input) && !('changedSinceTheStart' in input));
  }
  const state = round(c, round(c, round(c, look(c, fresh(c), 'drawer'), guard('bala'))));
  for (const input of inputs(state)) {
    assert.deepEqual(input.whatEveryoneHereHasSeenSince,
      ['The note is meant for Bala.', 'A constable stays with Bala from now on.', 'Somebody has swept the lodge room.']);
    assert.deepEqual(input.changedSinceTheStart, [
      { was: 'Chitra Paul', name: 'Chitra Paul', role: 'Cook and part owner', intro: 'She owns a share of the lodge.' },
    ]);
  }
  assert.match(buildSystemPrompt(c, 'dev'), /whatEveryoneHereHasSeenSince/);
});

// --- Messages as statements, pushes, secret words -----------------------------

test('with messages as statements, a recipient gets what was passed and never the words', () => {
  const c = lanternCase();
  const state = round(c, fresh(c), undefined, [sent('bala', 'dev', 'B-light'), { ...sent('chitra', 'dev'), move: 'protect' }]);
  const talk = (who: string) => buildMessageInput(c, state, who, 'asha', messageOptions(c, state, who)).privateTalk;
  assert.deepEqual(talk('dev'), [
    { saidToYouBy: 'Bala Sen', move: 'share', about: [{ id: 'B-light', text: 'Bala says a light moved on the water.' }] },
    { saidToYouBy: 'Chitra Paul' },
  ]);
  assert.ok(JSON.stringify(talk('bala')).includes('words of bala'), 'your own words are yours');
  const plain = { ...c, messages: undefined };
  assert.ok(JSON.stringify(buildMessageInput(plain, state, 'dev', 'asha', messageOptions(plain, state, 'dev'))).includes('words of bala'));
});

test('a push narrows its sender to one recipient and those claims, with no way to keep quiet', () => {
  const c = lanternCase();
  const state = fresh(c);
  const options = messageOptions(c, state, 'bala');
  assert.deepEqual(options, [{ to: 'dev', moves: [{ move: 'share', claimIds: ['B-points'] }] }]);
  assert.equal(validateMessage(c, options, { line: '', move: 'withhold', claimIds: [], to: '' }).ok, false);
  assert.equal(validateMessage(c, options, { line: 'x', move: 'share', claimIds: ['B-light'], to: 'dev' }).ok, false);
  assert.equal(validateMessage(c, options, { line: 'x', move: 'share', claimIds: ['B-points'], to: 'asha' }).ok, false);
  assert.deepEqual((messageSchema(options) as { properties: { to: { enum: string[] } } }).properties.to.enum, ['dev']);
  assert.match(String(buildMessageInput(c, state, 'bala', 'asha', options).now), /do not keep quiet/);
  const free = (s: GameState, x = c) => messageOptions(x, s, 'bala').length > 1;
  assert.ok(free(game.applyOrder(c, state, apart('bala', 'dev'))), 'kept apart');
  assert.ok(free({ ...state, round: 2 }), 'past until');
  assert.ok(!free({ ...state, round: 1 }));
  assert.ok(free({ ...state, dead: ['dev'] }), 'recipient dead');
  assert.ok(free(round(c, state, undefined, [sent('bala', 'dev', 'B-points')])), 'already passed');
  const first = changed((x) => { x.pushes!.unshift({ from: 'bala', to: 'asha', claimIds: ['B-light'] }); });
  assert.equal(messageOptions(first, state, 'bala')[0]!.to, 'asha', 'first legal push');
});

test('a push that fails both times sends nothing', async () => {
  const c = lanternCase();
  const client = new FakeLlmClient((request, input) => (input.task === 'message' && request.suspectId === 'bala'
    ? { line: '', move: 'withhold', claimIds: [], to: '' } : undefined));
  const s = new GameSession({ caseFile: c, client, logger: () => {} });
  await s.talk('asha', 'Well?');
  await s.end();
  assert.equal(s.snapshot().suspects.bala!.messages.some((m) => m.from === 'bala'), false);
  assert.equal(client.requests.filter((r) => r.suspectId === 'bala').length, 2);
});

test('a secret word is matched whole, in any case, until something allows it', () => {
  const secrets = [{ words: ['mooring', 'old jetty'], allow: ['X'] }];
  const no = () => false;
  assert.equal(secretProblem('At the MOORING, sir.', secrets, no), 'do not say "mooring"');
  assert.equal(secretProblem('By the old jetty.', secrets, no), 'do not say "old jetty"');
  assert.equal(secretProblem('The moorings are wet.', secrets, no), null);
  assert.equal(secretProblem('At the mooring.', secrets, (id) => id === 'X'), null);
  assert.equal(secretProblem('Anything.', [], no), null);
});

test('a reply or message with a secret word is sent back, with nothing about why', async () => {
  const c = lanternCase();
  const say: FakeScript = (request, input) => {
    if (input.task === 'message') {
      return request.suspectId === 'dev'
        ? { line: 'Meet at the mooring.', move: 'share', claimIds: ['D-walk'], to: 'asha' }
        : { line: '', move: 'withhold', claimIds: [], to: '' };
    }
    // "Again?" gets a clean answer, so that a question is charged and a round follows.
    return { line: input.inspectorSays === 'Again?' ? 'I saw nothing.' : 'I was at the Mooring.', move: 'withhold', claimIds: [] };
  };
  const client = new FakeLlmClient(say);
  const s = new GameSession({ caseFile: c, client, logger: () => {} });
  await s.talk('dev', 'Where were you?');
  assert.ok(!s.view.transcripts.dev![0]!.line.includes('Mooring'));
  assert.match(JSON.parse(client.requests[1]!.input).yourLastReplyWasRejected, /^do not say "mooring"\. Answer again/);
  await s.talk('dev', 'Again?');
  await s.end();
  assert.equal(s.snapshot().round, 1);
  assert.equal(client.requests.filter((r) => r.suspectId === 'dev' && JSON.parse(r.input).task === 'message').length, 2);
  assert.equal(s.snapshot().suspects.dev!.messages.some((m) => m.from === 'dev'), false);
  // Once the rope is noted, it may be said.
  const open = new GameSession({ caseFile: c, client: new FakeLlmClient(say), logger: () => {} });
  open.examine('boat');
  await open.talk('dev', 'Where were you?');
  assert.equal(open.view.transcripts.dev![0]!.line, 'I was at the Mooring.');
  await open.end();
  assert.equal(open.snapshot().suspects.dev!.messages.filter((m) => m.from === 'dev').length, 1);
  // The same once the event in allow has fired, or with the claim carried in this very line.
  const carried = changed((x) => { x.secretWords![0]!.allow = ['D-walk']; });
  const one = new GameSession({
    caseFile: carried, logger: () => {},
    client: new FakeLlmClient(() => ({ line: 'I walked by the lake, past the mooring.', move: 'share', claimIds: ['D-walk'] })),
  });
  await one.talk('dev', 'Where?');
  assert.match(one.view.transcripts.dev![0]!.line, /mooring/);
  const swept = { ...fresh(c), fired: [{ id: 'sweep', round: 3 }], round: 3 };
  const later = new GameSession({ caseFile: c, client: new FakeLlmClient(say), logger: () => {}, state: swept });
  await later.talk('dev', 'Where?');
  assert.equal(later.view.transcripts.dev![0]!.line, 'I was at the Mooring.');
});

// --- Session, server and terminal --------------------------------------------

test('the session carries an order on end or on switching, and only then', async () => {
  const c = lanternCase();
  const s = new GameSession({ caseFile: c, client: new FakeLlmClient(), logger: () => {} });
  await assert.rejects(s.talk('dev', 'Well?', [], guard('bala')), /as you finish/);
  s.plant('chitra', 'dev');
  await assert.rejects(s.end(guard('bala')), /no order to give/);
  assert.equal(s.view.activeSuspectId, 'chitra', 'a refused order ends nothing');
  await s.talk('chitra', 'Well?');
  await assert.rejects(s.talk('chitra', 'Well?', [], guard('bala')), /as you finish/);
  await assert.rejects(s.end(guard('nobody')), /no such suspect/);
  await s.talk('dev', 'Well?', [], guard('bala'));
  assert.deepEqual(s.snapshot().order, guard('bala'));
  await s.end();
  assert.equal(s.snapshot().order, undefined);
  assert.equal(s.snapshot().round, 2);
});

test('switching to somebody the round kills asks them nothing and costs nothing', async () => {
  const c = lanternCase();
  const s = new GameSession({ caseFile: c, client: new FakeLlmClient(), logger: () => {} });
  s.examine('drawer');
  await s.talk('asha', 'Well?');
  await s.end();
  await s.talk('asha', 'And?');
  const left = s.view.questionsLeft;
  const view = await s.talk('bala', 'Well?');
  assert.deepEqual(view.dead, ['bala']);
  assert.equal(view.questionsLeft, left);
  assert.equal(view.transcripts.bala!.length, 0);
});

test('the server takes orders and plants, and refuses a body of the wrong shape', async (t) => {
  const server = createApp({ client: new FakeLlmClient(), logger: () => {}, casesDir: EVENT_CASES, castDir: FIXTURE_CAST });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(() => server.close());
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  const api = createApi((url, init) => fetch(base + url, init));
  assert.equal((await api.cases()).cases[0]!.warning, 'A violent death is described.');
  const { view } = await api.create('lantern');
  assert.deepEqual(view.orders, ['guard', 'apart', 'listen']);
  const planted = await api.plant(view.gameId, 'chitra', 'dev');
  assert.equal(planted.view.plants!.left, 1);
  await api.talk(view.gameId, 'chitra', 'Well?', []);
  await api.talk(view.gameId, 'dev', 'Well?', [], guard('bala'));
  const ended = await api.end(view.gameId, listen('asha', 'dev'));
  assert.ok(ended.view.notices.some((n) => n.kind === 'overheard'));
  const post = async (action: string, body: unknown) => {
    const res = await fetch(`${base}/api/games/${view.gameId}/${action}`, {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body),
    });
    return [res.status, ((await res.json()) as { error?: string }).error];
  };
  for (const order of [null, 'guard', {}, { kind: 'guard' }, { kind: 'shoot', suspectIds: ['dev'] },
    { kind: 'guard', suspectIds: [] }, { kind: 'guard', suspectIds: [1] }, { kind: 'guard', suspectIds: ['dev'], extra: 1 },
    { kind: 'apart', suspectIds: ['a', 'b', 'c'] }]) {
    // Refused for its shape, not by the game.
    assert.deepEqual(await post('end', { order }), [400, 'order is wrong.'], JSON.stringify(order));
    assert.deepEqual(await post('talk', { suspectId: 'dev', text: 'x', order }), [400, 'order is wrong.'], JSON.stringify(order));
  }
  for (const body of [{}, { suspectId: 'chitra' }, { suspectId: 'chitra', about: 5 }, { suspectId: 'chitra', about: 'chitra' }]) {
    assert.equal((await post('plant', body))[0], 400, JSON.stringify(body));
  }
});

test('the case list carries a content warning only where there is one', () => {
  assert.equal(listCases(EVENT_CASES, () => {}, FIXTURE_CAST)[0]!.warning, 'A violent death is described.');
  assert.ok(listCases(FIXTURE_CASES, () => {}, FIXTURE_CAST).every((x) => !('warning' in x)));
});

test('the turn-by-turn game plants, orders and shows warnings, reveal and afterword', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'alibi-turn-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const out: string[] = [];
  const run = async (...argv: string[]) => {
    out.length = 0;
    const code = await cliTurn(argv, {
      dir, casesDir: EVENT_CASES, castDir: FIXTURE_CAST, print: (x) => out.push(x), logger: () => {},
    });
    return { code, text: out.join('\n') };
  };
  assert.match((await run('new', 'lantern', '--fake')).text, /Content warning: A violent[\s\S]*one order, good for that once only: guard/);
  assert.match((await run('examine', 'drawer')).text, /WARNING: The note is meant for Bala/);
  assert.match((await run('plant', 'chitra', 'dev')).text, /Chitra Paul that Dev Nair has named them/);
  assert.match((await run('end', 'guard', 'bala')).text, /no order to give/);
  await run('talk', 'chitra', 'Well?');
  assert.match((await run('end', 'shoot', 'bala')).text, /guard, apart or listen/);
  assert.match((await run('end', 'guard', 'bala')).text, /constable stays/);
  await run('examine', 'lamp');
  await run('go', 'shed');
  assert.match((await run('examine', 'boat')).text, /One of them never came back/);
  assert.match((await run('accuse', 'asha', 'm-boat')).text, /road not taken[\s\S]*sold in spring/);
});

test('the terminal game offers orders and plants', async () => {
  const s = new GameSession({ caseFile: lanternCase(), client: new FakeLlmClient(), logger: () => {} });
  let text = '';
  const output = new Writable({ write: (chunk, _encoding, done) => { text += String(chunk); done(); } });
  const lines = ['go lodge', 'look drawer', 'talk chitra', 'plant dev', 'Well?', 'done guard bala', 'look lamp', 'go shed',
    'look boat', 'accuse asha m-boat'];
  await runTerminal(s, Readable.from([`${lines.join('\n')}\n`]), output);
  for (const wanted of [/Content warning/, /plant <suspect>/, /named them \(2 left\): dev/, /done guard <suspect>/,
    /WARNING: The note/, /constable stays/, /never came back/, /road not taken/]) {
    assert.match(text, wanted);
  }
});

// --- Saves --------------------------------------------------------------------

function played(): GameState {
  const c = lanternCase();
  let state = game.plant(c, look(c, fresh(c), 'drawer'), 'chitra', 'dev');
  state = round(c, turn(c, state, 'chitra', [], ['C-loan']), listen('bala', 'dev'), [sent('bala', 'dev', 'B-light')]);
  state = round(c, state, guard('dev'));
  return game.plant(c, state, 'asha', 'chitra');
}

test('a game with all the new state is saved and loaded whole, and an old save still loads', () => {
  const c = lanternCase();
  const state = played();
  assert.deepEqual(state.dead, ['bala']);
  assert.deepEqual(checkState(c, JSON.parse(JSON.stringify(state))), state);
  const old = fresh(c);
  assert.deepEqual(Object.keys(old).filter((k) => ['fired', 'plantsLeft', 'planted', 'overheard', 'dead', 'order'].includes(k)), []);
  assert.deepEqual(checkState(c, structuredClone(old)), old);
});

test('damaged or invented values in the new fields are refused', () => {
  const c = lanternCase();
  const good = played();
  const bad: [string, unknown][] = [
    ['fired', [{ id: 'nothing', round: 1 }]], ['fired', [{ id: 'threat', round: 1 }, { id: 'threat', round: 1 }]],
    ['fired', [{ id: 'threat', round: 9 }]], ['fired', [{ id: 'threat' }]], ['fired', 'threat'],
    ['plantsLeft', 3], ['plantsLeft', -1], ['planted', [{ to: 'dev', about: 'bala' }]],
    ['planted', [{ to: 'dev', about: 'asha', fresh: false }]], ['planted', [{ to: 'dev', about: 'asha', extra: 1 }]],
    ['overheard', ['A-jetty']], ['overheard', ['nothing']], ['overheard', ['B-light', 'B-light']],
    ['dead', ['dev']], ['dead', ['nobody']], ['dead', ['bala', 'bala']],
    ['order', { kind: 'shoot', suspectIds: ['dev'] }], ['order', { kind: 'guard', suspectIds: ['nobody'] }],
    ['order', { kind: 'apart', suspectIds: ['dev', 'dev'] }], ['order', { kind: 'guard', suspectIds: ['dev', 'asha'] }],
    ['order', null],
  ];
  for (const [field, value] of bad) {
    assert.throws(() => checkState(c, { ...structuredClone(good), [field]: value }), /damaged/, `${field} ${JSON.stringify(value)}`);
  }
  assert.throws(() => checkState(c, { ...structuredClone(good), fired: [] }), /damaged/, 'dead with no death');
  const plain = { ...c, events: undefined, plants: undefined, orders: undefined };
  for (const extra of [{ plantsLeft: 1 }, { fired: [{ id: 'threat', round: 1 }] }, { order: guard('dev') }]) {
    assert.throws(() => checkState(plain, { ...fresh(c), ...extra }), /damaged/, JSON.stringify(extra));
  }
});

// --- validate-case ------------------------------------------------------------

const errors = (change: (c: CaseFile) => void) => validateCase(changed(change), fixtureBlocks()).errors;
const claim = (c: CaseFile, id: string) => c.claims.find((x) => x.id === id)!;
const prop = (c: CaseFile, id: string) => c.places.flatMap((p) => p.props).find((x) => x.id === id)!;

test('the lantern case validates', () => assert.deepEqual(errors(() => {}), []));

const faults: [string, (c: CaseFile) => void, RegExp][] = [
  ['an unknown event on a prop', (c) => { prop(c, 'bin').untilEvent = 'nope'; }, /prop bin refers to unknown id "nope"/],
  ['an unknown event in a gate', (c) => { claim(c, 'B-late').unlock = [['event:nope']]; }, /unknown id "nope"/],
  ['a gate on a word nobody can plant', (c) => { claim(c, 'C-loan').unlock = [['plant:asha']]; }, /nobody can plant/],
  ['an unknown event in closedBy', (c) => { claim(c, 'C-evening').closedBy = 'nope'; }, /closedBy refers to unknown/],
  ['an unknown id in a condition', (c) => { event(c, 'sweep').when = [{ holds: ['C-nope'] }]; }, /event sweep refers to unknown/],
  ['an unknown pair', (c) => { event(c, 'sweep').when = [{ planted: { to: 'dev', about: 'bala' } }]; }, /pair not in plants/],
  ['an unoffered order read', (c) => { c.orders = ['listen']; }, /orders does not offer/],
  ['an unknown id in a push', (c) => { c.pushes![0]!.claimIds = ['nope']; }, /pushes\[0\] refers to unknown/],
  ['an unknown id in secret words', (c) => { c.secretWords![0]!.allow = ['nope']; }, /secretWords\[0\]/],
  ['events in a circle', (c) => { event(c, 'threat').when = [{ event: 'watch' }]; }, /depends on itself/],
  ['a death of the culprit', (c) => { event(c, 'death').dies = 'asha'; }, /is of the culprit/],
  ['a death that is not at round', (c) => { event(c, 'death').at = 'now'; }, /must be at "round"/],
  ['a death without a warning', (c) => { delete event(c, 'death').warnedBy; }, /no warnedBy/],
  ['a death warned by what is no warning', (c) => { event(c, 'death').warnedBy = 'sweep'; }, /no warnedBy/],
  ['two deaths that could both fire', (c) => { c.events!.push({ ...event(c, 'death'), id: 'second', dies: 'dev' }); }, /could both fire/],
  ['a death no order prevents', (c) => {
    delete event(c, 'death').unless;
    event(c, 'death').when = [{ event: 'threat' }];
  }, /no order can prevent death/],
  ['a proof only the dead can give', (c) => {
    c.solution.proofIds.push('B-light');
    c.solution.explain.push({ id: 'B-light', text: 'A light.' });
    c.leads[0]!.closes[0]!.push('B-light');
  }, /proof B-light cannot be reached by looking and showing when these have fired: death/],
  ['a proof taken away', (c) => { prop(c, 'lamp').untilEvent = 'sweep'; }, /proof C-wick cannot be reached[^,]*fired: sweep/],
  ['a proof found only after an event the player cannot force', (c) => {
    prop(c, 'boat').onEvent = 'watch';
  }, /proof C-rope cannot be reached .* before anything is taken away/],
  ['a proof behind a planted word', (c) => { claim(c, 'C-oven').unlock = [['plant:dev']]; c.places[1]!.props[0]!.clueIds = [];
    claim(c, 'C-oven').reveals = ['C-rope']; }, /proof C-rope cannot be reached/],
  ['a reveal that cannot be reached', (c) => { Object.assign(event(c, 'ledger'), { at: 'round', when: [{ guarded: 'dev' }] }); },
    /the reveal cannot be reached/],
  ['a reveal with no event', (c) => { c.events = c.events!.filter((e) => e.id !== 'ledger');
    delete prop(c, 'shelf').onEvent; claim(c, 'B-late').unlock = []; }, /the reveal cannot be reached/],
  ['a lead that must close and cannot', (c) => { c.leads[1]!.closes = [['C-stub']]; }, /lead l-note cannot be closed[^:]*fired: sweep/],
  ['a confession out of reach', (c) => { claim(c, 'A-jetty').closedBy = 'sweep'; }, /the confession cannot be reached/],
  ['more than the questions allow', (c) => {
    c.limits.questions = 1;
    c.solution.proofIds.push('A-supper', 'A-rain');
    c.solution.explain.push({ id: 'A-supper', text: 'x' }, { id: 'A-rain', text: 'y' });
  }, /cannot all be had within 1 questions/],
  ['a lie whose breaker is taken away', (c) => { claim(c, 'C-asleep').brokenBy = ['C-stub']; }, /lie C-asleep has no reachable breaker/],
  ['a lie that only the dead can break', (c) => { claim(c, 'C-asleep').brokenBy = ['B-light']; }, /lie C-asleep[^:]*fired: death/],
];
for (const [name, change, wanted] of faults) {
  test(`validate-case finds ${name}`, () => {
    const found = errors(change);
    assert.ok(found.some((e) => wanted.test(e)), found.join('\n'));
  });
}

test('a lie told only by the dead, or closed, needs no breaker in that world', () => {
  assert.deepEqual(errors((c) => { claim(c, 'B-light').truth = false; claim(c, 'B-light').brokenBy = ['B-points']; })
    .filter((e) => /lie B-light/.test(e)), []);
  assert.deepEqual(errors((c) => { Object.assign(claim(c, 'C-asleep'), { closedBy: 'sweep', brokenBy: ['C-stub'] }); })
    .filter((e) => /lie C-asleep/.test(e)), []);
});

test('a push is a message, so nothing may hang on it', () => {
  const found = errors((c) => {
    claim(c, 'D-book').unlock = [['msg:bala']];
    c.solution.proofIds.push('D-book');
    c.solution.explain.push({ id: 'D-book', text: 'x' });
  });
  assert.ok(found.some((e) => /proof D-book is not reachable/.test(e)), found.join('\n'));
});

test('the new fields are read strictly from a case file', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'alibi-case-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const bad: Record<string, unknown>[] = [
    { orders: ['shoot'] }, { messages: 'words' }, { warning: '' }, { events: [{ id: 'e', at: 'soon', when: [], kind: 'change' }] },
    { events: [{ id: 'e', at: 'now', when: [{}], kind: 'change' }] },
    { events: [{ id: 'e', at: 'now', when: [{ nonsense: 1 }], kind: 'change' }] },
    { events: [{ id: 'e', at: 'now', when: [{ since: { event: 'e', rounds: 0 } }], kind: 'change' }] },
  ];
  for (const change of bad) {
    writeFileSync(join(dir, 'lantern.json'), JSON.stringify({ ...rawLantern(), ...change }));
    assert.deepEqual(listCases(dir, () => {}, FIXTURE_CAST), [], JSON.stringify(change));
  }
});

// --- Harm, timing, event-opened statements and names ----------------------------

/** The lantern case with a harm beside the death: due from the same round, and later in the file. */
const twoHarms = (change: (c: CaseFile) => void = () => {}) => changed((x) => {
  x.events!.push({
    id: 'fire', at: 'round', kind: 'change', harm: true, when: [{ since: { event: 'threat', rounds: 1 } }],
    unless: [{ guarded: 'dev' }], notice: 'The shed is on fire.',
  });
  change(x);
});

test('one harm a round: the other waits, is tried again, and the next order can still prevent it', () => {
  const c = twoHarms();
  const due = round(c, look(c, fresh(c), 'drawer'));
  const first = round(c, due);
  assert.deepEqual(fired(first), ['threat', 'death'], 'a death is a harm');
  assert.deepEqual(fired(round(c, first)), ['threat', 'death', 'sweep', 'fire']);
  assert.ok(!fired(round(c, first, guard('dev'))).includes('fire'), 'guarded in the round it waited for');
  // With the death prevented, nothing holds the fire back.
  assert.ok(fired(round(c, due, guard('bala'))).includes('fire'));
  // An ordinary event is not held back by a harm.
  const plain = twoHarms((x) => { delete event(x, 'fire').harm; });
  assert.ok(fired(round(plain, round(plain, look(plain, fresh(plain), 'drawer')))).includes('fire'));
});

test('an order holds for one evening: guarded the evening before is not guarded this one', () => {
  // Without the event by which one guard stops the death for good.
  const c = changed((x) => {
    x.events = x.events!.filter((e) => e.id !== 'watch');
    delete x.afterword;
    Object.assign(event(x, 'death'), { when: [{ event: 'threat' }] });
  });
  const warned = round(c, look(c, fresh(c), 'drawer'));
  const guarded = round(c, warned, guard('bala'));
  assert.equal(guarded.dead, undefined);
  const after = round(c, guarded);
  assert.equal(after.order, undefined);
  assert.deepEqual(after.dead, ['bala']);
});

test('a harm fired during an interview holds back the death of the round that ends it', () => {
  const c = twoHarms((x) => { Object.assign(event(x, 'fire'), { at: 'now', when: [{ holds: ['C-rope'] }] }); });
  const state = look(c, round(c, look(c, fresh(c), 'drawer')), 'boat');
  assert.ok(fired(state).includes('fire'));
  const next = round(c, state);
  assert.equal(next.dead, undefined);
  assert.deepEqual(round(c, next).dead, ['bala']);
});

test('harm is read strictly', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'alibi-case-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const load = (harm: unknown) => {
    const raw = rawLantern() as { events: Record<string, unknown>[] };
    raw.events[0]!.harm = harm;
    writeFileSync(join(dir, 'lantern.json'), JSON.stringify(raw));
    return listCases(dir, () => {}, FIXTURE_CAST).length;
  };
  assert.equal(load(true), 1);
  for (const harm of [false, 'yes', 1, null]) assert.equal(load(harm), 0, String(harm));
});

test('validate-case counts a harm that could be made to wait as a round later', () => {
  const late = (others: boolean) => errors((c) => {
    c.limits.questions = 5;
    c.events = c.events!.filter((e) => e.id !== 'death' && e.id !== 'watch');
    delete c.afterword;
    delete c.places[0]!.after;
    c.events.push({ id: 'one', at: 'round', kind: 'change', harm: true, when: [{ round: 5 }] });
    if (others) c.events.push({ id: 'two', at: 'round', kind: 'change', harm: true, when: [{ round: 1 }] });
    prop(c, 'boat').onEvent = 'one';
  }).filter((e) => /within 5 questions/.test(e));
  assert.deepEqual(late(false), []);
  assert.ok(late(true).length);
});

test('validate-case lets the player hold back from what an event waits for them to lack', () => {
  const lacking = (start: string[]) => errors((c) => {
    c.startClueIds = start;
    c.events!.push({ id: 'left', at: 'round', kind: 'change', when: [{ lacks: ['C-note'] }] });
    prop(c, 'boat').onEvent = 'left';
  }).filter((e) => /proof C-rope/.test(e));
  assert.deepEqual(lacking([]), []);
  assert.ok(lacking(['C-note']).length, 'held from the start, so it cannot be lacked');
});

test('an unless that holds only for now delays; one on what is noted or has happened prevents for good', () => {
  const rigged = (unless: Condition) => changed((x) => {
    x.events = [
      { id: 'mark', at: 'now', kind: 'change', when: [{ holds: ['C-stub'] }] },
      { id: 'thing', at: 'round', kind: 'change', when: [{ round: 1 }], unless: [unless] },
    ];
  });
  const passing = rigged({ guarded: 'dev' });
  const held = round(passing, fresh(passing), guard('dev'));
  assert.deepEqual(fired(held), []);
  assert.deepEqual(fired(round(passing, held)), ['thing']);
  for (const unless of [{ event: 'mark' }, { holds: ['C-stub'] }]) {
    const c = rigged(unless);
    let state = look(c, fresh(c), 'bin');
    for (let i = 0; i < 3; i++) state = round(c, state);
    assert.ok(!fired(state).includes('thing'), JSON.stringify(unless));
  }
});

test('the culprit\'s own guard can be what prevents a death', () => {
  const c = changed((x) => {
    x.events = x.events!.filter((e) => e.id !== 'watch');
    delete x.afterword;
    Object.assign(event(x, 'death'), { when: [{ event: 'threat' }], unless: [{ guarded: x.solution.culpritId }] });
  });
  assert.deepEqual(validateCase(c, fixtureBlocks()).errors, []);
  const due = round(c, look(c, fresh(c), 'drawer'));
  assert.equal(round(c, due, guard(c.solution.culpritId)).dead, undefined);
  assert.deepEqual(round(c, due).dead, ['bala']);
});

test('an event fired during an interview is one whole round old only at the end of the next', () => {
  const c = changed((x) => {
    x.events!.push({ id: 'after', at: 'round', kind: 'change', when: [{ since: { event: 'threat', rounds: 1 } }] });
  });
  const state = round(c, look(c, fresh(c), 'drawer'), guard('bala'));
  assert.ok(!fired(state).includes('after'), 'not in the round that ends that interview');
  assert.ok(fired(round(c, state)).includes('after'));
});

test('a statement gated only on an event can be said by somebody who has said and seen nothing', () => {
  const c = lanternCase();
  const state = look(c, fresh(c), 'drawer');
  assert.deepEqual(state.suspects.dev, { known: {}, history: [], messages: [] });
  assert.ok(turn(c, state, 'dev', [], ['D-fear']).notebook.claimIds.includes('D-fear'));
});

/** Chitra's new story opens with the warning alone and takes back the old one. */
const byEvent = () => changed((x) => {
  Object.assign(x.claims.find((y) => y.id === 'C-steps')!, { unlock: [['event:threat']], replaces: ['C-asleep'] });
});

test('a statement an event opens replaces the old story, told or not', () => {
  const c = byEvent();
  const untold = look(c, fresh(c), 'drawer');
  const options = offered(c, untold, 'chitra');
  assert.ok(options.change_story!.includes('C-steps'));
  assert.ok(!Object.values(options).flat().includes('C-asleep'), 'the old one is offered no more');
  assert.ok(options.withhold, 'not pressed');
  assert.ok(messageOptions(c, untold, 'chitra').every((o) => o.moves.every((m) => !m.claimIds.includes('C-asleep'))));
  assert.deepEqual(texts(turn(c, untold, 'chitra', [], ['C-steps']), 'story'), [], 'nothing was heard to change');

  const told = look(c, turn(c, fresh(c), 'chitra', [], ['C-asleep']), 'drawer');
  const q = game.beginQuestion(c, told, 'chitra', []);
  const input = buildReplyInput(c, q.state, 'chitra', { question: 'Well?', shownIds: [], options: q.options });
  assert.ok(!('yourStoryNow' in input), 'no longer the story, though not yet taken back');
  const changedStory = turn(c, told, 'chitra', [], ['C-steps']);
  assert.deepEqual(texts(changedStory, 'story'), ['Chitra\'s story changed after what has happened.']);
  assert.ok(changedStory.retired.includes('C-asleep'));
});

test('the engine\'s notices use the name the card now gives', () => {
  const c = changed((x) => { event(x, 'ledger').card = { suspectId: 'chitra', name: 'Meena Rao' }; });
  let state = look(c, turn(c, fresh(c), 'chitra', [], ['C-asleep']), 'lamp', 'boat');
  state = turn(c, state, 'chitra', [], ['C-oven']);
  state = game.beginQuestion(c, state, 'chitra', ['C-ash']).state;
  assert.match(texts(state, 'broken')[0]!, /Meena told you earlier/);
  state = turn(c, state, 'chitra', ['C-ash'], ['C-steps']);
  assert.match(texts(state, 'story')[0]!, /^Meena's story changed/);
  const after = round(c, state, listen('chitra', 'dev'));
  assert.match(texts(after, 'overheard')[0]!, /Meena and Dev/);
  assert.throws(() => game.applyOrder(c, { ...after, dead: ['chitra'] }, guard('chitra')), /Meena is dead/);
});

test('a guarded phrase is matched on whole words, however it is spaced', () => {
  const secrets = [{ words: ['the old  jetty'], allow: [] }];
  for (const line of ['By The Old Jetty.', 'the   old\njetty']) {
    assert.equal(secretProblem(line, secrets, () => false), 'do not say "the old  jetty"', line);
  }
  for (const line of ['the old jettys', 'bathe old jetty', 'the oldjetty', 'the old, jetty']) {
    assert.equal(secretProblem(line, secrets, () => false), null, line);
  }
});

// --- What validate-case once let through ----------------------------------------

const finds = (name: string, change: (c: CaseFile) => void, wanted: RegExp) => test(`validate-case finds ${name}`, () => {
  const found = errors(change);
  assert.ok(found.some((e) => wanted.test(e)), found.join('\n'));
});

const also = (c: CaseFile, id: string) => {
  c.solution.proofIds.push(id);
  c.solution.explain.push({ id, text: `about ${id}` });
  c.leads[0]!.closes[0]!.push(id);
};
const add = (c: CaseFile, id: string, more: Partial<CaseEvent> = {}) =>
  c.events!.push({ id, at: 'round', kind: 'change', when: [{ round: 1 }], ...more });
/** D-fear, opened by news that takes nothing else away, takes over from D-book. */
const overtake = (c: CaseFile) => {
  add(c, 'news');
  Object.assign(claim(c, 'D-fear'), { unlock: [['event:news']], replaces: ['D-book'] });
};

finds('a proof that an event-opened statement overtakes', (c) => { overtake(c); also(c, 'D-book'); },
  /proof D-book cannot be reached[^,]*fired: news/);
finds('the only breaker of a lie being overtaken', (c) => { overtake(c); claim(c, 'C-asleep').brokenBy = ['D-book']; },
  /lie C-asleep has no reachable breaker[^,]*fired: news/);
finds('what sits behind an event that another blocks', (c) => {
  add(c, 'early', { at: 'now', when: [{ holds: ['C-note'] }] });
  add(c, 'late', { unless: [{ event: 'early' }] });
  prop(c, 'boat').onEvent = 'late';
}, /proof C-rope cannot be reached[^,]*fired: early/);
finds('an unless that lacks what can never be had', (c) => {
  c.clues.push({ id: 'C-never', name: 'Nothing', text: 'Nowhere to be found.' });
  add(c, 'late', { unless: [{ lacks: ['C-never'] }] });
  prop(c, 'boat').onEvent = 'late';
}, /proof C-rope cannot be reached/);
finds('the questions it takes to show somebody something', (c) => {
  c.limits.questions = 1;
  add(c, 'shown', { when: [{ knows: { suspect: 'dev', ids: ['C-note'] } }] });
  add(c, 'again', { when: [{ knows: { suspect: 'chitra', ids: ['C-note'] } }] });
  prop(c, 'boat').onEvent = 'shown';
  prop(c, 'lamp').onEvent = 'again';
}, /cannot all be had within 1 questions/);

/** The death with no lasting prevention to fall back on. */
const bare = (c: CaseFile, unless: Condition[]) => {
  c.events = c.events!.filter((e) => e.id !== 'watch');
  delete c.afterword;
  Object.assign(event(c, 'death'), { when: [{ event: 'threat' }], unless });
};
finds('a guard that comes too late to prevent', (c) => bare(c, [{ guarded: 'bala', round: 99 }]), /no order can prevent death/);
finds('a guard that only counts before the warning', (c) => bare(c, [{ guarded: 'bala', notEvent: 'threat' }]), /no order can prevent death/);
finds('a second trigger that nothing stops', (c) => {
  delete event(c, 'death').unless;
  event(c, 'death').when.push({ round: 1 });
}, /no order can prevent death/);
finds('a death warning that says nothing', (c) => { delete event(c, 'threat').notice; }, /warning threat has no notice/);
finds('a stopper listed after the death it would stop', (c) => {
  delete event(c, 'death').unless;
  const [watch] = c.events!.splice(c.events!.findIndex((e) => e.id === 'watch'), 1);
  c.events!.splice(c.events!.findIndex((e) => e.id === 'death') + 1, 0, watch!);
}, /no order can prevent death/);
test('a condition cannot ask for a guard and a separation at once', () => {
  for (const change of [
    (c: CaseFile) => { event(c, 'death').unless = [{ guarded: 'bala', apart: ['dev', 'asha'] }]; },
    (c: CaseFile) => { c.afterword = [{ when: [{ guarded: 'bala', apart: ['dev', 'asha'] }], text: 'x' }]; },
  ]) {
    assert.ok(referenceErrors(changed(change)).some((e) => /both guarded and apart/.test(e)));
  }
});
for (const field of ['when', 'unless'] as const) {
  finds(`an order read at "now", in ${field}`, (c) => { event(c, 'threat')[field] = [{ guarded: 'dev' }]; }, /reads an order/);
}

test('a death stopped for good through an earlier event needs no unless of its own', () => {
  assert.deepEqual(errors((c) => { delete event(c, 'death').unless; }), []);
});

test('a lead that can only open on a blocked event has nothing to close', () => {
  const blocked = (opens: string[][] | undefined) => errors((c) => {
    add(c, 'early', { at: 'now', when: [{ holds: ['C-note'] }], unless: [{ event: 'late' }] });
    add(c, 'late', { unless: [{ event: 'early' }] });
    c.claims.find((x) => x.id === 'D-book')!.unlock = [['event:late']];
    c.leads.push({ id: 'l-late', question: 'q', hint: 'h', closes: [['D-book']], ...(opens ? { opens } : {}) });
  }).filter((e) => /l-late/.test(e));
  assert.deepEqual(blocked([['event:late']]), []);
  assert.ok(blocked(undefined).length, 'open from the start, it must close');
  assert.ok(blocked([['event:late'], ['C-note']]).length, 'another way in, so it must close');
});

test('a lead is excused only when the blocker cannot come too late', () => {
  const excused = (early: Partial<CaseEvent>, late: Partial<CaseEvent> = {}, after = false) => !errors((c) => {
    const events: [string, Partial<CaseEvent>][] = [['early', early], ['late', { ...late, unless: [{ event: 'early' }] }]];
    for (const [id, more] of after ? events.reverse() : events) add(c, id, more);
    prop(c, 'boat').untilEvent = 'early';
    c.leads.push({ id: 'l-late', question: 'q', hint: 'h', closes: [['C-rope']], opens: [['event:late']] });
  }).some((e) => /l-late/.test(e));
  assert.ok(!excused({ when: [{ round: 3 }] }), 'late fires first, and the lead is left open');
  assert.ok(excused({ when: [{ round: 1 }] }, { when: [{ round: 3 }] }));
  assert.ok(excused({ when: [{ holds: ['C-note'] }] }, { when: [{ holds: ['C-note', 'C-wick'] }] }));
  assert.ok(!excused({ when: [{ round: 1 }] }, { when: [{ round: 3 }] }, true), 'listed after, in the same pass');
  assert.ok(!excused({ when: [{ round: 1 }] }, { at: 'now' }), 'a look comes before the round');
  assert.ok(!excused({ when: [{ round: 1 }], harm: true }), 'a harm may be made to wait');
});

finds('what only two events together take away', (c) => {
  add(c, 'tide');
  prop(c, 'bin').clueIds.push('C-rope');
  prop(c, 'boat').untilEvent = 'tide';
}, /proof C-rope cannot be reached[^:]*fired: (sweep, tide|tide, sweep)/);
finds('a claim closed by an event that takes nothing else', (c) => { claim(c, 'A-jetty').closedBy = 'ledger'; },
  /confession cannot be reached[^,]*fired: ledger/);
finds('a wait longer than the game', (c) => {
  add(c, 'ages', { when: [{ since: { event: 'threat', rounds: 30 } }] });
  prop(c, 'boat').onEvent = 'ages';
}, /cannot all be had within 20 questions/);
finds('a prop after one that never appears', (c) => {
  c.places[1]!.props.unshift({ id: 'tarp', name: 'Tarpaulin', text: 'Stiff.', clueIds: [], onEvent: 'watch' });
  prop(c, 'boat').after = 'tarp';
}, /proof C-rope cannot be reached/);
finds('an event its unless prevents', (c) => {
  add(c, 'late', { unless: [{ holds: ['C-note'] }] });
  prop(c, 'boat').onEvent = 'late';
}, /proof C-rope cannot be reached/);
finds('a gate that takes a second question to show', (c) => {
  c.limits.questions = 1;
  claim(c, 'D-book').unlock = [['C-note', 'C-wick', 'C-rope', 'C-stub']];
  also(c, 'D-book');
}, /cannot all be had within 1 questions/);
finds('a confession over the question limit', (c) => { c.limits.questions = 0; }, /confession cannot be had within 0/);

// --- What no test noticed --------------------------------------------------------

test('a turn lost to a fault leaves the planted word to press', async () => {
  const s = new GameSession({ caseFile: lanternCase(), client: new FakeLlmClient(() => new Error('down')), logger: () => {} });
  s.plant('chitra', 'dev');
  await s.talk('chitra', 'Well?');
  assert.equal(s.snapshot().planted![0]!.fresh, true);
});

test('a story left behind by an event is not passed on, though it was told', () => {
  const c = byEvent();
  const told = turn(c, fresh(c), 'chitra', [], ['C-asleep']);
  const passes = (s: GameState) => messageOptions(c, s, 'chitra').some((o) => o.moves.some((m) => m.claimIds.includes('C-asleep')));
  assert.ok(passes(told));
  assert.ok(!passes(look(c, told, 'drawer')));
});

test('an overheard change of story is still a change of story when its speaker tells it', () => {
  const c = byEvent();
  const state = round(c, look(c, fresh(c), 'drawer'), listen('chitra', 'dev'), [sent('chitra', 'dev', 'C-steps')]);
  assert.ok(offered(c, state, 'chitra').change_story!.includes('C-steps'));
});

test('an overheard statement does not change a face, or count as told in a prompt', () => {
  const c = lanternCase();
  const heard = round(c, turn(c, fresh(c), 'chitra', [], ['C-asleep']), listen('chitra', 'dev'), [sent('chitra', 'dev', 'C-steps')]);
  assert.equal(toPlayerView(c, heard).suspects.find((s) => s.id === 'chitra')!.mood, 'calm');
  const only = round(c, fresh(c), listen('chitra', 'dev'), [sent('chitra', 'dev', 'C-oven')]);
  const q = game.beginQuestion(c, only, 'chitra', []);
  assert.ok(!('yourStoryNow' in buildReplyInput(c, q.state, 'chitra', { question: 'x', shownIds: [], options: q.options })));
});

test('a pair naming or telling the dead is no longer offered', () => {
  const c = changed((x) => { x.plants!.pairs.push({ to: 'dev', about: 'bala' }, { to: 'bala', about: 'dev' }); });
  const pairs = toPlayerView(c, round(c, round(c, look(c, fresh(c), 'drawer')))).plants!.pairs;
  assert.ok(pairs.length && !pairs.some((p) => p.to === 'bala' || p.about === 'bala'));
});

test('what is inside a prop that has gone is gone with it', () => {
  const c = changed((x) => {
    Object.assign(prop(x, 'bin'), { inside: [{ id: 'peel', name: 'Peel', text: 'Orange.', clueIds: [] }] });
  });
  const seen = (s: GameState) => toPlayerView(c, s).places[0]!.props.map((p) => p.id);
  const state = look(c, fresh(c), 'bin');
  assert.ok(seen(state).includes('peel'));
  const after = round(c, round(c, round(c, state)));
  assert.ok(!seen(after).includes('peel'));
  assert.throws(() => game.examine(c, after, 'peel'), /nothing like that/);
});

test('nothing can be planted while a suspect is answering', async () => {
  const s = new GameSession({ caseFile: lanternCase(), client: new FakeLlmClient(), logger: () => {} });
  const answering = s.talk('dev', 'Well?');
  assert.throws(() => s.plant('chitra', 'dev'), /Wait/);
  await answering;
});

test('the server gives no voice to somebody the round has killed', async (t) => {
  const spoken: string[] = [];
  const voice = { ready: true, say: (ref: { suspectId: string }) => spoken.push(ref.suspectId) } as unknown as VoiceService;
  const server = createApp({ client: new FakeLlmClient(), logger: () => {}, casesDir: EVENT_CASES, castDir: FIXTURE_CAST, voice });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(() => server.close());
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  const api = createApi((url, init) => fetch(base + url, init));
  const { view } = await api.create('lantern');
  await api.examine(view.gameId, 'drawer');
  await api.talk(view.gameId, 'bala', 'Well?', []);
  await api.end(view.gameId);
  await api.talk(view.gameId, 'asha', 'Well?', []);
  spoken.length = 0;
  const after = await api.talk(view.gameId, 'bala', 'And?', []);
  assert.deepEqual(after.view.dead, ['bala']);
  assert.deepEqual(spoken, []);
});

test('a round happens, and its events fire, even when nobody could be reached', async () => {
  const c = changed((x) => { event(x, 'sweep').when = [{ round: 1 }]; });
  const client = new FakeLlmClient((_request, input) => (input.task === 'message' ? new Error('down') : undefined));
  const s = new GameSession({ caseFile: c, client, logger: () => {} });
  await s.talk('dev', 'Well?');
  await s.end();
  assert.deepEqual(fired(s.snapshot()), ['sweep']);
});

test('a save cannot say who is dead, or how many words are left, against what happened', () => {
  const c = lanternCase();
  const good = played();
  for (const extra of [{ dead: [] }, { plantsLeft: 1 }, { planted: [] }]) {
    assert.throws(() => checkState(c, { ...structuredClone(good), ...extra }), /damaged/, JSON.stringify(extra));
  }
  for (const field of ['dead', 'plantsLeft'] as const) {
    const without = structuredClone(good);
    delete without[field];
    if (field === 'dead') assert.deepEqual(checkState(c, without).dead, ['bala']);
    else assert.throws(() => checkState(c, without), /damaged/);
  }
  const two = changed((x) => { add(x, 'second', { kind: 'death', dies: 'dev' }); });
  const both = { ...good, dead: ['bala', 'dev'], fired: [...good.fired!, { id: 'second', round: 1 }] };
  assert.throws(() => checkState(two, structuredClone(both)), /damaged/);
});

test('a save cannot have somebody know a word that was never planted', () => {
  const c = lanternCase();
  const state = fresh(c);
  state.suspects.dev!.known['plant:asha'] = { via: 'planted' };
  assert.throws(() => checkState(c, structuredClone(state)), /damaged/);
  state.plantsLeft = c.plants!.count - 1;
  state.planted = [{ to: 'chitra', about: 'dev' }];
  assert.throws(() => checkState(c, structuredClone(state)), /damaged/, 'planted on somebody else');
  state.planted = [{ to: 'dev', about: 'asha' }];
  assert.deepEqual(checkState(c, structuredClone(state)), state);
});

test('a curly apostrophe is the same as a straight one', () => {
  for (const [word, line] of [['keeper\'s boat', 'The keeper’s boat.'], ['keeper’s boat', 'The keeper\'s boat.']] as const) {
    assert.equal(secretProblem(line, [{ words: [word], allow: [] }], () => false), `do not say "${word}"`);
  }
});

test('both terminals refuse the dead without ending the interview, and the turn game takes an order with talk', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'alibi-turn-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const out: string[] = [];
  const run = async (...argv: string[]) => {
    out.length = 0;
    await cliTurn(argv, { dir, casesDir: EVENT_CASES, castDir: FIXTURE_CAST, print: (x) => out.push(x), logger: () => {} });
    return out.join('\n');
  };
  await run('new', 'lantern', '--fake');
  await run('talk', 'asha', 'Well?');
  assert.match(await run('end', '--order', 'guard bala'), /--order goes with talk/);
  assert.match(await run('talk', 'dev', 'Well?', '--order', 'shoot bala'), /guard, apart or listen/);
  await run('talk', 'dev', 'Well?', '--order', 'guard bala');
  assert.match(await run('end'), /finished questioning Dev/);
  assert.equal(JSON.parse(readFileSync(join(dir, 'default.json'), 'utf8')).state.round, 2);

  const c = lanternCase();
  const dead = round(c, round(c, look(c, fresh(c), 'drawer')));
  const s = new GameSession({ caseFile: c, client: new FakeLlmClient(), logger: () => {}, state: turn(c, dead, 'dev', []) });
  let text = '';
  const output = new Writable({ write: (chunk, _encoding, done) => { text += String(chunk); done(); } });
  await runTerminal(s, Readable.from(['talk bala\n']), output);
  assert.match(text, /Bala Sen is dead/);
  assert.equal(s.view.activeSuspectId, 'dev');
});

test('a case whose night was not last night says which, to suspects and player alike', () => {
  const c = lanternCase();
  const later = changed((x) => { x.night = 'Sunday night'; });
  assert.ok(buildSystemPrompt(c, 'dev').includes('All you know of yesterday evening and last night is in your claim notes'));
  assert.equal(buildSystemPrompt(later, 'dev'),
    buildSystemPrompt(c, 'dev').replace('yesterday evening and last night', 'Sunday night and since'));
  assert.equal(toPlayerView(later, fresh(later)).night, 'Sunday night');
  assert.ok(!('night' in toPlayerView(c, fresh(c))));
});

test('night is read as the other short texts are', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'alibi-case-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const loads = (night: unknown) => {
    writeFileSync(join(dir, 'lantern.json'), JSON.stringify({ ...rawLantern(), night }));
    return listCases(dir, () => {}, FIXTURE_CAST).length;
  };
  assert.equal(loads('Sunday night'), 1);
  for (const night of ['', ' ', 5, null]) assert.equal(loads(night), 0, String(night));
});

test('both terminals say what was ordered, until when, and that the evening passes before the next question', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'alibi-turn-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const out: string[] = [];
  const run = async (...argv: string[]) => {
    out.length = 0;
    await cliTurn(argv, { dir, casesDir: EVENT_CASES, castDir: FIXTURE_CAST, print: (x) => out.push(x), logger: () => {} });
    return out.join('\n');
  };
  await run('new', 'lantern', '--fake');
  assert.match(await run('talk', 'asha', 'Well?', '--order', 'guard bala'), /no interview is open[\s\S]*end guard bala/);
  assert.match(await run('end', 'guard', 'bala'), /no interview is open/);
  await run('talk', 'asha', 'Well?');
  assert.match(await run('talk', 'asha', 'And?', '--order', 'guard bala'), /still with Asha Rane/);
  assert.match(await run('talk', 'dev', 'Well?', '--order', 'guard bala'),
    /constable sat with Bala Sen while your back was turned\.[^\n]*new order[\s\S]*passed BEFORE your question to Dev Nair[\s\S]*Dev Nair:/);
  assert.match(await run('talk', 'asha', 'Well?'), /you gave no order for it/);
  assert.match(await run('end', 'apart', 'asha', 'dev'), /Asha Rane and Dev Nair were kept apart while your back was turned\.[^\n]*new order/);

  const s = new GameSession({ caseFile: lanternCase(), client: new FakeLlmClient(), logger: () => {} });
  let text = '';
  const output = new Writable({ write: (chunk, _encoding, done) => { text += String(chunk); done(); } });
  await runTerminal(s, Readable.from(['talk asha\nWell?\ntalk dev\nWell?\ndone listen asha bala\n']), output);
  assert.match(text, /You left Asha Rane with no order/);
  assert.match(text, /listened to Asha Rane and Bala Sen while your back was turned\.[^\n]*new order/);
});

test('a warning is followed by one line, and how to order is said once an interview', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'alibi-turn-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const out: string[] = [];
  const run = async (...argv: string[]) => {
    out.length = 0;
    await cliTurn(argv, { dir, casesDir: EVENT_CASES, castDir: FIXTURE_CAST, print: (x) => out.push(x), logger: () => {} });
    return out.join('\n');
  };
  const drawerIn = lanternCase().places.find((p) => p.props.some((x) => x.id === 'drawer'))!.id;
  await run('new', 'lantern', '--fake');
  assert.match(await run('talk', 'asha', 'Well?'), /To give an order as you finish/);
  assert.doesNotMatch(await run('talk', 'asha', 'And?'), /To give an order|time passes first/);
  await run('go', drawerIn);
  assert.match(await run('examine', 'drawer'), /WARNING: [^\n]*\nIf you go to somebody else now, time passes first\./);
  assert.doesNotMatch(await run('talk', 'asha', 'So?'), /time passes first/, 'the warning is not new');

  const s = new GameSession({ caseFile: lanternCase(), client: new FakeLlmClient(), logger: () => {} });
  let text = '';
  const output = new Writable({ write: (chunk, _encoding, done) => { text += String(chunk); done(); } });
  await runTerminal(s, Readable.from(['look drawer\ntalk asha\nWell?\ntalk asha\n']), output);
  assert.match(text, /WARNING: [^\n]*\nTo give an order about it/);
  assert.equal(text.match(/When you finish: done/g)!.length, 1);
});

test('validate-case refuses a plant that nothing depends on', () => {
  const idle = (change: (c: CaseFile) => void) => errors(change).filter((e) => /can have no effect/.test(e));
  const drop = (c: CaseFile, ...ids: string[]) => { c.events = c.events!.filter((e) => !ids.includes(e.id)); };
  assert.deepEqual(idle(() => {}), []);
  assert.match(idle((c) => drop(c, 'asha-heard'))[0]!, /planting chitra on asha/);
  assert.match(idle((c) => drop(c, 'dev-heard'))[0]!, /planting asha on dev/);
  assert.match(idle((c) => { claim(c, 'C-loan').unlock = [['C-note']]; })[0]!, /planting dev on chitra/);
  // A statement of somebody else does not count, and nor does a remark after the end.
  assert.equal(idle((c) => { claim(c, 'C-loan').speakerId = 'asha'; }).length, 1);
  assert.equal(idle((c) => {
    drop(c, 'asha-heard');
    c.afterword = [{ when: [{ planted: { to: 'asha', about: 'chitra' } }], text: 'x' }];
  }).length, 1);
  // Either side of an event's conditions will do.
  assert.deepEqual(idle((c) => {
    drop(c, 'asha-heard');
    event(c, 'sweep').unless = [{ planted: { to: 'asha', about: 'chitra' } }];
  }), []);
});

test('a plant refused for an open interview says how to do it', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'alibi-turn-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const out: string[] = [];
  const run = async (...argv: string[]) => {
    out.length = 0;
    const code = await cliTurn(argv, { dir, casesDir: EVENT_CASES, castDir: FIXTURE_CAST, print: (x) => out.push(x), logger: () => {} });
    return { code, text: out.join('\n') };
  };
  assert.match((await run('help')).text, /with no\s+interview open, or during one with that same suspect/);
  await run('new', 'lantern', '--fake');
  await run('talk', 'asha', 'Well?');
  const refused = await run('plant', 'chitra', 'dev');
  assert.equal(refused.code, 1);
  assert.match(refused.text, /still questioning Asha Rane[\s\S]*Type "end" \(or "end <order>"\), then "plant chitra dev"/);
  await run('end');
  assert.equal((await run('plant', 'chitra', 'dev')).code, 0);
});

test('a planted statement passed over for evidence comes out at the next question without any', () => {
  const c = lanternCase();
  const before = fresh(c);
  before.notebook.clueIds.push('C-ash');
  const planted = game.plant(c, before, 'chitra', 'dev');
  const shown = turn(c, planted, 'chitra', ['C-ash'], ['C-steps']);
  assert.ok(offered(c, shown, 'chitra').share!.includes('C-loan'), 'still on offer');
  assert.equal(shown.planted![0]!.fresh, true);
  // In a later interview too.
  for (const state of [shown, round(c, shown)]) {
    const q = game.beginQuestion(c, state, 'chitra', []);
    assert.deepEqual(q.options, [{ move: 'share', claimIds: ['C-loan'] }]);
    const answered = game.applyReply(c, q.state, 'chitra', 'q', [], { line: 'ok', move: 'share', claimIds: ['C-loan'] });
    assert.equal(answered.planted![0]!.fresh, undefined);
  }
});

test('only an answer a planted word takes is asked to answer the question too', () => {
  const c = lanternCase();
  const before = fresh(c);
  before.notebook.clueIds.push('C-ash');
  const now = (state: GameState, shownIds: string[]) => {
    const q = game.beginQuestion(c, state, 'chitra', shownIds);
    return String(buildReplyInput(c, q.state, 'chitra', { question: 'Well?', shownIds, options: q.options }).now);
  };
  const asked = /answer what the inspector actually asked too/;
  const planted = game.plant(c, before, 'chitra', 'dev');
  assert.match(now(planted, []), asked);
  assert.doesNotMatch(now(planted, ['C-ash']), asked);
  assert.doesNotMatch(now(before, ['C-ash']), asked);
  assert.doesNotMatch(now(before, []), asked);
});

test('an event at "now" that reads a planted word fires as it is planted, and both ways of seeing it say so', async () => {
  const c = changed((x) => {
    add(x, 'heard', { at: 'now', when: [{ planted: { to: 'chitra', about: 'dev' } }], notice: 'A pot is dropped.' });
    add(x, 'known', { at: 'now', when: [{ knows: { suspect: 'chitra', ids: ['plant:dev'] } }], notice: 'A door slams.' });
  });
  const state = game.plant(c, fresh(c), 'chitra', 'dev');
  assert.deepEqual(state.fired, [{ id: 'heard', round: 1 }, { id: 'known', round: 1 }]);
  assert.deepEqual(toPlayerView(c, state).notices.map((n) => n.text), ['A pot is dropped.', 'A door slams.']);

  const s = new GameSession({ caseFile: c, client: new FakeLlmClient(), logger: () => {} });
  let text = '';
  const output = new Writable({ write: (chunk, _encoding, done) => { text += String(chunk); done(); } });
  await runTerminal(s, Readable.from(['talk chitra\nplant dev\n']), output);
  assert.match(text, /has named them\.\n\* A pot is dropped\./);
});

test('a suspect may be typed by the name on their card, and a replaced thing by its old id', () => {
  const view = toPlayerView(lanternCase(), fresh());
  assert.equal(suspectRef(view, 'Asha'), 'asha');
  assert.equal(suspectRef(view, 'asha rane'), 'asha');
  assert.equal(suspectRef(view, 'nobody'), 'nobody');
  const renamed = structuredClone(view);
  renamed.suspects.find((s) => s.id === 'chitra')!.name = 'Meena Rao';
  assert.equal(suspectRef(renamed, 'meena'), 'chitra');
  assert.equal(suspectRef(view, 'meena'), 'meena', 'not a name shown yet');
  assert.equal(replacement([{ id: 'bin-empty' }, { id: 'boat' }], 'bin'), 'bin-empty');
  assert.equal(replacement([{ id: 'bin-empty' }, { id: 'bin-lid' }], 'bin'), undefined);
  assert.equal(replacement([{ id: 'binder' }], 'bin'), undefined);
});

test('the turn game takes a name, follows a replaced thing and lists what is there', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'alibi-turn-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const out: string[] = [];
  const run = async (...argv: string[]) => {
    out.length = 0;
    await cliTurn(argv, { dir, casesDir: EVENT_CASES, castDir: FIXTURE_CAST, print: (x) => out.push(x), logger: () => {} });
    return out.join('\n');
  };
  await run('new', 'lantern', '--fake');
  assert.match(await run('talk', 'Asha', 'Well?'), /Asha Rane:/);
  assert.match(await run('plant', 'Chitra', 'Dev'), /still questioning Asha Rane/);
  assert.match(await run('examine', 'nothing-here'), /nothing like that to look at\. Here you can examine: \S/);
});
