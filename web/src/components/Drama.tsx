// A short stamp across the screen when a story cracks, one after the other if there are two.
import { useEffect, useState } from 'react';
import type { Notice } from '../state.ts';

export const isDramatic = (n: Notice) => n.kind === 'broken' || n.kind === 'story';
const STAMP_MS = 2200;

export function Drama({ notices }: { notices: Notice[] }) {
  const [index, setIndex] = useState(0);
  const notice = notices[index];
  const id = notice?.id;
  useEffect(() => {
    if (id === undefined) return;
    const timer = setTimeout(() => setIndex((i) => i + 1), STAMP_MS);
    return () => clearTimeout(timer);
  }, [id]);
  if (!notice) return null;
  return (
    <div key={notice.id} className={`drama ${notice.kind}`} aria-hidden="true">
      <p><strong>{notice.kind === 'broken' ? 'It does not fit' : 'The story changes'}</strong><span>{notice.text}</span></p>
    </div>
  );
}
