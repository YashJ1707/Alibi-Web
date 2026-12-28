import assert from 'node:assert/strict';
import { test } from 'node:test';
import { lookAround } from '../testing/support.ts';
import { fixtureSession as session } from '../testing/fixture.ts';
import type { CaseFile } from './types.ts';
import { newGame } from './game.ts';
import { toPlayerView } from './view.ts';
import type { PlayerView } from './view.ts';

const SECRET = 'SECRET-MESSAGE-WORDS';

/** Fails if the serialized view holds anything the player has not found. */
function assertNoLeak(c: CaseFile, view: PlayerView) {
  const json = JSON.stringify(view);
  const lacks = (text: string, what: string) => assert.ok(!json.includes(JSON.stringify(text).slice(1, -1)), `view leaks ${what}`);
  const foundClues = view.notebook.clues.map((x) => x.id);
  const saidClaims = view.notebook.claims.map((x) => x.id);
  for (const clue of c.clues) if (!foundClues.includes(clue.id)) lacks(clue.text, `clue ${clue.id}`);
  for (const claim of c.claims) if (!saidClaims.includes(claim.id)) lacks(claim.text, `claim ${claim.id}`);
  for (const s of c.suspects) {
    lacks(s.persona, `${s.id} persona`);
    lacks(s.motive, `${s.id} motive`);
    s.knowledge.forEach((k) => lacks(k, `${s.id} knowledge`));
  }
  if (view.status === 'playing') c.timeline.forEach((t) => lacks(t.text, 'timeline'));
  lacks(SECRET, 'a private message');
  for (const key of ['truth', 'brokenBy', 'unlock', 'replaces', 'reveals', 'moves', 'move', 'claimIds', 'known', 'messages', 'solution', 'culpritId', 'proofIds', 'canMessage', 'persona', 'knowledge', 'targetId']) {
    assert.ok(!json.includes(`"${key}":`), `view has field ${key}`);
  }
}

test('PlayerView leaks nothing at any stage of a game', async () => {
  const { s, caseFile: c } = session((_req, input) => {
    if (input.task !== 'message') return undefined;
    const all = input.recipients as { to: string }[];
    const r = all.find((x) => x.to === 'dev') ?? all[0]!;
    return { line: SECRET, move: 'protect', claimIds: [], to: r.to };
  });
  assertNoLeak(c, s.view);
  lookAround(s, 'office');
  assertNoLeak(c, s.view);
  await s.talk('asha', 'Where were you?');
  assertNoLeak(c, s.view);
  await s.talk('bela', 'And you?'); // ends Asha's interrogation: a round with private words
  assert.ok(s.view.notices.some((n) => n.kind === 'seen'));
  assertNoLeak(c, s.view);
  await s.end();
  await s.talk('asha', 'Explain this.', ['C-log']);
  assertNoLeak(c, s.view);
  s.accuse('chet', 'm-dues');
  assertNoLeak(c, s.view);
  s.accuse('asha', 'm-forgery');
  assert.equal(s.view.status, 'solved');
  assertNoLeak(c, s.view);
  assert.equal(s.view.ending!.timeline.length, c.timeline.length);
});

test('a prop shows only its name until it has been looked at', () => {
  const { s, caseFile } = session();
  const props = () => s.view.places.flatMap((p) => p.props);
  assert.ok(props().every((x) => x.text === null && !x.examined));
  for (const x of caseFile.places.flatMap((p) => p.props)) {
    assert.ok(!JSON.stringify(s.view).includes(JSON.stringify(x.text).slice(1, -1)), x.id);
  }
  for (const x of props()) assert.deepEqual(Object.keys(x).sort(), ['examined', 'id', 'name', 'text'], x.id);
  s.examine('desk');
  assert.deepEqual(props().filter((x) => x.examined).map((x) => x.id), ['desk']);
  assert.match(props().find((x) => x.id === 'desk')!.text!, /teak desk/);
});

test('private messages do not change anyone\'s mood', async () => {
  const { s } = session((_req, input) => {
    if (input.task !== 'message') return { line: 'Nothing.', move: 'withhold', claimIds: [] };
    const all = input.recipients as { to: string }[];
    const r = all.find((x) => x.to === 'dev') ?? all[0]!;
    return { line: 'psst', move: 'protect', claimIds: [], to: r.to };
  });
  await s.talk('dev', 'Well?');
  await s.end();
  assert.equal(s.view.notices.filter((n) => n.kind === 'seen').length, 1);
  assert.deepEqual(s.view.suspects.map((x) => x.mood), ['calm', 'calm', 'calm', 'calm']);
});

