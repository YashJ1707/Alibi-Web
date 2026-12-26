import assert from 'node:assert/strict';
import { test } from 'node:test';
import { session } from '../testing/support.ts';
import { CANNED_LINE } from './game.ts';

const withheld = { line: 'Nothing.', move: 'withhold', claimIds: [] };

test('the case can be played from start to a solved verdict with player actions only', async () => {
  const { s } = session();
  s.search('study');
  s.search('laundry');
  s.search('terrace');
  await s.talk('kusum', 'What did you see?', ['E3', 'E5']);
  await s.talk('rohit', 'Were you on the terrace?', ['E8']);
  await s.talk('rohit', 'So you were up there. What did you see?', ['R-terrace']);
  await s.talk('meera', 'Explain all of this.', ['E3', 'E4', 'E2']);
  await s.end();
  const found = [...s.view.notebook.clues, ...s.view.notebook.claims].map((x) => x.id);
  for (const id of ['E2', 'E3', 'E4', 'E5', 'K-shawl', 'R-photo', 'M-confess']) assert.ok(found.includes(id), id);
  s.accuse('meera', 'plot-forgery');
  assert.equal(s.view.status, 'solved');
  assert.ok(s.view.ending);
});

const rounds = (requests: { input: string }[]) => requests.filter((r) => (JSON.parse(r.input) as { task: string }).task === 'message').length;

test('one message round per interrogation, one call per suspect', async () => {
  const { s, client } = session();
  await s.talk('kusum', 'One?');
  await s.talk('kusum', 'Two?');
  assert.equal(rounds(client.requests), 0, 'no round while the interrogation goes on');
  await s.end();
  assert.equal(rounds(client.requests), 4);
  await assert.rejects(s.end(), /not interrogating/);
  assert.equal(rounds(client.requests), 4);
  await s.talk('meera', 'Three?');
  await s.talk('anand', 'Four?'); // switching ends Meera's interrogation
  assert.equal(rounds(client.requests), 8);
});

test('every message in a round is chosen before any is delivered', async () => {
  const { s, client } = session((_req, input) => {
    if (input.task !== 'message') return undefined;
    const r = (input.recipients as { to: string; allowed: { move: string; claims: { id: string }[] }[] }[])[0]!;
    const claim = r.allowed.find((o) => o.move === 'share')?.claims[0];
    return { line: 'ROUND-WORDS', move: claim ? 'share' : 'protect', claimIds: claim ? [claim.id] : [], to: r.to };
  });
  await s.talk('kusum', 'Well?');
  await s.end();
  const inputs = client.requests.map((r) => JSON.parse(r.input) as { task: string; privateTalk: unknown[] })
    .filter((i) => i.task === 'message');
  assert.equal(inputs.length, 4);
  for (const input of inputs) assert.deepEqual(input.privateTalk, []);
  assert.ok(client.requests.every((r) => !r.input.includes('ROUND-WORDS')));
});

test('showing the confession to someone else is refused before any call or charge', async () => {
  const { s, client } = session();
  for (const place of ['study', 'laundry', 'terrace']) s.search(place);
  await s.talk('rohit', 'Terrace?', ['E8']);
  await s.talk('rohit', 'And?', ['R-terrace']);
  await s.talk('meera', 'Explain.', ['E3', 'E4', 'E2']);
  assert.ok(s.view.notebook.claims.some((x) => x.id === 'M-confess'));
  const before = { calls: client.requests.length, left: s.view.questionsLeft };
  await assert.rejects(s.talk('kusum', 'Listen to this.', ['M-confess']), /Keep the confession/);
  assert.deepEqual({ calls: client.requests.length, left: s.view.questionsLeft }, before);
  assert.equal(s.view.activeSuspectId, 'meera');
});

test('a refused question does not end the interrogation in progress', async () => {
  const { s, client } = session();
  await s.talk('kusum', 'One?');
  await assert.rejects(s.talk('meera', 'Look.', ['E3']), /notebook/);
  await assert.rejects(s.talk('nobody', 'Hi.'), /no such suspect/);
  assert.equal(s.view.activeSuspectId, 'kusum');
  assert.equal(rounds(client.requests), 0);
});

