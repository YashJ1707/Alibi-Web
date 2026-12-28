// The end of a case: the confession heard out in the room, the closing scene and the report.
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { act as react } from 'react';
import type { PlayerView } from '../../engine/view.ts';
import { fixtureSession } from '../../testing/fixture.ts';
import { ApiError } from '../src/api.ts';
import type { Answer } from '../src/api.ts';
import { act } from '../src/game.ts';
import type { Frame, SpeechDriver } from '../src/speaking.ts';
import { initialState, reducer } from '../src/state.ts';
import type { Action, Notice, Pending, UiState } from '../src/state.ts';
import { browser } from './page.ts';
import type { Node } from './page.ts';

let web: Awaited<ReturnType<typeof browser>>;
let reduced = false;
const keys = new Set<(e: object) => void>();
before(async () => {
  web = await browser();
  const matchMedia = () => ({ get matches() { return reduced; }, addEventListener() {}, removeEventListener() {} });
  Object.assign(globalThis, { matchMedia, HTMLElement: class {} });
  Object.assign(window, {
    matchMedia,
    addEventListener: (type: string, run: (e: object) => void) => { if (type === 'keydown') keys.add(run); },
    removeEventListener: (type: string, run: (e: object) => void) => { if (type === 'keydown') keys.delete(run); },
  });
});
after(() => web.close());

/** A key at the window; says whether anything stopped what the browser would have done with it. */
async function press(key: string, more: object = {}) {
  let prevented = false;
  await react(async () => keys.forEach((run) => run({ key, target: null, repeat: false, preventDefault: () => { prevented = true; }, ...more })));
  return prevented;
}

const LINE = 'It was me. I could not let it be found.';
const playing = fixtureSession().s.view;
const who = playing.suspects.find((s) => s.id === 'dev')!;
const short = who.name.split(' ')[0]!;
const answerOf = (view: PlayerView): Answer => ({ view, wrongAccusationCost: 1, testMode: false, voiceReady: false, listenReady: false });
const note = (id: number, kind: Notice['kind'], text: string): Notice => ({ id, kind, text });
const confession = note(2, 'confession', `${short} has confessed.`);

const report = { questionsLeft: 4, questionsTotal: 12, wrongAccusations: 0, keyFound: 3, keyTotal: 4, rank: 'Master detective' as const };
const ending = (change: object = {}): NonNullable<PlayerView['ending']> => ({ how: 'confession', arrested: who.id, report, timeline: [], explain: [], ...change });

/** The view after one more answer from Dev. */
function answered(notices: Notice[], change: Partial<PlayerView> = {}): PlayerView {
  return {
    ...structuredClone(playing), questionsLeft: playing.questionsLeft - 1, activeSuspectId: who.id, notices,
    transcripts: { [who.id]: [{ question: 'Was it you?', shownIds: [], line: LINE, revealedIds: [] }] }, ...change,
  };
}
const confessed = (notices = [confession]) => answered(notices, { status: 'solved', activeSuspectId: null, ending: ending() });

const talk: Pending = { kind: 'talk', suspectId: who.id, question: 'Was it you?', shownIds: [] };
const start: UiState = { ...initialState, view: playing, opened: true, visiting: who.id };
const after_ = (...actions: Action[]) => actions.reduce(reducer, start);

test('a confession is heard in the room; any other end goes to the scene', () => {
  const busy: UiState = { ...start, notebook: true, leads: true, boardOpen: true, news: [{ id: 'a', question: 'Who?', closed: false }] };
  const room = [{ type: 'pending', pending: talk }, { type: 'done', answer: answerOf(confessed()) }].reduce((s, a) => reducer(s, a as Action), busy);
  assert.deepEqual([room.finale, room.visiting, room.notebook, room.leads, room.boardOpen, room.news], ['room', who.id, false, false, false, []]);
  assert.deepEqual(room.fresh, [confession]);

  for (const status of ['solved', 'failed'] as const) {
    const over = answered([], { status, ending: ending({ how: status === 'solved' ? 'accusation' : null }) });
    const state = after_({ type: 'pending', pending: { kind: 'accuse' } }, { type: 'done', answer: answerOf(over) });
    assert.equal(state.finale, 'scene', status);
  }
  assert.equal(after_({ type: 'pending', pending: talk }, { type: 'done', answer: answerOf(answered([])) }).finale, null);
  // The reply that ended it was lost and the page reloaded: the next question, to someone else, finds it over.
  const other = after_({ type: 'pending', pending: { ...talk, suspectId: 'asha' } }, { type: 'failed', message: 'Over.', answer: answerOf(confessed()) });
  assert.equal(other.finale, 'scene');
});

