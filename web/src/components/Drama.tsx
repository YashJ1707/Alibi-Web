// A short stamp across the screen when a story cracks, one after the other if there are two.
// The confession's is another thing: heavier, over the one who made it, and it stays.
import { useEffect, useRef, useState } from 'react';
import type { Notice } from '../state.ts';

export const isDramatic = (n: Notice) => n.kind === 'broken' || n.kind === 'story' || n.kind === 'confession';
/** Comes of what the suspect says, so it is not shown before they have said it. */
export const waitsForLine = (n: Notice) => n.kind === 'story' || n.kind === 'confession';
export const STAMP_MS = 2200;

const HEADINGS: Partial<Record<Notice['kind'], string>> = { broken: 'It does not fit', story: 'The story changes', confession: 'Confession' };

interface Props {
  /** May grow while a stamp is up: the newcomer waits its turn, and none falls twice. */
  notices: Notice[];
  onStamp?: (kind: Notice['kind']) => void;
}

export function Drama({ notices, onStamp }: Props) {
  const [gone, setGone] = useState<number[]>([]);
  const notice = notices.find((n) => !gone.includes(n.id));
  const id = notice?.id;
  const kind = notice?.kind;
  const fell = useRef(onStamp);
  fell.current = onStamp;
  useEffect(() => {
    if (id === undefined) return;
    fell.current?.(kind!);
    if (kind === 'confession') return;
    const timer = setTimeout(() => setGone((done) => [...done, id]), STAMP_MS);
    return () => clearTimeout(timer);
  }, [id, kind]);
  if (!notice) return null;
  return (
    <div key={notice.id} className={`drama ${notice.kind}`} aria-hidden="true">
      <p><strong>{HEADINGS[notice.kind]}</strong><span>{notice.text}</span></p>
    </div>
  );
}
