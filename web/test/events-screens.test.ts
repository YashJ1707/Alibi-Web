// Orders, planted words, events, a death and the reveal, played on the lantern case: the real game
// behind the real reducer and actions, with the pages drawn and their buttons pressed.
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { FakeLlmClient } from '../../agents/fake.ts';
import { GameSession } from '../../agents/game.ts';
import type { GivenOrder } from '../../engine/types.ts';
import { lanternCase } from '../../testing/fixture.ts';
import { createActions } from '../src/actions.ts';
import type { Answer, Api } from '../src/api.ts';
import { firstBoard, readBoard } from '../src/board/board.ts';
import { itemsOf } from '../src/board/items.ts';
import { chooseCase, load, openCase } from '../src/game.ts';
import type { Deps, Store } from '../src/game.ts';
import { bySeverity, momentsOf } from '../src/moments.ts';
import { initialState, momentDue, reducer } from '../src/state.ts';
import type { Notice, UiState } from '../src/state.ts';
import { browser } from './page.ts';

let web: Awaited<ReturnType<typeof browser>>;
before(async () => { web = await browser(); });
after(() => web.close());

const memory = (): Store => {
  const data = new Map<string, string>();
  return { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v), removeItem: (k) => void data.delete(k) };
};
const wait = () => new Promise((resolve) => setTimeout(resolve, 15));

/** A game of the lantern case, and a browser with the page on it. */
async function lantern() {
  const session = new GameSession({ caseFile: lanternCase(), client: new FakeLlmClient(), logger: () => {}, gameId: 'g1' });
  const answer = (): Answer => structuredClone({ view: session.view, wrongAccusationCost: 3, testMode: false, voiceReady: false, listenReady: false });
  const orders: (GivenOrder | undefined)[] = [];
  const api = {
    cases: async () => ({ cases: [], testMode: false }),
    create: async () => answer(),
    get: async () => answer(),
    examine: async (_: string, propId: string) => { session.examine(propId); return answer(); },
    talk: async (_: string, id: string, text: string, show: string[]) => { await session.talk(id, text, show); return answer(); },
    end: async (_: string, order?: GivenOrder) => { orders.push(order); await session.end(order); return answer(); },
    plant: async (_: string, to: string, about: string) => { session.plant(to, about); return answer(); },
    accuse: async (_: string, id: string, motive: string) => { session.accuse(id, motive); return answer(); },
  } as unknown as Api;
  const store = memory();
  const tab = memory();
  let state: UiState = initialState;
  const deps: Deps = { api, store, tab, dispatch: (a) => { state = reducer(state, a); }, interludeMs: 0 };
  await chooseCase(deps, 'lantern');
  openCase(deps, 'g1');
  const actions = createActions(deps, () => state);
  let tolls = 0;
  const voice = {
    start: (line: string, onFrame: (f: { chars: number; mouth: 'rest'; speaking: boolean }) => void) => {
      onFrame({ chars: line.length, mouth: 'rest', speaking: false });
      return { skip: () => {}, stop: () => {} };
    },
  };
  const audio = { muted: false, onMute: () => {}, onMouth: () => {}, onWalk: () => {}, voice, onToll: () => { tolls++; } };
  const props = () => ({ state, actions, audio });
  let screen = await web.show('/src/components/Game.tsx', 'Game', props());
  const draw = async () => { await wait(); await screen.update(props()); await screen.update(props()); };
  const run = {
    session, orders, actions, store,
    state: () => state,
    tolls: () => tolls,
    names: () => screen.names(),
    text: () => screen.box.textContent,
    all: (selector: string) => screen.box.querySelectorAll(selector),
    focused: () => screen.focused(),
    press: async (...names: string[]) => { for (const name of names) { await screen.press(name); await draw(); } },
    key: async (key: string) => { await screen.key(key); await draw(); },
    /** What a click in the drawing does. */
    do: async (act: () => void) => { act(); await draw(); },
    look: async (place: string, propId: string) => {
      await run.do(() => actions.go(place));
      await run.do(() => actions.look(propId, { x: 1, y: 1 }));
    },
    ask: async (suspectId: string) => {
      await run.do(() => actions.visit(suspectId, session.view.suspects.find((s) => s.id === suspectId)!.home));
      await screen.change('textarea', 'Where were you?');
      await draw();
      await run.press('Ask');
    },
    /** An interview of one question, ended with an order or none. */
    round: async (who: string, order?: string, ...people: string[]) => {
      await run.ask(who);
      await run.press('End interrogation', order ?? 'No order', ...people, 'Confirm');
    },
    /** A refresh: the page is drawn again from what the browser kept. */
    reload: async () => {
      await screen.close();
      state = initialState;
      await load(deps);
      screen = await web.show('/src/components/Game.tsx', 'Game', props());
      await draw();
    },
    close: () => screen.close(),
  };
  return run;
}

