import type { How, PlayerView, Report } from '../../../engine/view.ts';
import { Board } from './Board.tsx';
import type { Board as BoardState } from '../board/board.ts';
import { Cover } from './Cover.tsx';
import { Thumb } from './Evidence.tsx';
import { itemName, shortName } from './names.ts';
import './events.css';

type Proof = NonNullable<PlayerView['ending']>['explain'][number];

function Proofs({ title, view, proofs }: { title: string; view: PlayerView; proofs: Proof[] }) {
  if (!proofs.length) return null;
  return (
    <>
      <h2>{title}</h2>
      <ol className="proofs">
        {proofs.map((e) => {
          const clue = view.notebook.clues.find((c) => c.id === e.id);
          return (
            <li key={e.id}>
              {clue && <Thumb clue={clue} />}
              <div>
                <h3>{e.found ? itemName(view, e.id) : e.name}</h3>
                <p>{e.text}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </>
  );
}

const count = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** What the ending says under its headline. */
function verdict(how: How | null, solved: boolean, who: string): string {
  if (how === 'confession') return `${who} confessed.`;
  if (how === 'accusation') return `${who} was charged. The accusation holds.`;
  return solved ? 'The accusation holds.' : 'You have no accusations left.';
}

/** How the detective did. */
function Grade({ report }: { report: Report }) {
  return (
    <section className="report" aria-label="Detective's report">
      <div>
        <h2>Detective's report</h2>
        <ul>
          <li>{report.questionsLeft} of {count(report.questionsTotal, 'question')} left</li>
          <li>{report.wrongAccusations === 0 ? 'No wrong accusations' : count(report.wrongAccusations, 'wrong accusation')}</li>
          <li>{report.keyFound} of {count(report.keyTotal, 'piece')} of key evidence found</li>
        </ul>
      </div>
      {report.rank && <p className="rank"><small>Rank</small> {report.rank}</p>}
    </section>
  );
}

interface Props {
  view: PlayerView;
  /** The player's board, while it is open. */
  board: BoardState | null;
  onBoard: (open: boolean) => void;
  onArrange: (board: BoardState) => void;
  onMenu: () => void;
  /** The closing scene again, from its start. */
  onWatch: () => void;
}

export function Ending({ view, board, onBoard, onArrange, onMenu, onWatch }: Props) {
  const solved = view.status === 'solved';
  const arrested = view.suspects.find((s) => s.id === view.ending?.arrested);
  const proofs = view.ending?.explain ?? [];
  return (
    <>
    <main className="start ending" style={board ? { visibility: 'hidden' } : undefined}>
      <div className="start-art"><Cover caseId={view.caseId} /></div>
      <div className="start-card">
        <p className="eyebrow">{view.title}</p>
        <h1 tabIndex={-1} data-home>{solved ? 'Case solved' : 'The case goes cold'}</h1>
        <div aria-live="polite">
          <p>{verdict(view.ending?.how ?? null, solved, arrested ? shortName(arrested) : 'The culprit')}</p>
        </div>
        {view.ending && <Grade report={view.ending.report} />}
        <Proofs title="What pointed there" view={view} proofs={proofs.filter((e) => e.found)} />
        <Proofs title="What you missed" view={view} proofs={proofs.filter((e) => !e.found)} />
        <h2>What happened that night</h2>
        <ol className="timeline">
          {view.ending?.timeline.map((t) => <li key={t.time + t.text}><time>{t.time}</time><span>{t.text}</span></li>)}
        </ol>
        {view.ending?.afterword && view.ending.afterword.length > 0 && (
          <section className="afterword">
            <h2>The road not taken</h2>
            {view.ending.afterword.map((text) => <p key={text}>{text}</p>)}
          </section>
        )}
        {view.basedOn && <p className="based">{view.basedOn}</p>}
        <div className="row">
          <button type="button" data-board onClick={() => onBoard(true)}>Look at your board</button>
          <button type="button" onClick={onWatch}>Watch again</button>
          <button type="button" className="primary" onClick={onMenu}>Main menu</button>
        </div>
      </div>
    </main>
    {board && <Board view={view} board={board} onChange={onArrange} onClose={() => onBoard(false)} />}
    </>
  );
}
