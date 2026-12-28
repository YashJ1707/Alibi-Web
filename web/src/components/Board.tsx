// The evidence board: a cork wall the player arranges. While something is dragged the page is changed
// directly, and only where it ends up is told to the rest of the game.
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent as ReactPointerEvent } from 'react';
import type { PlayerView } from '../../../engine/view.ts';
import {
  addNote, cardOf, cut, fitView, freeSpot, holdView, join, kindOf, label, linkKey, linksOf, nudge, onWall, pinOf, place,
  reveal, stringPath, takeDown, tidy, undone, WALL, writeNote, zoomAt,
} from '../board/board.ts';
import type { Board as BoardState, Pinned, Point, Size, View } from '../board/board.ts';
import { itemsOf, lineOf, noteItem } from '../board/items.ts';
import type { Item } from '../board/items.ts';
import { BoardCard, Pin, cardMove, cardName } from './BoardCard.tsx';
import { BoardPanel } from './BoardPanel.tsx';
import type { ShowTo } from './BoardPanel.tsx';
import { focusIfLost, useModal } from './focus.ts';
import './board.css';

interface Props {
  view: PlayerView;
  board: BoardState;
  onChange: (board: BoardState) => void;
  onClose: () => void;
  /** Absent once the game is over. */
  show?: ShowTo;
  /** The way to the main menu, since the board hides the header. Absent once the game is over. */
  exit?: { disabled: boolean; ask: () => void };
}

const NARROW = 760;
const STEP = 20;
const ARROWS: Record<string, [number, number, string]> = {
  ArrowLeft: [-1, 0, 'left'], ArrowRight: [1, 0, 'right'], ArrowUp: [0, -1, 'up'], ArrowDown: [0, 1, 'down'],
};

type Drag =
  | { mode: 'card'; card: Pinned; from: Point; moved: boolean; el: HTMLElement; at: Point }
  | { mode: 'pan'; from: Point; start: View; moved: boolean }
  | { mode: 'pinch'; apart: number };

