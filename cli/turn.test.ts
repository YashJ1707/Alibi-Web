import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { FakeLlmClient } from '../agents/fake.ts';
import { loadCase } from '../engine/loader.ts';
import { checkState } from '../engine/save.ts';
import { toPlayerView } from '../engine/view.ts';
import { FIXTURE_CASES, FIXTURE_CAST, fixtureCase, rawFixture } from '../testing/fixture.ts';
import { turn } from './turn.ts';

const dirs: string[] = [];
after(() => dirs.forEach((d) => rmSync(d, { recursive: true, force: true })));

function game(client = new FakeLlmClient(), casesDir = FIXTURE_CASES) {
  const dir = mkdtempSync(join(tmpdir(), 'alibi-turn-'));
  dirs.push(dir);
  let printed = '';
  /** Each call stands for a separate run: only the save carries over. */
  const run = async (...argv: string[]) => {
    let out = '';
    const code = await turn(argv, { dir, client, logger: () => {}, casesDir, castDir: FIXTURE_CAST, print: (t) => { out += `${t}\n`; } });
    printed += out;
    return { code, out };
  };
  return { dir, run, client, printed: () => printed };
}

test('a case can be played to the end one command at a time', async () => {
  const { run } = game();
  await run('new', 'fixture');
  for (const [place, ...things] of [['office', 'desk', 'printer'], ['wash', 'basket'], ['roof', 'tank']]) {
    await run('go', place!);
    for (const id of things) assert.equal((await run('examine', id)).code, 0, id);
  }
  await run('talk', 'dev', 'Terrace?', '--show', 'C-cans');
  await run('talk', 'dev', 'What', 'did', 'you', 'see?', '--show', 'd-roof');
  const end = await run('talk', 'asha', 'Explain.', '--show', 'C-scarf,C-photo,C-note');
  assert.match(end.out, /\[a-confess\][\s\S]*CONFESSION\nCASE SOLVED[\s\S]*\[C-log\]/);
  assert.match(end.out, /Detective's report\n {2}Solved by confession\n {2}Questions to spare: 37 of 40\n {2}Wrong accusations: 0\n {2}Key evidence found: \d+ of \d+\n {2}Rank: Master detective/);
  assert.doesNotMatch(end.out, /Questions left|still questioning/);
  const notebook = (await run('notebook')).out;
  assert.match(notebook, /Left: 37 questions[\s\S]*Detective's report/);
  for (const command of [['end'], ['accuse', 'asha', 'm-forgery'], ['examine', 'tank'], ['talk', 'bela', 'Well?']]) {
    const late = await run(...command);
    assert.equal(late.code, 1, command[0]);
    assert.equal(late.out, 'This case is closed.\n');
  }
});

test('solving by accusation, or losing, prints its own report', async () => {
  const { run } = game();
  await run('new', 'fixture');
  await run('accuse', 'chet', 'm-dues');
  const won = (await run('accuse', 'asha', 'm-forgery')).out;
  assert.match(won, /CASE SOLVED[\s\S]*Solved by accusation[\s\S]*Wrong accusations: 1[\s\S]*Rank: Constable/);
  assert.doesNotMatch(won, /CONFESSION/);

  await run('new', 'fixture');
  await run('accuse', 'chet', 'm-dues');
  const lost = (await run('accuse', 'dev', 'm-dues')).out;
  assert.match(lost, /THE CASE GOES COLD[\s\S]*Detective's report[\s\S]*Wrong accusations: 2/);
  assert.doesNotMatch(lost, /Solved by|Rank:/);
});

test('it is always clear who is being questioned and what ends it', async () => {
  const { run } = game();
  await run('new', 'fixture');
  assert.doesNotMatch((await run('look')).out, /questioning/);
  const still = /You are still questioning Bela Bai\. Talking to somebody else ends it, and so does "end".*talk among themselves/;
  assert.match((await run('talk', 'bela', 'Well?')).out, still);
  assert.match((await run('go', 'roof')).out, still, 'walking away does not end it');
  assert.match((await run('look')).out, still);
  assert.doesNotMatch((await run('talk', 'bela', 'And?')).out, /ended your questioning/);
  const moved = (await run('talk', 'chet', 'Well?')).out;
  assert.match(moved, /That ended your questioning of Bela Bai; the household/);
  assert.match(moved, /still questioning Chet Rao/);
  assert.match((await run('end')).out, /^You have finished questioning Chet Rao\. The household can now talk among themselves\./);
  assert.doesNotMatch((await run('look')).out, /questioning/);
  assert.match((await run('help')).out, /ends the last interrogation[\s\S]*talk among themselves/);
});

test('clues handed over in an answer are named', async () => {
  const { run } = game();
  await run('new', 'fixture');
  await run('go', 'gate');
  await run('examine', 'door');
  assert.match((await run('talk', 'chet', 'Well?', '--show', 'C-mud')).out, /Handed to you: .*\[C-slip\]/);
});

test('nothing is printed that the player has not found', async () => {
  const { run, printed } = game(new FakeLlmClient((_req, input) => {
    if (input.task !== 'message') return undefined;
    const r = (input.recipients as { to: string }[])[0]!;
    return { line: 'SECRET-MESSAGE-WORDS', move: 'protect', claimIds: [], to: r.to };
  }));
  await run('new', 'fixture');
  await run('talk', 'bela', 'Well?');
  await run('end');
  for (const command of ['look', 'leads', 'hint', 'notebook', 'help']) await run(command);
  await run('accuse', 'chet', 'm-dues');
  const c = fixtureCase();
  const out = printed();
  const found = ['C-doctor', ...out.matchAll(/^\[([\w-]+)\]/gm)].map((m) => (typeof m === 'string' ? m : m[1]!));
  const hidden = [
    'SECRET-MESSAGE-WORDS',
    ...c.suspects.flatMap((s) => [s.persona, s.motive, s.about, s.stakes, ...s.knowledge]),
    ...c.clues.filter((x) => !found.includes(x.id)).map((x) => x.text),
    ...c.claims.filter((x) => !found.includes(x.id)).map((x) => x.text),
    ...c.timeline.map((t) => t.text),
    ...c.solution.explain.map((e) => e.text),
  ];
  for (const text of hidden) assert.ok(!out.includes(text), `printed: ${text}`);
});

test('refusals: no save, unknown words, things elsewhere or out of sight, bad names', async () => {
  const { run } = game();
  assert.match((await run('look')).out, /no saved game/);
  assert.match((await run('new', 'no-such-case')).out, /could not be loaded/);
  await run('new', 'fixture');
  assert.match((await run('examine', 'printer')).out, /not here/);
  assert.match((await run('examine', 'attic')).out, /nothing like that/);
  assert.match((await run('go', 'attic')).out, /Go to one of/);
  assert.match((await run('talk', 'nobody', 'Hi')).out, /Talk to one of/);
  assert.match((await run('talk', 'bela')).out, /1 to 500/);
  assert.match((await run('dance')).out, /Unknown command/);
  assert.match((await run('look', '--save', '../x')).out, /save name/);
});

test('--fake is refused on a game started as real, which stays real', async () => {
  const { run, dir, client } = game();
  await run('new', 'fixture');
  const path = join(dir, 'default.json');
  const before = readFileSync(path, 'utf8');
  const result = await run('talk', 'bela', 'Well?', '--fake');
  assert.equal(result.code, 1);
  assert.match(result.out, /started with real suspects/);
  assert.equal(client.requests.length, 0);
  assert.equal(readFileSync(path, 'utf8'), before);
  await run('new', 'fixture', '--fake');
  assert.equal((await run('look', '--fake')).code, 0);
});

test('a tampered save is refused and left alone', async () => {
  const { run, dir } = game();
  await run('new', 'fixture', '--save', 'mine');
  const path = join(dir, 'mine.json');
  const data = JSON.parse(readFileSync(path, 'utf8')) as { state: { questionsLeft: number } };
  data.state.questionsLeft = 999;
  for (const text of [JSON.stringify(data), '{', 'null']) {
    writeFileSync(path, text);
    const result = await run('look', '--save', 'mine');
    assert.equal(result.code, 1);
    assert.match(result.out, /damaged/);
    assert.equal(readFileSync(path, 'utf8'), text);
  }
});

test('the script runs from the command line', () => {
  const script = fileURLToPath(new URL('./turn.ts', import.meta.url));
  const run = spawnSync(process.execPath, [script, 'help'], { encoding: 'utf8', timeout: 30_000 });
  assert.equal(run.status, 0, run.stderr);
  assert.match(run.stdout, /accuse <suspect> <motive>/);
});

/** The fixture with a box added to the office, with or without things waiting on an \`after\`. */
function caseDir(waiting: boolean): string {
  const dir = mkdtempSync(join(tmpdir(), 'alibi-turn-case-'));
  dirs.push(dir);
  const thing = (id: string, extra = {}) => ({ id, name: `Name of ${id}`, text: `Text of ${id}`, clueIds: [], ...extra });
  const c = rawFixture() as { places: { id: string; props: unknown[] }[] };
  const inside = [thing('box-lid'), ...(waiting ? [thing('box-base', { after: 'box-lid' })] : []), thing('box-side')];
  // In the middle of the list, so that a gap in the order would show.
  c.places.find((p) => p.id === 'office')!.props.splice(1, 0, thing('box', { inside }),
    ...(waiting ? [thing('under-mat', { after: 'desk' })] : []));
  writeFileSync(join(dir, 'fixture.json'), JSON.stringify(c));
  return dir;
}

test('nothing hints at a thing still waiting on an after', async () => {
  const play = async (waiting: boolean) => {
    const { run, printed, dir } = game(new FakeLlmClient(), caseDir(waiting));
    await run('new', 'fixture');
    await run('go', 'office');
    await run('examine', 'box');
    await run('look');
    await run('examine', 'box');
    // Refused just as a made-up thing is.
    const refused = [(await run('examine', 'box-base')).out, (await run('examine', 'under-mat')).out];
    assert.deepEqual(refused, Array(2).fill((await run('examine', 'no-such-thing')).out));
    await run('notebook');
    const saved = JSON.parse(readFileSync(join(dir, 'default.json'), 'utf8')) as { state: { gameId: string } };
    const c = loadCase('fixture', caseDir(waiting), FIXTURE_CAST);
    const view = toPlayerView(c, checkState(c, saved.state));
    return { out: printed(), view: { ...view, gameId: '' } };
  };
  assert.deepEqual(await play(true), await play(false));
});

test('the ending lists proofs never found apart, under what you missed', async () => {
  const { run } = game();
  await run('new', 'fixture');
  await run('go', 'office');
  await run('examine', 'printer');
  const [found = '', missed = ''] = (await run('accuse', 'asha', 'm-forgery')).out.split('What you missed:');
  assert.match(found, /\[C-log\] She was up and printing/);
  assert.ok(!found.includes('[C-scarf]'));
  assert.match(missed, /\[C-scarf\] Red scarf\. The scarf wiped the lamp\./);
  assert.ok(!missed.includes('[C-log]'));
});

test('there is no hint for a lead already answered', async () => {
  const { run } = game();
  await run('new', 'fixture');
  await run('go', 'office');
  await run('examine', 'desk');
  const lead = fixtureCase().leads.find((x) => x.id === 'l-worry')!;
  const out = (await run('hint', 'l-worry')).out;
  assert.match(out, /already answered/);
  assert.ok(!out.includes(lead.hint));
});
