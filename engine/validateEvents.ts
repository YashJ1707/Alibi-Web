// What validate-case adds for events. Every combination of the events that take something away is
// walked (a death, a claim closed or overtaken, a prop removed, another event blocked), with no message ever sent and nothing done but looking and showing. Those events count as
// having fired from the start, which is the worst time for them; leaving one out of a combination
// stands for the latest.
import { propList } from './props.ts';
import { isConfession, MAX_SHOWN } from './rules.ts';
import type { CaseEvent, CaseFile, Claim, Condition, Place } from './types.ts';

/** Past this many, the combinations are too many to walk. */
export const MAX_TAKING = 14;

/** The questions something costs: which statements must be asked for, and a least number besides. */
interface Cost { asks: ReadonlySet<string>; floor: number }
const FREE: Cost = { asks: new Set(), floor: 0 };
const size = (x: Cost) => Math.max(x.asks.size, x.floor);
const both = (all: Cost[]): Cost => ({
  asks: new Set(all.flatMap((x) => [...x.asks])), floor: Math.max(0, ...all.map((x) => x.floor)),
});
const cheapest = (all: Cost[]): Cost | undefined => [...all].sort((a, b) => size(a) - size(b))[0];

/** A place as it is once the events in present have happened and those in taken have removed things. */
export function placeAt(place: Place, present: ReadonlySet<string>, taken: ReadonlySet<string>): Place {
  const there = <T extends { onEvent?: string; untilEvent?: string }>(p: T) =>
    (p.onEvent === undefined || present.has(p.onEvent)) && (p.untilEvent === undefined || !taken.has(p.untilEvent));
  const bare = <T extends { onEvent?: string; untilEvent?: string }>(p: T): T => ({ ...p, onEvent: undefined, untilEvent: undefined });
  return { ...place, props: place.props.filter(there).map((p) => ({ ...bare(p), ...(p.inside ? { inside: p.inside.filter(there).map(bare) } : {}) })) };
}

/** Every prop a player who examines everything in sight gets to. */
export function examinable(place: Place) {
  const examined = new Set<string>();
  const all = propList(place);
  for (let grew = true; grew;) {
    grew = false;
    // In listing order a parent comes before what is inside it, so most places take one pass.
    for (const { prop, parent } of all) {
      if (!examined.has(prop.id) && (!parent || examined.has(parent.id)) && (!prop.after || examined.has(prop.after))) {
        examined.add(prop.id);
        grew = true;
      }
    }
  }
  return all.filter((x) => examined.has(x.prop.id)).map((x) => x.prop);
}

const isEvent = (id: string) => id.startsWith('event:');
/** The ways into a claim that, through an event, overtake the claims it replaces. */
const overtaking = (claim: Claim) => (claim.replaces?.length ? claim.unlock?.filter((ids) => ids.some(isEvent)) ?? [] : []);

/** For each prop, the events it or what holds it waits for. */
const waiting = (c: CaseFile) => new Map(c.places.flatMap(propList)
  .map(({ prop, parent }) => [prop.id, [prop.onEvent, parent?.onEvent].filter((id) => id !== undefined)]));

/** Whether the condition asks for this event to have fired and nothing else. */
const only = (x: Condition, id: string) => x.event === id && Object.keys(x).length === 1;

/** Whether y cannot hold unless x does. */
const implies = (y: Condition, x: Condition) => Object.entries(x).every(([field, wanted]) => {
  if (field === 'round' || field === 'questions') return y[field] !== undefined && y[field] >= (wanted as number);
  if (field === 'holds' || field === 'lacks') return (wanted as string[]).every((id) => y[field]?.includes(id));
  if (field === 'knows') return y.knows?.suspect === x.knows!.suspect && x.knows!.ids.every((id) => y.knows!.ids.includes(id));
  if (field === 'since') return y.since?.event === x.since!.event && y.since.rounds >= x.since!.rounds;
  return JSON.stringify(y[field as keyof Condition]) === JSON.stringify(wanted);
});