export function Board({ view, board, onChange, onClose, show, exit }: Props) {
  const frame = useRef<HTMLDivElement>(null);
  const cork = useRef<HTMLDivElement>(null);
  const wall = useRef<HTMLDivElement>(null);
  const strings = useRef<SVGSVGElement>(null);
  const eye = useRef<View>({ x: 0, y: 0, k: 1 });
  const fingers = useRef(new Map<number, Point>());
  const drag = useRef<Drag | null>(null);
  const swallow = useRef(false);
  /** The card or string was picked with the keyboard, which then goes to what is written about it. */
  const byKey = useRef(false);
  const before = useRef<string | null>(null);
  const pinning = useRef(false);
  /** A card id, or a string's key. */
  const [picked, setPicked] = useState<string | null>(null);
  const [joining, setJoining] = useState<string | null>(null);
  const [said, setSaid] = useState('');
  const [past, setPast] = useState<BoardState[]>([]);

  const known = useMemo(() => itemsOf(view), [view]);
  const items = useMemo(() => {
    const all = new Map<string, Item>(known.map((x) => [x.id, x]));
    for (const id of Object.keys(board.notes)) all.set(id, noteItem(board, id));
    return all;
  }, [known, board.notes]);
  const cards = board.cards.filter((c) => items.has(c.id));
  const waiting = known.filter((x) => !cardOf(board, x.id));
  const lineFor = (id: string) => lineOf(items.get(id)!);

  const size = (): Size => ({ width: cork.current?.clientWidth ?? 0, height: cork.current?.clientHeight ?? 0 });
  const look = useCallback((to: View) => {
    eye.current = to;
    if (wall.current) wall.current.style.transform = `translate(${to.x}px, ${to.y}px) scale(${to.k})`;
  }, []);
  const fit = (least?: number) => look(fitView(board, size(), least));

  const change = (next: BoardState, words = '') => {
    if (next === board) return;
    setPast((old) => [...old.slice(-29), board]);
    onChange(next);
    setSaid(words);
  };
  const undo = () => {
    const earlier = undone(past, board);
    setPicked(null);
    setJoining(null);
    setPast(earlier?.past ?? []);
    if (earlier) onChange(earlier.board);
    setSaid(earlier ? 'Undone.' : 'Nothing more to undo. Notes with writing on them are kept.');
  };

  useLayoutEffect(() => {
    // Everything, unless that would be too small to make out.
    fit(size().width < NARROW ? 0.42 : 0.3);
    const el = cork.current;
    if (!el) return;
    const watch = new ResizeObserver(() => look(holdView(eye.current, size())));
    watch.observe(el);
    // React's own wheel listener may not stop the page from scrolling or zooming.
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      const box = el.getBoundingClientRect();
      look(zoomAt(eye.current, Math.exp(-e.deltaY * (e.deltaMode ? 0.05 : 0.0016)), { x: e.clientX - box.left, y: e.clientY - box.top }, size()));
    };
    el.addEventListener('wheel', wheel, { passive: false });
    return () => {
      watch.disconnect();
      el.removeEventListener('wheel', wheel);
    };
  }, []);

  useEffect(() => {
    const was = before.current;
    before.current = picked;
    const desk = matchMedia('(pointer: fine)').matches;
    const panel = frame.current?.querySelector('.board-panel');
    if (picked) {
      // Something to write, on a new note or string; a phone's keyboard is left down.
      const target = (byKey.current || desk ? panel?.querySelector<HTMLElement>('[data-focus]') : null) ?? (byKey.current ? panel?.querySelector<HTMLElement>('.back') : null);
      target?.focus({ preventScroll: true });
    } else if (was) {
      const cards = [was, ...was.split('|')].map((id) => `[data-card="${CSS.escape(id)}"]`);
      focusIfLost(frame.current, ...cards);
    }
    byKey.current = false;
  }, [picked]);

  // Whatever was pressed may be gone: the next thing to pin, else the wall. Without the focus, Escape would do nothing.
  useEffect(() => focusIfLost(frame.current, ...(pinning.current ? ['.tray button'] : []), '.board-main'));
  // Only once it has gone can the page behind take the focus back.
  useEffect(() => () => focusIfLost(document, '.talk-screen [data-home]', '[data-board]'), []);

  const pick = (id: string | null) => {
    pinning.current = false;
    setPicked(id);
    setJoining(null);
  };
  const tie = (a: string, b: string) => {
    const next = join(board, a, b);
    setJoining(null);
    if (next === board) {
      setSaid(a === b ? 'Choose another card.' : 'Those two are joined already.');
      return;
    }
    change(next, `Joined ${lineFor(a)} to ${lineFor(b)}.`);
    setPicked(linkKey(a, b));
  };
  const press = (id: string) => {
    if (joining) tie(joining, id);
    else pick(id === picked ? null : id);
  };
  const middle = (): Point => {
    const { width, height } = size();
    const { x, y, k } = eye.current;
    return { x: (width / 2 - x) / k, y: (height / 2 - y) / k };
  };
  const pin = (id: string) => {
    pinning.current = true;
    const next = place(board, id, freeSpot(board, id, middle()));
    change(next, `Pinned ${lineFor(id)}.`);
    look(reveal(eye.current, cardOf(next, id)!, size()));
  };
  const pinAll = () => {
    let next = board;
    for (const x of waiting) next = place(next, x.id, freeSpot(next, x.id, middle()));
    change(next, 'Everything is pinned.');
  };
  const note = () => {
    const made = addNote(board, middle());
    if (!made) {
      setSaid('There is no room for another note.');
      return;
    }
    change(made.board, 'A new note.');
    look(reveal(eye.current, cardOf(made.board, made.id)!, size()));
    pick(made.id);
  };

  const keys = useModal(frame, () => {
    if (joining) setJoining(null);
    else if (picked) pick(null);
    else onClose();
  });

  const cardAt = (target: EventTarget) => (target as Element).closest<HTMLElement>('[data-card]');

  /** Shows a dragged card, and the strings tied to it, where the pointer has it. */
  const follow = (d: Extract<Drag, { mode: 'card' }>) => {
    const { id } = d.card;
    d.el.style.transform = cardMove(id, d.at.x, d.at.y);
    const pinAt = pinOf({ id, ...d.at });
    strings.current?.querySelector(`[data-pin="${CSS.escape(id)}"]`)?.setAttribute('transform', `translate(${pinAt.x} ${pinAt.y})`);
    for (const l of linksOf(board, id)) {
      const other = pinOf(cardOf(board, l.a === id ? l.b : l.a)!);
      const { d: path, at } = stringPath(...(l.a === id ? [pinAt, other] as const : [other, pinAt] as const));
      const g = strings.current?.querySelector(`[data-string="${CSS.escape(linkKey(l.a, l.b))}"]`);
      g?.querySelectorAll('path').forEach((p) => p.setAttribute('d', path));
      g?.querySelector('.tag')?.setAttribute('transform', `translate(${at.x} ${at.y})`);
    }
  };
  const drop = () => {
    const d = drag.current;
    drag.current = null;
    cork.current?.classList.remove('moving');
    if (d?.mode !== 'card' || !d.moved) return;
    d.el.classList.remove('held');
    change(place(board, d.card.id, d.at));
  };
  const spread = () => {
    const [a, b] = [...fingers.current.values()];
    return { apart: Math.hypot(a!.x - b!.x, a!.y - b!.y) || 1, at: { x: (a!.x + b!.x) / 2, y: (a!.y + b!.y) / 2 } };
  };
  const inCork = (e: ReactPointerEvent): Point => {
    const box = cork.current!.getBoundingClientRect();
    return { x: e.clientX - box.left, y: e.clientY - box.top };
  };
  const down = (e: ReactPointerEvent) => {
    if (e.button !== 0) return;
    const at = inCork(e);
    if (!fingers.current.size) swallow.current = false;
    fingers.current.set(e.pointerId, at);
    if (fingers.current.size === 2) {
      drop();
      swallow.current = true;
      drag.current = { mode: 'pinch', apart: spread().apart };
      return;
    }
    if (fingers.current.size > 2) return;
    const el = cardAt(e.target);
    const card = el && cardOf(board, el.dataset.card!);
    drag.current = card ? { mode: 'card', card, el, from: at, moved: false, at: card } : { mode: 'pan', from: at, start: eye.current, moved: false };
  };
  const move = (e: ReactPointerEvent) => {
    if (!fingers.current.has(e.pointerId)) return;
    const at = inCork(e);
    fingers.current.set(e.pointerId, at);
    const d = drag.current;
    if (!d) return;
    if (d.mode === 'pinch') {
      const now = spread();
      look(zoomAt(eye.current, now.apart / d.apart, now.at, size()));
      d.apart = now.apart;
      return;
    }
    const dx = at.x - d.from.x;
    const dy = at.y - d.from.y;
    if (!d.moved) {
      if (Math.hypot(dx, dy) < 6) return;
      d.moved = true;
      swallow.current = true;
      cork.current!.setPointerCapture(e.pointerId);
      cork.current!.classList.add('moving');
      if (d.mode === 'card') d.el.classList.add('held');
    }
    if (d.mode === 'pan') {
      look(holdView({ ...d.start, x: d.start.x + dx, y: d.start.y + dy }, size()));
      return;
    }
    d.at = onWall(d.card.id, { x: d.card.x + dx / eye.current.k, y: d.card.y + dy / eye.current.k });
    follow(d);
  };
  const up = (e: ReactPointerEvent) => {
    if (!fingers.current.delete(e.pointerId)) return;
    drop();
  };
  const click = (target: EventTarget) => {
    // The end of a drag is not a press.
    if (swallow.current) {
      swallow.current = false;
      return;
    }
    const id = cardAt(target)?.dataset.card;
    const string = (target as Element).closest<HTMLElement>('[data-link]')?.dataset.link;
    if (id) press(id);
    else if (!joining) pick(string ?? null);
  };
  const cardKey = (e: KeyboardEvent) => {
    const id = cardAt(e.target)?.dataset.card;
    if (!id) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      byKey.current = true;
      press(id);
      return;
    }
    const arrow = ARROWS[e.key];
    if (!arrow) return;
    e.preventDefault();
    const by = STEP * (e.shiftKey ? 5 : 1);
    const next = nudge(board, id, arrow[0] * by, arrow[1] * by);
    change(next, `Moved ${arrow[2]}.`);
    look(reveal(eye.current, cardOf(next, id)!, size()));
  };
  const zoom = (by: number) => {
    const { width, height } = size();
    look(zoomAt(eye.current, by, { x: width / 2, y: height / 2 }, size()));
  };

  const speakerOf = (id: string) => {
    const claim = items.get(id)?.claim;
    return claim && `p:${claim.speakerId}`;
  };
  const names = new Map(cards.map((c) => [c.id, cardName(items.get(c.id)!, linksOf(board, c.id).map((l) => lineFor(l.a === c.id ? l.b : l.a) + (l.label ? ` (${l.label})` : '')))]));
  // Listed as they came to the case, whatever lies on top, so that Tab keeps its order and a held card its place.
  const listed = [...items.values()].flatMap((item) => cards.filter((c) => c.id === item.id));

  return (
    <div ref={frame} className="board" role="dialog" aria-modal="true" aria-label="Evidence board" onKeyDown={keys}>
      <header className="board-bar">
        <h2>Evidence board</h2>
        <button type="button" onClick={note}>New note</button>
        <button type="button" disabled={!cards.length} onClick={() => {
          const next = tidy(board, speakerOf);
          change(next, 'Tidied up.');
          look(fitView(next, size()));
        }}>Tidy up</button>
        <button type="button" disabled={!past.length} onClick={undo}>Undo</button>
        <span className="board-zoom" role="group" aria-label="Zoom">
          <button type="button" aria-label="Zoom out" onClick={() => zoom(1 / 1.35)}>-</button>
          <button type="button" aria-label="Zoom in" onClick={() => zoom(1.35)}>+</button>
          <button type="button" aria-label="Fit everything" onClick={() => fit()}>Fit</button>
        </span>
        {exit && <button type="button" className="exit" disabled={exit.disabled} onClick={(e) => { e.currentTarget.focus(); exit.ask(); }}>Exit</button>}
        <button type="button" className="primary" onClick={onClose}>Close</button>
      </header>
      <BoardPanel key={picked ?? 'all'} view={view} board={board} items={items} waiting={waiting} picked={picked} joining={joining} show={show}
        onPick={pick} onPin={pin} onPinAll={pinAll} onJoin={tie} onJoining={setJoining}
        onLabel={(key, text) => onChange(label(board, key, text))} onCut={(key) => { change(cut(board, key), 'String cut.'); if (picked === key) pick(null); }}
        onNote={(id, text) => onChange(writeNote(board, id, text))}
        onTakeDown={(id) => { change(takeDown(board, id), kindOf(id) === 'note' ? 'Note thrown away.' : 'Taken down.'); pick(null); }} />
      <div ref={cork} className={joining ? 'cork joining' : 'cork'} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
        onClick={(e) => click(e.target)} onKeyDown={cardKey}
        onFocus={(e) => {
          const el = cardAt(e.target);
          const card = el?.matches(':focus-visible') && cardOf(board, el.dataset.card!);
          if (card) look(reveal(eye.current, card, size()));
        }}>
        <div ref={wall} className="wall board-main" tabIndex={-1} data-autofocus role="group" aria-label="Cards. Arrow keys move one, Enter reads it." style={WALL}>
          {listed.map((c) => (
            <BoardCard key={c.id} item={items.get(c.id)!} x={c.x} y={c.y} z={board.cards.indexOf(c) + 1} name={names.get(c.id)!}
              state={joining === c.id ? 'joining' : picked === c.id ? 'picked' : ''} />
          ))}
          <svg ref={strings} className="strings" width={WALL.width} height={WALL.height} aria-hidden="true">
            {board.links.map((l) => {
              const key = linkKey(l.a, l.b);
              const { d, at } = stringPath(pinOf(cardOf(board, l.a)!), pinOf(cardOf(board, l.b)!));
              const wide = l.label.length * 9.2 + 22;
              return (
                <g key={key} data-string={key} className={picked === key ? 'string picked' : 'string'}>
                  <path className="shade" d={d} />
                  <path className="thread" d={d} />
                  <path className="twist" d={d} />
                  <path className="grab" d={d} data-link={key} />
                  <g className="tag" transform={`translate(${at.x} ${at.y})`} data-link={key}>
                    {l.label && <><rect x={-wide / 2} y="-14" width={wide} height="28" rx="2" /><text y="6" textAnchor="middle">{l.label}</text></>}
                  </g>
                </g>
              );
            })}
            {cards.filter((c) => linksOf(board, c.id).length).map((c) => {
              const at = pinOf(c);
              return (
                <g key={c.id} data-pin={c.id} className={`pin pin-${kindOf(c.id)}`} transform={`translate(${at.x} ${at.y})`}>
                  <Pin />
                </g>
              );
            })}
          </svg>
        </div>
        {joining && <p className="cork-hint">Now press the card to join it to</p>}
      </div>
      <p className="sr-only" role="status">{said}</p>
    </div>
  );
}

