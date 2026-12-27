// The evidence board: its sums, what it may hold, and how it is kept.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fixtureSession } from '../../testing/fixture.ts';
import { createActions } from '../src/actions.ts';
import {
  addNote, cardOf, cut, firstBoard, fitView, freeSpot, goBack, holdView, join, label, linkKey, linksOf, MAX_LABEL, MAX_NOTE, MAX_NOTES, MAX_ZOOM,
  nudge, pinOf, place, readBoard, reveal, sizeOf, stringPath, takeDown, tidy, tiltOf, WALL, writeNote, zoomAt,
} from '../src/board/board.ts';
import type { Board, Pinned } from '../src/board/board.ts';
import { itemsOf, lineOf } from '../src/board/items.ts';
import { keepBoard, savedBoard } from '../src/game.ts';
import { initialState, reducer } from '../src/state.ts';
import type { Action, UiState } from '../src/state.ts';

const empty: Board = { cards: [], notes: {}, links: [] };
const up = (...ids: string[]) => ids.reduce((b, id, i) => place(b, id, { x: 100 + i * 300, y: 200 }), empty);
const overlap = (a: Pinned, b: Pinned) => {
  const s = sizeOf(a.id), t = sizeOf(b.id);
  return a.x < b.x + t.width && b.x < a.x + s.width && a.y < b.y + t.height && b.y < a.y + s.height;
};
const clashes = (board: Board) => board.cards.flatMap((a, i) => board.cards.slice(i + 1).filter((b) => overlap(a, b)).map((b) => `${a.id} ${b.id}`));
const inside = (board: Board) => board.cards.every((c) => c.x >= 0 && c.y >= 0 && c.x + sizeOf(c.id).width <= WALL.width && c.y + sizeOf(c.id).height <= WALL.height);
const memory = () => {
  const data = new Map<string, string>();
  return { data, getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v), removeItem: (k: string) => void data.delete(k) };
};

test('a card is pinned, moved to the top of the pile, and never leaves the wall', () => {
  const board = place(up('c:a', 'c:b'), 'c:a', { x: 50, y: 60 });
  assert.deepEqual(board.cards.map((c) => c.id), ['c:b', 'c:a']);
  assert.deepEqual(cardOf(board, 'c:a'), { id: 'c:a', x: 50, y: 60 });
  for (const at of [{ x: -900, y: -900 }, { x: 99999, y: 99999 }]) assert.ok(inside(place(board, 'p:x', at)));
  assert.equal(cardOf(nudge(board, 'c:a', 20, -10), 'c:a')!.x, 70);
  assert.equal(nudge(board, 'c:none', 20, 0), board);
});

test('two pinned cards are joined once, whichever way round, and never a card to itself', () => {
  const board = join(up('c:a', 'p:b'), 'c:a', 'p:b');
  assert.equal(board.links.length, 1);
  assert.equal(join(board, 'p:b', 'c:a'), board);
  assert.equal(join(board, 'c:a', 'c:a'), board);
  assert.equal(join(board, 'c:a', 'c:down'), board);
  const key = linkKey('p:b', 'c:a');
  assert.equal(label(board, key, 'x'.repeat(99)).links[0]!.label.length, MAX_LABEL);
  assert.deepEqual(cut(board, key).links, []);
  assert.equal(linksOf(board, 'p:b').length, 1);
});

test('taking a card down cuts its strings only, and throws a note away', () => {
  const made = addNote(join(join(up('c:a', 'c:b', 'c:d'), 'c:a', 'c:b'), 'c:b', 'c:d'), { x: 1500, y: 1000 })!;
  const board = takeDown(made.board, 'c:a');
  assert.deepEqual(board.links.map((l) => linkKey(l.a, l.b)), ['c:b|c:d']);
  assert.deepEqual(Object.keys(board.notes), [made.id]);
  assert.deepEqual(takeDown(board, made.id).notes, {});
});

test('notes are numbered apart, kept short, and there is an end to them', () => {
  let board = empty;
  for (let i = 0; i < MAX_NOTES; i++) board = addNote(board, { x: 1500, y: 1000 })!.board;
  assert.equal(Object.keys(board.notes).length, MAX_NOTES);
  assert.equal(addNote(board, { x: 0, y: 0 }), null);
  assert.equal(writeNote(board, 'n:1', 'x'.repeat(999)).notes['n:1']!.length, MAX_NOTE);
  assert.equal(writeNote(board, 'n:999', 'x'), board);
});

