// Where everyone stands, worked out from what the player has been told was seen.
import type { PlayerView } from '../../../engine/view.ts';
import type { Stand } from './art.ts';
import type { Spot } from './types.ts';

export interface Standing {
  suspectId: string;
  place: string;
  spot: Spot;
  /** The host they are standing with; null for hosts and for anyone alone. */
  with: string | null;
}

/**
 * The last round with sightings, read as groups: everyone linked, directly or through others, stands
 * together at the home of whoever the group's first sighting was going to. Everybody else is at home.
 */
export function whereabouts(
  suspects: { id: string; home: string }[], stands: Record<string, Stand>, notices: PlayerView['notices'],
): Record<string, Standing> {
  const suspectIds = suspects.map((s) => s.id);
  const homes = Object.fromEntries(suspects.map(({ id, home }, i): [string, Stand & { place: string }] => {
    const drawn = Object.hasOwn(stands, id) ? stands[id] : undefined;
    // Nobody has said where they stand: along the front, between the doors of a plain room.
    const spot = { x: 365 + (i % 4) * 290, y: 840, scale: 0.66 };
    return [id, { place: home, ...(drawn ?? { spot, company: [1, 2, 3].map((k) => ({ ...spot, x: spot.x + k * 80 })) }) }];
  }));
  const homeOf = (id: string) => homes[id]!;
  const all: Record<string, Standing> = {};
  for (const id of suspectIds) all[id] = { suspectId: id, place: homeOf(id).place, spot: { ...homeOf(id).spot }, with: null };

  const seen = notices.flatMap((n) => (n.seen ? [n.seen] : []));
  const last = Math.max(0, ...seen.map((s) => s.round));
  const links = seen.filter((s) => s.round === last && s.from !== s.to && all[s.from] && all[s.to]);
  const placed = new Set<string>();
  for (const first of links) {
    if (placed.has(first.to)) continue;
    const group = [first.to];
    // Grows as it is walked, so links of links are followed.
    for (let i = 0; i < group.length; i++) {
      for (const { from, to } of links) {
        const other = from === group[i] ? to : to === group[i] ? from : null;
        if (other !== null && !group.includes(other)) group.push(other);
      }
    }
    const host = homeOf(first.to);
    group.forEach((id, i) => {
      placed.add(id);
      if (i > 0) all[id] = { suspectId: id, place: host.place, spot: { ...(host.company[i - 1] ?? host.spot) }, with: first.to };
    });
    all[first.to] = { suspectId: first.to, place: host.place, spot: { ...host.spot }, with: null };
  }
  return all;
}
