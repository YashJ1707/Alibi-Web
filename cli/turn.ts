// One player action per run, for playing without a live terminal. The game is saved between runs
// under state/turns/. Prints only what is in PlayerView and the engine's refusals.
import { MAX_SHOWN } from '../engine/rules.ts';
import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ClaudeCliClient } from '../agents/claudeCli.ts';
import { FakeLlmClient } from '../agents/fake.ts';
import { GameSession } from '../agents/game.ts';
import type { LlmClient } from '../agents/llm.ts';
import type { Logger } from '../agents/log.ts';
import { GameError } from '../engine/errors.ts';
import { loadCase } from '../engine/loader.ts';
import { checkState } from '../engine/save.ts';
import type { PlayerView } from '../engine/view.ts';
import { afterwordLines, orderGiven, orderUsage, parseOrder, plantHint, replacement, revealLines, suspectRef, warningHint } from './orders.ts';
import { reportLines } from './report.ts';

const SAVE_DIR = fileURLToPath(new URL('../state/turns', import.meta.url));
const SAVE_NAME = /^[a-z0-9-]{1,40}$/;

const HELP = `node cli/turn.ts <command> [--save <name>] [--fake]
  new <caseId>                       start a game (replaces the one saved under this name)
  look                               where you are, what you can examine, who is here
  go <place>                         walk or jump to a place (free)
  examine <thing>                    look closely at something here (free)
  talk <suspect> <question> [--show <id,id>]   ask one question, showing up to ${MAX_SHOWN} things; talking to somebody else ends the last interrogation
  end                                stop questioning; the household then talk among themselves
  notebook                           what you have learned
  leads                              the questions worth chasing
  hint [leadId]                      a nudge on one lead
  accuse <suspect> <motive>          name the killer and motive
  help
Only in some cases:
  end [guard <suspect> | apart <a> <b> | listen <a> <b>]   end with one order
  talk <other> <question> --order "guard <suspect>"
                                     ends the open interview with that order. Time passes
                                     FIRST, then your question is put to <other>
  An order covers only what happens while you are away that once. Next time you leave
  somebody, give a new one, or nothing is ordered.
  plant <suspect> <other>            tell a suspect that the other has named them. Do it with no
                                     interview open, or during one with that same suspect. If you
                                     are with somebody else, "end" first`;

/** A refusal from this program itself; safe to print. */
class Refused extends Error {}

export interface TurnOptions {
  dir?: string;
  /** Where the case files are, when not in cases/. */
  casesDir?: string;
  /** Where the cast blocks are, when not in cast/. */
  castDir?: string;
  print?: (text: string) => void;
  client?: LlmClient;
  logger?: Logger;
}

interface Args { words: string[]; save: string; show: string[]; order: string[]; fake: boolean }

function parse(argv: string[]): Args {
  const out: Args = { words: [], save: 'default', show: [], order: [], fake: false };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]!;
    if (arg === '--fake') out.fake = true;
    else if (arg === '--save') out.save = argv[++i] ?? '';
    else if (arg === '--show') out.show = (argv[++i] ?? '').split(/[\s,]+/).filter(Boolean);
    else if (arg === '--order') out.order = (argv[++i] ?? '').split(/[\s,]+/).filter(Boolean);
    else if (arg.startsWith('--')) throw new Refused(`Unknown option ${arg}. Try help.`);
    else out.words.push(arg);
  }
  if (!SAVE_NAME.test(out.save)) throw new Refused('A save name may only use a-z, 0-9 and "-".');
  return out;
}

interface Game { session: GameSession; placeId: string; fake: boolean }

function start(caseId: string, fake: boolean, options: TurnOptions, saved?: unknown): GameSession {
  let caseFile;
  try {
    caseFile = loadCase(caseId, options.casesDir, options.castDir);
  } catch {
    // The reason may quote the case, which the player must not read.
    throw new Refused('That case could not be loaded. Check the case id.');
  }
  let state;
  try {
    state = saved === undefined ? undefined : checkState(caseFile, saved);
  } catch (err) {
    throw new Refused((err as Error).message);
  }
  return new GameSession({
    caseFile,
    client: options.client ?? (fake ? new FakeLlmClient() : new ClaudeCliClient()),
    ...(options.logger ? { logger: options.logger } : {}),
    ...(state ? { state, gameId: state.gameId } : {}),
  });
}

