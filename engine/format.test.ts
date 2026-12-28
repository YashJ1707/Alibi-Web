// Props out of sight, exhibits, handed-over clues, leads, the player view and what validate-case adds.
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { searchAll, turn } from '../testing/support.ts';
import { FIXTURE_CAST, fixtureBlocks, fixtureCase, rawFixture, validateFixture } from '../testing/fixture.ts';
import { parseCase } from './caseFile.ts';
import { castSuspect } from './cast.ts';
import { examine, newGame } from './game.ts';
import { openLeads } from './leads.ts';
import { listCases, loadCase } from './loader.ts';
import { checkState } from './save.ts';
import type { CaseFile, Prop } from './types.ts';
import { toPlayerView } from './view.ts';

const thing = (id: string, extra: Partial<Prop> = {}): Prop => ({ id, name: `Name of ${id}`, text: `Text of ${id}`, clueIds: [], ...extra });

function withHidden(): CaseFile {
  const c = fixtureCase();
  c.places[0]!.props.push(
    thing('box', { inside: [thing('box-lid'), thing('box-base', { after: 'box-lid' })] }),
    thing('under-box', { after: 'box' }),
  );
  return c;
}
const shownProps = (c: CaseFile, state: ReturnType<typeof newGame>) => toPlayerView(c, state).places[0]!.props.map((x) => x.id);

test('a prop inside or after another is left out completely until that one is examined', () => {
  const c = withHidden();
  let state = newGame(c, 'g');
  const hidden = ['box-lid', 'box-base', 'under-box'];
  const json = JSON.stringify(toPlayerView(c, state));
  for (const id of hidden) assert.ok(!json.includes(id) && !json.includes(`Name of ${id}`), id);
  const unknown = (() => { try { examine(c, state, 'no-such-thing'); } catch (err) { return (err as Error).message; } return ''; })();
  for (const id of hidden) assert.throws(() => examine(c, state, id), { message: unknown, code: 'invalid' });
  state = examine(c, state, 'box').state;
  assert.deepEqual(shownProps(c, state).slice(-3), ['box', 'box-lid', 'under-box']);
  assert.throws(() => examine(c, state, 'box-base'), { message: unknown });
  state = examine(c, state, 'box-lid').state;
  assert.ok(shownProps(c, state).includes('box-base'));
  assert.ok(examine(c, state, 'box-base'));
});

test('a parent id is sent only with an inner prop that is already visible', () => {
  const c = withHidden();
  let state = newGame(c, 'g');
  const links = () => toPlayerView(c, state).places.flatMap((p) => p.props).filter((x) => 'within' in x).map((x) => [x.id, x.within]);
  assert.deepEqual(links(), []);
  state = examine(c, state, 'box').state;
  assert.deepEqual(links(), [['box-lid', 'box']]);
  state = examine(c, state, 'box-lid').state;
  assert.deepEqual(links(), [['box-lid', 'box'], ['box-base', 'box']]);
});

test('validate-case follows nested props and refuses bad after targets and deeper nesting', () => {
  const c = withHidden();
  const desk = c.places[0]!.props.find((x) => x.id === 'desk')!;
  c.places[0]!.props.find((x) => x.id === 'box')!.inside![1]!.clueIds = desk.clueIds;
  desk.clueIds = [];
  assert.deepEqual(validateFixture(c).errors, [], 'a clue inside a box is still reachable');
  c.places[0]!.props.at(-1)!.after = 'box-lid';
  assert.match(validateFixture(c).errors.join('\n'), /under-box is after "box-lid", which is not a prop beside it/);

  const raw = rawFixture() as { places: { props: unknown[] }[] };
  raw.places[0]!.props.push({ ...thing('a'), inside: [{ ...thing('b'), inside: [] }] });
  assert.throws(() => parseCase(raw), /unknown field "inside"/);
});

test('exhibits are sent only with clues already found', () => {
  const c = fixtureCase();
  c.clues.forEach((x) => { x.exhibit = { kind: 'photo', caption: `Caption of ${x.id}` }; });
  const json = (s: ReturnType<typeof newGame>) => JSON.stringify(toPlayerView(c, s));
  const start = newGame(c, 'g');
  for (const x of c.clues) assert.equal(json(start).includes(`Caption of ${x.id}`), c.startClueIds.includes(x.id), x.id);
  const after = searchAll(c, start, 'office');
  assert.ok(toPlayerView(c, after).notebook.clues.find((x) => x.id === 'C-log')!.exhibit);
  assert.ok(!json(after).includes('Caption of C-photo'));
});

