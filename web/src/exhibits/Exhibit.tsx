// A piece of evidence the player holds: a small picture for the notebook, or the whole thing to read.
import { useId } from 'react';
import type { Exhibit as Shown } from '../../../engine/types.ts';
import { ART, PLAIN } from './drawings.ts';
import './exhibits.css';
import { set } from './words.ts';
import { Writing } from './Writing.tsx';

export function Exhibit({ exhibit, name, size }: { exhibit: Shown; name: string; size: 'thumb' | 'full' }) {
  const id = useId();
  const plain = Object.hasOwn(PLAIN, exhibit.kind) ? PLAIN[exhibit.kind] : PLAIN.object;
  const art = exhibit.art && Object.hasOwn(ART, exhibit.art) ? ART[exhibit.art]! : plain;
  const blocks = (art.write?.(exhibit) ?? []).map((block) => ({ block, setting: set(block) }));
  const picture = (
    <svg className={`exhibit-art exhibit-${size}`} viewBox="0 0 800 600" role="img" aria-label={name}>
      {art.paint(id, exhibit)}
      {blocks.map(({ block, setting }, i) => <Writing key={i} block={block} setting={setting} strokes={size === 'thumb'} />)}
    </svg>
  );
  if (size === 'thumb') return picture;

  // Everything written is also here as text. What the drawing shows in full is hidden from sight, not from a screen reader.
  const drawn = new Set(blocks.filter((b) => b.setting.fits).flatMap((b) => b.block.from ?? b.block.text));
  for (const { block, setting } of blocks) if (!setting.fits) (block.from ?? block.text).forEach((t) => drawn.delete(t));
  const seen = (text: string) => (drawn.has(text) ? 'exhibit-drawn' : undefined);
  const { title, lines = [], caption } = exhibit;
  return (
    <figure className="exhibit">
      {picture}
      {(title || lines.length > 0 || caption) && (
        <figcaption>
          {title && <p className={`exhibit-title ${seen(title) ?? ''}`.trim()}>{title}</p>}
          {lines.map((line, i) => <p key={i} className={seen(line)}>{line}</p>)}
          {caption && <p className="exhibit-caption">{caption}</p>}
        </figcaption>
      )}
    </figure>
  );
}