test('into custody, past the scene, and watched again; a reload goes to the report', () => {
  const room = after_({ type: 'pending', pending: talk }, { type: 'done', answer: answerOf(confessed()) });
  const scene = reducer(room, { type: 'takeIn' });
  assert.deepEqual([scene.finale, scene.fresh], ['scene', []]);
  const done = reducer(scene, { type: 'finaleDone' });
  assert.equal(done.finale, null);
  assert.equal(reducer(done, { type: 'watchAgain' }).finale, 'scene');
  assert.equal(reducer(start, { type: 'watchAgain' }).finale, null, 'nothing to watch while playing');
  assert.equal(reducer(room, { type: 'loaded', answer: answerOf(confessed()), opened: true }).finale, null);
  assert.equal(reducer(room, { type: 'reset' }).finale, null);
});

test('an end whose reply was lost on the way is still seen', async () => {
  const run = async (pending: Pending, view: PlayerView) => {
    let state = start;
    await act({
      api: { get: async () => answerOf(view) } as never, store: { getItem: () => null, setItem: () => {}, removeItem: () => {} },
      tab: { getItem: () => null, setItem: () => {}, removeItem: () => {} },
      dispatch: (a) => { state = reducer(state, a); },
    }, 'g', pending, async () => { throw new ApiError('No luck.', 500); });
    return state;
  };
  const room = await run(talk, confessed());
  assert.deepEqual([room.finale, room.error, room.fresh], ['room', null, [confession]]);
  const scene = await run({ kind: 'accuse' }, answered([], { status: 'failed', ending: ending({ how: null, arrested: null }) }));
  assert.deepEqual([scene.finale, scene.error], ['scene', null]);
});

/** The whole page with a question to Dev on its way, and a voice that is played by hand. */
async function asked(change: Partial<UiState> = {}) {
  let state: UiState = { ...after_({ type: 'pending', pending: talk }), ...change };
  let frame: (f: Frame) => void = () => {};
  const voice: SpeechDriver = {
    start: (line, onFrame) => {
      frame = onFrame;
      onFrame({ chars: 0, mouth: 'rest', speaking: true });
      return { skip: () => onFrame({ chars: line.length, mouth: 'rest', speaking: false }), stop: () => {} };
    },
  };
  const calls: string[] = [];
  const stamps: string[] = [];
  const actions = new Proxy({}, { get: (_, name) => () => calls.push(String(name)) });
  const audio = { muted: false, onMute: () => {}, onMouth: () => {}, onWalk: () => {}, voice, voiceOn: true, onStamp: (kind: string) => stamps.push(kind) };
  const run = await web.show('/src/components/Game.tsx', 'Game', { state, actions, audio });
  const find = (selector: string) => run.box.querySelectorAll(selector).map((n) => n.textContent);
  return {
    ...run, calls, stamps, find,
    custody: () => run.names().includes(`Take ${short} into custody`),
    drama: () => find('.drama strong'),
    live: () => run.box.querySelector('.talk .sr-only[aria-live="polite"]')!.textContent,
    answer: async (view: PlayerView, more: Partial<UiState> = {}) => {
      state = { ...reducer(state, { type: 'done', answer: answerOf(view) }), ...more };
      await run.update({ state, actions, audio });
    },
    say: (chars = LINE.length, speaking = false) => react(async () => frame({ chars, mouth: 'rest', speaking })),
  };
}

test('the story stamp waits for the line to end; the broken one does not, and neither falls twice', async (t) => {
  const run = await asked();
  t.mock.timers.enable({ apis: ['setTimeout'] });
  await run.answer(answered([note(1, 'broken', 'It does not hold.'), note(2, 'story', 'Dev changes the story.')]));
  assert.deepEqual(run.drama(), ['It does not fit']);
  assert.deepEqual(run.find('.notice'), ['It does not hold.']);
  await run.say(5, true);
  assert.doesNotMatch(run.live(), /changes the story/);
  assert.deepEqual(run.find('.notice'), ['It does not hold.']);

  // The line ends while the first stamp is still up: the second waits its turn.
  await run.say();
  assert.deepEqual(run.drama(), ['It does not fit']);
  assert.deepEqual(run.find('.notice'), ['It does not hold.', 'Dev changes the story.']);
  assert.match(run.live(), /changes the story/);
  await react(async () => t.mock.timers.tick(2200));
  assert.deepEqual(run.drama(), ['The story changes']);
  await react(async () => t.mock.timers.tick(2200));
  assert.deepEqual(run.drama(), []);
  assert.deepEqual(run.stamps, ['broken', 'story']);
  await run.close();
});

