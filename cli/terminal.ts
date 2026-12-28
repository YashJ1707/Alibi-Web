// The terminal game loop. Prints only what is in PlayerView.
import { createInterface } from 'node:readline';
import type { Readable, Writable } from 'node:stream';
import type { GameSession } from '../agents/game.ts';
import { GameError } from '../engine/errors.ts';
import type { PlayerView } from '../engine/view.ts';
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

export async function runTerminal(
  session: GameSession, input: Readable, output: Writable, terminal = false,
): Promise<void> {
  const print = (text: string) => { output.write(`${text}\n`); };
  let talkingTo: string | null = null;
  let showing: string[] = [];
  let shownNotices = 0;
  let seen = new Set(session.view.notebook.clues.map((c) => c.id));

  const nameOf = (view: PlayerView, id: string) => view.suspects.find((s) => s.id === id)?.name ?? id;

  /** New notebook entries and notices since the last call. */
  function report(view: PlayerView) {
    for (const n of view.notices.slice(shownNotices)) print(`* ${n.text}`);
    shownNotices = view.notices.length;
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
      const marks = [c.brokenShown ? 'does not fit' : '', c.retired ? 'withdrawn' : ''].filter(Boolean).join(', ');
      print(`  [${c.id}] ${c.text}${marks ? ` (${marks})` : ''}`);
    }
    print(`Left: ${view.questionsLeft} questions, ${view.accusationsLeft} accusations.`);
  }

  function ending(view: PlayerView) {
    print(view.status === 'solved' ? '\nCASE SOLVED' : '\nTHE CASE GOES COLD');
    for (const t of view.ending?.timeline ?? []) print(`  ${t.time}  ${t.text}`);
    if (view.ending) reportLines(view.ending).forEach(print);
  }

  async function end() {
    if (session.view.activeSuspectId) report(await session.end());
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
        print(HELP);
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
        talkingTo = who.id;
        print(`${who.name} is waiting. Ask your question.`);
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
        await end();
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
  print(`${start.title}\n${start.brief.where} ${start.brief.when}\n\n${start.brief.text}\n`);
  print(`Suspects: ${start.suspects.map((s) => `${s.id} (${s.role}. ${s.intro})`).join('\n          ')}`);
  print(`Places: ${start.places.map((p) => p.id).join(', ')}`);
  print(`Motives: ${start.motives.map((m) => `${m.id} (${m.label})`).join(', ')}`);
  for (const c of start.notebook.clues) print(`+ [${c.id}] ${c.name}: ${c.text}`);
  print(`\n${HELP}`);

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
