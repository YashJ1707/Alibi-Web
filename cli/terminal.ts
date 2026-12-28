// The terminal game loop. Prints only what is in PlayerView.
import { createInterface } from 'node:readline';
import type { Readable, Writable } from 'node:stream';
import type { GameSession } from '../agents/game.ts';
import { GameError } from '../engine/errors.ts';
import type { PlayerView } from '../engine/view.ts';
import { afterwordLines, orderGiven, orderUsage, parseOrder, plantHint, replacement, revealLines, suspectRef, warningHint } from './orders.ts';
import { reportLines } from './report.ts';

const HELP = `Commands:
  go <place>                  see what is there (free)
  look <thing>                look at something closely (free)
  talk <suspect>              start questioning; then type your questions (1 each)
  show <ids>                  show notebook items with your next question
  done                        end the interrogation
  notebook                    what you have learned
  accuse <suspect> <motive>   name the killer and motive
  help, quit`;

/** Only for a case that has these. */
const extraHelp = (view: PlayerView) => [
  ...(view.orders ? [
    `  done [order]                end it and give one order: ${orderUsage(view.orders)}`,
    '                              It covers that once only. "talk" to somebody else ends the',
    '                              interview with NO order, and time passes at once',
  ] : []),
  ...(view.plants ? ['  plant <suspect>             tell the one you are questioning that this person has named them'] : []),
];

