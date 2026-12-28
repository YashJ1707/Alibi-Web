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
import { fixtureSession } from '../../testing/fixture.ts';
import { session } from '../../testing/support.ts';
import type { Board as BoardState } from '../src/board/board.ts';
import type { Actions, Audio } from '../src/components/Game.tsx';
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
    HTMLDialogElement: class {},
    CSS: { escape: (s: string) => s },
    window: { ...eventTarget, HTMLIFrameElement: class {}, matchMedia: () => ({ matches: false }) },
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
async function mount(component: FunctionComponent<object>, first: object = {}) {
  const { createRoot } = await import('react-dom/client');
  const owner = { nodeType: 9, ...eventTarget };
  const container = { nodeType: 1, nodeName: 'DIV', tagName: 'DIV', ownerDocument: owner, textContent: '', addEventListener() {}, removeEventListener() {} };
  const root = createRoot(container as unknown as HTMLElement);
  const render = (props: object = {}) => act(async () => root.render(createElement(component, props)));
  await render(first);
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

test('the microphone records here when the browser cannot, or was found not to work, and says where the sound goes', async () => {
  const Mic = await load('/src/components/Mic.tsx', 'Mic');
  const html = (props: object) => inspect(Mic, {
    disabled: false, onText: noop, recogniser: class {}, localReady: true, transcribe: async () => '',
    getMic: async () => ({ getTracks: () => [] }), recording: {}, store: () => ({ getItem: () => null, setItem: noop }), ...props,
  }).html;
  const remembered = { store: () => ({ getItem: () => 'local', setItem: noop }) };
  assert.match(html({}), /Google/);
  for (const change of [{ recogniser: null }, remembered]) {
    assert.match(html(change), /on this computer/);
    assert.doesNotMatch(html(change), /Google/);
  }
  assert.match(html({ ...remembered, localReady: false }), /Google/, 'not installed: the browser is still tried');
  assert.doesNotMatch(html({ recogniser: null, localReady: false }), /<button/);
  assert.match(html({ store: () => { throw new Error('SecurityError'); } }), /<button/);
});

/** The real Mic with its effects running, drawing nothing; its button's handlers are read back. */
async function liveMic(props: object) {
  const Mic = await load('/src/components/Mic.tsx', 'Mic');
  let tree: ReactNode = null;
  const mounted = await mount((change: object) => {
    tree = Mic({ disabled: false, onText: noop, ...props, ...change });
    return null;
  });
  const button = () => find(tree, (e) => e.type === 'button')!.props as Record<string, unknown>;
  const fire = (name: string, event: object = {}) => act(async () => {
    (button()[name] as (e: object) => void)({ button: 0, pointerId: 1, currentTarget: { setPointerCapture: noop }, ...event });
  });
  const shows = (text: RegExp) => !!find(tree, (e) => typeof e.props.children === 'string' && text.test(e.props.children));
  return { ...mounted, fire, shows, label: () => button().children };
}

function recordingDevices() {
  const mic = { opened: 0, live: 0 };
  class Recorder {
    ondataavailable = null;
    onstop: (() => void) | null = null;
    start() {}
    stop() { this.onstop?.(); }
  }
  const getMic = async () => {
    mic.opened++;
    mic.live++;
    let open = true; // stopping a real track twice does nothing
    return { getTracks: () => [{ stop: () => { if (open) mic.live--; open = false; } }] };
  };
  return { mic, props: { recogniser: null, localReady: true, transcribe: async () => '', getMic, recording: { Recorder, decode: async () => new Float32Array() } } };
}

const memory = () => {
  const data = new Map<string, string>();
  return { data, store: () => ({ getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v) }) };
};

test('leaving the room or a disabled button cancels the recording and releases the microphone', async () => {
  for (const how of ['unmount', 'disabled'] as const) {
    const { mic, props } = recordingDevices();
    const run = await liveMic({ ...props, store: memory().store });
    await run.fire('onPointerDown');
    assert.equal(run.label(), 'Listening... tap to stop');
    assert.equal(mic.live, 1);
    if (how === 'unmount') await run.unmount();
    else {
      await run.render({ disabled: true });
      assert.equal(run.label(), 'Tap to speak');
      assert.equal(mic.live, 0, how);
      await run.unmount();
    }
    assert.equal(mic.live, 0, how);
  }
});

