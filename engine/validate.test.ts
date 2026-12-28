import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FIXTURE_CAST, fixtureBlocks, fixtureCase, rawFixture, validateFixture } from '../testing/fixture.ts';
import { parseCase } from './caseFile.ts';
import { loadCase } from './loader.ts';
import type { CaseFile, Claim } from './types.ts';
import { validateCase } from './validate.ts';

const claim = (c: CaseFile, id: string): Claim => c.claims.find((x) => x.id === id)!;

function errorsAfter(change: (c: CaseFile) => void): string {
  const c = fixtureCase();
  change(c);
  return validateFixture(c).errors.join('\n');
}

test('the fixture is solvable, with a warning for the message-only claim', () => {
  const report = validateFixture(fixtureCase());
  assert.deepEqual(report.errors, []);
  assert.deepEqual(report.warnings, ['claim d-visit is only reachable through messages between suspects']);
});

test('a lie nothing breaks fails', () => {
  assert.match(errorsAfter((c) => { delete claim(c, 'a-bed').brokenBy; }), /a-bed is a lie with no brokenBy/);
  assert.match(errorsAfter((c) => { claim(c, 'a-bed').brokenBy = ['d-visit']; }), /lie a-bed has no reachable breaker/);
});

test('unreachable proof fails', () => {
  const errors = errorsAfter((c) => { c.places.find((p) => p.id === 'roof')!.props.forEach((x) => { x.clueIds = []; }); });
  assert.match(errors, /proof C-photo is not reachable/);
  assert.match(errors, /claim d-roof can never be reached/);
});

test('proof handed over only after a message fails', () => {
  assert.match(errorsAfter((c) => { claim(c, 'd-photo').unlock = [['msg:asha']]; }), /proof C-photo is not reachable/);
});

test('a gate that needs the claim\'s own breaker is unreachable', () => {
  assert.match(errorsAfter((c) => { claim(c, 'a-other-scarf').unlock = [['c-wife-yellow']]; }), /a-other-scarf can never be reached/);
});

test('an ungated change of story needs an old story that can be told or broken', () => {
  const errors = errorsAfter((c) => {
    delete claim(c, 'd-roof').unlock;
    Object.assign(claim(c, 'd-store'), { truth: true, brokenBy: [], unlock: [['msg:asha']] });
  });
  assert.match(errors, /claim d-roof can never be reached/);
});

test('a gate that needs another suspect to be shown the confession is unreachable', () => {
  assert.match(errorsAfter((c) => { claim(c, 'b-scarf').unlock = [['a-confess']]; }), /b-scarf can never be reached/);
});

test('dangling ids fail', () => {
  assert.match(errorsAfter((c) => { claim(c, 'c-out').reveals = ['E99']; }), /unknown id "E99"/);
  assert.match(errorsAfter((c) => { claim(c, 'c-out').unlock = [['msg:nobody']]; }), /unknown id "nobody"/);
  assert.match(errorsAfter((c) => { c.solution.culpritId = 'sunita'; }), /unknown id "sunita"/);
});

