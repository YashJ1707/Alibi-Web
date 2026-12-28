// Haldi Night's drawn places, loaded through Vite and rendered to HTML.
import assert from 'node:assert/strict';
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { after, before, test } from 'node:test';
import { createElement } from 'react';
import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import type { ViteDevServer } from 'vite';
import type { CaseArt } from '../src/scene/art.ts';
import type * as Scenes from '../src/scene/scenes.tsx';
import type { SceneUi } from '../src/scene/types.ts';

interface CaseProp { id: string; name: string; inside?: CaseProp[] }
interface CasePlace { id: string; name: string; exits: string[]; props: CaseProp[] }
interface CaseText { places: CasePlace[]; startPlaceId: string; suspects: { id: string; home: string; look: string }[]; intro: { art?: string }[] }
const { places, startPlaceId, suspects, intro } = JSON.parse(readFileSync(new URL('../../cases/haldi-night.json', import.meta.url), 'utf8')) as CaseText;

const config = fileURLToPath(new URL('../vite.config.ts', import.meta.url));
const cacheDir = mkdtempSync(join(tmpdir(), 'alibi-scenes-'));
let vite: ViteDevServer;
let scenes: typeof Scenes;
let art: CaseArt;

before(async () => {
  vite = await createServer({
    configFile: config, logLevel: 'error', appType: 'custom', cacheDir,
    server: { middlewareMode: true, ws: false, watch: null },
  });
  scenes = (await vite.ssrLoadModule('/src/scene/scenes.tsx')) as typeof Scenes;
  art = (await vite.ssrLoadModule('/src/scene/cases/index.ts')).artFor('haldi-night') as CaseArt;
});
after(async () => {
  await vite.close();
  rmSync(cacheDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
});

const noop = () => {};
function uiFor(place: CasePlace, over: Partial<SceneUi> = {}): SceneUi {
  return {
    props: Object.fromEntries(place.props.map((p) => [p.id, { name: p.name, examined: false, done: false }])),
    exits: Object.fromEntries(place.exits.map((id) => [id, places.find((p) => p.id === id)!.name])),
    disabled: false, onProp: noop, onExit: noop, onFocus: noop,
    ...over,
  };
}
const render = (place: string, ui: SceneUi | null, light = 0.5) => renderToStaticMarkup(createElement(scenes.Scene, { place, art: Object.hasOwn(art.places, place) ? art.places[place] : undefined, light, ui }));
const labels = (html: string) => [...html.matchAll(/role="button"[^>]*?aria-label="([^"]+)"/g)].map((m) => m[1]!).sort();

/** The hit rectangle of every hotspot, by its label. */
const areas = (html: string) => [...html.matchAll(/aria-label="([^"]+)"[^>]*><rect class="hot-area" x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)"/g)]
  .map(([, label, x, y, w, h]) => ({ label: label!, x: +x!, y: +y!, w: +w!, h: +h! }));
type Rect = { x: number; y: number; w: number; h: number };
const overlap = (a: Rect, b: Rect) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

test('every prop and exit of the case has exactly one hotspot', () => {
  assert.deepEqual(places.map((p) => p.id).sort(), Object.keys(art.places).sort());
  for (const place of places) {
    const want = [
      ...place.props.map((p) => `Examine: ${p.name}`),
      ...place.exits.map((id) => `Go to: ${places.find((p) => p.id === id)!.name}`),
    ].sort();
    const html = render(place.id, uiFor(place));
    assert.deepEqual(labels(html), want, place.id);
    assert.equal(areas(html).length, want.length, place.id);
  }
});

