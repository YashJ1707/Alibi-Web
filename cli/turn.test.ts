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
import { haldi, rawHaldi } from '../testing/support.ts';
import { turn } from './turn.ts';

const dirs: string[] = [];
after(() => dirs.forEach((d) => rmSync(d, { recursive: true, force: true })));

function game(client = new FakeLlmClient(), casesDir?: string) {
  const dir = mkdtempSync(join(tmpdir(), 'alibi-turn-'));
  dirs.push(dir);
  let printed = '';
  /** Each call stands for a separate run: only the save carries over. */
  const run = async (...argv: string[]) => {
    let out = '';
    const code = await turn(argv, { dir, client, logger: () => {}, ...(casesDir ? { casesDir } : {}), print: (t) => { out += `${t}\n`; } });
    printed += out;
    return { code, out };
  };
  return { dir, run, client, printed: () => printed };
}

test('a case can be played to the end one command at a time', async () => {
  const { run } = game();
  await run('new', 'haldi-night');
  for (const [place, ...things] of [['study', 'desk', 'printer'], ['laundry', 'basket'], ['terrace', 'tank']]) {
    await run('go', place!);
    for (const id of things) assert.equal((await run('examine', id)).code, 0, id);
  }
  await run('talk', 'rohit', 'Terrace?', '--show', 'E8');
  await run('talk', 'rohit', 'What', 'did', 'you', 'see?', '--show', 'R-terrace');
  assert.match((await run('talk', 'meera', 'Explain.', '--show', 'E3,E4,E2')).out, /\[M-confess\]/);
  await run('end');
  assert.match((await run('notebook')).out, /Left: 37 questions/);
  const end = await run('accuse', 'meera', 'plot-forgery');
  assert.match(end.out, /CASE SOLVED[\s\S]*\[E5\]/);
  assert.equal((await run('examine', 'tank')).code, 1);
});

test('clues handed over in an answer are named', async () => {
  const { run } = game();
  await run('new', 'haldi-night');
  await run('go', 'back-door');
  await run('examine', 'lane-door');
  assert.match((await run('talk', 'anand', 'Well?', '--show', 'E6')).out, /Handed to you: .*\[E7\]/);
});

test('nothing is printed that the player has not found', async () => {
  const { run, printed } = game(new FakeLlmClient((_req, input) => {
    if (input.task !== 'message') return undefined;
    const r = (input.recipients as { to: string }[])[0]!;
    return { line: 'SECRET-MESSAGE-WORDS', move: 'protect', claimIds: [], to: r.to };
  }));
  await run('new', 'haldi-night');
  await run('talk', 'kusum', 'Well?');
  await run('end');
  for (const command of ['look', 'leads', 'hint', 'notebook', 'help']) await run(command);
  await run('accuse', 'anand', 'unpaid-dues');
  const c = haldi();
  const out = printed();
  const found = ['E9', ...out.matchAll(/^\[([\w-]+)\]/gm)].map((m) => (typeof m === 'string' ? m : m[1]!));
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
  await run('new', 'haldi-night');
  assert.match((await run('examine', 'printer')).out, /not here/);
  assert.match((await run('examine', 'attic')).out, /nothing like that/);
  assert.match((await run('go', 'attic')).out, /Go to one of/);
  assert.match((await run('talk', 'nobody', 'Hi')).out, /Talk to one of/);
  assert.match((await run('talk', 'kusum')).out, /1 to 500/);
  assert.match((await run('dance')).out, /Unknown command/);
  assert.match((await run('look', '--save', '../x')).out, /save name/);
});

test('--fake is refused on a game started as real, which stays real', async () => {
  const { run, dir, client } = game();
  await run('new', 'haldi-night');
  const path = join(dir, 'default.json');
  const before = readFileSync(path, 'utf8');
  const result = await run('talk', 'kusum', 'Well?', '--fake');
  assert.equal(result.code, 1);
  assert.match(result.out, /started with real suspects/);
  assert.equal(client.requests.length, 0);
  assert.equal(readFileSync(path, 'utf8'), before);
  await run('new', 'haldi-night', '--fake');
  assert.equal((await run('look', '--fake')).code, 0);
});

test('a tampered save is refused and left alone', async () => {
  const { run, dir } = game();
  await run('new', 'haldi-night', '--save', 'mine');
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

/** Haldi Night with a box added to the study, with or without things waiting on an \`after\`. */
function caseDir(waiting: boolean): string {
  const dir = mkdtempSync(join(tmpdir(), 'alibi-turn-case-'));
  dirs.push(dir);
  const thing = (id: string, extra = {}) => ({ id, name: `Name of ${id}`, text: `Text of ${id}`, clueIds: [], ...extra });
  const c = rawHaldi() as { places: { id: string; props: unknown[] }[] };
  const inside = [thing('box-lid'), ...(waiting ? [thing('box-base', { after: 'box-lid' })] : []), thing('box-side')];
  // In the middle of the list, so that a gap in the order would show.
  c.places.find((p) => p.id === 'study')!.props.splice(1, 0, thing('box', { inside }),
    ...(waiting ? [thing('under-desk', { after: 'desk' })] : []));
  writeFileSync(join(dir, 'haldi-night.json'), JSON.stringify(c));
  return dir;
}

test('nothing hints at a thing still waiting on an after', async () => {
  const play = async (waiting: boolean) => {
    const { run, printed, dir } = game(new FakeLlmClient(), caseDir(waiting));
    await run('new', 'haldi-night');
    await run('go', 'study');
    await run('examine', 'box');
    await run('look');
    await run('examine', 'box');
    // Refused just as a made-up thing is.
    const refused = [(await run('examine', 'box-base')).out, (await run('examine', 'under-desk')).out];
    assert.deepEqual(refused, Array(2).fill((await run('examine', 'no-such-thing')).out));
    await run('notebook');
    const saved = JSON.parse(readFileSync(join(dir, 'default.json'), 'utf8')) as { state: { gameId: string } };
    const c = loadCase('haldi-night', caseDir(waiting));
    const view = toPlayerView(c, checkState(c, saved.state));
    return { out: printed(), view: { ...view, gameId: '' } };
  };
  assert.deepEqual(await play(true), await play(false));
});
