// Props out of sight, exhibits, handed-over clues, leads, the player view and what validate-case adds.
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { haldi, rawHaldi, searchAll, turn } from '../testing/support.ts';
import { parseCase } from './caseFile.ts';
import { castSuspect } from './cast.ts';
import { examine, newGame } from './game.ts';
import { openLeads } from './leads.ts';
import { listCases, loadCase, readBlocks } from './loader.ts';
import { checkState } from './save.ts';
import type { CaseFile, Prop } from './types.ts';
import { validateCase } from './validate.ts';
import { toPlayerView } from './view.ts';

const thing = (id: string, extra: Partial<Prop> = {}): Prop => ({ id, name: `Name of ${id}`, text: `Text of ${id}`, clueIds: [], ...extra });

function withHidden(): CaseFile {
  const c = haldi();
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
  assert.deepEqual(validateCase(c).errors, [], 'a clue inside a box is still reachable');
  c.places[0]!.props.at(-1)!.after = 'box-lid';
  assert.match(validateCase(c).errors.join('\n'), /under-box is after "box-lid", which is not a prop beside it/);

  const raw = rawHaldi() as { places: { props: unknown[] }[] };
  raw.places[0]!.props.push({ ...thing('a'), inside: [{ ...thing('b'), inside: [] }] });
  assert.throws(() => parseCase(raw), /unknown field "inside"/);
});

test('exhibits are sent only with clues already found', () => {
  const c = haldi();
  c.clues.forEach((x) => { x.exhibit = { kind: 'photo', caption: `Caption of ${x.id}` }; });
  const json = (s: ReturnType<typeof newGame>) => JSON.stringify(toPlayerView(c, s));
  const start = newGame(c, 'g');
  for (const x of c.clues) assert.equal(json(start).includes(`Caption of ${x.id}`), c.startClueIds.includes(x.id), x.id);
  const after = searchAll(c, start, 'study');
  assert.ok(toPlayerView(c, after).notebook.clues.find((x) => x.id === 'E5')!.exhibit);
  assert.ok(!json(after).includes('Caption of E4'));
});

test('an answer records the clues handed over in it, and only that answer', () => {
  const c = haldi();
  let state = turn(c, searchAll(c, newGame(c, 'g'), 'back-door'), 'anand', ['E6'], ['A-out']);
  state = turn(c, state, 'anand', [], ['A-out']);
  assert.deepEqual(state.suspects.anand!.history.map((h) => h.revealedIds), [['E7'], []]);
  assert.deepEqual(toPlayerView(c, state).transcripts.anand!.map((h) => h.revealedIds), [['E7'], []]);
});

test('a lead is sent only once open, closes from the notebook, and never with its gates', () => {
  const c = haldi();
  c.leads = [
    { id: 'first', question: 'Q1', hint: 'H1', closes: [['E2']] },
    { id: 'later', question: 'ZZLATER', hint: 'ZZHINT', opens: [['E1', 'E2']], closes: [['E5'], ['E3']] },
  ];
  const at = (clueIds: string[]) => openLeads(c, { clueIds, claimIds: [] });
  assert.deepEqual(at(['E1']), [{ id: 'first', question: 'Q1', hint: 'H1', closed: false }]);
  assert.deepEqual(at(['E1', 'E2']).map((x) => [x.id, x.closed]), [['first', true], ['later', false]]);
  assert.deepEqual(at(['E1', 'E2', 'E3']).map((x) => x.closed), [true, true]);
  assert.ok(!JSON.stringify(toPlayerView(c, newGame(c, 'g'))).includes('ZZ'));
});

test('the player view has the public additions and none of the private fields', () => {
  const c = haldi();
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
  assert.deepEqual(over.ending!.explain, c.solution.explain);
});

test('casting adds the blocks to the suspect\'s own words, and unknown ids are errors', () => {
  const raw = parseCase(rawHaldi());
  const blocks = readBlocks();
  const s = raw.suspects[0]!;
  const made = castSuspect(s, blocks);
  assert.ok(made.persona.includes(s.about) && made.persona.includes(blocks.speech[s.cast.speech]!.text));
  assert.ok(made.motive.includes(s.stakes) && made.motive.includes(blocks.drives[s.cast.drive]!.text));
  assert.deepEqual(made.knowledge, [...s.knowledge, ...s.cast.secrets.map((id) => blocks.secrets[id]!.text)]);
  const c = haldi();
  c.suspects[0]!.cast = { traits: ['nope'], speech: 'constructor', drive: 'none', secrets: ['gone'] };
  const errors = validateCase(c).errors.join('\n');
  for (const word of ['traits id "nope"', 'speech id "constructor"', 'drives id "none"', 'secrets id "gone"']) assert.ok(errors.includes(word), word);
});

