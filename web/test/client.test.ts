import assert from 'node:assert/strict';
import { test } from 'node:test';
import { detectiveReport } from '../../engine/report.ts';
import type { CaseFile, GameState } from '../../engine/types.ts';
import type { PlayerView } from '../../engine/view.ts';
import { fixtureSession } from '../../testing/fixture.ts';
import { session } from '../../testing/support.ts';
import { ApiError, createApi } from '../src/api.ts';
import type { Answer, Api } from '../src/api.ts';
import { createActions } from '../src/actions.ts';
import { act, chooseCase, continueGame, keepBoard, keepFound, keepPlace, load, openCase, safeStore, savedBoard, toMenu } from '../src/game.ts';
import { RANK_ORDER, readRecords, record } from '../src/records.ts';
import type { Deps, Store } from '../src/game.ts';
import { initialState, reducer, roomOf } from '../src/state.ts';
import type { Action, Pending, UiState } from '../src/state.ts';

const view = (change: (v: PlayerView) => void = () => {}): Answer => {
  const v = session().s.view;
  change(v);
  return { view: v, wrongAccusationCost: 10, testMode: false, voiceReady: false, listenReady: false };
};
const run = (actions: Action[], from: UiState = initialState) => actions.reduce(reducer, from);

/** A tab that is in the saved game g1. */
const here = () => { const tab = memory(); tab.setItem('alibi.here', 'g1'); return tab; };

function memory(): Store & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return { data, getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v), removeItem: (k) => void data.delete(k) };
}

test('the api posts JSON and turns failures into plain messages', async () => {
  const seen: [string, RequestInit | undefined][] = [];
  const api = createApi(async (url, init) => { seen.push([url, init]); return Response.json(view()); });
  await api.talk('g1', 'kusum', 'Hello', ['E9']);
  assert.equal(seen[0]![0], '/api/games/g1/talk');
  assert.equal(seen[0]![1]!.method, 'POST');
  assert.deepEqual(JSON.parse(seen[0]![1]!.body as string), { suspectId: 'kusum', text: 'Hello', showIds: ['E9'] });
  await api.get('g1');
  assert.equal(seen[1]![1], undefined);

  const refused = createApi(async () => Response.json({ error: 'Wait.' }, { status: 409 }));
  await assert.rejects(refused.end('g1'), (e: ApiError) => e.status === 409 && e.message === 'Wait.');
  const down = createApi(async () => { throw new TypeError('fetch failed'); });
  await assert.rejects(down.end('g1'), (e: ApiError) => e.status === 0 && /Could not reach/.test(e.message));
  const garbled = createApi(async () => new Response('<html>', { status: 502 }));
  await assert.rejects(garbled.end('g1'), /Could not reach/);
});

test('a recording is posted as audio/wav and only its words come back', async () => {
  const seen: [string, RequestInit | undefined][] = [];
  const api = createApi(async (url, init) => { seen.push([url, init]); return Response.json({ text: 'Where were you?' }); });
  const wav = new Uint8Array([1, 2, 3]);
  assert.equal(await api.transcribe(wav), 'Where were you?');
  const [url, init] = seen[0]!;
  assert.equal(url, '/api/transcribe');
  assert.equal(init!.method, 'POST');
  assert.deepEqual(init!.headers, { 'content-type': 'audio/wav' });
  assert.equal(init!.body, wav);
  const refused = createApi(async () => Response.json({ error: 'Still writing.' }, { status: 429 }));
  await assert.rejects(refused.transcribe(wav), (e: ApiError) => e.status === 429 && e.message === 'Still writing.');
});

test('whether the server can listen follows every answer', () => {
  const on = { ...view(), listenReady: true };
  const loaded = run([{ type: 'loaded', answer: on, opened: true }]);
  assert.equal(loaded.listenReady, true);
  assert.equal(run([{ type: 'done', answer: view() }], loaded).listenReady, false);
  assert.equal(run([{ type: 'done', answer: on }]).listenReady, true);
  assert.equal(run([{ type: 'failed', message: 'no', answer: on }]).listenReady, true);
});

