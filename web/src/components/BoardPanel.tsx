// Beside the board: what waits to be pinned and every string in words, or the one card or string picked out.
import { useState } from 'react';
import type { PlayerView } from '../../../engine/view.ts';
import { cardOf, linkKey, linksOf, MAX_LABEL, MAX_NOTE, ownId } from '../board/board.ts';
import type { Board, Link } from '../board/board.ts';
import { kindWord, lineOf } from '../board/items.ts';
import type { Item } from '../board/items.ts';
import { Thumb } from './Evidence.tsx';
import { shortName } from './names.ts';
import { isDead } from '../moments.ts';

/** Putting a card in front of a suspect, with the next question to them. */
export interface ShowTo {
  attached: Record<string, string[]>;
  disabled: boolean;
  toggle: (suspectId: string, id: string) => void;
  canVisit: (suspectId: string) => boolean;
  visit: (suspectId: string) => void;
}

interface Props {
  view: PlayerView;
  board: Board;
  items: Map<string, Item>;
  waiting: Item[];
  picked: string | null;
  joining: string | null;
  show?: ShowTo;
  onPick: (id: string | null) => void;
  onPin: (id: string) => void;
  onPinAll: () => void;
  onJoin: (a: string, b: string) => void;
  onJoining: (id: string | null) => void;
  onLabel: (key: string, text: string) => void;
  onCut: (key: string) => void;
  onNote: (id: string, text: string) => void;
  onTakeDown: (id: string) => void;
}

function StringItem({ link, items, focus, onLabel, onCut }: { link: Link; items: Map<string, Item>; focus?: boolean } & Pick<Props, 'onLabel' | 'onCut'>) {
  const key = linkKey(link.a, link.b);
  const words = `${lineOf(items.get(link.a)!)} to ${lineOf(items.get(link.b)!)}`;
  return (
    <li className="string-item">
      <p>{lineOf(items.get(link.a)!)} <b>to</b> {lineOf(items.get(link.b)!)}</p>
      <div>
        <input type="text" data-focus={focus || undefined} maxLength={MAX_LABEL} value={link.label} placeholder="Label, such as: same shawl?" aria-label={`Label for the string from ${words}`}
          onChange={(e) => onLabel(key, e.target.value)} />
        <button type="button" aria-label={`Cut the string from ${words}`} onClick={() => onCut(key)}>Cut</button>
      </div>
    </li>
  );
}

function ShowList({ view, id, show }: { view: PlayerView; id: string; show: ShowTo }) {
  const chosen = (suspectId: string) => show.attached[suspectId] ?? [];
  const with_ = view.suspects.filter((s) => !isDead(view, s.id) && chosen(s.id).includes(id));
  const full = view.suspects.filter((s) => !isDead(view, s.id) && !chosen(s.id).includes(id) && chosen(s.id).length >= view.maxShown);
  return (
    <section>
      <h4>Show this to...</h4>
      <div className="chips">
        {view.suspects.map((s) => (
          <button key={s.id} type="button" aria-pressed={with_.includes(s)} disabled={show.disabled || full.includes(s) || isDead(view, s.id)} onClick={() => show.toggle(s.id, id)}>
            {isDead(view, s.id) ? <><span className="struck">{shortName(s)}</span><span className="sr-only"> (dead)</span></> : shortName(s)}
          </button>
        ))}
      </div>
      <div role="status">
        {with_.map((s) => <p key={s.id} className="hint">Goes with your next question to {shortName(s)} ({chosen(s.id).length} of {view.maxShown}).</p>)}
        {full.map((s) => <p key={s.id} className="hint">{shortName(s)} already has {view.maxShown} things to look at, the most for one question.</p>)}
      </div>
      {with_.filter((s) => show.canVisit(s.id)).map((s) => <button key={s.id} type="button" className="go" onClick={() => show.visit(s.id)}>Go to {shortName(s)}</button>)}
    </section>
  );
}