/** Whether the first is always evaluated, and fires, no later than the second could. */
function comesFirst(c: CaseFile, first: CaseEvent, then: CaseEvent): boolean {
  const events = c.events!;
  return !first.harm && first.kind !== 'death' && !first.unless?.length
    && events.indexOf(first) < events.indexOf(then) && (first.at === 'now' || then.at === 'round')
    && then.when.every((y) => first.when.some((x) => implies(y, x)));
}

/**
 * Whether the blocker having fired means the event never does: not merely from now on, but because
 * it cannot have got in first.
 */
function rulesOut(c: CaseFile, blocker: CaseEvent, event: CaseEvent): boolean {
  return !!event.unless?.some((x) => only(x, blocker.id))
    && (!!blocker.unless?.some((x) => only(x, event.id)) || blocker.when.every((x) => x.notEvent === event.id)
      || comesFirst(c, blocker, event));
}

/** What can be had by looking and showing once the events in taken have fired. */
function solve(c: CaseFile, taken: ReadonlySet<string>, waits: ReadonlyMap<string, string[]>) {
  const events = c.events ?? [];
  const harms = events.filter((e) => e.harm || e.kind === 'death');
  // Gone once the events that open the newer story have fired, whatever else it takes to say that.
  const overtaken = new Set(c.claims.flatMap((x) => (
    overtaking(x).some((ids) => ids.filter(isEvent).every((id) => taken.has(id.slice(6)))) ? x.replaces! : [])));
  const dead = new Set(events.filter((e) => taken.has(e.id)).flatMap((e) => e.dies ?? []));
  const have = new Map<string, Cost>(c.startClueIds.map((id) => [id, FREE]));
  /** Events whose additions are to be had: those taken, and those the player can bring about. */
  const happened = new Map<string, Cost>([...taken].map((id) => [id, FREE]));
  let grew = true;
  const better = (map: Map<string, Cost>, id: string, cost: Cost | undefined) => {
    const old = map.get(id);
    if (!cost || (old && size(old) <= size(cost))) return;
    map.set(id, cost);
    grew = true;
  };

  /** What one element of a gate costs, or undefined when it cannot be had. */
  const element = (id: string) => (id.startsWith('event:') ? happened.get(id.slice(6)) : have.get(id));
  const way = (ids: string[], claim?: Claim): Cost | undefined => {
    if (ids.some((id) => claim?.brokenBy?.includes(id))) return undefined;
    const costs = ids.map(element);
    return costs.every((x) => x !== undefined) ? both(costs as Cost[]) : undefined;
  };

  /** What it costs to say a claim, or undefined when it cannot be said. */
  function say(claim: Claim): Cost | undefined {
    if (overtaken.has(claim.id) || dead.has(claim.speakerId) || (claim.closedBy !== undefined && taken.has(claim.closedBy))) return undefined;
    const gated = !!claim.unlock?.length;
    const opened = cheapest((gated ? claim.unlock! : [[]]).flatMap((ids) => {
      const cost = way(ids, claim);
      // More than can be shown with one question takes another.
      const extra = [...Array(Math.max(0, Math.ceil(ids.length / MAX_SHOWN) - 1))].map((_, i) => `${claim.id}#${i}`);
      return cost ? [both([cost, { asks: new Set([claim.id, ...extra]), floor: 0 }])] : [];
    }));
    // A gate forces its change of story. Without one, the old story must have been told or broken.
    if (!opened || gated || !claim.replaces?.length) return opened;
    const old = cheapest(claim.replaces.flatMap((id) =>
      [have.get(id), ...(c.claims.find((x) => x.id === id)?.brokenBy ?? []).map((b) => have.get(b))].filter((x) => x !== undefined)));
    return old && both([opened, old]);
  }

  /** What it costs the player to make a condition hold, or undefined when that is not up to them. */
  function bring(x: Condition): Cost | undefined {
    if (x.messaged || x.planted || x.notEvent !== undefined || x.guarded !== undefined || x.apart) return undefined;
    // The player may always hold back from what they were not handed at the start.
    if (x.lacks?.some((id) => c.startClueIds.includes(id))) return undefined;
    const rounds = Math.max(x.round ?? 0, x.questions ?? 0);
    if (rounds > c.limits.questions) return undefined;
    const costs = [
      ...(x.holds ?? []).map((id) => have.get(id)),
      ...(x.knows?.ids ?? []).map((id) => have.get(id)),
      ...(x.knows && dead.has(x.knows.suspect) ? [undefined] : []),
      ...(x.event === undefined ? [] : [happened.get(x.event)]),
      ...(x.since ? [happened.get(x.since.event)] : []),
    ];
    if (!costs.every((y) => y !== undefined)) return undefined;
    // Showing somebody something takes a question, and more than MAX_SHOWN things take another.
    const shows = [...Array(Math.ceil((x.knows?.ids.length ?? 0) / MAX_SHOWN))].map((_, i) => `show:${x.knows!.suspect}#${i}`);
    const sum = both([...(costs as Cost[]), { asks: new Set(shows), floor: 0 }]);
    const since = x.since ? size(happened.get(x.since.event)!) + x.since.rounds : 0;
    return { asks: sum.asks, floor: Math.max(sum.floor, rounds, since) };
  }

  /** What it costs the player to see that a preventing condition does not hold, or undefined when they cannot. */
  function avoid(x: Condition): Cost | undefined {
    if (x.messaged || x.planted || x.guarded !== undefined || x.apart) return FREE;
    if ((x.event !== undefined && !taken.has(x.event)) || (x.since && !taken.has(x.since.event))) return FREE;
    // By getting hold of any one of them.
    return cheapest(x.lacks?.flatMap((id) => have.get(id) ?? []) ?? []);
  }

  /** The props in reach change only when another event is added. */
  let props: ReturnType<typeof examinable> = [];
  let builtFor = -1;
  while (grew) {
    grew = false;
    if (builtFor !== happened.size) {
      builtFor = happened.size;
      const present = new Set(happened.keys());
      props = c.places.flatMap((p) => examinable(placeAt(p, present, taken)));
    }
    for (const prop of props) {
      if (!prop.clueIds.length) continue;
      const cost = both(waits.get(prop.id)!.map((id) => happened.get(id)!));
      prop.clueIds.forEach((id) => better(have, id, cost));
    }
    for (const claim of c.claims) {
      if (isConfession(c, claim)) continue;
      const cost = say(claim);
      if (!cost) continue;
      better(have, claim.id, cost);
      claim.reveals?.forEach((id) => better(have, id, cost));
    }
    for (const event of events) {
      const avoided = (event.unless ?? []).map(avoid);
      const trigger = cheapest(event.when.flatMap((x) => bring(x) ?? []));
      const cost = trigger && avoided.every((x) => x !== undefined) ? both([trigger, ...(avoided as Cost[])]) : undefined;
      // A harm another harm can make wait is counted as a round late.
      const late = !!cost && harms.length > 1 && harms.includes(event);
      better(happened, event.id, late ? { asks: cost.asks, floor: size(cost) + 1 } : cost);
    }
  }
  /** Never to happen here: one of those taken rules it out, or it waits for one that is so. */
  const blocked = new Set<string>();
  const stopped = (id: string | undefined) => id !== undefined && blocked.has(id);
  for (let more = true; more;) {
    more = false;
    for (const event of events) {
      if (taken.has(event.id) || blocked.has(event.id)) continue;
      const prevented = events.some((other) => taken.has(other.id) && rulesOut(c, other, event));
      if (prevented || event.when.every((x) => stopped(x.event) || stopped(x.since?.event))) {
        blocked.add(event.id);
        more = true;
      }
    }
  }
  return { have, happened, dead, overtaken, blocked, say, element };
}

