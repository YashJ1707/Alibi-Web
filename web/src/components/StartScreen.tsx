import type { PlayerView } from '../../../engine/view.ts';
import { Wada } from '../art/Wada.tsx';

export function StartScreen({ view, onOpen }: { view: PlayerView; onOpen: () => void }) {
  return (
    <main className="start">
      <div className="start-art"><Wada /></div>
      <div className="start-card">
        <p className="eyebrow">{view.brief.when}</p>
        <h1 tabIndex={-1} data-home>{view.title}</h1>
        <p className="where">{view.brief.where}</p>
        <p>{view.brief.text}</p>
        <button type="button" className="primary" onClick={onOpen}>Open the case</button>
      </div>
    </main>
  );
}
