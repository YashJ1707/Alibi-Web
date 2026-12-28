// Which props exist in a place, and which of them the player can see yet.
import type { Place, Prop } from './types.ts';

export interface ListedProp {
  prop: Prop;
  /** The prop it is inside, if any. */
  parent?: Prop;
  /** Props on the same level, itself included. */
  siblings: Prop[];
}

/** Every prop of a place, each followed by what is inside it. */
export function propList(place: Place): ListedProp[] {
  return place.props.flatMap((prop) => [
    { prop, siblings: place.props },
    ...(prop.inside ?? []).map((inner) => ({ prop: inner, parent: prop, siblings: prop.inside! })),
  ]);
}

/**
 * Visible once the prop it is inside and the one it comes after have both been examined, and while
 * the events it waits for and lasts until allow (fired: event ids).
 */
export function visibleProps(place: Place, examined: ReadonlySet<string>, fired: ReadonlySet<string> = new Set()): ListedProp[] {
  const absent = (p: Prop) => (p.onEvent !== undefined && !fired.has(p.onEvent)) || (p.untilEvent !== undefined && fired.has(p.untilEvent));
  return propList(place)
    .filter(({ prop, parent }) => !absent(prop) && (!parent || (examined.has(parent.id) && !absent(parent)))
      && (!prop.after || examined.has(prop.after)));
}