const excludes = (a: CaseEvent, b: CaseEvent) => !!a.unless?.some((x) => x.event === b.id) || a.when.every((x) => x.notEvent === b.id);
const byOrder = (x: Condition) => x.guarded !== undefined || x.apart !== undefined;

/**
 * Whether an order, given when this trigger of the death comes due, really stops it: directly, and
 * so again each round, or through an earlier event in the file that stops it for good.
 */
function preventable(c: CaseFile, death: CaseEvent, trigger: Condition): boolean {
  const events = c.events!;
  const fired = new Set([trigger.event, trigger.since?.event, death.warnedBy]);
  /** Asks for an order and for nothing that need not already be so when the trigger is. */
  const inTime = (x: Condition) => byOrder(x) && Object.entries(x).every(([field]) => field === 'guarded' || field === 'apart'
    || (field === 'event' && fired.has(x.event))
    || (field === 'round' && x.round! <= (trigger.round ?? 0))
    || (field === 'since' && ((x.since!.event === trigger.since?.event && x.since!.rounds <= trigger.since.rounds)
      || (x.since!.event === death.warnedBy && x.since!.rounds <= 1))));
  if (death.unless?.some(inTime)) return true;
  const lasting = [...(death.unless ?? []).filter((x) => Object.keys(x).length === 1).map((x) => x.event), trigger.notEvent];
  return lasting.some((id) => {
    const at = events.findIndex((e) => e.id === id);
    const stopper = events[at];
    return !!stopper && !stopper.harm && stopper.kind !== 'death' && at < events.indexOf(death) && stopper.when.some(inTime)
      // Nothing may hold it back that would not hold the death back too.
      && (stopper.unless ?? []).every((x) => x.event === death.id
        || death.unless?.some((y) => JSON.stringify(x) === JSON.stringify(y)));
  });
}