test('an invalid reply is retried once, saying what was wrong', async () => {
  let calls = 0;
  const { s, client, logs } = session(() => (calls++ === 0 ? { ...withheld, move: 'confess' } : withheld));
  await s.talk('kusum', 'Well?');
  assert.equal(client.requests.length, 2);
  assert.match(client.requests[1]!.input, /yourLastReplyWasRejected.*move must be one of/);
  assert.equal(s.view.transcripts.kusum![0]!.line, 'Nothing.');
  assert.deepEqual(logs.map((l) => [l.move, l.error === null]), [['confess', false], ['withhold', true]]);
});

test('two invalid replies withhold with the canned line, even under pressure', async () => {
  const { s, client } = session(() => ({ line: 'x', move: 'withhold', claimIds: [] }));
  s.search('laundry');
  await s.talk('meera', 'Yours?', ['E3']); // pressed, so withhold is not on offer
  assert.equal(client.requests.length, 2);
  assert.equal(s.view.transcripts.meera![0]!.line, CANNED_LINE);
  assert.equal(s.view.notebook.claims.length, 0);
  assert.equal(s.view.questionsLeft, 38);
  assert.deepEqual(s.view.notices, []);
});

test('an outage is announced and not charged', async () => {
  const { s, client, logs } = session(() => new Error('boom'));
  await s.talk('kusum', 'Well?');
  assert.equal(client.requests.length, 2);
  assert.equal(s.view.questionsLeft, 40);
  assert.deepEqual(s.view.notices.map((n) => n.text), ['Kusum would not answer.']);
  assert.equal(s.view.transcripts.kusum![0]!.line, CANNED_LINE);
  assert.deepEqual(logs.map((l) => l.error), ['boom', 'boom']);
  await s.end();
  assert.equal(client.requests.length, 2, 'nothing was asked, so no message round');
});

test('an outage then an invalid reply is charged but still announced', async () => {
  let calls = 0;
  const { s } = session(() => (calls++ === 0 ? new Error('boom') : { nonsense: true }));
  await s.talk('kusum', 'Well?');
  assert.equal(s.view.questionsLeft, 39);
  assert.equal(s.view.notices.length, 1);
});

test('a failed message call sends nothing, and an outage in a round is announced', async () => {
  const { s } = session((req, input) => {
    if (input.task !== 'message') return withheld;
    if (req.suspectId === 'anand') return new Error('down');
    return { line: 'x', move: 'bribe', claimIds: [], to: 'meera' };
  });
  await s.talk('kusum', 'Well?');
  await s.end();
  assert.deepEqual(s.view.notices.map((n) => n.text), ['Anand could not be reached between interviews.']);
});

test('only one action at a time', async () => {
  const { s } = session();
  const first = s.talk('kusum', 'One?');
  assert.equal(s.isBusy, true);
  assert.throws(() => s.search('study'), { code: 'busy' });
  await assert.rejects(s.talk('kusum', 'Two?'), { code: 'busy' });
  await first;
  assert.equal(s.isBusy, false);
});

test('questions must be 1 to 500 characters', async () => {
  const { s, client } = session();
  await assert.rejects(s.talk('kusum', '   '), /1 to 500/);
  await assert.rejects(s.talk('kusum', 'x'.repeat(501)), /1 to 500/);
  assert.equal(client.requests.length, 0);
});

test('every call is logged', async () => {
  const { s, client, logs } = session();
  await s.talk('kusum', 'Well?');
  await s.end();
  assert.equal(logs.length, client.requests.length);
  assert.deepEqual(
    { gameId: logs[0]!.gameId, suspectId: logs[0]!.suspectId, kind: logs[0]!.kind, move: logs[0]!.move, ms: logs[0]!.ms, system: logs[0]!.system, input: logs[0]!.input },
    { gameId: 'test-game', suspectId: 'kusum', kind: 'reply', move: 'share', ms: 0, system: client.requests[0]!.system, input: client.requests[0]!.input },
  );
});
