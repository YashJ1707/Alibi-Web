// Setting the writing on an exhibit: SVG has no line breaking, so rows are measured and broken here.

export type Hand = 'hand' | 'script' | 'serif' | 'sans' | 'mono' | 'type' | 'stamp';

export const FONTS: Record<Hand, { family: string; wide: number }> = {
  hand: { family: '"Ink Free", "Bradley Hand", Noteworthy, Kalam, "Comic Sans MS", cursive', wide: 1.06 },
  script: { family: '"Segoe Script", "Snell Roundhand", "Brush Script MT", "Dancing Script", cursive', wide: 1.3 },
  serif: { family: '"Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif', wide: 1.02 },
  sans: { family: '"Segoe UI", system-ui, -apple-system, Roboto, sans-serif', wide: 1.04 },
  mono: { family: 'Consolas, "SF Mono", Menlo, "Courier New", monospace', wide: 1 },
  type: { family: '"Courier New", Courier, monospace', wide: 1 },
  stamp: { family: 'Consolas, Menlo, "Courier New", monospace', wide: 1 },
};

/** Some writing and the box it has to stay inside. */
export interface Block {
  text: string[];
  /** The exhibit's own lines that this shows, when `text` is only a part of them. */
  from?: string[];
  x: number;
  y: number;
  w: number;
  h: number;
  size: number;
  /** The smallest size still worth reading. */
  min?: number;
  font: Hand;
  fill: string;
  bold?: boolean;
  align?: 'start' | 'middle' | 'end';
  /** Degrees, about the box's top left corner. */
  turn?: number;
  /** Row height and the extra space between lines, in ems. */
  lead?: number;
  gap?: number;
}

/** A generous guess at how wide some text is. */
export function measure(text: string, size: number, font: Hand): number {
  if (font === 'mono' || font === 'type' || font === 'stamp') return [...text].length * size * 0.61;
  let ems = 0;
  for (const c of text) {
    if (/[ilj.,:;'|!’‘]/.test(c)) ems += 0.29;
    else if (/[\sftr()\-"“”]/.test(c)) ems += 0.36;
    else if (/[MWmw@]/.test(c)) ems += 0.9;
    else if (/[A-Z]/.test(c)) ems += 0.68;
    else ems += c.charCodeAt(0) > 0x2000 ? 1 : 0.54;
  }
  return ems * size * FONTS[font].wide;
}

export function wrap(text: string, width: number, size: number, font: Hand): string[] {
  const rows: string[] = [];
  let row = '';
  for (let word of text.split(/\s+/).filter(Boolean)) {
    if (row && measure(`${row} ${word}`, size, font) <= width) {
      row += ` ${word}`;
      continue;
    }
    if (row) rows.push(row);
    // A word longer than the page is broken rather than let over the edge.
    while (measure(word, size, font) > width) {
      const letters = [...word];
      let n = letters.length - 1;
      while (n > 1 && measure(letters.slice(0, n).join(''), size, font) > width) n -= 1;
      if (n < 1) break;
      rows.push(letters.slice(0, n).join(''));
      word = letters.slice(n).join('');
    }
    row = word;
  }
  if (row) rows.push(row);
  return rows;
}

export interface Setting {
  size: number;
  rows: { text: string; y: number }[];
  /** False when some had to be left off. */
  fits: boolean;
}

/** The largest size at which it all fits, or as much as fits at the smallest. */
export function set(block: Block): Setting {
  const min = Math.min(block.min ?? 26, block.size);
  const lead = block.lead ?? 1.24;
  const gap = block.gap ?? 0.3;
  for (let size = block.size; ; size -= 1) {
    const rows: Setting['rows'] = [];
    let y = size * 0.95;
    block.text.forEach((line) => {
      for (const text of wrap(line, block.w, size, block.font)) {
        rows.push({ text, y });
        y += size * lead;
      }
      y += size * gap;
    });
    const inside = rows.filter((r) => r.y <= block.h);
    if (inside.length === rows.length) return { size, rows, fits: true };
    if (size - 1 < min) {
      const last = inside.at(-1);
      if (last) last.text = `${last.text.replace(/[\s.,]+$/, '')}…`;
      return { size, rows: inside, fits: false };
    }
  }
}