test('one mouse click starts listening once, and does not stop it again', async () => {
  let pressed = 0;
  const calls: string[] = [];
  class Recogniser {
    start() { calls.push('start'); }
    stop() { calls.push('stop'); }
    abort() {}
  }
  const run = await liveMic({ recogniser: Recogniser, onPress: () => pressed++, store: memory().store });
  await run.fire('onPointerDown', { timeStamp: 1000 });
  await run.fire('onPointerUp', { timeStamp: 1080 });
  await run.fire('onClick', { detail: 1, timeStamp: 1500 });
  // Some assistive tools send the pointer events and then a click with no count.
  await run.fire('onClick', { detail: 0, timeStamp: 1081 });
  assert.equal(pressed, 1);
  assert.deepEqual(calls, ['start']);
  assert.equal(run.label(), 'Listening... tap to stop');
  await run.unmount();
});

test('the switch to listening here is saved, and read back by the next button', async () => {
  const saved = memory();
  class Unreachable {
    onerror: ((e: { error: string }) => void) | null = null;
    onend: (() => void) | null = null;
    start() { queueMicrotask(() => { this.onerror!({ error: 'network' }); this.onend!(); }); }
    stop() {}
    abort() {}
  }
  const { props } = recordingDevices();
  const first = await liveMic({ ...props, recogniser: Unreachable, store: saved.store });
  assert.ok(first.shows(/Google/));
  await first.fire('onPointerDown');
  assert.ok(first.shows(/on this computer\. It is not saved/));
  assert.deepEqual([...saved.data], [['alibi.listen', 'local']]);
  await first.unmount();
  const next = await liveMic({ ...props, recogniser: Unreachable, store: saved.store });
  assert.ok(next.shows(/on this computer\. It is not saved/));
  await next.unmount();
});

test('the app offers the microphone the server\'s listening once the server has it', async () => {
  const App = await load('/src/App.tsx', 'App');
  const real = globalThis.fetch;
  const asked: string[] = [];
  const view = session().s.view;
  globalThis.fetch = async (url) => {
    asked.push(String(url));
    if (url === '/api/cases') return Response.json({ cases: [] });
    return Response.json(url === '/api/transcribe' ? { text: 'heard' } : { view, listenReady: true });
  };
  try {
    let game!: Element;
    const app = await mount(() => {
      game = App({}) as Element;
      return null;
    });
    await act(async () => new Promise((r) => setTimeout(r, 20)));
    (game.props as unknown as { actions: Actions }).actions.choose('haldi-night');
    await act(async () => new Promise((r) => setTimeout(r, 20)));
    const mic = (game.props as unknown as { extra: (id: string) => Element }).extra('kusum').props;
    assert.equal(mic.localReady, true);
    assert.equal(await (mic.transcribe as (wav: Uint8Array) => Promise<string>)(new Uint8Array()), 'heard');
    assert.equal(asked.at(-1), '/api/transcribe');
    await app.unmount();
  } finally {
    globalThis.fetch = real;
  }
});

/** A sound card that only writes down what it is asked to make: a tone, its loudness, a filter for noise. */
function soundCard() {
  const made: string[] = [];
  const param = (name: string) => ({ setValueAtTime() {}, exponentialRampToValueAtTime: (v: number) => { if (v > 0.001) made.push(`${name} ${v}`); } });
  const node = () => ({ connect: (next: object) => next, start() {}, stop() {} });
  class Card {
    state = 'running';
    currentTime = 0;
    sampleRate = 100;
    destination = {};
    createGain = () => ({ ...node(), gain: param('gain') });
    createBuffer = (_: number, length: number) => ({ getChannelData: () => new Float32Array(length) });
    createBufferSource = () => ({ ...node(), buffer: null });
    createBiquadFilter = () => ({ ...node(), type: '', frequency: { set value(v: number) { made.push(`noise ${v}`); } } });
    createOscillator = () => ({ ...node(), type: '', frequency: { set value(v: number) { made.push(`tone ${v}`); } } });
  }
  return { Card, heard: (play: () => void) => { made.length = 0; play(); return made.join(', '); } };
}

test('the app plays the chord under a confession, the sting under other stamps, and the sounds of the scene', async () => {
  const App = await load('/src/App.tsx', 'App');
  const { createSound } = await vite.ssrLoadModule('/src/sound.ts');
  const card = soundCard();
  Object.assign(globalThis, { AudioContext: card.Card });
  try {
    let game!: Element;
    const app = await mount(() => {
      game = App({}) as Element;
      return null;
    });
    listeners.get('pointerdown')!.forEach((unlock) => unlock());
    const audio = (game.props as unknown as { audio: Required<Audio> }).audio;
    const sound = createSound();
    sound.unlock();
    const names = ['chord', 'sting', 'signature', 'stamp', 'camera', 'door', 'seal'] as const;
    const own = Object.fromEntries(names.map((n) => [n, card.heard(sound[n])]));
    assert.equal(new Set(Object.values(own)).size, names.length, 'each is its own sound');
    assert.equal(card.heard(() => audio.onStamp('confession')), own.chord);
    for (const kind of ['broken', 'story'] as const) assert.equal(card.heard(() => audio.onStamp(kind)), own.sting);
    for (const cue of names.slice(2)) assert.equal(card.heard(() => audio.onCue(cue as 'door')), own[cue]);
    await app.unmount();
  } finally {
    delete (globalThis as { AudioContext?: unknown }).AudioContext;
  }
});

