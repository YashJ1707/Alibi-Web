// The evidence drawings, loaded through Vite and rendered to HTML.
import assert from 'node:assert/strict';
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { after, before, test } from 'node:test';
import { createElement } from 'react';
import type { FunctionComponent } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import type { ViteDevServer } from 'vite';
import type { Exhibit, ExhibitKind } from '../../engine/types.ts';
import { BLADE, CORNER, PAINT, REST, TAPE, TEAR, TIP } from '../src/exhibits/bombay.ts';
import { set, wrap } from '../src/exhibits/words.ts';

const cacheDir = mkdtempSync(join(tmpdir(), 'alibi-vite-exhibits-'));
let vite: ViteDevServer;
let Drawn: FunctionComponent<{ exhibit: Exhibit; name: string; size: 'thumb' | 'full' }>;
let arts: string[];

before(async () => {
  vite = await createServer({
    configFile: fileURLToPath(new URL('../vite.config.ts', import.meta.url)), logLevel: 'error', appType: 'custom', cacheDir,
    server: { middlewareMode: true, ws: false, watch: null },
  });
  Drawn = (await vite.ssrLoadModule('/src/exhibits/Exhibit.tsx')).Exhibit;
  arts = Object.keys((await vite.ssrLoadModule('/src/exhibits/drawings.ts')).ART);
});
after(async () => {
  await vite.close();
  rmSync(cacheDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
});

const kinds: ExhibitKind[] = ['photo', 'phone', 'receipt', 'document', 'diary', 'object'];
const show = (exhibit: Exhibit, size: 'thumb' | 'full' = 'full') => renderToStaticMarkup(createElement(Drawn, { exhibit, name: 'A find', size }));
const unescape = (s: string) => s.replaceAll('&quot;', '"').replaceAll('&#x27;', "'").replaceAll('&amp;', '&');
/** What a reader sees under the drawing or hears, and the words in the drawing itself. */
const caption = (html: string) => unescape(/<figcaption>(.*)<\/figcaption>/s.exec(html)?.[1] ?? '');
const inked = (html: string) => unescape([...html.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]).join(' '));

test('every drawing and every kind is a clean picture of its own, in both sizes, with or without words', () => {
  const seen = new Set<string>();
  const all: Exhibit[] = [...arts.map((art): Exhibit => ({ kind: 'object', art })), ...kinds.map((kind) => ({ kind }))];
  for (const exhibit of all) {
    for (const size of ['thumb', 'full'] as const) {
      for (const x of [exhibit, { ...exhibit, title: 'Title', lines: ['One: two', 'Three'], caption: 'Four' }]) {
        const html = show(x, size);
        assert.match(html, /<svg[^>]*role="img" aria-label="A find"/);
        assert.doesNotMatch(html, /NaN|undefined|Infinity/, `${x.art ?? x.kind}`);
      }
    }
    seen.add(show(exhibit).replace(/_R_\w*_/g, ''));
  }
  assert.equal(seen.size, all.length - 1, 'only the plain diary shares a drawing');
});

test('a drawing has no words of its own', () => {
  for (const art of arts) assert.equal(inked(show({ kind: 'object', art })), '', art);
  for (const kind of kinds) assert.equal(inked(show({ kind })), '', kind);
});

test('all the writing is there as text, and is on view in the drawing or below it', () => {
  const exhibit = { title: 'A long enough title', lines: ['Rs 40 to A. Person, 9:15 pm, Some Road', 'FORM 12-B', 'In pencil: "Who is this?"', 'Signed'], caption: 'Found today.' };
  for (const x of [...arts.map((art) => ({ kind: 'object' as const, art })), ...kinds.map((kind) => ({ kind }))]) {
    const text = caption(show({ ...x, ...exhibit }));
    for (const line of [exhibit.title, ...exhibit.lines, exhibit.caption]) assert.ok(text.includes(line), `${JSON.stringify(x)}: ${line}`);
  }
  const page = show({ kind: 'document', ...exhibit });
  for (const line of [exhibit.title, ...exhibit.lines]) assert.ok(inked(page).replace(/\s+/g, ' ').includes(line), line);
  assert.equal(caption(page).match(/exhibit-drawn/g)!.length, 5);
  assert.doesNotMatch(caption(show({ kind: 'object', ...exhibit })), /exhibit-drawn/);
});

test('writing too long for the page is shown below it instead', () => {
  const line = 'word '.repeat(400).trim();
  const html = show({ kind: 'document', lines: [line] });
  assert.match(inked(html), /…$/);
  assert.ok(caption(html).includes(`<p>${line}</p>`));
});