const choices = ['Guard one person', 'Keep two apart', 'Listen in on two', 'No order'];

test('ending an interview asks for an order: the living only, nobody suggested, and Cancel goes back', async () => {
  const run = await lantern();
  await run.ask('asha');
  await run.press('End interrogation');
  for (const name of choices) assert.ok(run.names().includes(name), name);
  assert.ok(run.names().includes('Confirm (off)'));
  assert.equal(run.focused(), 'Guard one person');
  assert.ok(run.all('dialog button').every((b) => b.getAttribute('aria-pressed') !== 'true'), 'nothing is chosen for the player');
  assert.match(run.text(), /A constable stays beside them\..*Neither can pass anything.*notes what passes.*Nothing changes\./);

  await run.press('Guard one person');
  assert.deepEqual(run.all('button.pick').map((b) => b.getAttribute('aria-label')), ['Asha', 'Bala', 'Chitra', 'Dev']);
  await run.press('Asha', 'Bala');
  assert.deepEqual(run.all('button.pick').filter((b) => b.getAttribute('aria-pressed') === 'true').map((b) => b.getAttribute('aria-label')), ['Bala']);
  await run.press('Keep two apart');
  assert.ok(run.names().includes('Confirm (off)'), 'a new order starts with nobody');
  await run.press('Asha', 'Bala', 'Chitra');
  assert.ok(run.names().includes('Confirm'));

  await run.press('Cancel');
  assert.ok(!run.names().includes('No order'));
  assert.ok(run.names().includes('End interrogation'), 'back in the interview');
  await run.press('End interrogation');
  await run.key('Escape');
  assert.ok(!run.names().includes('No order'));
  assert.deepEqual(run.orders, [], 'nothing was sent');

  await run.press('End interrogation', 'Listen in on two', 'Bala', 'Dev', 'Confirm');
  assert.deepEqual(run.orders, [{ kind: 'listen', suspectIds: ['bala', 'dev'] }]);
  assert.match(run.text(), /While your back was turned/);
  assert.ok(run.all('.told-overheard').length > 0, 'what the constable heard looks its own way');
  await run.close();
});

test('an interview with no charged question earns no order, and one keeps it over a refresh', async () => {
  const run = await lantern();
  await run.do(() => run.actions.visit('chitra', 'lodge'));
  await run.press('Plant a word (2 left)', 'Dev has named Chitra', 'Tell Chitra');
  await run.press('End interrogation');
  assert.ok(!run.names().includes('No order'), 'a planted word is not a question');
  assert.deepEqual(run.orders, [undefined]);

  await run.ask('asha');
  await run.reload();
  await run.press('End interrogation');
  assert.ok(run.names().includes('No order'), 'kept by the browser');
  await run.press('No order', 'Confirm');
  assert.deepEqual(run.orders, [undefined, undefined]);
  await run.close();
});

test('a word is planted only after a plain warning, and is shown in the talk as the inspector\'s doing', async () => {
  const run = await lantern();
  await run.do(() => run.actions.visit('chitra', 'lodge'));
  await run.press('Plant a word (2 left)');
  assert.match(run.text(), /Who has named Chitra\?/);
  assert.equal(run.focused(), 'Dev has named Chitra');
  await run.press('Dev has named Chitra');
  assert.match(run.text(), /You will tell Chitra that Dev has named them\.It may be a lie\. It cannot be taken back\./);
  assert.equal(run.focused(), 'Think again');
  await run.press('Think again', 'Cancel');
  assert.equal(run.session.view.plants!.left, 2, 'nothing was said');
  await run.press('Plant a word (2 left)', 'Dev has named Chitra', 'Tell Chitra');
  assert.equal(run.session.view.plants!.left, 1);
  assert.equal(run.all('.deed')[0]!.textContent, 'You tell Chitra that Dev has named them.');
  assert.ok(!run.names().some((n) => n.startsWith('Plant a word')), 'no pair is left for Chitra');
  await run.reload();
  assert.equal(run.all('.deed').length, 1, 'still in the talk after a refresh');
  await run.close();
});