test('load offers the cases, resumes a chosen one, and offers them again when the server has forgotten it', async () => {
  const store = memory();
  const tab = memory();
  const actions: Action[] = [];
  const chosen: string[] = [];
  let known = true;
  const cases = [{ id: 'one', title: 'One', tagline: 'x', basedOn: null }];
  const api = {
    cases: async () => ({ cases, testMode: true }),
    create: async (id: string) => { chosen.push(id); return view(); },
    get: async () => { if (!known) throw new ApiError('That game is no longer running.', 404); return view(); },
  } as unknown as Api;
  const deps: Deps = { api, store, tab, dispatch: (a) => actions.push(a) };
  await load(deps);
  assert.deepEqual(run(actions).cases, cases);
  assert.equal(run(actions).testMode, true, 'the list says so too');
  assert.equal(store.data.size, 0);
  await chooseCase(deps, 'one');
  assert.deepEqual(chosen, ['one']);
  assert.deepEqual([run(actions).cases, run(actions).opened], [null, false]);
  openCase(deps, view().view.gameId);
  await load(deps);
  assert.deepEqual([chosen.length, run(actions).opened], [1, true], 'resumed, past the opening');
  known = false;
  await load(deps);
  const lost = run(actions);
  assert.deepEqual([lost.cases, lost.view, lost.error, lost.resume], [cases, null, 'That game is no longer running.', null]);
  assert.equal(store.data.size + tab.data.size, 0);
});

/** A server that keeps one real game, and a browser of its own: `newTab` shares only what is kept for good. */
async function browsing() {
  const { s } = session();
  const id = s.view.gameId;
  const store = memory();
  let status: 'playing' | 'gone' | 'finished' = 'playing';
  let created = 0;
  const answer = (): Answer => ({ view: status === 'finished' ? { ...s.view, status: 'failed' } : s.view, wrongAccusationCost: 10, testMode: false, voiceReady: false, listenReady: false });
  const api = {
    cases: async () => ({ cases: [], testMode: false }),
    create: async () => { created++; status = 'playing'; return answer(); },
    get: async () => { if (status === 'gone') throw new ApiError('No such game.', 404); return answer(); },
  } as unknown as Api;
  const newTab = () => {
    const tab = memory();
    let state = initialState;
    const deps: Deps = { api, store, tab, dispatch: (a) => { state = reducer(state, a); } };
    return { deps, tab, state: () => state, actions: createActions(deps, () => state) };
  };
  return { s, id, store, newTab, forget: () => { status = 'gone'; }, finish: () => { status = 'finished'; }, created: () => created };
}
const settle = () => new Promise((resolve) => setTimeout(resolve, 10));

test('a refresh stays in the game; a new tab gets the menu, and Continue puts everything back', async () => {
  const b = await browsing();
  const first = b.newTab();
  await chooseCase(first.deps, 'haldi-night');
  openCase(first.deps, b.id);
  keepPlace(b.store, b.id, 'study');
  keepFound(b.store, b.id, 'desk', ['E1']);
  keepBoard(b.store, b.id, { cards: [], notes: { 'n:1': 'Hm' }, links: [] });
  await load(first.deps);
  assert.deepEqual([first.state().cases, first.state().at], [null, 'study']);

  const second = b.newTab();
  await load(second.deps);
  assert.deepEqual(second.state().resume, { id: b.id, caseId: b.s.view.caseId, title: b.s.view.title, questionsLeft: b.s.view.questionsLeft });
  assert.equal(second.state().view, null);
  second.actions.continueGame(b.id);
  await settle();
  assert.deepEqual([second.state().opened, second.state().at, second.state().found], [true, 'study', { desk: ['E1'] }]);
  assert.match(JSON.stringify(savedBoard(b.store, b.id)), /Hm/);

  second.actions.toMenu();
  await settle();
  assert.deepEqual([second.state().view, second.state().resume?.title, second.tab.data.size], [null, b.s.view.title, 0]);
  await load(second.deps);
  assert.equal(second.state().view, null, 'and a refresh stays on the menu');
});

test('a game left during its opening is continued from its opening', async () => {
  const b = await browsing();
  const tab = b.newTab();
  await chooseCase(tab.deps, 'haldi-night');
  tab.actions.toMenu();
  await settle();
  tab.actions.continueGame(b.id);
  await settle();
  assert.deepEqual([tab.state().view?.gameId, tab.state().opened], [b.id, false]);
});

test('a forgotten game is dropped, and a finished one offers no Continue but keeps its report', async () => {
  for (const how of ['forgotten', 'finished'] as const) {
    const b = await browsing();
    const first = b.newTab();
    await chooseCase(first.deps, 'haldi-night');
    keepBoard(b.store, b.id, { cards: [], notes: {}, links: [] });
    if (how === 'forgotten') b.forget();
    else b.finish();
    const next = b.newTab();
    await load(next.deps);
    assert.deepEqual([next.state().resume, next.state().error], [null, how === 'forgotten' ? 'No such game.' : null], how);
    assert.deepEqual([...b.store.data.keys()].sort(), how === 'forgotten' ? [] : ['alibi.board', 'alibi.game', 'alibi.records'], how);
    if (how === 'forgotten') continue;
    await load(first.deps);
    assert.equal(first.state().view?.status, 'failed', 'a refresh in the first tab still has the report');
    // A new case takes its place without a question.
    await chooseCase(next.deps, 'haldi-night');
    assert.deepEqual([next.state().ask, next.state().view !== null], [null, true]);
  }
});

