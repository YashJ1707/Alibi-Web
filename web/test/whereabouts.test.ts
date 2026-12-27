import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { PlayerView } from '../../engine/view.ts';
import { haldi } from '../../testing/support.ts';
import { whereabouts } from '../src/scene/whereabouts.ts';
import type { Stand } from '../src/scene/art.ts';
import type { Standing } from '../src/scene/whereabouts.ts';

const spot = (x: number) => ({ x, y: 760, scale: 0.7 }) as Stand['spot'];
const home = (place: string, x: number): Stand & { place: string } => ({ place, spot: spot(x), company: [spot(x + 100), spot(x + 200), spot(x + 300)] });
const homes: Record<string, Stand & { place: string }> = { a: home('yard', 300), b: home('yard', 900), c: home('kitchen', 700), d: home('terrace', 500) };
const ids = ['a', 'b', 'c', 'd'];
const seen = (...moves: [number, string, string][]): PlayerView['notices'] =>
  moves.map(([round, from, to], i) => ({ id: i + 1, kind: 'seen' as const, text: '', seen: { round, from, to } }));
const at = (notices: PlayerView['notices']) => whereabouts(ids.map((id) => ({ id, home: homes[id]!.place })), homes, notices);
const places = (all: Record<string, Standing>) => Object.values(all).map((s) => s.place);

test('everyone starts at home', () => {
  const all = at([]);
  for (const id of ids) assert.deepEqual([all[id]!.place, all[id]!.spot, all[id]!.with], [homes[id]!.place, homes[id]!.spot, null]);
});

test('a group meets at the home of the first one sought out, the others in order', () => {
  const all = at(seen([1, 'a', 'd'], [1, 'c', 'a'], [1, 'b', 'c']));
  assert.deepEqual(places(all), ['terrace', 'terrace', 'terrace', 'terrace']);
  assert.deepEqual([all.d!.spot.x, all.a!.spot.x, all.c!.spot.x, all.b!.spot.x], [500, 600, 700, 800]);
  assert.deepEqual([all.d!.with, all.a!.with, all.b!.with], [null, 'd', 'd']);
});

test('only the last round with sightings counts', () => {
  const all = at(seen([1, 'b', 'c'], [2, 'd', 'a']));
  assert.equal(all.d!.place, 'yard');
  assert.equal(all.b!.place, 'yard');
  assert.equal(all.c!.place, 'kitchen');
});

test('over every possible round, whoever was seen talking stands together and everyone else is at home', () => {
  const suspects = haldi().suspects;
  const who = suspects.map((s) => s.id);
  const at4 = Object.fromEntries(who.map((id, i) => [id, home(['yard', 'yard', 'kitchen', 'terrace'][i]!, 100 + i * 370)]));
  let rounds: [string, string][][] = [[]];
  for (const s of suspects) rounds = rounds.flatMap((r) => [r, ...s.canMessage.map((to): [string, string][] => [...r, [s.id, to]])]);
  assert.equal(rounds.length, suspects.reduce((n, s) => n * (s.canMessage.length + 1), 1));
  for (const round of rounds) {
    const all = whereabouts(who.map((id) => ({ id, home: at4[id]!.place })), at4, seen(...round.map(([from, to]): [number, string, string] => [1, from, to])));
    const talked = new Set(round.flat());
    const label = JSON.stringify(round);
    for (const [from, to] of round) assert.equal(all[from]!.place, all[to]!.place, label);
    for (const id of who) {
      if (!talked.has(id)) assert.deepEqual(all[id]!.spot, at4[id]!.spot, label);
      else assert.ok(round.some(([f, t]) => (f === id || t === id) && all[f === id ? t : f]!.place === all[id]!.place), label);
    }
    const stood = Object.values(all).map((s) => `${s.place} ${s.spot.x}`);
    assert.equal(new Set(stood).size, stood.length, `two on one spot: ${label}`);
  }
});

test('people nobody has drawn a spot for stand at home, apart from each other', () => {
  const all = whereabouts([{ id: 'y', home: 'attic' }, { id: 'z', home: 'attic' }], {}, []);
  assert.deepEqual([all.y!.place, all['z']!.place], ['attic', 'attic']);
  assert.ok(Math.abs(all.y!.spot.x - all['z']!.spot.x) >= 200);
});