export function BoardPanel(props: Props) {
  const { view, board, items, waiting, picked, joining, show, onPick, onPin, onPinAll, onJoin, onJoining, onNote, onTakeDown } = props;
  const [other, setOther] = useState('');
  const link = board.links.find((l) => linkKey(l.a, l.b) === picked);
  const item = picked && cardOf(board, picked) ? items.get(picked) : undefined;
  const back = <button type="button" className="back" onClick={() => onPick(null)}>Back</button>;
  if (link) {
    return (
      <aside className="board-panel" aria-label="A string">
        {back}
        <h3>Red string</h3>
        <ul><StringItem link={link} items={items} focus onLabel={props.onLabel} onCut={props.onCut} /></ul>
      </aside>
    );
  }
  if (item) {
    const links = linksOf(board, item.id);
    const joined = new Set(links.flatMap((l) => [l.a, l.b]));
    const others = board.cards.filter((c) => c.id !== item.id && !joined.has(c.id) && items.has(c.id));
    const { claim, clue } = item;
    return (
      <aside className="board-panel" aria-label={kindWord(item)}>
        {back}
        <p className="tag">{kindWord(item)}</p>
        {item.kind === 'note' ? (
          <textarea aria-label="What the note says" data-focus={!item.text || undefined} rows={4} maxLength={MAX_NOTE} value={item.text} placeholder="Write a thought" onChange={(e) => onNote(item.id, e.target.value)} />
        ) : (
          <>
            <h3>{claim ? `${item.title} said` : item.title}</h3>
            {clue && <Thumb clue={clue} />}
            {item.dead && <p className="hint"><b>Dead.</b></p>}
            <p className={claim?.retired ? 'retired' : undefined}>{item.text}</p>
            {claim?.overheard && <p className="hint"><b>Overheard</b>, not told to you.</p>}
            {claim?.brokenShown && <p className="hint"><b>Does not fit</b> with something you have shown.</p>}
            {claim?.retired && <p className="hint">Story since changed.</p>}
          </>
        )}
        {show && (claim || clue) && <ShowList view={view} id={ownId(item.id)} show={show} />}
        <section>
          <h4>Strings</h4>
          {links.length > 0 && <ul>{links.map((l) => <StringItem key={linkKey(l.a, l.b)} link={l} items={items} onLabel={props.onLabel} onCut={props.onCut} />)}</ul>}
          {others.length > 0 && (
            <>
              <button type="button" aria-pressed={joining === item.id} onClick={() => onJoining(joining === item.id ? null : item.id)}>{joining === item.id ? 'Never mind' : 'Join by pressing a card'}</button>
              <form className="join-to" onSubmit={(e) => { e.preventDefault(); if (other) onJoin(item.id, other); }}>
                <select aria-label="Join to" value={other} onChange={(e) => setOther(e.target.value)}>
                  <option value="">or join to...</option>
                  {others.map((c) => <option key={c.id} value={c.id}>{lineOf(items.get(c.id)!)}</option>)}
                </select>
                <button type="submit" disabled={!other}>Join</button>
              </form>
            </>
          )}
        </section>
        <button type="button" className="down" onClick={() => onTakeDown(item.id)}>{item.kind === 'note' ? 'Throw the note away' : 'Take it down'}</button>
      </aside>
    );
  }
  return (
    <aside className="board-panel" aria-label="To pin, and strings">
      <h3>To pin up</h3>
      {waiting.length === 0 ? <p className="hint">Everything you have is on the board.</p> : (
        <>
          <button type="button" onClick={onPinAll}>Pin all of it</button>
          <ul className="tray">
            {waiting.map((x) => (
              <li key={x.id}>
                <button type="button" onClick={() => onPin(x.id)} aria-label={`Pin up: ${kindWord(x)}, ${lineOf(x)}`}>
                  <small>{kindWord(x)}</small><span>{x.claim ? `${x.title}: ${x.text}` : x.title}</span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
      <h3>Strings</h3>
      {board.links.length === 0 ? <p className="hint">None yet. Press a card to join it to another.</p>
        : <ul>{board.links.map((l) => <StringItem key={linkKey(l.a, l.b)} link={l} items={items} onLabel={props.onLabel} onCut={props.onCut} />)}</ul>}
    </aside>
  );
}
