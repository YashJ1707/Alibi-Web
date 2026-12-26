// The six drawn places, loaded through Vite and rendered to HTML.
import assert from 'node:assert/strict';
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { after, before, test } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import type { ViteDevServer } from 'vite';
import type * as Scenes from '../src/scene/scenes.tsx';
import type { SceneUi } from '../src/scene/types.ts';

interface CasePlace { id: string; name: string; props: { id: string; name: string }[] }
const { places } = JSON.parse(readFileSync(new URL('../../cases/haldi-night.json', import.meta.url), 'utf8')) as { places: CasePlace[] };

const config = fileURLToPath(new URL('../vite.config.ts', import.meta.url));
const cacheDir = mkdtempSync(join(tmpdir(), 'alibi-scenes-'));
let vite: ViteDevServer;
let scenes: typeof Scenes;

before(async () => {
  vite = await createServer({
    configFile: config, logLevel: 'error', appType: 'custom', cacheDir,
    server: { middlewareMode: true, ws: false, watch: null },
  });
  scenes = (await vite.ssrLoadModule('/src/scene/scenes.tsx')) as typeof Scenes;
});
after(async () => {
  await vite.close();
  rmSync(cacheDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
});

const noop = () => {};
function uiFor(place: CasePlace, over: Partial<SceneUi> = {}): SceneUi {
  return {
    props: Object.fromEntries(place.props.map((p) => [p.id, { name: p.name, examined: false }])),
    exits: Object.fromEntries((scenes.EXITS[place.id] ?? []).map((id) => [id, places.find((p) => p.id === id)!.name])),
    disabled: false, onProp: noop, onExit: noop, onFocus: noop,
    ...over,
  };
}
const render = (place: string, ui: SceneUi | null, light = 0.5) => renderToStaticMarkup(createElement(scenes.Scene, { place, light, ui }));
const labels = (html: string) => [...html.matchAll(/role="button"[^>]*?aria-label="([^"]+)"/g)].map((m) => m[1]!).sort();

/** The hit rectangle of every hotspot, by its label. */
const areas = (html: string) => [...html.matchAll(/aria-label="([^"]+)"[^>]*><rect class="hot-area" x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)"/g)]
  .map(([, label, x, y, w, h]) => ({ label: label!, x: +x!, y: +y!, w: +w!, h: +h! }));
type Rect = { x: number; y: number; w: number; h: number };
const overlap = (a: Rect, b: Rect) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

test('every prop and exit of the case has exactly one hotspot', () => {
  assert.deepEqual(places.map((p) => p.id).sort(), Object.keys(scenes.EXITS).sort());
  for (const place of places) {
    const want = [
      ...place.props.map((p) => `Examine: ${p.name}`),
      ...scenes.EXITS[place.id]!.map((id) => `Go to: ${places.find((p) => p.id === id)!.name}`),
    ].sort();
    const html = render(place.id, uiFor(place));
    assert.deepEqual(labels(html), want, place.id);
    assert.equal(areas(html).length, want.length, place.id);
  }
});

test('exits work both ways and every place can be reached from the start', () => {
  for (const [from, to] of Object.entries(scenes.EXITS)) for (const id of to) assert.ok(scenes.EXITS[id]?.includes(from), `${id} -> ${from}`);
  const seen = new Set([scenes.START_PLACE]);
  for (const id of seen) for (const next of scenes.EXITS[id]!) seen.add(next);
  assert.equal(seen.size, places.length);
});

test('hotspots are large, inside the safe area and apart', () => {
  for (const place of places) {
    const spots = areas(render(place.id, uiFor(place)));
    spots.forEach((a, i) => {
      assert.ok(a.w >= 90 && a.h >= 90, `${a.label} is too small`);
      assert.ok(a.x >= 40 && a.x + a.w <= 1560 && a.y >= 110 && a.y + a.h <= 860, `${a.label} is outside the safe area`);
      for (const b of spots.slice(i + 1)) assert.ok(!overlap(a, b), `${a.label} overlaps ${b.label}`);
    });
  }
});