test('a game another tab has started since the menu was drawn is asked about, not written over', async () => {
  const b = await browsing();
  const a = b.newTab();
  await load(a.deps);
  assert.equal(a.state().resume, null);
  await chooseCase(b.newTab().deps, 'haldi-night');
  const before = b.store.data.get('alibi.game');
  a.actions.choose('tidy-burglary');
  await settle();
  assert.deepEqual([a.state().ask, a.state().resume?.id, a.state().view, b.created()], ['tidy-burglary', b.id, null, 1]);
  assert.equal(b.store.data.get('alibi.game'), before);
  a.actions.stay();
  assert.equal(a.state().ask, null);

  // Agreeing to lose one game is not agreeing to lose another that has taken its place.
  a.actions.choose('tidy-burglary', 'an-older-one');
  await settle();
  assert.deepEqual([a.state().ask, b.created()], ['tidy-burglary', 1]);
  a.actions.choose('tidy-burglary', b.id);
  await settle();
  assert.deepEqual([a.state().view?.gameId, a.state().ask, b.created()], [b.id, null, 2]);
});

test('Continue enters the game it names, or draws the menu afresh if another is saved by now', async () => {
  const b = await browsing();
  await chooseCase(b.newTab().deps, 'haldi-night');
  const a = b.newTab();
  await load(a.deps);
  a.actions.continueGame('named-on-an-old-menu');
  await settle();
  assert.deepEqual([a.state().view, a.state().resume?.id, a.tab.data.size], [null, b.id, 0]);
  a.actions.continueGame(b.id);
  await settle();
  assert.equal(a.state().view?.gameId, b.id);
});

test('with storage blocked, a game left for the menu can still be continued', async () => {
  const b = await browsing();
  const blocked = () => safeStore(() => { throw new Error('SecurityError'); });
  let state = initialState;
  const deps: Deps = { ...b.newTab().deps, store: blocked(), tab: blocked(), dispatch: (x) => { state = reducer(state, x); } };
  await chooseCase(deps, 'haldi-night');
  await toMenu(deps);
  assert.equal(state.resume?.id, b.id);
  await continueGame(deps, b.id);
  assert.equal(state.view?.gameId, b.id);
});

test('what storage will not take is held in memory, and what it takes is read from it', () => {
  const real = memory();
  let full = true;
  const refuse = <A extends unknown[]>(run: (...a: A) => void) => (...a: A) => { if (full) throw new Error('QuotaExceededError'); run(...a); };
  const store = safeStore(() => ({ getItem: real.getItem, setItem: refuse(real.setItem), removeItem: refuse(real.removeItem) }));
  real.data.set('k', 'old');
  store.setItem('k', 'new');
  assert.equal(store.getItem('k'), 'new');
  store.removeItem('k');
  assert.equal(store.getItem('k'), null);
  full = false;
  store.setItem('k', 'kept');
  real.data.set('k', 'from another tab');
  assert.equal(store.getItem('k'), 'from another tab');
});

test("a game the server has forgotten takes nothing of another tab's with it", async () => {
  const store = memory();
  store.setItem('alibi.game', JSON.stringify({ id: 'other', opened: true }));
  store.setItem('alibi.board', 'its board');
  const tab = memory();
  tab.setItem('alibi.here', 'mine');
  const api = { get: async () => view(), cases: async () => ({ cases: [], testMode: false }) } as unknown as Api;
  await act({ api, store, tab, dispatch: () => {} }, 'mine', { kind: 'examine', propId: 'x' },
    async () => { throw new ApiError('Gone.', 404); });
  assert.deepEqual([...store.data.keys()].sort(), ['alibi.board', 'alibi.game']);
  assert.equal(tab.data.size, 0);
});

