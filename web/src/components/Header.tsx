import type { PlayerView } from '../../../engine/view.ts';

export function Header({ view, busy, onAccuse }: { view: PlayerView; busy: boolean; onAccuse: () => void }) {
  return (
    <header className="bar">
      <h1>{view.title}</h1>
      <dl className="counts">
        <div><dt>Questions left</dt><dd>{view.questionsLeft}</dd></div>
        <div><dt>Accusations left</dt><dd>{view.accusationsLeft}</dd></div>
      </dl>
      <a className="to-notebook" href="#notebook">Notebook</a>
      <button type="button" className="accuse-button" disabled={busy || view.accusationsLeft === 0} onClick={onAccuse}>Accuse</button>
    </header>
  );
}
