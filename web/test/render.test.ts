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
import { session } from '../../testing/support.ts';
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
  for (const place of ['study', 'laundry']) s.search(place);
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

test('the house has a button for every place and suspect', async () => {
  const view = session().s.view;
  const html = await game({ view, opened: true });
  for (const p of view.places) assert.ok(html.includes(`Search the ${p.name.toLowerCase()}`), p.name);
  for (const name of ['Meera', 'Kusum', 'Anand', 'Rohit']) assert.ok(html.includes(`Question ${name}`), name);
  assert.match(html, /Questions left<\/dt><dd>40/);
});

test('an interrogation shows the talk, the notebook by name, and how to leave', async () => {
  const view = await played();
  const html = await game({ view, opened: true });
  assert.match(html, /What did you see\?/);
  assert.match(html, /You showed: Green shawl \/ Study printer log/);
  assert.match(html, /End interrogation/);
  assert.match(html, /Show Kusum this: Green shawl/);
  assert.doesNotMatch(html.replace(/<svg.*?<\/svg>/gs, ''), />[^<]*\b(E\d|K-[a-z]+)\b[^<]*</, 'internal ids are never shown');
});

test('while waiting, the question is shown and the inputs are off', async () => {
  const view = session().s.view;
  const html = await game({
    view, opened: true, visiting: 'meera',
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
  assert.match(supported, /<button type="button"[^>]*>Hold to speak<\/button>/);
  assert.match(supported, /Chrome may send your audio to Google&#x27;s servers to turn it into text\./);
  const unsupported = await render('/src/components/Mic.tsx', 'Mic', { ...props, recogniser: null });
  assert.doesNotMatch(unsupported, /<button/);
  assert.match(unsupported, /Type your question instead/);
});