/** What a person can be clicked by: the shell's rectangle over a figure. */
const body = ({ x, y, scale }: { x: number; y: number; scale: number }) => ({ x: x - 100 * scale, y: y - 636 * scale, w: 200 * scale, h: 640 * scale, feet: y, mid: x, scale });
type Body = ReturnType<typeof body>;
const inside = (x: number, y: number, r: Rect) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;

/** The share of a rectangle lying under any of the others, sampled on a fine grid. */
function hidden(a: Rect, over: Rect[]): number {
  let under = 0;
  for (let i = 0; i < 40; i += 1) for (let j = 0; j < 40; j += 1) {
    if (over.some((r) => inside(a.x + ((i + 0.5) * a.w) / 40, a.y + ((j + 0.5) * a.h) / 40, r))) under += 1;
  }
  return under / 1600;
}

/** Every way up to four people can stand in one place: at each home there, nobody, or the host and the first k company spots. */
function crowds(place: string): Body[][] {
  let all: Body[][] = [[]];
  for (const home of Object.values(scenes.HOMES).filter((h) => h.place === place)) {
    const groups = [[], ...[0, 1, 2, 3].map((k) => [home.spot, ...home.company.slice(0, k)].map(body))];
    all = all.flatMap((c) => groups.map((g) => [...c, ...g])).filter((c) => c.length <= 4);
  }
  return all.filter((c) => c.length > 0);
}

test('every home has three company spots, and every suspect of the case has a home', () => {
  assert.deepEqual(Object.keys(scenes.HOMES).sort(), ['anand', 'kusum', 'meera', 'rohit']);
  for (const { place, spot, company } of Object.values(scenes.HOMES)) {
    assert.ok(places.some((p) => p.id === place));
    assert.equal(company.length, 3);
    const away = company.map((c) => Math.abs(c.x - spot.x));
    assert.deepEqual(away, [...away].sort((a, b) => a - b), 'nearest first');
  }
});

test('no crowd hides a prop or an exit, and everyone in it can be clicked', () => {
  let checked = 0;
  for (const place of places) {
    const spots = areas(render(place.id, uiFor(place)));
    for (const crowd of crowds(place.id)) {
      checked += 1;
      const who = `${place.id}: ${crowd.map((p) => p.mid).join(',')}`;
      for (const a of spots) {
        assert.ok(hidden(a, crowd) <= 0.25, `${a.label} is ${hidden(a, crowd)} hidden in ${who}`);
        assert.ok(!crowd.some((p) => inside(a.x + a.w / 2, a.y + a.h / 2, p)), `the centre of ${a.label} is hidden in ${who}`);
      }
      // Drawn in order of the feet, nearer people over farther ones.
      const order = [...crowd].sort((a, b) => a.feet - b.feet);
      order.forEach((p, i) => {
        const over = order.slice(i + 1);
        assert.ok(hidden(p, over) <= 0.4, `${p.mid} is mostly covered in ${who}`);
        for (const [name, up] of [['head', 560], ['chest', 420]] as const) {
          assert.ok(!over.some((o) => inside(p.mid, p.feet - up * p.scale, o)), `the ${name} of ${p.mid} is covered in ${who}`);
        }
        assert.ok(p.x >= 40 && p.x + p.w <= 1560, `${p.mid} is off the edge`);
      });
    }
  }
  assert.ok(checked > 20);
});

test('people are drawn above the props and exits, and below the foreground', () => {
  const html = renderToStaticMarkup(createElement(scenes.Scene, { place: 'courtyard', light: 0, ui: uiFor(places.find((p) => p.id === 'courtyard')!) }, createElement('g', { id: 'somebody' })));
  const order = ['layer-mid', 'mix-blend-mode', 'layer-hot', 'layer-people', 'somebody', 'layer-front'].map((mark) => html.indexOf(mark));
  assert.ok(order.every((at, i) => at >= 0 && (i === 0 || at > order[i - 1]!)), String(order));
});

