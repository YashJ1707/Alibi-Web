// The .tsx screens, loaded through Vite and rendered to HTML.
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { after, before, test } from 'node:test';
import { createElement } from 'react';
import type { FunctionComponent } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import type { ViteDevServer } from 'vite';
import { fixtureSession } from '../../testing/fixture.ts';
import { lookAround, session } from '../../testing/support.ts';
import { addNote, join as joinCards, label, linkKey, place, readBoard, writeNote } from '../src/board/board.ts';
import type { Board as BoardState } from '../src/board/board.ts';
import { itemsOf } from '../src/board/items.ts';
import { initialState } from '../src/state.ts';
import type { UiState } from '../src/state.ts';

const config = fileURLToPath(new URL('../vite.config.ts', import.meta.url));
// The dev server's own cache lives in node_modules/.vite: sharing it would break a running game.
const cacheDir = mkdtempSync(join(tmpdir(), 'alibi-vite-'));
let vite: ViteDevServer;

before(async () => {
  vite = await createServer({
    configFile: config, logLevel: 'error', appType: 'custom', cacheDir,
    server: { middlewareMode: true, ws: false, watch: null },
  });
});
after(async () => {
  await vite.close();
  rmSync(cacheDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
});

async function render(path: string, name: string, props: object): Promise<string> {
  const module = await vite.ssrLoadModule(path);
  return renderToStaticMarkup(createElement(module[name] as FunctionComponent<object>, props));
}

const noop = () => {};
const actions = new Proxy({}, { get: () => noop });
const game = (state: Partial<UiState>) => render('/src/components/Game.tsx', 'Game', { state: { ...initialState, ...state }, actions });

async function played() {
  const { s } = session();
  lookAround(s, 'study', 'laundry');
  await s.talk('kusum', 'What did you see?', ['E3', 'E5']);
  return s.view;
}

test('all sixteen suspect and expression combinations are distinct drawings', async () => {
  const seen = new Set<string>();
  for (const suspectId of ['meera', 'kusum', 'anand', 'rohit']) {
    for (const mood of ['calm', 'nervous', 'angry', 'sad']) {
      const html = await render('/src/art/Portrait.tsx', 'Portrait', { look: suspectId, mood, label: 'x' });
      assert.match(html, new RegExp(`data-look="${suspectId}" data-mood="${mood}"`));
      assert.doesNotMatch(html, /NaN|undefined/);
      seen.add(html);
    }
  }
  assert.equal(seen.size, 16);
});

test('a new game starts with its first panel, not in the house', async () => {
  const view = session().s.view;
  const html = await game({ view });
  assert.ok(html.includes(view.intro[0]!.title));
  assert.match(html, /1 of \d/);
  assert.doesNotMatch(html, /class="stage/);
});

test('the courtyard offers its props, its ways out, its people and the whole floor plan', async () => {
  const view = session().s.view;
  const html = await game({ view, opened: true });
  for (const x of view.places.find((p) => p.id === 'courtyard')!.props) assert.ok(html.includes(`aria-label="Examine: ${x.name}"`), x.name);
  for (const to of ['Kitchen', 'Study', 'Laundry']) assert.ok(html.includes(`aria-label="Go to: ${to}"`), to);
  for (const name of ['Rohit', 'Anand']) assert.ok(html.includes(`aria-label="Question ${name}"`), name);
  assert.ok(!html.includes('aria-label="Question Meera"'));
  const plan = html.slice(html.indexOf('aria-label="Floor plan"'));
  for (const p of view.places) assert.ok(plan.includes(`<span>${p.name}</span>`), p.name);
  assert.match(plan, /Meera/);
  assert.match(html, /Questions left<\/dt><dd>40/);
  assert.match(html, /6:40 am/);
});

test('the clock moves on with the questions', async () => {
  const view = session().s.view;
  view.questionsLeft = 10;
  assert.match(await game({ view, opened: true }), /9:40 am/);
});

test('a place already walked to is shown, with a thing looked at closely', async () => {
  const { s } = session();
  s.examine('desk');
  const clue = s.view.notebook.clues.at(-1)!;
  const html = await game({ view: s.view, opened: true, at: 'study', closeup: { propId: 'desk', point: { x: 1, y: 1 }, found: [clue.id], again: false, inner: null } });
  assert.match(html, /data-place="study"/);
  assert.match(html, /role="dialog" aria-modal="true" aria-label="Writing desk"/);
  assert.match(html, /teak desk/);
  assert.match(html, /Goes into your notebook/);
  assert.match(html, /aria-label="Look again: Writing desk"/);
});

test('what was seen is shown after an interrogation, and people have moved', async () => {
  const view = session().s.view;
  const seen = { id: 1, kind: 'seen' as const, text: 'Kusum was seen going to Rohit.', seen: { round: 1, from: 'kusum', to: 'rohit' } };
  view.notices = [seen];
  const html = await game({ view, opened: true, afterwards: [seen] });
  assert.match(html, /While your back was turned/);
  assert.match(html, /Kusum was seen going to Rohit\./);
  assert.match(html, /aria-label="Question Kusum"/);
  assert.match(html, /class="murmur"/);
});

test('an interrogation shows the talk, the notebook by name, and how to leave', async () => {
  const view = await played();
  const html = await game({ view, opened: true });
  assert.match(html, /What did you see\?/);
  assert.match(html, /Show evidence/);
  assert.match(html, /You showed: Green shawl \/ Study printer log/);
  assert.match(html, /End interrogation/);
  assert.match(await game({ view, opened: true, notebook: true }), /Show Kusum this: Green shawl/);
  assert.doesNotMatch(html.replace(/<svg.*?<\/svg>/gs, ''), />[^<]*\b(E\d|K-[a-z]+)\b[^<]*</, 'internal ids are never shown');
});

test('while waiting, the question is shown and the inputs are off', async () => {
  const view = session().s.view;
  const html = await game({
    view, opened: true, visiting: 'meera', at: 'terrace',
    pending: { kind: 'talk', suspectId: 'meera', question: 'Where were you?', shownIds: [] },
  });
  assert.match(html, /Where were you\?/);
  assert.match(html, /Meera is choosing the words/);
  assert.match(html, /<textarea[^>]* disabled=""/);
});

test('an error is plain and the typed question stays', async () => {
  const view = session().s.view;
  const html = await game({ view, opened: true, visiting: 'meera', error: 'Wait for the current answer.', drafts: { meera: 'Again?' } });
  assert.match(html, /role="alert">Wait for the current answer\./);
  assert.match(html, />Again\?<\/textarea>/);
});

test('the notebook marks statements that do not fit and stories since changed', async () => {
  const view = session().s.view;
  view.notebook.claims = [
    { id: 'a', speakerId: 'meera', text: 'First story.', brokenShown: true, retired: false },
    { id: 'b', speakerId: 'meera', text: 'Old story.', brokenShown: false, retired: true },
  ];
  const html = await render('/src/components/Notebook.tsx', 'Notebook', { view });
  assert.match(html, /Does not fit/);
  assert.match(html, /<s>Old story\.<\/s>/);
});

test('accusing offers every suspect and motive', async () => {
  const view = session().s.view;
  const html = await game({ view, opened: true, accusing: true, wrongAccusationCost: 10 });
  assert.match(html, /<dialog/);
  for (const m of view.motives) assert.ok(html.includes(m.label), m.label);
});

test('the ending shows the verdict and the timeline', async () => {
  const { s } = session();
  s.accuse('meera', 'plot-forgery');
  const html = await game({ view: s.view, opened: true });
  assert.match(html, /Case solved/);
  assert.match(html, /6:10 am/);
  assert.match(html, /New game/);
});

test('the microphone comes with its privacy note; without speech support there is only a note', async () => {
  const props = { disabled: false, onText: noop };
  const supported = await render('/src/components/Mic.tsx', 'Mic', { ...props, recogniser: class {} });
  assert.match(supported, /<button type="button"[^>]*>Tap to speak<\/button>/);
  assert.match(supported, /Chrome may send your audio to Google&#x27;s servers to turn it into text\./);
  const unsupported = await render('/src/components/Mic.tsx', 'Mic', { ...props, recogniser: null });
  assert.doesNotMatch(unsupported, /<button/);
  assert.match(unsupported, /Type your question instead/);
});

test('a stamp falls for a contradiction, and the murmurs stop once the player has moved on', async () => {
  const view = await played();
  const broken = { id: 90, kind: 'broken' as const, text: 'That does not fit.' };
  const html = await game({ view, opened: true, fresh: [broken] });
  assert.match(html, /class="drama broken"/);
  assert.match(html, /It does not fit/);

  const away = session().s.view;
  away.notices = [{ id: 1, kind: 'seen', text: 'x', seen: { round: 1, from: 'kusum', to: 'rohit' } }];
  assert.match(await game({ view: away, opened: true }), /class="murmur"/);
  assert.doesNotMatch(await game({ view: away, opened: true, hushed: true }), /class="murmur"/);
});

test('the light grows as questions are used', async () => {
  const view = session().s.view;
  const scene = async (left: number) => {
    view.questionsLeft = left;
    const html = await game({ view, opened: true });
    return html.slice(html.indexOf('class="scene-art"'), html.indexOf('class="layer layer-hot"')).replace(/id="[^"]*"|url\([^)]*\)/g, '');
  };
  assert.notEqual(await scene(40), await scene(5));
});

test('a hotspot works from the keyboard, and does nothing while disabled', async () => {
  const { Hotspot } = await vite.ssrLoadModule('/src/scene/hotspot.tsx');
  const picked: unknown[] = [];
  const hotspot = (disabled: boolean) => Hotspot({
    area: { x: 0, y: 0, w: 100, h: 100 }, label: 'x', tag: 'x', exit: false, glint: false, disabled, delay: 0,
    onPick: (at: unknown) => picked.push(at), onFocus: noop,
  }).props;
  const enter = { key: 'Enter', preventDefault: noop };
  hotspot(true).onKeyDown(enter);
  assert.equal(hotspot(true).onClick, undefined);
  assert.equal(picked.length, 0);
  hotspot(false).onKeyDown(enter);
  hotspot(false).onKeyDown({ key: ' ', preventDefault: noop });
  hotspot(false).onClick();
  assert.equal(picked.length, 3);
});

test('a person answers a click and the keyboard, unless the house is busy', async () => {
  const { Person } = await vite.ssrLoadModule('/src/scene/Stage.tsx');
  let picks = 0;
  const person = (interactive: boolean) => Person({
    standing: { suspectId: 'kusum', place: 'kitchen', spot: { x: 1, y: 2, scale: 1 }, with: null },
    suspect: session().s.view.suspects[1], interactive, bubble: false, onPick: () => { picks++; }, onFocus: noop,
  }).props;
  person(true).onClick();
  person(true).onKeyDown({ key: 'Enter', preventDefault: noop });
  assert.equal(picks, 2);
  assert.equal(person(false).onClick, undefined);
  assert.equal(person(false).role, undefined);
});

test('the test-mode banner is on every screen, and on none in the real game', async () => {
  const playing = session().s.view;
  const solved = { ...playing, status: 'solved' as const, ending: { how: null, arrested: null, report: { questionsLeft: 0, questionsTotal: 0, wrongAccusations: 0, keyFound: 0, keyTotal: 0, rank: null }, timeline: [], explain: [] } };
  const screens: Partial<UiState>[] = [
    {}, { error: 'No server.' }, { view: playing }, { view: playing, opened: true },
    { view: playing, opened: true, visiting: 'kusum' }, { view: playing, opened: true, accusing: true },
    { view: solved, opened: true },
  ];
  for (const state of screens) {
    const on = await game({ ...state, testMode: true });
    assert.equal(on.split('Test mode: scripted replies, not real suspects').length, 2, JSON.stringify(Object.keys(state)));
    assert.doesNotMatch(await game(state), /Test mode|test-banner/);
  }
});

test('small talk reads as conversation: no stamp, no notice, a composed face, nothing noted', async () => {
  const { s } = session(() => ({ line: 'Some tea? It has been a long morning.', move: 'withhold', claimIds: [] }));
  await s.talk('kusum', 'How are you holding up this morning?');
  const view = s.view;
  assert.deepEqual([view.notices, view.notebook.claims], [[], []]);
  const html = await game({ view, opened: true, visiting: 'kusum' });
  assert.match(html, /Some tea\? It has been a long morning\./);
  assert.match(html, /looking composed/);
  assert.doesNotMatch(html, /class="drama|class="notice|Does not fit|refus|would not/i);
});

test('one of the openers is plain small talk', async () => {
  const html = await game({ view: session().s.view, opened: true, visiting: 'kusum' });
  assert.match(html, /How are you holding up this morning\?/);
});

test('the voice switch and "Hear again" are offered only while there is a voice to hear', async () => {
  const view = await played();
  const audio = { muted: false, onMute: noop, onMouth: noop, onWalk: noop, voiceOn: true, onVoice: noop };
  const screen = (voiceReady: boolean, change = {}) => render('/src/components/Game.tsx', 'Game', {
    state: { ...initialState, view, opened: true, visiting: 'kusum', voiceReady }, actions, audio: { ...audio, ...change },
  });
  const on = await screen(true);
  assert.match(on, /Voice: on/);
  assert.match(on, /Hear again/);
  assert.doesNotMatch(await screen(false), /Voice:|Hear again/);
  const off = await screen(true, { voiceOn: false });
  assert.match(off, /Voice: off/);
  assert.doesNotMatch(off, /Hear again/);
  assert.doesNotMatch(await screen(true, { muted: true }), /Hear again/);
});

const text = (x: string) => x.replaceAll("'", '&#x27;').replaceAll('"', '&quot;');

test('the case list offers every case by name, its credit only if it has one, and any error', async () => {
  const cases = [
    { id: 'one', title: 'First case', tagline: 'A line.', basedOn: 'Inspired by a real case' },
    { id: 'haldi-night', title: 'Second case', tagline: 'Another.', basedOn: null },
  ];
  const html = await game({ cases, error: 'That game is gone.' });
  assert.match(html, /First case.*A line\..*Inspired by a real case.*Second case.*Another\./);
  assert.equal(html.split('Inspired by').length, 2);
  assert.equal(html.split('class="cover"').length, 3, 'a case nobody has drawn has a cover too');
  assert.match(html, /role="alert">That game is gone\./);
});

test('an opening panel shows the credit, and the faces it names and no others', async () => {
  const view = fixtureSession().s.view;
  view.basedOn = 'Inspired by a real case';
  view.intro = [{ id: 'people', title: 'People', text: 'Two of them.', suspectIds: ['asha', 'dev'] }];
  const html = await game({ view });
  assert.match(html, /Inspired by a real case/);
  assert.deepEqual([...html.matchAll(/data-look="([^"]+)"/g)].map((m) => m[1]), ['asha', 'dev']);
  view.basedOn = null;
  view.intro = [];
  const plain = await game({ view });
  assert.doesNotMatch(plain, /Inspired/);
  assert.ok(plain.includes(text(view.brief.text)), 'with no panels, the brief');
});

test('a room shows only its own things; one is ticked when nothing in sight on it is left', async () => {
  const { s } = fixtureSession();
  const room = async () => {
    const html = await game({ view: s.view, opened: true, at: 'hall' });
    const at = html.indexOf(': Chest"');
    return { html, ticked: html.slice(at, html.indexOf('aria-label', at + 10)).includes('hot-done') };
  };
  assert.equal((await room()).ticked, false);
  s.examine('chest');
  const opened = await room();
  assert.doesNotMatch(opened.html, /Tray/);
  assert.equal(opened.ticked, false, 'the tray is still to be looked at');
  s.examine('chest-tray');
  assert.equal((await room()).ticked, false, 'and now what was under it');
  s.examine('chest-base');
  assert.equal((await room()).ticked, true);
});

test('inside a thing with no drawing, everything in sight has its own spot, ticked once examined', async () => {
  const { s } = fixtureSession();
  s.examine('chest');
  s.examine('chest-tray');
  const closeup = { propId: 'chest', point: { x: 1, y: 1 }, found: [], again: false, inner: { propId: 'chest-tray', found: [], again: false } };
  const html = await game({ view: s.view, opened: true, at: 'hall', closeup });
  const search = html.slice(html.indexOf('data-closeup="chest"'));
  assert.match(search, /aria-label="Look again: Tray".*hot-done.*aria-label="Examine: Under the tray"/);
  assert.equal(search.split('class="hot-done"').length, 2);
  const tray = s.view.places.flatMap((p) => p.props).find((p) => p.id === 'chest-tray')!;
  assert.ok(search.includes(text(tray.text!)));
});

test('what an inner thing gives up is on its card, not on the card of what holds it', async () => {
  const { s } = fixtureSession();
  for (const id of ['chest', 'chest-tray', 'chest-base']) s.examine(id);
  const closeup = { propId: 'chest', point: { x: 1, y: 1 }, found: [], again: false };
  const look = (inner: object | null) => game({ view: s.view, opened: true, at: 'hall', closeup: { ...closeup, inner } as UiState['closeup'] });
  assert.match(await look({ propId: 'chest-base', found: ['C-key'], again: false }), /class="evidence".*Small key.*Goes into your notebook/);
  assert.doesNotMatch(await look(null), /class="evidence"/);
});

test('evidence is drawn on the card that finds it and in the notebook, when it has a drawing', async () => {
  const { s } = fixtureSession();
  s.examine('desk');
  s.examine('under-desk');
  const closeup = { propId: 'desk', point: { x: 1, y: 1 }, found: ['C-note'], again: false, inner: null };
  const card = await game({ view: s.view, opened: true, at: 'office', closeup });
  assert.match(card, /class="evidence".*aria-label="Look closer: Pocket notebook"/);
  const notebook = await render('/src/components/Notebook.tsx', 'Notebook', { view: s.view });
  assert.match(notebook, /aria-label="Look closer: Pocket notebook"/);
  assert.match(notebook, /Brass lamp/);
  assert.doesNotMatch(notebook, /Look closer: Brass lamp/);
  assert.ok(notebook.includes(text(s.view.brief.text)), 'and the brief can be read again');
});

test('leads are one press away in a room and in a talk, counting those still open', async () => {
  const { s } = fixtureSession();
  s.examine('desk');
  const { leads } = s.view;
  const open = leads.filter((l) => !l.closed);
  assert.ok(open.length > 0 && open.length < leads.length);
  for (const visiting of [null, 'dev']) {
    assert.ok((await game({ view: s.view, opened: true, visiting })).includes(`aria-label="Leads: what I still need to know, ${open.length} open"`));
  }
  const html = await game({ view: s.view, opened: true, leads: true });
  for (const l of leads) assert.ok(html.includes(text(l.question)), l.question);
  for (const l of leads) assert.ok(!html.includes(text(l.hint)), l.hint);
  assert.equal(html.split('Answered: ').length - 1, leads.length - open.length);
});

test('lead news shows in the room and in a talk', async () => {
  const news = [{ id: 'a', question: 'Who was up?', closed: false }, { id: 'b', question: 'Who left?', closed: true }];
  const html = await game({ view: fixtureSession().s.view, opened: true, news });
  assert.match(html, /To find out<\/b> Who was up\?/);
  assert.doesNotMatch(html, /Who left\?/, 'one at a time');
  assert.match(await game({ view: fixtureSession().s.view, opened: true, visiting: 'dev', news: news.slice(1) }), /Answered<\/b> Who left\?/);
});

test('a room offers the ways out that the case gives it, and no others', async () => {
  const { s } = fixtureSession();
  for (const p of s.view.places) {
    const html = await game({ view: s.view, opened: true, at: p.id });
    const offered = [...html.matchAll(/aria-label="Go to: ([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(offered, p.exits.map((id) => text(s.view.places.find((x) => x.id === id)!.name)), p.id);
  }
});

test('a suspect is drawn by their look, not their id, wherever they appear', async () => {
  const { s } = fixtureSession();
  const view = s.view;
  view.suspects.forEach((x) => { x.look = `look-${x.id}`; });
  const looks = async (state: Partial<UiState>) => [...(await game({ view, opened: true, ...state })).matchAll(/data-look="([^"]+)"/g)].map((m) => m[1]!);
  assert.ok((await looks({ visiting: 'dev' })).includes('look-dev'));
  for (const state of [{ at: 'hall' }, { visiting: 'dev' }, { accusing: true }]) {
    const seen = await looks(state);
    assert.ok(seen.length > 0 && seen.every((x) => x.startsWith('look-')), JSON.stringify(state));
  }
});

test('the ending explains each proof before the timeline, with its drawing if it was found', async () => {
  const { s, caseFile } = fixtureSession();
  s.examine('desk');
  s.accuse(caseFile.solution.culpritId, caseFile.solution.motiveId);
  const view = s.view;
  const html = await game({ view, opened: true });
  const order = ['Case solved', ...view.ending!.explain.map((e) => text(e.text)), text(view.ending!.timeline[0]!.text)].map((x) => html.indexOf(x));
  assert.ok(order.every((at, i) => at >= 0 && (i === 0 || at > order[i - 1]!)), String(order));
  assert.match(html, /Look closer: Pocket notebook/);
  const missedAt = html.indexOf('What you missed');
  assert.ok(missedAt > html.indexOf('What pointed there') && missedAt < html.indexOf('What happened that night'));
  for (const e of view.ending!.explain) assert.equal(html.indexOf(text(e.text)) > missedAt, !e.found, e.id);
  for (const e of view.ending!.explain.filter((x) => !x.found)) assert.ok(html.includes(`<h3>${text(e.name)}</h3>`), e.name);
});

test('the floor plan follows the drawings, or lists the places of a house nobody has drawn', async () => {
  const plan = (html: string) => html.slice(html.indexOf('aria-label="Floor plan"'));
  assert.match(plan(await game({ view: session().s.view, opened: true })), /Upstairs.*Ground floor/);
  const plain = plan(await game({ view: fixtureSession().s.view, opened: true }));
  assert.doesNotMatch(plain, /Upstairs|Elsewhere/);
  for (const p of fixtureSession().s.view.places) assert.ok(plain.includes(`<span>${text(p.name)}</span>`), p.name);
});

test('once the most that can be shown is marked, the rest are off and the notebook says why', async () => {
  const { s } = fixtureSession();
  for (const id of ['desk', 'under-desk', 'printer', 'basket']) s.examine(id);
  const { view } = s;
  const ids = view.notebook.clues.map((c) => c.id);
  assert.ok(ids.length > view.maxShown);
  const notebook = async (n: number) => {
    const html = await game({ view, opened: true, visiting: 'dev', notebook: true, attached: { dev: ids.slice(0, n) } });
    return { off: [...html.matchAll(/class="show"[^>]*disabled=""/g)].length, says: /class="full" role="status">That is 3/.test(html) };
  };
  assert.deepEqual(await notebook(view.maxShown - 1), { off: 0, says: false });
  assert.deepEqual(await notebook(view.maxShown), { off: ids.length - view.maxShown, says: true });
});

/** A board with a find, two statements, a note and a string, over a game that holds just those. */
async function boardState(): Promise<Partial<UiState>> {
  const view = structuredClone(await played());
  const speakerId = view.suspects[0]!.id;
  view.notebook.claims = [
    { id: 'one', speakerId, text: 'Slept by eleven.', brokenShown: true, retired: true },
    { id: 'two', speakerId, text: 'Heard a car.', brokenShown: false, retired: false },
  ];
  const ids = ['v:victim', `p:${speakerId}`, 'k:one', 'k:two', 'c:E3'];
  let board: BoardState = { cards: [], notes: {}, links: [] };
  ids.forEach((id, i) => { board = place(board, id, { x: 100 + i * 300, y: 100 }); });
  board = label(joinCards(addNote(board, { x: 900, y: 900 })!.board, 'c:E3', `p:${speakerId}`), linkKey('c:E3', `p:${speakerId}`), 'same shawl?');
  return { view, opened: true, board: writeNote(board, 'n:1', 'Ask <again>'), boardOpen: true };
}

test('the board shows the cards, how statements stand, the notes and the strings, in words too', async () => {
  const state = await boardState();
  const html = await game(state);
  assert.match(html, /role="dialog"[^>]*aria-label="Evidence board"/);
  assert.equal(html.match(/data-card=/g)!.length, 6);
  assert.equal(html.match(/Does not fit/g)!.length, 1);
  assert.equal(html.match(/Story since changed/g)!.length, 1);
  assert.ok(html.includes('Ask &lt;again&gt;'));
  assert.match(html, /aria-label="Suspect: [^"]*joined to Green shawl \(same shawl\?\)"/);
  assert.match(html, /aria-label="Statement: [^"]*does not fit, story since changed, no strings"/);
  assert.match(html, /aria-label="Label for the string from Green shawl to /);
  assert.equal(html.match(/data-string=/g)!.length, 1);
  // What is not pinned waits beside it.
  const waiting = state.view!.suspects.length - 1 + state.view!.notebook.clues.length - 1;
  assert.equal(html.match(/aria-label="Pin up: /g)!.length, waiting);
  assert.match(html, /class="shell[^"]*" style="visibility:hidden"/, 'nothing behind it can be reached');
  assert.doesNotMatch(await game({ ...state, boardOpen: false }), /Evidence board/);
});

test('a card the view no longer holds is not drawn, nor is its string', async () => {
  const state = await boardState();
  state.view!.notebook.clues = state.view!.notebook.clues.filter((c) => c.id !== 'E3');
  const html = await render('/src/components/Board.tsx', 'Board', { view: state.view, board: readBoard(state.board, itemsOf(state.view!).map((x) => x.id)), onChange: noop, onClose: noop });
  assert.doesNotMatch(html, /c:E3|data-string/);
});

test('a question answered as it came up is told as such', async () => {
  const news = [{ id: 'a', question: 'Who left?', closed: true, sudden: true as const }];
  assert.match(await game({ view: fixtureSession().s.view, opened: true, news }), /Asked and answered<\/b> Who left\?/);
});

test('the talk holds the microphone it is given', async () => {
  const extra = (id: string) => createElement('i', { id: `mic-${id}` });
  const html = await render('/src/components/Game.tsx', 'Game', { state: { ...initialState, view: fixtureSession().s.view, opened: true, visiting: 'dev' }, actions, extra });
  assert.match(html, /class="composer-row"><i id="mic-dev"><\/i>/);
});

test('the clock starts when the case does', async () => {
  const { view } = fixtureSession().s;
  const at = (startTime: string, questionsLeft: number) => game({ view: { ...view, brief: { ...view.brief, startTime }, questionsLeft }, opened: true });
  assert.match(await at('09:05', view.questionsTotal), /9:05 am/);
  assert.match(await at('09:05', 0), /1:05 pm/);
  assert.match(await at('23:30', 0), /3:30 am/);
});

test('the board is opened from the header, the notebook and the ending', async () => {
  const state = await boardState();
  assert.match(await game({ ...state, boardOpen: false }), />Board<\/button>/);
  assert.match(await game({ ...state, boardOpen: false, notebook: true }), /Open the evidence board/);
  const view = { ...state.view!, status: 'solved' as const, ending: { how: null, arrested: null, report: { questionsLeft: 0, questionsTotal: 0, wrongAccusations: 0, keyFound: 0, keyTotal: 0, rank: null }, timeline: [], explain: [] } };
  const over = await game({ ...state, view, boardOpen: false });
  assert.match(over, /Look at your board/);
  assert.doesNotMatch(over, /data-card/);
  const looked = await game({ ...state, view });
  assert.equal(looked.match(/data-card=/g)!.length, 6);
});

test('a card can be shown to a suspect, up to the limit, and not once the game is over', async () => {
  const { view, board } = await boardState();
  const items = new Map(itemsOf(view!).map((x) => [x.id, x]));
  const [first, second, third] = view!.suspects;
  const panel = (attached: Record<string, string[]>, show = true) => render('/src/components/BoardPanel.tsx', 'BoardPanel', {
    view, board: { ...board!, notes: {}, cards: board!.cards.filter((c) => items.has(c.id)) }, items, waiting: [], picked: 'c:E3', joining: null,
    ...(show ? { show: { attached, disabled: false, toggle: noop, canVisit: (id: string) => id === first!.id, visit: noop } } : {}),
  });
  const none = await panel({});
  assert.match(none, /Show this to/);
  assert.doesNotMatch(none, /aria-pressed="false" disabled=""|Go to/);
  const chosen = await panel({ [first!.id]: ['E3'], [second!.id]: ['x', 'y', 'z'], [third!.id]: ['E3'] });
  assert.match(chosen, /Goes with your next question to [A-Za-z]+ \(1 of 3\)/);
  assert.equal(chosen.match(/>Go to /g)!.length, 1);
  assert.match(chosen, /already has 3 things to look at/);
  assert.equal(chosen.match(/aria-pressed="false" disabled=""/g)!.length, 1);
  assert.doesNotMatch(await panel({}, false), /Show this to/);
});