test('the order of a death: the screen first, then warnings, once only, and the dead are done with', async () => {
  const run = await lantern();
  await run.look('lodge', 'drawer');
  assert.ok(!run.text().includes('The note is meant for Bala.') || run.all('.fresh').length === 0, 'not over the close look');
  await run.press('Step back');
  const warning = run.all('.fresh .told-warning')[0]!;
  assert.match(warning.textContent, /^Warning The note is meant for Bala\.$/);
  await run.press('Carry on');

  await run.round('asha');
  await run.press('Carry on');
  await run.round('asha');
  assert.equal(run.all('.death').length, 1);
  assert.match(run.all('.death')[0]!.textContent, /A death.*Bala is found dead in the shed\./);
  assert.equal(run.all('.death .gone').length, 1);
  assert.equal(run.all('.toasts section').length, 0, 'the rest of the turn waits: ' + run.all('.toasts section').map((s) => s.textContent).join());
  assert.equal(run.focused(), 'Carry on');
  assert.equal(run.tolls(), 1);
  await run.key('Escape');
  assert.equal(run.all('.death').length, 1, 'it is not brushed away');
  await run.reload();
  assert.equal(run.all('.death').length, 1, 'a refresh before it is read shows it again');
  await run.press('Carry on');
  assert.equal(run.all('.death').length, 0);
  await run.reload();
  assert.equal(run.all('.death').length, 0, 'and never again after');

  assert.ok(!run.all('.person').some((p) => p.getAttribute('data-person') === 'bala'));
  const shed = run.all('.plan button').find((b) => b.textContent.startsWith('Boat shed'))!;
  assert.doesNotMatch(shed.textContent, /Bala/);
  await run.press('Notebook');
  assert.equal(run.all('.graves .gone').length, 1);
  await run.press('Close');
  await run.press('Accuse');
  const radio = run.all('input').find((n) => n.props.value === 'bala')!;
  assert.ok(radio.attributes.has('disabled'));
  assert.equal(run.all('.who .gone').length, 1);
  await run.press('Not yet', 'Board');
  assert.match(run.all('[data-card="p:bala"]')[0]!.getAttribute('aria-label')!, /dead/);
  assert.equal(run.all('[data-card="p:bala"] .gone').length, 1);
  await run.press('Close');

  await run.ask('asha');
  await run.press('End interrogation', 'Keep two apart');
  assert.deepEqual(run.all('button.pick').map((b) => b.getAttribute('aria-label')), ['Asha', 'Chitra', 'Dev']);
  await run.close();
});

test('the reveal waits for the close look, plays once, and marks the place with something new', async () => {
  const run = await lantern();
  await run.look('lodge', 'lamp');
  await run.press('Step back');
  await run.look('shed', 'boat');
  assert.equal(run.all('.reveal').length, 0, 'the card is read first');
  await run.press('Step back');
  assert.equal(run.all('.reveal').length, 1);
  assert.equal(run.all('.toasts section').length, 0);
  assert.equal(run.tolls(), 1);
  for (const line of run.session.view.reveal!.text) assert.ok(run.text().includes(line));
  assert.equal(run.focused(), 'Carry on');
  await run.press('Carry on');
  assert.match(run.all('.fresh')[0]!.textContent, /An account book is found/);

  const lodge = () => run.all('.plan button').find((b) => b.textContent.startsWith('Lodge room'))!;
  const marks = () => lodge().all().filter((n) => n.getAttribute('class') === 'new');
  assert.equal(marks().length, 1);
  assert.equal(marks()[0]!.getAttribute('aria-label'), 'Something new');
  await run.reload();
  assert.equal(run.all('.reveal').length, 0, 'not again after a refresh');
  assert.equal(marks().length, 1);
  await run.do(() => run.actions.go('lodge'));
  assert.equal(marks().length, 0);
  await run.do(() => run.actions.go('shed'));
  assert.equal(marks().length, 0);
  await run.close();
});

test('a changed card is read from the view everywhere, and an old board still fits', async () => {
  const run = await lantern();
  const old = firstBoard(itemsOf(run.session.view).map((x) => x.id));
  for (let i = 0; i < 3; i++) {
    await run.round('asha');
    await run.press('Carry on');
  }
  await run.press('Board');
  assert.match(run.all('[data-card="p:chitra"]')[0]!.textContent, /Cook and part owner/);
  await run.press('Close');
  await run.do(() => run.actions.visit('chitra', 'lodge'));
  assert.match(run.text(), /Cook and part owner.*She owns a share of the lodge\./);
  const view = run.session.view;
  assert.deepEqual(readBoard(old, itemsOf(view).map((x) => x.id)), old);
  await run.close();
});