test("the app joins the sound to the openings' weather and cuts, and to the page going out of sight", async () => {
  const App = await load('/src/App.tsx', 'App');
  const { createSound } = await vite.ssrLoadModule('/src/sound.ts');
  const card = soundCard();
  Object.assign(globalThis, { AudioContext: card.Card });
  const page = document as unknown as { visibilityState?: string };
  try {
    let game!: Element;
    const app = await mount(() => {
      game = App({}) as Element;
      return null;
    });
    listeners.get('pointerdown')!.forEach((unlock) => unlock());
    const audio = (game.props as unknown as { audio: Required<Audio> }).audio;
    const sound = createSound();
    sound.unlock();
    const cut = card.heard(sound.cut);
    assert.ok(cut);
    assert.equal(card.heard(() => audio.onCut()), cut);
    assert.match(card.heard(() => audio.onAmbience('night')), /tone 98/);
    const look = (state: string) => () => { page.visibilityState = state; listeners.get('visibilitychange')!.forEach((f) => f()); };
    assert.equal(card.heard(look('hidden')), '');
    assert.match(card.heard(look('visible')), /tone 98/, 'stopped while away, and started again');
    await app.unmount();
  } finally {
    delete page.visibilityState;
    delete (globalThis as { AudioContext?: unknown }).AudioContext;
  }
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

/** The fixture's chest, looked into, with its tray looked at too if asked. */
function chest(...inside: string[]) {
  const { s } = fixtureSession();
  for (const id of ['chest', ...inside]) s.examine(id);
  const inner = inside.length ? { propId: inside.at(-1)!, found: [], again: false } : null;
  const closeup = { propId: 'chest', point: { x: 1, y: 1 }, found: [], again: false, inner };
  return { view: s.view, place: s.view.places.find((p) => p.id === 'hall')!, closeup, state: { ...initialState, view: s.view, opened: true, closeup } };
}

test('a thing with things in it opens its drawing, anything else its card, and both step back one level', async () => {
  const World = await load('/src/components/World.tsx', 'World');
  const steps: string[] = [];
  const told = new Proxy({}, { get: (_, name) => (x: unknown) => steps.push(`${String(name)} ${x ?? ''}`.trim()) });
  const opened = (state: object) => find(inspect(World, { view: (state as { view: object }).view, state, actions: told }).tree, (e) => typeof e.type === 'function' && ['Search', 'CloseUp'].includes(e.type.name))!;
  const { state } = chest('chest-tray');
  const search = opened(state);
  assert.equal((search.type as { name: string }).name, 'Search');
  (search.props.onInspect as (id: string) => void)('chest-base');
  (search.props.onClose as () => void)();
  assert.deepEqual(steps, ['inspect chest-base', 'closeup']);
  const plain = opened({ ...state, closeup: { ...state.closeup, propId: 'rug', inner: null } });
  assert.equal((plain.type as { name: string }).name, 'CloseUp');
});

test('inside a thing: what is in sight can be pressed, Escape and "Step back" both go up', async () => {
  const Search = await load('/src/components/Search.tsx', 'Search');
  const picked: string[] = [];
  let closed = 0;
  const { artFor } = await vite.ssrLoadModule('/src/scene/cases/index.ts');
  const { tree, html } = inspect(Search, { ...chest(), art: artFor('fixture'), onInspect: (id: string) => picked.push(id), onClose: () => closed++ });
  assert.doesNotMatch(html, /Under the tray|chest-base/, 'what is not in sight is not hinted at');
  const spot = find(tree, (e) => e.props.label === 'Examine: Tray')!;
  (spot.props.onPick as () => void)();
  assert.deepEqual(picked, ['chest-tray']);
  const root = (tree as Element).props as { onKeyDown: (e: object) => void };
  root.onKeyDown({ key: 'Escape', preventDefault: noop, stopPropagation: noop });
  button(tree, 'Step back').onClick({ detail: 0 });
  assert.equal(closed, 2);
});

test("a case's own drawing is told what is in sight and what has been examined, and its spots are used", async () => {
  const Search = await load('/src/components/Search.tsx', 'Search');
  const told: { visible: string[]; examined: string[] }[] = [];
  const area = { x: 7, y: 200, w: 100, h: 100 };
  const paint = (state: { visible: Set<string>; examined: Set<string> }) => {
    told.push({ visible: [...state.visible], examined: [...state.examined] });
    return null;
  };
  const art = { closeups: { chest: { areas: { 'chest-tray': area }, paint } } };
  const { tree } = inspect(Search, { ...chest('chest-tray'), art, onInspect: noop, onClose: noop });
  assert.deepEqual(told[0], { visible: ['chest-tray', 'chest-base'], examined: ['chest-tray'] });
  assert.equal(find(tree, (e) => e.props.label === 'Look again: Tray')!.props.area, area);
  assert.ok(find(tree, (e) => e.props.label === 'Examine: Under the tray')!.props.area, 'a spot even for what the drawing forgot');
});

test('stepping back from a thing gives the keyboard to that thing if its card had it', async () => {
  const Search = await load('/src/components/Search.tsx', 'Search');
  const { artFor } = await vite.ssrLoadModule('/src/scene/cases/index.ts');
  for (const onCard of [true, false]) {
    const inside = chest('chest-tray', 'chest-base');
    const props = (inner: object | null) => ({ ...inside, closeup: { ...inside.closeup, inner }, art: artFor('fixture'), onInspect: noop, onClose: noop });
    const focused: number[] = [];
    let tree: ReactNode = null;
    const search = await mount((p) => {
      tree = Search(p);
      return null;
    }, props(inside.closeup.inner));
    // The parts of the page it reaches for, as they would be there.
    const ref = (e: Element | undefined, value: object) => { (e!.props.ref as { current: unknown }).current = value; };
    ref(tree as unknown as Element, { contains: () => !onCard });
    ref(find((tree as unknown as Element).props.children as ReactNode, (e) => e.props.className === 'search-view'),
      { querySelectorAll: () => [0, 1].map((i) => ({ focus: () => focused.push(i) })) });
    await search.render(props(null));
    assert.deepEqual(focused, onCard ? [1] : []);
    await search.unmount();
  }
});

test('a lost keyboard goes to what lies on top: the close view before the room behind it', async () => {
  const { focusHome } = await vite.ssrLoadModule('/src/components/focus.ts');
  const real = document.querySelector;
  const got: string[] = [];
  Object.assign(document, { querySelector: (x: string) => (['.search-view', '.stage'].includes(x) ? { focus: () => got.push(x) } : null) });
  try {
    focusHome();
    assert.deepEqual(got, ['.search-view']);
  } finally {
    Object.assign(document, { querySelector: real });
  }
});

/** A live talk whose voice is played by hand, drawing nothing. */
async function liveTalk() {
  const { s } = fixtureSession();
  const quiet = s.view;
  await s.talk('dev', 'Well?');
  const answered = s.view;
  const clue = answered.notebook.clues.find((c) => c.exhibit)!;
  answered.transcripts.dev!.at(-1)!.revealedIds = [clue.id];
  const Talk = await load('/src/components/Talk.tsx', 'Talk');
  const suspect = quiet.suspects.find((x) => x.id === 'dev')!;
  const props = (view: object, change: object = {}) => ({ view, state: { ...initialState, view, opened: true, visiting: 'dev', ...change }, suspect, place: 'hall', actions });
  const asking = { pending: { kind: 'talk', suspectId: 'dev', question: 'Well?', shownIds: [] } };
  let tree: ReactNode = null;
  const mounted = await mount((p: object) => {
    tree = Talk(p);
    return null;
  }, props(quiet, asking));
  const given = () => find(tree, (e) => e.props.className === 'given');
  const say = (speech: Partial<Speech>) => act(async () => {
    (find(tree, (e) => 'onSpeech' in e.props)!.props.onSpeech as (s: object) => void)({ chars: 0, mouth: 'rest', speaking: false, skip: noop, ...speech });
  });
  return { ...mounted, answered, clue, props, given, say, tree: () => tree, line: answered.transcripts.dev!.at(-1)!.line };
}

test('a thing is held out once its line has been spoken, until it is put away', async () => {
  const run = await liveTalk();
  await run.render(run.props(run.answered));
  assert.equal(run.given(), undefined, 'not before a word is said');
  await run.say({ chars: 3, speaking: true });
  assert.equal(run.given(), undefined, 'not while talking');
  await run.say({ chars: run.line.length });
  const given = run.given()!;
  assert.ok(given);
  assert.equal(find(given, (e) => 'clue' in e.props)!.props.clue, run.clue);
  await act(async () => button(given, 'Put it away').onClick({}));
  assert.equal(run.given(), undefined);
  await run.unmount();
});

test('a thing handed over earlier is not held out again on return, but the talk still says so', async () => {
  const { answered, props, clue, unmount } = await liveTalk();
  await unmount();
  const Talk = await load('/src/components/Talk.tsx', 'Talk');
  const { html } = inspect(Talk, props(answered));
  assert.doesNotMatch(html, /class="given"/);
  assert.ok(html.includes(`gave you: ${clue.name.replace("'", '&#x27;')}`));
});

test('evidence opens large when pressed, and is put back', async () => {
  const { Thumb } = await vite.ssrLoadModule('/src/components/Evidence.tsx');
  const clue = fixtureSession().s.view.notebook.clues.find((c) => c.exhibit)!;
  let tree: ReactNode = null;
  const thumb = await mount(() => {
    tree = Thumb({ clue });
    return null;
  });
  const large = () => find((tree as Element).props.children as ReactNode, (e) => typeof e.type === 'function' && e.type.name === 'Enlarged');
  assert.equal(large(), undefined);
  await act(async () => (find((tree as Element).props.children as ReactNode, (e) => e.type === 'button')!.props.onClick as () => void)());
  assert.equal(large()!.props.clue, clue);
  await act(async () => (large()!.props.onClose as () => void)());
  assert.equal(large(), undefined);
  await thumb.unmount();
});

/** The opening, live, with what it asks of the sound written down and keys that can be sent to it. */
async function liveIntro() {
  const Intro = await load('/src/components/Intro.tsx', 'Intro');
  const view = fixtureSession().s.view;
  const seen = { opened: 0, left: 0, heard: [] as (string | null)[], cuts: 0 };
  const audio = { onAmbience: (kind: string | null) => seen.heard.push(kind), onCut: () => seen.cuts++ };
  const props = { view, audio, onOpen: () => seen.opened++, onLeave: () => seen.left++ };
  let tree: ReactNode = null;
  const mounted = await mount(() => {
    tree = Intro(props);
    return null;
  });
  const title = () => find(tree, (e) => e.type === 'h1')!.props.children;
  const has = (label: string) => find(tree, (e) => e.type === 'button' && e.props.children === label) !== undefined;
  const press = (label: string, detail = 1) => act(async () => button(tree, label).onClick({ detail }));
  const key = async (name: string, more: object = {}) => {
    let prevented = false;
    await act(async () => (find(tree, (e) => e.type === 'main')!.props.onKeyDown as (e: object) => void)({
      key: name, repeat: false, target: { closest: () => null }, preventDefault: () => { prevented = true; }, ...more,
    }));
    return prevented;
  };
  const paused = () => String(find(tree, (e) => e.type === 'main')!.props.className).includes('paused');
  return { ...mounted, view, seen, title, has, press, key, paused, tree: () => tree };
}

test('the opening goes shot by shot, forward and back, and only says open when told to', async () => {
  const run = await liveIntro();
  const titles = [run.view.title, ...run.view.intro.map((p) => p.title)];
  assert.equal(run.title(), titles[0], 'a title card first');
  await run.press('Main menu');
  assert.equal(run.seen.left, 1);
  await run.press('Main menu', 2);
  assert.equal(run.seen.left, 1, 'the second click of a double click on "Back" does not leave');
  const which = () => find(run.tree(), (e) => e.type === 'button' && ['Back', 'Main menu'].includes(e.props.children as string))!.key;
  const first = which();
  await run.press('Next');
  assert.notEqual(which(), first, 'and it is another button, not the same one reworded');
  await run.press('Back');
  await run.press('Next');
  assert.equal(run.title(), titles[1]);
  await run.press('Back');
  assert.equal(run.title(), titles[0]);
  await run.press('Skip');
  assert.equal(run.seen.opened, 1);
  await run.press('Skip', 2);
  assert.equal(run.seen.opened, 1);
  for (let i = 1; i < titles.length; i++) await run.press('Next', 2);
  assert.equal(run.title(), titles.at(-1));
  assert.ok(!run.has('Next') && !run.has('Pause'));
  await run.press('Open the case', 2);
  assert.equal(run.seen.opened, 1, 'the tail of a fast click does not open the case');
  await run.press('Open the case');
  assert.equal(run.seen.opened, 2);
  await run.unmount();
});

test("the title card's credit is announced once", async () => {
  const Intro = await load('/src/components/Intro.tsx', 'Intro');
  const view = fixtureSession().s.view;
  view.basedOn = 'Inspired by a real case';
  const { tree } = inspect(Intro, { view, onOpen: noop, onLeave: noop });
  assert.equal(find(tree, (e) => e.props.className === 'based')!.props['aria-hidden'], 'true');
  assert.equal(find(tree, (e) => e.props.role === 'status')!.props.children, view.basedOn);
});

test('a case with no panels has its brief as the one shot', async () => {
  const Intro = await load('/src/components/Intro.tsx', 'Intro');
  const view = fixtureSession().s.view;
  view.intro = [];
  let tree: ReactNode = null;
  const intro = await mount(() => {
    tree = Intro({ view, onOpen: noop, onLeave: noop });
    return null;
  });
  await act(async () => button(tree, 'Next').onClick({ detail: 1 }));
  assert.equal(find(tree, (e) => e.props.role === 'status')!.props.children, view.brief.text);
  assert.ok(button(tree, 'Open the case'));
  await intro.unmount();
});

test('the opening is worked by keys and by a click on the picture', async () => {
  const run = await liveIntro();
  const title = run.title();
  await run.key('ArrowRight');
  assert.equal(run.title(), run.view.intro[0]!.title);
  await run.key('ArrowLeft');
  assert.equal(run.title(), title);
  await run.key(' ');
  assert.equal(run.title(), run.view.intro[0]!.title);
  await act(async () => (find(run.tree(), (e) => e.props.onClick !== undefined && String(e.props.className).startsWith('intro-picture'))!.props.onClick as () => void)());
  const second = run.title();
  assert.notEqual(second, run.view.intro[0]!.title);
  await run.key(' ', { target: { closest: () => ({}) } });
  await run.key('ArrowRight', { altKey: true });
  assert.equal(await run.key('ArrowRight', { repeat: true }), true);
  assert.equal(await run.key('Enter', { repeat: true }), true, 'a held key does not press a button over and over');
  assert.equal(run.title(), second);
  for (let i = 0; i < 9; i++) await run.key('ArrowRight');
  assert.equal(run.title(), run.view.intro.at(-1)!.title);
  assert.equal(run.seen.opened, 0, 'the arrows never open the case');
  await run.key('Escape');
  assert.equal(run.seen.opened, 1);
  await run.unmount();
});

test('the opening plays by itself, holds while paused or out of sight, and has its weather and its cuts', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  const { shotMs } = await vite.ssrLoadModule('/src/opening/timing.ts');
  const run = await liveIntro();
  const tick = (ms: number) => act(async () => t.mock.timers.tick(ms));
  const card = shotMs(`${run.view.title}. ${run.view.basedOn ?? ''}`);
  assert.deepEqual([run.seen.heard, run.seen.cuts], [['night'], 0]);
  await tick(card - 1000);
  await run.press('Pause');
  assert.ok(run.paused());
  await tick(60_000);
  assert.equal(run.title(), run.view.title);
  await run.press('Play');
  await tick(999);
  assert.equal(run.title(), run.view.title);
  await tick(1);
  assert.equal(run.title(), run.view.intro[0]!.title, 'time already spent counts');
  assert.equal(run.seen.cuts, 1);

  const page = document as unknown as { visibilityState?: string };
  const look = (state: string) => act(async () => { page.visibilityState = state; listeners.get('visibilitychange')!.forEach((f) => f()); });
  const length = shotMs(run.view.intro[0]!.text);
  await tick(2000);
  await look('hidden');
  assert.ok(run.paused());
  await tick(60_000);
  assert.equal(run.title(), run.view.intro[0]!.title);
  await look('visible');
  await tick(length - 2001);
  assert.equal(run.title(), run.view.intro[0]!.title);
  await tick(1);
  assert.equal(run.title(), run.view.intro[1]!.title);

  for (let i = 0; i < 9; i++) await tick(60_000);
  assert.equal(run.title(), run.view.intro.at(-1)!.title, 'the last one waits');
  assert.equal(run.seen.opened, 0);
  delete page.visibilityState;
  await run.unmount();
  assert.equal(run.seen.heard.at(-1), null, 'leaving the opening stops the weather');
});

test('a shot come to while paused is shown whole, not held on black', async () => {
  const run = await liveIntro();
  const set = () => String(find(run.tree(), (e) => e.type === 'main')!.props.className).split(' ').includes('set');
  await run.press('Pause');
  assert.equal(set(), false, 'the shot that was playing just stops');
  await run.press('Next');
  assert.deepEqual([set(), run.paused()], [true, true]);
  await run.press('Play');
  assert.deepEqual([set(), run.paused()], [false, false]);
  await run.press('Pause');
  await run.press('Back');
  assert.equal(set(), true);
  // The last shot has no Play to press, so it must not need one.
  for (let i = 0; i < run.view.intro.length; i++) await run.press('Next');
  assert.ok(set() && run.has('Open the case') && !run.has('Play'));
  await run.unmount();
});

test('without movement the opening waits to be taken on', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  const real = globalThis.matchMedia;
  reduced = true;
  Object.assign(globalThis, { matchMedia: () => ({ matches: true, addEventListener() {}, removeEventListener() {} }) });
  try {
    const run = await liveIntro();
    await act(async () => t.mock.timers.tick(600_000));
    assert.equal(run.title(), run.view.title);
    assert.ok(!run.has('Pause'));
    await run.press('Next');
    assert.equal(run.title(), run.view.intro[0]!.title);
    await run.unmount();
  } finally {
    reduced = false;
    Object.assign(globalThis, { matchMedia: real });
  }
});

