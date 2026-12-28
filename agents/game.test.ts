import assert from 'node:assert/strict';
import { test } from 'node:test';
import { lookAround } from '../testing/support.ts';
import { fixtureCase, fixtureSession as session } from '../testing/fixture.ts';
import { FALLBACK_LINES } from './lineCheck.ts';

const withheld = { line: 'Nothing.', move: 'withhold', claimIds: [] };

test('the case can be played from start to a confession with player actions only', async () => {
  const { s } = session();
  lookAround(s, 'office', 'wash', 'roof');
  await s.talk('bela', 'What did you see?', ['C-scarf', 'C-log']);
  await s.talk('dev', 'Were you on the terrace?', ['C-cans']);
  await s.talk('dev', 'So you were up there. What did you see?', ['d-roof']);
  await s.talk('asha', 'Explain all of this.', ['C-scarf', 'C-photo', 'C-note']);
  const found = [...s.view.notebook.clues, ...s.view.notebook.claims].map((x) => x.id);
  for (const id of ['C-note', 'C-scarf', 'C-photo', 'C-log', 'b-scarf', 'd-photo', 'a-confess']) assert.ok(found.includes(id), id);
  assert.equal(s.view.status, 'solved');
  assert.equal(s.view.ending!.how, 'confession');
  assert.equal(s.view.ending!.arrested, 'asha');
});

test('a confession ends the case with no message round, and every later action is refused', async () => {
  const { s, client } = session();
  lookAround(s, 'office', 'wash', 'roof');
  await s.talk('dev', 'Terrace?', ['C-cans']);
  await s.talk('dev', 'And?', ['d-roof']);
  await s.talk('asha', 'Explain.', ['C-scarf', 'C-photo', 'C-note']);
  assert.equal(s.view.activeSuspectId, null);
  assert.equal(rounds(client.requests), 4, 'only the round that followed Dev');
  assert.equal(s.view.transcripts.asha!.at(-1)!.question, 'Explain.', 'the exchange is still shown');
  assert.equal(s.view.notices.at(-1)!.text, 'Asha has confessed.');
  const before = { calls: client.requests.length, view: s.view };
  await assert.rejects(s.talk('bela', 'Listen to this.', ['a-confess']), { code: 'over' });
  await assert.rejects(s.talk('asha', 'And?'), /This case is closed/);
  await assert.rejects(s.end(), /This case is closed/);
  assert.throws(() => s.accuse('asha', 'm-forgery'), /This case is closed/);
  assert.throws(() => s.examine('shelf'), /This case is closed/);
  assert.deepEqual({ calls: client.requests.length, view: s.view }, before);
});

test('a model that fails twice when the confession is due leaves the game on', async () => {
  let down = false;
  const { s } = session(() => {
    if (down) throw new Error('model is down');
    return undefined;
  });
  lookAround(s, 'office', 'wash', 'roof');
  await s.talk('dev', 'Terrace?', ['C-cans']);
  await s.talk('dev', 'And?', ['d-roof']);
  await s.end();
  down = true;
  await s.talk('asha', 'Explain.', ['C-scarf', 'C-photo', 'C-note']);
  assert.equal(s.view.status, 'playing');
  assert.equal(s.view.ending, null);
  assert.equal(s.view.activeSuspectId, 'asha');
  down = false;
  await s.talk('asha', 'Explain.', ['C-scarf', 'C-photo', 'C-note']);
  assert.equal(s.view.status, 'solved');
});

const rounds = (requests: { input: string }[]) => requests.filter((r) => (JSON.parse(r.input) as { task: string }).task === 'message').length;

test('one message round per interrogation, one call per suspect', async () => {
  const { s, client } = session();
  await s.talk('bela', 'One?');
  await s.talk('bela', 'Two?');
  assert.equal(rounds(client.requests), 0, 'no round while the interrogation goes on');
  await s.end();
  assert.equal(rounds(client.requests), 4);
  await assert.rejects(s.end(), /not interrogating/);
  assert.equal(rounds(client.requests), 4);
  await s.talk('asha', 'Three?');
  await s.talk('chet', 'Four?'); // switching ends Asha's interrogation
  assert.equal(rounds(client.requests), 8);
});