test('mood follows only what the player saw', async () => {
  const { s } = session();
  const mood = (id: string) => s.view.suspects.find((x) => x.id === id)!.mood;
  lookAround(s, 'office');
  assert.equal(mood('asha'), 'calm');
  await s.talk('asha', 'Where were you?');
  assert.equal(mood('asha'), 'calm');
  await s.talk('asha', 'Explain this.', ['C-log']);
  assert.equal(mood('asha'), 'sad');
  await s.talk('dev', 'This?', ['C-doctor']);
  assert.equal(mood('dev'), 'nervous');
  s.accuse('chet', 'm-dues');
  assert.equal(mood('chet'), 'angry');
});

test('a sighting tells who went to whom and in which round, and nothing else', async () => {
  const { s } = session((_req, input) => {
    if (input.task !== 'message') return { line: 'Nothing.', move: 'withhold', claimIds: [] };
    const all = input.recipients as { to: string }[];
    const r = all.find((x) => x.to === 'dev') ?? all[0]!;
    return { line: 'psst', move: 'protect', claimIds: [], to: r.to };
  });
  await s.talk('bela', 'Well?');
  await s.end();
  const seen = s.view.notices.filter((n) => n.kind === 'seen');
  assert.ok(seen.length > 0);
  const who = s.view.suspects.map((x) => x.id);
  for (const n of seen) {
    assert.deepEqual(Object.keys(n.seen!).sort(), ['from', 'round', 'to']);
    assert.ok(who.includes(n.seen!.from) && who.includes(n.seen!.to) && n.seen!.from !== n.seen!.to);
    const name = (id: string) => s.view.suspects.find((x) => x.id === id)!.name.split(' ')[0]!;
    assert.ok(n.text.indexOf(name(n.seen!.from)) < n.text.indexOf(name(n.seen!.to)), n.text);
  }
});

test('the ending says which proofs the player found', () => {
  const { s, caseFile: c } = session();
  lookAround(s, 'office');
  s.accuse('asha', 'm-forgery');
  const explain = s.view.ending!.explain;
  assert.deepEqual(explain.map((e) => e.id), c.solution.explain.map((e) => e.id));
  const had = new Set(s.view.notebook.clues.map((x) => x.id));
  for (const e of explain) {
    assert.equal(e.kind, 'clue');
    assert.equal(e.name, c.clues.find((x) => x.id === e.id)!.name);
    assert.equal(e.found, had.has(e.id), e.id);
  }
  assert.ok(explain.some((e) => e.found) && explain.some((e) => !e.found));
});

test('the clock starts at the case\'s time, or at 06:40 when the case gives none', () => {
  const { caseFile: c } = session();
  const start = (brief: CaseFile['brief']) => toPlayerView({ ...c, brief }, newGame(c, 'g')).brief.startTime;
  assert.equal(start(c.brief), '06:40');
  assert.equal(start({ ...c.brief, startTime: '09:00' }), '09:00');
});

test('how it was solved, who was arrested and the report are in no view while playing', async () => {
  const { s } = session();
  lookAround(s, 'office', 'wash', 'roof');
  const playing = () => {
    assert.equal(s.view.ending, null);
    for (const key of ['how', 'arrested', 'report', 'rank']) assert.ok(!JSON.stringify(s.view).includes(`"${key}":`), key);
  };
  playing();
  await s.talk('dev', 'Terrace?', ['C-cans']);
  await s.talk('dev', 'And?', ['d-roof']);
  s.accuse('asha', 'm-will'); // the right one, for the wrong reason
  playing();
  assert.equal(s.view.suspects.find((x) => x.id === 'asha')!.mood, 'angry');
  await s.talk('asha', 'Explain.', ['C-scarf', 'C-photo', 'C-note']);
  assert.equal(s.view.suspects.find((x) => x.id === 'asha')!.mood, 'sad');
  const { how, arrested, report } = s.view.ending!;
  assert.deepEqual([how, arrested, report.wrongAccusations, report.rank], ['confession', 'asha', 1, 'Sub-inspector']);
});

test('a lost case arrests nobody and gives no rank', () => {
  const { s } = session();
  s.accuse('chet', 'm-dues');
  s.accuse('dev', 'm-dues');
  const { how, arrested, report } = s.view.ending!;
  assert.deepEqual([how, arrested, report.rank, report.wrongAccusations], [null, null, null, 2]);
});