test("one tab's place, finds and board are not written over another tab's game", async () => {
  const store = memory();
  store.setItem('alibi.game', JSON.stringify({ id: 'other', opened: true }));
  keepPlace(store, 'mine', 'study');
  keepFound(store, 'mine', 'desk', ['E1']);
  keepBoard(store, 'mine', { cards: [], notes: {}, links: [] });
  openCase({ api: {} as Api, store, tab: memory(), dispatch: () => {} }, 'mine');
  await act({ api: {} as Api, store, tab: memory(), dispatch: () => {}, interludeMs: 0 }, 'mine',
    { kind: 'end', suspectId: 'kusum', place: 'kitchen' }, async () => view());
  assert.deepEqual([...store.data], [['alibi.game', JSON.stringify({ id: 'other', opened: true })]]);

  // Nor is it taken for this tab's own.
  let state = initialState;
  const api = { get: async () => view(), cases: async () => ({ cases: [], testMode: false }) } as unknown as Api;
  await load({ api, store, tab: here(), dispatch: (a) => { state = reducer(state, a); } });
  assert.equal(state.view, null);
  assert.ok(state.resume);
});

test('records keep the best result and survive damaged storage', () => {
  const store = memory();
  const over = (rank: 'Constable' | 'Inspector' | null, how: 'accusation' | null) => view((v) => {
    v.status = rank ? 'solved' : 'failed';
    v.ending = { how, arrested: null, report: { questionsLeft: 0, questionsTotal: 0, wrongAccusations: 0, keyFound: 0, keyTotal: 0, rank }, timeline: [], explain: [] };
  }).view;
  const { caseId } = view().view;
  record(store, view().view);
  assert.deepEqual(readRecords(store), {}, 'still playing');
  record(store, over(null, null));
  assert.deepEqual(readRecords(store)[caseId], { rank: null, how: null });
  record(store, over('Inspector', 'accusation'));
  record(store, over('Constable', 'accusation'));
  assert.equal(readRecords(store)[caseId]!.rank, 'Inspector', 'not lowered by a worse rank');
  record(store, over(null, null));
  assert.equal(readRecords(store)[caseId]!.rank, 'Inspector', 'nor by a case lost later');
  record(store, over('Inspector', 'accusation'));
  assert.deepEqual(readRecords(store), { [caseId]: { rank: 'Inspector', how: 'accusation' } });
  for (const bad of ['nonsense', '[1]', 'null', '7']) {
    store.setItem('alibi.records', bad);
    assert.deepEqual(readRecords(store), {}, bad);
  }
  store.setItem('alibi.records', JSON.stringify({ a: { rank: 'King', how: 'accusation' }, b: 3, c: { rank: null, how: null } }));
  assert.deepEqual(readRecords(store), { c: { rank: null, how: null } });
  record(store, over('Constable', 'accusation'));
  assert.equal(readRecords(store)[caseId]!.rank, 'Constable');
});

test('the order of the ranks is the engine\'s', () => {
  const c = { solution: { proofIds: ['a', 'b', 'c', 'd', 'e'] }, limits: { accusations: 3, questions: 9 } } as unknown as CaseFile;
  const rank = (confessed: boolean, wrong: number, found: number) => detectiveReport(c, {
    status: 'solved', notices: confessed ? [{ kind: 'confession' }] : [], accusationsLeft: 3 - wrong - (confessed ? 0 : 1),
    questionsLeft: 0, notebook: { clueIds: c.solution.proofIds.slice(0, found), claimIds: [] },
  } as unknown as GameState).rank!;
  const worstFirst = [rank(false, 1, 0), rank(false, 1, 5), rank(false, 0, 5), rank(true, 0, 5)];
  assert.deepEqual(worstFirst, Object.entries(RANK_ORDER).sort((a, b) => a[1] - b[1]).map(([name]) => name));
});

test('a game that ends is written into the records, however it is learnt of', async () => {
  const ended = view((v) => {
    v.status = 'solved';
    v.ending = { how: 'accusation', arrested: null, report: { questionsLeft: 0, questionsTotal: 0, wrongAccusations: 0, keyFound: 0, keyTotal: 0, rank: 'Inspector' }, timeline: [], explain: [] };
  });
  const paths = {
    acted: (deps: Deps) => act(deps, 'g1', { kind: 'accuse' }, async () => ended),
    'failed with a view': (deps: Deps) => act({ ...deps, api: { get: async () => ended } as unknown as Api }, 'g1', { kind: 'accuse' },
      async () => { throw new ApiError('Lost.', 500); }),
    resumed: (deps: Deps) => load({ ...deps, api: { get: async () => ended } as unknown as Api }),
    'resumed while the others were still talking': (deps: Deps) => {
      deps.store.setItem('alibi.game', JSON.stringify({ id: 'g1', opened: true, ending: { since: 0, place: 'kitchen' } }));
      let gets = 0;
      const talking = view((v) => { v.activeSuspectId = 'kusum'; });
      const over = { ...ended, view: { ...ended.view, activeSuspectId: null } };
      return load({ ...deps, pollMs: 1, api: { get: async () => (gets++ ? over : talking) } as unknown as Api });
    },
  };
  for (const [path, go] of Object.entries(paths)) {
    const store = memory();
    store.setItem('alibi.game', JSON.stringify({ id: 'g1', opened: true }));
    await go({ api: {} as Api, store, tab: here(), dispatch: () => {} });
    assert.equal(readRecords(store)[ended.view.caseId]?.rank, 'Inspector', path);
  }
});