test('every message in a round is chosen before any is delivered', async () => {
  const { s, client } = session((_req, input) => {
    if (input.task !== 'message') return undefined;
    const r = (input.recipients as { to: string; allowed: { move: string; claims: { id: string }[] }[] }[])[0]!;
    const claim = r.allowed.find((o) => o.move === 'share')?.claims[0];
    return { line: 'ROUND-WORDS', move: claim ? 'share' : 'protect', claimIds: claim ? [claim.id] : [], to: r.to };
  });
  await s.talk('bela', 'Well?');
  await s.end();
  const inputs = client.requests.map((r) => JSON.parse(r.input) as { task: string; privateTalk: unknown[] })
    .filter((i) => i.task === 'message');
  assert.equal(inputs.length, 4);
  for (const input of inputs) assert.deepEqual(input.privateTalk, []);
  assert.ok(client.requests.every((r) => !r.input.includes('ROUND-WORDS')));
});

test('a refused question does not end the interrogation in progress', async () => {
  const { s, client } = session();
  await s.talk('bela', 'One?');
  await assert.rejects(s.talk('asha', 'Look.', ['C-scarf']), /notebook/);
  await assert.rejects(s.talk('nobody', 'Hi.'), /no such suspect/);
  assert.equal(s.view.activeSuspectId, 'bela');
  assert.equal(rounds(client.requests), 0);
});

test('an invalid reply is retried once, saying what was wrong', async () => {
  let calls = 0;
  const { s, client, logs } = session(() => (calls++ === 0 ? { ...withheld, move: 'confess' } : withheld));
  await s.talk('bela', 'Well?');
  assert.equal(client.requests.length, 2);
  assert.match(client.requests[1]!.input, /yourLastReplyWasRejected.*move must be one of/);
  assert.equal(s.view.transcripts.bela![0]!.line, 'Nothing.');
  assert.deepEqual(logs.map((l) => [l.move, l.error === null]), [['confess', false], ['withhold', true]]);
});

const lost = (name: string) => `A fault in the game lost ${name}'s answer. This was not a refusal: no question was used, so ask again.`;

test('two invalid replies withhold with a fallback line, even under pressure', async () => {
  const { s, client } = session(() => ({ line: 'x', move: 'withhold', claimIds: [] }));
  lookAround(s, 'wash');
  await s.talk('asha', 'Yours?', ['C-scarf']); // pressed, so withhold is not on offer
  assert.equal(client.requests.length, 2);
  assert.ok(FALLBACK_LINES.includes(s.view.transcripts.asha![0]!.line));
  assert.equal(s.view.notebook.claims.length, 0);
  assert.equal(s.view.questionsLeft, 40, 'the player is not charged for a stock line');
  assert.deepEqual(s.view.notices, []);
});

test('an outage is announced and not charged', async () => {
  const { s, client, logs } = session(() => new Error('boom'));
  await s.talk('bela', 'Well?');
  assert.equal(client.requests.length, 2);
  assert.equal(s.view.questionsLeft, 40);
  assert.deepEqual(s.view.notices.map((n) => n.text), [lost('Bela')]);
  assert.ok(FALLBACK_LINES.includes(s.view.transcripts.bela![0]!.line));
  assert.deepEqual(logs.map((l) => l.error), ['boom', 'boom']);
  await s.end();
  assert.equal(client.requests.length, 2, 'nothing was asked, so no message round');
});

test('an outage then an invalid reply is not charged, and is announced', async () => {
  let calls = 0;
  const { s } = session(() => (calls++ === 0 ? new Error('boom') : { nonsense: true }));
  await s.talk('bela', 'Well?');
  assert.equal(s.view.questionsLeft, 40);
  assert.equal(s.view.notices.length, 1);
});