test('field rules', () => {
  assert.match(errorsAfter((c) => { delete claim(c, 'c-will').targetId; }), /needs a targetId/);
  assert.match(errorsAfter((c) => { delete claim(c, 'd-roof').replaces; }), /needs replaces/);
  assert.match(errorsAfter((c) => { claim(c, 'a-bed').brokenBy = ['a-visit']; }), /speaker's own claim/);
});

test('locked claim text in private text fails', () => {
  const errors = errorsAfter((c) => { c.suspects[1]!.knowledge.push(claim(c, 'a-confess').text); });
  assert.match(errors, /suspect bela: private text or intro contains locked claim a-confess/);
});

test('the parser names the bad field', () => {
  const c = rawFixture();
  assert.throws(() => parseCase({ ...c, limits: { questions: '40' } }), /limits\.questions/);
  assert.throws(() => parseCase({ ...c, extra: 1 }), /unknown field "extra"/);
});

test('case ids cannot walk the file system', () => {
  assert.throws(() => loadCase('../package'), /may only contain/);
});

test('props are checked: unknown clues, duplicate ids, empty places', () => {
  assert.match(errorsAfter((c) => { c.places[0]!.props[0]!.clueIds = ['E99']; }), /prop shelf refers to unknown id "E99"/);
  assert.match(errorsAfter((c) => { c.places[1]!.props[0]!.id = 'desk'; }), /duplicate prop id "desk"/);
  assert.match(errorsAfter((c) => { c.places[4]!.props = []; }), /place hall has no props/);
});

/** Only what the two warnings read; the rest is empty. */
function fixture(claims: Partial<Claim>[]): CaseFile {
  return {
    id: 'tiny', title: 't', tagline: 't', intro: [], common: [], brief: { where: 'w', when: 'w', text: 't' },
    limits: { questions: 1, accusations: 1, wrongAccusationCost: 0 }, motives: [], clues: [], startPlaceId: 'room',
    startClueIds: [], places: [], leads: [], timeline: [],
    suspects: [{
      id: 'a', name: 'A', age: 30, role: 'r', intro: 'i', cast: { traits: [], speech: '', drive: '', secrets: [] },
      about: 'a', stakes: 's', persona: 'p', motive: 'm', knowledge: [], canMessage: [], home: 'room', look: 'a',
      voice: { id: 'v', pitch: 1 },
    }],
    claims: claims.map((x, i) => ({ id: `c${i}`, speakerId: 'a', text: `Claim ${i}`, truth: true, moves: ['share'], ...x })),
    solution: { culpritId: 'other', motiveId: 'm', proofIds: [], explain: [] },
  };
}
const warned = (claims: Partial<Claim>[], about: RegExp) =>
  validateCase(fixture(claims), fixtureBlocks()).warnings.filter((w) => about.test(w)).length;

test('the warning for a hard-won truth starts at two items on every way in', () => {
  const two = /two or more items/;
  assert.equal(warned([{ unlock: [['x', 'y']] }], two), 1);
  assert.equal(warned([{ unlock: [['x', 'y'], ['z', 'w']] }], two), 1);
  assert.equal(warned([{ unlock: [['x']] }], two), 0);
  assert.equal(warned([{ unlock: [['x', 'y'], ['z']] }], two), 0, 'one short way in is enough');
  assert.equal(warned([{ unlock: [['x', 'x']] }], two), 0, 'the same item twice is one item');
  assert.equal(warned([{}], two), 0);
  assert.equal(warned([{ unlock: [['x', 'y']], truth: false }], two), 0);
});

test('a suspect needs two ungated truthful claims to escape the warning', () => {
  const few = /fewer than two ungated/;
  assert.equal(warned([], few), 1);
  assert.equal(warned([{}], few), 1);
  assert.equal(warned([{}, {}], few), 0);
  assert.equal(warned([{}, { truth: false }], few), 1);
  assert.equal(warned([{}, { unlock: [['x']] }], few), 1);
});

test('loading refuses a case that names an unknown cast id', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'alibi-cast-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const raw = rawFixture() as { suspects: { cast: { traits: string[] } }[] };
  const write = () => writeFileSync(join(dir, 'fixture.json'), JSON.stringify(raw));
  write();
  assert.ok(loadCase('fixture', dir, FIXTURE_CAST));
  raw.suspects[0]!.cast.traits = ['no-such-trait'];
  write();
  assert.throws(() => loadCase('fixture', dir, FIXTURE_CAST), /unknown traits id "no-such-trait"/);
});

test('a case has exactly one confession', () => {
  assert.match(errorsAfter((c) => { claim(c, 'a-confess').truth = false; }), /exactly one confession .*found 0/);
  assert.match(errorsAfter((c) => { claim(c, 'a-visit').truth = true; }), /exactly one confession .*found 2/);
});

test('nothing but a lead\'s closes may depend on the confession, which ends the game', () => {
  assert.match(errorsAfter((c) => { claim(c, 'b-scarf').unlock = [['a-confess']]; claim(c, 'b-scarf').speakerId = 'asha'; }),
    /b-scarf can never be reached/, 'not even a gate of the culprit\'s own');
  assert.match(errorsAfter((c) => { claim(c, 'a-bed').brokenBy = ['a-confess']; }), /lie a-bed has no reachable breaker/);
  assert.match(errorsAfter((c) => { c.leads[0]!.opens = [['a-confess']]; }), /can never be opened/);
  const revealed = errorsAfter((c) => {
    claim(c, 'a-confess').reveals = ['C-photo'];
    claim(c, 'd-photo').unlock = [['msg:asha']];
  });
  assert.match(revealed, /proof C-photo is not reachable/);
  assert.match(errorsAfter((c) => { c.solution.proofIds.push('a-confess'); }), /proof a-confess is not reachable/);
  assert.equal(errorsAfter((c) => { c.leads[0]!.closes = c.leads[0]!.closes.map((conj) => [...conj, 'a-confess']); }), '');
});