test('an answer records the clues handed over in it, and only that answer', () => {
  const c = fixtureCase();
  let state = turn(c, searchAll(c, newGame(c, 'g'), 'gate'), 'chet', ['C-mud'], ['c-out']);
  state = turn(c, state, 'chet', [], ['c-out']);
  assert.deepEqual(state.suspects.chet!.history.map((h) => h.revealedIds), [['C-slip'], []]);
  assert.deepEqual(toPlayerView(c, state).transcripts.chet!.map((h) => h.revealedIds), [['C-slip'], []]);
});

test('a lead is sent only once open, closes from the notebook, and never with its gates', () => {
  const c = fixtureCase();
  c.leads = [
    { id: 'first', question: 'Q1', hint: 'H1', closes: [['C-note']] },
    { id: 'later', question: 'ZZLATER', hint: 'ZZHINT', opens: [['C-lamp', 'C-note']], closes: [['C-log'], ['C-scarf']] },
  ];
  const at = (clueIds: string[]) => openLeads(c, { clueIds, claimIds: [] });
  assert.deepEqual(at(['C-lamp']), [{ id: 'first', question: 'Q1', hint: 'H1', closed: false }]);
  assert.deepEqual(at(['C-lamp', 'C-note']).map((x) => [x.id, x.closed]), [['first', true], ['later', false]]);
  assert.deepEqual(at(['C-lamp', 'C-note', 'C-scarf']).map((x) => x.closed), [true, true]);
  assert.ok(!JSON.stringify(toPlayerView(c, newGame(c, 'g'))).includes('ZZ'));
});

test('the player view has the public additions and none of the private fields', () => {
  const c = fixtureCase();
  const view = toPlayerView(c, newGame(c, 'g'));
  assert.deepEqual(
    [view.tagline, view.basedOn, view.startPlaceId, view.intro.length],
    [c.tagline, c.basedOn ?? null, c.startPlaceId, c.intro.length],
  );
  assert.deepEqual(view.places.map((p) => p.exits), c.places.map((p) => p.exits));
  assert.deepEqual(view.suspects.map((s) => [s.home, s.look]), c.suspects.map((s) => [s.home, s.look]));
  const json = JSON.stringify(view);
  for (const key of ['cast', 'about', 'stakes', 'voice', 'common', 'explain', 'opens', 'closes']) {
    assert.ok(!json.includes(`"${key}":`), key);
  }
  for (const s of c.suspects) for (const text of [s.about, s.stakes, s.voice.id]) assert.ok(!json.includes(text), text);
  for (const e of c.solution.explain) assert.ok(!json.includes(e.text));
  const over = toPlayerView(c, { ...newGame(c, 'g'), status: 'failed' });
  assert.deepEqual(over.ending!.explain.map(({ id, text }) => ({ id, text })), c.solution.explain);
});

test('casting adds the blocks to the suspect\'s own words, and unknown ids are errors', () => {
  const raw = parseCase(rawFixture());
  const blocks = fixtureBlocks();
  const s = raw.suspects[0]!;
  const made = castSuspect(s, blocks);
  assert.ok(made.persona.includes(s.about) && made.persona.includes(blocks.speech[s.cast.speech]!.text));
  assert.ok(made.motive.includes(s.stakes) && made.motive.includes(blocks.drives[s.cast.drive]!.text));
  assert.deepEqual(made.knowledge, [...s.knowledge, ...s.cast.secrets.map((id) => blocks.secrets[id]!.text)]);
  const c = fixtureCase();
  c.suspects[0]!.cast = { traits: ['nope'], speech: 'constructor', drive: 'none', secrets: ['gone'] };
  const errors = validateFixture(c).errors.join('\n');
  for (const word of ['traits id "nope"', 'speech id "constructor"', 'drives id "none"', 'secrets id "gone"']) assert.ok(errors.includes(word), word);
});

