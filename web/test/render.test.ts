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
import { lookAround, session } from '../../testing/support.ts';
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
      const html = await render('/src/art/Portrait.tsx', 'Portrait', { suspectId, mood, label: 'x' });
      assert.match(html, new RegExp(`data-suspect="${suspectId}" data-mood="${mood}"`));
      assert.doesNotMatch(html, /NaN|undefined/);
      seen.add(html);
    }
  }
  assert.equal(seen.size, 16);
});

test('start screen shows the brief and the way in', async () => {
  const view = session().s.view;
  const html = await game({ view });
  assert.match(html, /Haldi Night at Deshmukh Wada/);
  assert.match(html, /Open the case/);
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
  const html = await game({ view: s.view, opened: true, at: 'study', closeup: { propId: 'desk', point: { x: 1, y: 1 }, found: [clue.id], again: false } });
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
  const solved = { ...playing, status: 'solved' as const, ending: { timeline: [], explain: [] } };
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
