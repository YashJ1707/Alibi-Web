import { useId } from 'react';
import { artFor, drawn } from '../scene/cases/index.ts';

/** A case's cover, or one of its opening pictures if it has that one. `fill` crops it to its box rather than fit it in. */
export function Cover({ caseId, picture, fill }: { caseId: string; picture?: string; fill?: boolean }) {
  const id = `c${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const art = artFor(caseId);
  const draw = drawn(art.intro, picture) ?? art.cover;
  return <svg className="cover" viewBox="0 0 1600 900" preserveAspectRatio={fill ? 'xMidYMid slice' : undefined}>{draw(id)}</svg>;
}
