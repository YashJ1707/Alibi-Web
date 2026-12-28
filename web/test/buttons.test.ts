// Every button on every screen, found by its name and pressed. The last test fails for any
// button in web/src/components that nothing here presses.
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import type { PlayerView } from '../../engine/view.ts';
import { fixtureSession } from '../../testing/fixture.ts';
import { addNote, firstBoard, join, place, writeNote } from '../src/board/board.ts';
import type { Board } from '../src/board/board.ts';
import { itemsOf } from '../src/board/items.ts';
import { createActions } from '../src/actions.ts';
import type { Api } from '../src/api.ts';
import { initialState, reducer } from '../src/state.ts';
import type { UiState } from '../src/state.ts';
import { browser } from './page.ts';

let web: Awaited<ReturnType<typeof browser>>;
before(async () => { web = await browser(); });
after(() => web.close());

const view = (change: (v: PlayerView) => void = () => {}) => {
  const v = structuredClone(fixtureSession().s.view);
  change(v);
  return v;
};
const [asha, bela] = view().suspects.map((s) => s.id) as [string, string];
const clue = view().notebook.clues.find((c) => c.exhibit)!;
const drawnBoard = (v: PlayerView) => firstBoard(itemsOf(v).map((x) => x.id));

/** The whole page in some state. What is asked of the game is written down; only the board is really changed. */
async function game(change: Partial<UiState>, first: Partial<PlayerView> = {}) {
  const calls: string[] = [];
  let state: UiState = { ...initialState, view: { ...view(), ...first }, opened: true, ...change };
  const say = (name: string) => (...args: unknown[]) => {
    calls.push([name, ...args.filter((a) => typeof a !== 'object')].join(' '));
    if (name === 'arrange') state = { ...state, board: args[0] as Board };
  };
  const actions = new Proxy({}, { get: (_, name) => say(String(name)) });
  const audio = { muted: false, onMute: say('mute'), onMouth: () => {}, onWalk: () => {}, voiceOn: true, onVoice: say('voice') };
  const props = () => ({ state, actions, audio });
  const screen = await web.show('/src/components/Game.tsx', 'Game', props());
  return {
    ...screen,
    calls,
    board: () => state.board!,
    /** Presses each in turn and says what the game was asked for. */
    press: async (...names: string[]) => {
      calls.length = 0;
      for (const name of names) {
        await screen.press(name);
        await screen.update(props());
      }
      return calls.join(', ');
    },
    again: () => screen.update(props()),
  };
}

/** Each button on its own, from the same screen, and what it must ask for. */
async function table(change: Partial<UiState>, rows: Record<string, string>, first: Partial<PlayerView> = {}) {
  for (const [name, asks] of Object.entries(rows)) {
    const run = await game(change, first);
    assert.equal(await run.press(name), asks, name);
    await run.close();
  }
}

test('the header', () => table({ voiceReady: true }, {
  Voice: 'voice', Sound: 'mute', [`Leads: what I still need to know, ${view().leads.filter((l) => !l.closed).length} open`]: 'leads true',
  Notebook: 'notebook true', Board: 'board true', Accuse: 'accusing true', Exit: 'exiting true',
}));

const cases = [{ id: 'one', title: 'One', tagline: 't', basedOn: null }, { id: 'two', title: 'Two', tagline: 't', basedOn: null }];
const unfinished = { id: 'g1', caseId: 'one', title: 'One', questionsLeft: 7 };

test('trying again when the cases cannot be had', () => table({ view: null, error: 'No.' }, { 'Try again': 'retry' }));

test('the menu: each screen, the way back, and Escape', async () => {
  const run = await game({ view: null, cases, records: { one: { rank: 'Inspector', how: 'accusation' }, gone: { rank: null, how: null } }, error: 'That game is gone.' });
  const home = ['New case', 'How to play', 'Settings', 'Case records'];
  assert.deepEqual(run.names(), home, 'no Continue without an unfinished game');
  assert.equal(run.focused(), 'Alibi');
  assert.ok(run.box.textContent.includes('That game is gone.'));
  for (const name of home) {
    await run.press(name);
    assert.equal(run.focused(), name);
    await run.press('Back');
    assert.deepEqual(run.names(), home);
    await run.press(name);
    await run.key('Escape');
    assert.equal(run.focused(), 'Alibi', `Escape from ${name}`);
  }
  await run.press('Case records');
  assert.match(run.box.textContent, /OneInspector, solved by accusationTwoNot played/);
  await run.press('Back');
  await run.press('New case');
  assert.match(run.box.textContent, /Best: Inspector/);
  assert.equal(await run.press('Two'), 'choose two', 'nothing to lose, so nothing to ask');
  await run.close();
});