test('a new card goes where it covers nothing', () => {
  let board = empty;
  for (let i = 0; i < 40; i++) board = place(board, `c:${i}`, freeSpot(board, `c:${i}`, { x: 1500, y: 1000 }));
  assert.deepEqual(clashes(board), []);
  assert.ok(inside(board));
});

test('tidying puts words under their speaker and evidence apart, changing no string', () => {
  const said = (n: number, who: string) => Array.from({ length: n }, (_, i) => `k:${who}${i}`);
  const speaker = (id: string) => (id.startsWith('k:') ? `p:${id[2]}` : undefined);
  const clues = Array.from({ length: 16 }, (_, i) => `c:${i}`);
  let board = join(up('v:victim', 'p:a', 'p:b', 'p:d', 'p:e', ...clues, ...said(20, 'a'), ...said(12, 'b'), ...said(3, 'd'), ...said(9, 'e')), 'c:1', 'p:a');
  for (let i = 0; i < 6; i++) board = addNote(board, { x: 1500, y: 1000 })!.board;
  const neat = tidy(board, speaker);
  assert.deepEqual(clashes(neat), []);
  assert.ok(inside(neat));
  assert.deepEqual(neat.links, board.links);
  assert.deepEqual(neat.notes, board.notes);
  assert.deepEqual(neat.cards.map((c) => c.id).sort(), board.cards.map((c) => c.id).sort());
  for (const c of neat.cards.filter((x) => x.id.startsWith('k:'))) {
    const nearest = ['p:a', 'p:b', 'p:d', 'p:e'].map((p) => ({ p, d: Math.abs(pinOf(cardOf(neat, p)!).x - pinOf(c).x) })).sort((x, y) => x.d - y.d)[0]!;
    assert.equal(nearest.p, speaker(c.id), c.id);
  }
  assert.deepEqual(tidy(neat, speaker), neat, 'tidy stays tidy');
  assert.deepEqual(tidy(empty, speaker), empty);
  // More than the wall can show flat: closer together, but all on it.
  assert.ok(inside(tidy(up('p:a', ...said(60, 'a'), ...said(60, 'b'), ...said(60, 'd'), ...said(60, 'e'), ...said(60, 'f'), ...said(60, 'g')), speaker)));
});

test('undo brings back the cards but not older words', () => {
  const before = writeNote(addNote(join(up('c:a', 'c:b'), 'c:a', 'c:b'), { x: 1500, y: 1000 })!.board, 'n:1', 'old');
  const key = linkKey('c:a', 'c:b');
  const now = label(writeNote(place(before, 'c:a', { x: 900, y: 900 }), 'n:1', 'new'), key, 'same?');
  const back = goBack(before, now);
  assert.deepEqual(cardOf(back, 'c:a'), cardOf(before, 'c:a'));
  assert.equal(back.notes['n:1'], 'new');
  assert.equal(back.links[0]!.label, 'same?');
  assert.equal(goBack(before, takeDown(now, 'n:1')).notes['n:1'], 'old', 'a note thrown away comes back');
});

test('a string hangs between its pins and lower than both', () => {
  const { d, at } = stringPath({ x: 0, y: 0 }, { x: 400, y: 0 });
  assert.match(d, /^M0 0 Q200 [\d.]+ 400 0$/);
  assert.ok(at.y > 10);
  assert.ok(stringPath({ x: 0, y: 0 }, { x: 2900, y: 0 }).at.y <= 70);
  assert.equal(tiltOf('c:a'), tiltOf('c:a'));
  assert.ok(['c:a', 'p:b', 'k:zz'].every((id) => Math.abs(tiltOf(id)) <= 2.5));
});

test('fitting, zooming and revealing keep the cards in the window', () => {
  const window = { width: 900, height: 600 };
  const board = place(place(empty, 'c:a', { x: 0, y: 12 }), 'c:b', { x: 2816, y: 1814 });
  const seen = (v: { x: number; y: number; k: number }, c: Pinned) => {
    const s = sizeOf(c.id);
    return v.x + c.x * v.k >= 0 && v.y + c.y * v.k >= 0 && v.x + (c.x + s.width) * v.k <= window.width && v.y + (c.y + s.height) * v.k <= window.height;
  };
  const all = fitView(board, window);
  assert.ok(board.cards.every((c) => seen(all, c)));
  assert.equal(fitView(board, window, 0.6).k, 0.6);
  const at = { x: 300, y: 200 };
  const near = { x: -900, y: -600, k: 1 };
  const closer = zoomAt(near, 1.5, at, window);
  assert.equal(Math.round((at.x - closer.x) / closer.k), 1200, 'the point under the pointer stays');
  assert.equal(zoomAt(near, 99, at, window).k, MAX_ZOOM);
  assert.ok(!seen(near, board.cards[1]!) && seen(reveal(near, board.cards[1]!, window), board.cards[1]!));
  assert.deepEqual(reveal(near, { id: 'c:a', x: 1200, y: 800 }, window), near, 'nothing moves for a card in sight');
  assert.ok(holdView({ x: 9999, y: 9999, k: 1 }, window).x <= 40);
});

