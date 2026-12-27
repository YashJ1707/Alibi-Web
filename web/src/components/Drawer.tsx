import { useRef } from 'react';
import type { ReactNode } from 'react';
import { useModal } from './focus.ts';

/** Paper slid in over the room: the notebook, or what is still to learn. */
export function Drawer({ label, onClose, children }: { label: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const keys = useModal(ref, onClose);
  return (
    <div ref={ref} className="drawer-back" onKeyDown={keys} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="drawer" tabIndex={-1} role="dialog" aria-modal="true" aria-label={label}>{children}</div>
    </div>
  );
}
