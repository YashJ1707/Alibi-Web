// Every button on every screen, found by its name and pressed. The last test fails for any
// button in web/src/components that nothing here presses.
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import type { PlayerView } from '../../engine/view.ts';
import { fixtureSession } from '../../testing/fixture.ts';
import { addNote, firstBoard, join, place, writeNote } from '../src/board/board.ts';
import type { Board } from '../src/board/board.ts';
import { itemsOf } from '../src/board/items.ts';
import { initialState } from '../src/state.ts';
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
  Notebook: 'notebook true', Board: 'board true', Accuse: 'accusing true',
}));

test('the list of cases, and trying again when it cannot be had', async () => {
  const cases = [{ id: 'one', title: 'One', tagline: 't', basedOn: null }, { id: 'two', title: 'Two', tagline: 't', basedOn: null }];
  await table({ view: null, cases }, { Two: 'choose two' });
  await table({ view: null, error: 'No.' }, { 'Try again': 'retry' });
});

test('the opening', async () => {
  const intro = ['A', 'B'].map((title) => ({ id: title, title, text: 't' }));
  await table({ opened: false }, { 'All cases': 'newGame', Skip: 'open' }, { intro });
  const run = await game({ opened: false }, { intro });
  assert.equal(await run.press('Next'), '');
  assert.deepEqual(run.names(), ['Back', 'Open the case']);
  assert.equal(await run.press('Back'), '');
  assert.ok(run.names().includes('Next'));
  assert.equal(await run.press('Next', 'Open the case'), 'open');
  await run.close();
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
  await table({ notebook: true }, { Close: 'notebook false', 'Open the evidence board': 'board true', 'Other cases': '' });
  await table({ notebook: true, visiting: asha }, { [`Show Asha this: ${clue.name}`]: `attach ${asha} ${clue.id}` });
  const run = await game({ notebook: true });
  await run.press('Other cases');
  assert.equal(await run.press('Stay'), '');
  assert.ok(!run.names().includes('Stay'));
  assert.equal(await run.press('Other cases', 'Leave and lose this game'), 'newGame');
  await run.close();
});

test('evidence is enlarged and put back', async () => {
  const run = await game({ notebook: true });
  await run.press(`Look closer: ${clue.name}`);
  assert.ok(run.names().includes('Put it back'));
  await run.press('Put it back');
  assert.ok(!run.names().includes('Put it back'));
  await run.close();
});

test('Escape in the question about leaving means stay', async () => {
  for (const how of ['key', 'cancel'] as const) {
    const run = await game({ notebook: true });
    await run.press('Other cases');
    if (how === 'key') await run.key('Escape');
    else await run.cancel('.leave');
    assert.deepEqual(run.calls, [], 'nothing asked of the game');
    assert.ok(!run.names().includes('Stay'));
    assert.ok(run.names().includes('Other cases'), 'and the notebook stays open');
    await run.close();
  }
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
  await round({ notebook: true }, (run) => run.press('Other cases'), ['Stay', 'Leave and lose this game']);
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
  await table({}, { 'Look at your board': 'board true', 'New game': 'newGame' }, over);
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
