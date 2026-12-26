// Is the case solvable by what the player can force: looking and showing?
import { referenceErrors } from './caseFile.ts';
import { castErrors } from './cast.ts';
import { gateMet } from './leads.ts';
import { readBlocks } from './loader.ts';
import { propList, visibleProps } from './props.ts';
import { isConfession } from './rules.ts';
import type { CaseFile, CastBlocks, Claim, Place, Prop } from './types.ts';

export interface CaseReport { errors: string[]; warnings: string[] }

const isMsg = (id: string) => id.startsWith('msg:');
const isGated = (c: Claim) => (c.unlock?.length ?? 0) > 0;

/** The props a player who examines everything they can see ever gets to. */
function examinable(place: Place): Prop[] {
  const examined = new Set<string>();
  const visible = () => visibleProps(place, examined).map((x) => x.prop);
  let seen = visible();
  while (seen.some((x) => !examined.has(x.id))) {
    seen.forEach((x) => examined.add(x.id));
    seen = visible();
  }
  return seen;
}

/** Place ids that can be walked to from the start. */
function walkable(c: CaseFile): Set<string> {
  const seen = new Set([c.startPlaceId]);
  for (const id of seen) c.places.find((p) => p.id === id)?.exits.forEach((next) => seen.add(next));
  return seen;
}

/**
 * Fixpoint of notebook ids the player can obtain. Ungated claims count as reachable;
 * gated claims only via a conjunction of already reachable ids (never msg:).
 */
export function reachableIds(c: CaseFile): Set<string> {
  const reach = new Set<string>([...c.startClueIds, ...c.places.flatMap((p) => examinable(p).flatMap((x) => x.clueIds))]);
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

export function validateCase(c: CaseFile, blocks: CastBlocks = readBlocks()): CaseReport {
  const errors = [...referenceErrors(c), ...castErrors(c.suspects, blocks)];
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

  const from = walkable(c);
  for (const p of c.places) {
    if (!from.has(p.id)) errors.push(`place ${p.id} cannot be walked to from the start`);
    const seen = new Set(examinable(p).map((x) => x.id));
    propList(p).filter((x) => !seen.has(x.prop.id)).forEach((x) => errors.push(`prop ${x.prop.id} can never be seen`));
  }

  if (!c.solution.proofIds.some((id) => c.clues.some((x) => x.id === id))) errors.push('no proof is a clue (physical evidence)');
  const closing = new Set(c.leads.flatMap((x) => x.closes.flat()));
  for (const id of c.solution.proofIds) {
    if (!closing.has(id)) errors.push(`proof ${id} is not mentioned by any lead's closes`);
  }
  for (const lead of c.leads) {
    if (lead.opens && !gateMet(lead.opens, reach)) errors.push(`lead ${lead.id} can never be opened by looking and showing`);
    if (!gateMet(lead.closes, reach)) errors.push(`lead ${lead.id} can never be closed by looking and showing`);
  }

  for (const claim of c.claims) {
    const ways = claim.unlock ?? [];
    if (claim.truth && !isConfession(c, claim) && ways.length && ways.every((conj) => new Set(conj).size >= 2)) {
      warnings.push(`claim ${claim.id} is true, but every way in needs two or more items`);
    }
  }

  const gated = c.claims.filter(isGated);
  for (const claim of gated) {
    if (c.common.some((text) => text.includes(claim.text))) errors.push(`common contains locked claim ${claim.id}`);
  }
  for (const s of c.suspects) {
    const open = c.claims.filter((x) => x.speakerId === s.id && x.truth && !isGated(x));
    if (open.length < 2) warnings.push(`suspect ${s.id} has fewer than two ungated truthful claims`);
    const prose = [s.intro, s.persona, s.motive, ...s.knowledge];
    for (const claim of gated) {
      if (prose.some((text) => text.includes(claim.text))) {
        errors.push(`suspect ${s.id}: private text or intro contains locked claim ${claim.id}`);
      }
    }
  }
  return { errors, warnings };
}
