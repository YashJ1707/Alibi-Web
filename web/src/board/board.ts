// The player's own evidence board: which cards are pinned where, and the strings between them.
// Pure sums and checks. It knows nothing of the case beyond the ids it is given.

/** Wall units. The wall is this large however far the player zooms. */
export const WALL = { width: 3000, height: 2000 };
export const MAX_LABEL = 40;
export const MAX_NOTE = 240;
export const MAX_NOTES = 40;

export type Kind = 'victim' | 'suspect' | 'clue' | 'claim' | 'note';
export interface Point { x: number; y: number }
export interface Size { width: number; height: number }
/** A pinned card, by its top left corner. */
export interface Pinned extends Point { id: string }
export interface Link { a: string; b: string; label: string }
export interface Board {
  /** From the bottom of the pile to the top. */
  cards: Pinned[];
  notes: Record<string, string>;
  links: Link[];
}
export interface View { x: number; y: number; k: number }

const KINDS: Record<string, Kind> = { v: 'victim', p: 'suspect', c: 'clue', k: 'claim', n: 'note' };
const SIZES: Record<Kind, Size> = {
  victim: { width: 260, height: 130 },
  suspect: { width: 170, height: 218 },
  clue: { width: 184, height: 186 },
  claim: { width: 216, height: 132 },
  note: { width: 176, height: 150 },
};

/** Card ids say what they are: `c:` and the clue's own id, and so on. */
export const kindOf = (id: string): Kind => KINDS[id.split(':')[0]!] ?? 'note';
export const sizeOf = (id: string): Size => SIZES[kindOf(id)];
export const ownId = (id: string): string => id.slice(id.indexOf(':') + 1);

const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(lo, hi), Math.max(lo, v));
const round = (v: number) => Math.round(v * 10) / 10;

/** The nearest place on the wall. */
export function onWall(id: string, at: Point): Point {
  const { width, height } = sizeOf(id);
  return { x: round(clamp(at.x, 0, WALL.width - width)), y: round(clamp(at.y, 12, WALL.height - height)) };
}

/** Where the pin goes in: the middle of the top edge. */
export const pinOf = (card: Pinned): Point => ({ x: card.x + sizeOf(card.id).width / 2, y: card.y + 9 });

/** A slight, unchanging tilt, so that nothing hangs quite straight. */
export function tiltOf(id: string): number {
  let hash = 7;
  for (const ch of id) hash = (hash * 31 + ch.charCodeAt(0)) % 9973;
  return ((hash % 61) - 30) / 12;
}

export const linkKey = (a: string, b: string) => [a, b].sort().join('|');
export const cardOf = (board: Board, id: string) => board.cards.find((c) => c.id === id);
export const linksOf = (board: Board, id: string) => board.links.filter((l) => l.a === id || l.b === id);

/** Pins a card, or moves one that is pinned already; either way it ends on top. */
export function place(board: Board, id: string, at: Point): Board {
  return { ...board, cards: [...board.cards.filter((c) => c.id !== id), { id, ...onWall(id, at) }] };
}

export function nudge(board: Board, id: string, dx: number, dy: number): Board {
  const card = cardOf(board, id);
  return card ? place(board, id, { x: card.x + dx, y: card.y + dy }) : board;
}

/** Off the wall, with its strings. A note is thrown away; anything else waits to be pinned again. */
export function takeDown(board: Board, id: string): Board {
  return {
    cards: board.cards.filter((c) => c.id !== id),
    notes: Object.fromEntries(Object.entries(board.notes).filter(([key]) => key !== id)),
    links: board.links.filter((l) => l.a !== id && l.b !== id),
  };
}

export function join(board: Board, a: string, b: string): Board {
  if (a === b || !cardOf(board, a) || !cardOf(board, b)) return board;
  if (board.links.some((l) => linkKey(l.a, l.b) === linkKey(a, b))) return board;
  return { ...board, links: [...board.links, { a, b, label: '' }] };
}

export const cut = (board: Board, key: string): Board => ({ ...board, links: board.links.filter((l) => linkKey(l.a, l.b) !== key) });

