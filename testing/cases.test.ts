// What every case in cases/ must pass, whatever its story: it validates, it can be solved by looking
// and showing, and neither a prompt nor the player's view gives away what it should not.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { FakeLlmClient } from '../agents/fake.ts';
import { GameSession } from '../agents/game.ts';
import type { LlmRequest } from '../agents/llm.ts';
import { hasFired } from '../engine/events.ts';
import * as game from '../engine/game.ts';
import { clueLabel } from '../engine/game.ts';
import { loadCase, readBlocks } from '../engine/loader.ts';
import { propList } from '../engine/props.ts';
import { howSolved } from '../engine/report.ts';
import { isConfession, MAX_SHOWN } from '../engine/rules.ts';
import { validateCase } from '../engine/validate.ts';
import type { CaseFile, Claim, GameState, GivenOrder } from '../engine/types.ts';
import type { PlayerView } from '../engine/view.ts';
import { fixtureBlocks, lanternCase } from './fixture.ts';
import { offered, searchAll, turn } from './support.ts';

const ids = readdirSync(new URL('../cases', import.meta.url)).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5));

test('there is a case to check', () => assert.ok(ids.length > 0));

/** Every case in cases/, and the made-up one that has events, orders, plants and pushes. */
const cases = [
  ...ids.map((id) => ({ id, load: () => loadCase(id), blocks: readBlocks() })),
  { id: 'lantern', load: lanternCase, blocks: fixtureBlocks() },
];

// Whatever local words a way of speaking borrows, the suspect speaks English.
test('every way of speaking asks for English, with a word of another language here and there', () => {
  for (const [id, block] of Object.entries(readBlocks().speech)) {
    assert.match(block.text, /English sentences[^.]*?, with an? ([A-Z][a-z]+ (or )?)+word here and there/, id);
  }
});

test('the validate-case command fails for a case that does not exist', () => {
  const script = fileURLToPath(new URL('../cli/validate-case.ts', import.meta.url));
  assert.equal(spawnSync(process.execPath, [script, 'no-such-case']).status, 1);
});

/**
 * Plays with looking and showing only: no messages between suspects, no orders and no planted words.
 * Looks again after everything it does, as a player would, and lets rounds pass to bring events about.
 * Asks for the statements the proofs rest on, and only then for what the confession still needs,
 * since the confession ends the game.
 */