test('exits work both ways and every place can be reached from the start', () => {
  const exits = Object.fromEntries(places.map((p) => [p.id, p.exits]));
  for (const [from, to] of Object.entries(exits)) for (const id of to) assert.ok(exits[id]?.includes(from), `${id} -> ${from}`);
  const seen = new Set([startPlaceId]);
  for (const id of seen) for (const next of exits[id]!) seen.add(next);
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
  for (const home of suspects.filter((s) => s.home === place).map((s) => art.stands[s.id]!)) {
    const groups = [[], ...[0, 1, 2, 3].map((k) => [home.spot, ...home.company.slice(0, k)].map(body))];
    all = all.flatMap((c) => groups.map((g) => [...c, ...g])).filter((c) => c.length <= 4);
  }
  return all.filter((c) => c.length > 0);
}

test('every suspect of the case has a drawn spot in a drawn place, with three company spots', () => {
  assert.equal(suspects.length, 4);
  for (const { id, home } of suspects) {
    const { spot, company } = art.stands[id]!;
    assert.ok(Object.hasOwn(art.places, home), home);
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
  const html = renderToStaticMarkup(createElement(scenes.Scene, { place: 'courtyard', art: art.places.courtyard, light: 0, ui: uiFor(places.find((p) => p.id === 'courtyard')!) }, createElement('g', { id: 'somebody' })));
  const order = ['layer-mid', 'mix-blend-mode', 'layer-hot', 'layer-people', 'somebody', 'layer-front'].map((mark) => html.indexOf(mark));
  assert.ok(order.every((at, i) => at >= 0 && (i === 0 || at > order[i - 1]!)), String(order));
});

test('exit labels stay clear of the window edges, of each other and of the people', () => {
  for (const place of places) {
    const html = render(place.id, uiFor(place));
    const tags = [...html.matchAll(/class="hot hot-exit".*?class="hot-tag"[^>]*>(?:<path[^>]*><\/path>)?<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)"/g)]
      .map(([, x, y, w, h]) => ({ x: +x!, y: +y!, w: +w!, h: +h! }));
    assert.equal(tags.length, place.exits.length);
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
  const examined = uiFor(study, { props: { desk: { name: 'Writing desk', examined: true, done: true } } });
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
  const props = Object.fromEntries(Array.from({ length: 7 }, (_, i) => [`p${i}`, { name: `Thing ${i}`, examined: false, done: false }]));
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

test('a thing with things in it has a drawing with a spot for each', () => {
  const holders = places.flatMap((p) => p.props).filter((x) => x.inside);
  assert.ok(holders.length > 5);
  for (const { id, inside } of holders) {
    const closeup = art.closeups[id];
    assert.ok(closeup, id);
    for (const x of inside!) assert.ok(closeup.areas[x.id], `${id}: ${x.id}`);
  }
});

/** No lettering, no broken numbers, and no id used without being there or there twice. */
function sound(html: string, what: string, prefix: string) {
  assert.doesNotMatch(html, /<text|<title|<desc|NaN|undefined|Infinity/, what);
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]!);
  assert.equal(new Set(ids).size, ids.length, `${what} repeats an id`);
  // The people in a picture bring ids of their own.
  for (const id of ids) assert.ok(id.startsWith(prefix) || id.includes('R'), `${what}: ${id}`);
  for (const [, id] of html.matchAll(/url\(#([^)]+)\)/g)) assert.ok(ids.includes(id!), `${what} uses ${id}`);
}
const picture = (node: ReactNode) => renderToStaticMarkup(createElement('svg', null, node));

test('every opening picture the case names is drawn, each its own, and none is left over', () => {
  assert.deepEqual(Object.keys(art.intro).sort(), intro.flatMap((p) => p.art ?? []).sort());
  const drawings = Object.entries(art.intro).map(([name, draw]) => {
    const html = picture(draw('p1-'));
    sound(html, name, 'p1-');
    return html;
  });
  assert.equal(new Set([picture(art.cover('p1-')), ...drawings]).size, drawings.length + 1);
});

test('the four in the opening picture stand in the order of the text, and can be lit one after another', () => {
  const html = picture(art.intro.people!('p1-'));
  assert.deepEqual([...html.matchAll(/class="opening-figure" style="--n:(\d)"/g)].map((m) => m[1]), ['0', '1', '2', '3']);
  assert.deepEqual([...html.matchAll(/data-look="(\w+)"/g)].map((m) => m[1]), ['meera', 'kusum', 'anand', 'rohit']);
});

test('the desk behind the menu holds no lettering or broken numbers', async () => {
  const { Desk } = await vite.ssrLoadModule('/src/menu/Desk.tsx');
  sound(picture(createElement(Desk, { id: 'd1' })), 'desk', 'd1');
});

test('every name for a picture that the case uses has one, and a name nobody drew has none', async () => {
  const { artFor, drawn } = await vite.ssrLoadModule('/src/scene/cases/index.ts');
  for (const panel of intro) if (panel.art) assert.ok(art.intro[panel.art], panel.art);
  for (const plan of art.floors!) for (const id of plan.places) assert.ok(places.some((p) => p.id === id), id);
  assert.equal(drawn(art.places, 'constructor'), undefined);
  assert.deepEqual(artFor('constructor').places, {});
  assert.match(renderToStaticMarkup(createElement('svg', null, artFor('nobody-drew-this').cover('x'))), /<path/);
});