test('the settings are the sound and voice switches', async () => {
  const run = await game({ view: null, cases });
  await run.press('Settings');
  assert.equal(await run.press('Sound', 'Voice'), 'mute, voice');
  assert.match(run.box.textContent, /when suspect voices are installed/);
  await run.close();
});

test('an unfinished game is offered first, and replacing it asks', async () => {
  const run = await game({ view: null, cases, resume: unfinished });
  assert.equal(run.names()[0], 'Continue');
  assert.match(run.box.textContent, /One, 7 questions left/);
  assert.equal(await run.press('Continue'), 'continueGame g1');
  await run.press('New case');
  assert.equal(await run.press('Two'), '');
  assert.match(run.box.textContent, /Start a new case\?.*unfinished game of One is lost/);
  assert.equal(await run.press('Keep it'), '');
  assert.ok(!run.names().includes('Keep it'));
  await run.press('Two');
  await run.key('Escape');
  assert.ok(!run.names().includes('Keep it'), 'Escape keeps it');
  assert.equal(run.box.querySelector('h1')!.textContent, 'New case', 'and stays on the screen');
  assert.equal(await run.press('Two', 'Start the new case'), 'choose two g1');
  await run.close();
});

test('a game found when a case is chosen is asked about', async () => {
  // The menu did not know of it: the question comes from the state, and either answer puts it away.
  for (const [answer, asks] of [['Keep it', 'stay'], ['Start the new case', 'stay, choose two g1']] as const) {
    const run = await game({ view: null, cases, resume: unfinished, ask: 'two' });
    assert.match(run.box.textContent, /unfinished game of One is lost/);
    assert.equal(await run.press(answer), asks);
    await run.close();
  }
});

test('the case files carry their titles, lines and credits, each with a cover', async () => {
  const listed = [
    { id: 'one', title: 'First case', tagline: 'A line.', basedOn: 'Inspired by a real case' },
    { id: 'haldi-night', title: 'Second case', tagline: 'Another.', basedOn: null },
  ];
  const run = await game({ view: null, cases: listed, error: 'That game is gone.' });
  await run.press('New case');
  assert.deepEqual(run.names(), ['Back', 'First case', 'Second case']);
  assert.match(run.box.textContent, /First case.*A line\..*Inspired by a real case.*Second case.*Another\./);
  assert.equal(run.box.textContent.split('Inspired by').length, 2);
  assert.equal(run.box.querySelectorAll('svg.cover').length, 2, 'a case nobody has drawn has a cover too');
  assert.match(run.box.textContent, /That game is gone\./);
  await run.close();
});

test('the menu rains on the window, and stops when it is gone', async () => {
  const heard: unknown[] = [];
  const actions = new Proxy({}, { get: () => () => {} });
  const audio = { muted: false, onMute: () => {}, onMouth: () => {}, onWalk: () => {}, onAmbience: (...a: unknown[]) => void heard.push(a) };
  const run = await web.show('/src/components/Game.tsx', 'Game', { state: { ...initialState, cases }, actions, audio });
  assert.deepEqual(heard, [['rain', 0.5]]);
  await run.close();
  assert.deepEqual(heard.at(-1), [null]);
});