function playByShowing(c: CaseFile): { proven: GameState; confessed: GameState } {
  let state = game.newGame(c, 'g');
  const search = () => {
    if (state.status === 'playing') state = searchAll(c, state, ...c.places.map((p) => p.id));
  };
  search();
  const notebook = () => [...state.notebook.clueIds, ...state.notebook.claimIds];
  const met = (id: string) => (id.startsWith('event:') ? hasFired(state, id.slice(6)) : notebook().includes(id));
  const confession = c.claims.find((x) => isConfession(c, x))!;

  const endRound = () => {
    if (!state.active) return;
    const ended = game.endInterrogation(state);
    state = ended.interviewed ? game.applyMessageRound(c, ended.state, ended.interviewed, []) : ended.state;
    search();
  };

  /** One question, for the statement wanted or else (as in turn) answered with nothing. */
  function ask(who: string, shown: string[], wanted?: string) {
    if (state.active && state.active.suspectId !== who) endRound();
    const q = game.beginQuestion(c, state, who, shown);
    const move = wanted ? q.options.find((o) => o.claimIds.includes(wanted))!.move : 'withhold';
    state = game.applyReply(c, q.state, who, 'q', shown, { line: 'ok', move, claimIds: wanted ? [wanted] : [] });
    search();
  }

  /** Puts things to a suspect, a question's worth at a time. */
  function show(who: string, shown: string[], wanted?: string) {
    let rest = shown;
    for (; rest.length > MAX_SHOWN; rest = rest.slice(MAX_SHOWN)) ask(who, rest.slice(0, MAX_SHOWN));
    ask(who, rest, wanted);
  }

  function passRound() {
    if (!state.active) ask(c.suspects.find((x) => !state.dead?.includes(x.id))!.id, []);
    endRound();
  }

  /** Whether the statement could be got out of its speaker with what the notebook holds. */
  function force(claim: Claim): boolean {
    const who = claim.speakerId;
    if (state.active && state.active.suspectId !== who) endRound();
    if (state.dead?.includes(who)) return false;
    for (const shown of (claim.unlock?.length ? claim.unlock : [[]]).filter((w) => w.every(met))) {
      const items = shown.filter((x) => !x.startsWith('event:'));
      // What the suspect would be offered once all of it had been put to them.
      let tried = state;
      for (let i = 0; i < items.length - MAX_SHOWN; i += MAX_SHOWN) tried = turn(c, tried, who, items.slice(i, i + MAX_SHOWN));
      if (!Object.values(offered(c, tried, who, items.slice(-MAX_SHOWN))).flat().includes(claim.id)) continue;
      show(who, items, claim.id);
      return true;
    }
    return false;
  }

  /** Makes an event happen, if looking, showing and waiting can. */
  function bring(id: string, seeking: Set<string>): boolean {
    if (hasFired(state, id)) return true;
    if (seeking.has(`event:${id}`)) return false;
    const path = new Set(seeking).add(`event:${id}`);
    const event = c.events!.find((e) => e.id === id)!;
    return event.when.some((x) => {
      if (x.messaged || x.planted || x.guarded || x.apart || x.notEvent !== undefined) return false;
      if (x.lacks?.some((y) => notebook().includes(y))) return false;
      if (![...(x.holds ?? []), ...(x.knows?.ids ?? [])].every((y) => get(y, path))) return false;
      if (x.event !== undefined && !bring(x.event, path)) return false;
      if (x.since && !bring(x.since.event, path)) return false;
      if (x.knows && !hasFired(state, id)) show(x.knows.suspect, x.knows.ids);
      const waits = x.round ?? x.questions ?? x.since?.rounds ?? 0;
      // A round or two more in any case: for a round's end, or a harm made to wait.
      for (let i = 0; i < waits + 2 && !hasFired(state, id) && state.questionsLeft > 1; i++) passRound();
      return hasFired(state, id);
    });
  }

  /** Gets an item into the notebook, and first whatever it rests on. */
  function get(id: string, seeking = new Set<string>()): boolean {
    if (notebook().includes(id)) return true;
    const appears = c.places.flatMap(propList).filter((x) => x.prop.clueIds.includes(id))
      .flatMap((x) => x.prop.onEvent ?? x.parent?.onEvent ?? []);
    if (appears.some((event) => bring(event, seeking) && notebook().includes(id))) return true;
    const sources = c.claims.filter((x) => x.id === id || x.reveals?.includes(id));
    return sources.some((claim) => {
      if (seeking.has(claim.id)) return false;
      const path = new Set(seeking).add(claim.id);
      const ways = claim.unlock?.length ? claim.unlock : [[]];
      // An ungated change of story first needs the old one told.
      const told = () => !!claim.unlock?.length || !claim.replaces?.length || claim.replaces.some((x) => get(x, path));
      const had = (x: string) => (x.startsWith('event:') ? bring(x.slice(6), path) : !/^(msg|plant):/.test(x) && get(x, path));
      return ways.some((way) => way.every(had) && told() && force(claim));
    });
  }

  for (const id of c.solution.proofIds) assert.ok(get(id), `proof ${id} can be forced`);
  const proven = state;
  assert.equal(proven.status, 'playing');
  assert.ok(get(confession.id), 'the confession can be forced');
  return { proven, confessed: state };
}