test('the board holds only what the view holds', () => {
  const view = fixtureSession().s.view;
  const items = itemsOf(view);
  assert.equal(items.length, 1 + view.suspects.length + view.notebook.clues.length + view.notebook.claims.length);
  assert.equal(items[0]!.title, view.intro[0]!.title);
  const claim = { id: 'z', speakerId: view.suspects[0]!.id, text: 'Was asleep.', brokenShown: false, retired: false };
  const more = itemsOf({ ...view, notebook: { clues: [], claims: [claim] } });
  assert.match(lineOf(more.at(-1)!), /: Was asleep\.$/);
  const first = firstBoard(items.map((x) => x.id));
  assert.deepEqual(first.cards.map((c) => c.id.split(':')[0]), ['v', ...view.suspects.map(() => 'p')], 'finds wait in the tray');
  assert.deepEqual(first.links, []);
  assert.deepEqual(clashes(first), []);
});

test('a stored board is checked before it is believed', () => {
  const known = ['c:a', 'c:b'];
  for (const bad of [null, 7, 'x', [], {}, { cards: 'x' }, { cards: [null, { id: 'c:zz', x: 1, y: 1 }] }]) assert.equal(readBoard(bad, known), null);
  const good = label(join(addNote(up('c:a', 'c:b'), { x: 1500, y: 1000 })!.board, 'c:a', 'n:1'), 'c:a|n:1', 'hm');
  assert.deepEqual(readBoard(JSON.parse(JSON.stringify(good)), known), good);
  assert.deepEqual(readBoard(empty, known), empty, 'a board cleared on purpose stays clear');
  const odd = readBoard({
    cards: [{ id: 'c:a', x: 1e9, y: -5 }, { id: 'c:a', x: 1, y: 1 }, { id: 'c:b', x: 'left', y: 2 }, { id: 'c:secret', x: 1, y: 1 }],
    notes: { 'n:1': 'x'.repeat(900), 'n:2': 5, __proto__x: 'y', 'n:0': 'z' },
    links: [{ a: 'c:a', b: 'c:secret', label: '' }, { a: 'c:a', b: 'n:1', label: 9 }, { a: 'n:1', b: 'c:a', label: 'again' }, 4],
  }, known)!;
  assert.deepEqual(odd.cards.map((c) => c.id), ['c:a', 'n:1']);
  assert.ok(inside(odd));
  assert.equal(odd.notes['n:1']!.length, MAX_NOTE);
  assert.deepEqual(odd.links, [{ a: 'c:a', b: 'n:1', label: '' }]);
});

test('the board opens with what was kept for this game, and with no other', () => {
  const store = memory();
  const view = fixtureSession().s.view;
  let state: UiState = { ...initialState, view, notebook: true };
  const requests: unknown[] = [];
  const stop = () => { throw new Error('the board must not use the server'); };
  const api = new Proxy({}, { get: () => (...args: unknown[]) => { requests.push(args); return stop(); } });
  const actions = createActions({ api, store, dispatch: (a: Action) => { state = reducer(state, a); } } as unknown as Parameters<typeof createActions>[0], () => state);
  actions.board(true);
  assert.ok(state.boardOpen && !state.notebook);
  const suspect = `p:${view.suspects[0]!.id}`;
  actions.arrange(place(state.board!, suspect, { x: 5, y: 50 }));
  actions.board(false);
  assert.ok(!state.boardOpen);

  state = { ...initialState, view };
  actions.board(true);
  assert.equal(cardOf(state.board!, suspect)!.x, 5, 'after a reload');
  assert.equal(savedBoard(store, 'another game'), null);
  for (const damaged of ['{', 'null', '7', JSON.stringify({ game: view.gameId, board: { cards: 3 } })]) {
    store.data.set('alibi.board', damaged);
    state = { ...initialState, view };
    actions.board(true);
    assert.equal(state.board!.cards.length, 1 + view.suspects.length, damaged);
  }
  keepBoard(store, view.gameId, empty);
  assert.deepEqual(savedBoard(store, view.gameId), empty);
  assert.deepEqual(requests, []);
  assert.equal(reducer(state, { type: 'cases', cases: [], testMode: false }).board, null, 'the next game starts with a clear wall');
});
