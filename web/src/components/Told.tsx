// A notice wherever it is listed. The kinds that come of events look different from each other.
import type { Notice } from '../state.ts';

const LABELS: Partial<Record<Notice['kind'], string>> = { event: 'News', warning: 'Warning', death: 'Death', overheard: 'Overheard' };

export const toldClass = (n: Notice): string | undefined => (LABELS[n.kind] ? `told told-${n.kind}` : undefined);

export function Told({ notice }: { notice: Notice }) {
  const label = LABELS[notice.kind];
  return label ? <><b className="kind">{label}</b> <span>{notice.text}</span></> : <>{notice.text}</>;
}