test('the confession is heard out, stamped and stays, and only then is there a way on', async (t) => {
  const run = await asked();
  t.mock.timers.enable({ apis: ['setTimeout'] });
  await run.answer(confessed());
  const button = `Take ${short} into custody`;
  await run.say(5, true);
  assert.deepEqual([run.drama(), run.find('.notice'), run.stamps], [[], [], []]);
  assert.doesNotMatch(run.live(), /confessed/);
  assert.ok(!run.names().includes(button));
  assert.equal(run.box.querySelector('.composer'), null, 'no question box, starters or microphone');
  for (const off of ['Notebook', 'Board', 'Accuse']) assert.ok(run.names().includes(`${off} (off)`), off);
  assert.ok(!run.names().includes('Step away'));

  // All of it on show is not yet all of it said.
  await run.say(LINE.length, true);
  assert.deepEqual(run.drama(), []);

  assert.equal(await press(' '), true, 'the key that skips the line must not also press what appears');
  assert.deepEqual(run.drama(), ['Confession']);
  assert.match(run.find('.drama span')[0]!, /has confessed/);
  assert.match(run.live(), /has confessed/);
  assert.equal(run.focused(), button);
  await react(async () => t.mock.timers.tick(60_000));
  assert.deepEqual(run.drama(), ['Confession'], 'it stays');
  assert.deepEqual(run.stamps, ['confession']);
  assert.deepEqual(run.calls.filter((c) => c === 'takeIn'), []);
  await run.press(button, 2);
  assert.deepEqual(run.calls.filter((c) => c === 'takeIn'), [], 'nor the second half of a double click');
  await run.press(button);
  assert.deepEqual(run.calls.filter((c) => c === 'takeIn'), ['takeIn']);
  await run.close();
});

test('the button comes with the confession stamp, not while another stamp is still up', async (t) => {
  const run = await asked();
  t.mock.timers.enable({ apis: ['setTimeout'] });
  await run.answer(confessed([note(1, 'broken', 'It does not hold.'), confession]));
  await run.say();
  assert.deepEqual([run.drama(), run.custody()], [['It does not fit'], false]);
  await react(async () => t.mock.timers.tick(2199));
  assert.equal(run.custody(), false);
  await react(async () => t.mock.timers.tick(1));
  assert.deepEqual([run.drama(), run.custody()], [['Confession'], true]);
  assert.equal(run.focused(), `Take ${short} into custody`);
  await run.close();
});

test('without movement the words are all there at once, but the stamp still waits for the voice', async () => {
  reduced = true;
  const run = await asked();
  await run.answer(confessed());
  await run.say(3, true);
  assert.ok(run.box.querySelector('.say')!.textContent.includes(LINE));
  assert.deepEqual([run.drama(), run.stamps, run.custody()], [[], [], false]);
  await run.say();
  assert.deepEqual([run.drama(), run.custody()], [['Confession'], true]);
  await run.close();
  reduced = false;
});

test('hearing the confession again takes nothing back', async () => {
  const run = await asked({ voiceReady: true });
  await run.answer(confessed(), { voiceReady: true });
  await run.say();
  await run.press('Hear again');
  await run.say(3, true);
  assert.deepEqual([run.drama(), run.custody(), run.find('.notice').length], [['Confession'], true, 1]);
  assert.match(run.live(), /has confessed/);
  assert.deepEqual(run.stamps, ['confession']);
  await run.close();
});

test('nothing is held out or slipped in behind a confession', async () => {
  const run = await asked();
  const view = confessed();
  view.transcripts[who.id]![0]!.revealedIds = [view.notebook.clues.find((c) => c.exhibit)!.id];
  // A slip that was somehow still waiting.
  await run.answer(view, { news: [{ id: 'a', question: 'Who?', closed: false }] });
  await run.say();
  assert.deepEqual(run.find('.given'), []);
  assert.deepEqual(run.find('.lead-news'), []);
  await run.close();
});

/** The drawing as written out, without the ids that differ from one mounting to the next. */
const drawing = (box: Node) => box.querySelector('.finale-scene')!.all()
  .map((n) => [n.nodeName, n.text, ...[...n.attributes].filter(([k, v]) => k !== 'id' && !v.includes('url(#')).map((a) => a.join('='))].join(' '))
  .join('\n');

test('the scene draws the one who was arrested', async () => {
  const [first, second] = [playing.suspects[0]!, playing.suspects.find((s) => s.look !== playing.suspects[0]!.look)!];
  const view = answered([], { status: 'solved', ending: ending({ arrested: second.id }) });
  const finale = await web.show('/src/components/Finale.tsx', 'Finale', { view, onDone() {} });
  const drawn = drawing(finale.box);
  await finale.close();
  const sceneOf = async (s: typeof first) => {
    const run = await web.show('/src/finale/Scene.tsx', 'FinaleScene', { caseId: view.caseId, how: 'confession', look: s.look, name: s.name });
    const out = drawing(run.box);
    await run.close();
    return out;
  };
  assert.equal(drawn, await sceneOf(second));
  assert.notEqual(drawn, await sceneOf(first));
});

