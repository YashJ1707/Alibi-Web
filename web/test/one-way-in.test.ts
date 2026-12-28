// The farm of One Way In: its rooms before and after things happen, its close views, and its pictures.
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { after, before, test } from 'node:test';
import { createElement } from 'react';
import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import type { ViteDevServer } from 'vite';
import type { Area, CaseArt, PlaceNow } from '../src/scene/art.ts';
import type * as Scenes from '../src/scene/scenes.tsx';
import type { SceneUi } from '../src/scene/types.ts';

interface CaseProp { id: string; name: string; onEvent?: string; untilEvent?: string; inside?: { id: string; onEvent?: string }[] }
interface CasePlace { id: string; name: string; exits: string[]; props: CaseProp[] }
interface CaseText { places: CasePlace[]; suspects: { id: string; home: string }[]; intro: { art?: string }[]; reveal?: { art?: string } }
const { places, suspects, intro, reveal } = JSON.parse(readFileSync(new URL('../../cases/one-way-in.json', import.meta.url), 'utf8')) as CaseText;

const cacheDir = mkdtempSync(join(tmpdir(), 'alibi-farm-'));
let vite: ViteDevServer;
let scenes: typeof Scenes;
let art: CaseArt;
before(async () => {
  vite = await createServer({
    configFile: fileURLToPath(new URL('../vite.config.ts', import.meta.url)), logLevel: 'error', appType: 'custom', cacheDir,
    server: { middlewareMode: true, ws: false, watch: null },
  });
  scenes = (await vite.ssrLoadModule('/src/scene/scenes.tsx')) as typeof Scenes;
  art = (await vite.ssrLoadModule('/src/scene/cases/index.ts')).artFor('one-way-in') as CaseArt;
});
after(async () => {
  await vite.close();
  rmSync(cacheDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
});

/** What is in sight at first, and once everything that can happen has. */
const atFirst = (place: CasePlace) => place.props.filter((p) => !p.onEvent);
const atLast = (place: CasePlace) => place.props.filter((p) => !p.untilEvent);
/** Two things of which one takes the other's place, so that they are never there together. */
const swapped = (place: CasePlace, a: string, b: string) => {
  const [p, q] = [a, b].map((id) => place.props.find((x) => x.id === id));
  return !!((p?.untilEvent && p.untilEvent === q?.onEvent) || (q?.untilEvent && q.untilEvent === p?.onEvent));
};

const noop = () => {};
const uiFor = (place: CasePlace, props = atFirst(place)): SceneUi => ({
  props: Object.fromEntries(props.map((p) => [p.id, { name: p.name, examined: false, done: false }])),
  exits: Object.fromEntries(place.exits.map((id) => [id, places.find((p) => p.id === id)!.name])),
  disabled: false, onProp: noop, onExit: noop, onFocus: noop,
});
const now = (visible: string[], dead: string[] = []): PlaceNow => ({ visible: new Set(visible), examined: new Set(), dead: new Set(dead) });
const render = (place: string, ui: SceneUi | null, light = 0.5, at?: PlaceNow) => renderToStaticMarkup(createElement(scenes.Scene, { place, art: art.places[place], light, ui, now: at }));
const picture = (node: ReactNode) => renderToStaticMarkup(createElement('svg', null, node));

type Rect = Pick<Area, 'x' | 'y' | 'w' | 'h'>;
const spots = (id: string) => Object.entries({ ...art.places[id]!.props, ...art.places[id]!.exits });
const overlap = (a: Rect, b: Rect) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
const inside = (x: number, y: number, r: Rect) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
/** The share of a rectangle lying under any of the others, sampled on a grid. */
function hidden(a: Rect, over: Rect[]): number {
  let under = 0;
  for (let i = 0; i < 40; i += 1) for (let j = 0; j < 40; j += 1) {
    if (over.some((r) => inside(a.x + ((i + 0.5) * a.w) / 40, a.y + ((j + 0.5) * a.h) / 40, r))) under += 1;
  }
  return under / 1600;
}

test('every room is drawn, with a spot for exactly its things and ways out', () => {
  assert.deepEqual(Object.keys(art.places).sort(), places.map((p) => p.id).sort());
  for (const place of places) {
    assert.deepEqual(Object.keys(art.places[place.id]!.props).sort(), place.props.map((p) => p.id).sort(), place.id);
    assert.deepEqual(Object.keys(art.places[place.id]!.exits).sort(), [...place.exits].sort(), place.id);
  }
});

test('hotspots are large, inside the safe area and apart', () => {
  for (const place of places) spots(place.id).forEach(([name, a], i, all) => {
    assert.ok(a.w >= 90 && a.h >= 90, `${name} is too small`);
    assert.ok(a.x >= 40 && a.x + a.w <= 1560 && a.y >= 110 && a.y + a.h <= 860, `${name} is outside the safe area`);
    for (const [other, b] of all.slice(i + 1)) assert.ok(!overlap(a, b) || swapped(place, name, other), `${name} overlaps ${other}`);
  });
});

/** The shell's rectangle over a figure. */
const body = ({ x, y, scale }: { x: number; y: number; scale: number }) => ({ x: x - 100 * scale, y: y - 636 * scale, w: 200 * scale, h: 640 * scale, feet: y, mid: x, scale });
/** Each home with its host alone, then with one, two and three others. */
const crowds = (place: string) => suspects.filter((s) => s.home === place).flatMap(({ id }) => {
  const { spot, company } = art.stands[id]!;
  return [0, 1, 2, 3].map((k) => [spot, ...company.slice(0, k)].map(body));
});

test('every suspect has a spot at home and three for company, nearest first', () => {
  assert.deepEqual(Object.keys(art.stands).sort(), suspects.map((s) => s.id).sort());
  for (const { id } of suspects) {
    const { spot, company } = art.stands[id]!;
    const away = company.map((c) => Math.abs(c.x - spot.x));
    assert.equal(away.length, 3);
    assert.deepEqual(away, [...away].sort((a, b) => a - b), id);
  }
});

test('no crowd hides a thing or a way out, and everyone in it can be clicked', () => {
  assert.equal(places.flatMap((p) => crowds(p.id)).length, 16);
  for (const { id } of places) for (const crowd of crowds(id)) {
    for (const [name, a] of spots(id)) {
      assert.ok(hidden(a, crowd) <= 0.25, `${name} is ${hidden(a, crowd)} hidden in ${id}`);
      assert.ok(!crowd.some((p) => inside(a.x + a.w / 2, a.y + a.h / 2, p)), `the centre of ${name} is hidden in ${id}`);
    }
    const order = [...crowd].sort((a, b) => a.feet - b.feet);
    order.forEach((p, i) => {
      const over = order.slice(i + 1);
      assert.ok(hidden(p, over) <= 0.4, `${p.mid} is mostly covered in ${id}`);
      for (const up of [560, 420]) assert.ok(!over.some((o) => inside(p.mid, p.feet - up * p.scale, o)), `${p.mid} is covered in ${id}`);
      assert.ok(p.x >= 40 && p.x + p.w <= 1560, `${p.mid} is off the edge`);
    });
  }
});

test('the labels of the ways out stay on screen, apart and clear of people', () => {
  for (const place of places) {
    const tags = [...render(place.id, uiFor(place)).matchAll(/class="hot hot-exit".*?class="hot-tag"[^>]*>(?:<path[^>]*><\/path>)?<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)"/g)]
      .map(([, x, y, w, h]) => ({ x: +x!, y: +y!, w: +w!, h: +h! }));
    assert.equal(tags.length, place.exits.length);
    tags.forEach((t, i) => {
      assert.ok(t.x >= 170 && t.x + t.w <= 1430, place.id);
      for (const other of tags.slice(i + 1)) assert.ok(!overlap(t, other), `labels overlap in ${place.id}`);
      for (const crowd of crowds(place.id)) assert.ok(hidden(t, crowd) <= 0.25, `a label is hidden in ${place.id}`);
    });
  }
});

/** No lettering, no broken numbers, and no id used without being there or there twice. */
function sound(html: string, what: string, prefix?: string) {
  assert.doesNotMatch(html, /<text|<title|<desc|NaN|undefined|Infinity/, what);
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]!);
  assert.equal(new Set(ids).size, ids.length, `${what} repeats an id`);
  // The people in a picture bring ids of their own.
  if (prefix) for (const id of ids) assert.ok(id.startsWith(prefix) || id.includes('R'), `${what}: ${id}`);
  for (const [, id] of html.matchAll(/url\(#([^)]+)\)/g)) assert.ok(ids.includes(id!), `${what} uses ${id}`);
}

test('rooms hold no lettering or broken numbers at any hour, and change with the light', () => {
  for (const { id } of places) {
    for (const light of [0, 0.5, 1]) sound(render(id, null, light), id);
    assert.notEqual(render(id, null, 0), render(id, null, 1));
  }
  assert.equal(new Set(places.map((p) => render(p.id, null).replace(/data-place="[^"]*"/, ''))).size, places.length);
});

test('the cover and every opening picture the case names are drawn, each its own', () => {
  assert.deepEqual(Object.keys(art.intro).sort(), intro.flatMap((p) => p.art ?? []).sort());
  const drawings = [art.cover, ...Object.values(art.intro)].map((draw) => picture(draw('p1-')));
  drawings.forEach((html, i) => sound(html, `picture ${i}`, 'p1-'));
  assert.equal(new Set(drawings).size, drawings.length);
});

test('the four in the opening picture can be lit one after another', () => {
  assert.deepEqual([...picture(art.intro.people!('p1-')).matchAll(/class="opening-figure" style="--n:(\d)"/g)].map((m) => m[1]), ['0', '1', '2', '3']);
});

test('things with things in them have a close view, and the floor plan has every room once', () => {
  for (const p of places.flatMap((x) => x.props)) if (p.inside) for (const { id } of p.inside) assert.ok(art.closeups[p.id]?.areas[id], `${p.id}: ${id}`);
  assert.deepEqual(art.floors!.flatMap((f) => f.places).sort(), places.map((p) => p.id).sort());
});

test('the pictures for the end are drawn', () => {
  assert.deepEqual(Object.keys(art.reveal ?? {}), [reveal!.art]);
  sound(picture(art.reveal![reveal!.art!]!('p1-')), 'reveal', 'p1-');
  assert.ok(art.arrest);
  sound(picture(art.arrest.outside('p1-')), 'outside', 'p1-');
  assert.match(picture(art.arrest.car({ id: 'p1-', moving: true })), /finale-hinge.*finale-wheel/s);
});

test('rooms change with what has happened, and are sound afterwards', () => {
  for (const place of places) {
    const first = render(place.id, null, 0.5, now(atFirst(place).map((p) => p.id)));
    assert.equal(first, render(place.id, null, 0.5), `${place.id} says more than is known`);
    if (atLast(place).length === atFirst(place).length && !place.props.some((p) => p.onEvent)) continue;
    const last = render(place.id, null, 0.5, now(atLast(place).map((p) => p.id)));
    assert.notEqual(last, first, place.id);
    sound(last, place.id);
    sound(render(place.id, null, 0.2, now(atLast(place).map((p) => p.id), [suspects[0]!.id])), place.id);
  }
});

test('names of things now in sight do not lie over one another', () => {
  for (const place of places) for (const props of [atFirst(place), atLast(place)]) {
    const tags = [...render(place.id, uiFor(place, props)).matchAll(/class="hot-tag"[^>]*>(?:<path[^>]*><\/path>)?<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)"/g)].map(([, x, y, w, h]) => ({ x: +x!, y: +y!, w: +w!, h: +h! }));
    assert.equal(tags.length, props.length + place.exits.length);
    tags.forEach((t, i) => { for (const other of tags.slice(i + 1)) assert.ok(!overlap(t, other), `${place.id}: ${JSON.stringify([t, other])}`); });
  }
});

test('a thing found inside another is not in its close view until it can be seen there', () => {
  for (const p of places.flatMap((x) => x.props)) for (const { id } of p.inside ?? []) {
    const all = p.inside!.map((i) => i.id);
    const draw = (visible: string[]) => picture(art.closeups[p.id]!.paint({ visible: new Set(visible), examined: new Set() }, 'c1-'));
    assert.notEqual(draw(all), draw(all.filter((v) => v !== id)), id);
    sound(draw(all), p.id, 'c1-');
    sound(draw([]), p.id, 'c1-');
    const a = art.closeups[p.id]!.areas[id]!;
    assert.ok(a.w >= 90 && a.h >= 90 && a.x >= 40 && a.x + a.w <= 1560 && a.y >= 100 && a.y + a.h <= 860, id);
    for (const other of all) if (other !== id) assert.ok(!overlap(a, art.closeups[p.id]!.areas[other]!), `${id} overlaps ${other}`);
  }
});

test('nothing drawn before the sheet is straightened gives it away, and afterwards it shows in the room and close to', async () => {
  const { BareFoot } = (await vite.ssrLoadModule('/src/scene/farm/parts.tsx')) as { BareFoot: () => ReactNode };
  const mark = /<path d="([^"]+)"/.exec(picture(createElement(BareFoot)))![1]!;
  const hall = places.find((p) => p.id === 'hall')!;
  const sheets = hall.props.find((p) => p.id === 'sheets')!;
  assert.ok(sheets.inside!.find((p) => p.id === 'foot')!.onEvent, 'it waits for an event');
  const known = [...atFirst(hall).map((p) => p.id), ...sheets.inside!.filter((p) => !p.onEvent).map((p) => p.id)];
  const near = (visible: string[]) => picture(art.closeups.sheets!.paint({ visible: new Set(visible), examined: new Set(['sheets']) }, 'c1-'));
  const early = [render('hall', uiFor(hall), 0.5, now(known)), render('hall', uiFor(hall)), near(known),
    ...[art.cover, ...Object.values(art.intro)].map((draw) => picture(draw('p1-')))];
  for (const html of early) {
    assert.ok(!html.includes(mark), 'it is drawn too early');
    assert.doesNotMatch(html, /foot|toe|heel/i);
  }
  for (const html of [render('hall', uiFor(hall), 0.5, now([...known, 'foot'])), near([...known, 'foot'])]) assert.ok(html.includes(mark));
});