test('a thumbnail has strokes in place of writing', () => {
  const html = show({ kind: 'document', title: 'Title', lines: ['Some words'], caption: 'Below' }, 'thumb');
  assert.doesNotMatch(html, /<text|figcaption|Some words/);
});

test('unknown drawings, and names every object has, fall back to the kind', () => {
  const plain = show({ kind: 'receipt' });
  for (const art of ['no-such-thing', 'constructor', '__proto__']) assert.equal(show({ kind: 'receipt', art }), plain);
});

test('rows stay inside their width, and long words are broken', () => {
  assert.deepEqual(wrap('one two', 1000, 20, 'mono'), ['one two']);
  const rows = wrap(`short ${'x'.repeat(50)} end`, 122, 20, 'mono');
  assert.ok(rows.every((r) => r.length <= 10), rows.join('|'));
  assert.equal(rows.join('').replaceAll(' ', ''), `short${'x'.repeat(50)}end`);
  const box = { text: ['a few words here'], x: 0, y: 0, w: 200, h: 100, size: 40, min: 20, font: 'serif' as const, fill: '#000' };
  const setting = set(box);
  assert.ok(setting.fits && setting.size >= 20 && setting.rows.every((r) => r.y <= 100));
});

test('drawings shown together never share an id', () => {
  const html = renderToStaticMarkup(createElement('div', null, [...arts, ...arts].map((art, key) => createElement(Drawn, { key, exhibit: { kind: 'object', art }, name: 'x', size: 'thumb' }))));
  const ids = [...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]!);
  assert.equal(new Set(ids).size, ids.length);
  for (const [, used] of html.matchAll(/url\(#([^)]+)\)/g)) assert.ok(ids.includes(used!), used);
});

test('the same silk is in all the pictures that show it, and one person in the group wears it', () => {
  const silk = '#1f7a4e';
  const gold = '#dfae40';
  for (const art of ['silk-shawl', 'group-haldi']) {
    const html = show({ kind: 'photo', art });
    assert.ok(html.includes(silk) && html.includes(gold), art);
  }
  assert.ok(!show({ kind: 'photo', art: 'night-window' }).includes(silk), 'only its shape by night');
  const people = show({ kind: 'photo', art: 'group-haldi' }).split('<g transform="translate(').filter((g) => /scale\(0\.\d+\)">/.test(g.slice(0, 60)));
  assert.equal(people.filter((g) => g.includes(silk)).length, 1);
});

test('things that belong together match: the torn leaf, the paint, the blade and the tape', () => {
  const html = (art: string) => show({ kind: 'object', art });
  assert.ok(CORNER.includes(TEAR) && REST.includes(TEAR));
  assert.ok(html('wall-calendar').includes(CORNER) && !html('wall-calendar').includes(REST));
  assert.ok(html('calendar-parcel').includes(REST) && !html('calendar-parcel').includes(CORNER));
  for (const art of ['forced-door', 'paper-knife']) assert.ok(html(art).includes(TIP) && html(art).includes(PAINT.mid), art);
  assert.ok(TIP.startsWith(`M${-BLADE / 2} `) && TIP.includes(`L${BLADE / 2} `));
  assert.ok(html('tied-bundle').includes(TAPE.mid));
  assert.ok(!html('office-window').includes(PAINT.mid));
});

test('every drawing named in a case exists, and shows all its writing', () => {
  const dir = new URL('../../cases/', import.meta.url);
  for (const file of readdirSync(dir).filter((f) => f.endsWith('.json'))) {
    const { clues } = JSON.parse(readFileSync(new URL(file, dir), 'utf8')) as { clues: { name: string; exhibit?: Exhibit }[] };
    for (const { name, exhibit } of clues) {
      if (!exhibit) continue;
      assert.ok(!exhibit.art || arts.includes(exhibit.art), `${file}: ${exhibit.art}`);
      const html = show(exhibit);
      assert.doesNotMatch(inked(html), /…/, `${file}: ${name}`);
      for (const line of exhibit.lines ?? []) assert.ok(caption(html).includes(`<p class="exhibit-drawn">${line}</p>`), `${file}: ${name}: ${line}`);
    }
  }
});

test('nothing in an exhibit moves', () => {
  const css = readFileSync(new URL('../src/exhibits/exhibits.css', import.meta.url), 'utf8');
  assert.match(css, /\.exhibit-art \* \{ animation: none !important; \}/);
  const dir = new URL('../src/exhibits/', import.meta.url);
  for (const file of readdirSync(dir)) assert.doesNotMatch(readFileSync(new URL(file, dir), 'utf8'), /<animate|@keyframes/, file);
});