test('a failed message call sends nothing, and an outage in a round is announced', async () => {
  const { s } = session((req, input) => {
    if (input.task !== 'message') return withheld;
    if (req.suspectId === 'chet') return new Error('down');
    return { line: 'x', move: 'bribe', claimIds: [], to: 'asha' };
  });
  await s.talk('bela', 'Well?');
  await s.end();
  assert.deepEqual(s.view.notices.map((n) => n.text), ['A fault in the game: Chet could not be reached between interviews and sent no word.']);
});

test('only one action at a time', async () => {
  const { s } = session();
  const first = s.talk('bela', 'One?');
  assert.equal(s.isBusy, true);
  assert.throws(() => s.examine('desk'), { code: 'busy' });
  await assert.rejects(s.talk('bela', 'Two?'), { code: 'busy' });
  await first;
  assert.equal(s.isBusy, false);
});

test('questions must be 1 to 500 characters', async () => {
  const { s, client } = session();
  await assert.rejects(s.talk('bela', '   '), /1 to 500/);
  await assert.rejects(s.talk('bela', 'x'.repeat(501)), /1 to 500/);
  assert.equal(client.requests.length, 0);
});

test('every call is logged', async () => {
  const { s, client, logs } = session();
  await s.talk('bela', 'Well?');
  await s.end();
  assert.equal(logs.length, client.requests.length);
  assert.deepEqual(
    { gameId: logs[0]!.gameId, suspectId: logs[0]!.suspectId, kind: logs[0]!.kind, move: logs[0]!.move, ms: logs[0]!.ms, system: logs[0]!.system, input: logs[0]!.input },
    { gameId: 'test-game', suspectId: 'bela', kind: 'reply', move: 'share', ms: 0, system: client.requests[0]!.system, input: client.requests[0]!.input },
  );
});

const said = (line: string) => ({ line, move: 'withhold', claimIds: [] });
const lines = (s: ReturnType<typeof session>['s'], who: string) => s.view.transcripts[who]!.map((h) => h.line);

test('a line in the third person or copied from a note is retried, saying what was wrong', async () => {
  for (const bad of ['Bela Bai says she was in her room.', 'Bela was very frightened, saheb.', fixtureCase().claims.find((x) => x.id === 'b-voices')!.text]) {
    let calls = 0;
    const { s, client } = session(() => said(calls++ === 0 ? bad : 'I am very frightened, saheb.'));
    await s.talk('bela', 'How are you?');
    assert.equal(client.requests.length, 2, bad);
    assert.match(client.requests[1]!.input, /yourLastReplyWasRejected.*line /);
    assert.deepEqual(lines(s, 'bela'), ['I am very frightened, saheb.']);
  }
});

test('a repeated line is retried, and two repeats end in a fallback that varies', async () => {
  const { s, client } = session(() => said('I liked him well enough, but he was a hard man.'));
  for (const q of ['Bhaskar?', 'Bhaskar?', 'And him?', 'Well?']) await s.talk('bela', q);
  assert.equal(client.requests.length, 7);
  const heard = lines(s, 'bela');
  assert.equal(new Set(heard).size, 4);
  for (const line of heard.slice(1)) assert.ok(FALLBACK_LINES.includes(line), line);
  assert.deepEqual(s.view.notices, []);
});

test('a forced claim dodged by a bad line is forced again when shown again', async () => {
  let calls = 0;
  const { s } = session(() => (calls++ < 2
    ? { line: 'Asha says nothing.', move: 'share', claimIds: ['a-other-scarf'] }
    : { line: 'Half the house wore green, including Sunita bhabhi.', move: 'share', claimIds: ['a-other-scarf'] }));
  lookAround(s, 'wash');
  await s.talk('asha', 'Yours?', ['C-scarf']);
  assert.equal(s.view.notebook.claims.length, 0);
  await s.talk('asha', 'I ask again.', ['C-scarf']);
  assert.deepEqual(s.view.notebook.claims.map((x) => x.id), ['a-other-scarf']);
});