function load(path: string, args: Args, options: TurnOptions): Game {
  let raw: string;
  try {
    raw = readFileSync(path, 'utf8');
  } catch {
    throw new Refused('There is no saved game. Start one with: new <caseId>');
  }
  let data: { caseId?: unknown; placeId?: unknown; fake?: unknown; state?: unknown };
  try {
    data = JSON.parse(raw) as typeof data;
  } catch {
    throw new Refused('That saved game is damaged or belongs to another case.');
  }
  const { caseId, placeId, state } = data ?? {};
  if (typeof caseId !== 'string' || typeof placeId !== 'string' || state === undefined) {
    throw new Refused('That saved game is damaged or belongs to another case.');
  }
  // A game is scripted or real from start to finish: one started with --fake never calls a real
  // model by accident, and a real one cannot be turned into a scripted one.
  const fake = data.fake === true;
  if (args.fake && !fake) throw new Refused('This game was started with real suspects. For scripted ones: new <caseId> --fake');
  const session = start(caseId, fake, options, state);
  if (!session.view.places.some((p) => p.id === placeId)) throw new Refused('That saved game is damaged or belongs to another case.');
  return { session, placeId, fake };
}

function store(dir: string, path: string, game: Game): void {
  mkdirSync(dir, { recursive: true });
  const { session, placeId, fake } = game;
  const data = { caseId: session.caseFile.id, placeId, fake, state: session.snapshot() };
  writeFileSync(`${path}.tmp`, JSON.stringify(data));
  renameSync(`${path}.tmp`, path);
}

type Print = (text: string) => void;

const place = (view: PlayerView, id: string) => view.places.find((p) => p.id === id)!;
const nameOf = (view: PlayerView, id: string) => view.suspects.find((s) => s.id === id)?.name ?? id;
const HOW_TO_ORDER = 'To give an order as you finish: end <order>, or --order "<order>" on your talk to somebody else.';

function clue(print: Print, c: PlayerView['notebook']['clues'][number]) {
  print(`[${c.id}] ${c.name}: ${c.text}`);
  const x = c.exhibit;
  if (!x) return;
  if (x.title) print(`    ${x.title}`);
  for (const line of x.lines ?? []) print(`    | ${line}`);
  if (x.caption) print(`    (${x.caption})`);
}

function ending(print: Print, view: PlayerView) {
  if (!view.ending) return;
  print(view.status === 'solved' ? 'CASE SOLVED' : 'THE CASE GOES COLD');
  for (const t of view.ending.timeline) print(`  ${t.time}  ${t.text}`);
  for (const e of view.ending.explain.filter((x) => x.found)) print(`  [${e.id}] ${e.text}`);
  const missed = view.ending.explain.filter((x) => !x.found);
  if (missed.length) print('What you missed:');
  for (const e of missed) print(`  [${e.id}] ${e.name}. ${e.text}`);
  reportLines(view.ending).forEach(print);
  afterwordLines(view).forEach(print);
}

/** What the last action changed: notices, notebook entries and leads. */
function changes(print: Print, before: PlayerView, after: PlayerView) {
  const added = after.notices.slice(before.notices.length);
  for (const n of added) print(`* ${n.kind === 'warning' ? 'WARNING: ' : ''}${n.text}`);
  const hint = added.some((n) => n.kind === 'warning') ? warningHint(after) : null;
  if (hint) print(hint);
  if (!before.reveal) revealLines(after).forEach(print);
  const had = new Set([...before.notebook.clues, ...before.notebook.claims].map((x) => x.id));
  for (const c of after.notebook.clues) if (!had.has(c.id)) clue(print, c);
  for (const c of after.notebook.claims) if (!had.has(c.id)) print(`[${c.id}] ${c.text}`);
  for (const lead of after.leads) {
    const old = before.leads.find((x) => x.id === lead.id);
    if (lead.closed && !old) print(`A question answered as soon as it arose [${lead.id}]: ${lead.question}`);
    else if (lead.closed && !old?.closed) print(`Lead answered [${lead.id}]: ${lead.question}`);
    else if (!old) print(`New lead [${lead.id}]: ${lead.question}`);
  }
}

/** Who is being questioned, and what stops it. Walking away does not. */
function questioning(print: Print, view: PlayerView) {
  if (!view.activeSuspectId) return;
  const who = nameOf(view, view.activeSuspectId);
  print(`You are still questioning ${who}. Talking to somebody else ends it, and so does "end"; then the household can talk among themselves.`);
}

function look(print: Print, view: PlayerView, placeId: string) {
  const here = place(view, placeId);
  print(`${here.name} (${here.id}). ${here.text}`);
  print(`You can examine: ${here.props.map((x) => `${x.id} (${x.name}${x.examined ? ', seen' : ''})`).join('; ') || 'nothing'}`);
  print(`Exits: ${here.exits.join(', ')}`);
  const people = view.suspects.filter((s) => s.home === placeId);
  const person = (s: PlayerView['suspects'][number]) => `${s.id} (${s.name}${view.dead?.includes(s.id) ? ', dead' : ''})`;
  if (people.length) print(`Here: ${people.map(person).join(', ')}`);
  questioning(print, view);
}