test('the game hands the scene its sounds', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const heard: string[] = [];
  const state: UiState = { ...start, view: confessed(), finale: 'scene' };
  const audio = { muted: false, onMute() {}, onMouth() {}, onWalk() {}, onCue: (s: string) => heard.push(s) };
  const run = await web.show('/src/components/Game.tsx', 'Game', { state, actions: {}, audio });
  await react(async () => t.mock.timers.tick(8000));
  assert.equal(heard[0], 'signature');
  await run.close();
});

/** The finale on its own, noting what it asks for. */
async function scene(how: 'confession' | 'accusation' | null) {
  const view = answered([], { status: how ? 'solved' : 'failed', ending: ending({ how, arrested: how ? who.id : null }) });
  const heard: string[] = [];
  let done = 0;
  const run = await web.show('/src/components/Finale.tsx', 'Finale', { view, onCue: (s: string) => heard.push(s), onDone: () => { done++; } });
  return { ...run, heard, done: () => done, words: () => run.box.querySelector('[aria-live="polite"]')!.textContent };
}

test('each scene plays its sounds and words, then goes to the report', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const wanted = [
    ['confession', 'signature', /A full confession.*taken into custody\..*confessed\./],
    ['accusation', 'stamp', /The accusation holds.*taken into custody\..*charged\./],
    [null, 'door', /^The case goes coldUnsolved\.$/],
  ] as const;
  for (const [how, first, words] of wanted) {
    const run = await scene(how);
    assert.equal(run.focused(), 'The end of the case', 'the keyboard is not on Skip');
    await react(async () => t.mock.timers.tick(8000));
    assert.equal(run.heard[0], first);
    assert.equal(run.heard.at(-1), 'seal');
    assert.match(run.words(), words);
    assert.equal(run.done(), 0, 'the last picture is held');
    await react(async () => t.mock.timers.tick(2500));
    assert.equal(run.done(), 1);
    await run.close();
  }
});

test('the scene is skipped by button or Escape, and leaving it takes its timers with it', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const run = await scene('confession');
  await run.press('Skip', 2);
  assert.equal(run.done(), 0, 'a double click carried over');
  await press('Escape', { repeat: true });
  assert.equal(run.done(), 0);
  await run.press('Skip');
  await press('Escape');
  assert.equal(run.done(), 2);
  await run.close();
  t.mock.timers.tick(60_000);
  assert.deepEqual([run.done(), run.heard, keys.size], [2, [], 0]);
});

test('without movement the last picture waits for the player', async (t) => {
  reduced = true;
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const run = await scene('accusation');
  await react(async () => t.mock.timers.tick(60_000));
  assert.deepEqual([run.done(), run.heard], [0, []]);
  assert.match(run.words(), /charged/);
  await run.press('Read the report');
  assert.equal(run.done(), 1);
  await run.close();
  reduced = false;
});

test('the report says how each case ended, and offers the scene again', async () => {
  const show = async (status: 'solved' | 'failed', change: object) => {
    const view = answered([], { status, ending: ending(change) });
    let again = 0;
    const run = await web.show('/src/components/Ending.tsx', 'Ending', { view, board: null, onBoard() {}, onArrange() {}, onNew() {}, onWatch: () => { again++; } });
    const text = run.box.textContent;
    await run.press('Watch again');
    assert.equal(again, 1);
    await run.close();
    return text;
  };
  const won = await show('solved', {});
  assert.match(won, new RegExp(`Case solved.*${short} confessed\\.`));
  assert.match(won, /4 of 12 questions left.*No wrong accusations.*3 of 4 pieces of key evidence found.*Master detective/);
  const charged = await show('solved', { how: 'accusation', report: { ...report, questionsLeft: 1, questionsTotal: 1, wrongAccusations: 1, keyFound: 1, keyTotal: 1, rank: 'Constable' } });
  assert.match(charged, new RegExp(`${short} was charged\\. The accusation holds\\.`));
  assert.match(charged, /1 of 1 question left.*1 wrong accusation.*1 of 1 piece of key evidence found.*Constable/);
  const lost = await show('failed', { how: null, arrested: null, report: { ...report, wrongAccusations: 2, rank: null } });
  assert.match(lost, /The case goes cold.*2 wrong accusations/);
  assert.doesNotMatch(lost, /Rank|confessed/);
});
