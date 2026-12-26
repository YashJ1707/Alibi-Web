// Cuts a shown line into the pieces that are spoken one by one. Offsets are into the shown line and
// the pieces cover all of it, in order.
export interface Part { start: number; end: number }

/** A piece shorter than this joins the next one. */
const SHORT = 16;
/** A first sentence longer than this is cut at a clause, so that the voice starts sooner. */
const LONG_FIRST = 60;
/** The first clause may be this short: "Inspector," is a natural pause. */
const FIRST_CLAUSE = 10;
/** No piece is longer than this: the voice model has a limit. */
const LONGEST = 240;

const ABBREVIATION = /(?:\b(?:Mr|Mrs|Ms|Dr|Smt|Shri|St|Rs|No|vs)|\b[A-Z]|\b[ap]\.m)\.$/;

function cutAt(line: string, pattern: RegExp): number[] {
  return [...line.matchAll(pattern)].map((m) => m.index + m[0].length);
}

function sentenceEnds(line: string): number[] {
  return cutAt(line, /[.!?…।]+["'”’)]*\s+/g).filter((end) => {
    const before = line.slice(0, end).trimEnd();
    // "a.m. Then" ends a sentence; "Rs. 500" and "S. Pawar" do not.
    if (/\b[ap]\.m\.$/.test(before)) return /^\p{Lu}/u.test(line.slice(end));
    return !ABBREVIATION.test(before);
  });
}

/** The last clause break, or failing that the last space, that keeps a piece within limit. */
function breakBefore(piece: string, limit: number): number {
  const head = piece.slice(0, limit);
  const clause = cutAt(head, /[,;:—–]\s+/g).at(-1);
  return clause ?? (head.lastIndexOf(' ') + 1 || limit);
}

export function splitParts(line: string): Part[] {
  const ends = [...sentenceEnds(line).filter((end) => end < line.length), line.length];
  const parts: Part[] = [];
  let start = 0;
  for (const end of ends) {
    if (end - start < SHORT && end !== line.length) continue;
    const last = parts.at(-1);
    if (end - start < SHORT && last && end - last.start <= LONGEST) last.end = end;
    else if (end > start) parts.push({ start, end });
    start = end;
  }
  const out: Part[] = [];
  for (const part of parts) {
    let from = part.start;
    if (!out.length && part.end - from > LONG_FIRST) {
      const clause = cutAt(line.slice(from, part.end), /[,;:—–]\s+/g)
        .find((at) => at >= FIRST_CLAUSE && at <= LONG_FIRST && part.end - from - at >= SHORT);
      if (clause) {
        out.push({ start: from, end: from + clause });
        from += clause;
      }
    }
    while (part.end - from > LONGEST) {
      const at = breakBefore(line.slice(from, part.end), LONGEST);
      out.push({ start: from, end: from + at });
      from += at;
    }
    out.push({ start: from, end: part.end });
  }
  return out;
}