test('the opening', async () => {
  const intro = ['A', 'B'].map((title) => ({ id: title, title, text: 't' }));
  await table({ opened: false }, { 'Main menu': 'toMenu', Skip: 'open' }, { intro });
  // The page here asks for no movement, so there is nothing to pause.
  const run = await game({ opened: false }, { intro });
  assert.equal(await run.press('Next'), '');
  assert.deepEqual(run.names(), ['Back', 'Next', 'Skip']);
  assert.match(run.box.textContent, /1 of 2/);
  assert.equal(run.focused(), 'A', 'the heading of each shot takes the keyboard');
  await run.press('Next');
  assert.deepEqual(run.names(), ['Back', 'Open the case']);
  assert.equal(await run.press('Back'), '');
  assert.ok(run.names().includes('Next'));
  await run.press('Next');
  assert.equal(await run.press('Open the case'), 'open');
  await run.close();
});

test('the opening can be paused where things move', async () => {
  const real = globalThis.matchMedia;
  Object.assign(globalThis, { matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }) });
  try {
    const run = await game({ opened: false }, { intro: [{ id: 'a', title: 'A', text: 't' }] });
    await run.press('Pause');
    assert.ok(run.names().includes('Play'));
    await run.press('Play');
    assert.ok(run.names().includes('Pause'));
    await run.close();
  } finally {
    Object.assign(globalThis, { matchMedia: real });
  }
});

test('the floor plan', async () => {
  const there = view().places.find((p) => p.id !== view().startPlaceId)!;
  const run = await game({});
  const plan = run.names().find((n) => n.endsWith('Show plan'))!;
  assert.equal(await run.press(plan), '');
  assert.ok(run.names().includes(plan.replace('Show', 'Hide')));
  const door = run.names().find((n) => n.startsWith(there.name))!;
  assert.equal(await run.press(door), `go ${there.id}`);
  await run.close();
});

test('news in the room', async () => {
  const notice = { id: 9, kind: 'seen' as const, text: 'News.' };
  await table({ fresh: [notice] }, { 'Carry on': 'dismissFresh' });
  await table({ afterwards: [notice] }, { 'Carry on': 'dismissAfterwards' });
  await table({ error: 'No.' }, { Close: 'dismissFresh' });
});

test('the notebook', async () => {
  await table({ notebook: true }, { Close: 'notebook false', 'Open the evidence board': 'board true' });
  await table({ notebook: true, visiting: asha }, { [`Show Asha this: ${clue.name}`]: `attach ${asha} ${clue.id}` });
  const run = await game({ notebook: true });
  assert.ok(!run.names().includes('Main menu'), 'the header has the one way out');
  await run.close();
});

test('the way out: asking, both answers, Escape, and not while a suspect is answering', async () => {
  await table({ exiting: true }, { 'Keep playing': 'exiting false', 'Exit to main menu': 'toMenu' });
  const run = await game({ exiting: true });
  assert.equal(run.focused(), 'Keep playing');
  assert.match(run.box.textContent, /The case is kept: Continue on the main menu brings it back while the game server is running\./);
  await run.key('Tab');
  assert.equal(run.focused(), 'Exit to main menu');
  await run.key('Tab');
  assert.equal(run.focused(), 'Keep playing', 'Tab stays in the panel');
  run.calls.length = 0;
  await run.key('Escape');
  await run.cancel('dialog');
  assert.deepEqual(run.calls, ['exiting false', 'exiting false']);
  await run.close();

  const talking: UiState['pending'] = { kind: 'talk', suspectId: asha, question: 'q?', shownIds: [] };
  for (const change of [{ visiting: asha, pending: talking }, { board: drawnBoard(view()), boardOpen: true, pending: talking }]) {
    const busy = await game(change);
    assert.ok(busy.names().includes('Exit (off)'));
    await busy.close();
  }
  await table({ board: drawnBoard(view()), boardOpen: true }, { Exit: 'exiting true' });
});

