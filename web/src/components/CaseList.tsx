import type { CaseSummary } from '../api.ts';
import { Cover } from './Cover.tsx';

export function CaseList({ cases, error, onChoose }: { cases: CaseSummary[]; error: string | null; onChoose: (caseId: string) => void }) {
  return (
    <main className="cases">
      <p className="eyebrow">Alibi</p>
      <h1 tabIndex={-1} data-home>Choose a case</h1>
      {error && <p className="error" role="alert">{error}</p>}
      {cases.length === 0 && <p>There are no cases to play.</p>}
      <ul>
        {cases.map((c) => (
          <li key={c.id}>
            <button type="button" className="case" onClick={() => onChoose(c.id)} aria-labelledby={`case-${c.id}`} aria-describedby={`about-${c.id}`}>
              <Cover caseId={c.id} />
              <strong id={`case-${c.id}`}>{c.title}</strong>
              <span id={`about-${c.id}`}>
                <span>{c.tagline}</span>
                {c.basedOn && <small>{c.basedOn}</small>}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </main>
  );
}