export async function runTerminal(
  session: GameSession, input: Readable, output: Writable, terminal = false,
): Promise<void> {
  const print = (text: string) => { output.write(`${text}\n`); };
  let talkingTo: string | null = null;
  let showing: string[] = [];
  let shownNotices = 0;
  let seen = new Set(session.view.notebook.clues.map((c) => c.id));
  let revealed = false;
  let placeId = session.view.startPlaceId;

  const nameOf = (view: PlayerView, id: string) => view.suspects.find((s) => s.id === id)?.name ?? id;

  /** New notebook entries and notices since the last call. */
  function report(view: PlayerView) {
    const added = view.notices.slice(shownNotices);
    for (const n of added) print(`* ${n.kind === 'warning' ? 'WARNING: ' : ''}${n.text}`);
    const hint = added.some((n) => n.kind === 'warning') ? warningHint(view) : null;
    if (hint) print(hint);
    shownNotices = view.notices.length;
    if (!revealed && view.reveal) {
      revealed = true;
      print('');
      revealLines(view).forEach(print);
    }
    for (const c of view.notebook.clues) if (!seen.has(c.id)) print(`+ [${c.id}] ${c.name}: ${c.text}`);
    for (const c of view.notebook.claims) if (!seen.has(c.id)) print(`+ [${c.id}] ${c.text}`);
    seen = new Set([...view.notebook.clues, ...view.notebook.claims].map((x) => x.id));
  }

  function notebook(view: PlayerView) {
    print('Clues:');
    for (const c of view.notebook.clues) print(`  [${c.id}] ${c.name}: ${c.text}`);
    print('Statements:');
    if (!view.notebook.claims.length) print('  (none yet)');
    for (const c of view.notebook.claims) {
      const marks = [c.brokenShown ? 'does not fit' : '', c.retired ? 'withdrawn' : '', c.overheard ? 'overheard' : '']
        .filter(Boolean).join(', ');
      print(`  [${c.id}] ${c.text}${marks ? ` (${marks})` : ''}`);
    }
    print(`Left: ${view.questionsLeft} questions, ${view.accusationsLeft} accusations.`);
  }

  function ending(view: PlayerView) {
    print(view.status === 'solved' ? '\nCASE SOLVED' : '\nTHE CASE GOES COLD');
    for (const t of view.ending?.timeline ?? []) print(`  ${t.time}  ${t.text}`);
    if (view.ending) reportLines(view.ending).forEach(print);
    afterwordLines(view).forEach(print);
  }

  async function end(words: string[] = []) {
    const order = parseOrder(session.view, words);
    if (session.view.activeSuspectId) {
      const after = await session.end(order);
      if (order) print(orderGiven(after, order));
      report(after);
    } else if (order) {
      throw new GameError('You asked nothing, so there is no order to give. Ask a question first, then done <order>.');
    }
    talkingTo = null;
    showing = [];
  }

  /** Returns false to stop. */
  async function handle(line: string): Promise<boolean> {
    const [command = '', ...rest] = line.split(/\s+/);
    const view = session.view;
    switch (command.toLowerCase()) {
      case '':
        return true;
      case 'quit':
        return false;
      case 'help':
        print([HELP, ...extraHelp(view)].join('\n'));
        return true;
      case 'notebook':
        notebook(view);
        return true;
      case 'go': {
        const place = view.places.find((p) => p.id === rest[0]?.toLowerCase());
        if (!place) throw new GameError(`Go to one of: ${view.places.map((p) => p.id).join(', ')}`);
        placeId = place.id;
        print(place.text);
        print(`You can look at: ${place.props.map((x) => `${x.id}${x.examined ? ' (seen)' : ''}`).join(', ')}`);
        return true;
      }
      case 'look': {
        let id = rest[0]?.toLowerCase() ?? '';
        const inSight = view.places.flatMap((p) => p.props);
        if (!inSight.some((x) => x.id === id)) {
          const now = replacement(inSight, id);
          if (!now) {
            const here = view.places.find((p) => p.id === placeId)!.props.map((x) => x.id).join(', ');
            throw new GameError(`There is nothing like that to look at. Where you are you can look at: ${here || 'nothing'}`);
          }
          print(`There is no "${id}" to look at now; you look at ${now}.`);
          id = now;
        }
        const after = session.examine(id);
        print(after.places.flatMap((p) => p.props).find((x) => x.id === id)!.text!);
        report(after);
        return true;
      }
      case 'talk': {
        const who = view.suspects.find((s) => s.id === suspectRef(view, rest.join(' ')));
        if (!who) throw new GameError(`Talk to one of: ${view.suspects.map((s) => s.id).join(', ')}`);
        const isDead = () => !!session.view.dead?.includes(who.id);
        // Refused before it ends the interview in progress, and again in case that round killed them.
        if (isDead()) throw new GameError(`${who.name} is dead.`);
        const left = talkingTo !== who.id ? session.view.activeSuspectId : null;
        const opening = talkingTo !== who.id;
        if (opening) await end();
        if (left && view.orders) {
          print(`You left ${nameOf(view, left)} with no order, and time has passed. To give one, finish with done <order>.`);
        }
        if (isDead()) throw new GameError(`${who.name} is dead.`);
        talkingTo = who.id;
        print(`${who.name} is waiting. Ask your question.`);
        const hint = plantHint(session.view, who.id);
        if (hint) print(hint);
        if (opening && view.orders) print(`When you finish: done, or done ${orderUsage(view.orders)}`);
        return true;
      }
      case 'plant': {
        if (!talkingTo) throw new GameError('You are not interrogating anyone.');
        const about = suspectRef(view, rest.join(' '));
        const after = session.plant(talkingTo, about);
        print(`You tell ${nameOf(view, talkingTo)} that ${nameOf(view, about)} has named them.`);
        report(after);
        return true;
      }
      case 'show': {
        const ids = rest.join(' ').split(/[\s,]+/).filter(Boolean);
        const known = [...view.notebook.clues, ...view.notebook.claims].map((x) => x.id);
        const bad = ids.filter((id) => !known.includes(id));
        if (!ids.length || bad.length) throw new GameError(`Not in your notebook: ${bad.join(', ') || '(nothing given)'}`);
        showing = [...new Set(ids)];
        print(`You will show ${showing.join(', ')} with your next question.`);
        return true;
      }
      case 'done':
        if (!talkingTo) throw new GameError('You are not interrogating anyone.');
        await end(rest.map((x) => x.toLowerCase()));
        print('Interrogation over.');
        return true;
      case 'accuse': {
        const after = session.accuse(suspectRef(view, rest[0]), rest[1] ?? '');
        report(after);
        if (after.status === 'playing') return true;
        ending(after);
        return false;
      }
      default: {
        if (!talkingTo) throw new GameError('Unknown command. Type help.');
        const shown = showing;
        showing = [];
        const after = await session.talk(talkingTo, line, shown);
        const last = after.transcripts[talkingTo]!.at(-1)!;
        print(`${nameOf(after, talkingTo)}: ${last.line}`);
        report(after);
        if (after.status === 'playing') return true;
        print('\nCONFESSION');
        ending(after);
        return false;
      }
    }
  }

  const start = session.view;
  if (start.warning) print(`Content warning: ${start.warning}\n`);
  print(`${start.title}\n${start.brief.where} ${start.brief.when}\n\n${start.brief.text}\n`);
  print(`Suspects: ${start.suspects.map((s) => `${s.id} (${s.role}. ${s.intro})`).join('\n          ')}`);
  print(`Places: ${start.places.map((p) => p.id).join(', ')}`);
  print(`Motives: ${start.motives.map((m) => `${m.id} (${m.label})`).join(', ')}`);
  for (const c of start.notebook.clues) print(`+ [${c.id}] ${c.name}: ${c.text}`);
  print(['', HELP, ...extraHelp(start)].join('\n'));

  const lines = createInterface({ input, output, terminal });
  // Piped input can end while a suspect is still answering; queued lines still run.
  let closed = false;
  lines.on('close', () => { closed = true; });
  const prompt = () => {
    if (closed) return;
    lines.setPrompt(talkingTo ? `${talkingTo}> ` : '> ');
    lines.prompt();
  };
  prompt();
  // Lines are handled one at a time, in order, also when stdin is piped.
  for await (const line of lines) {
    try {
      if (!(await handle(line.trim()))) break;
    } catch (err) {
      if (!(err instanceof GameError)) throw err;
      print(err.message);
    }
    prompt();
  }
  lines.close();
}