/** The page over the real reducer and actions, with a server that keeps one interview. */
async function playing(change: Partial<UiState>) {
  const said = { question: 'q?', shownIds: [], line: 'Well.', revealedIds: [] };
  const answer = {
    view: view((v) => { v.activeSuspectId = asha; v.transcripts[asha] = [said]; }),
    wrongAccusationCost: 10, testMode: false, voiceReady: true, listenReady: false,
  };
  const kept = () => {
    const data = new Map<string, string>();
    return { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v), removeItem: (k: string) => void data.delete(k) };
  };
  const store = kept();
  const tab = kept();
  store.setItem('alibi.game', JSON.stringify({ id: answer.view.gameId, opened: true }));
  tab.setItem('alibi.here', answer.view.gameId);
  let state: UiState = { ...initialState, view: answer.view, opened: true, voiceReady: true, ...change };
  const api = { get: async () => answer, cases: async () => ({ cases, testMode: false }) } as unknown as Api;
  const actions = createActions({ api, store, tab, dispatch: (a) => { state = reducer(state, a); } }, () => state);
  const voice = { said: 0, stopped: 0 };
  const driver = { start: () => { voice.said++; return { skip: () => {}, stop: () => { voice.stopped++; } }; } };
  const audio = { muted: false, onMute: () => {}, onMouth: () => {}, onWalk: () => {}, voiceOn: true, voice: driver };
  const props = () => ({ state, actions, audio });
  const screen = await web.show('/src/components/Game.tsx', 'Game', props());
  return {
    ...screen,
    voice,
    state: () => state,
    press: async (name: string) => {
      await screen.press(name);
      await new Promise((resolve) => setTimeout(resolve, 10));
      await screen.update(props());
    },
    escape: async () => {
      await screen.key('Escape');
      await screen.update(props());
    },
  };
}

test('staying gives the keyboard back to the Exit button, in the room and on the board', async () => {
  for (const change of [{}, { board: drawnBoard(view()), boardOpen: true }]) {
    const run = await playing(change);
    for (const stay of [() => run.press('Keep playing'), () => run.escape()]) {
      await run.press('Exit');
      assert.equal(run.focused(), 'Keep playing');
      await stay();
      assert.equal(run.state().exiting, false);
      assert.equal(run.focused(), 'Exit');
      assert.equal(run.state().boardOpen, 'boardOpen' in change, 'what was open still is');
    }
    await run.close();
  }
});

test('leaving from an interview or the board stops the voice, and Continue brings the interview back', async () => {
  for (const change of [{}, { board: drawnBoard(view()), boardOpen: true }]) {
    const run = await playing(change);
    if (!run.state().boardOpen) await run.press('Hear again');
    const heard = run.voice.said;
    await run.press('Exit');
    await run.press('Exit to main menu');
    assert.equal(run.state().view, null);
    assert.equal(run.voice.stopped, heard, 'nothing is left speaking');
    await run.press('Continue');
    assert.ok(run.box.querySelector('.talk-screen'));
    assert.match(run.box.textContent, /Well\./);
    assert.equal(run.state().exiting, false);
    await run.close();
  }
});

test('the order for the constable', async () => {
  const first = { orders: ['guard' as const], activeSuspectId: asha };
  const open = { visiting: asha, ordering: 'hall' };
  await table(open, { Cancel: 'cancelOrder' }, first);
  const run = await game(open, first);
  assert.equal(await run.press('Guard one person', 'Bela', 'Confirm'), 'order');
  assert.equal(await run.press('No order', 'Confirm'), 'order ');
  await run.close();
});

test('planting a word', async () => {
  const run = await game({ visiting: asha }, { plants: { left: 1, pairs: [{ to: asha, about: bela }] } });
  assert.equal(await run.press('Plant a word (1 left)', 'Cancel'), '');
  assert.equal(await run.press('Plant a word (1 left)', 'Bela has named Asha', 'Think again'), '');
  assert.equal(await run.press('Bela has named Asha', 'Tell Asha'), `plant ${asha} ${bela}`);
  await run.close();
});

test('the reveal and a death: read on from a talk, then carry on', async () => {
  const reveal = { art: 'none', text: ['A.'] };
  await table({ visiting: bela }, { 'Carry on': 'readOn' }, { reveal });
  await table({ visiting: bela, readOn: true }, { 'Carry on': 'seen reveal' }, { reveal });
  await table({}, { 'Carry on': `seen death:${asha}` }, { dead: [asha] });
  // Where things move the lines are still coming.
  const real = globalThis.matchMedia;
  Object.assign(globalThis, { matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }) });
  try {
    const run = await game({}, { reveal });
    await run.press('Skip');
    assert.ok(run.names().includes('Carry on'));
    await run.close();
  } finally {
    Object.assign(globalThis, { matchMedia: real });
  }
});

