import type { PlayerView } from '../../../engine/view.ts';
import { Wada } from '../art/Wada.tsx';

export function Ending({ view, onNew }: { view: PlayerView; onNew: () => void }) {
  const solved = view.status === 'solved';
  return (
    <main className="start ending">
      <div className="start-art"><Wada /></div>
      <div className="start-card">
        <p className="eyebrow">{view.title}</p>
        <h1 tabIndex={-1} data-home>{solved ? 'Case solved' : 'The case goes cold'}</h1>
        <div aria-live="polite">
          <p>{solved ? 'The accusation holds.' : 'You have no accusations left.'}</p>
        </div>
        <h2>What happened that night</h2>
        <ol className="timeline">
          {view.ending?.timeline.map((t) => <li key={t.time + t.text}><time>{t.time}</time><span>{t.text}</span></li>)}
        </ol>
        <button type="button" className="primary" onClick={onNew}>New game</button>
      </div>
    </main>
  );
}