/** Deaths that are badly made, whatever the combination. */
function deathErrors(c: CaseFile): string[] {
  const errors: string[] = [];
  const events = c.events ?? [];
  const deaths = events.filter((e) => e.kind === 'death');
  for (const e of events) {
    if (e.kind !== 'death' && e.dies !== undefined) errors.push(`event ${e.id} has dies but is not a death`);
  }
  for (const e of deaths) {
    if (e.dies === undefined) errors.push(`death ${e.id} names nobody who dies`);
    if (e.dies === c.solution.culpritId) errors.push(`death ${e.id} is of the culprit`);
    if (e.at !== 'round') errors.push(`death ${e.id} must be at "round"`);
    const warning = events.find((x) => x.id === e.warnedBy);
    if (warning?.kind !== 'warning') errors.push(`death ${e.id} has no warnedBy naming a warning event`);
    else if (warning.notice === undefined) errors.push(`death ${e.id}: its warning ${warning.id} has no notice`);
    if (!e.when.every((trigger) => preventable(c, e, trigger))) errors.push(`no order can prevent death ${e.id} in time`);
  }
  deaths.forEach((a, i) => deaths.slice(i + 1)
    .filter((b) => !excludes(a, b) && !excludes(b, a))
    .forEach((b) => errors.push(`deaths ${a.id} and ${b.id} could both fire; one must rule out the other`)));
  return errors;
}

/** Every set of ids, smallest first. */
function subsets(ids: string[]): string[][] {
  const all = ids.reduce<string[][]>((sets, id) => sets.concat(sets.map((s) => [...s, id])), [[]]);
  return all.sort((a, b) => a.length - b.length);
}

