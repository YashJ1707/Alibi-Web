import assert from 'node:assert/strict';
import { test } from 'node:test';
import { lookAround, session } from '../testing/support.ts';
import type { CaseFile } from './types.ts';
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
    const r = (input.recipients as { to: string }[])[0]!;
    return { line: SECRET, move: 'protect', claimIds: [], to: r.to };
  });
  assertNoLeak(c, s.view);
  lookAround(s, 'study');
  assertNoLeak(c, s.view);
  await s.talk('meera', 'Where were you?');
  assertNoLeak(c, s.view);
  await s.talk('kusum', 'And you?'); // ends Meera's interrogation: a round with private words
  assert.ok(s.view.notices.some((n) => n.kind === 'seen'));
  assertNoLeak(c, s.view);
  await s.end();
  await s.talk('meera', 'Explain this.', ['E5']);
  assertNoLeak(c, s.view);
  s.accuse('anand', 'unpaid-dues');
  assertNoLeak(c, s.view);
  s.accuse('meera', 'plot-forgery');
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
    const r = (input.recipients as { to: string }[])[0]!;
    return { line: 'psst', move: 'protect', claimIds: [], to: r.to };
  });
  await s.talk('rohit', 'Well?');
  await s.end();
  assert.ok(s.view.notices.filter((n) => n.kind === 'seen').length >= 4);
  assert.deepEqual(s.view.suspects.map((x) => x.mood), ['calm', 'calm', 'calm', 'calm']);
});

test('mood follows only what the player saw', async () => {
  const { s } = session();
  const mood = (id: string) => s.view.suspects.find((x) => x.id === id)!.mood;
  lookAround(s, 'study');
  assert.equal(mood('meera'), 'calm');
  await s.talk('meera', 'Where were you?');
  assert.equal(mood('meera'), 'calm');
  await s.talk('meera', 'Explain this.', ['E5']);
  assert.equal(mood('meera'), 'sad');
  await s.talk('rohit', 'This?', ['E9']);
  assert.equal(mood('rohit'), 'nervous');
  s.accuse('anand', 'unpaid-dues');
  assert.equal(mood('anand'), 'angry');
});

test('a sighting tells who went to whom and in which round, and nothing else', async () => {
  const { s } = session((_req, input) => {
    if (input.task !== 'message') return { line: 'Nothing.', move: 'withhold', claimIds: [] };
    const r = (input as { recipients: { to: string }[] }).recipients[0]!;
    return { line: 'psst', move: 'protect', claimIds: [], to: r.to };
  });
  await s.talk('kusum', 'Well?');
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