test('a hint is behind its button, and an answered question has none', async () => {
  const { LeadItem } = await vite.ssrLoadModule('/src/components/Leads.tsx');
  const lead = { id: 'a', question: 'Who?', hint: 'Look up.', closed: false };
  let tree: ReactNode = null;
  const item = await mount(() => {
    tree = LeadItem({ lead });
    return null;
  });
  const hint = () => find(tree, (e) => e.props.children === 'Look up.');
  assert.equal(hint(), undefined);
  await act(async () => button(tree, 'Give me a hint').onClick({}));
  assert.ok(hint());
  await item.unmount();
  const closed = inspect(LeadItem, { lead: { ...lead, closed: true } }).html;
  assert.match(closed, /class="closed".*Answered: .*Who\?/);
  assert.doesNotMatch(closed, /<button|Look up/);
});

test('lead news goes away by itself, and only if there is some', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { LeadNews, NEWS_MS } = await vite.ssrLoadModule('/src/components/Leads.tsx');
  let read = 0;
  const onRead = () => read++;
  const mounted = await mount((p: object) => {
    LeadNews({ news: [], onRead, ...p });
    return null;
  });
  t.mock.timers.tick(NEWS_MS);
  assert.equal(read, 0);
  await mounted.render({ news: [{ id: 'a', question: 'Who?', closed: false }] });
  t.mock.timers.tick(NEWS_MS - 1);
  assert.equal(read, 0);
  t.mock.timers.tick(1);
  assert.equal(read, 1);
  await mounted.unmount();
});