test('a game lost in the middle goes back to the cases and says why', async () => {
  let state = run([{ type: 'loaded', answer: view(), opened: true }]);
  const api = { cases: async () => ({ cases: [], testMode: false }) } as unknown as Api;
  await act({ api, store: memory(), tab: memory(), dispatch: (a) => { state = reducer(state, a); } }, 'g1', { kind: 'examine', propId: 'x' },
    async () => { throw new ApiError('Gone.', 404); });
  assert.deepEqual([state.cases, state.error], [[], 'Gone.']);
});

test('load reports an unreachable server and keeps the saved game', async () => {
  const store = memory();
  store.setItem('alibi.game', JSON.stringify({ id: 'g1', opened: true }));
  const actions: Action[] = [];
  const api = { get: async () => { throw new ApiError('Could not reach it.', 0); } } as unknown as Api;
  await load({ api, store, tab: here(), dispatch: (a) => actions.push(a) });
  assert.deepEqual(actions, [{ type: 'failed', message: 'Could not reach it.' }]);
  assert.equal(store.data.size, 1);
  // A new tab says the same, and keeps the game too.
  await load({ api, store, tab: memory(), dispatch: (a) => actions.push(a) });
  assert.equal(actions.at(-1)!.type, 'failed');
  assert.equal(store.data.size, 1);
});

test('a blocked sessionStorage does not break the game', () => {
  const store = safeStore(() => { throw new Error('SecurityError'); });
  assert.equal(store.getItem('a'), null);
  store.setItem('a', 'b');
  store.removeItem('a');
});

test('a failed question keeps what was typed and attached, and shows the true state', async () => {
  let state = run([
    { type: 'loaded', answer: view(), opened: true }, { type: 'visit', suspectId: 'kusum', place: 'kitchen' },
    { type: 'draft', suspectId: 'kusum', text: 'Where were you?' }, { type: 'attach', suspectId: 'kusum', id: 'E9' },
  ]);
  const dispatch = (a: Action) => { state = reducer(state, a); };
  const api = { get: async () => view((v) => { v.questionsLeft = 12; }) } as unknown as Api;
  const pending: Pending = { kind: 'talk', suspectId: 'kusum', question: 'Where were you?', shownIds: ['E9'] };
  const ok = await act({ api, store: memory(), tab: memory(), dispatch }, 'g1', pending, async () => { throw new ApiError('No luck.', 500); });
  assert.equal(ok, false);
  assert.equal(state.error, 'No luck.');
  assert.equal(state.pending, null);
  assert.equal(state.drafts.kusum, 'Where were you?');
  assert.deepEqual(state.attached.kusum, ['E9']);
  assert.equal(state.view!.questionsLeft, 12);
});

test('an answered question clears the box; an unreachable suspect does not', () => {
  const start = run([
    { type: 'loaded', answer: view(), opened: true },
    { type: 'draft', suspectId: 'kusum', text: 'Well?' },
    { type: 'pending', pending: { kind: 'talk', suspectId: 'kusum', question: 'Well?', shownIds: [] } },
  ]);
  const answered = reducer(start, { type: 'done', answer: view((v) => { v.questionsLeft -= 1; v.activeSuspectId = 'kusum'; }) });
  assert.equal(answered.drafts.kusum, '');
  assert.equal(roomOf(answered), 'kusum');
  const silent = view((v) => { v.notices = [{ id: 1, kind: 'silent', text: 'Kusum would not answer.' }]; });
  const quiet = reducer(start, { type: 'done', answer: silent });
  assert.equal(quiet.drafts.kusum, 'Well?');
  assert.deepEqual(quiet.fresh.map((n) => n.kind), ['silent']);
  const failed = reducer({ ...start, attached: { kusum: ['E3'] } }, { type: 'done', answer: view() });
  assert.equal(failed.drafts.kusum, 'Well?', 'no question used, though no notice says so');
  assert.deepEqual(failed.attached.kusum, ['E3']);
});