/** Looks at everything, then asks everyone, showing a random handful each time, with rounds between. */
async function randomGame(c: CaseFile, seed: number) {
  const random = (n: number) => (seed = (seed * 48271) % 2147483647) % n;
  const pick = <T>(list: T[]) => list[random(list.length)]!;
  const some = <T>(list: T[], n: number) => [...list].sort(() => random(3) - 1).slice(0, n);
  interface Offer { move: string; claims: { id: string }[] }
  const calls: { request: LlmRequest; allowed: Set<string> }[] = [];
  let shown: string[] = [];
  /** Orders and plants, for a case that has them. A refused one is simply not given. */
  const anOrder = (): GivenOrder | undefined => {
    if (!c.orders || random(2)) return undefined;
    const kind = pick(c.orders);
    return { kind, suspectIds: some(c.suspects, kind === 'guard' ? 1 : 2).map((s) => s.id) };
  };
  const fake = new FakeLlmClient((_req, input) => {
    if (input.task === 'message') {
      const r = pick(input.recipients as { to: string; allowed: Offer[] }[]);
      const o = pick(r.allowed);
      const claimIds = o.move === 'withhold' ? [] : some(o.claims, o.move === 'change_story' ? 1 : 1 + random(3)).map((x) => x.id);
      // Words of the sender's own, to be looked for where they should not be.
      return { line: `Psst from ${_req.suspectId}.`, move: o.move, claimIds, to: r.to };
    }
    const o = pick(input.allowed as Offer[]);
    return { line: 'I will say this much.', move: o.move, claimIds: some(o.claims, 1).map((x) => x.id) };
  });
  /** The state each call was built from: what had happened by then. */
  const states: GameState[] = [];
  const session: GameSession = new GameSession({
    caseFile: c, logger: () => {},
    client: {
      complete: (request) => {
        // What this suspect may be told: what they already know, what is being shown to them now,
        // and their own statements on offer. Anything else offered must be among the first two.
        const input = JSON.parse(request.input) as { task: string; allowed?: Offer[]; recipients?: { allowed: Offer[] }[] };
        const mine = session.snapshot().suspects[request.suspectId]!;
        const allowed = new Set([...Object.keys(mine.known), ...mine.messages.flatMap((m) => m.claimIds)]);
        if (input.task === 'reply') shown.forEach((id) => allowed.add(id));
        const offers = input.allowed ?? input.recipients!.flatMap((r) => r.allowed);
        for (const { id } of offers.flatMap((o) => o.claims)) {
          if (c.claims.find((x) => x.id === id)?.speakerId === request.suspectId) allowed.add(id);
          assert.ok(allowed.has(id), `${request.suspectId} was offered ${id}`);
        }
        calls.push({ request, allowed });
        states.push(session.snapshot());
        return fake.complete(request);
      },
    },
  });

  const views: PlayerView[] = [session.view];
  const seen: GameState[] = [session.snapshot()];
  const look = () => {
    views.push(session.view);
    seen.push(session.snapshot());
  };
  const unseen = () => session.view.places.flatMap((p) => p.props).filter((x) => !x.examined);
  for (let step = 0; step < 16; step++) {
    // A few things at a time, so that views are taken with much still out of sight.
    for (const x of some(unseen(), 3)) session.examine(x.id);
    look();
    const view = session.view;
    const notebook = [...view.notebook.clues, ...view.notebook.claims].map((x) => x.id);
    shown = some(notebook, random(4));
    const who = pick(c.suspects).id;
    const pair = view.plants?.pairs.find((p) => p.to === who);
    if (pair && view.plants!.left && (!view.activeSuspectId || view.activeSuspectId === who) && !random(3)) {
      session.plant(pair.to, pair.about);
      look();
    }
    try {
      await session.talk(who, 'Tell me.', shown);
    } catch (err) {
      assert.match((err as Error).message, /No questions left|is dead/);
    }
    look();
    // A confession closes the game.
    if (session.view.status !== 'playing') {
      await assert.rejects(session.talk(c.suspects[0]!.id, 'Tell me.'), /closed/);
      break;
    }
    if (random(3) === 0 && session.view.activeSuspectId) {
      shown = [];
      try {
        await session.end(anOrder());
      } catch (err) {
        assert.match((err as Error).message, /is dead|no order to give/);
        continue;
      }
      look();
    }
  }
  return { calls, views, states, seen };
}