/** The board, live, with a stand-in for the cork that only knows its size. */
async function liveBoard(show?: object) {
  const Board = await load('/src/components/Board.tsx', 'Board');
  const { firstBoard } = await import('../src/board/board.ts');
  const { itemsOf } = await import('../src/board/items.ts');
  const view = fixtureSession().s.view;
  const [one, two] = view.suspects.map((s) => `p:${s.id}`) as [string, string];
  let board: BoardState = firstBoard(itemsOf(view).map((x) => x.id));
  let closed = 0;
  let tree: ReactNode = null;
  const props = () => ({ view, board, show, onChange: (next: BoardState) => { board = next; }, onClose: () => { closed++; } });
  const mounted = await mount((p: object) => {
    tree = Board(p);
    return null;
  }, props());
  const cork = () => find(tree, (e) => String(e.props.className).startsWith('cork'))!.props as Record<string, unknown>;
  (cork().ref as { current: unknown }).current = {
    clientWidth: 900, clientHeight: 600, getBoundingClientRect: () => ({ left: 0, top: 0 }), setPointerCapture: noop,
    classList: { add: noop, remove: noop }, querySelector: () => null,
  };
  const fire = async (name: string, event: object) => {
    await act(async () => (cork()[name] as (e: object) => void)({ button: 0, pointerId: 1, clientX: 0, clientY: 0, preventDefault: noop, ...event }));
    await mounted.render(props());
  };
  const card = (id: string) => ({ dataset: { card: id }, style: {}, classList: { add: noop, remove: noop } });
  const on = (id: string) => ({ closest: (what: string) => (what === '[data-card]' ? card(id) : null) });
  const panel = () => find(tree, (e) => 'waiting' in e.props)!.props as Record<string, unknown>;
  const tell = async (name: string, ...args: unknown[]) => {
    await act(async () => (panel()[name] as (...a: unknown[]) => void)(...args));
    await mounted.render(props());
  };
  const press = async (label: string) => {
    await act(async () => button(tree, label).onClick({}));
    await mounted.render(props());
  };
  const key = async (name: string) => {
    await act(async () => (find(tree, (e) => e.props.role === 'dialog')!.props.onKeyDown as (e: object) => void)({ key: name, preventDefault: noop, stopPropagation: noop }));
    await mounted.render(props());
  };
  return { ...mounted, one, two, view, fire, on, panel, tell, press, key, board: () => board, closed: () => closed };
}