export const label = (board: Board, key: string, text: string): Board => ({
  ...board, links: board.links.map((l) => (linkKey(l.a, l.b) === key ? { ...l, label: text.slice(0, MAX_LABEL) } : l)),
});

/** A new empty note, or null once there are too many. */
export function addNote(board: Board, near: Point): { board: Board; id: string } | null {
  const taken = Object.keys(board.notes).map((id) => Number(ownId(id)));
  if (taken.length >= MAX_NOTES) return null;
  const id = `n:${Math.max(0, ...taken) + 1}`;
  return { id, board: place({ ...board, notes: { ...board.notes, [id]: '' } }, id, freeSpot(board, id, near)) };
}

export const writeNote = (board: Board, id: string, text: string): Board =>
  (Object.hasOwn(board.notes, id) ? { ...board, notes: { ...board.notes, [id]: text.slice(0, MAX_NOTE) } } : board);

const GAP = 14;
const clear = (board: Board, id: string, at: Point) => {
  const size = sizeOf(id);
  return board.cards.every((c) => {
    const s = sizeOf(c.id);
    return at.x + size.width + GAP <= c.x || c.x + s.width + GAP <= at.x || at.y + size.height + GAP <= c.y || c.y + s.height + GAP <= at.y;
  });
};

/** The nearest empty place for a card, searched for in widening rings. `near` is where its middle would like to be. */
export function freeSpot(board: Board, id: string, near: Point): Point {
  const size = sizeOf(id);
  const want = { x: near.x - size.width / 2, y: near.y - size.height / 2 };
  for (let r = 0; r < 40; r++) {
    const steps = Math.max(1, r * 8);
    for (let i = 0; i < steps; i++) {
      const turn = (i / steps) * Math.PI * 2;
      const at = onWall(id, { x: want.x + Math.cos(turn) * r * 50, y: want.y + Math.sin(turn) * r * 50 });
      if (clear(board, id, at)) return at;
    }
  }
  return onWall(id, want);
}

const FOOT = 40;

/** A block of cards in `cols` columns from `x`,`y`, the rows drawn closer together when they would run off the wall. */
function block(ids: string[], cols: number, x: number, y: number): { cards: Pinned[]; bottom: number } {
  if (!ids.length) return { cards: [], bottom: y };
  const { width, height } = sizeOf(ids[0]!);
  const rows = Math.ceil(ids.length / cols);
  const step = rows > 1 ? Math.min(height + 22, (WALL.height - FOOT - height - y) / (rows - 1)) : 0;
  const cards = ids.map((id, i) => ({ id, x: x + (i % cols) * (width + GAP), y: y + Math.floor(i / cols) * step }));
  return { cards, bottom: y + (rows - 1) * step + height + 22 };
}
const blockWidth = (kind: Kind, cols: number) => cols * (SIZES[kind].width + GAP) - GAP;

/** The pinned cards in order: evidence, then notes, on the left; then each suspect above what they said. Strings are left as they are. */
export function tidy(board: Board, speakerOf: (id: string) => string | undefined): Board {
  const ids = board.cards.map((c) => c.id).sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
  const of = (kind: Kind) => ids.filter((id) => kindOf(id) === kind);
  const claims = of('claim');
  const [top, below] = [40, 300];
  const cards: Pinned[] = [];
  const clues = of('clue');
  const notes = of('note');
  const cols = Math.min(4, Math.max(2, Math.ceil(Math.sqrt(Math.max(clues.length, notes.length)))));
  const left = blockWidth('clue', cols);
  const evidence = block(clues, cols, 0, below);
  cards.push(...of('victim').map((id) => ({ id, x: (left - sizeOf(id).width) / 2, y: top + 30 })), ...evidence.cards);
  // Notes always get a little room, even under a great deal of evidence.
  cards.push(...block(notes, cols, 0, Math.min(evidence.bottom, 1500)).cards);
  let x = left + 80;
  // A suspect whose card is down still has a column if their words are up.
  for (const person of [...new Set([...of('suspect'), ...claims.flatMap((id) => speakerOf(id) ?? [])])].sort()) {
    const said = claims.filter((id) => speakerOf(id) === person);
    const wide = said.length > 4 ? 2 : 1;
    const width = blockWidth('claim', wide);
    if (ids.includes(person)) cards.push({ id: person, x: x + (width - sizeOf(person).width) / 2, y: top });
    cards.push(...block(said, wide, x, below).cards);
    x += width + 40;
  }
  // In the middle of the wall; a cast too large for it is drawn closer together.
  const across = Math.max(0, ...cards.map((c) => c.x + sizeOf(c.id).width));
  const down = Math.max(0, ...cards.map((c) => c.y + sizeOf(c.id).height));
  const squeeze = Math.min(1, (WALL.width - 40) / Math.max(1, across));
  const shift = { x: Math.max(20, (WALL.width - across) / 2), y: Math.max(0, (WALL.height - down - top) / 2) };
  return { ...board, cards: cards.map((c) => ({ id: c.id, ...onWall(c.id, { x: c.x * squeeze + shift.x, y: c.y + shift.y }) })) };
}

