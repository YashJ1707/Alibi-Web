// Is the case solvable by what the player can force: looking and showing?
import { referenceErrors } from './caseFile.ts';
import { castErrors } from './cast.ts';
import { gateMet } from './leads.ts';
import { readBlocks } from './loader.ts';
import { propList } from './props.ts';
import { isConfession } from './rules.ts';
import type { CaseFile, CastBlocks, Claim } from './types.ts';
import { eventErrors, examinable, placeAt } from './validateEvents.ts';

export interface CaseReport { errors: string[]; warnings: string[] }

const isMsg = (id: string) => id.startsWith('msg:');
const isGated = (c: Claim) => (c.unlock?.length ?? 0) > 0;

/** Place ids that can be walked to from the start. */
function walkable(c: CaseFile): Set<string> {
  const seen = new Set([c.startPlaceId]);
  for (const id of seen) c.places.find((p) => p.id === id)?.exits.forEach((next) => seen.add(next));
  return seen;
}

/** Every event's additions, with nothing taken away: what the combinations are then checked against. */
const allEvents = (c: CaseFile) => new Set(c.events?.map((e) => e.id));
const everyProp = (c: CaseFile) => c.places.flatMap((p) => examinable(placeAt(p, allEvents(c), new Set())));
const eventIds = (c: CaseFile) => [...allEvents(c)].map((id) => `event:${id}`);

/**
 * Allowed plants that nothing reads: no claim of the one told waits for the word, and no event asks
 * after it. Messages depend on a plant only through such a claim.
 */
function idlePlants(c: CaseFile): string[] {
  const conditions = (c.events ?? []).flatMap((e) => [...e.when, ...(e.unless ?? [])]);
  return (c.plants?.pairs ?? []).filter(({ to, about }) => {
    const word = `plant:${about}`;
    return !c.claims.some((x) => x.speakerId === to && x.unlock?.some((ids) => ids.includes(word)))
      && !conditions.some((x) => (x.planted?.to === to && x.planted.about === about)
        || (x.knows?.suspect === to && x.knows.ids.includes(word)));
  }).map(({ to, about }) => `planting ${about} on ${to} can have no effect: no statement of theirs and no event depends on it`);
}

/** A gated claim opens only through a conjunction of ids already held (never msg: or plant:). */
function isOpen(claim: Claim, reach: ReadonlySet<string>): boolean {
  return !isGated(claim) || claim.unlock!.some((conj) =>
    conj.every((id) => id.startsWith('event:') || (!isMsg(id) && reach.has(id) && !claim.brokenBy?.includes(id))));
}

/**
 * Fixpoint of notebook ids the player can obtain while the game is still on. Ungated claims count
 * as reachable. A confession ends the game, so neither it nor what it reveals is in here: nothing
 * may depend on them.
 */
export function reachableIds(c: CaseFile): Set<string> {
  const reach = new Set<string>([...c.startClueIds, ...everyProp(c).flatMap((x) => x.clueIds)]);
  const claims = new Map(c.claims.map((x) => [x.id, x]));
  let grew = true;
  while (grew) {
    grew = false;
    for (const claim of c.claims) {
      if (reach.has(claim.id) || isConfession(c, claim)) continue;
      // A gate forces its change_story. Without one, the old story must have been told or broken.
      const replaceable = isGated(claim) || !claim.replaces?.length || claim.replaces.some((id) =>
        reach.has(id) || claims.get(id)?.brokenBy?.some((b) => reach.has(b)));
      if (!isOpen(claim, reach) || !replaceable) continue;
      reach.add(claim.id);
      claim.reveals?.forEach((id) => reach.add(id));
      grew = true;
    }
  }
  return reach;
}

export function validateCase(c: CaseFile, blocks: CastBlocks = readBlocks()): CaseReport {
  const errors = [...referenceErrors(c), ...castErrors(c.suspects, blocks), ...idlePlants(c)];
  const warnings: string[] = [];
  const reach = reachableIds(c);
  const confessions = c.claims.filter((x) => isConfession(c, x));
  if (confessions.length !== 1) {
    errors.push(`there must be exactly one confession (a true change_story of the culprit), found ${confessions.length}`);
  }
  // What the notebook can hold once the game has ended in a confession.
  const atEnd = new Set(reach);
  for (const x of confessions.filter((claim) => isOpen(claim, reach))) [x.id, ...(x.reveals ?? [])].forEach((id) => atEnd.add(id));

  for (const claim of c.claims) {
    if (!claim.truth && claim.brokenBy?.length && !claim.brokenBy.some((id) => reach.has(id))) {
      errors.push(`lie ${claim.id} has no reachable breaker (${claim.brokenBy.join(', ')})`);
    }
    if (reach.has(claim.id) || (isConfession(c, claim) && atEnd.has(claim.id))) continue;
    if (claim.unlock?.some((conj) => conj.some(isMsg))) {
      warnings.push(`claim ${claim.id} is only reachable through messages between suspects`);
    } else if (claim.unlock?.some((conj) => conj.some((id) => id.startsWith('plant:')))) {
      warnings.push(`claim ${claim.id} is only reachable through a planted word`);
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
    const seen = new Set(examinable(placeAt(p, allEvents(c), new Set())).map((x) => x.id));
    propList(p).filter((x) => !seen.has(x.prop.id)).forEach((x) => errors.push(`prop ${x.prop.id} can never be seen`));
  }

  if (!c.solution.proofIds.some((id) => c.clues.some((x) => x.id === id))) errors.push('no proof is a clue (physical evidence)');
  const closing = new Set(c.leads.flatMap((x) => x.closes.flat()));
  for (const id of c.solution.proofIds) {
    if (!closing.has(id)) errors.push(`proof ${id} is not mentioned by any lead's closes`);
  }
  for (const lead of c.leads) {
    if (lead.opens && !gateMet(lead.opens, new Set([...reach, ...eventIds(c)]))) errors.push(`lead ${lead.id} can never be opened by looking and showing`);
    // A lead may close on the confession itself: the ending shows it answered.
    if (!gateMet(lead.closes, new Set([...atEnd, ...eventIds(c)]))) errors.push(`lead ${lead.id} can never be closed by looking and showing`);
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
  // Only once the references are sound: the walk follows them.
  if (!referenceErrors(c).length) errors.push(...eventErrors(c));
  return { errors, warnings };
}