test('validate-case adds its rules', () => {
  const after = (change: (c: CaseFile) => void) => {
    const c = fixtureCase();
    change(c);
    return validateFixture(c);
  };
  const errors = (change: (c: CaseFile) => void) => after(change).errors.join('\n');
  assert.match(errors((c) => { c.solution.proofIds = ['b-scarf']; }), /no proof is a clue/);
  assert.match(errors((c) => { c.leads = c.leads.filter((x) => !x.closes.flat().includes('C-note')); }), /proof C-note is not mentioned by any lead/);
  assert.match(errors((c) => { c.leads[0]!.opens = [['msg:asha']]; }), /unknown id "msg:asha"/);
  assert.match(errors((c) => { c.leads[0]!.closes = [['d-visit']]; }), /lead l-worry can never be closed/);
  assert.match(errors((c) => { c.leads[0]!.opens = [['d-visit']]; }), /lead l-worry can never be opened/);
  assert.match(errors((c) => { c.places[0]!.exits.push('attic'); }), /unknown id "attic"/);
  assert.match(errors((c) => { c.suspects[0]!.home = 'attic'; }), /home refers to unknown id "attic"/);
  assert.match(errors((c) => { c.places[0]!.props[0]!.after = 'attic'; }), /is after "attic"/);
  assert.match(errors((c) => { c.places.forEach((p) => { p.exits = p.exits.filter((x) => x !== 'roof'); }); }), /place roof cannot be walked to/);
  const panels = (n: number) => errors((c) => { c.intro = Array.from({ length: n }, (_, i) => ({ id: `p${i}`, title: 't', text: 't' })); });
  for (const n of [2, 9]) assert.match(panels(n), /intro needs 3 to 8 panels/, `${n} panels`);
  for (const n of [3, 8]) assert.equal(panels(n), '', `${n} panels`);
  assert.match(errors((c) => { c.solution.explain.pop(); }), /does not cover proof/);
  assert.match(errors((c) => { c.common.push(c.claims.find((x) => x.id === 'a-confess')!.text); }), /common contains locked claim/);

  const gated = after((c) => { c.claims.find((x) => x.id === 'b-scarf')!.unlock = [['C-scarf', 'C-log']]; });
  assert.ok(gated.warnings.includes('claim b-scarf is true, but every way in needs two or more items'));
  assert.ok(!gated.warnings.some((w) => w.includes('a-confess')), 'the confession may need several');
  const quiet = after((c) => { c.claims = c.claims.filter((x) => x.id !== 'b-dev-good' && x.id !== 'b-voices'); });
  assert.ok(quiet.warnings.includes('suspect bela has fewer than two ungated truthful claims'));
});

test('one broken case file does not hide the others', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'alibi-cases-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  writeFileSync(join(dir, 'fixture.json'), JSON.stringify(rawFixture()));
  writeFileSync(join(dir, 'broken.json'), '{ not json');
  writeFileSync(join(dir, 'half.json'), JSON.stringify({ ...rawFixture(), id: 'half', leads: 3 }));
  const logged: string[] = [];
  const list = listCases(dir, (m) => logged.push(m), FIXTURE_CAST);
  const c = loadCase('fixture', dir, FIXTURE_CAST);
  assert.deepEqual(list, [{ id: c.id, title: c.title, tagline: c.tagline, basedOn: c.basedOn ?? null }]);
  assert.equal(logged.length, 2);
});

test('a save is accepted as written and refused once tampered with', () => {
  const c = fixtureCase();
  const state = turn(c, searchAll(c, newGame(c, 'g'), 'office'), 'asha', ['C-log'], ['a-visit']);
  const copy = () => JSON.parse(JSON.stringify(state)) as Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
  assert.deepEqual(checkState(c, copy()), state);
  const tampered: ((s: ReturnType<typeof copy>) => void)[] = [
    (s) => { s.questionsLeft = 1000; },
    (s) => { s.notebook.clueIds.push('E99'); },
    (s) => { s.examined.push(7); },
    (s) => { s.caseId = 'other'; },
    (s) => { s.extra = 1; },
    (s) => { delete s.suspects.asha; },
    (s) => { s.suspects.asha.known['C-note'] = { via: 'magic' }; },
    (s) => { s.suspects.asha.history[0].revealedIds = 'C-slip'; },
  ];
  for (const change of tampered) {
    const bad = copy();
    change(bad);
    assert.throws(() => checkState(c, bad), /damaged/, String(change));
  }
});

test('the clue at the bottom of the fixture\'s chest takes three looks in order', () => {
  const c = fixtureCase();
  let state = newGame(c, 'g');
  assert.throws(() => examine(c, state, 'chest-base'), /nothing like that/);
  for (const id of ['chest', 'chest-tray', 'chest-base']) state = examine(c, state, id).state;
  assert.ok(state.notebook.clueIds.includes('C-key'));
});

test('a start time must be a 24-hour "HH:MM"', () => {
  const parse = (startTime: unknown) => {
    const raw = rawFixture();
    return parseCase({ ...raw, brief: { ...(raw.brief as object), startTime } });
  };
  assert.equal(parse('21:05').brief.startTime, '21:05');
  for (const bad of ['9:00', '24:00', '09:60', '9 am', '', 900]) assert.throws(() => parse(bad), /brief\.startTime/, String(bad));
});

test('a saved game that looked at a thing since renamed still loads, and may look again', () => {
  const c = fixtureCase();
  const state = examine(c, newGame(c, 'g'), 'desk').state;
  const old = JSON.parse(JSON.stringify(state)) as { examined: string[] };
  old.examined.push('an-old-name');
  assert.deepEqual(checkState(c, old).examined, ['desk']);
});