test('ending an interrogation brings back the scene with only the new notices', () => {
  const old = { id: 1, kind: 'seen' as const, text: 'old' };
  const state = run([
    { type: 'loaded', answer: view((v) => { v.notices = [old]; v.activeSuspectId = 'kusum'; }), opened: true },
    { type: 'pending', pending: { kind: 'end', suspectId: 'kusum', place: 'kitchen' } },
    { type: 'done', answer: view((v) => { v.notices = [old, { id: 2, kind: 'seen', text: 'new' }]; }) },
  ]);
  assert.equal(roomOf(state), null);
  assert.equal(state.at, 'kitchen', 'where the talk took place');
  assert.deepEqual(state.afterwards!.map((n) => n.text), ['new']);
});

test('a close look reports what turned up, and closes if the server refuses', () => {
  const found = view((v) => { v.notebook.clues.push({ id: 'E3', name: 'Green shawl', text: 'x' }); });
  const looking = run([
    { type: 'loaded', answer: view(), opened: true },
    { type: 'look', propId: 'basket', point: { x: 5, y: 6 } },
    { type: 'pending', pending: { kind: 'examine', propId: 'basket' } },
  ]);
  assert.deepEqual(reducer(looking, { type: 'done', answer: found }).closeup, { propId: 'basket', point: { x: 5, y: 6 }, found: ['E3'], again: false, inner: null });
  assert.equal(reducer(looking, { type: 'failed', message: 'no' }).closeup, null);
  assert.equal(reducer(looking, { type: 'go', placeId: 'study' }).closeup, null);
});

test('walking moves you; the murmurs stop at the next question', () => {
  const state = run([{ type: 'loaded', answer: view(), opened: true }, { type: 'go', placeId: 'study' }]);
  assert.equal(state.at, 'study');
  assert.equal(state.hushed, false);
  const asked = reducer(state, { type: 'pending', pending: { kind: 'talk', suspectId: 'kusum', question: 'Hm?', shownIds: [] } });
  assert.equal(asked.hushed, true);
});

test('a refresh puts the player back where they stood', async () => {
  const store = memory();
  const actions: Action[] = [];
  const api = { create: async () => view(), get: async () => view() } as unknown as Api;
  const deps: Deps = { api, store, tab: memory(), dispatch: (a) => actions.push(a) };
  const gameId = view().view.gameId;
  keepPlace(store, gameId, 'study'); // nothing saved yet: nothing to keep
  assert.equal(store.data.size, 0);
  await chooseCase(deps, 'haldi-night');
  openCase(deps, gameId);
  keepPlace(store, gameId, 'study');
  await load(deps);
  const last = actions.at(-1) as Extract<Action, { type: 'loaded' }>;
  assert.equal(last.at, 'study');
  assert.equal(last.opened, true);
  assert.equal(run([last]).at, 'study');
});

/** The real actions over a real session, with the server's part played directly. */
async function wired() {
  const { s } = session();
  const store = memory();
  const calls: string[] = [];
  const answer = (): Answer => ({ view: s.view, wrongAccusationCost: 10, testMode: false, voiceReady: false, listenReady: false });
  const api = {
    create: async () => answer(),
    get: async () => answer(),
    examine: async (_: string, propId: string) => { calls.push(`examine ${propId}`); s.examine(propId); return answer(); },
  } as unknown as Api;
  let state = initialState;
  const deps: Deps = { api, store, tab: memory(), dispatch: (a) => { state = reducer(state, a); } };
  await chooseCase(deps, 'haldi-night');
  const actions = createActions(deps, () => state);
  actions.open();
  const settled = () => new Promise((resolve) => setTimeout(resolve, 10));
  return { s, store, calls, deps, actions, settled, state: () => state };
}

test('looking asks the server once; looking again shows what this browser saw come out of it', async () => {
  const g = await wired();
  g.actions.look('printer', { x: 1, y: 2 });
  await g.settled();
  assert.deepEqual(g.calls, ['examine printer']);
  assert.deepEqual([g.state().closeup!.found, g.state().closeup!.again], [['E5'], false]);
  g.actions.closeup();
  g.actions.look('printer', { x: 1, y: 2 });
  assert.equal(g.calls.length, 1);
  assert.deepEqual([g.state().closeup!.found, g.state().closeup!.again], [['E5'], true]);
  // And after a reload.
  await load(g.deps);
  assert.deepEqual(g.state().found, { printer: ['E5'] });
});

test('walking to a room or a person is kept with the game', async () => {
  const g = await wired();
  g.actions.go('study');
  assert.equal(g.state().at, 'study');
  assert.match(g.store.data.get('alibi.game')!, /"at":"study"/);
  g.actions.visit('meera', 'terrace');
  assert.equal(g.state().visiting, 'meera');
  await load(g.deps);
  assert.equal(g.state().at, 'terrace');
});