test('small talk can be answered without a claim whenever nothing is shown', async () => {
  const { s, client } = session(() => said('Poha, saheb, with plenty of lemon.'));
  for (const who of ['asha', 'bela', 'chet', 'dev']) {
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
  for (let i = 0; i < 20; i++) await s.talk('bela', i % 2 ? 'Where were you last night?' : 'Hello there');
  const heard = lines(s, 'bela');
  assert.equal(client.requests.length, 20, 'no fake line was rejected');
  for (const line of heard) assert.match(line, /^\[TEST\] /);
  assert.match(heard[1]!, /Where were you/);
  assert.ok(new Set(heard).size >= 8);
});

test('a note without the speaker\'s name in front is caught by the note check', async () => {
  let calls = 0;
  const { s, client } = session(() => (calls++ === 0
    ? { line: 'She went to bed by 11:30, exhausted after the party.', move: 'share', claimIds: ['a-bed'] }
    : { line: 'I turned in by half past eleven, worn out.', move: 'share', claimIds: ['a-bed'] }));
  await s.talk('asha', 'Where were you?');
  assert.equal(client.requests.length, 2);
  assert.match(client.requests[1]!.input, /notebook note/);
  assert.equal(s.view.questionsLeft, 39);
});

test('an echoed question is cut from the line without another call', async () => {
  const { s, client } = session(() => said('Rain? The sky has been grey since dawn.'));
  await s.talk('bela', 'Will it rain today?');
  assert.equal(client.requests.length, 1);
  assert.deepEqual(lines(s, 'bela'), ['The sky has been grey since dawn.']);
});

test('a failed turn marks nothing: no charge, no notice, no broken claim, nothing shown', async () => {
  let fail = false;
  const { s } = session(() => (fail ? { nonsense: true }
    : { line: 'I turned in by half past eleven.', move: 'share', claimIds: ['a-bed'] }));
  lookAround(s, 'office');
  await s.talk('asha', 'Where were you?');
  const before = structuredClone(s.view);
  fail = true;
  await s.talk('asha', 'Explain this.', ['C-log']);
  const after = s.view;
  assert.equal(after.transcripts.asha!.length, 2);
  assert.deepEqual(after.transcripts.asha![1]!.shownIds, []);
  assert.deepEqual({ ...after, transcripts: before.transcripts }, before);
});

test('an echo is cut from small talk but a line with a claim is left as written', async () => {
  const line = 'Where? I was in my bed by half past eleven.';
  const { s } = session(() => ({ line, move: 'share', claimIds: ['a-bed'] }));
  await s.talk('asha', 'Where were you?');
  assert.equal(s.view.transcripts.asha![0]!.line, line);
});

test('a claim the line does not speak of is retried once, then not recorded', async () => {
  let tries = 0;
  const { s, client } = session(() => {
    tries++;
    return { line: 'Ask the Bar Council, I do not remember.', move: 'share', claimIds: ['a-bed'] };
  });
  await s.talk('asha', 'Where were you?');
  assert.equal(tries, 2);
  assert.match(client.requests[1]!.input, /yourLastReplyWasRejected/);
  assert.deepEqual(s.view.notebook.claims, []);
  assert.ok(FALLBACK_LINES.includes(s.view.transcripts.asha![0]!.line));
});

test('a rejected reply is retried with what was wrong and what is allowed', async () => {
  const { s, client } = session(() => ({ line: 'x', move: 'withhold', claimIds: [] }));
  lookAround(s, 'wash');
  await s.talk('asha', 'Yours?', ['C-scarf']);
  const retry = JSON.parse(client.requests[1]!.input) as { yourLastReplyWasRejected: string };
  assert.match(retry.yourLastReplyWasRejected, /move must be one of: share\. Answer again, using move "share" with claimIds taken from \["a-other-scarf"/);
});
