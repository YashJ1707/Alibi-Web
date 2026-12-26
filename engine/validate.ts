// Is the case solvable by what the player can force: looking and showing?
import { referenceErrors } from './caseFile.ts';
import { isConfession } from './rules.ts';
import type { CaseFile, Claim } from './types.ts';

export interface CaseReport { errors: string[]; warnings: string[] }

const isMsg = (id: string) => id.startsWith('msg:');
const isGated = (c: Claim) => (c.unlock?.length ?? 0) > 0;

/**
 * Fixpoint of notebook ids the player can obtain. Ungated claims count as reachable;
 * gated claims only via a conjunction of already reachable ids (never msg:).
 */
export function reachableIds(c: CaseFile): Set<string> {
  const reach = new Set<string>([...c.startClueIds, ...c.places.flatMap((p) => p.props.flatMap((x) => x.clueIds))]);
  const claims = new Map(c.claims.map((x) => [x.id, x]));
  // A confession can only be shown to the one who made it.
  const showable = (id: string, to: string) => !isConfession(c, claims.get(id)) || claims.get(id)!.speakerId === to;
  let grew = true;
  while (grew) {
    grew = false;
    for (const claim of c.claims) {
      if (reach.has(claim.id)) continue;
      const open = !isGated(claim) || claim.unlock!.some((conj) =>
        conj.every((id) => !isMsg(id) && reach.has(id) && !claim.brokenBy?.includes(id) && showable(id, claim.speakerId)));
      // A gate forces its change_story. Without one, the old story must have been told or broken.
      const replaceable = isGated(claim) || !claim.replaces?.length || claim.replaces.some((id) =>
        reach.has(id) || claims.get(id)?.brokenBy?.some((b) => reach.has(b)));
      if (!open || !replaceable) continue;
      reach.add(claim.id);
      claim.reveals?.forEach((id) => reach.add(id));
      grew = true;
    }
  }
  return reach;
}

export function validateCase(c: CaseFile): CaseReport {
  const errors = referenceErrors(c);
  const warnings: string[] = [];
  const reach = reachableIds(c);

  for (const claim of c.claims) {
    if (!claim.truth && claim.brokenBy?.length && !claim.brokenBy.some((id) => reach.has(id) && !isConfession(c, c.claims.find((x) => x.id === id)))) {
      errors.push(`lie ${claim.id} has no reachable breaker (${claim.brokenBy.join(', ')})`);
    }
    if (reach.has(claim.id)) continue;
    if (claim.unlock?.some((conj) => conj.some(isMsg))) {
      warnings.push(`claim ${claim.id} is only reachable through messages between suspects`);
    } else {
      errors.push(`claim ${claim.id} can never be reached`);
    }
  }
  for (const id of c.solution.proofIds) {
    if (!reach.has(id)) errors.push(`proof ${id} is not reachable by looking and showing`);
  }

  const gated = c.claims.filter(isGated);
  for (const s of c.suspects) {
    const prose = [s.intro, s.persona, s.motive, ...s.knowledge];
    for (const claim of gated) {
      if (prose.some((text) => text.includes(claim.text))) {
        errors.push(`suspect ${s.id}: private text or intro contains locked claim ${claim.id}`);
      }
    }
  }
  return { errors, warnings };
}