test('exit labels stay clear of the window edges, of each other and of the people', () => {
  for (const place of places) {
    const html = render(place.id, uiFor(place));
    const tags = [...html.matchAll(/class="hot hot-exit".*?class="hot-tag"[^>]*>(?:<path[^>]*><\/path>)?<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)"/g)]
      .map(([, x, y, w, h]) => ({ x: +x!, y: +y!, w: +w!, h: +h! }));
    assert.equal(tags.length, scenes.EXITS[place.id]!.length);
    tags.forEach((t, i) => {
      assert.ok(t.x >= 170 && t.x + t.w <= 1430, `${place.id} exit label at ${t.x}..${t.x + t.w}`);
      for (const other of tags.slice(i + 1)) assert.ok(!overlap(t, other), `${place.id} exit labels overlap`);
      for (const crowd of crowds(place.id)) assert.ok(hidden(t, crowd) <= 0.25, `${place.id} exit label hidden`);
    });
  }
});

test('nothing in the drawings or their comments singles out what a prop holds', () => {
  const dir = new URL('../src/scene/places/', import.meta.url);
  for (const file of readdirSync(dir)) {
    const source = readFileSync(new URL(file, dir), 'utf8');
    assert.doesNotMatch(source, /pocket book|pages waiting|gap behind|police[^\n]*marker|numbered marker/i, file);
  }
  // The only lettering in any scene is the meter's reading.
  const lettering = places.flatMap((p) => [...render(p.id, null).matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]));
  assert.deepEqual(lettering, ['04721']);
});

test('examined and disabled hotspots say so', () => {
  const study = places.find((p) => p.id === 'study')!;
  const examined = uiFor(study, { props: { desk: { name: 'Writing desk', examined: true } } });
  assert.match(render('study', examined), /aria-label="Look again: Writing desk"/);
  assert.doesNotMatch(render('study', examined), /class="glint"/);
  const off = render('study', uiFor(study, { disabled: true }));
  assert.doesNotMatch(off, /tabindex="0"/);
  assert.match(off, /aria-disabled="true"/);
});

test('scenery alone has no buttons, six distinct drawings, and no broken numbers', () => {
  const drawings = new Set<string>();
  for (const place of places) {
    for (const light of [0, 0.5, 1]) {
      const html = render(place.id, null, light);
      assert.doesNotMatch(html, /role="button"|tabindex/, place.id);
      assert.doesNotMatch(html, /NaN|undefined|Infinity/, place.id);
      assert.doesNotMatch(render(place.id, uiFor(place), light), /NaN|undefined|Infinity/, place.id);
      assert.ok(html.includes(`data-place="${place.id}"`));
    }
    // Ids differ per instance, so they are taken out before comparing.
    drawings.add(render(place.id, null).replace(/data-place="[^"]*"/, '').replace(/s[A-Za-z0-9]*R[A-Za-z0-9]*-/g, ''));
  }
  assert.equal(drawings.size, places.length);
  assert.notEqual(render('courtyard', null, 0), render('courtyard', null, 1));
});

test('a place with no drawing still lists its props and exits', () => {
  const props = Object.fromEntries(Array.from({ length: 7 }, (_, i) => [`p${i}`, { name: `Thing ${i}`, examined: false }]));
  const ui: SceneUi = { props, exits: { courtyard: 'Courtyard' }, disabled: false, onProp: noop, onExit: noop, onFocus: noop };
  for (const place of ['attic', 'constructor']) {
    const spots = areas(render(place, ui));
    assert.equal(spots.length, 8);
    spots.forEach((a, i) => spots.slice(i + 1).forEach((b) => assert.ok(!overlap(a, b), `${a.label} overlaps ${b.label}`)));
    assert.doesNotMatch(render(place, ui), /NaN|undefined/);
  }
  // A known place given something its drawing has no spot for.
  assert.deepEqual(labels(render('kitchen', ui)).length, 8);
});