test('what the browser kept is checked before it is believed', async () => {
  const store = memory();
  store.setItem('alibi.game', JSON.stringify({ id: 'g1', opened: 'yes', at: 7, found: { desk: 'E1', tap: [1] }, ending: { since: 'x' } }));
  const actions: Action[] = [];
  await load({ api: { get: async () => view() } as unknown as Api, store, tab: here(), dispatch: (a) => actions.push(a) });
  assert.deepEqual(actions.map((a) => a.type), ['loaded']);
  const loaded = actions[0] as Extract<Action, { type: 'loaded' }>;
  assert.deepEqual([loaded.opened, loaded.at, loaded.found, loaded.since], [false, null, {}, undefined]);
});

test('a reload while the others are talking still shows what was seen, once', async () => {
  const old = { id: 1, kind: 'broken' as const, text: 'old' };
  const seen = { id: 2, kind: 'seen' as const, text: 'new' };
  const before = view((v) => { v.notices = [old]; v.activeSuspectId = 'kusum'; });
  const after = view((v) => { v.notices = [old, seen]; });
  const store = memory();
  store.setItem('alibi.game', JSON.stringify({ id: 'g1', opened: true }));
  // The page goes away mid-call: the answer never arrives here.
  void act({ api: {} as Api, store, tab: memory(), dispatch: () => {}, interludeMs: 1 }, 'g1',
    { kind: 'end', suspectId: 'kusum', place: 'kitchen' }, () => new Promise<Answer>(() => {}), 1);

  for (const finished of [true, false]) {
    const kept = memory();
    kept.setItem('alibi.game', store.data.get('alibi.game')!);
    let state = initialState;
    let gets = 0;
    const api = { get: async () => (finished || gets++ > 1 ? after : before) } as unknown as Api;
    const deps: Deps = { api, store: kept, tab: here(), dispatch: (a) => { state = reducer(state, a); }, pollMs: 1 };
    await load(deps);
    assert.deepEqual(state.afterwards, [seen], `finished: ${finished}`);
    assert.equal(state.at, 'kitchen');
    assert.equal(state.pending, null);
    await load(deps);
    assert.equal(state.afterwards, null, 'only once');
  }
});

test('test mode comes from the server and is remembered into a new game', () => {
  const on = { ...view(), testMode: true };
  assert.equal(run([{ type: 'loaded', answer: view(), opened: true }]).testMode, false);
  const state = run([{ type: 'loaded', answer: on, opened: true }]);
  assert.equal(state.testMode, true);
  assert.equal(run([{ type: 'done', answer: on }], state).testMode, true);
  assert.equal(run([{ type: 'reset' }], state).testMode, true);
  assert.equal(run([{ type: 'failed', message: 'no', answer: on }]).testMode, true);
  // A real server's answer takes the warning away again.
  assert.equal(run([{ type: 'done', answer: view() }], state).testMode, false);
});

test('whether there is a voice comes with every answer', () => {
  const state = run([{ type: 'loaded', answer: { ...view(), voiceReady: true }, opened: true }]);
  assert.equal(state.voiceReady, true);
  assert.equal(run([{ type: 'done', answer: view() }], state).voiceReady, false);
});

/** The nested thing of the fixture case, looked into through the real actions. */
async function chest() {
  const { s } = fixtureSession();
  const store = memory();
  const calls: string[] = [];
  const answer = (): Answer => ({ view: s.view, wrongAccusationCost: 10, testMode: false, voiceReady: false, listenReady: false });
  const api = {
    create: async () => answer(), get: async () => answer(),
    examine: async (_: string, propId: string) => { calls.push(propId); s.examine(propId); return answer(); },
  } as unknown as Api;
  let state = initialState;
  const deps: Deps = { api, store, tab: memory(), dispatch: (a) => { state = reducer(state, a); } };
  await chooseCase(deps, 'fixture');
  const actions = createActions(deps, () => state);
  const settled = () => new Promise((resolve) => setTimeout(resolve, 5));
  actions.look('chest', { x: 1, y: 2 });
  await settled();
  return { actions, calls, settled, deps, state: () => state };
}