/** An earlier board, with whatever has been written since: words on what they share, and any whole note with writing on it. */
export function goBack(before: Board, now: Board): Board {
  const written = Object.entries(now.notes).filter(([id, text]) => !Object.hasOwn(before.notes, id) && text.trim());
  const words = new Map(now.links.map((l) => [linkKey(l.a, l.b), l.label]));
  return {
    cards: [...before.cards, ...now.cards.filter((c) => written.some(([id]) => id === c.id))],
    notes: Object.fromEntries([...Object.entries(before.notes).map(([id, text]) => [id, now.notes[id] ?? text] as const), ...written]),
    links: before.links.map((l) => ({ ...l, label: words.get(linkKey(l.a, l.b)) ?? l.label })),
  };
}

export const sameBoard = (a: Board, b: Board) => JSON.stringify(a) === JSON.stringify(b);

/** The latest earlier board that differs from this one once what has been written is kept, and those before it. */
export function undone(past: Board[], now: Board): { board: Board; past: Board[] } | null {
  for (let i = past.length - 1; i >= 0; i--) {
    const board = goBack(past[i]!, now);
    if (!sameBoard(board, now)) return { board, past: past.slice(0, i) };
  }
  return null;
}

/** A new board: the dead man and the suspects, and nothing decided for the player. */
export function firstBoard(ids: string[]): Board {
  const bare: Board = { cards: [], notes: {}, links: [] };
  const people = ids.filter((id) => kindOf(id) === 'suspect');
  const step = 250;
  const left = WALL.width / 2 - ((people.length - 1) * step) / 2;
  const middle = (id: string, x: number, y: number) => onWall(id, { x: x - sizeOf(id).width / 2, y });
  return {
    ...bare,
    cards: [
      ...ids.filter((id) => kindOf(id) === 'victim').slice(0, 1).map((id) => ({ id, ...middle(id, WALL.width / 2, 640) })),
      ...people.map((id, i) => ({ id, ...middle(id, left + i * step, 860 + (i % 2) * 34) })),
    ],
  };
}

const isRecord = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);

