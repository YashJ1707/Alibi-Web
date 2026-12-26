import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { haldi, rawHaldi } from '../testing/support.ts';
import { parseCase } from './caseFile.ts';
import { loadCase } from './loader.ts';
import type { CaseFile, Claim } from './types.ts';
import { validateCase } from './validate.ts';

const claim = (c: CaseFile, id: string): Claim => c.claims.find((x) => x.id === id)!;

function errorsAfter(change: (c: CaseFile) => void): string {
  const c = haldi();
  change(c);
  return validateCase(c).errors.join('\n');
}

test('Haldi Night is solvable, with a warning for the message-only claim', () => {
  const report = validateCase(haldi());
  assert.deepEqual(report.errors, []);
  assert.ok(report.warnings.includes('claim R-meera-came is only reachable through messages between suspects'));
});

test('a lie nothing breaks fails', () => {
  assert.match(errorsAfter((c) => { delete claim(c, 'M-bed').brokenBy; }), /M-bed is a lie with no brokenBy/);
  assert.match(errorsAfter((c) => { claim(c, 'M-bed').brokenBy = ['R-meera-came']; }), /lie M-bed has no reachable breaker/);
});

test('unreachable proof fails', () => {
  const errors = errorsAfter((c) => { c.places.find((p) => p.id === 'terrace')!.props.forEach((x) => { x.clueIds = []; }); });
  assert.match(errors, /proof E4 is not reachable/);
  assert.match(errors, /claim R-terrace can never be reached/);
});

test('proof handed over only after a message fails', () => {
  assert.match(errorsAfter((c) => { claim(c, 'R-photo').unlock = [['msg:meera']]; }), /proof E4 is not reachable/);
});

test('a gate that needs the claim\'s own breaker is unreachable', () => {
  assert.match(errorsAfter((c) => { claim(c, 'M-sunita-green').unlock = [['A-sunita-yellow']]; }), /M-sunita-green can never be reached/);
});

test('an ungated change of story needs an old story that can be told or broken', () => {
  const errors = errorsAfter((c) => {
    delete claim(c, 'R-terrace').unlock;
    Object.assign(claim(c, 'R-storeroom'), { truth: true, brokenBy: [], unlock: [['msg:meera']] });
  });
  assert.match(errors, /claim R-terrace can never be reached/);
});

test('a gate that needs another suspect to be shown the confession is unreachable', () => {
  assert.match(errorsAfter((c) => { claim(c, 'K-shawl').unlock = [['M-confess']]; }), /K-shawl can never be reached/);
});

test('each lie is contradicted by what breaks it', () => {
  const c = haldi();
  assert.match(claim(c, 'M-visit').text, /switched off the study light/);
  assert.match(c.clues.find((x) => x.id === 'E4')!.text, /study window is lit/);
  assert.match(c.clues.find((x) => x.id === 'E6')!.text, /Anand's chappals/);
  assert.deepEqual(claim(c, 'A-slept').brokenBy, ['E6']);
});

test('dangling ids fail', () => {
  assert.match(errorsAfter((c) => { claim(c, 'A-out').reveals = ['E99']; }), /unknown id "E99"/);
  assert.match(errorsAfter((c) => { claim(c, 'A-out').unlock = [['msg:nobody']]; }), /unknown id "nobody"/);
  assert.match(errorsAfter((c) => { c.solution.culpritId = 'sunita'; }), /unknown id "sunita"/);
});

test('field rules', () => {
  assert.match(errorsAfter((c) => { delete claim(c, 'A-will').targetId; }), /needs a targetId/);
  assert.match(errorsAfter((c) => { delete claim(c, 'R-terrace').replaces; }), /needs replaces/);
  assert.match(errorsAfter((c) => { claim(c, 'M-bed').brokenBy = ['M-visit']; }), /speaker's own claim/);
});

test('locked claim text in private text fails', () => {
  const errors = errorsAfter((c) => { c.suspects[1]!.knowledge.push(claim(c, 'M-confess').text); });
  assert.match(errors, /suspect kusum: private text or intro contains locked claim M-confess/);
});

test('the parser names the bad field', () => {
  const c = rawHaldi();
  assert.throws(() => parseCase({ ...c, limits: { questions: '40' } }), /limits\.questions/);
  assert.throws(() => parseCase({ ...c, extra: 1 }), /unknown field "extra"/);
});

test('case ids cannot walk the file system', () => {
  assert.throws(() => loadCase('../package'), /may only contain/);
});

test('validate-case exit codes', () => {
  const script = fileURLToPath(new URL('../cli/validate-case.ts', import.meta.url));
  const run = (id: string) => spawnSync(process.execPath, [script, id], { encoding: 'utf8' });
  assert.equal(run('haldi-night').status, 0);
  assert.equal(run('no-such-case').status, 1);
});

test('props are checked: unknown clues, duplicate ids, empty places', () => {
  assert.match(errorsAfter((c) => { c.places[0]!.props[0]!.clueIds = ['E99']; }), /prop bookshelf refers to unknown id "E99"/);
  assert.match(errorsAfter((c) => { c.places[1]!.props[0]!.id = 'desk'; }), /duplicate prop id "desk"/);
  assert.match(errorsAfter((c) => { c.places[4]!.props = []; }), /place kitchen has no props/);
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
  validateCase(fixture(claims)).warnings.filter((w) => about.test(w)).length;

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
  const raw = rawHaldi() as { suspects: { cast: { traits: string[] } }[] };
  const write = () => writeFileSync(join(dir, 'haldi-night.json'), JSON.stringify(raw));
  write();
  assert.ok(loadCase('haldi-night', dir));
  raw.suspects[0]!.cast.traits = ['no-such-trait'];
  write();
  assert.throws(() => loadCase('haldi-night', dir), /unknown traits id "no-such-trait"/);
});