test('validate-case adds its rules', () => {
  const after = (change: (c: CaseFile) => void) => {
    const c = haldi();
    change(c);
    return validateCase(c);
  };
  const errors = (change: (c: CaseFile) => void) => after(change).errors.join('\n');
  assert.match(errors((c) => { c.solution.proofIds = ['K-shawl']; }), /no proof is a clue/);
  assert.match(errors((c) => { c.leads = c.leads.filter((x) => !x.closes.flat().includes('E2')); }), /proof E2 is not mentioned by any lead/);
  assert.match(errors((c) => { c.leads[0]!.opens = [['msg:meera']]; }), /unknown id "msg:meera"/);
  assert.match(errors((c) => { c.leads[0]!.closes = [['R-meera-came']]; }), /lead L-worry can never be closed/);
  assert.match(errors((c) => { c.leads[0]!.opens = [['R-meera-came']]; }), /lead L-worry can never be opened/);
  assert.match(errors((c) => { c.places[0]!.exits.push('attic'); }), /unknown id "attic"/);
  assert.match(errors((c) => { c.suspects[0]!.home = 'attic'; }), /home refers to unknown id "attic"/);
  assert.match(errors((c) => { c.places[0]!.props[0]!.after = 'attic'; }), /is after "attic"/);
  assert.match(errors((c) => { c.places.forEach((p) => { p.exits = p.exits.filter((x) => x !== 'terrace'); }); }), /place terrace cannot be walked to/);
  assert.match(errors((c) => { c.intro = c.intro.slice(0, 2); }), /3 to 5 panels/);
  assert.match(errors((c) => { c.solution.explain.pop(); }), /does not cover proof/);
  assert.match(errors((c) => { c.common.push(c.claims.find((x) => x.id === 'M-confess')!.text); }), /common contains locked claim/);

  const gated = after((c) => { c.claims.find((x) => x.id === 'K-shawl')!.unlock = [['E3', 'E5']]; });
  assert.ok(gated.warnings.includes('claim K-shawl is true, but every way in needs two or more items'));
  assert.ok(!gated.warnings.some((w) => w.includes('M-confess')), 'the confession may need several');
  const quiet = after((c) => { c.claims = c.claims.filter((x) => x.id !== 'K-rohit-good' && x.id !== 'K-argument'); });
  assert.ok(quiet.warnings.includes('suspect kusum has fewer than two ungated truthful claims'));
});

test('one broken case file does not hide the others', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'alibi-cases-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  writeFileSync(join(dir, 'haldi-night.json'), JSON.stringify(rawHaldi()));
  writeFileSync(join(dir, 'broken.json'), '{ not json');
  writeFileSync(join(dir, 'half.json'), JSON.stringify({ ...rawHaldi(), id: 'half', leads: 3 }));
  const logged: string[] = [];
  const list = listCases(dir, (m) => logged.push(m));
  const c = loadCase('haldi-night', dir);
  assert.deepEqual(list, [{ id: c.id, title: c.title, tagline: c.tagline, basedOn: c.basedOn ?? null }]);
  assert.equal(logged.length, 2);
});

test('a save is accepted as written and refused once tampered with', () => {
  const c = haldi();
  const state = turn(c, searchAll(c, newGame(c, 'g'), 'study'), 'meera', ['E5'], ['M-visit']);
  const copy = () => JSON.parse(JSON.stringify(state)) as Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
  assert.deepEqual(checkState(c, copy()), state);
  const tampered: ((s: ReturnType<typeof copy>) => void)[] = [
    (s) => { s.questionsLeft = 1000; },
    (s) => { s.notebook.clueIds.push('E99'); },
    (s) => { s.examined.push('attic'); },
    (s) => { s.caseId = 'other'; },
    (s) => { s.extra = 1; },
    (s) => { delete s.suspects.meera; },
    (s) => { s.suspects.meera.known.E2 = { via: 'magic' }; },
    (s) => { s.suspects.meera.history[0].revealedIds = 'E7'; },
  ];
  for (const change of tampered) {
    const bad = copy();
    change(bad);
    assert.throws(() => checkState(c, bad), /damaged/, String(change));
  }
});