test('a card is dragged with the pointer, at the size it is seen, and the end of a drag is not a press', async () => {
  const run = await liveBoard();
  await run.press('+');
  const at = () => run.board().cards.find((c) => c.id === run.one)!;
  const before = at();
  await run.fire('onPointerDown', { target: run.on(run.one), clientX: 100, clientY: 100 });
  await run.fire('onPointerMove', { target: run.on(run.one), clientX: 103, clientY: 100 });
  assert.equal(at().x, before.x, 'a shaky press is not a drag');
  await run.fire('onPointerMove', { target: run.on(run.one), clientX: 140, clientY: 80 });
  await run.fire('onPointerUp', { target: run.on(run.one) });
  assert.ok(at().x > before.x && at().y < before.y);
  assert.equal(Math.round((at().x - before.x) / (before.y - at().y)), 2);
  await run.fire('onClick', { target: run.on(run.one) });
  assert.equal(run.panel().picked, null);
  await run.fire('onClick', { target: run.on(run.one) });
  assert.equal(run.panel().picked, run.one);
  await run.press('Undo');
  assert.deepEqual(at(), before);
  await run.unmount();
});

test('cards move with the arrows, and are joined by pressing one after the other', async () => {
  const run = await liveBoard();
  const at = () => run.board().cards.find((c) => c.id === run.one)!;
  const before = at();
  await run.fire('onKeyDown', { target: run.on(run.one), key: 'ArrowRight' });
  assert.equal(at().x, before.x + 20);
  await run.fire('onKeyDown', { target: run.on(run.one), key: 'ArrowDown', shiftKey: true });
  assert.equal(at().y, before.y + 100);
  await run.fire('onKeyDown', { target: run.on(run.one), key: 'Enter' });
  assert.equal(run.panel().picked, run.one);
  await run.tell('onJoining', run.one);
  await run.fire('onKeyDown', { target: run.on(run.two), key: 'Enter' });
  assert.deepEqual(run.board().links, [{ a: run.one, b: run.two, label: '' }]);
  const key = [run.one, run.two].sort().join('|');
  assert.equal(run.panel().picked, key, 'ready to be labelled');
  await run.tell('onLabel', key, 'cousins?');
  assert.equal(run.board().links[0]!.label, 'cousins?');
  await run.tell('onCut', key);
  assert.deepEqual(run.board().links, []);
  await run.unmount();
});

