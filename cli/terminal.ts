// The terminal game loop. Prints only what is in PlayerView.
import { createInterface } from 'node:readline';
import type { Readable, Writable } from 'node:stream';
import type { GameSession } from '../agents/game.ts';
import { GameError } from '../engine/errors.ts';
import type { PlayerView } from '../engine/view.ts';
import { afterwordLines, orderUsage, parseOrder, plantHint, revealLines } from './orders.ts';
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
  ...(view.orders ? [`  done [order]                end it and give one order: ${orderUsage(view.orders)}`] : []),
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

  const nameOf = (view: PlayerView, id: string) => view.suspects.find((s) => s.id === id)?.name ?? id;

  /** New notebook entries and notices since the last call. */
  function report(view: PlayerView) {
    for (const n of view.notices.slice(shownNotices)) print(`* ${n.kind === 'warning' ? 'WARNING: ' : ''}${n.text}`);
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
    const order = parseOrder(words);
    if (session.view.activeSuspectId) report(await session.end(order));
    else if (order) throw new GameError('You asked nothing, so there is no order to give.');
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
        print(place.text);
        print(`You can look at: ${place.props.map((x) => `${x.id}${x.examined ? ' (seen)' : ''}`).join(', ')}`);
        return true;
      }
      case 'look': {
        const after = session.examine(rest[0]?.toLowerCase() ?? '');
        print(after.places.flatMap((p) => p.props).find((x) => x.id === rest[0]?.toLowerCase())!.text!);
        report(after);
        return true;
      }
      case 'talk': {
        const who = view.suspects.find((s) => s.id === rest[0]?.toLowerCase());
        if (!who) throw new GameError(`Talk to one of: ${view.suspects.map((s) => s.id).join(', ')}`);
        if (talkingTo !== who.id) await end();
        if (session.view.dead?.includes(who.id)) throw new GameError(`${who.name} is dead.`);
        talkingTo = who.id;
        print(`${who.name} is waiting. Ask your question.`);
        const hint = plantHint(session.view, who.id);
        if (hint) print(hint);
        if (view.orders) print(`When you finish: done, or done ${orderUsage(view.orders)}`);
        return true;
      }
      case 'plant': {
        if (!talkingTo) throw new GameError('You are not interrogating anyone.');
        report(session.plant(talkingTo, rest[0]?.toLowerCase() ?? ''));
        print(`You tell ${nameOf(view, talkingTo)} that ${nameOf(view, rest[0]!.toLowerCase())} has named them.`);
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
        const after = session.accuse(rest[0] ?? '', rest[1] ?? '');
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