const inside = (haystack: string, text: string) => haystack.includes(text) || haystack.includes(JSON.stringify(text).slice(1, -1));

/** One suspect's own written words, leaving out anything everyone is told anyway. */
function privateTexts(c: CaseFile, suspectId: string): string[] {
  const me = c.suspects.find((s) => s.id === suspectId)!;
  const written = (s: typeof me) => [s.about, s.stakes, ...s.knowledge];
  const open = [c.brief.text, ...c.common];
  return written(me).filter((text) => !open.includes(text)
    && !c.suspects.some((s) => s.id !== suspectId && written(s).includes(text)));
}

/** Text the case holds back until something happens, given what has happened in this state. */
function heldBack(c: CaseFile, state: GameState): string[] {
  const events = c.events ?? [];
  const unfired = events.filter((e) => !hasFired(state, e.id));
  const places = c.places.flatMap((p) => p.after ?? []).filter((x) => !hasFired(state, x.event));
  return [
    ...unfired.flatMap((e) => [e.notice, e.card?.name, e.card?.role, e.card?.intro]),
    ...places.map((x) => x.text),
    ...(events.some((e) => e.kind === 'reveal' && hasFired(state, e.id)) ? [] : (c.reveal?.text ?? [])),
    ...(state.status === 'playing' ? (c.afterword ?? []).map((x) => x.text) : []),
  ].filter((text): text is string => text !== undefined
    // A card may repeat what was public already.
    && !c.suspects.some((s) => [s.name, s.role, s.intro].includes(text)));
}

/** Every key of the JSON, at any depth. */
const keys = (value: unknown): string[] => (typeof value !== 'object' || value === null ? []
  : Object.entries(value).flatMap(([k, v]) => [k, ...keys(v)]));