/** A stored board with everything damaged, unknown or repeated left out; null if there is nothing to go on. */
export function readBoard(data: unknown, known: string[]): Board | null {
  if (!isRecord(data) || !Array.isArray(data.cards)) return null;
  const notes = Object.fromEntries(Object.entries(isRecord(data.notes) ? data.notes : {})
    .filter((e): e is [string, string] => /^n:[1-9]\d{0,5}$/.test(e[0]) && typeof e[1] === 'string')
    .slice(0, MAX_NOTES).map(([id, text]) => [id, text.slice(0, MAX_NOTE)]));
  const allowed = new Set([...known, ...Object.keys(notes)]);
  let board: Board = { cards: [], notes, links: [] };
  for (const card of data.cards as unknown[]) {
    if (!isRecord(card) || typeof card.id !== 'string' || !allowed.delete(card.id)) continue;
    if (!Number.isFinite(card.x) || !Number.isFinite(card.y)) allowed.add(card.id);
    else board = place(board, card.id, { x: card.x as number, y: card.y as number });
  }
  // A note that has lost its place would be lost with it.
  for (const id of Object.keys(notes)) if (!cardOf(board, id)) board = place(board, id, freeSpot(board, id, { x: WALL.width / 2, y: WALL.height / 2 }));
  for (const link of Array.isArray(data.links) ? data.links as unknown[] : []) {
    if (!isRecord(link) || typeof link.a !== 'string' || typeof link.b !== 'string') continue;
    const before = board.links.length;
    board = join(board, link.a, link.b);
    if (board.links.length > before && typeof link.label === 'string') board = label(board, linkKey(link.a, link.b), link.label);
  }
  return data.cards.length && !board.cards.length ? null : board;
}

/** A string between two pins, hanging a little: its path, and its lowest part, where the label goes. */
export function stringPath(a: Point, b: Point): { d: string; at: Point } {
  const sag = Math.min(70, 12 + Math.hypot(b.x - a.x, b.y - a.y) * 0.09);
  const mid = { x: round((a.x + b.x) / 2), y: round((a.y + b.y) / 2 + sag) };
  return { d: `M${round(a.x)} ${round(a.y)} Q${mid.x} ${round(mid.y + sag)} ${round(b.x)} ${round(b.y)}`, at: mid };
}

export const MIN_ZOOM = 0.12;
export const MAX_ZOOM = 2;

/** Keeps the wall in the window: centred when it is the smaller, else with no more than a margin past its edge. */
export function holdView(view: View, window: Size): View {
  const k = clamp(view.k, MIN_ZOOM, MAX_ZOOM);
  const hold = (at: number, inner: number, outer: number) =>
    (inner <= outer ? (outer - inner) / 2 : clamp(at, outer - inner - 26, 26));
  return { k, x: hold(view.x, WALL.width * k, window.width), y: hold(view.y, WALL.height * k, window.height) };
}

/** Zooms by `by` with the point `at` in the window staying where it is. */
export function zoomAt(view: View, by: number, at: Point, window: Size): View {
  const k = clamp(view.k * by, MIN_ZOOM, MAX_ZOOM);
  const grow = k / view.k;
  return holdView({ k, x: at.x - (at.x - view.x) * grow, y: at.y - (at.y - view.y) * grow }, window);
}

/** All the pinned cards in the window, but no smaller than `least`; then the top middle of them. */
export function fitView(board: Board, window: Size, least = MIN_ZOOM): View {
  const right = (c: Pinned) => c.x + sizeOf(c.id).width;
  const foot = (c: Pinned) => c.y + sizeOf(c.id).height;
  const some = board.cards.length ? board.cards : [{ id: 'v:', x: WALL.width / 2, y: WALL.height / 2 }];
  const x0 = Math.min(...some.map((c) => c.x)) - 40, x1 = Math.max(...some.map(right)) + 40;
  const y0 = Math.min(...some.map((c) => c.y)) - 40, y1 = Math.max(...some.map(foot)) + 40;
  const k = clamp(Math.min(window.width / (x1 - x0), window.height / (y1 - y0)), least, 1.1);
  const spare = window.height - (y1 - y0) * k;
  return holdView({ k, x: window.width / 2 - ((x0 + x1) / 2) * k, y: Math.max(0, spare / 2) - y0 * k }, window);
}

/** Moves the view just enough to bring a card into the window. */
export function reveal(view: View, card: Pinned, window: Size): View {
  const { width, height } = sizeOf(card.id);
  const into = (at: number, from: number, length: number, outer: number) => {
    const start = at + from * view.k;
    const end = start + length * view.k;
    if (start < 16) return at + 16 - start;
    return end > outer - 16 ? at - Math.min(end - outer + 16, start - 16) : at;
  };
  return holdView({ k: view.k, x: into(view.x, card.x, width, window.width), y: into(view.y, card.y, height, window.height) }, window);
}