test('evidence is enlarged and put back', async () => {
  const run = await game({ notebook: true });
  await run.press(`Look closer: ${clue.name}`);
  assert.ok(run.names().includes('Put it back'));
  await run.press('Put it back');
  assert.ok(!run.names().includes('Put it back'));
  await run.close();
});

test('Tab goes round inside a dialog, whatever it was opened over', async () => {
  const round = async (state: Partial<UiState>, open: (run: Awaited<ReturnType<typeof game>>) => Promise<unknown>, names: string[]) => {
    const run = await game(state);
    await open(run);
    assert.equal(run.focused(), names[0]);
    for (const back of [false, true]) {
      const order = back ? [...names.slice(1).reverse(), names[0]!] : [...names.slice(1), names[0]!];
      for (const name of [...order, ...order]) {
        await run.key('Tab', back);
        assert.equal(run.focused(), name);
      }
    }
    await run.close();
  };
  const closer = `Look closer: ${clue.name}`;
  await round({ view: null, cases, resume: unfinished }, async (run) => { await run.press('New case'); await run.press('Two'); }, ['Keep it', 'Start the new case']);
  await round({ notebook: true }, (run) => run.press(closer), ['Put it back']);
  const v = view();
  const { id } = v.places.flatMap((p) => p.props).find((p) => !p.within)!;
  const at = v.places.find((p) => p.props.some((x) => x.id === id))!.id;
  await round({ at, closeup: { propId: id, point: { x: 1, y: 1 }, found: [clue.id], again: false, inner: null } }, (run) => run.press(closer), ['Put it back']);
  await round({ board: place(drawnBoard(v), `c:${clue.id}`, { x: 10, y: 20 }), boardOpen: true }, async (run) => {
    await run.click(`[data-card="c:${clue.id}"]`);
    await run.press(closer);
  }, ['Put it back']);
});

test('the leads', async () => {
  await table({ leads: true }, { Close: 'leads false' });
  const { question, hint } = view().leads.find((l) => !l.closed)!;
  const run = await game({ leads: true });
  assert.ok(!run.box.textContent.includes(hint!));
  await run.press(`Give me a hint: ${question}`);
  assert.ok(run.box.textContent.includes(hint!));
  await run.press(`Hide the hint: ${question}`);
  assert.ok(!run.box.textContent.includes(hint!));
  await run.close();
});

test('a thing looked at, plain or with things in it', async () => {
  const { places, startPlaceId } = view((v) => {
    const seen = { examined: true, text: 'Seen.' };
    v.places.find((p) => p.id === v.startPlaceId)!.props = [
      { id: 'cup', name: 'Cup', ...seen }, { id: 'box', name: 'Box', ...seen }, { id: 'pin', name: 'Pin', within: 'box', ...seen },
    ];
  });
  for (const propId of ['cup', 'box']) {
    const closeup = { propId, point: { x: 1, y: 1 }, found: [], again: false, inner: null };
    const run = await game({ at: startPlaceId, closeup }, { places });
    assert.equal(run.box.querySelector('.search') !== null, propId === 'box');
    assert.equal(await run.press('Step back'), 'closeup');
    await run.close();
  }
});

test('a talk', async () => {
  const said = { question: 'q?', shownIds: [], line: 'Well.', revealedIds: [] };
  await table({ visiting: asha, attached: { [asha]: [clue.id] }, drafts: { [asha]: ' Well? ' } }, {
    'Show evidence': 'notebook true', 'Step away': 'leave', Ask: `talk ${asha}`,
    [`Do not show: ${clue.name}`]: `attach ${asha} ${clue.id}`,
  });
  const talking = { activeSuspectId: asha, transcripts: { [asha]: [said] } };
  const run = await game({ visiting: asha }, talking);
  const at = view().suspects.find((s) => s.id === asha)!.home;
  assert.equal(await run.press('End interrogation'), `end ${at}`);
  await run.close();

  // The first is one of the suggested questions.
  const fresh = await game({ visiting: bela });
  const suggestion = fresh.names().find((n) => n.endsWith('?'))!;
  assert.equal(await fresh.press(suggestion), `draft ${bela} ${suggestion}`);
  await fresh.close();
});