for (const { id, load: loadOne, blocks } of cases) {
  test(`${id}: validates`, () => assert.deepEqual(validateCase(loadOne(), blocks).errors, []));

  test(`${id}: can be solved by looking and showing alone, within the questions allowed`, () => {
    const c = loadOne();
    const { proven, confessed } = playByShowing(c);
    const found = [...proven.notebook.clueIds, ...proven.notebook.claimIds];
    for (const proof of c.solution.proofIds) assert.ok(found.includes(proof), `proof ${proof}`);
    const accused = game.accuse(c, proven, c.solution.culpritId, c.solution.motiveId);
    assert.equal(accused.status, 'solved');
    assert.equal(howSolved(accused), 'accusation');
    assert.equal(confessed.status, 'solved');
    assert.equal(howSolved(confessed), 'confession');
  });

  test(`${id}: no prompt holds another suspect's private words or an item the suspect was never given`, async () => {
    const c = loadOne();
    let checked = 0;
    for (let seed = 1; seed <= 25; seed++) {
      const { calls, states } = await randomGame(c, seed);
      for (const [i, { request, allowed }] of calls.entries()) {
        const state = states[i]!;
        const all = `${request.system}\n${request.input}`;
        checked++;
        for (const other of c.suspects.filter((s) => s.id !== request.suspectId)) {
          for (const text of privateTexts(c, other.id)) assert.ok(!inside(all, text), `${request.suspectId} got ${other.id}'s: ${text}`);
        }
        for (const item of [...c.clues, ...c.claims]) {
          if (!allowed.has(item.id)) assert.ok(!inside(all, item.text), `${request.suspectId} got ${item.id}`);
        }
        for (const t of [...c.timeline, ...c.solution.explain]) assert.ok(!inside(all, t.text), 'the solution');
        for (const text of heldBack(c, state)) assert.ok(!inside(all, text), `${request.suspectId} got, too early: ${text}`);
        // Planted words reach the one told, and no one else.
        const told = (JSON.parse(request.input) as { inspectorHasToldYou?: { id: string }[] }).inspectorHasToldYou ?? [];
        const own = (state.planted ?? []).filter((p) => p.to === request.suspectId).map((p) => `plant:${p.about}`);
        assert.ok(told.every((x) => own.includes(x.id)), 'a planted word strayed');
        assert.equal(request.input.includes('The inspector says that'), told.length > 0);
        if (c.messages === 'statements') {
          for (const s of c.suspects.filter((x) => x.id !== request.suspectId)) {
            assert.ok(!inside(all, `Psst from ${s.id}.`), `${request.suspectId} got ${s.id}'s words`);
          }
        }
      }
    }
    assert.ok(checked > 100, `only ${checked} calls`);
  });

  test(`${id}: no view holds anything private or not yet found`, async () => {
    const c = loadOne();
    for (let seed = 1; seed <= 10; seed++) {
      const { views, seen } = await randomGame(c, seed);
      for (const [i, view] of views.entries()) {
        const json = JSON.stringify(view);
        for (const text of heldBack(c, seen[i]!)) assert.ok(!inside(json, text), `too early: ${text}`);
        for (const key of ['events', 'unless', 'onEvent', 'untilEvent', 'closedBy', 'unlock', 'warnedBy', 'secretWords',
          'pushes', 'known', 'messages', 'fired']) {
          assert.ok(!keys(view).includes(key), `the view has "${key}"`);
        }
        const found = new Set([...view.notebook.clues, ...view.notebook.claims].map((x) => x.id));
        for (const item of [...c.clues, ...c.claims]) if (!found.has(item.id)) assert.ok(!inside(json, item.text), item.id);
        for (const s of c.suspects) {
          for (const text of [s.about, s.stakes, s.persona, s.motive, ...s.knowledge]) assert.ok(!inside(json, text), `${s.id}: ${text}`);
        }
        if (view.status === 'playing') {
          for (const t of [...c.timeline, ...c.solution.explain]) assert.ok(!inside(json, t.text), 'the solution');
        }
        const examined = new Set(view.places.flatMap((p) => p.props).filter((x) => x.examined).map((x) => x.id));
        const listed = new Set(view.places.flatMap((p) => p.props).map((x) => x.id));
        for (const { prop, parent } of c.places.flatMap(propList)) {
          if (!examined.has(prop.id)) assert.ok(!inside(json, prop.text), `prop ${prop.id}`);
          const hidden = (parent && !examined.has(parent.id)) || (prop.after && !examined.has(prop.after));
          if (hidden) assert.ok(!listed.has(prop.id), `hidden prop ${prop.id}`);
        }
      }
    }
  });
}

test('the random games reach what the leak tests look for', async () => {
  const c = lanternCase();
  const reached = new Set<string>();
  for (let seed = 1; seed <= 25; seed++) {
    for (const state of (await randomGame(c, seed)).seen) {
      state.fired?.forEach((f) => reached.add(f.id));
      if (state.planted?.length) reached.add('planted');
      if (state.overheard?.length) reached.add('overheard');
      if (state.order) reached.add(state.order.kind);
      if (state.status !== 'playing') reached.add('over');
    }
  }
  for (const wanted of [...c.events!.map((e) => e.id), 'planted', 'overheard', 'guard', 'apart', 'listen']) {
    assert.ok(reached.has(wanted), `never reached: ${wanted}`);
  }
});

test('a notice quotes a clue by its own name, so none needs an article', () => {
  for (const id of ids) {
    for (const { name } of loadCase(id).clues) assert.equal(clueLabel(name), `"${name}"`);
  }
});
