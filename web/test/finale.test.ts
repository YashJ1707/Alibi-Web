// The closing scene, loaded through Vite and rendered to HTML. Every suspect goes through it alike.
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { after, before, test } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import type { ViteDevServer } from 'vite';
import type * as Finale from '../src/finale/Scene.tsx';

const config = fileURLToPath(new URL('../vite.config.ts', import.meta.url));
const cacheDir = mkdtempSync(join(tmpdir(), 'alibi-finale-'));
let vite: ViteDevServer;
let finale: typeof Finale;
let flashes: number[];

const LOOKS = ['meera', 'kusum', 'anand', 'rohit', 'leela', 'dinbai', 'caetano', 'baban'];
const CASES = ['haldi-night', 'tidy-burglary', 'constructor'];
const WINS = ['confession', 'accusation'] as const;

before(async () => {
  vite = await createServer({
    configFile: config, logLevel: 'error', appType: 'custom', cacheDir,
    server: { middlewareMode: true, ws: false, watch: null },
  });
  finale = (await vite.ssrLoadModule('/src/finale/Scene.tsx')) as typeof Finale;
  flashes = (await vite.ssrLoadModule('/src/finale/timing.ts')).FLASHES as number[];
});
after(async () => {
  await vite.close();
  rmSync(cacheDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
});

type Props = Parameters<typeof Finale.FinaleScene>[0];
const scene = (over: Partial<Props> = {}) => createElement(finale.FinaleScene, { caseId: 'haldi-night', how: 'confession', look: 'meera', name: 'Somebody', ...over });
const render = (over?: Partial<Props>) => renderToStaticMarkup(scene(over));
const words = (html: string) => [...html.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]);
const count = (html: string, what: string) => html.split(what).length - 1;

test('either winning ending can be drawn for every suspect in every case, in handcuffs and with only their own arms', () => {
  for (const caseId of CASES) for (const how of WINS) {
    const seen = new Set<string>();
    for (const look of LOOKS) {
      const html = render({ caseId, how, look });
      assert.doesNotMatch(html, /NaN|undefined|Infinity/, `${caseId} ${look}`);
      const convicts = count(html, `data-look="${look}" data-mood="${how === 'confession' ? 'sad' : 'angry'}"`);
      assert.ok(convicts >= 1);
      assert.equal(count(html, 'class="full-body"'), convicts, 'nobody else is arrested');
      assert.equal(count(html, 'class="cuffs"'), convicts, 'always in handcuffs');
      seen.add(html);
    }
    assert.equal(seen.size, LOOKS.length);
  }
});

test('handcuffs replace the arms and leave every other pose alone', async () => {
  const { FullBody } = await vite.ssrLoadModule('/src/art/Portrait.tsx');
  const hands = (html: string) => count(html, 'M-7 -3 L7 -3 C10 7');
  for (const look of LOOKS) {
    const draw = (cuffed: boolean) => renderToStaticMarkup(createElement('svg', null, createElement(FullBody, { look, mood: 'calm', cuffed })));
    assert.equal(hands(draw(true)), 2, look);
    assert.doesNotMatch(draw(false), /class="cuffs"/, look);
  }
});

test('each ending says how it was won, and the only other words are generic', () => {
  for (const caseId of CASES) {
    const confessed = words(render({ caseId }));
    const charged = words(render({ caseId, how: 'accusation' }));
    for (const word of ['A full confession', 'CASE', 'CLOSED', 'CONFESSED', 'Somebody']) assert.ok(confessed.includes(word), word);
    for (const word of ['The accusation holds', 'CASE', 'CLOSED', 'CHARGED', 'Somebody']) assert.ok(charged.includes(word), word);
    assert.ok(!confessed.includes('CHARGED') && !charged.includes('CONFESSED'));
    const generic = ['A full confession', 'The accusation holds', 'CASE', 'CLOSED', 'CONFESSED', 'CHARGED', 'POLICE', 'Somebody'];
    assert.deepEqual([...confessed, ...charged].filter((w) => !generic.includes(w!)), []);
  }
});

test('a lost case has no convict, no constable and no celebration', () => {
  for (const caseId of CASES) {
    // Even if someone passes a look by mistake.
    const html = render({ caseId, how: null });
    assert.doesNotMatch(html, /full-body|cuffs|finale-drift|finale-flash|finale-photo|class="face"/);
    assert.deepEqual(words(html), ['CASE', 'UNSOLVED']);
  }
});

