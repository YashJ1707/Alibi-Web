import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { PlayerView } from '../../engine/view.ts';
import { session } from '../../testing/support.ts';
import { ApiError, createApi } from '../src/api.ts';
import type { Answer, Api } from '../src/api.ts';
import { act, load, safeStore } from '../src/game.ts';
import type { Deps, Store } from '../src/game.ts';
import { initialState, reducer, roomOf } from '../src/state.ts';
import type { Action, Pending, UiState } from '../src/state.ts';

const view = (change: (v: PlayerView) => void = () => {}): Answer => {
  const v = session().s.view;
  change(v);
  return { view: v, wrongAccusationCost: 10 };
};
const run = (actions: Action[], from: UiState = initialState) => actions.reduce(reducer, from);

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

test('load starts a game, resumes it, and starts over when the server has forgotten it', async () => {
  const store = memory();
  const actions: Action[] = [];
  let created = 0;
  let known = true;
  const api = {
    create: async () => { created++; return view(); },
    get: async () => { if (!known) throw new ApiError('gone', 404); return view(); },
  } as unknown as Api;
  const deps: Deps = { api, store, dispatch: (a) => actions.push(a) };
  await load(deps);
  await load(deps);
  assert.equal(created, 1);
  known = false;
  await load(deps);
  assert.equal(created, 2);
  assert.ok(actions.every((a) => a.type === 'loaded'));
});

test('load reports an unreachable server and keeps the saved game', async () => {
  const store = memory();
  store.setItem('alibi.game', JSON.stringify({ id: 'g1', opened: true }));
  const actions: Action[] = [];
  const api = { get: async () => { throw new ApiError('Could not reach it.', 0); } } as unknown as Api;
  await load({ api, store, dispatch: (a) => actions.push(a) });
  assert.deepEqual(actions, [{ type: 'failed', message: 'Could not reach it.' }]);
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
    { type: 'loaded', answer: view(), opened: true }, { type: 'visit', suspectId: 'kusum' },
    { type: 'draft', suspectId: 'kusum', text: 'Where were you?' }, { type: 'attach', suspectId: 'kusum', id: 'E9' },
  ]);
  const dispatch = (a: Action) => { state = reducer(state, a); };
  const api = { get: async () => view((v) => { v.questionsLeft = 12; }) } as unknown as Api;
  const pending: Pending = { kind: 'talk', suspectId: 'kusum', question: 'Where were you?', shownIds: ['E9'] };
  const ok = await act({ api, store: memory(), dispatch }, 'g1', pending, async () => { throw new ApiError('No luck.', 500); });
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
});

test('ending an interrogation brings back the house with only the new notices', () => {
  const old = { id: 1, kind: 'seen' as const, text: 'old' };
  const state = run([
    { type: 'loaded', answer: view((v) => { v.notices = [old]; v.activeSuspectId = 'kusum'; }), opened: true },
    { type: 'pending', pending: { kind: 'end', suspectId: 'kusum' } },
    { type: 'done', answer: view((v) => { v.notices = [old, { id: 2, kind: 'seen', text: 'new' }]; }) },
  ]);
  assert.equal(roomOf(state), null);
  assert.deepEqual(state.afterwards!.map((n) => n.text), ['new']);
});

test('a search reports what turned up', () => {
  const found = view((v) => { v.notebook.clues.push({ id: 'E3', name: 'Green shawl', text: 'x' }); });
  const state = run([
    { type: 'loaded', answer: view(), opened: true },
    { type: 'pending', pending: { kind: 'search', placeId: 'laundry' } },
    { type: 'done', answer: found },
  ]);
  assert.deepEqual(state.place, { placeId: 'laundry', found: ['E3'] });
});
