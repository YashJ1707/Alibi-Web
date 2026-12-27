import { useId } from 'react';
import { artFor, drawn } from '../scene/cases/index.ts';

/** A case's cover, or one of its opening pictures if it has that one. */
export function Cover({ caseId, picture }: { caseId: string; picture?: string }) {
  const id = `c${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const art = artFor(caseId);
  const draw = drawn(art.intro, picture) ?? art.cover;
  return <svg className="cover" viewBox="0 0 1600 900">{draw(id)}</svg>;
}