test('someone with no look or name is left out, not drawn as somebody else', () => {
  const html = render({ look: null, name: null });
  assert.doesNotMatch(html, /full-body|cuffs|null/);
  assert.ok(words(html).includes('CONFESSED'));
});

test('sounds fall inside the scene, in order, and each camera has its bulb', () => {
  assert.ok(finale.SCENE_MS >= 6000 && finale.SCENE_MS <= 8000);
  for (const how of [...WINS, null]) {
    const cues = finale.cues(how);
    assert.ok(cues.every((c) => c.at >= 0 && c.at < finale.SCENE_MS));
    assert.deepEqual(cues.map((c) => c.at), cues.map((c) => c.at).sort((a, b) => a - b));
    assert.equal(cues.at(-1)!.sound, 'seal');
    assert.deepEqual(cues.filter((c) => c.sound === 'camera').map((c) => c.at), how === null ? [] : flashes);
  }
  const sounds = (how: Finale.FinaleHow) => finale.cues(how).map((c) => c.sound);
  assert.ok(sounds('confession').includes('signature') && !sounds('confession').includes('stamp'));
  assert.ok(sounds('accusation').includes('stamp') && !sounds('accusation').includes('signature'));
});

test('no second holds more than two flashes, and each is small', () => {
  for (const from of flashes) assert.ok(flashes.filter((at) => at >= from && at <= from + 1000).length <= 2, String(from));
  const radii = [...render().matchAll(/class="finale-gone finale-flash"[^>]*? r="(\d+)"/g)].map((m) => Number(m[1]));
  assert.equal(radii.length, flashes.length);
  assert.ok(radii.every((r) => r <= 120));
});

test('every animation ends within the scene and runs a set number of times', () => {
  for (const how of [...WINS, null]) for (const caseId of CASES) {
    const all = [...render({ caseId, how }).matchAll(/animation:([^;"]+)/g)].map((m) => m[1]!);
    assert.ok(all.length > 5);
    for (const a of all) {
      const [, ms, at, times] = /^finale-[\w-]+ (\d+)ms .*?(\d+)ms (\d+) both$/.exec(a) ?? [];
      assert.ok(ms && at && times, a);
      assert.ok(Number(at) + Number(ms) * Number(times) <= finale.SCENE_MS, a);
    }
  }
});

test('every animation has its keyframes, and the still frame hides what only passes through', () => {
  const css = readFileSync(new URL('../src/finale/finale.css', import.meta.url), 'utf8');
  const html = [...WINS, null].map((how) => render({ how, caseId: 'tidy-burglary' })).join('');
  const used = new Set([...html.matchAll(/animation:(finale-[\w-]+)/g)].map((m) => m[1]!));
  for (const name of used) assert.ok(css.includes(`@keyframes ${name} `), name);
  assert.match(css, /\.finale-shot,\s*\.finale-gone \{ opacity: 0; \}/);
  assert.match(css, /prefers-reduced-motion: reduce\) \{\s*\.finale-scene \* \{ animation: none !important; \}/);
});

// These keyframes end at full opacity, so a fainter element would end the scene stronger than its still frame.
test('nothing fades in past its own strength', () => {
  for (const how of [...WINS, null]) {
    const tags = render({ how }).match(/<[^>]*animation:finale-(?:in|caption|lay|seal) [^>]*>/g) ?? [];
    assert.ok(tags.length > 1);
    for (const tag of tags) assert.doesNotMatch(tag, / opacity="/);
  }
});

test('two scenes on one page share no id, and every reference finds its own', () => {
  for (const how of [...WINS, null]) for (const caseId of CASES) {
    const html = renderToStaticMarkup(createElement('div', null, scene({ how, caseId }), scene({ how, caseId })));
    const ids = [...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]!);
    assert.equal(new Set(ids).size, ids.length);
    for (const [, ref] of html.matchAll(/url\(#([^)]+)\)/g)) assert.ok(ids.includes(ref!), ref);
  }
});

test('the picture is hidden from screen readers and has nothing to press', () => {
  const html = render();
  assert.match(html, /^<div class="finale-scene"[^>]*aria-hidden="true"/);
  assert.doesNotMatch(html, /<button|role="button"|tabindex|onclick/i);
});
