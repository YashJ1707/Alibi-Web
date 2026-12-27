// What the player still has to find out, with a hint for whoever asks.
import { useEffect, useState } from 'react';
import type { PlayerView } from '../../../engine/view.ts';
import type { News } from '../state.ts';

type Lead = PlayerView['leads'][number];

const Tick = () => <svg className="tick" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 11 L8 16 L17 4" /></svg>;

export function LeadItem({ lead }: { lead: Lead }) {
  const [hinted, setHinted] = useState(false);
  if (lead.closed) return <li className="closed"><Tick /><span><span className="sr-only">Answered: </span>{lead.question}</span></li>;
  return (
    <li>
      <span>{lead.question}</span>
      <button type="button" className="show" aria-expanded={hinted} aria-label={`${hinted ? 'Hide the hint' : 'Give me a hint'}: ${lead.question}`}
        onClick={() => setHinted(!hinted)}>{hinted ? 'Hide the hint' : 'Give me a hint'}</button>
      {hinted && <p className="lead-hint" role="status">{lead.hint}</p>}
    </li>
  );
}

export function Leads({ leads, onClose }: { leads: Lead[]; onClose: () => void }) {
  const open = leads.filter((l) => !l.closed);
  const closed = leads.filter((l) => l.closed);
  return (
    <aside className="notebook leads" aria-label="What I still need to know">
      <button type="button" className="close" data-autofocus onClick={onClose}>Close</button>
      <h2>What I still need to know</h2>
      {open.length === 0 && <p className="empty">Nothing is open just now. Look over what you have.</p>}
      <ul>{open.map((l) => <LeadItem key={l.id} lead={l} />)}</ul>
      {closed.length > 0 && (
        <>
          <h3>Answered</h3>
          <ul>{closed.map((l) => <LeadItem key={l.id} lead={l} />)}</ul>
        </>
      )}
    </aside>
  );
}

export const NEWS_MS = 7000;

/** A small slip saying that a question came up or was answered. It goes away by itself. */
export function LeadNews({ news, onRead }: { news: News[]; onRead: () => void }) {
  useEffect(() => {
    if (!news.length) return;
    const timer = setTimeout(onRead, NEWS_MS);
    return () => clearTimeout(timer);
  }, [news, onRead]);
  return (
    <div className="lead-news" role="status">
      {news.map((n) => (
        <p key={`${n.id}${n.closed}`} className={n.closed ? 'closed' : undefined}>
          {n.closed && <Tick />}<span><b>{n.closed ? 'Answered' : 'To find out'}</b> {n.question}</span>
        </p>
      ))}
    </div>
  );
}
