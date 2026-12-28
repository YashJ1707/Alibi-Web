// The suspect drawings, loaded through Vite and rendered to HTML.
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { after, before, test } from 'node:test';
import { createElement } from 'react';
import type { FunctionComponent } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import type { ViteDevServer } from 'vite';

const config = fileURLToPath(new URL('../vite.config.ts', import.meta.url));
const cacheDir = mkdtempSync(join(tmpdir(), 'alibi-vite-chars-'));
let vite: ViteDevServer;
let art: Record<'Portrait' | 'Bust' | 'FullBody', FunctionComponent<object>>;

const suspects = ['meera', 'kusum', 'anand', 'rohit', 'leela', 'dinbai', 'caetano', 'baban', 'edulji', 'rekha', 'tony', 'anusuya', 'dattaram'];
const moods = ['calm', 'nervous', 'angry', 'sad'];
const mouths = ['rest', 'small', 'wide', 'round'];

before(async () => {
  vite = await createServer({
    configFile: config, logLevel: 'error', appType: 'custom', cacheDir,
    server: { middlewareMode: true, ws: false, watch: null },
  });
  art = (await vite.ssrLoadModule('/src/art/Portrait.tsx')) as typeof art;
});
after(async () => {
  await vite.close();
  rmSync(cacheDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
});

/** FullBody is a group, so it is rendered inside an svg as a scene would. */
const draw = (name: keyof typeof art, props: object) =>
  renderToStaticMarkup(name === 'FullBody' ? createElement('svg', null, createElement(art[name], props)) : createElement(art[name], props));

for (const name of ['Bust', 'FullBody'] as const) {
  test(`${name}: every suspect, mood and mouth shape is its own clean drawing`, () => {
    const seen = new Set<string>();
    for (const suspectId of suspects) {
      for (const mood of moods) {
        for (const mouth of mouths) {
          const html = draw(name, { look: suspectId, mood, mouth });
          assert.match(html, new RegExp(`data-look="${suspectId}" data-mood="${mood}" data-mouth="${mouth}"`));
          assert.doesNotMatch(html, /NaN|undefined/);
          seen.add(html);
        }
      }
    }
    assert.equal(seen.size, suspects.length * moods.length * mouths.length);
  });

  test(`${name}: rests by default, and only moves its head while speaking`, () => {
    const quiet = draw(name, { look: 'meera', mood: 'calm' });
    assert.match(quiet, /data-mouth="rest"/);
    assert.doesNotMatch(quiet, /ch-speaking/);
    assert.match(draw(name, { look: 'meera', mood: 'calm', speaking: true }), /ch-speaking/);
  });
}

test('the bust is an unframed drawing with a name only when given one', () => {
  const named = draw('Bust', { look: 'kusum', mood: 'sad', label: 'Kusum' });
  assert.match(named, /^<svg class="bust" viewBox="0 -6 240 306"/);
  assert.match(named, /role="img" aria-label="Kusum"/);
  assert.doesNotMatch(named, /radialGradient/);
  assert.match(draw('Bust', { look: 'kusum', mood: 'sad' }), /aria-hidden="true"/);
});

test('the full body is a group, for drawing inside a scene', () => {
  const html = draw('FullBody', { look: 'anand', mood: 'calm' });
  assert.match(html, /^<svg><g class="full-body"/);
  assert.equal(html.match(/<svg/g)!.length, 1);
});

test('a suspect from another case still gets a figure', () => {
  for (const name of ['Portrait', 'Bust', 'FullBody'] as const) {
    assert.match(draw(name, { look: 'constructor', mood: 'calm' }), /data-look="constructor"/);
  }
});

test('reduced motion stops every animation', () => {
  const css = readFileSync(new URL('../src/art/characters.css', import.meta.url), 'utf8');
  const [moving, still] = css.split('@media (prefers-reduced-motion: reduce)');
  const animated = [...moving!.matchAll(/^([^\n{]+?)\s*\{\s*animation: ch-/gm)].map((m) => m[1]!);
  assert.equal(animated.length, 3);
  for (const selector of animated) assert.ok(still!.includes(selector), selector);
});

// A repeated id would make one mouth clip to another's outline, letting teeth spill over the lip.
test('figures drawn together never share a clip path, and each open mouth clips to its own outline', () => {
  const all = suspects.flatMap((suspectId) => moods.flatMap((mood) => mouths.map((mouth) =>
    createElement(art.Bust as FunctionComponent<Record<string, string>>, { key: `${suspectId}${mood}${mouth}`, look: suspectId, mood, mouth }))));
  const html = renderToStaticMarkup(createElement('div', null, all));
  const ids = [...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]!);
  assert.equal(new Set(ids).size, ids.length);
  // The clip, the dark inside, then the teeth and tongue clipped to it.
  const inside = [...html.matchAll(/<clipPath id="([^"]+)"><path d="([^"]+)"><\/path><\/clipPath><path d="([^"]+)" fill="#3a1216"><\/path><g clip-path="url\(#([^)]+)\)">/g)];
  assert.equal(inside.length, suspects.length * moods.length * 3);
  for (const [, id, clip, outline, used] of inside) {
    assert.equal(used, id);
    assert.equal(clip, outline);
  }
});

test('nobody wears anything green', () => {
  for (const name of ['Portrait', 'Bust', 'FullBody'] as const) {
    for (const suspectId of suspects) {
      const colours = draw(name, { look: suspectId, mood: 'calm' }).match(/#[0-9a-f]{6}\b/gi) ?? [];
      const green = colours.filter((c) => {
        const [r, g, b] = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)) as [number, number, number];
        return g > Math.max(r, b) + 8;
      });
      assert.deepEqual(green, [], `${name} ${suspectId}`);
    }
  }
});