test('looking at a thing within a thing keeps both open, and stepping back goes up one at a time', async () => {
  const g = await chest();
  g.actions.inspect('chest-tray');
  await g.settled();
  assert.deepEqual([g.state().closeup!.propId, g.state().closeup!.inner!.propId], ['chest', 'chest-tray']);
  assert.ok(g.state().view!.places.some((p) => p.props.some((x) => x.id === 'chest-base')), 'what was under it is there at once');
  g.actions.inspect('chest-base');
  await g.settled();
  assert.deepEqual(g.state().closeup!.inner, { propId: 'chest-base', found: ['C-key'], again: false });
  assert.deepEqual(g.state().closeup!.found, [], 'found in the thing itself, not in what holds it');
  g.actions.closeup();
  assert.deepEqual([g.state().closeup!.propId, g.state().closeup!.inner], ['chest', null]);
  g.actions.inspect('chest-base');
  assert.deepEqual(g.state().closeup!.inner, { propId: 'chest-base', found: ['C-key'], again: true });
  assert.deepEqual(g.calls, ['chest', 'chest-tray', 'chest-base'], 'asked once each');
  g.actions.closeup();
  g.actions.closeup();
  assert.equal(g.state().closeup, null);
});

test('questions that open or close are news until read; anything else is not', () => {
  const lead = (id: string, closed = false) => ({ id, question: `${id}?`, hint: 'h', closed });
  const leads = (...list: ReturnType<typeof lead>[]) => view((v) => { v.leads = list; });
  const start = run([{ type: 'loaded', answer: leads(lead('a'), lead('b')), opened: true }]);
  assert.deepEqual(start.news, [], 'not on arrival');
  const next = reducer(start, { type: 'done', answer: leads(lead('a', true), lead('b'), lead('c')) });
  assert.deepEqual(next.news, [{ id: 'a', question: 'a?', closed: true }, { id: 'c', question: 'c?', closed: false }]);
  const same = reducer(next, { type: 'done', answer: leads(lead('a', true), lead('b'), lead('c')) });
  assert.equal(same.news, next.news, 'nothing new: the slip is not started over');
  const more = reducer(same, { type: 'done', answer: leads(lead('a', true), lead('b'), lead('c', true)) });
  assert.deepEqual(more.news.map((n) => [n.id, n.closed]), [['a', true], ['c', true]], 'the later news of the same question');
  assert.deepEqual(more.news.map((n) => n.sudden), [undefined, true], 'c was still waiting its turn');
  const both = reducer(start, { type: 'done', answer: leads(lead('a'), lead('b'), lead('d', true)) });
  assert.deepEqual(both.news, [{ id: 'd', question: 'd?', closed: true, sudden: true }], 'opened and answered at once: told once, as that');
  const crowd = reducer(more, { type: 'done', answer: leads(lead('a', true), lead('b', true), lead('c', true)) });
  assert.deepEqual(crowd.news.map((n) => n.id), ['c', 'b'], 'the latest two only');
  assert.deepEqual(reducer(crowd, { type: 'newsRead' }).news.map((n) => n.id), ['b'], 'read one at a time');
});

test('the leads and the notebook open and close by their buttons', () => {
  let state: UiState = { ...initialState, view: view().view };
  const actions = createActions({ api: {} as Api, store: memory(), tab: memory(), dispatch: (a) => { state = reducer(state, a); } }, () => state);
  actions.leads(true);
  assert.equal(state.leads, true);
  actions.leads(false);
  assert.equal(state.leads, false);
  actions.notebook(true);
  assert.equal(state.notebook, true);
});

test('the notebook and the leads take turns', () => {
  const leads = run([{ type: 'loaded', answer: view(), opened: true }, { type: 'notebook', open: true }, { type: 'leads', open: true }]);
  assert.deepEqual([leads.leads, leads.notebook], [true, false]);
  const notebook = reducer(leads, { type: 'notebook', open: true });
  assert.deepEqual([notebook.leads, notebook.notebook], [false, true]);
});

test('the case list is read from the server, and a garbled one is an error', async () => {
  const cases = [{ id: 'a', title: 'A', tagline: 't', basedOn: null }];
  const seen: string[] = [];
  const api = createApi(async (url) => { seen.push(url); return Response.json({ cases }); });
  assert.deepEqual(await api.cases(), { cases, testMode: false });
  assert.deepEqual(seen, ['/api/cases']);
  await assert.rejects(createApi(async () => Response.json({ view: {} })).cases(), /Could not reach/);
});

test('no more is attached than one question can carry, and one can be swapped for another', () => {
  const attach = (id: string): Action => ({ type: 'attach', suspectId: 'kusum', id });
  const full = run([{ type: 'loaded', answer: view(), opened: true }, ...['a', 'b', 'c', 'd'].map(attach)]);
  assert.deepEqual(full.attached.kusum, ['a', 'b', 'c']);
  assert.deepEqual(run([attach('b'), attach('d')], full).attached.kusum, ['a', 'c', 'd']);
});