function opening(print: Print, view: PlayerView) {
  if (view.warning) print(`Content warning: ${view.warning}`);
  print(`${view.title}. ${view.tagline}`);
  if (view.basedOn) print(view.basedOn);
  print(`${view.brief.where} ${view.brief.when}\n${view.brief.text}`);
  for (const panel of view.intro) print(`\n${panel.title}\n${panel.text}`);
  print(`\nSuspects: ${view.suspects.map((s) => `${s.id} (${s.name}, ${s.age}, ${s.role}. ${s.intro})`).join('\n          ')}`);
  print(`Places: ${view.places.map((p) => p.id).join(', ')}`);
  print(`Motives: ${view.motives.map((m) => `${m.id} (${m.label})`).join(', ')}`);
  print(`Questions: ${view.questionsLeft}. Accusations: ${view.accusationsLeft}.`);
  for (const c of view.notebook.clues) clue(print, c);
  for (const lead of view.leads) print(`Lead [${lead.id}]: ${lead.question}`);
  if (view.orders) {
    print(`As you end an interview you may give one order, good for that once only: ${orderUsage(view.orders)}`);
  }
  if (view.plants) print(`You may tell a suspect that another has named them: plant <suspect> <other> (${view.plants.left} times).`);
}

/** Runs one command. Returns false when the game has changed nothing worth saving. */
async function play(game: Game, command: string, rest: string[], { show, order }: Args, print: Print): Promise<boolean> {
  const { session } = game;
  const before = session.view;
  if (show.length && command !== 'talk') throw new Refused('--show goes with talk.');
  if (order.length && command !== 'talk') throw new Refused('--order goes with talk; to end without talking, put it after end.');
  switch (command) {
    case 'look':
      look(print, before, game.placeId);
      return false;
    case 'go': {
      const to = before.places.find((p) => p.id === rest[0]);
      if (!to) throw new Refused(`Go to one of: ${before.places.map((p) => p.id).join(', ')}`);
      game.placeId = to.id;
      look(print, before, to.id);
      return true;
    }
    case 'examine': {
      let id = rest[0] ?? '';
      const inSight = place(before, game.placeId).props;
      if (!inSight.some((x) => x.id === id)) {
        if (before.places.some((p) => p.props.some((x) => x.id === id))) throw new Refused('That is not here. Go there first.');
        const now = replacement(inSight, id);
        if (!now) {
          throw new Refused(`There is nothing like that to look at. Here you can examine: ${inSight.map((x) => x.id).join(', ') || 'nothing'}`);
        }
        print(`There is no "${id}" to look at now; you examine ${now}.`);
        id = now;
      }
      // Anything not on view here is refused by the engine, hidden or made up alike.
      const after = session.examine(id);
      print(place(after, game.placeId).props.find((x) => x.id === id)!.text!);
      changes(print, before, after);
      const old = new Set(place(before, game.placeId).props.map((x) => x.id));
      for (const x of place(after, game.placeId).props) if (!old.has(x.id)) print(`Now you can see: ${x.id} (${x.name})`);
      return true;
    }
    case 'talk': {
      const who = before.suspects.find((s) => s.id === suspectRef(before, rest[0]));
      if (!who) throw new Refused(`Talk to one of: ${before.suspects.map((s) => s.id).join(', ')}`);
      const given = parseOrder(before, order);
      if (given && (!before.activeSuspectId || before.activeSuspectId === who.id)) {
        throw new Refused(`An order is given as you finish with somebody, and ${before.activeSuspectId
          ? `you are still with ${who.name}` : 'no interview is open'}. Question somebody, then either "end ${order.join(' ')}" `
          + `or talk to somebody else with --order "${order.join(' ')}".`);
      }
      const after = await session.talk(who.id, rest.slice(1).join(' '), show, given);
      game.placeId = who.home;
      const left = before.activeSuspectId;
      if (left && left !== who.id) {
        print(`That ended your questioning of ${nameOf(before, left)}; the household have had their chance to talk among themselves.`);
        if (given) print(orderGiven(after, given));
        if (before.orders) {
          print(`Time passed BEFORE your question to ${who.name} was put${given ? '' : ', and you gave no order for it'}. `
            + 'Anything marked * below may have happened then.');
        }
      }
      if (after.dead?.includes(who.id)) {
        changes(print, before, after);
        print(`${who.name} is dead. No question was asked.`);
        return true;
      }
      const said = after.transcripts[who.id]!.at(-1)!;
      print(`${who.name}: ${said.line}`);
      for (const id of said.revealedIds) print(`Handed to you: ${after.notebook.clues.find((c) => c.id === id)!.name} [${id}]`);
      changes(print, before, after);
      // Only a confession can end the game on a question.
      if (after.ending) {
        print('CONFESSION');
        ending(print, after);
        return true;
      }
      print(`Questions left: ${after.questionsLeft}`);
      questioning(print, after);
      if (after.orders && left !== who.id) print(HOW_TO_ORDER);
      return true;
    }
    case 'plant': {
      const [to = '', about = ''] = rest.map((x) => suspectRef(before, x));
      const open = before.activeSuspectId;
      if (open && open !== to && before.plants?.pairs.some((p) => p.to === to && p.about === about)) {
        throw new Refused(`Nothing was said: you are still questioning ${nameOf(before, open)}, and you can tell ${nameOf(before, to)} `
          + `this only with no interview open. Type "end"${before.orders ? ' (or "end <order>")' : ''}, then "plant ${to} ${about}".`);
      }
      const after = session.plant(to, about);
      game.placeId = after.suspects.find((s) => s.id === to)!.home;
      print(`You tell ${nameOf(after, to)} that ${nameOf(after, about)} has named them.`);
      changes(print, before, after);
      const more = plantHint(after, to);
      if (more) print(more);
      if (after.orders && !before.activeSuspectId) print(HOW_TO_ORDER);
      return true;
    }
    case 'end': {
      const given = parseOrder(before, rest);
      if (given && !before.activeSuspectId) {
        throw new Refused('An order is given as you finish with somebody, and no interview is open. Question somebody first, '
          + `then "end ${rest.join(' ')}".`);
      }
      const after = await session.end(given);
      if (given) print(orderGiven(after, given));
      print(`You have finished questioning ${nameOf(before, before.activeSuspectId!)}. The household can now talk among themselves.`);
      changes(print, before, after);
      return true;
    }
    case 'notebook':
      print('Clues:');
      for (const c of before.notebook.clues) clue(print, c);
      print('Statements:');
      if (!before.notebook.claims.length) print('(none yet)');
      for (const c of before.notebook.claims) {
        const marks = [c.brokenShown ? 'does not fit' : '', c.retired ? 'withdrawn' : '', c.overheard ? 'overheard' : '']
          .filter(Boolean).join(', ');
        print(`[${c.id}] ${c.text}${marks ? ` (${marks})` : ''}`);
      }
      print(`Left: ${before.questionsLeft} questions, ${before.accusationsLeft} accusations.`);
      ending(print, before);
      return false;
    case 'leads':
      if (!before.leads.length) print('No leads yet.');
      for (const x of before.leads) print(`[${x.id}] ${x.question}${x.closed ? ' (answered)' : ''}`);
      return false;
    case 'hint': {
      const lead = rest[0] ? before.leads.find((x) => x.id === rest[0]) : before.leads.find((x) => !x.closed);
      if (!lead) throw new Refused(rest[0] ? 'There is no such lead.' : 'No open lead to hint at.');
      if (lead.closed) throw new Refused('You have already answered that one.');
      print(`${lead.question} ${lead.hint}`);
      return false;
    }
    case 'accuse': {
      const after = session.accuse(suspectRef(before, rest[0]), rest[1] ?? '');
      changes(print, before, after);
      ending(print, after);
      return true;
    }
    default:
      throw new Refused('Unknown command. Try help.');
  }
}

/** The whole of one run. Returns the exit code. */
export async function turn(argv: string[], options: TurnOptions = {}): Promise<number> {
  const print = options.print ?? ((text: string) => console.log(text));
  const dir = options.dir ?? SAVE_DIR;
  try {
    const args = parse(argv);
    const [command = 'help', ...rest] = args.words;
    if (command === 'help') {
      print(HELP);
      return 0;
    }
    const path = join(dir, `${args.save}.json`);
    if (command === 'new') {
      if (!rest[0]) throw new Refused('Usage: new <caseId>');
      const session = start(rest[0], args.fake, options);
      const game = { session, placeId: session.view.startPlaceId, fake: args.fake };
      store(dir, path, game);
      opening(print, session.view);
      print('');
      look(print, session.view, game.placeId);
      return 0;
    }
    const game = load(path, args, options);
    if (await play(game, command, rest, args, print)) store(dir, path, game);
    return 0;
  } catch (err) {
    if (!(err instanceof Refused) && !(err instanceof GameError)) throw err;
    print(err.message);
    return 1;
  }
}

if (import.meta.main) process.exitCode = await turn(process.argv.slice(2));
