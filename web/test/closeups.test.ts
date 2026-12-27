// The close-up views of each case: a hotspot for every thing inside, and drawings that change with what has been seen.
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import type { ViteDevServer } from 'vite';
import type { CloseUpArt } from '../src/scene/art.ts';

interface Prop { id: string; after?: string; inside?: Prop[] }
/** Each case file, and where its views are. */
const CASES = [
  { id: 'haldi-night', file: 'haldi.tsx', name: 'haldiCloseups' },
  { id: 'tidy-burglary', file: 'tidy.tsx', name: 'tidyCloseups' },
].map((c) => {
  const { places } = JSON.parse(readFileSync(new URL(`../../cases/${c.id}.json`, import.meta.url), 'utf8')) as { places: { props: Prop[] }[] };
  return { ...c, parents: places.flatMap((p) => p.props).filter((p) => p.inside?.length) };
});

const cacheDir = mkdtempSync(join(tmpdir(), 'alibi-closeups-'));
let vite: ViteDevServer;
const views: Record<string, Record<string, CloseUpArt>> = {};
before(async () => {
  vite = await createServer({
    configFile: fileURLToPath(new URL('../vite.config.ts', import.meta.url)), logLevel: 'error', appType: 'custom', cacheDir,
    server: { middlewareMode: true, ws: false, watch: null },
  });
  for (const { id, file, name } of CASES) views[id] = (await vite.ssrLoadModule(`/src/scene/closeups/${file}`))[name] as Record<string, CloseUpArt>;
});
after(async () => {
  await vite.close();
  rmSync(cacheDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
});

/** Every set of things that can have been examined, with what is then visible, in the order of the case. */
function states(inside: Prop[]) {
  return Array.from({ length: 2 ** inside.length }, (_, bits) => inside.filter((_p, i) => bits & (1 << i)).map((p) => p.id))
    .filter((examined) => inside.every((p) => !p.after || !examined.includes(p.id) || examined.includes(p.after)))
    .map((examined) => ({ examined, visible: inside.filter((p) => !p.after || examined.includes(p.after)).map((p) => p.id) }));
}

for (const { id: caseId, parents } of CASES) {
  const view = (id: string) => views[caseId]![id]!;
  const draw = (prop: string, visible: string[], examined: string[], id = 'c1') =>
    renderToStaticMarkup(createElement('svg', null, view(prop).paint({ visible: new Set(visible), examined: new Set(examined) }, id)));

  test(`${caseId}: every thing with things inside has a view, with one area for each`, () => {
    assert.deepEqual(Object.keys(views[caseId]!).sort(), parents.map((p) => p.id).sort());
    for (const p of parents) assert.deepEqual(Object.keys(view(p.id).areas).sort(), p.inside!.map((i) => i.id).sort(), p.id);
  });

  test(`${caseId}: areas are inside the frame, large enough, and never mostly covered by a later one`, () => {
    for (const p of parents) {
      const { areas } = view(p.id);
      for (const [i, { id }] of p.inside!.entries()) {
        const a = areas[id]!;
        assert.ok(a.w >= 90 && a.h >= 90, `${id} is too small`);
        assert.ok(a.x >= 40 && a.x + a.w <= 1560 && a.y >= 100 && a.y + a.h <= 860, `${id} is outside the frame`);
        const later = p.inside!.slice(i + 1).map((o) => areas[o.id]!);
        let free = 0;
        for (let u = 0; u < 40; u += 1) for (let v = 0; v < 40; v += 1) {
          const x = a.x + ((u + 0.5) * a.w) / 40;
          const y = a.y + ((v + 0.5) * a.h) / 40;
          if (!later.some((b) => x > b.x && x < b.x + b.w && y > b.y && y < b.y + b.h)) free += 1;
        }
        assert.ok(free / 1600 >= 0.4, `${id} is ${1 - free / 1600} covered`);
        // Things found on opening or lifting another may lie over it. Nothing else overlaps.
        for (const other of p.inside!.slice(i + 1)) {
          const b = areas[other.id]!;
          const apart = a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y;
          assert.ok(apart || other.after === id, `${id} overlaps ${other.id}`);
        }
      }
    }
  });

  test(`${caseId}: each thing is drawn only once it is visible`, () => {
    for (const p of parents) for (const { visible, examined } of states(p.inside!)) for (const id of visible) {
      assert.ok(draw(p.id, visible, examined) !== draw(p.id, visible.filter((v) => v !== id), examined), `${id} in ${p.id}`);
    }
  });

  test(`${caseId}: whatever gives way to something else looks different afterwards`, () => {
    for (const p of parents) for (const first of new Set(p.inside!.flatMap((i) => i.after ?? []))) {
      const visible = p.inside!.map((i) => i.id);
      assert.ok(draw(p.id, visible, []) !== draw(p.id, visible, [first]), first);
    }
  });

  test(`${caseId}: drawings hold no lettering or broken numbers, and keep their ids to themselves`, () => {
    for (const p of parents) for (const { visible, examined } of [{ visible: [], examined: [] }, ...states(p.inside!)]) {
      const html = draw(p.id, visible, examined);
      assert.ok(!/<text|<title|<desc|NaN|undefined|Infinity/.test(html), p.id);
      for (const [, id] of html.matchAll(/\sid="([^"]+)"/g)) assert.ok(id!.startsWith('c1-'), id);
      for (const [, id] of html.matchAll(/url\(#([^)]+)\)/g)) assert.ok(html.includes(`id="${id}"`), `${p.id} uses ${id}`);
    }
  });
}

test('nothing in the source says what a thing means', () => {
  const dir = new URL('../src/scene/closeups/', import.meta.url);
  for (const file of readdirSync(dir)) {
    assert.doesNotMatch(readFileSync(new URL(file, dir), 'utf8'), /murder|weapon|blood|culprit|killer|stain|shawl of|meera|forge/i, file);
  }
});
