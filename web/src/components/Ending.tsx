import type { PlayerView } from '../../../engine/view.ts';
import { Board } from './Board.tsx';
import type { Board as BoardState } from '../board/board.ts';
import { Cover } from './Cover.tsx';
import { Thumb } from './Evidence.tsx';
import { itemName } from './names.ts';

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

interface Props {
  view: PlayerView;
  /** The player's board, while it is open. */
  board: BoardState | null;
  onBoard: (open: boolean) => void;
  onArrange: (board: BoardState) => void;
  onNew: () => void;
}

export function Ending({ view, board, onBoard, onArrange, onNew }: Props) {
  const solved = view.status === 'solved';
  const proofs = view.ending?.explain ?? [];
  return (
    <>
    <main className="start ending" style={board ? { visibility: 'hidden' } : undefined}>
      <div className="start-art"><Cover caseId={view.caseId} /></div>
      <div className="start-card">
        <p className="eyebrow">{view.title}</p>
        <h1 tabIndex={-1} data-home>{solved ? 'Case solved' : 'The case goes cold'}</h1>
        <div aria-live="polite">
          <p>{solved ? 'The accusation holds.' : 'You have no accusations left.'}</p>
        </div>
        <Proofs title="What pointed there" view={view} proofs={proofs.filter((e) => e.found)} />
        <Proofs title="What you missed" view={view} proofs={proofs.filter((e) => !e.found)} />
        <h2>What happened that night</h2>
        <ol className="timeline">
          {view.ending?.timeline.map((t) => <li key={t.time + t.text}><time>{t.time}</time><span>{t.text}</span></li>)}
        </ol>
        {view.basedOn && <p className="based">{view.basedOn}</p>}
        <div className="row">
          <button type="button" data-board onClick={() => onBoard(true)}>Look at your board</button>
          <button type="button" className="primary" onClick={onNew}>New game</button>
        </div>
      </div>
    </main>
    {board && <Board view={view} board={board} onChange={onArrange} onClose={() => onBoard(false)} />}
    </>
  );
}