test('hearing a line again, and putting away what was handed over', async () => {
  let heard = 0;
  const driver = { start: () => { heard++; return { skip: () => {}, stop: () => {} }; } };
  const v = view((x) => {
    x.activeSuspectId = asha;
    x.transcripts[asha] = [{ question: 'q?', shownIds: [], line: 'Take it.', revealedIds: [clue.id] }];
  });
  const calls: string[] = [];
  const props = (state: Partial<UiState>, v: PlayerView) => ({
    view: v, state: { ...initialState, view: v, opened: true, visiting: asha, ...state }, suspect: v.suspects.find((s) => s.id === asha),
    place: 'hall', actions: new Proxy({}, { get: (_, name) => () => calls.push(String(name)) }), voice: driver, canReplay: true,
  });
  const run = await web.show('/src/components/Talk.tsx', 'Talk', props({}, v));
  const once = heard;
  await run.press('Hear again');
  assert.equal(heard, once + 1);
  await run.close();

  const before = { ...v, transcripts: {} };
  const asking = props({ pending: { kind: 'talk', suspectId: asha, question: 'q?', shownIds: [] } }, before);
  const quiet = (p: object) => ({ ...p, voice: undefined, canReplay: false });
  const live = await web.show('/src/components/Talk.tsx', 'Talk', quiet(asking));
  await live.update(quiet(props({}, v)));
  await live.click('.say');
  await live.press('Put it away');
  assert.ok(!live.names().includes('Put it away'));
  await live.close();
});

test('the accusation', async () => {
  const cancel = await game({ accusing: true });
  assert.equal(await cancel.press('Not yet'), 'accusing false');
  await cancel.close();
  const run = await game({ accusing: true });
  const motive = view().motives[0]!.id;
  assert.ok(run.names().includes('Continue (off)'));
  await run.choose(bela);
  await run.choose(motive);
  await run.press('Continue');
  await run.press('Think again');
  assert.ok(run.names().includes('Continue'));
  assert.equal(await run.press('Continue', 'Make the accusation'), `accuse ${bela} ${motive}`);
  await run.close();
});

test('the ending', async () => {
  const over = { status: 'solved' as const, ending: { how: null, arrested: null, report: { questionsLeft: 0, questionsTotal: 0, wrongAccusations: 0, keyFound: 0, keyTotal: 0, rank: null }, timeline: [], explain: [] } };
  await table({}, { 'Look at your board': 'board true', 'Main menu': 'toMenu' }, over);
  const room = await game({ finale: 'room', visiting: asha }, over);
  assert.ok(room.names().includes('Exit (off)'), 'the case is over, and the report has its own way out');
  await room.close();
  await table({ board: drawnBoard(view()), boardOpen: true }, { Close: 'board false' }, over);
  await table({}, { 'Watch again': 'watchAgain' }, over);
  // The page here asks for no movement, so the scene waits to be left.
  await table({ finale: 'scene' }, { 'Read the report': 'finaleDone' }, over);
  const said = { question: 'q?', shownIds: [], line: 'It was me.', revealedIds: [] };
  await table({ finale: 'room', visiting: asha }, { 'Take Asha into custody': 'takeIn' }, { ...over, transcripts: { [asha]: [said] } });
});

test('the bar over the board', async () => {
  const board = drawnBoard(view());
  await table({ board, boardOpen: true }, { Close: 'board false', 'New note': 'arrange', 'Tidy up': 'arrange' });
  const run = await game({ board, boardOpen: true });
  const wall = () => String(run.box.querySelector('.wall')!.style.transform);
  const zoom = () => Number(/scale\((.+)\)/.exec(wall())![1]);
  const start = zoom();
  await run.press('Zoom in');
  assert.ok(zoom() > start);
  await run.press('Zoom out', 'Zoom out');
  assert.ok(zoom() < start);
  await run.press('Fit everything');
  assert.equal(zoom(), start);
  await run.press('Tidy up', 'Undo');
  assert.deepEqual(run.board(), board);
  assert.ok(run.names().includes('Undo (off)'));
  await run.close();
});

