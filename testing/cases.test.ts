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
import * as game from '../engine/game.ts';
import { clueLabel } from '../engine/game.ts';
import { loadCase, readBlocks } from '../engine/loader.ts';
import { propList } from '../engine/props.ts';
import { MAX_SHOWN } from '../engine/rules.ts';
import { validateCase } from '../engine/validate.ts';
import type { CaseFile, GameState } from '../engine/types.ts';
import type { PlayerView } from '../engine/view.ts';
import { offered, searchAll, turn } from './support.ts';

const ids = readdirSync(new URL('../cases', import.meta.url)).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5));

test('there is a case to check', () => assert.ok(ids.length > 0));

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

/** Puts things to a suspect a question's worth at a time, asking for no statement. */
function showAll(c: CaseFile, state: GameState, who: string, shown: string[]): GameState {
  let out = state;
  for (let i = 0; i < shown.length; i += MAX_SHOWN) out = turn(c, out, who, shown.slice(i, i + MAX_SHOWN));
  return out;
}

/**
 * Plays with looking and showing only: no messages between suspects. Asks for every statement it can
 * force, one question each, until the notebook holds every proof.
 */
function playByShowing(c: CaseFile): GameState {
  let state = searchAll(c, game.newGame(c, 'g'), ...c.places.map((p) => p.id));
  const notebook = () => [...state.notebook.clueIds, ...state.notebook.claimIds];
  const proven = () => c.solution.proofIds.every((id) => notebook().includes(id));
  // What needs nothing shown comes first, so that no breaker is shown before its lie is told.
  const open = c.claims.filter((x) => !x.unlock?.length);
  const gated = c.claims.filter((x) => x.unlock?.length);
  for (let grew = true; grew && !proven();) {
    grew = false;
    for (const claim of [...open, ...gated]) {
      if (proven() || state.notebook.claimIds.includes(claim.id)) continue;
      const ways = claim.unlock?.length ? claim.unlock : [[]];
      for (const shown of ways.filter((w) => w.every((id) => notebook().includes(id)))) {
        const who = claim.speakerId;
        const free = state.active && state.active.suspectId !== who ? game.endInterrogation(state).state : state;
        let options: ReturnType<typeof offered>;
        try {
          // What the suspect would be offered once all of it had been put to them.
          options = offered(c, showAll(c, free, who, shown.slice(0, -MAX_SHOWN)), who, shown.slice(-MAX_SHOWN));
        } catch {
          continue; // the confession may not be shown to anyone else
        }
        if (!Object.values(options).flat().includes(claim.id)) continue;
        // More than one question holds: put the first ones on their own, then ask with the rest.
        let asked = free;
        let rest = shown;
        for (; rest.length > MAX_SHOWN; rest = rest.slice(MAX_SHOWN)) asked = turn(c, asked, who, rest.slice(0, MAX_SHOWN));
        state = turn(c, asked, who, rest, [claim.id]);
        grew = true;
        break;
      }
    }
  }
  return state;
}

/** Looks at everything, then asks everyone, showing a random handful each time, with rounds between. */
async function randomGame(c: CaseFile, seed: number) {
  const random = (n: number) => (seed = (seed * 48271) % 2147483647) % n;
  const pick = <T>(list: T[]) => list[random(list.length)]!;
  const some = <T>(list: T[], n: number) => [...list].sort(() => random(3) - 1).slice(0, n);
  interface Offer { move: string; claims: { id: string }[] }
  const calls: { request: LlmRequest; allowed: Set<string> }[] = [];
  let shown: string[] = [];
  const fake = new FakeLlmClient((_req, input) => {
    if (input.task === 'message') {
      const r = pick(input.recipients as { to: string; allowed: Offer[] }[]);
      const o = pick(r.allowed);
      const claimIds = o.move === 'withhold' ? [] : some(o.claims, o.move === 'change_story' ? 1 : 1 + random(3)).map((x) => x.id);
      return { line: 'Listen.', move: o.move, claimIds, to: r.to };
    }
    const o = pick(input.allowed as Offer[]);
    return { line: 'I will say this much.', move: o.move, claimIds: some(o.claims, 1).map((x) => x.id) };
  });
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
        return fake.complete(request);
      },
    },
  });

  const views: PlayerView[] = [session.view];
  const unseen = () => session.view.places.flatMap((p) => p.props).filter((x) => !x.examined);
  for (let step = 0; step < 16; step++) {
    // A few things at a time, so that views are taken with much still out of sight.
    for (const x of some(unseen(), 3)) session.examine(x.id);
    views.push(session.view);
    const view = session.view;
    const notebook = [...view.notebook.clues, ...view.notebook.claims].map((x) => x.id);
    shown = some(notebook, random(4));
    try {
      await session.talk(pick(c.suspects).id, 'Tell me.', shown);
    } catch (err) {
      assert.match((err as Error).message, /Keep the confession|No questions left/);
    }
    views.push(session.view);
    if (random(3) === 0 && session.view.activeSuspectId) {
      shown = [];
      views.push(await session.end());
    }
  }
  return { calls, views };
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

for (const id of ids) {
  test(`${id}: validates`, () => assert.deepEqual(validateCase(loadCase(id)).errors, []));

  test(`${id}: can be solved by looking and showing alone, within the questions allowed`, () => {
    const c = loadCase(id);
    const state = playByShowing(c);
    const found = [...state.notebook.clueIds, ...state.notebook.claimIds];
    for (const proof of c.solution.proofIds) assert.ok(found.includes(proof), `proof ${proof}`);
    assert.equal(game.accuse(c, state, c.solution.culpritId, c.solution.motiveId).status, 'solved');
  });

  test(`${id}: no prompt holds another suspect's private words or an item the suspect was never given`, async () => {
    const c = loadCase(id);
    let checked = 0;
    for (let seed = 1; seed <= 25; seed++) {
      for (const { request, allowed } of (await randomGame(c, seed)).calls) {
        const all = `${request.system}\n${request.input}`;
        checked++;
        for (const other of c.suspects.filter((s) => s.id !== request.suspectId)) {
          for (const text of privateTexts(c, other.id)) assert.ok(!inside(all, text), `${request.suspectId} got ${other.id}'s: ${text}`);
        }
        for (const item of [...c.clues, ...c.claims]) {
          if (!allowed.has(item.id)) assert.ok(!inside(all, item.text), `${request.suspectId} got ${item.id}`);
        }
        for (const t of [...c.timeline, ...c.solution.explain]) assert.ok(!inside(all, t.text), 'the solution');
      }
    }
    assert.ok(checked > 100, `only ${checked} calls`);
  });

  test(`${id}: no view holds anything private or not yet found`, async () => {
    const c = loadCase(id);
    for (let seed = 1; seed <= 10; seed++) {
      for (const view of (await randomGame(c, seed)).views) {
        const json = JSON.stringify(view);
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

test('no notice puts "the" before a clue named for its owner', () => {
  for (const id of ids) {
    const c = loadCase(id);
    const people = c.suspects.map((s) => s.name.split(' ')[0]!);
    for (const { name } of c.clues) {
      const label = clueLabel(name);
      assert.ok(label === name || label === `the ${name}`, label);
      assert.doesNotMatch(label, /^the \S+(['’]s|s['’])\s/, label);
      assert.ok(!people.some((who) => label.startsWith(`the ${who}`)), label);
    }
  }
});
