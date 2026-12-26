import assert from 'node:assert/strict';
import { test } from 'node:test';
import { haldi, lookAround, session } from '../testing/support.ts';
import { FALLBACK_LINES } from './lineCheck.ts';

const withheld = { line: 'Nothing.', move: 'withhold', claimIds: [] };

test('the case can be played from start to a solved verdict with player actions only', async () => {
  const { s } = session();
  lookAround(s, 'study', 'laundry', 'terrace');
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
  lookAround(s, 'study', 'laundry', 'terrace');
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

test('two invalid replies withhold with a fallback line, even under pressure', async () => {
  const { s, client } = session(() => ({ line: 'x', move: 'withhold', claimIds: [] }));
  lookAround(s, 'laundry');
  await s.talk('meera', 'Yours?', ['E3']); // pressed, so withhold is not on offer
  assert.equal(client.requests.length, 2);
  assert.ok(FALLBACK_LINES.includes(s.view.transcripts.meera![0]!.line));
  assert.equal(s.view.notebook.claims.length, 0);
  assert.equal(s.view.questionsLeft, 40, 'the player is not charged for a stock line');
  assert.deepEqual(s.view.notices, []);
});

test('an outage is announced and not charged', async () => {
  const { s, client, logs } = session(() => new Error('boom'));
  await s.talk('kusum', 'Well?');
  assert.equal(client.requests.length, 2);
  assert.equal(s.view.questionsLeft, 40);
  assert.deepEqual(s.view.notices.map((n) => n.text), ['Kusum would not answer.']);
  assert.ok(FALLBACK_LINES.includes(s.view.transcripts.kusum![0]!.line));
  assert.deepEqual(logs.map((l) => l.error), ['boom', 'boom']);
  await s.end();
  assert.equal(client.requests.length, 2, 'nothing was asked, so no message round');
});

test('an outage then an invalid reply is not charged, and is announced', async () => {
  let calls = 0;
  const { s } = session(() => (calls++ === 0 ? new Error('boom') : { nonsense: true }));
  await s.talk('kusum', 'Well?');
  assert.equal(s.view.questionsLeft, 40);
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
  assert.throws(() => s.examine('desk'), { code: 'busy' });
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

const said = (line: string) => ({ line, move: 'withhold', claimIds: [] });
const lines = (s: ReturnType<typeof session>['s'], who: string) => s.view.transcripts[who]!.map((h) => h.line);

test('a line in the third person or copied from a note is retried, saying what was wrong', async () => {
  for (const bad of ['Kusum Tai says she was in her room.', 'Kusum was very frightened, saheb.', haldi().claims.find((x) => x.id === 'K-argument')!.text]) {
    let calls = 0;
    const { s, client } = session(() => said(calls++ === 0 ? bad : 'I am very frightened, saheb.'));
    await s.talk('kusum', 'How are you?');
    assert.equal(client.requests.length, 2, bad);
    assert.match(client.requests[1]!.input, /yourLastReplyWasRejected.*line /);
    assert.deepEqual(lines(s, 'kusum'), ['I am very frightened, saheb.']);
  }
});

test('a repeated line is retried, and two repeats end in a fallback that varies', async () => {
  const { s, client } = session(() => said('I liked him well enough, but he was a hard man.'));
  for (const q of ['Bhaskar?', 'Bhaskar?', 'And him?', 'Well?']) await s.talk('kusum', q);
  assert.equal(client.requests.length, 7);
  const heard = lines(s, 'kusum');
  assert.equal(new Set(heard).size, 4);
  for (const line of heard.slice(1)) assert.ok(FALLBACK_LINES.includes(line), line);
  assert.deepEqual(s.view.notices, []);
});

test('a forced claim dodged by a bad line is forced again when shown again', async () => {
  let calls = 0;
  const { s } = session(() => (calls++ < 2
    ? { line: 'Meera says nothing.', move: 'share', claimIds: ['M-sunita-green'] }
    : { line: 'Half the house wore green, including Sunita bhabhi.', move: 'share', claimIds: ['M-sunita-green'] }));
  lookAround(s, 'laundry');
  await s.talk('meera', 'Yours?', ['E3']);
  assert.equal(s.view.notebook.claims.length, 0);
  await s.talk('meera', 'I ask again.', ['E3']);
  assert.deepEqual(s.view.notebook.claims.map((x) => x.id), ['M-sunita-green']);
});

test('small talk can be answered without a claim whenever nothing is shown', async () => {
  const { s, client } = session(() => said('Poha, saheb, with plenty of lemon.'));
  for (const who of ['meera', 'kusum', 'anand', 'rohit']) {
    await s.talk(who, 'What do you like to eat?');
  }
  const asked = client.requests.map((r) => JSON.parse(r.input) as { task: string; allowed: { move: string }[] })
    .filter((i) => i.task === 'reply');
  assert.equal(asked.length, 4);
  for (const input of asked) assert.ok(input.allowed.some((o) => o.move === 'withhold'));
  assert.deepEqual(s.view.notebook.claims, []);
});

test('the fake is plainly a test line, first person, and does not repeat over a long talk', async () => {
  const { s, client } = session();
  for (let i = 0; i < 20; i++) await s.talk('kusum', i % 2 ? 'Where were you last night?' : 'Hello there');
  const heard = lines(s, 'kusum');
  assert.equal(client.requests.length, 20, 'no fake line was rejected');
  for (const line of heard) assert.match(line, /^\[TEST\] /);
  assert.match(heard[1]!, /Where were you/);
  assert.ok(new Set(heard).size >= 8);
});

test('a note without the speaker\'s name in front is caught by the note check', async () => {
  let calls = 0;
  const { s, client } = session(() => (calls++ === 0
    ? { line: 'She went to bed by 11:30, exhausted after the haldi.', move: 'share', claimIds: ['M-bed'] }
    : { line: 'I turned in by half past eleven, worn out.', move: 'share', claimIds: ['M-bed'] }));
  await s.talk('meera', 'Where were you?');
  assert.equal(client.requests.length, 2);
  assert.match(client.requests[1]!.input, /notebook note/);
  assert.equal(s.view.questionsLeft, 39);
});

test('an echoed question is cut from the line without another call', async () => {
  const { s, client } = session(() => said('Rain? The sky has been grey since dawn.'));
  await s.talk('kusum', 'Will it rain today?');
  assert.equal(client.requests.length, 1);
  assert.deepEqual(lines(s, 'kusum'), ['The sky has been grey since dawn.']);
});

test('a failed turn marks nothing: no charge, no notice, no broken claim, nothing shown', async () => {
  let fail = false;
  const { s } = session(() => (fail ? { nonsense: true }
    : { line: 'I turned in by half past eleven.', move: 'share', claimIds: ['M-bed'] }));
  lookAround(s, 'study');
  await s.talk('meera', 'Where were you?');
  const before = structuredClone(s.view);
  fail = true;
  await s.talk('meera', 'Explain this.', ['E5']);
  const after = s.view;
  assert.equal(after.transcripts.meera!.length, 2);
  assert.deepEqual(after.transcripts.meera![1]!.shownIds, []);
  assert.deepEqual({ ...after, transcripts: before.transcripts }, before);
});

test('an echo is cut from small talk but a line with a claim is left as written', async () => {
  const line = 'Where? I was in my bed by half past eleven.';
  const { s } = session(() => ({ line, move: 'share', claimIds: ['M-bed'] }));
  await s.talk('meera', 'Where were you?');
  assert.equal(s.view.transcripts.meera![0]!.line, line);
});