/** Errors for the events of a case: the deaths, then what each combination leaves out of reach. */
export function eventErrors(c: CaseFile): string[] {
  const events = c.events ?? [];
  const errors = deathErrors(c);
  if (!events.length && !c.reveal) return errors;
  const props = c.places.flatMap(propList);
  /** Whether anything is had through this event, so that blocking it loses something. */
  const gives = (e: CaseEvent) => e.kind === 'reveal'
    || props.some((x) => x.prop.onEvent === e.id)
    || [...c.claims.flatMap((x) => x.unlock ?? []), ...c.leads.flatMap((x) => [...(x.opens ?? []), ...x.closes])]
      .some((ids) => ids.includes(`event:${e.id}`))
    || events.some((other) => other.when.some((x) => x.event === e.id || x.since?.event === e.id));
  const blockers = new Set(events.filter(gives).flatMap((e) => (e.unless ?? []).flatMap((x) => [x.event, x.since?.event])));
  const takes = new Set(c.claims.flatMap((x) => overtaking(x).flat().filter(isEvent).map((id) => id.slice(6))));
  const taking = events.filter((e) => e.dies !== undefined || takes.has(e.id) || blockers.has(e.id)
    || c.claims.some((x) => x.closedBy === e.id)
    || props.some((x) => x.prop.untilEvent === e.id)).map((e) => e.id);
  if (taking.length > MAX_TAKING) {
    return [...errors, `${taking.length} events take something away, too many to check (at most ${MAX_TAKING})`];
  }
  const confession = c.claims.find((x) => isConfession(c, x));
  /** Keyed by what is wrong, so each is reported once, with the smallest set that shows it. */
  const found = new Map<string, string>();
  const waits = waiting(c);
  for (const set of subsets(taking)) {
    const taken = new Set(set);
    if (events.filter((e) => taken.has(e.id) && e.kind === 'death').length > 1) continue;
    const world = solve(c, taken, waits);
    const when = set.length ? `when these have fired: ${set.join(', ')}` : 'before anything is taken away';
    const report = (what: string) => { if (!found.has(what)) found.set(what, `${what} ${when}`); };

    const needed: Cost[] = [];
    for (const id of c.solution.proofIds) {
      const cost = world.have.get(id);
      if (cost) needed.push(cost);
      else report(`proof ${id} cannot be reached by looking and showing`);
    }

    let reveal: Cost = FREE;
    if (c.reveal) {
      const cost = cheapest(events.filter((e) => e.kind === 'reveal').flatMap((e) => world.happened.get(e.id) ?? []));
      if (cost) reveal = cost;
      else report('the reveal cannot be reached by looking and showing');
    }

    const confessed = confession && world.say(confession);
    if (confession && !confessed) report('the confession cannot be reached by looking and showing');
    const atEnd = new Set(confessed ? [confession.id, ...(confession.reveals ?? [])] : []);
    for (const lead of c.leads) {
      // One that can never open here has nothing to close.
      if (lead.opens?.every((ids) => ids.some((id) => isEvent(id) && world.blocked.has(id.slice(6))))) continue;
      const cost = cheapest(lead.closes.flatMap((ids) => {
        const costs = ids.map((id) => (atEnd.has(id) ? FREE : world.element(id)));
        return costs.every((x) => x !== undefined) ? [both(costs as Cost[])] : [];
      }));
      if (cost) needed.push(cost);
      else report(`lead ${lead.id} cannot be closed by looking and showing`);
    }

    const limit = c.limits.questions;
    if (size(both([...needed, reveal])) > limit) report(`the proofs, leads and reveal cannot all be had within ${limit} questions`);
    if (confessed && size(both([confessed, reveal])) > limit) report(`the confession cannot be had within ${limit} questions`);

    for (const claim of c.claims) {
      if (claim.truth || !claim.brokenBy?.length || world.dead.has(claim.speakerId) || world.overtaken.has(claim.id)) continue;
      if (claim.closedBy !== undefined && taken.has(claim.closedBy)) continue;
      if (!claim.brokenBy.some((id) => world.have.has(id))) report(`lie ${claim.id} has no reachable breaker`);
    }
  }
  return [...errors, ...found.values()];
}