test('a moment waits for the answer to be read, and for whatever is open', async () => {
  const run = await lantern();
  await run.ask('asha');
  const view = { ...run.state().view!, reveal: { art: 'x', text: ['A.'] } };
  const talking = { ...run.state(), view };
  assert.equal(momentDue(talking), null);
  assert.equal(momentDue({ ...talking, readOn: true })!.key, 'reveal');
  const room = { ...talking, view: { ...view, activeSuspectId: null }, visiting: null };
  assert.equal(momentDue(room)!.key, 'reveal');
  for (const change of [{ notebook: true }, { boardOpen: true }, { ordering: 'lodge' }, { exiting: true }]) assert.equal(momentDue({ ...room, ...change }), null);
  assert.equal(momentDue({ ...room, view: { ...room.view, status: 'failed' as const } }), null);
  assert.equal(momentDue({ ...room, seen: ['reveal'] }), null);
  assert.deepEqual(momentsOf({ ...view, dead: ['bala'] }, []).map((m) => m.key), ['reveal', 'death:bala']);
  await run.close();
});

test('the one being visited is let go when they die, and a death is listed before a warning', async () => {
  const run = await lantern();
  const view = run.state().view!;
  const visiting = { ...run.state(), visiting: 'bala' };
  const answer = { view: { ...view, dead: ['bala'] }, wrongAccusationCost: 3, testMode: false, voiceReady: false, listenReady: false };
  assert.equal(reducer(visiting, { type: 'done', answer }).visiting, null);
  assert.equal(reducer(visiting, { type: 'failed', message: 'Bala is dead.', answer }).visiting, null);
  const notice = (id: number, kind: Notice['kind']): Notice => ({ id, kind, text: String(id) });
  assert.deepEqual(bySeverity([notice(1, 'seen'), notice(2, 'warning'), notice(3, 'event'), notice(4, 'death')]).map((n) => n.id), [4, 2, 1, 3]);
  await run.close();
});

test('the reveal comes a line at a time where things move, and Skip shows all', async () => {
  const real = globalThis.matchMedia;
  Object.assign(globalThis, { matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }) });
  try {
    const run = await lantern();
    const view = { ...run.state().view!, reveal: { art: 'none', text: ['First line.', 'Second line.'] } };
    let done = 0;
    let tolls = 0;
    const screen = await web.show('/src/components/Moment.tsx', 'MomentScreen', { view, moment: { key: 'reveal' }, onToll: () => tolls++, onDone: () => done++ });
    assert.doesNotMatch(screen.box.textContent, /First line|Second line/);
    assert.deepEqual(screen.names(), ['Skip']);
    await screen.press('Skip');
    assert.match(screen.box.textContent, /First line\.Second line\./);
    assert.deepEqual([screen.names(), screen.focused(), done, tolls], [['Carry on'], 'Carry on', 0, 1]);
    await screen.press('Carry on');
    assert.equal(done, 1);
    await screen.close();
    await run.close();
  } finally {
    Object.assign(globalThis, { matchMedia: real });
  }
});

test('the warning, the road not taken, how to play, and the two older cases as they were', async () => {
  const actions = new Proxy({}, { get: () => () => {} });
  const listed = [{ id: 'a', title: 'A', tagline: 't', basedOn: null, warning: 'Violence.' }, { id: 'b', title: 'B', tagline: 't', basedOn: null }];
  const menu = await web.show('/src/components/Game.tsx', 'Game', { state: { ...initialState, cases: listed }, actions });
  await menu.press('New case');
  assert.equal(menu.box.textContent.split('Content warning:').length, 2);
  await menu.press('Back');
  await menu.press('How to play');
  assert.match(menu.box.textContent, /In some cases you may give a constable an order.*cannot be taken back/);
  await menu.close();

  const run = await lantern();
  const view = run.state().view!;
  const intro = await web.show('/src/components/Game.tsx', 'Game', { state: { ...initialState, view }, actions });
  assert.match(intro.box.textContent, /Content warning: A violent death is described\./);
  await intro.close();

  const ending = { how: null, arrested: null, report: { questionsLeft: 0, questionsTotal: 0, wrongAccusations: 0, keyFound: 0, keyTotal: 0, rank: null }, timeline: [], explain: [] };
  const over = (afterword?: string[]) => ({ ...initialState, opened: true, view: { ...view, status: 'failed' as const, ending: { ...ending, ...(afterword ? { afterword } : {}) } } });
  const page = await web.show('/src/components/Game.tsx', 'Game', { state: over(['The boats were sold.']), actions });
  assert.match(page.box.textContent, /The road not takenThe boats were sold\./);
  await page.update({ state: over(), actions });
  assert.doesNotMatch(page.box.textContent, /road not taken/i);
  await page.close();
  await run.close();
});