test('finds are pinned by the player, tidying joins nothing, and Escape steps back before it closes', async () => {
  const run = await liveBoard();
  const waiting = run.panel().waiting as { id: string }[];
  assert.ok(waiting.length > 0);
  await run.tell('onPin', waiting[0]!.id);
  assert.ok(run.board().cards.some((c) => c.id === waiting[0]!.id));
  assert.equal((run.panel().waiting as object[]).length, waiting.length - 1);
  await run.press('New note');
  assert.equal(run.panel().picked, 'n:1');
  await run.tell('onNote', 'n:1', 'Hm');
  assert.equal(run.board().notes['n:1'], 'Hm');
  await run.press('Tidy up');
  assert.deepEqual(run.board().links, []);
  await run.key('Escape');
  assert.equal(run.closed(), 0);
  assert.equal(run.panel().picked, null);
  await run.key('Escape');
  assert.equal(run.closed(), 1);
  await run.tell('onTakeDown', waiting[0]!.id);
  assert.equal((run.panel().waiting as object[]).length, waiting.length);
  await run.unmount();
});

test('the notebook goes to the main menu at once, but not while an answer is on its way', async () => {
  const { view, state } = await talking();
  let left = 0;
  const World = await load('/src/components/World.tsx', 'World');
  const leaving = new Proxy({}, { get: (_, name) => (name === 'toMenu' ? () => { left++; } : noop) });
  const shown = (change: object) => find(inspect(World, { view, state: { ...state, notebook: true, ...change }, actions: leaving }).tree, (e) => 'onMenu' in e.props)!.props;
  assert.equal(shown({ pending: { kind: 'talk', suspectId: 'kusum', question: 'q', shownIds: [] } }).onMenu, null);
  const { onMenu } = shown({});

  const Notebook = await load('/src/components/Notebook.tsx', 'Notebook');
  const { tree } = inspect(Notebook, { view, onMenu });
  button(tree, 'Main menu').onClick({});
  assert.equal(left, 1);
});