test('beside the board: pinning, joining, labels and cutting', async () => {
  const { notebook } = view((v) => {
    v.notebook.claims = ['Slept.', 'Ate.'].map((text) => ({ id: text, speakerId: asha, text, brokenShown: false, retired: false }));
  });
  const run = await game({ board: drawnBoard(view()), boardOpen: true }, { notebook });
  const pins = () => run.names().filter((n) => n.startsWith('Pin up: '));
  const waiting = pins();
  assert.ok(waiting.length > 1);
  await run.press(waiting[1]!);
  assert.deepEqual(pins(), waiting.filter((_, i) => i !== 1));
  await run.press('Pin all of it');
  assert.deepEqual(pins(), []);

  await run.click(`[data-card="p:${asha}"]`);
  await run.press('Join by pressing a card');
  assert.ok(run.names().includes('Never mind'));
  await run.press('Never mind');
  assert.ok(run.names().includes('Join (off)'));
  await run.change('select', `p:${bela}`);
  await run.press('Join');
  assert.deepEqual(run.board().links, [{ a: `p:${asha}`, b: `p:${bela}`, label: '' }]);
  await run.press(run.names().find((n) => n.startsWith('Cut the string'))!);
  assert.deepEqual(run.board().links, []);

  await run.click(`[data-card="p:${asha}"]`);
  await run.press('Back');
  assert.ok(!run.names().includes('Take it down'));
  await run.click(`[data-card="p:${asha}"]`);
  await run.press('Take it down');
  assert.ok(!run.board().cards.some((c) => c.id === `p:${asha}`));
  await run.close();
});

test('evidence on the board is shown to a suspect', async () => {
  const v = view();
  const board = place(drawnBoard(v), `c:${clue.id}`, { x: 10, y: 20 });
  const run = await game({ board, boardOpen: true, attached: { [asha]: [clue.id] } });
  await run.click(`[data-card="c:${clue.id}"]`);
  assert.equal(await run.press('Bela'), `attach ${bela} ${clue.id}`);
  assert.equal(await run.press('Go to Asha'), `visit ${asha} ${v.suspects.find((s) => s.id === asha)!.home}`);
  await run.close();
});

test('undo keeps a note that has been written on, and goes on to what came before it', async () => {
  const run = await game({ board: drawnBoard(view()), boardOpen: true });
  const first = run.board();
  await run.press('Tidy up', 'New note');
  await run.change('textarea', 'Who was up?');
  await run.again();
  await run.press('Undo');
  assert.deepEqual(run.board().notes, { 'n:1': 'Who was up?' });
  assert.deepEqual(run.board().cards.filter((c) => c.id !== 'n:1'), first.cards, 'the tidying was undone instead');
  assert.ok(run.names().includes('Undo (off)'));
  await run.press('New note', 'Undo');
  assert.deepEqual(Object.keys(run.board().notes), ['n:1'], 'an empty one goes');
  await run.close();
});

test('a note is thrown away with its strings', async () => {
  const made = writeNote(addNote(drawnBoard(view()), { x: 1, y: 1 })!.board, 'n:1', 'Hm');
  const run = await game({ board: join(made, 'n:1', `p:${asha}`), boardOpen: true });
  await run.click('[data-card="n:1"]');
  await run.press('Throw the note away');
  assert.deepEqual([run.board().notes, run.board().links], [{}, []]);
  await run.close();
});

test('the microphone button', async () => {
  let presses = 0;
  class Recogniser { start() {} stop() {} abort() {} }
  const run = await web.show('/src/components/Mic.tsx', 'Mic', {
    disabled: false, onText: () => {}, onPress: () => { presses++; }, recogniser: Recogniser, recording: null, store: () => ({ getItem: () => null, setItem: () => {} }),
  });
  // Without a pointer, as a screen reader does it.
  await run.press('Tap to speak', 0);
  assert.equal(presses, 1);
  assert.ok(!run.names().includes('Tap to speak'));
  await run.close();
});

test('no button is left out', () => {
  assert.deepEqual(web.unpressed(), [], 'press these in a test above');
});
