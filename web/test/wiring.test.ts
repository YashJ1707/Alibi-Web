// That the pieces of speech are joined up. There is no DOM here: a component's own tree is read by
// calling it inside a probe, and effects run by mounting a probe that draws nothing.
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { after, before, test } from 'node:test';
import { act, createElement, isValidElement } from 'react';
import type { FunctionComponent, ReactElement, ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import type { ViteDevServer } from 'vite';
import { session } from '../../testing/support.ts';
import type { Audio } from '../src/components/Game.tsx';
import { initialState } from '../src/state.ts';
import { useSpeech } from '../src/useSpeech.ts';
import type { Speech, SpeechDriver } from '../src/speaking.ts';
import type { VoiceDriver } from '../src/voice.ts';

const config = fileURLToPath(new URL('../vite.config.ts', import.meta.url));
const cacheDir = mkdtempSync(join(tmpdir(), 'alibi-vite-'));
let vite: ViteDevServer;

/** Every touch of the browser's own voice. There must be none. */
let synthTouched = 0;
let reduced = false;
const listeners = new Map<string, Set<() => void>>();
const eventTarget = {
  addEventListener: (type: string, run: () => void) => void (listeners.get(type) ?? listeners.set(type, new Set()).get(type)!).add(run),
  removeEventListener: (type: string, run: () => void) => void listeners.get(type)?.delete(run),
};

before(async () => {
  Object.assign(globalThis, {
    IS_REACT_ACT_ENVIRONMENT: true,
    window: { ...eventTarget, HTMLIFrameElement: class {} },
    document: { activeElement: null, body: null, querySelector: () => null },
    matchMedia: () => ({ matches: reduced, addEventListener() {}, removeEventListener() {} }),
    fetch: () => new Promise(() => {}),
  });
  Object.defineProperty(globalThis, 'speechSynthesis', { configurable: true, get: () => { synthTouched++; return undefined; } });
  vite = await createServer({
    configFile: config, logLevel: 'error', appType: 'custom', cacheDir,
    server: { middlewareMode: true, ws: false, watch: null },
  });
});
after(async () => {
  await vite.close();
  rmSync(cacheDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
});

const load = async (path: string, name: string) => (await vite.ssrLoadModule(path))[name] as (props: object) => ReactElement;

type Element = ReactElement<Record<string, unknown>>;
function find(node: ReactNode, wanted: (e: Element) => boolean): Element | undefined {
  if (Array.isArray(node)) return node.map((n) => find(n, wanted)).find(Boolean);
  if (!isValidElement(node)) return undefined;
  const element = node as Element;
  return wanted(element) ? element : find(element.props.children as ReactNode, wanted);
}

/** Calls a component inside another, so its hooks work and the elements it returns can be read. */
function inspect(component: (props: object) => ReactNode, props: object, during?: (tree: ReactNode) => void) {
  let tree: ReactNode = null;
  const Probe = () => {
    tree = component(props);
    during?.(tree);
    return tree;
  };
  const html = renderToStaticMarkup(createElement(Probe));
  return { tree: tree as ReactNode, html };
}

/** Mounts something that draws nothing, so its effects run as in a browser. */
async function mount(component: FunctionComponent<object>) {
  const { createRoot } = await import('react-dom/client');
  const owner = { nodeType: 9, ...eventTarget };
  const container = { nodeType: 1, nodeName: 'DIV', tagName: 'DIV', ownerDocument: owner, textContent: '', addEventListener() {}, removeEventListener() {} };
  const root = createRoot(container as unknown as HTMLElement);
  const render = (props: object = {}) => act(async () => root.render(createElement(component, props)));
  await render();
  return { render, unmount: () => act(async () => root.unmount()) };
}

const noop = () => {};
const actions = new Proxy({}, { get: () => noop });
const voice: SpeechDriver = { start: () => ({ skip: noop, stop: noop }) };

async function talking() {
  const { s } = session();
  await s.talk('kusum', 'What did you see?');
  const view = s.view;
  return { view, state: { ...initialState, view, opened: true, talking: 'kusum', at: 'kitchen' }, suspect: view.suspects.find((x) => x.id === 'kusum')! };
}

test('the voice is handed down from the game to the line being played', async () => {
  const { view, state, suspect } = await talking();
  const audio = { muted: false, onMute: noop, onMouth: noop, onWalk: noop, voice };

  const Game = await load('/src/components/Game.tsx', 'Game');
  const world = find(Game({ state, actions, audio }), (e) => 'audio' in e.props)!;
  assert.equal(world.props.audio, audio);

  const World = await load('/src/components/World.tsx', 'World');
  const talk = find(inspect(World, world.props).tree, (e) => 'suspect' in e.props)!;
  assert.equal(talk.props.voice, voice);

  const Talk = await load('/src/components/Talk.tsx', 'Talk');
  const line = find(inspect(Talk, { view, state, suspect, place: 'kitchen', actions, voice }).tree, (e) => 'speaker' in e.props)!;
  assert.equal(line.props.driver, voice);
  assert.equal(line.props.speaker, 'kusum');
  assert.equal(line.props.exchange, 0);
});

test('the microphone button calls onPress however it is pressed', async () => {
  const Mic = await load('/src/components/Mic.tsx', 'Mic');
  let pressed = 0;
  const { tree } = inspect(Mic, { disabled: false, onText: noop, onPress: () => pressed++, recogniser: class {} });
  const button = find(tree, (e) => e.type === 'button')!.props as unknown as Record<'onPointerDown' | 'onKeyDown' | 'onClick', (e: object) => void>;
  button.onPointerDown({ button: 0, pointerId: 1, currentTarget: { setPointerCapture: noop } });
  button.onKeyDown({ key: ' ', repeat: false, preventDefault: noop });
  button.onClick({ detail: 0 });
  assert.equal(pressed, 3);
});

test("the app gives the game its voice, hushed by the microphone, and never the browser's own", async () => {
  const App = await load('/src/App.tsx', 'App');
  let game!: Element;
  const app = await mount(() => {
    game = App({}) as Element;
    return null;
  });
  const { audio, extra } = game.props as unknown as { audio: Audio & { voice: VoiceDriver }; extra: (id: string) => Element };
  assert.equal(extra('kusum').props.onPress, audio.voice.hush);
  assert.equal(audio.voiceOn, true);
  assert.equal(listeners.get('pagehide')!.size, 1);
  await app.unmount();
  assert.equal(listeners.get('pagehide')!.size, 0);
  assert.equal(synthTouched, 0);
});

test('under reduced motion a new line still reaches the driver, and leaving or asking again stops it', async () => {
  reduced = true;
  const started: string[] = [];
  let stops = 0;
  const driver: SpeechDriver = {
    start: (line) => { started.push(line); return { skip: noop, stop: () => { stops++; } }; },
  };
  let shown!: Speech;
  const probe: FunctionComponent<{ line?: string | null; instant?: boolean }> = ({ line = 'I heard voices.', instant }) => {
    shown = useSpeech(line, { driver, instant, speaker: 'kusum' });
    return null;
  };
  const talk = await mount(probe as FunctionComponent<object>);
  assert.deepEqual(started, ['I heard voices.']);
  assert.deepEqual([shown.chars, shown.mouth, shown.speaking], [15, 'rest', false]);

  await talk.render({ line: null });
  assert.equal(stops, 1, 'a new question');
  await talk.render({ line: 'At five past one.' });
  await talk.unmount();
  assert.equal(stops, 2, 'leaving the talk');

  const old = await mount(() => createElement(probe, { instant: true }));
  assert.equal(started.length, 2, 'an old line is never played');
  await old.unmount();
  reduced = false;
});

const button = (tree: ReactNode, label: string) =>
  find(tree, (e) => e.type === 'button' && e.props.children === label)!.props as unknown as { onClick: (e: object) => void; className: string };

test('"Step back" works on the first click, and a double click cannot fall through to "Not yet"', async () => {
  const { view } = await talking();
  let closed = 0;
  const CloseUp = await load('/src/components/CloseUp.tsx', 'CloseUp');
  const propId = view.places[0]!.props[0]!.id;
  const card = inspect(CloseUp, { view, propId, point: { x: 1, y: 1 }, found: [], again: false, onClose: () => closed++ }).tree;
  button(card, 'Step back').onClick({ detail: 1 });
  assert.equal(closed, 1);

  let cancelled = 0;
  const Accuse = await load('/src/components/Accuse.tsx', 'Accuse');
  const dialog = inspect(Accuse, { view, cost: 10, busy: false, onAccuse: noop, onCancel: () => cancelled++ }).tree;
  button(dialog, 'Not yet').onClick({ detail: 2 });
  assert.equal(cancelled, 0);
  button(dialog, 'Not yet').onClick({ detail: 1 });
  assert.equal(cancelled, 1);
});

test('dots while the voice is being made, and "Hear again" only once the line is over', async () => {
  const { view, state, suspect } = await talking();
  const Talk = await load('/src/components/Talk.tsx', 'Talk');
  const length = view.transcripts.kusum!.at(-1)!.line.length;
  const shown = (chars: number, speaking: boolean) => {
    let told = false;
    return inspect(Talk, { view, state, suspect, place: 'kitchen', actions, canReplay: true }, (tree) => {
      if (told) return;
      told = true;
      // As the line's player would report it.
      const report = find(tree, (e) => 'onSpeech' in e.props)!.props.onSpeech as (s: Speech) => void;
      report({ chars, mouth: 'rest', speaking, skip: noop });
    }).html;
  };
  const waiting = shown(0, true);
  assert.match(waiting, /class="dots"/);
  assert.match(waiting, /again unready/);
  const going = shown(3, true);
  assert.doesNotMatch(going, /class="dots"/);
  assert.match(going, /again unready/);
  const over = shown(length, false);
  assert.match(over, />Hear again</);
  assert.doesNotMatch(over, /unready|class="dots"/);
});
